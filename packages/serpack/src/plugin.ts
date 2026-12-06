import MagicString from 'magic-string';
import type { Program } from 'oxc-parser';
import type { CompilerOptions } from './core';

export interface PluginContext {
  filename: {
    original: string;
    resolved: string;
  };
  /** Original source */
  source?: string;
}

export type PluginContextOnCompile = {
  /** MagicString wrapping the original TS/JS source */
  s: MagicString;
  /** Parsed original TS/JS AST from oxc-parser */
  ast?: Program;
} & PluginContext;

type CompilerOutput<T = unknown> = Promise<T | void> | T | void;

export interface PluginContextOnResolve {
  resolved: string | undefined;
  original: {
    dirname: string;
    to: string;
  };
  type: 'internal' | 'external';
  by?: string;
}

export type Promisable<T> = Promise<T> | T;

export interface Plugin {
  /** `name` is used for debugging */
  name?: string;

  onSetup?(compilerOptions: CompilerOptions): CompilerOptions | void;

  onLoad?(context: PluginContext): Promisable<{ code?: string; source?: string } | void>;

  onCompile?(
    context: PluginContextOnCompile
  ): Promisable<CompilerOutput<{ code?: string; map?: unknown }>>;

  onResolve?(context: PluginContextOnResolve): string | void;

  onBundle?(): Promisable<CompilerOutput<void>>;
}
