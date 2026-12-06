import { builtinModules } from 'module';
import { extname } from 'path';

export const __SERPACK_REQUIRE__ = '__serpack_require__';
export const __NON_SERPACK_REQUIRE__ = 'require';
export const __ESM__ = '__esm__';
export const __SERPACK_MODULE_CACHE__ = '__serpack_module_cache__';
export const __SERPACK_MODULE_PENDING__ = '__serpack_module_pending__';
export const __SERPACK_ENV__ = '__serpack_env__';

export const MODULE_EXTENSIONS = new Set([
  'cjs',
  'mjs',
  'js',
  'cts',
  'mts',
  'ts',
  'jsx',
  'tsx',
]);

export const TS_EXTENSIONS = new Set(['ts', 'cts', 'mts', 'tsx']);

export const SUPPORTED_EXTENSIONS = new Set([...MODULE_EXTENSIONS, 'json']);

/**
 * Set of Node.js built-in module names (both bare and `node:`-prefixed).
 */
export const BUILTIN_MODULES = new Set<string>();
for (const mod of builtinModules) {
  BUILTIN_MODULES.add(mod);
  if (!mod.startsWith('node:')) {
    BUILTIN_MODULES.add(`node:${mod}`);
  }
}

export type ModuleLang = 'ts' | 'tsx' | 'js' | 'jsx' | 'json' | 'other';

/**
 * Determines the parser/transpiler language from a file extension.
 */
export function getModuleLang(filename: string): ModuleLang {
  const ext = extname(filename).slice(1).toLowerCase();
  if (ext === 'tsx') return 'tsx';
  if (ext === 'ts' || ext === 'cts' || ext === 'mts') return 'ts';
  if (ext === 'jsx') return 'jsx';
  if (ext === 'js' || ext === 'cjs' || ext === 'mjs') return 'js';
  if (ext === 'json') return 'json';
  return 'other';
}
