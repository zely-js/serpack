import { readFile } from 'fs/promises';
import { extname } from 'path';
import { warn } from '@serpack/logger';
import { addMapping, GenMapping, setSourceContent, toEncodedMap } from '@jridgewell/gen-mapping';
import type { EncodedSourceMap } from '@jridgewell/trace-mapping';
import { __NON_SERPACK_REQUIRE__, __SERPACK_REQUIRE__ } from './constants';

export interface LoadResult {
  code: string;
  map: EncodedSourceMap | null;
}

/**
 * Generates an accurate line-by-line v3 sourcemap for `module.exports = <json>;`
 * so multi-line and single-line JSON files map 1:1 back to the original source.
 */
export function generateJSONSourceMap(
  originalPath: string,
  source: string
): EncodedSourceMap {
  const normalizedPath = originalPath.replace(/\\/g, '/');
  const gen = new GenMapping({ file: normalizedPath });
  setSourceContent(gen, normalizedPath, source);

  const prefixLen = 'module.exports='.length;
  let line = 0;
  let pos = 0;

  while (pos <= source.length) {
    const nextNewline = source.indexOf('\n', pos);
    const genCol = line === 0 ? prefixLen : 0;

    addMapping(gen, {
      generated: { line: line + 1, column: genCol },
      source: normalizedPath,
      original: { line: line + 1, column: 0 },
    });

    if (nextNewline === -1) break;
    pos = nextNewline + 1;
    line += 1;
  }

  return toEncodedMap(gen) as EncodedSourceMap;
}

/**
 * Loads non-JS/TS modules (e.g. `.json`) and produces executable CommonJS output
 * along with an optional accurate sourcemap.
 */
export function load(
  filename: string,
  source: string,
  enableSourcemap = false
): LoadResult {
  const ext = extname(filename).slice(1).toLowerCase();

  if (ext === 'json') {
    return {
      code: `module.exports=${source};`,
      map: enableSourcemap ? generateJSONSourceMap(filename, source) : null,
    };
  }

  warn(`Unsupported extension: .${ext} (file: ${filename})`);
  return { code: '', map: null };
}

/**
 * Loads a non-JS/TS asset in `script` mode via Node's native `require`.
 */
export function loadScriptAsset(filename: string): LoadResult {
  const normalizedTarget = filename.replace(/\\/g, '/');
  return {
    code: `module.exports=/*export*/${__NON_SERPACK_REQUIRE__}(\`./\${${__SERPACK_REQUIRE__}("path").relative(__dirname, "${normalizedTarget}").replace(/\\\\/g, '/')}\`);`,
    map: null,
  };
}

/**
 * Reads a module file asynchronously from disk.
 */
export async function readModuleSource(filename: string): Promise<string> {
  return readFile(filename, 'utf-8');
}
