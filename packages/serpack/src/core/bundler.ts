import { relative } from 'node:path';
import {
  __NON_SERPACK_REQUIRE__,
  __SERPACK_ENV__,
  __SERPACK_MODULE_CACHE__,
  __SERPACK_MODULE_PENDING__,
  __SERPACK_REQUIRE__,
} from './constants';
import type { ModuleGraph } from './graph';
import {
  BundleSourceMapBuilder,
  formatSourceMappingComment,
  SourcemapMode,
  SourcemapOptions,
} from './sourcemap';

export interface BundleOptions {
  target: 'node' | 'browser';
  runtime?: boolean;
  banner?: string;
  footer?: string;
  sourcemap?: SourcemapMode;
  sourcemapOptions?: SourcemapOptions;
}

export interface BundleOutput {
  code: string;
  map: string | null;
}

/**
 * Builds the final bundle string and (when enabled) a fully remapped v3 sourcemap.
 */
export function buildBundle(graph: ModuleGraph, options: BundleOptions): BundleOutput {
  const { target, runtime, banner, footer, sourcemap, sourcemapOptions } = options;
  const enableSourcemap = Boolean(sourcemap);
  const chunks: string[] = [];

  const mapBuilder = enableSourcemap
    ? new BundleSourceMapBuilder(
        sourcemapOptions?.file || 'bundle.js',
        sourcemapOptions?.sourcemapRoot,
      )
    : null;

  const pushChunk = (text: string) => {
    chunks.push(text);
    if (mapBuilder) {
      mapBuilder.advance(text);
    }
  };

  if (banner) {
    pushChunk(`${banner}\n`);
  }

  let wrapperHeader: string[];

  if (runtime) {
    wrapperHeader = [
      `  var ${__SERPACK_ENV__}=${JSON.stringify({ target })};`,
      `  ${target === 'node' ? 'process.env' : 'window'}.__RUNTIME__=JSON.stringify(${__SERPACK_ENV__});`,
      'module.exports=({',
    ];
  } else {
    wrapperHeader = [
      '(function(modules) {',
      `  var ${__SERPACK_MODULE_CACHE__}={};`,
      `  function ${__SERPACK_REQUIRE__}(id){`,
      '    if (!id.startsWith("sp:")) return require(id);',
      '    var key=id.slice(3);',
      `    if (${__SERPACK_MODULE_CACHE__}[key]) return ${__SERPACK_MODULE_CACHE__}[key];`,
      '    const module={exports:{}};',
      `    ${__SERPACK_MODULE_CACHE__}[key]="${__SERPACK_MODULE_PENDING__}";`,
      `    modules[key].call(module.exports, ${__SERPACK_REQUIRE__}, ${__NON_SERPACK_REQUIRE__}, module, module.exports);`,
      `    ${__SERPACK_MODULE_CACHE__}[key]=module.exports;`,
      '    return module.exports;',
      '  }',
      ...(target !== 'browser'
        ? [
            `  ${__SERPACK_REQUIRE__}.resolve=require.resolve;`,
            `  ${__SERPACK_REQUIRE__}.cache=require.cache;`,
          ]
        : []),
      `  module.exports=${__SERPACK_REQUIRE__}("sp:0");`,
      '})({',
    ];

    if (target === 'browser') {
      wrapperHeader.unshift(
        '/*browser-support*/',
        'var module={exports:{}};',
        // eslint-disable-next-line no-template-curly-in-string
        'function require(id){throw new Error(`Cannot find module "${id}"`);}',
      );
    }
  }

  pushChunk(`${wrapperHeader.join('\n')}\n`);

  // Emit modules in deterministic ID order
  for (const [filename, id] of graph.ids) {
    const mod = graph.nodes.get(filename);
    if (!mod) continue;

    const moduleHeader = `/* [${id}] ${relative(process.cwd(), filename)} */\n"${id}": (function(require,__non_serpack_require__,module,exports) {\n`;
    pushChunk(moduleHeader);

    chunks.push(mod.code);
    if (mapBuilder) {
      mapBuilder.addModuleMap(mod.code, mod.map, filename, mod.originalSource);
    }

    pushChunk('\n}),\n');
  }

  pushChunk('});');

  if (footer) {
    pushChunk(`\n${footer}`);
  }

  let mapString: string | null = null;
  if (mapBuilder) {
    mapString = mapBuilder.toString();
    if (sourcemap === 'inline') {
      chunks.push(
        formatSourceMappingComment(
          sourcemap,
          sourcemapOptions?.file || 'bundle.js',
          mapString,
        ),
      );
    }
  }

  return {
    code: chunks.join(''),
    map: mapString,
  };
}
