#!/usr/bin/env node

import { CLI } from 'animaux';
import { isAbsolute, join } from 'path';
import { debug, error } from '@serpack/logger';
import { loadConfig, Options } from 'serpack';

import pkg from '../package.json';
import { dev } from '.';

const app = new CLI('serpack-dev')
  .option('--output, -o', 'provide outfile path')
  .option('--no-map', 'disable sourcemap generation', false)
  .option('--cwd', 'cwd', process.cwd())
  .option('--external', 'exclude node_modules from output', false)
  .option('--runtime', 'enable runtime', false)
  .option('--minify, -m', 'minify output with SWC', false)
  .option('--side-effects', 'enable side-effect pruning of unused pure modules', false);

app.version(pkg.version);

app.action(async ({ options: command }) => {
  const args = (command as unknown as { __: string[] }).__;
  const entryPath = args.join(' ');

  if (!entryPath) {
    error('Entrypoint must be provided. Usage: serpack-dev <entry>');
    process.exitCode = 1;
    return;
  }

  debug(`[serpack-dev:cli] args: ${JSON.stringify(command)}`);

  const cwd = isAbsolute(command.cwd)
    ? command.cwd
    : join(process.cwd(), command.cwd);
  const config = await loadConfig(cwd);

  const compilerOptions: Options['compilerOptions'] = {
    ...config.compilerOptions,
  };

  if (command.external || process.argv.includes('--external')) {
    compilerOptions.nodeExternal = true;
  }
  if (command.runtime || process.argv.includes('--runtime')) {
    compilerOptions.runtime = true;
  }
  if (command.minify || process.argv.includes('--minify')) {
    compilerOptions.minify = true;
  }
  if (command['side-effects'] || process.argv.includes('--side-effects')) {
    compilerOptions.sideEffects = true;
  }

  const enableMap = !command['no-map'];
  compilerOptions.sourcemap = enableMap;

  const devOptions: Options['dev'] = {
    ...config.dev,
    map: enableMap,
  };

  if (command.output) {
    devOptions.output = isAbsolute(command.output)
      ? command.output
      : join(process.cwd(), command.output);
  }

  const resolvedEntry = isAbsolute(entryPath) ? entryPath : join(cwd, entryPath);

  await dev(resolvedEntry, {
    compilerOptions,
    dev: devOptions,
  });
});

app.parse(process.argv.slice(2));
