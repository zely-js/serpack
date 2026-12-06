import { existsSync } from 'fs';
import { dirname, join, normalize } from 'path';

/**
 * In-memory cache mapping directory paths to their nearest `package.json` path (or `null`).
 */
const packageRootCache = new Map<string, string | null>();

/**
 * Finds the nearest `package.json` starting from `dir` and walking upward.
 * Results are cached per directory to avoid repeated filesystem probes.
 */
export function findPackage(dir: string): string | null {
  let current = normalize(dir);
  const visited: string[] = [];

  while (current.length > 0) {
    const cached = packageRootCache.get(current);
    if (cached !== undefined) {
      for (let i = 0; i < visited.length; i += 1) {
        packageRootCache.set(visited[i], cached);
      }
      return cached;
    }

    visited.push(current);

    const candidate = join(current, 'package.json');
    if (existsSync(candidate)) {
      for (let i = 0; i < visited.length; i += 1) {
        packageRootCache.set(visited[i], candidate);
      }
      return candidate;
    }

    const parent = dirname(current);
    if (parent === current) {
      for (let i = 0; i < visited.length; i += 1) {
        packageRootCache.set(visited[i], null);
      }
      return null;
    }

    current = parent;
  }
}
