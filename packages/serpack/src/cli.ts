#!/usr/bin/env node

import { CLI } from 'animaux';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'fs';
import { basename, dirname, isAbsolute, join } from 'path';
import { debug, error } from '@serpack/logger';

import pkg from '../package.json';
import {
  CompilerOptions,
  formatErrorWithSourceMap,
  formatSourceMappingComment,
  SourcemapMode,
} from '.';
import { loadConfig, Options } from './config';
import { compile } from './compile';

function resolveEntryPath(rawEntry: string, cwd: string): string {
  if (!rawEntry) return '';
  if (isAbsolute(rawEntry)) return rawEntry;
  const fromProcessCwd = join(process.cwd(), rawEntry);
  if (existsSync(fromProcessCwd)) return fromProcessCwd;
  const fromOptionCwd = join(cwd, rawEntry);
  if (existsSync(fromOptionCwd)) return fromOptionCwd;
  return fromProcessCwd;
}

function resolveCwd(rawCwd?: string): string {
  if (!rawCwd) return process.cwd();
  return isAbsolute(rawCwd) ? rawCwd : join(process.cwd(), rawCwd);
}

function buildCompilerOptions(
  command: Record<string, unknown>,
  config: Options,
): CompilerOptions {
  const options: CompilerOptions = {
    ...(config.compilerOptions || {}),
  };

  if (command.cli && !options.banner) {
    options.banner = '#!/usr/bin/env node';
  }
  if (command.runtime || process.argv.includes('--runtime')) {
    options.runtime = true;
  }
  if (command.external || process.argv.includes('--external')) {
    options.nodeExternal = true;
  }
  if (command.minify || process.argv.includes('--minify')) {
    options.minify = true;
  }
  if (command['side-effects'] || process.argv.includes('--side-effects')) {
    options.sideEffects = true;
  }

  return options;
}

async function startDevMode(
  entryPath: string,
  cwd: string,
  command: Record<string, unknown>,
  config: Options,
): Promise<void> {
  if (!entryPath) {
    error('Entrypoint must be provided. Usage: serpack dev <entry>');
    process.exitCode = 1;
    return;
  }

  const resolvedEntry = resolveEntryPath(entryPath, cwd);
  const compilerOptions = buildCompilerOptions(command, config);

  const enableMap = command['no-map'] ? false : (config.dev?.map ?? true);
  if (compilerOptions.sourcemap === undefined) {
    compilerOptions.sourcemap = enableMap;
  }

  const devOptions: Options['dev'] = {
    ...config.dev,
    map: enableMap,
  };

  if (typeof command.output === 'string' && command.output.length > 0) {
    devOptions.output = isAbsolute(command.output)
      ? command.output
      : join(process.cwd(), command.output);
  }

  let serpackDev: {
    dev: (entry: string, opts?: Options) => Promise<unknown>;
  };

  try {
    // Load dynamically to avoid a circular runtime dependency between serpack and serpack-dev
    serpackDev = require('serpack-dev');
  } catch {
    error('Failed to load "serpack-dev". Please install it to use watch/dev mode.');
    process.exitCode = 1;
    return;
  }

  await serpackDev.dev(resolvedEntry, {
    compilerOptions,
    dev: devOptions,
  });
}

const app = new CLI('serpack')
  .option('--no-run', 'only bundle file', false)
  .option('--output, -o', 'provide outfile path')
  .option('--cli', 'whether js app is cli', false)
  .option('--runtime', 'enable runtime', false)
  .option('--external', 'exclude node_modules from output', false)
  .option('--minify, -m', 'minify output with SWC', false)
  .option('--side-effects', 'enable side-effect pruning of unused pure modules', false)
  .option('--dev, -d', 'run in watch/dev mode using serpack-dev', false)
  .option('--no-map', 'disable sourcemap in dev mode', false)
  .option('--cwd', 'cwd', process.cwd())
  .option(
    '--sourcemap, -s',
    'enable sourcemap (true, inline, external, hidden, or path)',
    false,
  );

app.version(pkg.version);

app.action(async ({ options: command }) => {
  const cmdOpts = command as unknown as Record<string, unknown>;
  const rawArgs = (cmdOpts.__ as string[] | undefined) || [];
  const rawEntry = rawArgs.join(' ');

  debug(`[serpack:cli] args: ${JSON.stringify(command)}`);

  const cwd = resolveCwd(cmdOpts.cwd as string | undefined);
  const config = await loadConfig(cwd);

  if (cmdOpts.dev || process.argv.includes('--dev') || process.argv.includes('-d')) {
    await startDevMode(rawEntry, cwd, cmdOpts, config);
    return;
  }

  if (!rawEntry) {
    error('Entrypoint must be provided. Usage: serpack <entry>');
    process.exitCode = 1;
    return;
  }

  const entryPath = resolveEntryPath(rawEntry, cwd);
  const options = buildCompilerOptions(cmdOpts, config);

  let target: string;
  if (typeof cmdOpts.output === 'string' && cmdOpts.output.length > 0) {
    target = isAbsolute(cmdOpts.output)
      ? cmdOpts.output
      : join(process.cwd(), cmdOpts.output);
  } else {
    target = join(
      cwd,
      'node_modules',
      '.temp',
      `serpack-${process.pid}-${Date.now()}.js`,
    );
  }

  let mapOutPath: string | null = null;
  if (cmdOpts.sourcemap) {
    const rawSourcemap = cmdOpts.sourcemap;
    let mode: SourcemapMode = true;

    if (
      rawSourcemap === 'inline' ||
      rawSourcemap === 'external' ||
      rawSourcemap === 'hidden'
    ) {
      mode = rawSourcemap;
      if (mode !== 'inline') {
        mapOutPath = `${target}.map`;
      }
    } else if (typeof rawSourcemap === 'string' && rawSourcemap !== 'true') {
      mode = 'external';
      mapOutPath = isAbsolute(rawSourcemap)
        ? rawSourcemap
        : join(process.cwd(), rawSourcemap);
    } else {
      mode = true;
      mapOutPath = `${target}.map`;
    }

    options.sourcemap = mode;
    options.sourcemapOptions = {
      ...options.sourcemapOptions,
      file: basename(target),
    };
  } else if (!cmdOpts['no-run'] && options.sourcemap === undefined) {
    // Generate in-memory sourcemap for accurate runtime error stack traces
    options.sourcemap = 'hidden';
    options.sourcemapOptions = {
      ...options.sourcemapOptions,
      file: basename(target),
    };
  }

  const output = await compile(entryPath, options);

  let finalCode = output.code;
  if (options.sourcemap && output.map && mapOutPath) {
    mkdirSync(dirname(mapOutPath), { recursive: true });
    writeFileSync(mapOutPath, output.map);
    finalCode += formatSourceMappingComment(options.sourcemap, mapOutPath, output.map);
  }

  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, finalCode);

  if (!cmdOpts['no-run']) {
    try {
      require(target);
    } catch (e) {
      error(
        formatErrorWithSourceMap(e, {
          js: target,
          map: mapOutPath || undefined,
          mapContent: output.map,
        }),
      );
      process.exitCode = 1;
    }
  }

  if (!cmdOpts.output) {
    // rmSync(target, { force: true });
  }
});

app
  .command('dev [entry]')
  .describe('Watch and re-run entry file on changes with sourcemap errors')
  .action(async ({ args, options: command }) => {
    const cmdOpts = command as unknown as Record<string, unknown>;
    const cwd = resolveCwd(cmdOpts.cwd as string | undefined);
    const config = await loadConfig(cwd);
    const rawEntry =
      (args as { entry?: string }).entry ||
      ((cmdOpts.__ as string[] | undefined)?.join(' ') ?? '');

    await startDevMode(rawEntry, cwd, cmdOpts, config);
  });

app.parse(process.argv.slice(2));
