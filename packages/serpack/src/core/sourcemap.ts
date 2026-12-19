import { existsSync, readFileSync } from 'fs';
import { basename, normalize, relative } from 'path';
import {
  addMapping,
  GenMapping,
  setSourceContent,
  toEncodedMap,
} from '@jridgewell/gen-mapping';
import remapping from '@jridgewell/remapping';
import {
  eachMapping,
  EncodedSourceMap,
  originalPositionFor,
  TraceMap,
} from '@jridgewell/trace-mapping';

export type SourcemapMode = boolean | 'inline' | 'external' | 'hidden';

export interface SourcemapOptions {
  sourcemapRoot?: string;
  file?: string;
}

/**
 * Normalizes a source file path for sourcemap `sources` entries.
 */
export function normalizeSourcePath(
  sourcePath: string,
  sourcemapRoot?: string
): string {
  const normalized = sourcemapRoot
    ? relative(sourcemapRoot, sourcePath)
    : sourcePath;
  return normalized.replace(/\\/g, '/');
}

/**
 * Composes an SWC-generated sourcemap (`compiled JS -> modified TS/JS`)
 * with an optional Stage-1 MagicString sourcemap (`modified TS/JS -> original TS/JS`).
 * Returns a single map pointing directly from `compiled JS -> original TS/JS`.
 */
export function composeModuleSourceMap(
  swcMap: EncodedSourceMap,
  stage1Map: EncodedSourceMap | null,
  originalFilename: string,
  originalSource: string
): EncodedSourceMap {
  const normalizedFile = originalFilename.replace(/\\/g, '/');

  if (!stage1Map) {
    // Ensure originalSource is embedded in sourcesContent with forward-slash path
    return {
      ...swcMap,
      file: normalizedFile,
      sources: [normalizedFile],
      sourcesContent: [originalSource],
    };
  }

  const normalizedSwcMap: EncodedSourceMap = {
    ...swcMap,
    file: normalizedFile,
    sources: swcMap.sources.map((s) => (s ? s.replace(/\\/g, '/') : normalizedFile)),
  };

  const normalizedStage1: EncodedSourceMap = {
    ...stage1Map,
    file: normalizedFile,
    sources: stage1Map.sources.map((s) => (s ? s.replace(/\\/g, '/') : normalizedFile)),
  };

  const composed = (
    normalizedSwcMap.sources.length <= 1
      ? remapping(
          [normalizedSwcMap, normalizedStage1] as unknown as Parameters<
            typeof remapping
          >[0],
          () => null
        )
      : remapping(
          normalizedSwcMap as unknown as Parameters<typeof remapping>[0],
          (file, ctx) => {
            // Only resolve the immediate stage-1 map to avoid infinite recursion on POSIX paths
            if (ctx.depth > 1) return null;
            const norm = file.replace(/\\/g, '/');
            if (
              norm === normalizedFile ||
              norm === normalizedStage1.file ||
              normalizedStage1.sources.includes(norm)
            ) {
              return normalizedStage1 as unknown as ReturnType<
                Parameters<typeof remapping>[1]
              >;
            }
            return null;
          }
        )
  ) as EncodedSourceMap;

  // Guarantee original source content and clean source path are preserved
  composed.sources = [normalizedFile];
  if (!composed.sourcesContent || composed.sourcesContent.length === 0) {
    composed.sourcesContent = [originalSource];
  } else if (composed.sourcesContent[0] == null) {
    composed.sourcesContent[0] = originalSource;
  }

  return composed;
}

/**
 * Counts newline characters (`\n`) in `str` without allocating intermediate arrays.
 */
export function countNewlines(str: string): number {
  let count = 0;
  let idx = str.indexOf('\n');
  while (idx !== -1) {
    count += 1;
    idx = str.indexOf('\n', idx + 1);
  }
  return count;
}

/**
 * Accumulates bundle chunks and merges each module's composed sourcemap
 * into a single v3 bundle sourcemap with zero intermediate string-splitting.
 */
export class BundleSourceMapBuilder {
  private gen: GenMapping;

  private sourcemapRoot?: string;

  private lineOffset = 0;

  constructor(file?: string, sourcemapRoot?: string) {
    this.gen = new GenMapping({ file: file || 'bundle.js' });
    this.sourcemapRoot = sourcemapRoot;
  }

  /**
   * Advances the current line offset for raw text (headers, banners, footers)
   * that has no source mappings.
   */
  advance(text: string): void {
    this.lineOffset += countNewlines(text);
  }

  /**
   * Merges a module's composed sourcemap at the current `lineOffset`
   * (assumes the module code starts at column 0 on a fresh line).
   */
  addModuleMap(
    moduleCode: string,
    moduleMap: EncodedSourceMap | null,
    fallbackSourcePath: string,
    originalSource: string
  ): void {
    if (moduleMap) {
      const trace = new TraceMap(moduleMap);
      const sourceCache = new Map<string, string>();

      const resolveSource = (src: string | null): string => {
        const raw = src || fallbackSourcePath;
        let cached = sourceCache.get(raw);
        if (!cached) {
          cached = normalizeSourcePath(raw, this.sourcemapRoot);
          sourceCache.set(raw, cached);
        }
        return cached;
      };

      // Copy sourcesContent for every source referenced by this module
      if (trace.sources) {
        for (let i = 0; i < trace.sources.length; i += 1) {
          const rawSrc = trace.sources[i];
          if (!rawSrc) continue;
          const normSrc = resolveSource(rawSrc);
          const content = trace.sourcesContent?.[i] ?? originalSource;
          if (content != null) {
            setSourceContent(this.gen, normSrc, content);
          }
        }
      }

      const baseLine = this.lineOffset;
      eachMapping(trace, (m) => {
        if (m.originalLine != null && m.originalColumn != null) {
          addMapping(this.gen, {
            generated: {
              line: baseLine + m.generatedLine,
              column: m.generatedColumn,
            },
            source: resolveSource(m.source),
            original: {
              line: m.originalLine,
              column: m.originalColumn,
            },
            name: m.name ?? undefined,
          });
        }
      });
    }

    this.lineOffset += countNewlines(moduleCode);
  }

  toString(): string {
    return JSON.stringify(toEncodedMap(this.gen));
  }
}

/**
 * Formats the trailing `//# sourceMappingURL=...` comment based on sourcemap mode.
 */
export function formatSourceMappingComment(
  mode: SourcemapMode,
  mapFilePath: string,
  mapJson?: string
): string {
  if (!mode || mode === 'hidden') return '';
  if (mode === 'inline' && mapJson) {
    const base64 = Buffer.from(mapJson, 'utf-8').toString('base64');
    return `\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,${base64}`;
  }
  return `\n//# sourceMappingURL=${basename(mapFilePath)}`;
}

const STACK_FRAME_RE = /^(.*?\()(.+?):(\d+):(\d+)(\).*)$/;
const BARE_FRAME_RE = /^(\s*at\s+)(.+?):(\d+):(\d+)$/;

function normalizeComparePath(p: string): string {
  return normalize(p).replace(/\\/g, '/').toLowerCase();
}

function getSourceLineFromTrace(
  trace: TraceMap,
  sourcePath: string,
  lineNumber: number
): string | null {
  const targetNorm = normalizeComparePath(sourcePath);
  const idx = trace.sources.findIndex(
    (s) => s !== null && normalizeComparePath(s) === targetNorm
  );
  let content: string | null | undefined =
    idx >= 0 ? trace.sourcesContent?.[idx] : null;

  if (content == null && existsSync(sourcePath)) {
    try {
      content = readFileSync(sourcePath, 'utf-8');
    } catch {
      return null;
    }
  }

  if (!content) return null;
  const lines = content.split(/\r?\n/);
  return lines[lineNumber - 1] ?? null;
}

export interface FormatErrorSourceMapTarget {
  js: string;
  map?: string;
  mapContent?: string | null;
}

/**
 * Remaps stack frames pointing to a compiled JS bundle back to original
 * source locations using a v3 sourcemap file or in-memory map JSON, and
 * appends a code frame for the top mapped location.
 */
export function formatErrorWithSourceMap(
  rawError: unknown,
  target: FormatErrorSourceMapTarget
): string {
  const text =
    rawError instanceof Error
      ? rawError.stack || `${rawError.name}: ${rawError.message}`
      : String(rawError);

  let rawMapJson = target.mapContent;
  if (!rawMapJson && target.map && existsSync(target.map)) {
    try {
      rawMapJson = readFileSync(target.map, 'utf-8');
    } catch {
      return text;
    }
  }

  if (!rawMapJson) {
    return text;
  }

  let trace: TraceMap;
  try {
    trace = new TraceMap(JSON.parse(rawMapJson));
  } catch {
    return text;
  }

  const targetNormalized = normalizeComparePath(target.js);
  const lines = text.split(/\r?\n/);
  const remappedLines: string[] = [];
  let topLocation: { source: string; line: number; column: number } | null = null;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const match = STACK_FRAME_RE.exec(line) || BARE_FRAME_RE.exec(line);

    if (match) {
      const prefix = match[1];
      const file = match[2];
      const genLine = Number(match[3]);
      const genCol = Number(match[4]);
      const suffix = match[5] ?? '';

      if (normalizeComparePath(file) === targetNormalized) {
        const pos = originalPositionFor(trace, {
          line: genLine,
          column: Math.max(0, genCol - 1),
        });

        if (pos.source && pos.line !== null && pos.column !== null) {
          const col1 = pos.column + 1;
          remappedLines.push(`${prefix}${pos.source}:${pos.line}:${col1}${suffix}`);
          if (!topLocation) {
            topLocation = { source: pos.source, line: pos.line, column: col1 };
          }
          continue;
        }
      }
    }

    remappedLines.push(line);
  }

  if (topLocation) {
    const srcLine = getSourceLineFromTrace(trace, topLocation.source, topLocation.line);
    if (srcLine !== null) {
      const lineLabel = `${topLocation.line} | `;
      const pointerOffset = ' '.repeat(
        lineLabel.length + Math.max(0, topLocation.column - 1)
      );
      remappedLines.push('');
      remappedLines.push(
        `  at ${topLocation.source}:${topLocation.line}:${topLocation.column}`
      );
      remappedLines.push(`  ${lineLabel}${srcLine}`);
      remappedLines.push(`  ${pointerOffset}^`);
    }
  }

  return remappedLines.join('\n');
}
