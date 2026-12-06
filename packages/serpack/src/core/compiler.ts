/* eslint-disable default-param-last, no-await-in-loop */
import { cpus } from 'os';
import { dirname, extname, isAbsolute, join } from 'path';
import { Options as SwcOptions } from '@swc/core';
import { debug, dev, error, warn } from '@serpack/logger';
import MagicString from 'magic-string';
import { CallExpression, Node, parseSync } from 'oxc-parser';
import { NapiResolveOptions } from 'oxc-resolver';
import type { Plugin } from '../plugin';
import { analyzeModule, AnalyzeResult, CallerModifier } from './analyzer';
import { buildBundle, BundleOutput } from './bundler';
import {
  BUILTIN_MODULES,
  getModuleLang,
  MODULE_EXTENSIONS,
  TS_EXTENSIONS,
} from './constants';
import { ModuleGraph, ModuleRecord } from './graph';
import { load, loadScriptAsset, readModuleSource } from './loader';
import { ModuleResolver } from './resolver';
import {
  composeModuleSourceMap,
  SourcemapMode,
  SourcemapOptions,
} from './sourcemap';
import { SideEffectsAnalyzer, SideEffectsConfig } from './sideEffects';
import { Transpiler } from './transpiler';

/** https://zely.vercel.app/serpack/options */
export interface CompilerOptions {
  globals?: {
    vars?: Record<string, string>;
    env?: Record<string, string>;
  };

  /** `oxc-resolver` options */
  resolverOptions?: NapiResolveOptions;

  type?: 'script' | 'module';

  /** Banner */
  banner?: string;
  /** Footer */
  footer?: string;

  /** @deprecated use `options.externals` instead. */
  forceExternal?: string[];

  /** Exclude every node_modules */
  nodeExternal?: boolean;
  /** Exclude specific modules */
  externals?: string[];

  /** https://zely.vercel.app/serpack/runtime */
  runtime?: boolean;

  /** environment (default: node) */
  target?: 'node' | 'browser';

  /** Allow sourcemap generation */
  sourcemap?: SourcemapMode;

  sourcemapOptions?: SourcemapOptions;

  plugins?: Plugin[];

  swcOptions?: SwcOptions;

  /** Enable SWC minification (default: false) */
  minify?: boolean;

  /** Maximum concurrent module tasks (default: CPU count, min 4) */
  concurrency?: number;

  /** Enable side-effect pruning / tree-shaking of unused pure modules */
  sideEffects?: SideEffectsConfig;

  modifier?: {
    caller?: CallerModifier;
  };
}

interface PendingModuleWork {
  record: ModuleRecord;
  analyzeResult: AnalyzeResult | null;
}

const IS_DEV = typeof __DEV__ !== 'undefined' && __DEV__;

/**
 * High-performance TypeScript/JavaScript compiler and bundler.
 * Runs AST/plugin modifications on original source before SWC transpilation,
 * executes graph discovery and transpilation concurrently, and composes
 * accurate v3 sourcemaps end-to-end.
 */
export class Compiler {
  entry: string;

  parserOptions: CompilerOptions;

  sourceType: 'typescript' | 'javascript';

  target: 'node' | 'browser';

  readonly graph = new ModuleGraph();

  readonly resolver: ModuleResolver;

  private transpiler: Transpiler;

  private sideEffects: SideEffectsAnalyzer;

  private concurrency: number;

  private inFlight = new Map<string, Promise<void>>();

  private pendingWork = new Map<string, PendingModuleWork>();

  constructor(entry: string, compilerOptions?: CompilerOptions) {
    this.entry = isAbsolute(entry) ? entry : join(process.cwd(), entry);
    this.parserOptions = compilerOptions ? { ...compilerOptions } : {};

    for (const onSetup of this.pluginArray('onSetup')) {
      const output = onSetup(this.parserOptions);
      if (output) {
        this.parserOptions = { ...this.parserOptions, ...output };
      }
    }

    const entryExt = extname(this.entry).slice(1).toLowerCase();
    this.sourceType = TS_EXTENSIONS.has(entryExt) ? 'typescript' : 'javascript';
    this.target = this.parserOptions.target || 'node';
    this.concurrency = Math.max(4, this.parserOptions.concurrency || cpus().length);

    this.resolver = new ModuleResolver({
      resolverOptions: this.parserOptions.resolverOptions,
      nodeExternal: this.parserOptions.nodeExternal,
      externals: this.parserOptions.externals,
      forceExternal: this.parserOptions.forceExternal,
      onResolveHooks: this.pluginArray('onResolve'),
    });

    this.sideEffects = new SideEffectsAnalyzer(this.parserOptions.sideEffects);

    this.transpiler = new Transpiler(
      {
        swcOptions: this.parserOptions.swcOptions,
        externalHelpers: Boolean(this.parserOptions.runtime),
        minify: Boolean(this.parserOptions.minify),
        envs: this.parserOptions.globals?.env,
        vars: this.parserOptions.globals?.vars,
        isScript: this.parserOptions.type === 'script',
      },
      Boolean(this.parserOptions.sourcemap)
    );
  }

  /** Backward-compatible map of resolved module path -> numeric ID */
  get id(): Record<string, number> {
    const out: Record<string, number> = {};
    for (const [file, id] of this.graph.ids) {
      out[file] = id;
    }
    return out;
  }

  /** Backward-compatible map of resolved module path -> compiled output */
  get modules(): Record<string, { code: string; map: unknown } | null> {
    const out: Record<string, { code: string; map: unknown } | null> = {};
    for (const [file, record] of this.graph.nodes) {
      out[file] = { code: record.code, map: record.map };
    }
    return out;
  }

  pluginArray<T extends keyof Plugin>(field: T): NonNullable<Plugin[T]>[] {
    const { plugins } = this.parserOptions;
    if (!plugins || plugins.length === 0) return [];
    const hooks: NonNullable<Plugin[T]>[] = [];
    for (let i = 0; i < plugins.length; i += 1) {
      const hook = plugins[i][field];
      if (hook != null) {
        hooks.push(hook as NonNullable<Plugin[T]>);
      }
    }
    return hooks;
  }

  resolve(importerDir: string = process.cwd(), to: string, by?: string): string | null {
    return this.resolver.resolve(importerDir, to, by);
  }

  /**
   * Invalidates a module in the graph so incremental rebuilds only recompile
   * the modified file while keeping unchanged dependencies cached.
   */
  invalidate(filename: string): void {
    const abs = isAbsolute(filename) ? filename : join(process.cwd(), filename);
    this.graph.nodes.delete(abs);
    this.pendingWork.delete(abs);
  }

  /**
   * Discovers the dependency graph concurrently, assigns deterministic IDs,
   * and transpiles all uncached modules in parallel.
   */
  async compile(
    target: string = this.entry,
    caller: string = join(process.cwd(), 'path')
  ): Promise<void> {
    const resolvedEntry = this.resolve(dirname(caller), target, target);
    if (!resolvedEntry) {
      warn(`Cannot resolve module: ${target}`);
      return;
    }

    const enableSourcemap = Boolean(this.parserOptions.sourcemap);
    const onLoadHooks = this.pluginArray('onLoad');
    const onCompileHooks = this.pluginArray('onCompile');
    const callerModifier = this.parserOptions.modifier?.caller;

    // Phase A: Concurrent graph discovery, source reading, and source-first AST analysis
    const discover = async (
      resolvedPath: string,
      originalSpecifier: string
    ): Promise<void> => {
      if (this.graph.nodes.has(resolvedPath)) return;

      const existing = this.inFlight.get(resolvedPath);
      if (existing) {
        await existing;
        return;
      }

      const task = (async () => {
        const t0 = IS_DEV ? performance.now() : 0;

        let source = await readModuleSource(resolvedPath);
        for (let i = 0; i < onLoadHooks.length; i += 1) {
          const loadResult = await onLoadHooks[i]({
            filename: { original: originalSpecifier, resolved: resolvedPath },
            source,
          });
          if (loadResult) {
            if (typeof loadResult.code === 'string') {
              source = loadResult.code;
            } else if (typeof loadResult.source === 'string') {
              source = loadResult.source;
            }
          }
        }

        const ext = extname(resolvedPath).slice(1).toLowerCase();
        const lang = getModuleLang(resolvedPath);

        if (!MODULE_EXTENSIONS.has(ext)) {
          if (this.parserOptions.type === 'script') {
            const loaded = loadScriptAsset(resolvedPath);
            this.graph.nodes.set(resolvedPath, {
              filename: resolvedPath,
              originalSpecifier,
              lang,
              originalSource: source,
              modifiedSource: source,
              stage1Map: null,
              dependencies: [],
              code: loaded.code,
              map: loaded.map,
            });
            return;
          }

          if (!this.parserOptions.type || this.parserOptions.type === 'module') {
            const loaded = load(resolvedPath, source, enableSourcemap);
            this.graph.nodes.set(resolvedPath, {
              filename: resolvedPath,
              originalSpecifier,
              lang,
              originalSource: source,
              modifiedSource: source,
              stage1Map: null,
              dependencies: [],
              code: loaded.code,
              map: loaded.map,
            });
            return;
          }

          error(`unknown options.type: ${this.parserOptions.type}`);
          return;
        }

        const analyzeResult = await analyzeModule({
          filename: resolvedPath,
          dirname: dirname(resolvedPath),
          source,
          lang,
          resolver: this.resolver,
          sideEffects: this.sideEffects,
          callerModifier,
          onCompileHooks,
          originalSpecifier,
          enableSourcemap,
        });

        const record: ModuleRecord = {
          filename: resolvedPath,
          originalSpecifier,
          lang,
          originalSource: source,
          modifiedSource: source,
          stage1Map: null,
          dependencies: analyzeResult.dependencies,
          code: '',
          map: null,
        };

        this.graph.nodes.set(resolvedPath, record);
        this.pendingWork.set(resolvedPath, { record, analyzeResult });

        if (IS_DEV) {
          dev(
            `Module "${resolvedPath}" analyzed in ${(performance.now() - t0).toFixed(1)}ms`
          );
        }

        // Recurse concurrently on all non-pruned internal dependencies
        const childPromises: Promise<void>[] = [];
        for (let i = 0; i < analyzeResult.dependencies.length; i += 1) {
          const dep = analyzeResult.dependencies[i];
          if (
            dep.resolved &&
            !dep.pruned &&
            !BUILTIN_MODULES.has(dep.specifier) &&
            !this.graph.nodes.has(dep.resolved)
          ) {
            childPromises.push(discover(dep.resolved, dep.specifier));
          }
        }
        if (childPromises.length > 0) {
          await Promise.all(childPromises);
        }
      })();

      this.inFlight.set(resolvedPath, task);
      try {
        await task;
      } finally {
        this.inFlight.delete(resolvedPath);
      }
    };

    await discover(resolvedEntry, target);

    // Prune unused imports whose targets were found pure by AST analysis
    if (
      this.sideEffects.options.enabled &&
      this.sideEffects.options.unusedImports &&
      this.sideEffects.options.analyzeAst
    ) {
      for (const work of this.pendingWork.values()) {
        if (!work.analyzeResult) continue;
        const { dependencies } = work.record;
        for (let i = 0; i < dependencies.length; i += 1) {
          const dep = dependencies[i];
          if (!dep.isUnusedImport || dep.pruned || !dep.resolved) continue;
          const targetWork = this.pendingWork.get(dep.resolved);
          if (targetWork?.analyzeResult && !targetWork.analyzeResult.hasSideEffects) {
            dep.pruned = true;
            if (dep.importStart !== undefined && dep.importEnd !== undefined) {
              work.analyzeResult.s.remove(dep.importStart, dep.importEnd);
            }
          }
        }
      }
    }

    // Assign deterministic IDs across the reachable, non-pruned graph
    this.graph.assignDeterministicIds(resolvedEntry);

    // Phase B: Concurrent specifier rewriting + SWC transpilation + sourcemap composition
    const workItems = Array.from(this.pendingWork.values());
    this.pendingWork.clear();

    if (workItems.length === 0) return;

    await runWithConcurrency(workItems, this.concurrency, async ({ record, analyzeResult }) => {
      if (!analyzeResult) return;

      const t0 = IS_DEV ? performance.now() : 0;
      const { s, dependencies, hasSourceEdits } = analyzeResult;

      let modifiedSource: string;
      let stage1Map = null;

      if (dependencies.length === 0) {
        modifiedSource = hasSourceEdits ? s.toString() : record.originalSource;
        if (enableSourcemap && hasSourceEdits) {
          stage1Map = s.generateMap({
            hires: 'boundary',
            source: record.filename,
            includeContent: true,
          });
        }
      } else {
        let overlapDetected = false;
        for (let i = 0; i < dependencies.length; i += 1) {
          const dep = dependencies[i];
          if (!dep.resolved || dep.pruned) continue;
          const depId = this.graph.ids.get(dep.resolved);
          if (depId === undefined) continue;

          try {
            s.overwrite(dep.specifierStart, dep.specifierEnd, `'sp:${depId}'`);
          } catch {
            // Occurs only if a modifier overwrote an outer node containing `require('...')`
            overlapDetected = true;
            break;
          }
        }

        if (!overlapDetected) {
          modifiedSource = s.toString();
          if (enableSourcemap && (hasSourceEdits || s.hasChanged())) {
            stage1Map = s.generateMap({
              hires: 'boundary',
              source: record.filename,
              includeContent: true,
            });
          }
        } else {
          // Safe fallback: finalize stage-1 edits first, then rewrite specifiers cleanly
          const stage1Code = s.toString();
          const stage1GeneratedMap = enableSourcemap
            ? s.generateMap({
                hires: 'boundary',
                source: record.filename,
                includeContent: true,
              })
            : null;

          const s2 = new MagicString(
            stage1Code,
            enableSourcemap ? { filename: record.filename } : undefined
          );
          const parseLang =
            record.lang === 'json' || record.lang === 'other' ? 'js' : record.lang;
          const reparsed = parseSync(record.filename, stage1Code, {
            lang: parseLang,
            sourceType: 'unambiguous',
          });

          const fileDir = dirname(record.filename);
          for (let i = 0; i < reparsed.module.staticImports.length; i += 1) {
            const imp = reparsed.module.staticImports[i];
            if (imp.entries.length > 0 && imp.entries.every((e) => e.isType)) continue;
            const res = this.resolver.resolve(
              fileDir,
              imp.moduleRequest.value,
              record.filename
            );
            const depId = res ? this.graph.ids.get(res) : undefined;
            if (depId !== undefined) {
              s2.overwrite(imp.moduleRequest.start, imp.moduleRequest.end, `'sp:${depId}'`);
            }
          }

          if (stage1Code.includes('require')) {
            const { walk } = await import('estree-walker');
            walk(reparsed.program as unknown as Node, {
              enter(node) {
                if (
                  node.type === 'CallExpression' &&
                  node.callee.type === 'Identifier' &&
                  node.callee.name === 'require' &&
                  node.arguments.length > 0 &&
                  node.arguments[0].type === 'Literal' &&
                  typeof node.arguments[0].value === 'string'
                ) {
                  const arg = node.arguments[0];
                  const res = record.dependencies.find(
                    (d) => d.specifier === arg.value
                  )?.resolved;
                  const depId = res ? this.graph.ids.get(res) : undefined;
                  if (depId !== undefined) {
                    s2.overwrite(arg.start, arg.end, `'sp:${depId}'`);
                  }
                }
              },
            });
          }

          modifiedSource = s2.toString();
          if (enableSourcemap) {
            const s2Map = s2.generateMap({
              hires: 'boundary',
              source: record.filename,
              includeContent: true,
            });
            stage1Map = stage1GeneratedMap
              ? composeModuleSourceMap(
                  s2Map as unknown as Parameters<typeof composeModuleSourceMap>[0],
                  stage1GeneratedMap as unknown as Parameters<typeof composeModuleSourceMap>[1],
                  record.filename,
                  record.originalSource
                )
              : s2Map;
          }
        }
      }

      record.modifiedSource = modifiedSource;
      const transpiled = await this.transpiler.transpile(
        modifiedSource,
        record.filename,
        dirname(record.filename),
        record.lang
      );

      record.code = transpiled.code;
      if (enableSourcemap && transpiled.map) {
        record.map = composeModuleSourceMap(
          transpiled.map,
          stage1Map as unknown as Parameters<typeof composeModuleSourceMap>[1],
          record.filename,
          record.originalSource
        );
      }

      if (IS_DEV) {
        dev(
          `Module "${record.filename}" transpiled in ${(performance.now() - t0).toFixed(1)}ms`
        );
      }
    });
  }

  async bundle(): Promise<BundleOutput> {
    for (const onBundle of this.pluginArray('onBundle')) {
      await onBundle();
    }

    debug(`modules: ${JSON.stringify(this.id)}`);

    const t0 = IS_DEV ? performance.now() : 0;
    const output = buildBundle(this.graph, {
      target: this.target,
      runtime: this.parserOptions.runtime,
      banner: this.parserOptions.banner,
      footer: this.parserOptions.footer,
      sourcemap: this.parserOptions.sourcemap,
      sourcemapOptions: this.parserOptions.sourcemapOptions,
    });

    if (IS_DEV) {
      dev(`Bundle assembled in ${(performance.now() - t0).toFixed(1)}ms`);
    }

    return output;
  }
}

async function runWithConcurrency<T>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<void>
): Promise<void> {
  if (items.length <= 1 || limit <= 1) {
    for (let i = 0; i < items.length; i += 1) {
      await worker(items[i]);
    }
    return;
  }

  let index = 0;
  const workerCount = Math.min(limit, items.length);
  const runWorker = async () => {
    while (index < items.length) {
      const current = index;
      index += 1;
      await worker(items[current]);
    }
  };

  const workers = new Array<Promise<void>>(workerCount);
  for (let w = 0; w < workerCount; w += 1) {
    workers[w] = runWorker();
  }

  await Promise.all(workers);
}

// Keep TypeScript type reference used cleanly
export type { CallExpression };
