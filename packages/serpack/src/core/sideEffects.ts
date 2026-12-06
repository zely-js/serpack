import { readFileSync } from 'fs';
import { dirname, relative } from 'path';
import { Comment, Node, Program } from 'oxc-parser';
import { findPackage } from '../lib/root';

export interface SideEffectsOptions {
  /**
   * Respect `package.json` `"sideEffects"` field (`false`, `true`, or glob array).
   * @default true
   */
  packageJson?: boolean;
  /**
   * Prune unused imports (including side-effect-only imports) when the target
   * module is determined to be side-effect-free.
   * @default true
   */
  unusedImports?: boolean;
  /**
   * Analyze top-level AST statements to detect pure modules when `package.json`
   * does not explicitly declare `"sideEffects"`.
   * @default false
   */
  analyzeAst?: boolean;
  /**
   * Custom predicate: return `true` if `filename` has side effects,
   * `false` if pure, or `undefined` to fall back to built-in checks.
   */
  hasSideEffects?: (filename: string) => boolean | undefined;
}

export type SideEffectsConfig = boolean | SideEffectsOptions;

export interface NormalizedSideEffectsOptions {
  enabled: boolean;
  packageJson: boolean;
  unusedImports: boolean;
  analyzeAst: boolean;
  hasSideEffects?: (filename: string) => boolean | undefined;
}

export function normalizeSideEffectsOptions(
  config?: SideEffectsConfig
): NormalizedSideEffectsOptions {
  if (!config) {
    return {
      enabled: false,
      packageJson: false,
      unusedImports: false,
      analyzeAst: false,
    };
  }

  if (config === true) {
    return {
      enabled: true,
      packageJson: true,
      unusedImports: true,
      analyzeAst: true,
    };
  }

  return {
    enabled: true,
    packageJson: config.packageJson ?? true,
    unusedImports: config.unusedImports ?? true,
    analyzeAst: config.analyzeAst ?? false,
    hasSideEffects: config.hasSideEffects,
  };
}

type ParsedPkgSideEffects =
  | { kind: 'boolean'; value: boolean }
  | { kind: 'patterns'; rootDir: string; matchers: RegExp[] }
  | { kind: 'unset' };

/**
 * Converts a `package.json` `sideEffects` glob pattern (e.g. `*.css`, `./src/init.ts`)
 * into a compiled RegExp for fast matching.
 */
function globToRegExp(pattern: string): RegExp {
  let clean = pattern.replace(/\\/g, '/');
  if (clean.startsWith('./')) {
    clean = clean.slice(2);
  }
  // If pattern has no slash (e.g. "*.css"), match any path ending with it
  const prefix = clean.includes('/') ? '^' : '(^|/)';
  const escaped = clean
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*\*/g, '.*')
    .replace(/\*/g, '[^/]*')
    .replace(/\?/g, '[^/]');
  return new RegExp(`${prefix}${escaped}$`);
}

/**
 * Resolves and caches `package.json` `"sideEffects"` metadata and AST purity results.
 */
export class SideEffectsAnalyzer {
  readonly options: NormalizedSideEffectsOptions;

  private pkgCache = new Map<string, ParsedPkgSideEffects>();

  private moduleResultCache = new Map<string, boolean>();

  constructor(config?: SideEffectsConfig) {
    this.options = normalizeSideEffectsOptions(config);
  }

  /**
   * Returns `true` if `filename` may have side effects, `false` if it is pure.
   * When `sourceProgram` is provided and `package.json` does not declare `sideEffects`,
   * `analyzeAst` can determine purity from top-level AST statements.
   */
  hasSideEffects(
    filename: string,
    program?: Program,
    comments?: Comment[]
  ): boolean {
    if (!this.options.enabled) return true;

    const cached = this.moduleResultCache.get(filename);
    if (cached !== undefined) return cached;

    if (this.options.hasSideEffects) {
      const custom = this.options.hasSideEffects(filename);
      if (custom !== undefined) {
        this.moduleResultCache.set(filename, custom);
        return custom;
      }
    }

    if (this.options.packageJson) {
      const pkgResult = this.checkPackageJson(filename);
      if (pkgResult !== undefined) {
        this.moduleResultCache.set(filename, pkgResult);
        return pkgResult;
      }
    }

    if (this.options.analyzeAst && program) {
      const astHasSideEffects = hasProgramSideEffects(program, comments);
      this.moduleResultCache.set(filename, astHasSideEffects);
      return astHasSideEffects;
    }

    // Without explicit purity info, conservatively assume side effects exist
    return true;
  }

  /**
   * Checks `package.json` `"sideEffects"` for `filename`.
   * Returns `true`/`false` if explicitly covered, or `undefined` if unset.
   */
  private checkPackageJson(filename: string): boolean | undefined {
    const pkgPath = findPackage(dirname(filename));
    if (!pkgPath) return undefined;

    let parsed = this.pkgCache.get(pkgPath);
    if (!parsed) {
      try {
        const raw = JSON.parse(readFileSync(pkgPath, 'utf-8'));
        const se = raw.sideEffects;
        if (typeof se === 'boolean') {
          parsed = { kind: 'boolean', value: se };
        } else if (Array.isArray(se)) {
          parsed = {
            kind: 'patterns',
            rootDir: dirname(pkgPath),
            matchers: se
              .filter((item): item is string => typeof item === 'string')
              .map(globToRegExp),
          };
        } else {
          parsed = { kind: 'unset' };
        }
      } catch {
        parsed = { kind: 'unset' };
      }
      this.pkgCache.set(pkgPath, parsed);
    }

    if (parsed.kind === 'boolean') {
      return parsed.value;
    }

    if (parsed.kind === 'patterns') {
      const rel = relative(parsed.rootDir, filename).replace(/\\/g, '/');
      for (let i = 0; i < parsed.matchers.length; i += 1) {
        if (parsed.matchers[i].test(rel)) {
          return true;
        }
      }
      return false;
    }

    return undefined;
  }
}

function hasPureAnnotation(nodeStart: number, comments?: Comment[]): boolean {
  if (!comments || comments.length === 0) return false;
  for (let i = 0; i < comments.length; i += 1) {
    const c = comments[i];
    if (c.end <= nodeStart && nodeStart - c.end <= 16) {
      if (c.value.includes('#__PURE__') || c.value.includes('@__PURE__')) {
        return true;
      }
    }
  }
  return false;
}

function isPureExpression(node: Node | null | undefined, comments?: Comment[]): boolean {
  if (!node) return true;

  switch (node.type) {
    case 'Literal':
    case 'Identifier':
    case 'ThisExpression':
    case 'FunctionExpression':
    case 'ArrowFunctionExpression':
    case 'ClassExpression':
      return true;
    case 'ArrayExpression':
      return node.elements.every((el) => !el || (el.type !== 'SpreadElement' && isPureExpression(el, comments)));
    case 'ObjectExpression':
      return node.properties.every(
        (prop) =>
          prop.type === 'Property' &&
          !prop.computed &&
          isPureExpression(prop.value as Node, comments)
      );
    case 'UnaryExpression':
      return node.operator !== 'delete' && isPureExpression(node.argument as Node, comments);
    case 'BinaryExpression':
    case 'LogicalExpression':
      return (
        isPureExpression(node.left as Node, comments) &&
        isPureExpression(node.right as Node, comments)
      );
    case 'ConditionalExpression':
      return (
        isPureExpression(node.test as Node, comments) &&
        isPureExpression(node.consequent as Node, comments) &&
        isPureExpression(node.alternate as Node, comments)
      );
    case 'ParenthesizedExpression':
    case 'TSAsExpression':
    case 'TSTypeAssertion':
    case 'TSSatisfiesExpression':
    case 'TSNonNullExpression':
      return isPureExpression(node.expression as Node, comments);
    case 'CallExpression':
    case 'NewExpression':
      return (
        hasPureAnnotation(node.start, comments) &&
        node.arguments.every((arg) => isPureExpression(arg as Node, comments))
      );
    default:
      return false;
  }
}

function isPureDeclaration(node: Node | null | undefined, comments?: Comment[]): boolean {
  if (!node) return true;

  switch (node.type) {
    case 'FunctionDeclaration':
    case 'ClassDeclaration':
    case 'TSTypeAliasDeclaration':
    case 'TSInterfaceDeclaration':
      return true;
    case 'VariableDeclaration':
      return node.declarations.every((decl) => isPureExpression(decl.init as Node, comments));
    default:
      return false;
  }
}

/**
 * Checks whether a parsed module's top-level statements can produce side effects
 * at evaluation time.
 */
export function hasProgramSideEffects(
  program: Program,
  comments?: Comment[]
): boolean {
  const { body } = program;
  for (let i = 0; i < body.length; i += 1) {
    const stmt = body[i] as Node;

    switch (stmt.type) {
      case 'EmptyStatement':
      case 'ImportDeclaration':
      case 'ExportAllDeclaration':
      case 'FunctionDeclaration':
      case 'ClassDeclaration':
      case 'TSTypeAliasDeclaration':
      case 'TSInterfaceDeclaration':
        break;
      case 'ExportNamedDeclaration':
        if (stmt.declaration && !isPureDeclaration(stmt.declaration as Node, comments)) {
          return true;
        }
        break;
      case 'ExportDefaultDeclaration':
        if (
          !isPureDeclaration(stmt.declaration as Node, comments) &&
          !isPureExpression(stmt.declaration as Node, comments)
        ) {
          return true;
        }
        break;
      case 'VariableDeclaration':
        if (!isPureDeclaration(stmt, comments)) {
          return true;
        }
        break;
      case 'ExpressionStatement':
        if (!isPureExpression(stmt.expression as Node, comments)) {
          return true;
        }
        break;
      default:
        return true;
    }
  }

  return false;
}
