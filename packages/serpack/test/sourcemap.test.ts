import MagicString from 'magic-string';
import {
  EncodedSourceMap,
  originalPositionFor,
  TraceMap,
} from '@jridgewell/trace-mapping';
import { composeModuleSourceMap } from '../src';

describe('composeModuleSourceMap', () => {
  it('composes SWC and stage-1 sourcemaps without infinite recursion on POSIX paths', () => {
    const filename = '/home/runner/work/sendary/sendary/scripts/build.ts';
    const originalSource = 'const a = 1;\nconst b = 2;\n';

    const s = new MagicString(originalSource);
    s.prepend('/* injected */\n');
    const stage1Map = s.generateMap({
      hires: 'boundary',
      source: filename,
      includeContent: true,
    }) as unknown as EncodedSourceMap;

    const swcMap: EncodedSourceMap = {
      version: 3,
      file: filename,
      sources: [filename],
      names: [],
      mappings: 'AAAA;AACA;AACA',
    };

    const composed = composeModuleSourceMap(
      swcMap,
      stage1Map,
      filename,
      originalSource
    );

    expect(composed.sources).toEqual([filename]);
    expect(composed.sourcesContent).toEqual([originalSource]);

    const trace = new TraceMap(composed);
    const pos = originalPositionFor(trace, { line: 3, column: 0 });
    expect(pos.source).toBe(filename);
    expect(pos.line).toBe(2);
    expect(pos.column).toBe(0);
  });

  it('composes SWC and stage-1 sourcemaps accurately on Windows paths', () => {
    const filename = 'C:\\Users\\dev\\sendary\\scripts\\build.ts';
    const expectedNormalized = 'C:/Users/dev/sendary/scripts/build.ts';
    const originalSource = 'const a = 1;\nconst b = 2;\n';

    const s = new MagicString(originalSource);
    s.prepend('/* injected */\n');
    const stage1Map = s.generateMap({
      hires: 'boundary',
      source: filename,
      includeContent: true,
    }) as unknown as EncodedSourceMap;

    const swcMap: EncodedSourceMap = {
      version: 3,
      file: filename,
      sources: [filename],
      names: [],
      mappings: 'AAAA;AACA;AACA',
    };

    const composed = composeModuleSourceMap(
      swcMap,
      stage1Map,
      filename,
      originalSource
    );

    expect(composed.sources).toEqual([expectedNormalized]);
    expect(composed.sourcesContent).toEqual([originalSource]);

    const trace = new TraceMap(composed);
    const pos = originalPositionFor(trace, { line: 3, column: 0 });
    expect(pos.source).toBe(expectedNormalized);
    expect(pos.line).toBe(2);
    expect(pos.column).toBe(0);
  });

  it('guards against recursion for multi-source maps on POSIX paths', () => {
    const filename = '/home/runner/work/sendary/sendary/scripts/build.ts';
    const otherFile = '/home/runner/work/sendary/sendary/scripts/other.ts';
    const originalSource = 'const a = 1;\nconst b = 2;\n';

    const s = new MagicString(originalSource);
    s.prepend('/* injected */\n');
    const stage1Map = s.generateMap({
      hires: 'boundary',
      source: filename,
      includeContent: true,
    }) as unknown as EncodedSourceMap;

    const swcMap: EncodedSourceMap = {
      version: 3,
      file: filename,
      sources: [filename, otherFile],
      names: [],
      mappings: 'AAAA;AACA;AACA',
    };

    const composed = composeModuleSourceMap(
      swcMap,
      stage1Map,
      filename,
      originalSource
    );

    expect(composed.sources).toEqual([filename]);
    const trace = new TraceMap(composed);
    const pos = originalPositionFor(trace, { line: 3, column: 0 });
    expect(pos.line).toBe(2);
  });
});
