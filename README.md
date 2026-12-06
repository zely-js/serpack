<div align="center">
  <h1>Serpack</h1>
  <p>a JavaScript/TypeScript tool for application development, powered by <a href="https://swc.rs">SWC</a>.</p>
  <a href="https://zely.vercel.app/serpack"><img src="https://img.shields.io/badge/docs-available-blue.svg" alt="Documentation"></a>
  <a href="https://npmjs.com/package/serpack"><img src="https://img.shields.io/npm/v/serpack.svg" alt="NPM Version"></a>
  <a href="https://npmjs.com/package/serpack"><img src="https://img.shields.io/npm/dt/serpack.svg" alt="NPM Downloads"></a>
</div>

---

Serpack is optimized for high-speed bundling and execution of TypeScript files, leveraging [swc](https://swc.rs/) as a transformer and [oxc](https://oxc.rs/) as a resolver for enhanced performance.

This project is designed to be a versatile tool for JavaScript and TypeScript development, providing fast compilation and module bundling capabilities. It is particularly useful for building CLI applications, server-side scripts, and other Node.js-based projects.  
By default, serpack is built to run Javascript/Typescript, but it also supports module bundling!

> [Read our documentation](https://zely.vercel.app/serpack)

## Features

- ⚡ **Lightning Fast**: Concurrent dependency discovery, cached resolution, and SWC transpilation.
- 📦 **Module Bundling**: Bundle multiple TypeScript/JavaScript/JSON files into a single output.
- 🚀 **Source-First AST & Plugins**: AST modifiers and `onCompile` plugins operate on original TypeScript/JavaScript before SWC runs.
- 🗺️ **End-to-End Sourcemaps**: Full v3 sourcemap composition across source edits, SWC, JSON modules, and bundle output (`external`, `inline`, `hidden`).
- 🌳 **Side-Effect Pruning**: Tree-shake unused pure imports via `package.json` `sideEffects` and AST purity analysis.

## CLI

```txt
$ serpack <path> [options]
```

- Development Mode (watch)

```txt
$ serpack <path> [options] --dev
```

## APIs

### `compile`

Compile a TypeScript or JavaScript file into executable code (and optional sourcemap).

```ts
import { compile } from 'serpack';

compile('foo/bar.ts', {
  sourcemap: true,
  sideEffects: true,
}).then(({ code, map }) => {
  eval(code);
});
```

> [`compile API documentation`](https://zely.vercel.app/serpack/compile)

## Supported Extensions

- **JavaScript**: `js`, `cjs`,`mjs`, `jsx`
- **TypeScript**: `ts`, `cts`, `mts`, `tsx`
- **JSON**: `json`

## Architecture

```mermaid
flowchart TD
    A[Original TS/JS Source] --> B[oxc-parser: AST, Modifiers & SideEffects]
    A --> C[oxc-resolver: Cached Resolution]

    B --> D[SWC: Concurrent Transpilation]
    C --> D

    D --> E[Bundler & Remapped Sourcemaps]
```

## LICENSE

MIT
