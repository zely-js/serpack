import { spawnSync } from 'child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve } from 'path';

const CLI_PATH = resolve(__dirname, '../dist/cli.js');

describe('serpack CLI', () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'serpack-cli-test-'));
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('emits runtime errors remapped via sourcemap to original TypeScript source', () => {
    const entryPath = join(tempDir, 'fail.ts');
    writeFileSync(
      entryPath,
      [
        'export interface CrashPayload { reason: string; }',
        'function boom(payload: CrashPayload): never {',
        '  throw new Error(payload.reason);',
        '}',
        'boom({ reason: "cli-sourcemap-boom" });',
      ].join('\n'),
    );

    const res = spawnSync(process.execPath, [CLI_PATH, entryPath], {
      encoding: 'utf-8',
    });

    expect(res.status).not.toBe(0);
    expect(res.stderr).toContain('cli-sourcemap-boom');
    expect(res.stderr).toContain(`${entryPath.replace(/\\/g, '/')}:3:`);
    expect(res.stderr).toContain('throw new Error(payload.reason);');
  });

  it('loads .serpackrc.ts with --cwd and resolves entry relative to cwd', () => {
    const entryPath = join(tempDir, 'index.ts');
    const rcPath = join(tempDir, '.serpackrc.ts');

    writeFileSync(
      rcPath,
      [
        'export default {',
        '  compilerOptions: {',
        '    banner: "console.log(\'FROM_SERPACKRC\');",',
        '  },',
        '};',
      ].join('\n'),
    );

    writeFileSync(entryPath, 'console.log("FROM_ENTRY");');

    const res = spawnSync(process.execPath, [CLI_PATH, 'index.ts', `--cwd=${tempDir}`], {
      encoding: 'utf-8',
    });

    expect(res.status).toBe(0);
    expect(res.stdout).toContain('FROM_SERPACKRC');
    expect(res.stdout).toContain('FROM_ENTRY');
  });

  it('exposes --dev and dev command in CLI help', () => {
    const res = spawnSync(process.execPath, [CLI_PATH, '--help'], {
      encoding: 'utf-8',
    });

    expect(res.status).toBe(0);
    expect(res.stdout).toContain('--dev, -d');
    expect(res.stdout).toContain('dev [entry]');
  });
});
