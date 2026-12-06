import type { EncodedSourceMap } from '@jridgewell/trace-mapping';
import type { ModuleLang } from './constants';

export interface DependencyEdge {
  /** Raw specifier written in source (e.g. `./foo`, `lodash`) */
  specifier: string;
  /** Resolved absolute path if internal/bundled, or `null` if external */
  resolved: string | null;
  /** Byte/char span of the specifier literal in the pre-transpile source */
  specifierStart: number;
  specifierEnd: number;
  /** Byte/char span of the full import statement (for unused/side-effect pruning) */
  importStart?: number;
  importEnd?: number;
  /** True when the import has no runtime-used bindings in this module */
  isUnusedImport?: boolean;
  /** True when the dependency was pruned by side-effect analysis */
  pruned?: boolean;
}

export interface ModuleRecord {
  /** Resolved absolute file path */
  filename: string;
  /** Original specifier that first led to this module */
  originalSpecifier: string;
  /** Language detected from extension */
  lang: ModuleLang;
  /** Original unmodified source from disk (or onLoad) */
  originalSource: string;
  /** Source after AST/plugin edits (before SWC transpilation) */
  modifiedSource: string;
  /** Sourcemap from stage 1 (modifiedSource -> originalSource), if edited & sourcemap enabled */
  stage1Map: EncodedSourceMap | null;
  /** Extracted dependency edges */
  dependencies: DependencyEdge[];
  /** Final transpiled JS code ready for bundling */
  code: string;
  /** Final composed sourcemap (code -> originalSource), if sourcemap enabled */
  map: EncodedSourceMap | null;
}

/**
 * Stores discovered modules and computes deterministic `sp:<id>` indices
 * via depth-first traversal from the entry point.
 */
export class ModuleGraph {
  readonly nodes = new Map<string, ModuleRecord>();

  readonly ids = new Map<string, number>();

  /**
   * Assigns deterministic 0-based numeric IDs to all reachable modules
   * in DFS pre-order starting from `entry`.
   */
  assignDeterministicIds(entry: string): Map<string, number> {
    this.ids.clear();
    let nextId = 0;

    const visit = (filename: string) => {
      if (this.ids.has(filename)) return;
      this.ids.set(filename, nextId);
      nextId += 1;

      const node = this.nodes.get(filename);
      if (!node) return;

      for (let i = 0; i < node.dependencies.length; i += 1) {
        const dep = node.dependencies[i];
        if (dep.resolved && !dep.pruned) {
          visit(dep.resolved);
        }
      }
    };

    visit(entry);
    return this.ids;
  }
}
