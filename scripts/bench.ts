import { mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { compile } from '../packages/serpack/src';

/**
 * Generates a temporary multi-file TypeScript module graph and benchmarks
 * compilation + bundling across different option combinations.
 */
async function main() {
  const dir = mkdtempSync(join(tmpdir(), 'serpack-bench-'));
  const fileCount = 50;

  try {
    const imports: string[] = [];
    for (let i = 0; i < fileCount; i += 1) {
      const modPath = join(dir, `mod_${i}.ts`);
      writeFileSync(
        modPath,
        [
          `export interface Item${i} { id: number; label: string; }`,
          `export function compute${i}(x: number): Item${i} {`,
          `  return { id: x + ${i}, label: 'item-' + ${i} };`,
          '}',
        ].join('\n'),
      );
      imports.push(`import { compute${i} } from './mod_${i}';`);
    }

    const entryPath = join(dir, 'index.ts');
    const calls = Array.from({ length: fileCount }, (_, i) => `compute${i}(${i})`).join(
      ', ',
    );
    writeFileSync(entryPath, `${imports.join('\n')}\nexport const all = [${calls}];\n`);

    const runCase = async (label: string, opts: Parameters<typeof compile>[1]) => {
      const t0 = performance.now();
      const out = await compile(entryPath, opts);
      const elapsed = (performance.now() - t0).toFixed(2);
      console.log(
        `${label}: ${elapsed}ms (code: ${out.code.length} bytes, map: ${out.map ? out.map.length : 0} bytes)`,
      );
    };

    // Warm up SWC / OXC native bindings
    await compile(entryPath, { sourcemap: false, minify: false });

    await runCase('50 TS modules (default)', { sourcemap: false, minify: false });
    await runCase('50 TS modules (sourcemap: true)', { sourcemap: true, minify: false });
    await runCase('50 TS modules (minify: true)', { sourcemap: false, minify: true });
    await runCase('50 TS modules (sourcemap + minify)', {
      sourcemap: true,
      minify: true,
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

main();
