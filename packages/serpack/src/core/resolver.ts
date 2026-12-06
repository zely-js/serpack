import { readFileSync } from 'fs';
import { dirname, extname } from 'path';
import { debug } from '@serpack/logger';
import { NapiResolveOptions, ResolveResult, ResolverFactory } from 'oxc-resolver';
import { findPackage } from '../lib/root';
import { BUILTIN_MODULES, SUPPORTED_EXTENSIONS } from './constants';

export interface ResolverHookContext {
  resolved: string | undefined;
  original: {
    dirname: string;
    to: string;
  };
  type: 'internal' | 'external';
  by?: string;
}

export type OnResolveHook = (context: ResolverHookContext) => string | void;

export interface ModuleResolverOptions {
  resolverOptions?: NapiResolveOptions;
  nodeExternal?: boolean;
  externals?: string[];
  /** @deprecated Use `externals` instead. */
  forceExternal?: string[];
  onResolveHooks?: OnResolveHook[];
}

/**
 * High-speed module resolver backed by `oxc-resolver` with in-memory
 * resolution and `package.json` caches.
 */
export class ModuleResolver {
  private factory: ResolverFactory;

  private cache = new Map<string, string | null>();

  private pkgNameCache = new Map<string, string | null>();

  private externalsSet: Set<string>;

  private forceExternalSet: Set<string>;

  private nodeExternal: boolean;

  private onResolveHooks: OnResolveHook[];

  constructor(options: ModuleResolverOptions = {}) {
    this.factory = new ResolverFactory({
      conditionNames: ['node', 'import'],
      mainFields: ['module', 'main'],
      extensions: ['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs', '.mts', '.cts', '.json', '.d.ts'],
      ...options.resolverOptions,
    });

    this.nodeExternal = Boolean(options.nodeExternal);
    this.externalsSet = new Set(options.externals || []);
    this.forceExternalSet = new Set(options.forceExternal || []);
    this.onResolveHooks = options.onResolveHooks || [];
  }

  /**
   * Resolves `specifier` from `importerDir`. Returns the resolved absolute path
   * if the module should be bundled, or `null` if it is external/builtin/unresolvable.
   */
  resolve(importerDir: string, specifier: string, by?: string): string | null {
    // Fast path for Node.js built-in modules
    if (BUILTIN_MODULES.has(specifier)) {
      return null;
    }

    const cacheKey = `${importerDir}\0${specifier}`;
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)!;
    }

    const out = this.factory.sync(importerDir, specifier);
    let resolved = this.filterResolved(specifier, out);

    if (this.onResolveHooks.length > 0) {
      for (let i = 0; i < this.onResolveHooks.length; i += 1) {
        const hookResult = this.onResolveHooks[i]({
          resolved: out.path,
          type: resolved ? 'internal' : 'external',
          original: {
            dirname: importerDir,
            to: specifier,
          },
          by,
        });
        if (hookResult !== undefined) {
          resolved = hookResult || null;
        }
      }
    }

    this.cache.set(cacheKey, resolved);
    return resolved;
  }

  private filterResolved(specifier: string, out: ResolveResult): string | null {
    const target = out.path;
    if (!target) {
      if (out.error) {
        debug(`Resolve error for "${specifier}": ${out.error}`);
      }
      return null;
    }

    const ext = extname(target).slice(1).toLowerCase();
    if (!SUPPORTED_EXTENSIONS.has(ext)) {
      return null;
    }

    if (this.forceExternalSet.has(specifier)) {
      debug(`Resolving module: ${target} [rejected - forceExternal]`);
      return null;
    }

    if (this.externalsSet.has(specifier)) {
      debug(`Resolving module: ${target} [rejected - externals]`);
      return null;
    }

    if (BUILTIN_MODULES.has(target)) {
      debug(`Resolving module: ${target} [rejected - builtin]`);
      return null;
    }

    if (target.includes('node_modules')) {
      if (this.nodeExternal) {
        debug(`Resolving module: ${target} [rejected - node_modules]`);
        return null;
      }

      if (this.externalsSet.size > 0) {
        const pkgName = this.getPackageName(target);
        if (pkgName && this.externalsSet.has(pkgName)) {
          debug(`Resolving module: ${target} [rejected - external package "${pkgName}"]`);
          return null;
        }
      }
    }

    return target;
  }

  private getPackageName(targetPath: string): string | null {
    const pkgPath = findPackage(dirname(targetPath));
    if (!pkgPath) return null;

    if (this.pkgNameCache.has(pkgPath)) {
      return this.pkgNameCache.get(pkgPath)!;
    }

    try {
      const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'));
      const name = typeof pkg.name === 'string' ? pkg.name : null;
      this.pkgNameCache.set(pkgPath, name);
      return name;
    } catch {
      this.pkgNameCache.set(pkgPath, null);
      return null;
    }
  }
}
