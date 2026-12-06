# AGENTS.md

Guidelines for AI coding agents working in the Serpack repository.

## Required Rules

1. **Write comments in English**
   - All code comments, JSDoc/TSDoc blocks, commit messages, and documentation must be written in clear English.
2. **Prioritize performance**
   - Serpack is built for high-speed TypeScript/JavaScript compilation, module resolution, and bundling (powered by `@swc/core`, `oxc-parser`, and `oxc-resolver`).
   - Avoid unnecessary allocations, redundant AST/string passes, extra filesystem I/O, or blocking operations on hot paths.
   - Prefer streaming, caching, single-pass transformations, and zero-copy/minimal-copy patterns (e.g., `magic-string`) where applicable.
3. **Create example fixtures for new features (`/fixtures/`)**
   - Whenever you implement a new feature or option, add a corresponding example fixture under `fixtures/<feature-name>/`.
   - Follow the existing fixture convention:
     - Entry source file(s) (e.g., `index.ts`)
     - `.serpackrc.ts` if configuration or plugins are involved
     - `README.txt` documenting the command to run and expected output (e.g., `node ./packages/serpack/dist/cli.js ./fixtures/<feature-name>/index.ts ...`)
4. **Use TypeScript**
   - Write all new source code, build scripts, tests, and config/fixture files in TypeScript (`.ts`) unless specifically testing `.js`/`.cjs`/`.mjs` interoperability.
   - Keep types accurate and avoid `any` when a proper type can be defined or inferred.

## Repository Structure

This is a Yarn workspaces monorepo (`packages/**/*`):

- `packages/serpack` — Core compiler, CLI, module resolver/bundler, plugin system, and runtime (`src/core/`, `src/runtime/`, `test/`).
- `packages/serpack-dev` — Development mode & file watcher utilities.
- `packages/serpack-logger` — Logging utilities (`@serpack/logger`).
- `packages/type-declaration` — Type declaration generation support.
- `packages/tsconfig` — Shared TypeScript base configuration.
- `fixtures/` — Runnable example projects demonstrating features (`browser`, `modifier`, `plugin`, `runtime`, `sourcemap`, `sourcemap-plugin`, `type-declaration`, `vars`).
- `scripts/` — Build and code-splitting scripts (`scripts/build.ts`, `scripts/splitting.ts`).

## Common Commands

- **Build all packages:** `yarn build` (runs `node -r @swc-node/register scripts/build.ts`; supports `--dev` and `--types` flags)
- **Run tests:** `yarn test` (runs Vitest; globals enabled via `vitest.config.ts`)
- **Lint & auto-fix:** `yarn lint-fix` (runs `eslint --fix --ext .js,.ts .`)

## Code Style & Testing

- **Formatting (`.prettierrc`):** 2-space indentation, semicolons, single quotes, `printWidth: 90`.
- **Linting (`.eslintrc.js`):** `airbnb-base` + `@typescript-eslint` (`@typescript-eslint/no-unused-vars` is an error).
- **Tests:** Place unit tests under `packages/<pkg>/test/*.test.ts` using Vitest (`describe`, `it`, `expect`).
- Verify changes by building (`yarn build`), running tests (`yarn test`), and testing relevant `fixtures/` when applicable.
