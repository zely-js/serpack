import { dirname, isAbsolute, join, normalize, parse, relative } from 'path';
import { Compiler, Options } from 'serpack';
import { FSWatcher, watch } from 'chokidar';
import { debug, info } from '@serpack/logger';
import { mkdirSync, writeFileSync } from 'fs';
import 'colors';

export type EntryOutput = string | { outfile: string; map: string };

export interface DevOptions {
  output?: EntryOutput;
  /** @default false */
  map?: boolean;
}

export interface OutfilePath {
  js: string;
  map: string;
}

class Dev {
  entry: string;

  options: Options;

  compiler: Compiler;

  watcher: FSWatcher;

  dependencies: string[] = [];

  onChangesCallback: Array<(outfilePath: OutfilePath) => void | Promise<void>> = [];

  constructor(entry: string, options?: Options) {
    if (!entry) throw new Error('Entrypoint must be provided.');

    this.entry = entry;
    this.options = options || {};

    const compilerOptions = { ...(this.options.compilerOptions || {}) };
    if (this.options.dev?.map && compilerOptions.sourcemap === undefined) {
      compilerOptions.sourcemap = true;
    }

    this.compiler = new Compiler(entry, compilerOptions);
  }

  async updateDependencies() {
    if (Object.keys(this.compiler.id).length === 0) await this.compiler.compile();

    const dependencies = Object.keys(this.compiler.id).map((p) => normalize(p));
    // console.log(dependencies);
    this.dependencies = dependencies; // update deps
    return dependencies;
  }

  writeResult(code: string, map?: string): OutfilePath {
    const outfile = {
      js: null,
      map: null,
    };

    if (!this.options.dev?.output) {
      const parsed = parse(this.entry);
      outfile.js = join(process.cwd(), 'dist', `${parsed.name}.js`);
      outfile.map = `${outfile.js}.map`;
    } else if (typeof this.options.dev.output === 'string') {
      outfile.js = this.options.dev.output;
      outfile.map = `${this.options.dev.output}.map`;
    } else {
      outfile.js = this.options.dev.output.outfile;
      outfile.map =
        this.options.dev.output.map ?? `${this.options.dev.output.outfile}.map`;
    }

    mkdirSync(dirname(outfile.js), { recursive: true });
    mkdirSync(dirname(outfile.map), { recursive: true });

    if (code) writeFileSync(outfile.js, code);
    if (map) writeFileSync(outfile.map, map);

    return outfile;
  }

  async watch() {
    const compile = async (path: string) => {
      this.compiler.invalidate(path);
      await this.compiler.compile(this.entry);
      const output = await this.compiler.bundle();
      return this.writeResult(output.code, output.map ?? undefined);
    };

    const watcher = watch('.', {
      cwd: process.cwd(),
      ignoreInitial: true,
      ignored: ['**/node_modules/**', '**/.git/**', '**/dist/**'],
    });

    this.watcher = watcher;

    const initStart = performance.now();
    await this.updateDependencies();

    debug(`Dependencies: ${JSON.stringify(this.dependencies)}`);

    const output = await compile(this.entry);
    const initTime = (performance.now() - initStart).toFixed(2);
    const relOut = relative(process.cwd(), output.js) || output.js;

    info(
      `Ready in ${initTime}ms (${this.dependencies.length} modules) -> ${relOut.gray}`
    );
    info('Watching for file changes...\n');

    await this.executeOnChanges(output);

    watcher.on('change', async (path) => {
      if (!isAbsolute(path)) path = join(process.cwd(), path);

      if (!this.dependencies.includes(normalize(path))) return;

      console.clear();
      const relPath = relative(process.cwd(), path);
      info(`Change detected: ${relPath.gray}`);

      const start = performance.now();
      const coutput = await compile(path);

      await this.updateDependencies();

      info(`Compiled in ${(performance.now() - start).toFixed(2)}ms\n`);

      await this.executeOnChanges(coutput);
    });
  }

  async executeOnChanges(outfilePath: OutfilePath) {
    for await (const cb of this.onChangesCallback) {
      await cb(outfilePath);
    }
  }

  onChange(cb: (outfilePath: OutfilePath) => void | Promise<void>) {
    this.onChangesCallback.push(cb);
  }

  async close() {
    if (this.watcher) {
      await this.watcher.close();
    }
  }
}

export { Dev };
