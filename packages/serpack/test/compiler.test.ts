/* eslint-disable no-template-curly-in-string */
import { mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { originalPositionFor, TraceMap } from '@jridgewell/trace-mapping';
import { compile, Compiler, getDependencies } from '../src';

describe('rewritten Compiler', () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'serpack-test-'));
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('runs onCompile and modifier.caller on original TypeScript source and fires onLoad once', async () => {
    const helperPath = join(tempDir, 'helper.ts');
    const entryPath = join(tempDir, 'index.ts');

    writeFileSync(
      helperPath,
      [
        'export interface User { name: string; }',
        'export function greet(user: User): string {',
        '  return `Hello, ${user.name}`;',
        '}',
      ].join('\n')
    );

    writeFileSync(
      entryPath,
      [
        "import { greet, User } from './helper';",
        'const u: User = { name: "Serpack" };',
        'export const result = greet(u);',
      ].join('\n')
    );

    const loadCounts = new Map<string, number>();
    const onCompileSources: string[] = [];
    const seenCallers: string[] = [];

    const output = await compile(entryPath, {
      modifier: {
        caller(node) {
          if (node.callee.type === 'Identifier') {
            seenCallers.push(node.callee.name);
          }
          return node;
        },
      },
      plugins: [
        {
          name: 'source-first-check',
          onLoad(ctx) {
            loadCounts.set(
              ctx.filename.resolved,
              (loadCounts.get(ctx.filename.resolved) || 0) + 1
            );
          },
          onCompile(ctx) {
            onCompileSources.push(ctx.s.toString());
          },
        },
      ],
    });

    // `onLoad` must fire exactly once per resolved module
    expect(loadCounts.get(entryPath)).toBe(1);
    expect(loadCounts.get(helperPath)).toBe(1);

    // `onCompile` must receive original TypeScript syntax (interfaces, type annotations)
    expect(onCompileSources.some((src) => src.includes('export interface User'))).toBe(true);
    expect(onCompileSources.some((src) => src.includes('const u: User'))).toBe(true);
    expect(seenCallers).toContain('greet');

    // Execute compiled bundle in-memory and verify export
    const mod = { exports: {} as Record<string, unknown> };
    const fn = new Function('require', 'module', 'exports', output.code);
    fn(require, mod, mod.exports);
    expect(mod.exports.result).toBe('Hello, Serpack');
  });

  it('produces accurate v3 sourcemaps pointing to original TypeScript lines and content', async () => {
    const boomPath = join(tempDir, 'boom.ts');
    const dataPath = join(tempDir, 'data.json');
    const entryPath = join(tempDir, 'index.ts');

    writeFileSync(
      boomPath,
      [
        'export interface BoomConfig { reason: string; }',
        'export function triggerBoom(cfg: BoomConfig): never {',
        '  throw new Error(cfg.reason);',
        '}',
      ].join('\n')
    );

    writeFileSync(
      dataPath,
      JSON.stringify({ name: 'serpack', version: 2 }, null, 2)
    );

    writeFileSync(
      entryPath,
      [
        "import { triggerBoom } from './boom';",
        "import data from './data.json';",
        'export function run() {',
        '  return triggerBoom({ reason: data.name });',
        '}',
      ].join('\n')
    );

    const output = await compile(entryPath, {
      banner: '/* test-banner */',
      sourcemap: true,
      plugins: [
        {
          name: 'prepend-plugin',
          onCompile(ctx) {
            ctx.s.prepend('/* injected */\n');
          },
        },
      ],
    });

    expect(output.map).toBeTruthy();
    const rawMap = JSON.parse(output.map!);
    const trace = new TraceMap(rawMap);

    // Verify original TypeScript source (not compiled JS) is in sourcesContent
    const boomIdx = rawMap.sources.findIndex((s: string) => s.endsWith('boom.ts'));
    expect(boomIdx).toBeGreaterThanOrEqual(0);
    expect(rawMap.sourcesContent[boomIdx]).toContain('export interface BoomConfig');

    // Locate `throw new Error` in generated bundle and verify it maps to boom.ts line 3
    const lines = output.code.split('\n');
    const genLineIdx = lines.findIndex((l) => l.includes('throw new Error'));
    expect(genLineIdx).toBeGreaterThan(0);
    const genCol = lines[genLineIdx].indexOf('new Error');

    const pos = originalPositionFor(trace, {
      line: genLineIdx + 1,
      column: genCol,
    });

    expect(pos.source).toBeTruthy();
    expect(pos.source!.endsWith('boom.ts')).toBe(true);
    expect(pos.line).toBe(3);
  });

  it('assigns deterministic module IDs and handles circular dependencies', async () => {
    const aPath = join(tempDir, 'a.ts');
    const bPath = join(tempDir, 'b.ts');
    const entryPath = join(tempDir, 'entry.ts');

    writeFileSync(aPath, "import { b } from './b'; export const a = () => 'a' + (b ? '' : '');");
    writeFileSync(bPath, "import './a'; export const b = 42;");
    writeFileSync(entryPath, "import { a } from './a'; export const out = a();");

    const c1 = new Compiler(entryPath);
    await c1.compile();
    const c2 = new Compiler(entryPath);
    await c2.compile();

    expect(c1.id).toEqual(c2.id);
    expect(Object.keys(c1.id)).toHaveLength(3);

    const deps = await getDependencies(entryPath);
    expect(deps).toContain(entryPath);
    expect(deps).toContain(aPath);
    expect(deps).toContain(bPath);
  });
});
