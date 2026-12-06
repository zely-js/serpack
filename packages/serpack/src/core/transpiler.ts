import { Options as SwcOptions, transform } from '@swc/core';
import { deepmerge } from 'deepmerge-ts';
import type { EncodedSourceMap } from '@jridgewell/trace-mapping';
import type { ModuleLang } from './constants';

export interface TranspilerConfig {
  swcOptions?: SwcOptions;
  externalHelpers?: boolean;
  minify?: boolean;
  envs?: Record<string, string>;
  vars?: Record<string, string>;
  isScript?: boolean;
}

export interface TranspileResult {
  code: string;
  map: EncodedSourceMap | null;
}

/**
 * Caches pre-merged SWC configurations per module language (`ts`, `tsx`, `js`, `jsx`)
 * so `deepmerge` is never called on hot module compilation paths.
 */
export class Transpiler {
  private baseConfigs = new Map<string, SwcOptions>();

  private userSwcOptions?: SwcOptions;

  private externalHelpers: boolean;

  private minify: boolean;

  private envs: Record<string, string>;

  private vars: Record<string, string>;

  private isScript: boolean;

  private enableSourcemap: boolean;

  constructor(config: TranspilerConfig, enableSourcemap: boolean) {
    this.userSwcOptions = config.swcOptions;
    this.externalHelpers = Boolean(config.externalHelpers);
    this.minify = Boolean(config.minify);
    this.envs = config.envs || {};
    this.vars = config.vars || {};
    this.isScript = Boolean(config.isScript);
    this.enableSourcemap = enableSourcemap;
  }

  private getSwcConfig(lang: ModuleLang, filename: string, fileDir: string): SwcOptions {
    let base = this.baseConfigs.get(lang);
    if (!base) {
      const isTs = lang === 'ts' || lang === 'tsx';
      const isJsx = lang === 'tsx' || lang === 'jsx';

      const defaults: SwcOptions = {
        isModule: true,
        sourceMaps: this.enableSourcemap,
        module: {
          type: 'commonjs',
          strict: false,
          strictMode: false,
        },
        jsc: {
          externalHelpers: this.externalHelpers,
          target: 'es2015',
          parser: isTs
            ? {
                syntax: 'typescript',
                tsx: isJsx,
              }
            : {
                syntax: 'ecmascript',
                jsx: isJsx,
              },
          ...(this.minify
            ? {
                minify: {
                  compress: true,
                  mangle: true,
                },
              }
            : {}),
          transform: {
            optimizer: {
              globals: {
                envs: this.envs,
                vars: this.vars,
              },
            },
          },
        },
      };

      base = this.userSwcOptions ? deepmerge(defaults, this.userSwcOptions) : defaults;
      this.baseConfigs.set(lang, base);
    }

    if (!this.isScript) {
      return {
        ...base,
        filename,
      };
    }

    // In script mode, inject per-file `__filename` and `__dirname` globals
    return {
      ...base,
      filename,
      jsc: {
        ...base.jsc,
        transform: {
          ...base.jsc?.transform,
          optimizer: {
            ...base.jsc?.transform?.optimizer,
            globals: {
              ...base.jsc?.transform?.optimizer?.globals,
              vars: {
                ...this.vars,
                __filename: JSON.stringify(filename),
                __dirname: JSON.stringify(fileDir),
              },
            },
          },
        },
      },
    };
  }

  /**
   * Transpiles source code to CommonJS using SWC with per-file syntax detection.
   */
  async transpile(
    source: string,
    filename: string,
    fileDir: string,
    lang: ModuleLang
  ): Promise<TranspileResult> {
    const swcConfig = this.getSwcConfig(lang, filename, fileDir);
    const out = await transform(source, swcConfig);

    return {
      code: out.code,
      map:
        this.enableSourcemap && out.map
          ? (JSON.parse(out.map) as EncodedSourceMap)
          : null,
    };
  }
}
