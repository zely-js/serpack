import { mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { compile, Compiler } from '../src';

describe('sideEffects feature', () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'serpack-se-'));
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('prunes unused pure modules when package.json sets sideEffects: false', async () => {
    writeFileSync(
      join(tempDir, 'package.json'),
      JSON.stringify({ name: 'se-test', sideEffects: false })
    );

    const purePath = join(tempDir, 'pure.ts');
    const usedPath = join(tempDir, 'used.ts');
    const entryPath = join(tempDir, 'index.ts');

    writeFileSync(purePath, 'export const unusedVal = "SHOULD_BE_PRUNED";');
    writeFileSync(usedPath, 'export const usedVal = "KEPT";');
    writeFileSync(
      entryPath,
      [
        "import './pure';",
        "import { unusedVal } from './pure';",
        "import { usedVal } from './used';",
        'export const out = usedVal;',
      ].join('\n')
    );

    const compiler = new Compiler(entryPath, { sideEffects: true });
    await compiler.compile();
    const bundle = await compiler.bundle();

    expect(compiler.id[purePath]).toBeUndefined();
    expect(compiler.id[usedPath]).toBeDefined();
    expect(bundle.code).not.toContain('SHOULD_BE_PRUNED');
    expect(bundle.code).toContain('KEPT');
  });

  it('respects package.json sideEffects glob pattern array', async () => {
    writeFileSync(
      join(tempDir, 'package.json'),
      JSON.stringify({ name: 'se-glob', sideEffects: ['./keep-me.ts'] })
    );

    const keepPath = join(tempDir, 'keep-me.ts');
    const dropPath = join(tempDir, 'drop-me.ts');
    const entryPath = join(tempDir, 'index.ts');

    writeFileSync(keepPath, 'export const sideEffectMarker = "KEPT_EFFECT";');
    writeFileSync(dropPath, 'export const pureMarker = "DROPPED_PURE";');
    writeFileSync(
      entryPath,
      ["import './keep-me';", "import './drop-me';", 'export const ok = true;'].join('\n')
    );

    const output = await compile(entryPath, {
      sideEffects: { packageJson: true, unusedImports: true, analyzeAst: false },
    });

    expect(output.code).toContain('KEPT_EFFECT');
    expect(output.code).not.toContain('DROPPED_PURE');
  });

  it('analyzes top-level AST purity when package.json omits sideEffects', async () => {
    const pureAstPath = join(tempDir, 'pure-ast.ts');
    const impureAstPath = join(tempDir, 'impure-ast.ts');
    const entryPath = join(tempDir, 'index.ts');

    writeFileSync(
      pureAstPath,
      [
        'export interface PureType { id: number; }',
        'const helper = /*#__PURE__*/ (() => 123)();',
        'export function getPure(): number { return helper; }',
      ].join('\n')
    );

    writeFileSync(
      impureAstPath,
      [
        '(globalThis as Record<string, unknown>).__ran = true;',
        'export const marker = "IMPURE_KEPT";',
      ].join('\n')
    );

    writeFileSync(
      entryPath,
      [
        "import { getPure } from './pure-ast';",
        "import './impure-ast';",
        'export const ready = true;',
      ].join('\n')
    );

    const compiler = new Compiler(entryPath, { sideEffects: true });
    await compiler.compile();
    const bundle = await compiler.bundle();

    expect(compiler.id[pureAstPath]).toBeUndefined();
    expect(compiler.id[impureAstPath]).toBeDefined();
    expect(bundle.code).not.toContain('getPure');
    expect(bundle.code).toContain('IMPURE_KEPT');
  });
});
