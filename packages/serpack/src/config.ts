/* eslint-disable no-await-in-loop */
import { error } from '@serpack/logger';
import type { DevOptions } from 'serpack-dev';
import { existsSync, readFileSync } from 'fs';
import { createRequire } from 'module';
import { dirname, isAbsolute, join, relative } from 'path';
import { CompilerOptions } from './core';
import { compile } from './compile';
import { __importDefault } from './runtime';

export interface Options {
  compilerOptions?: CompilerOptions;
  dev?: DevOptions;
}

export function defineConfig(options: Options) {
  return options;
}

/**
 * Evaluates compiled CommonJS config code in memory without writing temporary files to disk.
 */
function evalCompiledConfig(code: string, filename: string): unknown {
  const ModuleConstructor = require('module') as {
    new (id: string, parent?: unknown): {
      filename: string;
      paths: string[];
      exports: unknown;
      require: NodeRequire;
      _compile: (code: string, filename: string) => void;
    };
    _nodeModulePaths: (from: string) => string[];
  };

  const mod = new ModuleConstructor(filename);
  mod.filename = filename;
  mod.paths = ModuleConstructor._nodeModulePaths(dirname(filename));
  mod.require = createRequire(filename);
  mod._compile(code, filename);
  return mod.exports;
}

async function loadConfigDev(cwd: string = process.cwd()): Promise<Options> {
  const jsonTargets = ['.serpackrc', '.serpackrc.json'].map((f) => join(cwd, f));
  const jsTargets = ['.serpackrc.js', '.serpackrc.cjs', '.serpackrc.mjs'].map((f) =>
    join(cwd, f)
  );
  const tsTargets = ['.serpackrc.ts', '.serpackrc.mts', '.serpackrc.cts'].map((f) =>
    join(cwd, f)
  );

  for (const filename of jsonTargets) {
    try {
      if (existsSync(filename)) {
        const raw = readFileSync(filename, 'utf-8');
        return JSON.parse(raw);
      }
    } catch (e) {
      error(e);
    }
  }

  for (const filename of jsTargets) {
    if (existsSync(filename)) {
      const relativePath = `./${relative(__dirname, filename).replace(/\\/g, '/')}`;
      try {
        return require(relativePath);
      } catch {
        return await import(relativePath);
      }
    }
  }

  for (const filename of tsTargets) {
    try {
      if (existsSync(filename)) {
        const output = await compile(filename, {
          nodeExternal: true,
          externals: ['serpack', 'serpack-dev', 'serpack-declaration'],
          globals: {
            vars: {
              __dirname: JSON.stringify(dirname(filename)),
              __filename: JSON.stringify(filename),
            },
          },
        });
        return evalCompiledConfig(output.code, filename) as Options;
      }
    } catch (e) {
      error(e);
    }
  }

  return {};
}

export async function loadConfig(cwd: string = process.cwd()): Promise<Options> {
  const resolvedCwd = isAbsolute(cwd) ? cwd : join(process.cwd(), cwd);
  const output: unknown = await loadConfigDev(resolvedCwd);

  return __importDefault(output);
}
