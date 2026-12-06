/* eslint-disable no-template-curly-in-string */
import { spawnSync } from 'child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { compile } from 'serpack';
import { formatErrorWithSourceMap, runWithSourceMap } from '../src';

describe('serpack-dev sourcemap error emission', () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'serpack-dev-test-'));
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('remaps runtime stack frames and formats a code frame from outfile.map', async () => {
    const entryPath = join(tempDir, 'app.ts');
    const outJs = join(tempDir, 'bundle.js');
    const outMap = join(tempDir, 'bundle.js.map');

    writeFileSync(
      entryPath,
      [
        'export interface AppConfig { label: string; }',
        'function failNow(cfg: AppConfig): never {',
        '  throw new Error(`boom:${cfg.label}`);',
        '}',
        'failNow({ label: "dev" });',
      ].join('\n')
    );

    const output = await compile(entryPath, { sourcemap: true });
    writeFileSync(outJs, output.code);
    writeFileSync(outMap, output.map!);

    const res = spawnSync(process.execPath, [outJs], { encoding: 'utf-8' });
    expect(res.status).not.toBe(0);

    const formatted = formatErrorWithSourceMap(res.stderr, {
      js: outJs,
      map: outMap,
    });

    expect(formatted).toContain('boom:dev');
    expect(formatted).toContain(`${entryPath.replace(/\\/g, '/')}:3:`);
    expect(formatted).toContain('throw new Error(`boom:${cfg.label}`);');
    expect(formatted).toContain('^');
  });

  it('runs a compiled file with runWithSourceMap and emits remapped error on failure', async () => {
    const entryPath = join(tempDir, 'crash.ts');
    const outJs = join(tempDir, 'crash.bundle.js');
    const outMap = join(tempDir, 'crash.bundle.js.map');

    writeFileSync(
      entryPath,
      [
        'const x: number = 1;',
        'if (x === 1) {',
        '  throw new Error("runtime-dev-error");',
        '}',
      ].join('\n')
    );

    const output = await compile(entryPath, { sourcemap: true });
    writeFileSync(outJs, output.code);
    writeFileSync(outMap, output.map!);

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    await new Promise<void>((resolve) => {
      const child = runWithSourceMap({ js: outJs, map: outMap });
      child.on('close', () => resolve());
    });

    expect(errSpy).toHaveBeenCalled();
    const logged = errSpy.mock.calls.map((c) => String(c[0])).join('\n');
    expect(logged).toContain('runtime-dev-error');
    expect(logged).toContain(`${entryPath.replace(/\\/g, '/')}:3:`);

    errSpy.mockRestore();
  });
});
