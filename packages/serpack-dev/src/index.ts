import { ChildProcess, spawn } from 'child_process';
import { error } from '@serpack/logger';
import { loadConfig, Options } from 'serpack';
import { formatErrorWithSourceMap } from './sourcemapError';
import { Dev, OutfilePath } from './watch';

/**
 * Executes a compiled bundle in a child Node.js process and emits any runtime
 * errors remapped through the generated sourcemap.
 */
export function runWithSourceMap(
  outfile: OutfilePath,
  previousProcess?: ChildProcess | null
): ChildProcess {
  if (previousProcess && !previousProcess.killed) {
    previousProcess.kill();
  }

  const child = spawn(process.execPath, [outfile.js], {
    stdio: ['inherit', 'inherit', 'pipe'],
  });

  const stderrChunks: Buffer[] = [];
  child.stderr?.on('data', (chunk: Buffer) => {
    stderrChunks.push(chunk);
  });

  child.on('close', (code) => {
    if (stderrChunks.length === 0) return;
    const rawStderr = Buffer.concat(stderrChunks).toString('utf-8').trim();
    if (!rawStderr) return;

    if (code !== 0) {
      error(formatErrorWithSourceMap(rawStderr, outfile));
    } else {
      process.stderr.write(`${rawStderr}\n`);
    }
  });

  return child;
}

/**
 * Watches `entry` and its dependencies, re-running the compiled bundle on
 * changes and reporting runtime errors mapped to original source locations.
 */
export async function dev(entry: string, options?: Options): Promise<Dev> {
  const loaded = await loadConfig();
  const mergedOptions: Options = {
    ...loaded,
    ...options,
    compilerOptions: {
      sourcemap: true,
      ...loaded.compilerOptions,
      ...options?.compilerOptions,
    },
    dev: {
      map: true,
      ...loaded.dev,
      ...options?.dev,
    },
  };

  const devInstance = new Dev(entry, mergedOptions);
  let activeProcess: ChildProcess | null = null;

  devInstance.onChange((outfile) => {
    activeProcess = runWithSourceMap(outfile, activeProcess);
  });

  await devInstance.watch();
  return devInstance;
}

export * from './watch';
export { formatErrorWithSourceMap } from './sourcemapError';
