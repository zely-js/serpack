/* eslint-disable no-await-in-loop */
import { generate } from 'astring';
import { Node, walk } from 'estree-walker';
import MagicString from 'magic-string';
import { CallExpression, parseSync, Program } from 'oxc-parser';
import type { ModuleLang } from './constants';
import type { DependencyEdge } from './graph';
import type { ModuleResolver } from './resolver';
import type { SideEffectsAnalyzer } from './sideEffects';

export type CallerModifier = (
  node: CallExpression,
  parent: Node | null,
  ctx: { filename: string },
) => Node | void;

export interface AnalyzeOptions {
  filename: string;
  dirname: string;
  source: string;
  lang: ModuleLang;
  resolver: ModuleResolver;
  sideEffects?: SideEffectsAnalyzer;
  callerModifier?: CallerModifier;
  onCompileHooks?: Array<
    (ctx: {
      filename: { original: string; resolved: string };
      s: MagicString;
      source: string;
      ast: Program;
    }) => Promise<unknown> | unknown
  >;
  originalSpecifier: string;
  enableSourcemap: boolean;
}

export interface AnalyzeResult {
  /** MagicString instance holding source-level edits */
  s: MagicString;
  /** Parsed original TS/JS AST */
  ast: Program;
  /** Discovered dependency edges with byte spans in `s.original` (or post-hook source) */
  dependencies: DependencyEdge[];
  /** Whether any source-level edit was applied before specifier rewriting */
  hasSourceEdits: boolean;
  /** Whether this module has top-level side effects (when sideEffects analysis is enabled) */
  hasSideEffects: boolean;
}

/**
 * Collects ESM static import/export and CommonJS `require(...)` dependencies
 * from the original TS/JS source using `oxc-parser`, and runs source-level
 * AST modifiers (`modifier.caller`), `onCompile` plugins, and unused-import
 * side-effect pruning on the original code.
 */
export async function analyzeModule(options: AnalyzeOptions): Promise<AnalyzeResult> {
  const {
    filename,
    dirname: fileDir,
    source,
    lang,
    resolver,
    sideEffects,
    callerModifier,
    onCompileHooks,
    enableSourcemap,
  } = options;

  const parseLang = lang === 'json' || lang === 'other' ? 'js' : lang;
  const parsed = parseSync(filename, source, {
    lang: parseLang,
    sourceType: 'unambiguous',
  });

  const s = new MagicString(source, enableSourcemap ? { filename } : undefined);
  const dependencies: DependencyEdge[] = [];

  const checkUnusedImports = Boolean(
    sideEffects?.options.enabled && sideEffects.options.unusedImports,
  );
  const importedLocalCounts = checkUnusedImports ? new Map<string, number>() : null;

  const { staticImports, staticExports } = parsed.module;
  const importEdgeMeta: Array<{
    edge: DependencyEdge;
    locals: string[];
  }> = [];

  for (let i = 0; i < staticImports.length; i += 1) {
    const imp = staticImports[i];
    // Skip TypeScript type-only imports (`import type ...`)
    if (imp.entries.length > 0 && imp.entries.every((entry) => entry.isType)) {
      continue;
    }

    const spec = imp.moduleRequest.value;
    const resolved = resolver.resolve(fileDir, spec, filename);

    const edge: DependencyEdge = {
      specifier: spec,
      resolved,
      specifierStart: imp.moduleRequest.start,
      specifierEnd: imp.moduleRequest.end,
      importStart: imp.start,
      importEnd: imp.end,
    };

    if (importedLocalCounts) {
      const locals: string[] = [];
      for (let j = 0; j < imp.entries.length; j += 1) {
        const entry = imp.entries[j];
        if (entry.isType) continue;
        const local = entry.localName.value;
        locals.push(local);
        if (!importedLocalCounts.has(local)) {
          importedLocalCounts.set(local, 0);
        }
      }
      importEdgeMeta.push({ edge, locals });
    }

    dependencies.push(edge);
  }

  for (let i = 0; i < staticExports.length; i += 1) {
    const exp = staticExports[i];
    let lastReqStart = -1;
    for (let j = 0; j < exp.entries.length; j += 1) {
      const entry = exp.entries[j];
      if (!entry.moduleRequest || entry.isType) continue;
      if (entry.moduleRequest.start === lastReqStart) continue;
      lastReqStart = entry.moduleRequest.start;

      const spec = entry.moduleRequest.value;
      dependencies.push({
        specifier: spec,
        resolved: resolver.resolve(fileDir, spec, filename),
        specifierStart: entry.moduleRequest.start,
        specifierEnd: entry.moduleRequest.end,
      });
    }
  }

  // Walk the AST when `require`, `modifier.caller`, or unused-import tracking is needed
  const needsWalk =
    Boolean(callerModifier) ||
    source.includes('require') ||
    (importedLocalCounts !== null && importedLocalCounts.size > 0);

  if (needsWalk) {
    walk(parsed.program as unknown as Node, {
      enter(node, parent) {
        // Skip ImportDeclaration internals and TypeScript type-only AST nodes
        if (node.type === 'ImportDeclaration' || node.type.startsWith('TS')) {
          if (
            node.type === 'ImportDeclaration' ||
            node.type.startsWith('TSType') ||
            node.type === 'TSInterfaceDeclaration'
          ) {
            this.skip();
            return;
          }
        }

        if (
          importedLocalCounts &&
          node.type === 'Identifier' &&
          importedLocalCounts.has(node.name)
        ) {
          const isMemberProp =
            parent &&
            parent.type === 'MemberExpression' &&
            !parent.computed &&
            parent.property === node;
          const isObjKey =
            parent &&
            parent.type === 'Property' &&
            !parent.computed &&
            !parent.shorthand &&
            parent.key === node;

          if (!isMemberProp && !isObjKey) {
            importedLocalCounts.set(node.name, importedLocalCounts.get(node.name)! + 1);
          }
        }

        if (
          node.type === 'CallExpression' &&
          node.callee.type === 'Identifier' &&
          node.callee.name === 'require' &&
          node.arguments.length > 0 &&
          node.arguments[0].type === 'Literal' &&
          typeof node.arguments[0].value === 'string'
        ) {
          const arg = node.arguments[0];
          const spec = arg.value as string;
          dependencies.push({
            specifier: spec,
            resolved: resolver.resolve(fileDir, spec, filename),
            specifierStart: arg.start,
            specifierEnd: arg.end,
          });
        }
      },
      leave(node, parent) {
        if (callerModifier && node.type === 'CallExpression') {
          const replacement = callerModifier(node as unknown as CallExpression, parent, {
            filename,
          });
          if (replacement && replacement !== (node as unknown as CallExpression)) {
            s.overwrite(node.start, node.end, generate(replacement as unknown as Node));
          }
        }
      },
    });
  }

  // Mark unused/side-effect-only imports and eagerly prune package.json pure targets
  if (importedLocalCounts && sideEffects) {
    for (let i = 0; i < importEdgeMeta.length; i += 1) {
      const { edge, locals } = importEdgeMeta[i];
      const isUnused =
        locals.length === 0 ||
        locals.every((name) => (importedLocalCounts.get(name) || 0) === 0);

      if (!isUnused) continue;

      edge.isUnusedImport = true;

      if (edge.resolved && !sideEffects.hasSideEffects(edge.resolved)) {
        // Target is already known pure via package.json / custom filter: prune immediately
        edge.pruned = true;
        if (edge.importStart !== undefined && edge.importEnd !== undefined) {
          s.remove(edge.importStart, edge.importEnd);
        }
      }
    }
  }

  if (onCompileHooks && onCompileHooks.length > 0) {
    for (let i = 0; i < onCompileHooks.length; i += 1) {
      await onCompileHooks[i]({
        filename: {
          original: filename,
          resolved: filename,
        },
        s,
        source,
        ast: parsed.program,
      });
    }
  }

  const moduleHasSideEffects = sideEffects
    ? sideEffects.hasSideEffects(filename, parsed.program, parsed.comments)
    : true;

  return {
    s,
    ast: parsed.program,
    dependencies,
    hasSourceEdits: s.hasChanged(),
    hasSideEffects: moduleHasSideEffects,
  };
}
