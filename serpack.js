/* ** This is core package compiled using serpack ** */

(function(modules) {
  var __serpack_module_cache__={};
  function __serpack_require__(id){
    if (!id.startsWith("sp:")) return require(id);
    var key=id.slice(3);
    if (__serpack_module_cache__[key]) return __serpack_module_cache__[key];
    const module={exports:{}};
    __serpack_module_cache__[key]="__serpack_module_pending__";
    modules[key].call(module.exports, __serpack_require__, require, module, module.exports);
    __serpack_module_cache__[key]=module.exports;
    return module.exports;
  }
  __serpack_require__.resolve=require.resolve;
  __serpack_require__.cache=require.cache;
  module.exports=__serpack_require__("sp:0");
})({
/* [0] packages\serpack\src\index.ts */
"0": (function(require,__non_serpack_require__,module,exports) {
Object.defineProperty(exports, "__esModule", {
    value: true
});
_export_star(require("sp:1"), exports);
_export_star(require("sp:14"), exports);
_export_star(require("sp:15"), exports);
_export_star(require("sp:16"), exports);
_export_star(require("sp:23"), exports);
_export_star(require("sp:24"), exports);
function _export_star(from, to) {
    Object.keys(from).forEach(function(k) {
        if (k !== "default" && !Object.prototype.hasOwnProperty.call(to, k)) {
            Object.defineProperty(to, k, {
                enumerable: true,
                get: function() {
                    return from[k];
                }
            });
        }
    });
    return from;
}

}),
/* [1] packages\serpack\src\core\index.ts */
"1": (function(require,__non_serpack_require__,module,exports) {
Object.defineProperty(exports, "__esModule", {
    value: true
});
function _export(target, all) {
    for(var name in all)Object.defineProperty(target, name, {
        enumerable: true,
        get: Object.getOwnPropertyDescriptor(all, name).get
    });
}
_export(exports, {
    get AnalyzeOptions () {
        return _sp4.AnalyzeOptions;
    },
    get AnalyzeResult () {
        return _sp4.AnalyzeResult;
    },
    get BundleOptions () {
        return _sp5.BundleOptions;
    },
    get BundleOutput () {
        return _sp5.BundleOutput;
    },
    get BundleSourceMapBuilder () {
        return _sp7.BundleSourceMapBuilder;
    },
    get CallerModifier () {
        return _sp4.CallerModifier;
    },
    get Compiler () {
        return _sp2.Compiler;
    },
    get CompilerOptions () {
        return _sp2.CompilerOptions;
    },
    get DependencyEdge () {
        return _sp8.DependencyEdge;
    },
    get FormatErrorSourceMapTarget () {
        return _sp7.FormatErrorSourceMapTarget;
    },
    get ModuleGraph () {
        return _sp8.ModuleGraph;
    },
    get ModuleRecord () {
        return _sp8.ModuleRecord;
    },
    get ModuleResolver () {
        return _sp10.ModuleResolver;
    },
    get ModuleResolverOptions () {
        return _sp10.ModuleResolverOptions;
    },
    get SideEffectsAnalyzer () {
        return _sp12.SideEffectsAnalyzer;
    },
    get SideEffectsConfig () {
        return _sp12.SideEffectsConfig;
    },
    get SideEffectsOptions () {
        return _sp12.SideEffectsOptions;
    },
    get SourcemapMode () {
        return _sp7.SourcemapMode;
    },
    get SourcemapOptions () {
        return _sp7.SourcemapOptions;
    },
    get TranspileResult () {
        return _sp13.TranspileResult;
    },
    get Transpiler () {
        return _sp13.Transpiler;
    },
    get TranspilerConfig () {
        return _sp13.TranspilerConfig;
    },
    get analyzeModule () {
        return _sp4.analyzeModule;
    },
    get buildBundle () {
        return _sp5.buildBundle;
    },
    get composeModuleSourceMap () {
        return _sp7.composeModuleSourceMap;
    },
    get countNewlines () {
        return _sp7.countNewlines;
    },
    get formatErrorWithSourceMap () {
        return _sp7.formatErrorWithSourceMap;
    },
    get formatSourceMappingComment () {
        return _sp7.formatSourceMappingComment;
    },
    get hasProgramSideEffects () {
        return _sp12.hasProgramSideEffects;
    },
    get normalizeSideEffectsOptions () {
        return _sp12.normalizeSideEffectsOptions;
    },
    get normalizeSourcePath () {
        return _sp7.normalizeSourcePath;
    }
});
const _sp2 = require("sp:2");
const _sp10 = require("sp:10");
const _sp8 = require("sp:8");
const _sp4 = require("sp:4");
const _sp13 = require("sp:13");
const _sp5 = require("sp:5");
const _sp7 = require("sp:7");
const _sp12 = require("sp:12");
_export_star(require("sp:6"), exports);
function _export_star(from, to) {
    Object.keys(from).forEach(function(k) {
        if (k !== "default" && !Object.prototype.hasOwnProperty.call(to, k)) {
            Object.defineProperty(to, k, {
                enumerable: true,
                get: function() {
                    return from[k];
                }
            });
        }
    });
    return from;
}

}),
/* [2] packages\serpack\src\core\compiler.ts */
"2": (function(require,__non_serpack_require__,module,exports) {
/* eslint-disable default-param-last, no-await-in-loop */ Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "Compiler", {
    enumerable: true,
    get: function() {
        return Compiler;
    }
});
const _os = require("os");
const _path = require("path");
const _sp3 = require("sp:3");
const _magicstring = /*#__PURE__*/ _interop_require_default(require("magic-string"));
const _oxcparser = require("oxc-parser");
const _sp4 = require("sp:4");
const _sp5 = require("sp:5");
const _sp6 = require("sp:6");
const _sp8 = require("sp:8");
const _sp9 = require("sp:9");
const _sp10 = require("sp:10");
const _sp7 = require("sp:7");
const _sp12 = require("sp:12");
const _sp13 = require("sp:13");
function asyncGeneratorStep(gen, resolve, reject, _next, _throw, key, arg) {
    try {
        var info = gen[key](arg);
        var value = info.value;
    } catch (error) {
        reject(error);
        return;
    }
    if (info.done) resolve(value);
    else Promise.resolve(value).then(_next, _throw);
}
function _async_to_generator(fn) {
    return function() {
        var self = this, args = arguments;
        return new Promise(function(resolve, reject) {
            var gen = fn.apply(self, args);
            function _next(value) {
                asyncGeneratorStep(gen, resolve, reject, _next, _throw, "next", value);
            }
            function _throw(err) {
                asyncGeneratorStep(gen, resolve, reject, _next, _throw, "throw", err);
            }
            _next(undefined);
        });
    };
}
function _define_property(obj, key, value) {
    if (key in obj) {
        Object.defineProperty(obj, key, {
            value: value,
            enumerable: true,
            configurable: true,
            writable: true
        });
    } else obj[key] = value;
    return obj;
}
function _interop_require_default(obj) {
    return obj && obj.__esModule ? obj : {
        default: obj
    };
}
function _getRequireWildcardCache(nodeInterop) {
    if (typeof WeakMap !== "function") return null;
    var cacheBabelInterop = new WeakMap();
    var cacheNodeInterop = new WeakMap();
    return (_getRequireWildcardCache = function(nodeInterop) {
        return nodeInterop ? cacheNodeInterop : cacheBabelInterop;
    })(nodeInterop);
}
function _interop_require_wildcard(obj, nodeInterop) {
    if (!nodeInterop && obj && obj.__esModule) return obj;
    if (obj === null || typeof obj !== "object" && typeof obj !== "function") return {
        default: obj
    };
    var cache = _getRequireWildcardCache(nodeInterop);
    if (cache && cache.has(obj)) return cache.get(obj);
    var newObj = {
        __proto__: null
    };
    var hasPropertyDescriptor = Object.defineProperty && Object.getOwnPropertyDescriptor;
    for(var key in obj){
        if (key !== "default" && Object.prototype.hasOwnProperty.call(obj, key)) {
            var desc = hasPropertyDescriptor ? Object.getOwnPropertyDescriptor(obj, key) : null;
            if (desc && (desc.get || desc.set)) Object.defineProperty(newObj, key, desc);
            else newObj[key] = obj[key];
        }
    }
    newObj.default = obj;
    if (cache) cache.set(obj, newObj);
    return newObj;
}
function _object_spread(target) {
    for(var i = 1; i < arguments.length; i++){
        var source = arguments[i] != null ? arguments[i] : {};
        var ownKeys = Object.keys(source);
        if (typeof Object.getOwnPropertySymbols === "function") {
            ownKeys = ownKeys.concat(Object.getOwnPropertySymbols(source).filter(function(sym) {
                return Object.getOwnPropertyDescriptor(source, sym).enumerable;
            }));
        }
        ownKeys.forEach(function(key) {
            _define_property(target, key, source[key]);
        });
    }
    return target;
}
const IS_DEV = typeof __DEV__ !== 'undefined' && __DEV__;
class Compiler {
    /** Backward-compatible map of resolved module path -> numeric ID */ get id() {
        const out = {};
        for (const [file, id] of this.graph.ids){
            out[file] = id;
        }
        return out;
    }
    /** Backward-compatible map of resolved module path -> compiled output */ get modules() {
        const out = {};
        for (const [file, record] of this.graph.nodes){
            out[file] = {
                code: record.code,
                map: record.map
            };
        }
        return out;
    }
    pluginArray(field) {
        const { plugins } = this.parserOptions;
        if (!plugins || plugins.length === 0) return [];
        const hooks = [];
        for(let i = 0; i < plugins.length; i += 1){
            const hook = plugins[i][field];
            if (hook != null) {
                hooks.push(hook);
            }
        }
        return hooks;
    }
    resolve(importerDir = process.cwd(), to, by) {
        return this.resolver.resolve(importerDir, to, by);
    }
    /**
   * Invalidates a module in the graph so incremental rebuilds only recompile
   * the modified file while keeping unchanged dependencies cached.
   */ invalidate(filename) {
        const abs = (0, _path.isAbsolute)(filename) ? filename : (0, _path.join)(process.cwd(), filename);
        this.graph.nodes.delete(abs);
        this.pendingWork.delete(abs);
    }
    /**
   * Discovers the dependency graph concurrently, assigns deterministic IDs,
   * and transpiles all uncached modules in parallel.
   */ compile() {
        return _async_to_generator(function*(target = this.entry, caller = (0, _path.join)(process.cwd(), 'path')) {
            var _this_parserOptions_modifier;
            const resolvedEntry = this.resolve((0, _path.dirname)(caller), target, target);
            if (!resolvedEntry) {
                (0, _sp3.warn)(`Cannot resolve module: ${target}`);
                return;
            }
            const enableSourcemap = Boolean(this.parserOptions.sourcemap);
            const onLoadHooks = this.pluginArray('onLoad');
            const onCompileHooks = this.pluginArray('onCompile');
            const callerModifier = (_this_parserOptions_modifier = this.parserOptions.modifier) === null || _this_parserOptions_modifier === void 0 ? void 0 : _this_parserOptions_modifier.caller;
            // Phase A: Concurrent graph discovery, source reading, and source-first AST analysis
            const discover = (resolvedPath, originalSpecifier)=>_async_to_generator(function*() {
                    if (this.graph.nodes.has(resolvedPath)) return;
                    const existing = this.inFlight.get(resolvedPath);
                    if (existing) {
                        yield existing;
                        return;
                    }
                    const task = (()=>_async_to_generator(function*() {
                            const t0 = IS_DEV ? performance.now() : 0;
                            let source = yield (0, _sp9.readModuleSource)(resolvedPath);
                            for(let i = 0; i < onLoadHooks.length; i += 1){
                                const loadResult = yield onLoadHooks[i]({
                                    filename: {
                                        original: originalSpecifier,
                                        resolved: resolvedPath
                                    },
                                    source
                                });
                                if (loadResult) {
                                    if (typeof loadResult.code === 'string') {
                                        source = loadResult.code;
                                    } else if (typeof loadResult.source === 'string') {
                                        source = loadResult.source;
                                    }
                                }
                            }
                            const ext = (0, _path.extname)(resolvedPath).slice(1).toLowerCase();
                            const lang = (0, _sp6.getModuleLang)(resolvedPath);
                            if (!_sp6.MODULE_EXTENSIONS.has(ext)) {
                                if (this.parserOptions.type === 'script') {
                                    const loaded = (0, _sp9.loadScriptAsset)(resolvedPath);
                                    this.graph.nodes.set(resolvedPath, {
                                        filename: resolvedPath,
                                        originalSpecifier,
                                        lang,
                                        originalSource: source,
                                        modifiedSource: source,
                                        stage1Map: null,
                                        dependencies: [],
                                        code: loaded.code,
                                        map: loaded.map
                                    });
                                    return;
                                }
                                if (!this.parserOptions.type || this.parserOptions.type === 'module') {
                                    const loaded = (0, _sp9.load)(resolvedPath, source, enableSourcemap);
                                    this.graph.nodes.set(resolvedPath, {
                                        filename: resolvedPath,
                                        originalSpecifier,
                                        lang,
                                        originalSource: source,
                                        modifiedSource: source,
                                        stage1Map: null,
                                        dependencies: [],
                                        code: loaded.code,
                                        map: loaded.map
                                    });
                                    return;
                                }
                                (0, _sp3.error)(`unknown options.type: ${this.parserOptions.type}`);
                                return;
                            }
                            const analyzeResult = yield (0, _sp4.analyzeModule)({
                                filename: resolvedPath,
                                dirname: (0, _path.dirname)(resolvedPath),
                                source,
                                lang,
                                resolver: this.resolver,
                                sideEffects: this.sideEffects,
                                callerModifier,
                                onCompileHooks,
                                originalSpecifier,
                                enableSourcemap
                            });
                            const record = {
                                filename: resolvedPath,
                                originalSpecifier,
                                lang,
                                originalSource: source,
                                modifiedSource: source,
                                stage1Map: null,
                                dependencies: analyzeResult.dependencies,
                                code: '',
                                map: null
                            };
                            this.graph.nodes.set(resolvedPath, record);
                            this.pendingWork.set(resolvedPath, {
                                record,
                                analyzeResult
                            });
                            if (IS_DEV) {
                                (0, _sp3.dev)(`Module "${resolvedPath}" analyzed in ${(performance.now() - t0).toFixed(1)}ms`);
                            }
                            // Recurse concurrently on all non-pruned internal dependencies
                            const childPromises = [];
                            for(let i = 0; i < analyzeResult.dependencies.length; i += 1){
                                const dep = analyzeResult.dependencies[i];
                                if (dep.resolved && !dep.pruned && !_sp6.BUILTIN_MODULES.has(dep.specifier) && !this.graph.nodes.has(dep.resolved)) {
                                    childPromises.push(discover(dep.resolved, dep.specifier));
                                }
                            }
                            if (childPromises.length > 0) {
                                yield Promise.all(childPromises);
                            }
                        }).call(this))();
                    this.inFlight.set(resolvedPath, task);
                    try {
                        yield task;
                    } finally{
                        this.inFlight.delete(resolvedPath);
                    }
                }).call(this);
            yield discover(resolvedEntry, target);
            // Prune unused imports whose targets were found pure by AST analysis
            if (this.sideEffects.options.enabled && this.sideEffects.options.unusedImports && this.sideEffects.options.analyzeAst) {
                for (const work of this.pendingWork.values()){
                    if (!work.analyzeResult) continue;
                    const { dependencies } = work.record;
                    for(let i = 0; i < dependencies.length; i += 1){
                        const dep = dependencies[i];
                        if (!dep.isUnusedImport || dep.pruned || !dep.resolved) continue;
                        const targetWork = this.pendingWork.get(dep.resolved);
                        if ((targetWork === null || targetWork === void 0 ? void 0 : targetWork.analyzeResult) && !targetWork.analyzeResult.hasSideEffects) {
                            dep.pruned = true;
                            if (dep.importStart !== undefined && dep.importEnd !== undefined) {
                                work.analyzeResult.s.remove(dep.importStart, dep.importEnd);
                            }
                        }
                    }
                }
            }
            // Assign deterministic IDs across the reachable, non-pruned graph
            this.graph.assignDeterministicIds(resolvedEntry);
            // Phase B: Concurrent specifier rewriting + SWC transpilation + sourcemap composition
            const workItems = Array.from(this.pendingWork.values());
            this.pendingWork.clear();
            if (workItems.length === 0) return;
            yield runWithConcurrency(workItems, this.concurrency, ({ record, analyzeResult })=>_async_to_generator(function*() {
                    if (!analyzeResult) return;
                    const t0 = IS_DEV ? performance.now() : 0;
                    const { s, dependencies, hasSourceEdits } = analyzeResult;
                    let modifiedSource;
                    let stage1Map = null;
                    if (dependencies.length === 0) {
                        modifiedSource = hasSourceEdits ? s.toString() : record.originalSource;
                        if (enableSourcemap && hasSourceEdits) {
                            stage1Map = s.generateMap({
                                hires: 'boundary',
                                source: record.filename,
                                includeContent: true
                            });
                        }
                    } else {
                        let overlapDetected = false;
                        for(let i = 0; i < dependencies.length; i += 1){
                            const dep = dependencies[i];
                            if (!dep.resolved || dep.pruned) continue;
                            const depId = this.graph.ids.get(dep.resolved);
                            if (depId === undefined) continue;
                            try {
                                s.overwrite(dep.specifierStart, dep.specifierEnd, `'sp:${depId}'`);
                            } catch (unused) {
                                // Occurs only if a modifier overwrote an outer node containing `require('...')`
                                overlapDetected = true;
                                break;
                            }
                        }
                        if (!overlapDetected) {
                            modifiedSource = s.toString();
                            if (enableSourcemap && (hasSourceEdits || s.hasChanged())) {
                                stage1Map = s.generateMap({
                                    hires: 'boundary',
                                    source: record.filename,
                                    includeContent: true
                                });
                            }
                        } else {
                            // Safe fallback: finalize stage-1 edits first, then rewrite specifiers cleanly
                            const stage1Code = s.toString();
                            const stage1GeneratedMap = enableSourcemap ? s.generateMap({
                                hires: 'boundary',
                                source: record.filename,
                                includeContent: true
                            }) : null;
                            const s2 = new _magicstring.default(stage1Code, enableSourcemap ? {
                                filename: record.filename
                            } : undefined);
                            const parseLang = record.lang === 'json' || record.lang === 'other' ? 'js' : record.lang;
                            const reparsed = (0, _oxcparser.parseSync)(record.filename, stage1Code, {
                                lang: parseLang,
                                sourceType: 'unambiguous'
                            });
                            const fileDir = (0, _path.dirname)(record.filename);
                            for(let i = 0; i < reparsed.module.staticImports.length; i += 1){
                                const imp = reparsed.module.staticImports[i];
                                if (imp.entries.length > 0 && imp.entries.every((e)=>e.isType)) continue;
                                const res = this.resolver.resolve(fileDir, imp.moduleRequest.value, record.filename);
                                const depId = res ? this.graph.ids.get(res) : undefined;
                                if (depId !== undefined) {
                                    s2.overwrite(imp.moduleRequest.start, imp.moduleRequest.end, `'sp:${depId}'`);
                                }
                            }
                            if (stage1Code.includes('require')) {
                                const { walk } = yield Promise.resolve().then(()=>/*#__PURE__*/ _interop_require_wildcard(require("estree-walker")));
                                walk(reparsed.program, {
                                    enter (node) {
                                        if (node.type === 'CallExpression' && node.callee.type === 'Identifier' && node.callee.name === 'require' && node.arguments.length > 0 && node.arguments[0].type === 'Literal' && typeof node.arguments[0].value === 'string') {
                                            var _record_dependencies_find;
                                            const arg = node.arguments[0];
                                            const res = (_record_dependencies_find = record.dependencies.find((d)=>d.specifier === arg.value)) === null || _record_dependencies_find === void 0 ? void 0 : _record_dependencies_find.resolved;
                                            const depId = res ? this.graph.ids.get(res) : undefined;
                                            if (depId !== undefined) {
                                                s2.overwrite(arg.start, arg.end, `'sp:${depId}'`);
                                            }
                                        }
                                    }
                                });
                            }
                            modifiedSource = s2.toString();
                            if (enableSourcemap) {
                                const s2Map = s2.generateMap({
                                    hires: 'boundary',
                                    source: record.filename,
                                    includeContent: true
                                });
                                stage1Map = stage1GeneratedMap ? (0, _sp7.composeModuleSourceMap)(s2Map, stage1GeneratedMap, record.filename, record.originalSource) : s2Map;
                            }
                        }
                    }
                    record.modifiedSource = modifiedSource;
                    const transpiled = yield this.transpiler.transpile(modifiedSource, record.filename, (0, _path.dirname)(record.filename), record.lang);
                    record.code = transpiled.code;
                    if (enableSourcemap && transpiled.map) {
                        record.map = (0, _sp7.composeModuleSourceMap)(transpiled.map, stage1Map, record.filename, record.originalSource);
                    }
                    if (IS_DEV) {
                        (0, _sp3.dev)(`Module "${record.filename}" transpiled in ${(performance.now() - t0).toFixed(1)}ms`);
                    }
                }).call(this));
        }).apply(this, arguments);
    }
    bundle() {
        return _async_to_generator(function*() {
            for (const onBundle of this.pluginArray('onBundle')){
                yield onBundle();
            }
            (0, _sp3.debug)(`modules: ${JSON.stringify(this.id)}`);
            const t0 = IS_DEV ? performance.now() : 0;
            const output = (0, _sp5.buildBundle)(this.graph, {
                target: this.target,
                runtime: this.parserOptions.runtime,
                banner: this.parserOptions.banner,
                footer: this.parserOptions.footer,
                sourcemap: this.parserOptions.sourcemap,
                sourcemapOptions: this.parserOptions.sourcemapOptions
            });
            if (IS_DEV) {
                (0, _sp3.dev)(`Bundle assembled in ${(performance.now() - t0).toFixed(1)}ms`);
            }
            return output;
        }).call(this);
    }
    constructor(entry, compilerOptions){
        var _this_parserOptions_globals, _this_parserOptions_globals1;
        _define_property(this, "entry", void 0);
        _define_property(this, "parserOptions", void 0);
        _define_property(this, "sourceType", void 0);
        _define_property(this, "target", void 0);
        _define_property(this, "graph", new _sp8.ModuleGraph());
        _define_property(this, "resolver", void 0);
        _define_property(this, "transpiler", void 0);
        _define_property(this, "sideEffects", void 0);
        _define_property(this, "concurrency", void 0);
        _define_property(this, "inFlight", new Map());
        _define_property(this, "pendingWork", new Map());
        this.entry = (0, _path.isAbsolute)(entry) ? entry : (0, _path.join)(process.cwd(), entry);
        this.parserOptions = compilerOptions ? _object_spread({}, compilerOptions) : {};
        for (const onSetup of this.pluginArray('onSetup')){
            const output = onSetup(this.parserOptions);
            if (output) {
                this.parserOptions = _object_spread({}, this.parserOptions, output);
            }
        }
        const entryExt = (0, _path.extname)(this.entry).slice(1).toLowerCase();
        this.sourceType = _sp6.TS_EXTENSIONS.has(entryExt) ? 'typescript' : 'javascript';
        this.target = this.parserOptions.target || 'node';
        this.concurrency = Math.max(4, this.parserOptions.concurrency || (0, _os.cpus)().length);
        this.resolver = new _sp10.ModuleResolver({
            resolverOptions: this.parserOptions.resolverOptions,
            nodeExternal: this.parserOptions.nodeExternal,
            externals: this.parserOptions.externals,
            forceExternal: this.parserOptions.forceExternal,
            onResolveHooks: this.pluginArray('onResolve')
        });
        this.sideEffects = new _sp12.SideEffectsAnalyzer(this.parserOptions.sideEffects);
        this.transpiler = new _sp13.Transpiler({
            swcOptions: this.parserOptions.swcOptions,
            externalHelpers: Boolean(this.parserOptions.runtime),
            minify: Boolean(this.parserOptions.minify),
            envs: (_this_parserOptions_globals = this.parserOptions.globals) === null || _this_parserOptions_globals === void 0 ? void 0 : _this_parserOptions_globals.env,
            vars: (_this_parserOptions_globals1 = this.parserOptions.globals) === null || _this_parserOptions_globals1 === void 0 ? void 0 : _this_parserOptions_globals1.vars,
            isScript: this.parserOptions.type === 'script'
        }, Boolean(this.parserOptions.sourcemap));
    }
}
function runWithConcurrency(items, limit, worker) {
    return _async_to_generator(function*() {
        if (items.length <= 1 || limit <= 1) {
            for(let i = 0; i < items.length; i += 1){
                yield worker(items[i]);
            }
            return;
        }
        let index = 0;
        const workerCount = Math.min(limit, items.length);
        const runWorker = ()=>_async_to_generator(function*() {
                while(index < items.length){
                    const current = index;
                    index += 1;
                    yield worker(items[current]);
                }
            })();
        const workers = new Array(workerCount);
        for(let w = 0; w < workerCount; w += 1){
            workers[w] = runWorker();
        }
        yield Promise.all(workers);
    })();
}

}),
/* [3] packages\serpack-logger\dist\index.mjs */
"3": (function(require,__non_serpack_require__,module,exports) {
// packages/serpack-logger/src/index.ts
Object.defineProperty(exports, "__esModule", {
    value: true
});
function _export(target, all) {
    for(var name in all)Object.defineProperty(target, name, {
        enumerable: true,
        get: Object.getOwnPropertyDescriptor(all, name).get
    });
}
_export(exports, {
    get COMPILER_LOG_LEVEL_TYPE () {
        return COMPILER_LOG_LEVEL_TYPE;
    },
    get debug () {
        return debug;
    },
    get dev () {
        return dev;
    },
    get error () {
        return error;
    },
    get info () {
        return info;
    },
    get warn () {
        return warn;
    }
});
require("colors");
var COMPILER_LOG_LEVEL_TYPE = /* @__PURE__ */ ((COMPILER_LOG_LEVEL_TYPE2)=>(COMPILER_LOG_LEVEL_TYPE2[COMPILER_LOG_LEVEL_TYPE2.ERROR = 0] = "ERROR", COMPILER_LOG_LEVEL_TYPE2[COMPILER_LOG_LEVEL_TYPE2.WARN = 1] = "WARN", COMPILER_LOG_LEVEL_TYPE2[COMPILER_LOG_LEVEL_TYPE2.INFO = 2] = "INFO", COMPILER_LOG_LEVEL_TYPE2[COMPILER_LOG_LEVEL_TYPE2.DEBUG = 3] = "DEBUG", COMPILER_LOG_LEVEL_TYPE2))(COMPILER_LOG_LEVEL_TYPE || {});
process.argv.includes("--compiler-debug") && (global.COMPILER_LOG_LEVEL = "debug");
function getLogLevel(logLevel) {
    if (!logLevel) return 2 /* INFO */ ;
    switch(logLevel.toUpperCase()){
        case "ERROR":
            return 0 /* ERROR */ ;
        case "WARN":
            return 1 /* WARN */ ;
        case "INFO":
            return 2 /* INFO */ ;
        case "DEBUG":
            return 3 /* DEBUG */ ;
        default:
            return 2 /* INFO */ ;
    }
}
var currentLogLevel = getLogLevel(global.COMPILER_LOG_LEVEL);
function error(message) {
    currentLogLevel >= 0 /* ERROR */  && console.error(`[ERROR]: ${message}`.red);
}
function warn(message) {
    currentLogLevel >= 1 /* WARN */  && console.warn(`[WARN]: ${message}`.yellow);
}
function info(message) {
    currentLogLevel >= 2 /* INFO */  && console.info(`[INFO]: ${message}`.blue);
}
function debug(message) {
    currentLogLevel >= 3 /* DEBUG */  && console.debug(`[DEBUG]: ${message}`.cyan);
}
function dev(message) {
    console.debug(`[DEV]: ${message}`.gray);
}

}),
/* [4] packages\serpack\src\core\analyzer.ts */
"4": (function(require,__non_serpack_require__,module,exports) {
/* eslint-disable no-await-in-loop */ Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "analyzeModule", {
    enumerable: true,
    get: function() {
        return analyzeModule;
    }
});
const _astring = require("astring");
const _estreewalker = require("estree-walker");
const _magicstring = /*#__PURE__*/ _interop_require_default(require("magic-string"));
const _oxcparser = require("oxc-parser");
function asyncGeneratorStep(gen, resolve, reject, _next, _throw, key, arg) {
    try {
        var info = gen[key](arg);
        var value = info.value;
    } catch (error) {
        reject(error);
        return;
    }
    if (info.done) resolve(value);
    else Promise.resolve(value).then(_next, _throw);
}
function _async_to_generator(fn) {
    return function() {
        var self = this, args = arguments;
        return new Promise(function(resolve, reject) {
            var gen = fn.apply(self, args);
            function _next(value) {
                asyncGeneratorStep(gen, resolve, reject, _next, _throw, "next", value);
            }
            function _throw(err) {
                asyncGeneratorStep(gen, resolve, reject, _next, _throw, "throw", err);
            }
            _next(undefined);
        });
    };
}
function _interop_require_default(obj) {
    return obj && obj.__esModule ? obj : {
        default: obj
    };
}
function analyzeModule(options) {
    return _async_to_generator(function*() {
        const { filename, dirname: fileDir, source, lang, resolver, sideEffects, callerModifier, onCompileHooks, enableSourcemap } = options;
        const parseLang = lang === 'json' || lang === 'other' ? 'js' : lang;
        const parsed = (0, _oxcparser.parseSync)(filename, source, {
            lang: parseLang,
            sourceType: 'unambiguous'
        });
        const s = new _magicstring.default(source, enableSourcemap ? {
            filename
        } : undefined);
        const dependencies = [];
        const checkUnusedImports = Boolean((sideEffects === null || sideEffects === void 0 ? void 0 : sideEffects.options.enabled) && sideEffects.options.unusedImports);
        const importedLocalCounts = checkUnusedImports ? new Map() : null;
        const { staticImports, staticExports } = parsed.module;
        const importEdgeMeta = [];
        for(let i = 0; i < staticImports.length; i += 1){
            const imp = staticImports[i];
            // Skip TypeScript type-only imports (`import type ...`)
            if (imp.entries.length > 0 && imp.entries.every((entry)=>entry.isType)) {
                continue;
            }
            const spec = imp.moduleRequest.value;
            const resolved = resolver.resolve(fileDir, spec, filename);
            const edge = {
                specifier: spec,
                resolved,
                specifierStart: imp.moduleRequest.start,
                specifierEnd: imp.moduleRequest.end,
                importStart: imp.start,
                importEnd: imp.end
            };
            if (importedLocalCounts) {
                const locals = [];
                for(let j = 0; j < imp.entries.length; j += 1){
                    const entry = imp.entries[j];
                    if (entry.isType) continue;
                    const local = entry.localName.value;
                    locals.push(local);
                    if (!importedLocalCounts.has(local)) {
                        importedLocalCounts.set(local, 0);
                    }
                }
                importEdgeMeta.push({
                    edge,
                    locals
                });
            }
            dependencies.push(edge);
        }
        for(let i = 0; i < staticExports.length; i += 1){
            const exp = staticExports[i];
            let lastReqStart = -1;
            for(let j = 0; j < exp.entries.length; j += 1){
                const entry = exp.entries[j];
                if (!entry.moduleRequest || entry.isType) continue;
                if (entry.moduleRequest.start === lastReqStart) continue;
                lastReqStart = entry.moduleRequest.start;
                const spec = entry.moduleRequest.value;
                dependencies.push({
                    specifier: spec,
                    resolved: resolver.resolve(fileDir, spec, filename),
                    specifierStart: entry.moduleRequest.start,
                    specifierEnd: entry.moduleRequest.end
                });
            }
        }
        // Walk the AST when `require`, `modifier.caller`, or unused-import tracking is needed
        const needsWalk = Boolean(callerModifier) || source.includes('require') || importedLocalCounts !== null && importedLocalCounts.size > 0;
        if (needsWalk) {
            (0, _estreewalker.walk)(parsed.program, {
                enter (node, parent) {
                    // Skip ImportDeclaration internals and TypeScript type-only AST nodes
                    if (node.type === 'ImportDeclaration' || node.type.startsWith('TS')) {
                        if (node.type === 'ImportDeclaration' || node.type.startsWith('TSType') || node.type === 'TSInterfaceDeclaration') {
                            this.skip();
                            return;
                        }
                    }
                    if (importedLocalCounts && node.type === 'Identifier' && importedLocalCounts.has(node.name)) {
                        const isMemberProp = parent && parent.type === 'MemberExpression' && !parent.computed && parent.property === node;
                        const isObjKey = parent && parent.type === 'Property' && !parent.computed && !parent.shorthand && parent.key === node;
                        if (!isMemberProp && !isObjKey) {
                            importedLocalCounts.set(node.name, importedLocalCounts.get(node.name) + 1);
                        }
                    }
                    if (node.type === 'CallExpression' && node.callee.type === 'Identifier' && node.callee.name === 'require' && node.arguments.length > 0 && node.arguments[0].type === 'Literal' && typeof node.arguments[0].value === 'string') {
                        const arg = node.arguments[0];
                        const spec = arg.value;
                        dependencies.push({
                            specifier: spec,
                            resolved: resolver.resolve(fileDir, spec, filename),
                            specifierStart: arg.start,
                            specifierEnd: arg.end
                        });
                    }
                },
                leave (node, parent) {
                    if (callerModifier && node.type === 'CallExpression') {
                        const replacement = callerModifier(node, parent, {
                            filename
                        });
                        if (replacement && replacement !== node) {
                            s.overwrite(node.start, node.end, (0, _astring.generate)(replacement));
                        }
                    }
                }
            });
        }
        // Mark unused/side-effect-only imports and eagerly prune package.json pure targets
        if (importedLocalCounts && sideEffects) {
            for(let i = 0; i < importEdgeMeta.length; i += 1){
                const { edge, locals } = importEdgeMeta[i];
                const isUnused = locals.length === 0 || locals.every((name)=>(importedLocalCounts.get(name) || 0) === 0);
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
            for(let i = 0; i < onCompileHooks.length; i += 1){
                yield onCompileHooks[i]({
                    filename: {
                        original: filename,
                        resolved: filename
                    },
                    s,
                    source,
                    ast: parsed.program
                });
            }
        }
        const moduleHasSideEffects = sideEffects ? sideEffects.hasSideEffects(filename, parsed.program, parsed.comments) : true;
        return {
            s,
            ast: parsed.program,
            dependencies,
            hasSourceEdits: s.hasChanged(),
            hasSideEffects: moduleHasSideEffects
        };
    })();
}

}),
/* [5] packages\serpack\src\core\bundler.ts */
"5": (function(require,__non_serpack_require__,module,exports) {
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "buildBundle", {
    enumerable: true,
    get: function() {
        return buildBundle;
    }
});
const _nodepath = require("node:path");
const _sp6 = require("sp:6");
const _sp7 = require("sp:7");
function buildBundle(graph, options) {
    const { target, runtime, banner, footer, sourcemap, sourcemapOptions } = options;
    const enableSourcemap = Boolean(sourcemap);
    const chunks = [];
    const mapBuilder = enableSourcemap ? new _sp7.BundleSourceMapBuilder((sourcemapOptions === null || sourcemapOptions === void 0 ? void 0 : sourcemapOptions.file) || 'bundle.js', sourcemapOptions === null || sourcemapOptions === void 0 ? void 0 : sourcemapOptions.sourcemapRoot) : null;
    const pushChunk = (text)=>{
        chunks.push(text);
        if (mapBuilder) {
            mapBuilder.advance(text);
        }
    };
    if (banner) {
        pushChunk(`${banner}\n`);
    }
    let wrapperHeader;
    if (runtime) {
        wrapperHeader = [
            `  var ${_sp6.__SERPACK_ENV__}=${JSON.stringify({
                target
            })};`,
            `  ${target === 'node' ? 'process.env' : 'window'}.__RUNTIME__=JSON.stringify(${_sp6.__SERPACK_ENV__});`,
            'module.exports=({'
        ];
    } else {
        wrapperHeader = [
            '(function(modules) {',
            `  var ${_sp6.__SERPACK_MODULE_CACHE__}={};`,
            `  function ${_sp6.__SERPACK_REQUIRE__}(id){`,
            '    if (!id.startsWith("sp:")) return require(id);',
            '    var key=id.slice(3);',
            `    if (${_sp6.__SERPACK_MODULE_CACHE__}[key]) return ${_sp6.__SERPACK_MODULE_CACHE__}[key];`,
            '    const module={exports:{}};',
            `    ${_sp6.__SERPACK_MODULE_CACHE__}[key]="${_sp6.__SERPACK_MODULE_PENDING__}";`,
            `    modules[key].call(module.exports, ${_sp6.__SERPACK_REQUIRE__}, ${_sp6.__NON_SERPACK_REQUIRE__}, module, module.exports);`,
            `    ${_sp6.__SERPACK_MODULE_CACHE__}[key]=module.exports;`,
            '    return module.exports;',
            '  }',
            ...target !== 'browser' ? [
                `  ${_sp6.__SERPACK_REQUIRE__}.resolve=require.resolve;`,
                `  ${_sp6.__SERPACK_REQUIRE__}.cache=require.cache;`
            ] : [],
            `  module.exports=${_sp6.__SERPACK_REQUIRE__}("sp:0");`,
            '})({'
        ];
        if (target === 'browser') {
            wrapperHeader.unshift('/*browser-support*/', 'var module={exports:{}};', // eslint-disable-next-line no-template-curly-in-string
            'function require(id){throw new Error(`Cannot find module "${id}"`);}');
        }
    }
    pushChunk(`${wrapperHeader.join('\n')}\n`);
    // Emit modules in deterministic ID order
    for (const [filename, id] of graph.ids){
        const mod = graph.nodes.get(filename);
        if (!mod) continue;
        const moduleHeader = `/* [${id}] ${(0, _nodepath.relative)(process.cwd(), filename)} */\n"${id}": (function(require,__non_serpack_require__,module,exports) {\n`;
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
    let mapString = null;
    if (mapBuilder) {
        mapString = mapBuilder.toString();
        if (sourcemap === 'inline') {
            chunks.push((0, _sp7.formatSourceMappingComment)(sourcemap, (sourcemapOptions === null || sourcemapOptions === void 0 ? void 0 : sourcemapOptions.file) || 'bundle.js', mapString));
        }
    }
    return {
        code: chunks.join(''),
        map: mapString
    };
}

}),
/* [6] packages\serpack\src\core\constants.ts */
"6": (function(require,__non_serpack_require__,module,exports) {
Object.defineProperty(exports, "__esModule", {
    value: true
});
function _export(target, all) {
    for(var name in all)Object.defineProperty(target, name, {
        enumerable: true,
        get: Object.getOwnPropertyDescriptor(all, name).get
    });
}
_export(exports, {
    get BUILTIN_MODULES () {
        return BUILTIN_MODULES;
    },
    get MODULE_EXTENSIONS () {
        return MODULE_EXTENSIONS;
    },
    get SUPPORTED_EXTENSIONS () {
        return SUPPORTED_EXTENSIONS;
    },
    get TS_EXTENSIONS () {
        return TS_EXTENSIONS;
    },
    get __ESM__ () {
        return __ESM__;
    },
    get __NON_SERPACK_REQUIRE__ () {
        return __NON_SERPACK_REQUIRE__;
    },
    get __SERPACK_ENV__ () {
        return __SERPACK_ENV__;
    },
    get __SERPACK_MODULE_CACHE__ () {
        return __SERPACK_MODULE_CACHE__;
    },
    get __SERPACK_MODULE_PENDING__ () {
        return __SERPACK_MODULE_PENDING__;
    },
    get __SERPACK_REQUIRE__ () {
        return __SERPACK_REQUIRE__;
    },
    get getModuleLang () {
        return getModuleLang;
    }
});
const _module = require("module");
const _path = require("path");
const __SERPACK_REQUIRE__ = '__serpack_require__';
const __NON_SERPACK_REQUIRE__ = 'require';
const __ESM__ = '__esm__';
const __SERPACK_MODULE_CACHE__ = '__serpack_module_cache__';
const __SERPACK_MODULE_PENDING__ = '__serpack_module_pending__';
const __SERPACK_ENV__ = '__serpack_env__';
const MODULE_EXTENSIONS = new Set([
    'cjs',
    'mjs',
    'js',
    'cts',
    'mts',
    'ts',
    'jsx',
    'tsx'
]);
const TS_EXTENSIONS = new Set([
    'ts',
    'cts',
    'mts',
    'tsx'
]);
const SUPPORTED_EXTENSIONS = new Set([
    ...MODULE_EXTENSIONS,
    'json'
]);
const BUILTIN_MODULES = new Set();
for (const mod of _module.builtinModules){
    BUILTIN_MODULES.add(mod);
    if (!mod.startsWith('node:')) {
        BUILTIN_MODULES.add(`node:${mod}`);
    }
}
function getModuleLang(filename) {
    const ext = (0, _path.extname)(filename).slice(1).toLowerCase();
    if (ext === 'tsx') return 'tsx';
    if (ext === 'ts' || ext === 'cts' || ext === 'mts') return 'ts';
    if (ext === 'jsx') return 'jsx';
    if (ext === 'js' || ext === 'cjs' || ext === 'mjs') return 'js';
    if (ext === 'json') return 'json';
    return 'other';
}

}),
/* [7] packages\serpack\src\core\sourcemap.ts */
"7": (function(require,__non_serpack_require__,module,exports) {
Object.defineProperty(exports, "__esModule", {
    value: true
});
function _export(target, all) {
    for(var name in all)Object.defineProperty(target, name, {
        enumerable: true,
        get: Object.getOwnPropertyDescriptor(all, name).get
    });
}
_export(exports, {
    get BundleSourceMapBuilder () {
        return BundleSourceMapBuilder;
    },
    get composeModuleSourceMap () {
        return composeModuleSourceMap;
    },
    get countNewlines () {
        return countNewlines;
    },
    get formatErrorWithSourceMap () {
        return formatErrorWithSourceMap;
    },
    get formatSourceMappingComment () {
        return formatSourceMappingComment;
    },
    get normalizeSourcePath () {
        return normalizeSourcePath;
    }
});
const _fs = require("fs");
const _path = require("path");
const _genmapping = require("@jridgewell/gen-mapping");
const _remapping = /*#__PURE__*/ _interop_require_default(require("@jridgewell/remapping"));
const _tracemapping = require("@jridgewell/trace-mapping");
function _define_property(obj, key, value) {
    if (key in obj) {
        Object.defineProperty(obj, key, {
            value: value,
            enumerable: true,
            configurable: true,
            writable: true
        });
    } else obj[key] = value;
    return obj;
}
function _interop_require_default(obj) {
    return obj && obj.__esModule ? obj : {
        default: obj
    };
}
function _object_spread(target) {
    for(var i = 1; i < arguments.length; i++){
        var source = arguments[i] != null ? arguments[i] : {};
        var ownKeys = Object.keys(source);
        if (typeof Object.getOwnPropertySymbols === "function") {
            ownKeys = ownKeys.concat(Object.getOwnPropertySymbols(source).filter(function(sym) {
                return Object.getOwnPropertyDescriptor(source, sym).enumerable;
            }));
        }
        ownKeys.forEach(function(key) {
            _define_property(target, key, source[key]);
        });
    }
    return target;
}
function ownKeys(object, enumerableOnly) {
    var keys = Object.keys(object);
    if (Object.getOwnPropertySymbols) {
        var symbols = Object.getOwnPropertySymbols(object);
        if (enumerableOnly) {
            symbols = symbols.filter(function(sym) {
                return Object.getOwnPropertyDescriptor(object, sym).enumerable;
            });
        }
        keys.push.apply(keys, symbols);
    }
    return keys;
}
function _object_spread_props(target, source) {
    source = source != null ? source : {};
    if (Object.getOwnPropertyDescriptors) Object.defineProperties(target, Object.getOwnPropertyDescriptors(source));
    else {
        ownKeys(Object(source)).forEach(function(key) {
            Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key));
        });
    }
    return target;
}
function normalizeSourcePath(sourcePath, sourcemapRoot) {
    const normalized = sourcemapRoot ? (0, _path.relative)(sourcemapRoot, sourcePath) : sourcePath;
    return normalized.replace(/\\/g, '/');
}
function composeModuleSourceMap(swcMap, stage1Map, originalFilename, originalSource) {
    const normalizedFile = originalFilename.replace(/\\/g, '/');
    if (!stage1Map) {
        // Ensure originalSource is embedded in sourcesContent with forward-slash path
        return _object_spread_props(_object_spread({}, swcMap), {
            file: normalizedFile,
            sources: [
                normalizedFile
            ],
            sourcesContent: [
                originalSource
            ]
        });
    }
    const normalizedSwcMap = _object_spread_props(_object_spread({}, swcMap), {
        file: normalizedFile,
        sources: swcMap.sources.map((s)=>s ? s.replace(/\\/g, '/') : normalizedFile)
    });
    const normalizedStage1 = _object_spread_props(_object_spread({}, stage1Map), {
        file: normalizedFile,
        sources: stage1Map.sources.map((s)=>s ? s.replace(/\\/g, '/') : normalizedFile)
    });
    const composed = (0, _remapping.default)(normalizedSwcMap, (file)=>{
        const norm = file.replace(/\\/g, '/');
        if (norm === normalizedFile || norm === normalizedStage1.file || normalizedStage1.sources.includes(norm)) {
            return normalizedStage1;
        }
        return null;
    });
    // Guarantee original source content and clean source path are preserved
    composed.sources = [
        normalizedFile
    ];
    if (!composed.sourcesContent || composed.sourcesContent.length === 0) {
        composed.sourcesContent = [
            originalSource
        ];
    } else if (composed.sourcesContent[0] == null) {
        composed.sourcesContent[0] = originalSource;
    }
    return composed;
}
function countNewlines(str) {
    let count = 0;
    let idx = str.indexOf('\n');
    while(idx !== -1){
        count += 1;
        idx = str.indexOf('\n', idx + 1);
    }
    return count;
}
class BundleSourceMapBuilder {
    /**
   * Advances the current line offset for raw text (headers, banners, footers)
   * that has no source mappings.
   */ advance(text) {
        this.lineOffset += countNewlines(text);
    }
    /**
   * Merges a module's composed sourcemap at the current `lineOffset`
   * (assumes the module code starts at column 0 on a fresh line).
   */ addModuleMap(moduleCode, moduleMap, fallbackSourcePath, originalSource) {
        if (moduleMap) {
            const trace = new _tracemapping.TraceMap(moduleMap);
            const sourceCache = new Map();
            const resolveSource = (src)=>{
                const raw = src || fallbackSourcePath;
                let cached = sourceCache.get(raw);
                if (!cached) {
                    cached = normalizeSourcePath(raw, this.sourcemapRoot);
                    sourceCache.set(raw, cached);
                }
                return cached;
            };
            // Copy sourcesContent for every source referenced by this module
            if (trace.sources) {
                for(let i = 0; i < trace.sources.length; i += 1){
                    var _ref;
                    var _trace_sourcesContent;
                    const rawSrc = trace.sources[i];
                    if (!rawSrc) continue;
                    const normSrc = resolveSource(rawSrc);
                    const content = (_ref = (_trace_sourcesContent = trace.sourcesContent) === null || _trace_sourcesContent === void 0 ? void 0 : _trace_sourcesContent[i]) !== null && _ref !== void 0 ? _ref : originalSource;
                    if (content != null) {
                        (0, _genmapping.setSourceContent)(this.gen, normSrc, content);
                    }
                }
            }
            const baseLine = this.lineOffset;
            (0, _tracemapping.eachMapping)(trace, (m)=>{
                if (m.originalLine != null && m.originalColumn != null) {
                    var _m_name;
                    (0, _genmapping.addMapping)(this.gen, {
                        generated: {
                            line: baseLine + m.generatedLine,
                            column: m.generatedColumn
                        },
                        source: resolveSource(m.source),
                        original: {
                            line: m.originalLine,
                            column: m.originalColumn
                        },
                        name: (_m_name = m.name) !== null && _m_name !== void 0 ? _m_name : undefined
                    });
                }
            });
        }
        this.lineOffset += countNewlines(moduleCode);
    }
    toString() {
        return JSON.stringify((0, _genmapping.toEncodedMap)(this.gen));
    }
    constructor(file, sourcemapRoot){
        _define_property(this, "gen", void 0);
        _define_property(this, "sourcemapRoot", void 0);
        _define_property(this, "lineOffset", 0);
        this.gen = new _genmapping.GenMapping({
            file: file || 'bundle.js'
        });
        this.sourcemapRoot = sourcemapRoot;
    }
}
function formatSourceMappingComment(mode, mapFilePath, mapJson) {
    if (!mode || mode === 'hidden') return '';
    if (mode === 'inline' && mapJson) {
        const base64 = Buffer.from(mapJson, 'utf-8').toString('base64');
        return `\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,${base64}`;
    }
    return `\n//# sourceMappingURL=${(0, _path.basename)(mapFilePath)}`;
}
const STACK_FRAME_RE = /^(.*?\()(.+?):(\d+):(\d+)(\).*)$/;
const BARE_FRAME_RE = /^(\s*at\s+)(.+?):(\d+):(\d+)$/;
function normalizeComparePath(p) {
    return (0, _path.normalize)(p).replace(/\\/g, '/').toLowerCase();
}
function getSourceLineFromTrace(trace, sourcePath, lineNumber) {
    var _lines_;
    var _trace_sourcesContent;
    const targetNorm = normalizeComparePath(sourcePath);
    const idx = trace.sources.findIndex((s)=>s !== null && normalizeComparePath(s) === targetNorm);
    let content = idx >= 0 ? (_trace_sourcesContent = trace.sourcesContent) === null || _trace_sourcesContent === void 0 ? void 0 : _trace_sourcesContent[idx] : null;
    if (content == null && (0, _fs.existsSync)(sourcePath)) {
        try {
            content = (0, _fs.readFileSync)(sourcePath, 'utf-8');
        } catch (unused) {
            return null;
        }
    }
    if (!content) return null;
    const lines = content.split(/\r?\n/);
    return (_lines_ = lines[lineNumber - 1]) !== null && _lines_ !== void 0 ? _lines_ : null;
}
function formatErrorWithSourceMap(rawError, target) {
    const text = rawError instanceof Error ? rawError.stack || `${rawError.name}: ${rawError.message}` : String(rawError);
    let rawMapJson = target.mapContent;
    if (!rawMapJson && target.map && (0, _fs.existsSync)(target.map)) {
        try {
            rawMapJson = (0, _fs.readFileSync)(target.map, 'utf-8');
        } catch (unused) {
            return text;
        }
    }
    if (!rawMapJson) {
        return text;
    }
    let trace;
    try {
        trace = new _tracemapping.TraceMap(JSON.parse(rawMapJson));
    } catch (unused) {
        return text;
    }
    const targetNormalized = normalizeComparePath(target.js);
    const lines = text.split(/\r?\n/);
    const remappedLines = [];
    let topLocation = null;
    for(let i = 0; i < lines.length; i += 1){
        const line = lines[i];
        const match = STACK_FRAME_RE.exec(line) || BARE_FRAME_RE.exec(line);
        if (match) {
            var _match_;
            const prefix = match[1];
            const file = match[2];
            const genLine = Number(match[3]);
            const genCol = Number(match[4]);
            const suffix = (_match_ = match[5]) !== null && _match_ !== void 0 ? _match_ : '';
            if (normalizeComparePath(file) === targetNormalized) {
                const pos = (0, _tracemapping.originalPositionFor)(trace, {
                    line: genLine,
                    column: Math.max(0, genCol - 1)
                });
                if (pos.source && pos.line !== null && pos.column !== null) {
                    const col1 = pos.column + 1;
                    remappedLines.push(`${prefix}${pos.source}:${pos.line}:${col1}${suffix}`);
                    if (!topLocation) {
                        topLocation = {
                            source: pos.source,
                            line: pos.line,
                            column: col1
                        };
                    }
                    continue;
                }
            }
        }
        remappedLines.push(line);
    }
    if (topLocation) {
        const srcLine = getSourceLineFromTrace(trace, topLocation.source, topLocation.line);
        if (srcLine !== null) {
            const lineLabel = `${topLocation.line} | `;
            const pointerOffset = ' '.repeat(lineLabel.length + Math.max(0, topLocation.column - 1));
            remappedLines.push('');
            remappedLines.push(`  at ${topLocation.source}:${topLocation.line}:${topLocation.column}`);
            remappedLines.push(`  ${lineLabel}${srcLine}`);
            remappedLines.push(`  ${pointerOffset}^`);
        }
    }
    return remappedLines.join('\n');
}

}),
/* [8] packages\serpack\src\core\graph.ts */
"8": (function(require,__non_serpack_require__,module,exports) {
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "ModuleGraph", {
    enumerable: true,
    get: function() {
        return ModuleGraph;
    }
});
function _define_property(obj, key, value) {
    if (key in obj) {
        Object.defineProperty(obj, key, {
            value: value,
            enumerable: true,
            configurable: true,
            writable: true
        });
    } else obj[key] = value;
    return obj;
}
class ModuleGraph {
    /**
   * Assigns deterministic 0-based numeric IDs to all reachable modules
   * in DFS pre-order starting from `entry`.
   */ assignDeterministicIds(entry) {
        this.ids.clear();
        let nextId = 0;
        const visit = (filename)=>{
            if (this.ids.has(filename)) return;
            this.ids.set(filename, nextId);
            nextId += 1;
            const node = this.nodes.get(filename);
            if (!node) return;
            for(let i = 0; i < node.dependencies.length; i += 1){
                const dep = node.dependencies[i];
                if (dep.resolved && !dep.pruned) {
                    visit(dep.resolved);
                }
            }
        };
        visit(entry);
        return this.ids;
    }
    constructor(){
        _define_property(this, "nodes", new Map());
        _define_property(this, "ids", new Map());
    }
}

}),
/* [9] packages\serpack\src\core\loader.ts */
"9": (function(require,__non_serpack_require__,module,exports) {
Object.defineProperty(exports, "__esModule", {
    value: true
});
function _export(target, all) {
    for(var name in all)Object.defineProperty(target, name, {
        enumerable: true,
        get: Object.getOwnPropertyDescriptor(all, name).get
    });
}
_export(exports, {
    get generateJSONSourceMap () {
        return generateJSONSourceMap;
    },
    get load () {
        return load;
    },
    get loadScriptAsset () {
        return loadScriptAsset;
    },
    get readModuleSource () {
        return readModuleSource;
    }
});
const _promises = require("fs/promises");
const _path = require("path");
const _sp3 = require("sp:3");
const _genmapping = require("@jridgewell/gen-mapping");
const _sp6 = require("sp:6");
function asyncGeneratorStep(gen, resolve, reject, _next, _throw, key, arg) {
    try {
        var info = gen[key](arg);
        var value = info.value;
    } catch (error) {
        reject(error);
        return;
    }
    if (info.done) resolve(value);
    else Promise.resolve(value).then(_next, _throw);
}
function _async_to_generator(fn) {
    return function() {
        var self = this, args = arguments;
        return new Promise(function(resolve, reject) {
            var gen = fn.apply(self, args);
            function _next(value) {
                asyncGeneratorStep(gen, resolve, reject, _next, _throw, "next", value);
            }
            function _throw(err) {
                asyncGeneratorStep(gen, resolve, reject, _next, _throw, "throw", err);
            }
            _next(undefined);
        });
    };
}
function generateJSONSourceMap(originalPath, source) {
    const normalizedPath = originalPath.replace(/\\/g, '/');
    const gen = new _genmapping.GenMapping({
        file: normalizedPath
    });
    (0, _genmapping.setSourceContent)(gen, normalizedPath, source);
    const prefixLen = 'module.exports='.length;
    let line = 0;
    let pos = 0;
    while(pos <= source.length){
        const nextNewline = source.indexOf('\n', pos);
        const genCol = line === 0 ? prefixLen : 0;
        (0, _genmapping.addMapping)(gen, {
            generated: {
                line: line + 1,
                column: genCol
            },
            source: normalizedPath,
            original: {
                line: line + 1,
                column: 0
            }
        });
        if (nextNewline === -1) break;
        pos = nextNewline + 1;
        line += 1;
    }
    return (0, _genmapping.toEncodedMap)(gen);
}
function load(filename, source, enableSourcemap = false) {
    const ext = (0, _path.extname)(filename).slice(1).toLowerCase();
    if (ext === 'json') {
        return {
            code: `module.exports=${source};`,
            map: enableSourcemap ? generateJSONSourceMap(filename, source) : null
        };
    }
    (0, _sp3.warn)(`Unsupported extension: .${ext} (file: ${filename})`);
    return {
        code: '',
        map: null
    };
}
function loadScriptAsset(filename) {
    const normalizedTarget = filename.replace(/\\/g, '/');
    return {
        code: `module.exports=/*export*/${_sp6.__NON_SERPACK_REQUIRE__}(\`./\${${_sp6.__SERPACK_REQUIRE__}("path").relative(__dirname, "${normalizedTarget}").replace(/\\\\/g, '/')}\`);`,
        map: null
    };
}
function readModuleSource(filename) {
    return _async_to_generator(function*() {
        return (0, _promises.readFile)(filename, 'utf-8');
    })();
}

}),
/* [10] packages\serpack\src\core\resolver.ts */
"10": (function(require,__non_serpack_require__,module,exports) {
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "ModuleResolver", {
    enumerable: true,
    get: function() {
        return ModuleResolver;
    }
});
const _fs = require("fs");
const _path = require("path");
const _sp3 = require("sp:3");
const _oxcresolver = require("oxc-resolver");
const _sp11 = require("sp:11");
const _sp6 = require("sp:6");
function _define_property(obj, key, value) {
    if (key in obj) {
        Object.defineProperty(obj, key, {
            value: value,
            enumerable: true,
            configurable: true,
            writable: true
        });
    } else obj[key] = value;
    return obj;
}
function _object_spread(target) {
    for(var i = 1; i < arguments.length; i++){
        var source = arguments[i] != null ? arguments[i] : {};
        var ownKeys = Object.keys(source);
        if (typeof Object.getOwnPropertySymbols === "function") {
            ownKeys = ownKeys.concat(Object.getOwnPropertySymbols(source).filter(function(sym) {
                return Object.getOwnPropertyDescriptor(source, sym).enumerable;
            }));
        }
        ownKeys.forEach(function(key) {
            _define_property(target, key, source[key]);
        });
    }
    return target;
}
class ModuleResolver {
    /**
   * Resolves `specifier` from `importerDir`. Returns the resolved absolute path
   * if the module should be bundled, or `null` if it is external/builtin/unresolvable.
   */ resolve(importerDir, specifier, by) {
        // Fast path for Node.js built-in modules
        if (_sp6.BUILTIN_MODULES.has(specifier)) {
            return null;
        }
        const cacheKey = `${importerDir}\0${specifier}`;
        if (this.cache.has(cacheKey)) {
            return this.cache.get(cacheKey);
        }
        const out = this.factory.sync(importerDir, specifier);
        let resolved = this.filterResolved(specifier, out);
        if (this.onResolveHooks.length > 0) {
            for(let i = 0; i < this.onResolveHooks.length; i += 1){
                const hookResult = this.onResolveHooks[i]({
                    resolved: out.path,
                    type: resolved ? 'internal' : 'external',
                    original: {
                        dirname: importerDir,
                        to: specifier
                    },
                    by
                });
                if (hookResult !== undefined) {
                    resolved = hookResult || null;
                }
            }
        }
        this.cache.set(cacheKey, resolved);
        return resolved;
    }
    filterResolved(specifier, out) {
        const target = out.path;
        if (!target) {
            if (out.error) {
                (0, _sp3.debug)(`Resolve error for "${specifier}": ${out.error}`);
            }
            return null;
        }
        const ext = (0, _path.extname)(target).slice(1).toLowerCase();
        if (!_sp6.SUPPORTED_EXTENSIONS.has(ext)) {
            return null;
        }
        if (this.forceExternalSet.has(specifier)) {
            (0, _sp3.debug)(`Resolving module: ${target} [rejected - forceExternal]`);
            return null;
        }
        if (this.externalsSet.has(specifier)) {
            (0, _sp3.debug)(`Resolving module: ${target} [rejected - externals]`);
            return null;
        }
        if (_sp6.BUILTIN_MODULES.has(target)) {
            (0, _sp3.debug)(`Resolving module: ${target} [rejected - builtin]`);
            return null;
        }
        if (target.includes('node_modules')) {
            if (this.nodeExternal) {
                (0, _sp3.debug)(`Resolving module: ${target} [rejected - node_modules]`);
                return null;
            }
            if (this.externalsSet.size > 0) {
                const pkgName = this.getPackageName(target);
                if (pkgName && this.externalsSet.has(pkgName)) {
                    (0, _sp3.debug)(`Resolving module: ${target} [rejected - external package "${pkgName}"]`);
                    return null;
                }
            }
        }
        return target;
    }
    getPackageName(targetPath) {
        const pkgPath = (0, _sp11.findPackage)((0, _path.dirname)(targetPath));
        if (!pkgPath) return null;
        if (this.pkgNameCache.has(pkgPath)) {
            return this.pkgNameCache.get(pkgPath);
        }
        try {
            const pkg = JSON.parse((0, _fs.readFileSync)(pkgPath, 'utf-8'));
            const name = typeof pkg.name === 'string' ? pkg.name : null;
            this.pkgNameCache.set(pkgPath, name);
            return name;
        } catch (unused) {
            this.pkgNameCache.set(pkgPath, null);
            return null;
        }
    }
    constructor(options = {}){
        _define_property(this, "factory", void 0);
        _define_property(this, "cache", new Map());
        _define_property(this, "pkgNameCache", new Map());
        _define_property(this, "externalsSet", void 0);
        _define_property(this, "forceExternalSet", void 0);
        _define_property(this, "nodeExternal", void 0);
        _define_property(this, "onResolveHooks", void 0);
        this.factory = new _oxcresolver.ResolverFactory(_object_spread({
            conditionNames: [
                'node',
                'import'
            ],
            mainFields: [
                'module',
                'main'
            ],
            extensions: [
                '.js',
                '.jsx',
                '.ts',
                '.tsx',
                '.mjs',
                '.cjs',
                '.mts',
                '.cts',
                '.json',
                '.d.ts'
            ]
        }, options.resolverOptions));
        this.nodeExternal = Boolean(options.nodeExternal);
        this.externalsSet = new Set(options.externals || []);
        this.forceExternalSet = new Set(options.forceExternal || []);
        this.onResolveHooks = options.onResolveHooks || [];
    }
}

}),
/* [11] packages\serpack\src\lib\root.ts */
"11": (function(require,__non_serpack_require__,module,exports) {
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "findPackage", {
    enumerable: true,
    get: function() {
        return findPackage;
    }
});
const _fs = require("fs");
const _path = require("path");
/**
 * In-memory cache mapping directory paths to their nearest `package.json` path (or `null`).
 */ const packageRootCache = new Map();
function findPackage(dir) {
    let current = (0, _path.normalize)(dir);
    const visited = [];
    while(current.length > 0){
        const cached = packageRootCache.get(current);
        if (cached !== undefined) {
            for(let i = 0; i < visited.length; i += 1){
                packageRootCache.set(visited[i], cached);
            }
            return cached;
        }
        visited.push(current);
        const candidate = (0, _path.join)(current, 'package.json');
        if ((0, _fs.existsSync)(candidate)) {
            for(let i = 0; i < visited.length; i += 1){
                packageRootCache.set(visited[i], candidate);
            }
            return candidate;
        }
        const parent = (0, _path.dirname)(current);
        if (parent === current) {
            for(let i = 0; i < visited.length; i += 1){
                packageRootCache.set(visited[i], null);
            }
            return null;
        }
        current = parent;
    }
}

}),
/* [12] packages\serpack\src\core\sideEffects.ts */
"12": (function(require,__non_serpack_require__,module,exports) {
Object.defineProperty(exports, "__esModule", {
    value: true
});
function _export(target, all) {
    for(var name in all)Object.defineProperty(target, name, {
        enumerable: true,
        get: Object.getOwnPropertyDescriptor(all, name).get
    });
}
_export(exports, {
    get SideEffectsAnalyzer () {
        return SideEffectsAnalyzer;
    },
    get hasProgramSideEffects () {
        return hasProgramSideEffects;
    },
    get normalizeSideEffectsOptions () {
        return normalizeSideEffectsOptions;
    }
});
const _fs = require("fs");
const _path = require("path");
const _sp11 = require("sp:11");
function _define_property(obj, key, value) {
    if (key in obj) {
        Object.defineProperty(obj, key, {
            value: value,
            enumerable: true,
            configurable: true,
            writable: true
        });
    } else obj[key] = value;
    return obj;
}
function normalizeSideEffectsOptions(config) {
    var _config_packageJson, _config_unusedImports, _config_analyzeAst;
    if (!config) {
        return {
            enabled: false,
            packageJson: false,
            unusedImports: false,
            analyzeAst: false
        };
    }
    if (config === true) {
        return {
            enabled: true,
            packageJson: true,
            unusedImports: true,
            analyzeAst: true
        };
    }
    return {
        enabled: true,
        packageJson: (_config_packageJson = config.packageJson) !== null && _config_packageJson !== void 0 ? _config_packageJson : true,
        unusedImports: (_config_unusedImports = config.unusedImports) !== null && _config_unusedImports !== void 0 ? _config_unusedImports : true,
        analyzeAst: (_config_analyzeAst = config.analyzeAst) !== null && _config_analyzeAst !== void 0 ? _config_analyzeAst : false,
        hasSideEffects: config.hasSideEffects
    };
}
/**
 * Converts a `package.json` `sideEffects` glob pattern (e.g. `*.css`, `./src/init.ts`)
 * into a compiled RegExp for fast matching.
 */ function globToRegExp(pattern) {
    let clean = pattern.replace(/\\/g, '/');
    if (clean.startsWith('./')) {
        clean = clean.slice(2);
    }
    // If pattern has no slash (e.g. "*.css"), match any path ending with it
    const prefix = clean.includes('/') ? '^' : '(^|/)';
    const escaped = clean.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*/g, '.*').replace(/\*/g, '[^/]*').replace(/\?/g, '[^/]');
    return new RegExp(`${prefix}${escaped}$`);
}
class SideEffectsAnalyzer {
    /**
   * Returns `true` if `filename` may have side effects, `false` if it is pure.
   * When `sourceProgram` is provided and `package.json` does not declare `sideEffects`,
   * `analyzeAst` can determine purity from top-level AST statements.
   */ hasSideEffects(filename, program, comments) {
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
   */ checkPackageJson(filename) {
        const pkgPath = (0, _sp11.findPackage)((0, _path.dirname)(filename));
        if (!pkgPath) return undefined;
        let parsed = this.pkgCache.get(pkgPath);
        if (!parsed) {
            try {
                const raw = JSON.parse((0, _fs.readFileSync)(pkgPath, 'utf-8'));
                const se = raw.sideEffects;
                if (typeof se === 'boolean') {
                    parsed = {
                        kind: 'boolean',
                        value: se
                    };
                } else if (Array.isArray(se)) {
                    parsed = {
                        kind: 'patterns',
                        rootDir: (0, _path.dirname)(pkgPath),
                        matchers: se.filter((item)=>typeof item === 'string').map(globToRegExp)
                    };
                } else {
                    parsed = {
                        kind: 'unset'
                    };
                }
            } catch (unused) {
                parsed = {
                    kind: 'unset'
                };
            }
            this.pkgCache.set(pkgPath, parsed);
        }
        if (parsed.kind === 'boolean') {
            return parsed.value;
        }
        if (parsed.kind === 'patterns') {
            const rel = (0, _path.relative)(parsed.rootDir, filename).replace(/\\/g, '/');
            for(let i = 0; i < parsed.matchers.length; i += 1){
                if (parsed.matchers[i].test(rel)) {
                    return true;
                }
            }
            return false;
        }
        return undefined;
    }
    constructor(config){
        _define_property(this, "options", void 0);
        _define_property(this, "pkgCache", new Map());
        _define_property(this, "moduleResultCache", new Map());
        this.options = normalizeSideEffectsOptions(config);
    }
}
function hasPureAnnotation(nodeStart, comments) {
    if (!comments || comments.length === 0) return false;
    for(let i = 0; i < comments.length; i += 1){
        const c = comments[i];
        if (c.end <= nodeStart && nodeStart - c.end <= 16) {
            if (c.value.includes('#__PURE__') || c.value.includes('@__PURE__')) {
                return true;
            }
        }
    }
    return false;
}
function isPureExpression(node, comments) {
    if (!node) return true;
    switch(node.type){
        case 'Literal':
        case 'Identifier':
        case 'ThisExpression':
        case 'FunctionExpression':
        case 'ArrowFunctionExpression':
        case 'ClassExpression':
            return true;
        case 'ArrayExpression':
            return node.elements.every((el)=>!el || el.type !== 'SpreadElement' && isPureExpression(el, comments));
        case 'ObjectExpression':
            return node.properties.every((prop)=>prop.type === 'Property' && !prop.computed && isPureExpression(prop.value, comments));
        case 'UnaryExpression':
            return node.operator !== 'delete' && isPureExpression(node.argument, comments);
        case 'BinaryExpression':
        case 'LogicalExpression':
            return isPureExpression(node.left, comments) && isPureExpression(node.right, comments);
        case 'ConditionalExpression':
            return isPureExpression(node.test, comments) && isPureExpression(node.consequent, comments) && isPureExpression(node.alternate, comments);
        case 'ParenthesizedExpression':
        case 'TSAsExpression':
        case 'TSTypeAssertion':
        case 'TSSatisfiesExpression':
        case 'TSNonNullExpression':
            return isPureExpression(node.expression, comments);
        case 'CallExpression':
        case 'NewExpression':
            return hasPureAnnotation(node.start, comments) && node.arguments.every((arg)=>isPureExpression(arg, comments));
        default:
            return false;
    }
}
function isPureDeclaration(node, comments) {
    if (!node) return true;
    switch(node.type){
        case 'FunctionDeclaration':
        case 'ClassDeclaration':
        case 'TSTypeAliasDeclaration':
        case 'TSInterfaceDeclaration':
            return true;
        case 'VariableDeclaration':
            return node.declarations.every((decl)=>isPureExpression(decl.init, comments));
        default:
            return false;
    }
}
function hasProgramSideEffects(program, comments) {
    const { body } = program;
    for(let i = 0; i < body.length; i += 1){
        const stmt = body[i];
        switch(stmt.type){
            case 'EmptyStatement':
            case 'ImportDeclaration':
            case 'ExportAllDeclaration':
            case 'FunctionDeclaration':
            case 'ClassDeclaration':
            case 'TSTypeAliasDeclaration':
            case 'TSInterfaceDeclaration':
                break;
            case 'ExportNamedDeclaration':
                if (stmt.declaration && !isPureDeclaration(stmt.declaration, comments)) {
                    return true;
                }
                break;
            case 'ExportDefaultDeclaration':
                if (!isPureDeclaration(stmt.declaration, comments) && !isPureExpression(stmt.declaration, comments)) {
                    return true;
                }
                break;
            case 'VariableDeclaration':
                if (!isPureDeclaration(stmt, comments)) {
                    return true;
                }
                break;
            case 'ExpressionStatement':
                if (!isPureExpression(stmt.expression, comments)) {
                    return true;
                }
                break;
            default:
                return true;
        }
    }
    return false;
}

}),
/* [13] packages\serpack\src\core\transpiler.ts */
"13": (function(require,__non_serpack_require__,module,exports) {
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "Transpiler", {
    enumerable: true,
    get: function() {
        return Transpiler;
    }
});
const _core = require("@swc/core");
const _deepmergets = require("deepmerge-ts");
function asyncGeneratorStep(gen, resolve, reject, _next, _throw, key, arg) {
    try {
        var info = gen[key](arg);
        var value = info.value;
    } catch (error) {
        reject(error);
        return;
    }
    if (info.done) resolve(value);
    else Promise.resolve(value).then(_next, _throw);
}
function _async_to_generator(fn) {
    return function() {
        var self = this, args = arguments;
        return new Promise(function(resolve, reject) {
            var gen = fn.apply(self, args);
            function _next(value) {
                asyncGeneratorStep(gen, resolve, reject, _next, _throw, "next", value);
            }
            function _throw(err) {
                asyncGeneratorStep(gen, resolve, reject, _next, _throw, "throw", err);
            }
            _next(undefined);
        });
    };
}
function _define_property(obj, key, value) {
    if (key in obj) {
        Object.defineProperty(obj, key, {
            value: value,
            enumerable: true,
            configurable: true,
            writable: true
        });
    } else obj[key] = value;
    return obj;
}
function _object_spread(target) {
    for(var i = 1; i < arguments.length; i++){
        var source = arguments[i] != null ? arguments[i] : {};
        var ownKeys = Object.keys(source);
        if (typeof Object.getOwnPropertySymbols === "function") {
            ownKeys = ownKeys.concat(Object.getOwnPropertySymbols(source).filter(function(sym) {
                return Object.getOwnPropertyDescriptor(source, sym).enumerable;
            }));
        }
        ownKeys.forEach(function(key) {
            _define_property(target, key, source[key]);
        });
    }
    return target;
}
function ownKeys(object, enumerableOnly) {
    var keys = Object.keys(object);
    if (Object.getOwnPropertySymbols) {
        var symbols = Object.getOwnPropertySymbols(object);
        if (enumerableOnly) {
            symbols = symbols.filter(function(sym) {
                return Object.getOwnPropertyDescriptor(object, sym).enumerable;
            });
        }
        keys.push.apply(keys, symbols);
    }
    return keys;
}
function _object_spread_props(target, source) {
    source = source != null ? source : {};
    if (Object.getOwnPropertyDescriptors) Object.defineProperties(target, Object.getOwnPropertyDescriptors(source));
    else {
        ownKeys(Object(source)).forEach(function(key) {
            Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key));
        });
    }
    return target;
}
class Transpiler {
    getSwcConfig(lang, filename, fileDir) {
        var _base_jsc, _base_jsc_transform, _base_jsc1, _base_jsc_transform_optimizer, _base_jsc_transform1, _base_jsc2;
        let base = this.baseConfigs.get(lang);
        if (!base) {
            const isTs = lang === 'ts' || lang === 'tsx';
            const isJsx = lang === 'tsx' || lang === 'jsx';
            const defaults = {
                isModule: true,
                sourceMaps: this.enableSourcemap,
                module: {
                    type: 'commonjs',
                    strict: false,
                    strictMode: false
                },
                jsc: _object_spread_props(_object_spread({
                    externalHelpers: this.externalHelpers,
                    target: 'es2015',
                    parser: isTs ? {
                        syntax: 'typescript',
                        tsx: isJsx
                    } : {
                        syntax: 'ecmascript',
                        jsx: isJsx
                    }
                }, this.minify ? {
                    minify: {
                        compress: true,
                        mangle: true
                    }
                } : {}), {
                    transform: {
                        optimizer: {
                            globals: {
                                envs: this.envs,
                                vars: this.vars
                            }
                        }
                    }
                })
            };
            base = this.userSwcOptions ? (0, _deepmergets.deepmerge)(defaults, this.userSwcOptions) : defaults;
            this.baseConfigs.set(lang, base);
        }
        if (!this.isScript) {
            return _object_spread_props(_object_spread({}, base), {
                filename
            });
        }
        // In script mode, inject per-file `__filename` and `__dirname` globals
        return _object_spread_props(_object_spread({}, base), {
            filename,
            jsc: _object_spread_props(_object_spread({}, base.jsc), {
                transform: _object_spread_props(_object_spread({}, (_base_jsc = base.jsc) === null || _base_jsc === void 0 ? void 0 : _base_jsc.transform), {
                    optimizer: _object_spread_props(_object_spread({}, (_base_jsc1 = base.jsc) === null || _base_jsc1 === void 0 ? void 0 : (_base_jsc_transform = _base_jsc1.transform) === null || _base_jsc_transform === void 0 ? void 0 : _base_jsc_transform.optimizer), {
                        globals: _object_spread_props(_object_spread({}, (_base_jsc2 = base.jsc) === null || _base_jsc2 === void 0 ? void 0 : (_base_jsc_transform1 = _base_jsc2.transform) === null || _base_jsc_transform1 === void 0 ? void 0 : (_base_jsc_transform_optimizer = _base_jsc_transform1.optimizer) === null || _base_jsc_transform_optimizer === void 0 ? void 0 : _base_jsc_transform_optimizer.globals), {
                            vars: _object_spread_props(_object_spread({}, this.vars), {
                                __filename: JSON.stringify(filename),
                                __dirname: JSON.stringify(fileDir)
                            })
                        })
                    })
                })
            })
        });
    }
    /**
   * Transpiles source code to CommonJS using SWC with per-file syntax detection.
   */ transpile(source, filename, fileDir, lang) {
        return _async_to_generator(function*() {
            const swcConfig = this.getSwcConfig(lang, filename, fileDir);
            const out = yield (0, _core.transform)(source, swcConfig);
            return {
                code: out.code,
                map: this.enableSourcemap && out.map ? JSON.parse(out.map) : null
            };
        }).call(this);
    }
    constructor(config, enableSourcemap){
        _define_property(this, "baseConfigs", new Map());
        _define_property(this, "userSwcOptions", void 0);
        _define_property(this, "externalHelpers", void 0);
        _define_property(this, "minify", void 0);
        _define_property(this, "envs", void 0);
        _define_property(this, "vars", void 0);
        _define_property(this, "isScript", void 0);
        _define_property(this, "enableSourcemap", void 0);
        this.userSwcOptions = config.swcOptions;
        this.externalHelpers = Boolean(config.externalHelpers);
        this.minify = Boolean(config.minify);
        this.envs = config.envs || {};
        this.vars = config.vars || {};
        this.isScript = Boolean(config.isScript);
        this.enableSourcemap = enableSourcemap;
    }
}

}),
/* [14] packages\serpack\src\core\parse.ts */
"14": (function(require,__non_serpack_require__,module,exports) {
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "importToRequire", {
    enumerable: true,
    get: function() {
        return importToRequire;
    }
});
function importToRequire(node) {
    if (node.type === 'ImportDeclaration') {
        const { specifiers, source } = node;
        // `import 'a';`
        if (specifiers.length === 0) {
            return {
                type: 'ExpressionStatement',
                expression: {
                    type: 'CallExpression',
                    optional: false,
                    callee: {
                        type: 'Identifier',
                        name: 'require'
                    },
                    arguments: [
                        source
                    ]
                }
            };
        }
        // `import a from 'a';` or `import * as a from 'a';`
        if (specifiers.length === 1) {
            const specifier = specifiers[0];
            const { name } = specifier.local;
            if (specifier.type === 'ImportDefaultSpecifier' || specifier.type === 'ImportNamespaceSpecifier') {
                return {
                    type: 'VariableDeclaration',
                    kind: 'const',
                    declarations: [
                        {
                            type: 'VariableDeclarator',
                            id: {
                                type: 'Identifier',
                                name
                            },
                            init: {
                                type: 'CallExpression',
                                optional: false,
                                callee: {
                                    type: 'Identifier',
                                    name: 'require'
                                },
                                arguments: [
                                    source
                                ]
                            }
                        }
                    ]
                };
            }
        }
        // `import { x, y } from 'a';` or `import a, { x, y } from 'a';`
        if (specifiers.length > 1) {
            const defaultSpecifier = specifiers.find((s)=>s.type === 'ImportDefaultSpecifier');
            const namedSpecifiers = specifiers.filter((s)=>s.type === 'ImportSpecifier');
            const declarations = [];
            // Handle default import
            if (defaultSpecifier) {
                const { name } = defaultSpecifier.local;
                declarations.push({
                    type: 'VariableDeclarator',
                    id: {
                        type: 'Identifier',
                        name
                    },
                    init: {
                        type: 'CallExpression',
                        optional: false,
                        callee: {
                            type: 'Identifier',
                            name: 'require'
                        },
                        arguments: [
                            source
                        ]
                    }
                });
            }
            // named imports - `import { x, y } from 'a';`
            for (const specifier of namedSpecifiers){
                const { name } = specifier.local;
                const importedName = specifier.imported && specifier.imported.type === 'Identifier' ? specifier.imported.name : '';
                declarations.push({
                    type: 'VariableDeclarator',
                    id: {
                        type: 'Identifier',
                        name
                    },
                    init: {
                        type: 'MemberExpression',
                        object: {
                            type: 'CallExpression',
                            optional: false,
                            callee: {
                                type: 'Identifier',
                                name: 'require'
                            },
                            arguments: [
                                source
                            ]
                        },
                        property: {
                            type: 'Identifier',
                            name: importedName
                        },
                        computed: false
                    }
                });
            }
            return {
                type: 'VariableDeclaration',
                kind: 'const',
                declarations
            };
        }
    }
    return node;
}

}),
/* [15] packages\serpack\src\config.ts */
"15": (function(require,__non_serpack_require__,module,exports) {
/* eslint-disable no-await-in-loop */ Object.defineProperty(exports, "__esModule", {
    value: true
});
function _export(target, all) {
    for(var name in all)Object.defineProperty(target, name, {
        enumerable: true,
        get: Object.getOwnPropertyDescriptor(all, name).get
    });
}
_export(exports, {
    get defineConfig () {
        return defineConfig;
    },
    get loadConfig () {
        return loadConfig;
    }
});
const _sp3 = require("sp:3");
const _fs = require("fs");
const _module = require("module");
const _path = require("path");
const _sp16 = require("sp:16");
const _sp17 = require("sp:17");
function asyncGeneratorStep(gen, resolve, reject, _next, _throw, key, arg) {
    try {
        var info = gen[key](arg);
        var value = info.value;
    } catch (error) {
        reject(error);
        return;
    }
    if (info.done) resolve(value);
    else Promise.resolve(value).then(_next, _throw);
}
function _async_to_generator(fn) {
    return function() {
        var self = this, args = arguments;
        return new Promise(function(resolve, reject) {
            var gen = fn.apply(self, args);
            function _next(value) {
                asyncGeneratorStep(gen, resolve, reject, _next, _throw, "next", value);
            }
            function _throw(err) {
                asyncGeneratorStep(gen, resolve, reject, _next, _throw, "throw", err);
            }
            _next(undefined);
        });
    };
}
function _getRequireWildcardCache(nodeInterop) {
    if (typeof WeakMap !== "function") return null;
    var cacheBabelInterop = new WeakMap();
    var cacheNodeInterop = new WeakMap();
    return (_getRequireWildcardCache = function(nodeInterop) {
        return nodeInterop ? cacheNodeInterop : cacheBabelInterop;
    })(nodeInterop);
}
function _interop_require_wildcard(obj, nodeInterop) {
    if (!nodeInterop && obj && obj.__esModule) return obj;
    if (obj === null || typeof obj !== "object" && typeof obj !== "function") return {
        default: obj
    };
    var cache = _getRequireWildcardCache(nodeInterop);
    if (cache && cache.has(obj)) return cache.get(obj);
    var newObj = {
        __proto__: null
    };
    var hasPropertyDescriptor = Object.defineProperty && Object.getOwnPropertyDescriptor;
    for(var key in obj){
        if (key !== "default" && Object.prototype.hasOwnProperty.call(obj, key)) {
            var desc = hasPropertyDescriptor ? Object.getOwnPropertyDescriptor(obj, key) : null;
            if (desc && (desc.get || desc.set)) Object.defineProperty(newObj, key, desc);
            else newObj[key] = obj[key];
        }
    }
    newObj.default = obj;
    if (cache) cache.set(obj, newObj);
    return newObj;
}
function defineConfig(options) {
    return options;
}
/**
 * Evaluates compiled CommonJS config code in memory without writing temporary files to disk.
 */ function evalCompiledConfig(code, filename) {
    const ModuleConstructor = require('module');
    const mod = new ModuleConstructor(filename);
    mod.filename = filename;
    mod.paths = ModuleConstructor._nodeModulePaths((0, _path.dirname)(filename));
    mod.require = (0, _module.createRequire)(filename);
    mod._compile(code, filename);
    return mod.exports;
}
function loadConfigDev() {
    return _async_to_generator(function*(cwd = process.cwd()) {
        const jsonTargets = [
            '.serpackrc',
            '.serpackrc.json'
        ].map((f)=>(0, _path.join)(cwd, f));
        const jsTargets = [
            '.serpackrc.js',
            '.serpackrc.cjs',
            '.serpackrc.mjs'
        ].map((f)=>(0, _path.join)(cwd, f));
        const tsTargets = [
            '.serpackrc.ts',
            '.serpackrc.mts',
            '.serpackrc.cts'
        ].map((f)=>(0, _path.join)(cwd, f));
        for (const filename of jsonTargets){
            try {
                if ((0, _fs.existsSync)(filename)) {
                    const raw = (0, _fs.readFileSync)(filename, 'utf-8');
                    return JSON.parse(raw);
                }
            } catch (e) {
                (0, _sp3.error)(e);
            }
        }
        for (const filename of jsTargets){
            if ((0, _fs.existsSync)(filename)) {
                const relativePath = `./${(0, _path.relative)(__dirname, filename).replace(/\\/g, '/')}`;
                try {
                    return require(relativePath);
                } catch (unused) {
                    return yield Promise.resolve(relativePath).then((p)=>/*#__PURE__*/ _interop_require_wildcard(require(p)));
                }
            }
        }
        for (const filename of tsTargets){
            try {
                if ((0, _fs.existsSync)(filename)) {
                    const output = yield (0, _sp16.compile)(filename, {
                        nodeExternal: true,
                        externals: [
                            'serpack',
                            'serpack-dev',
                            'serpack-declaration'
                        ],
                        globals: {
                            vars: {
                                __dirname: JSON.stringify((0, _path.dirname)(filename)),
                                __filename: JSON.stringify(filename)
                            }
                        }
                    });
                    return evalCompiledConfig(output.code, filename);
                }
            } catch (e) {
                (0, _sp3.error)(e);
            }
        }
        return {};
    }).apply(this, arguments);
}
function loadConfig() {
    return _async_to_generator(function*(cwd = process.cwd()) {
        const resolvedCwd = (0, _path.isAbsolute)(cwd) ? cwd : (0, _path.join)(process.cwd(), cwd);
        const output = yield loadConfigDev(resolvedCwd);
        return (0, _sp17.__importDefault)(output);
    }).apply(this, arguments);
}

}),
/* [16] packages\serpack\src\compile.ts */
"16": (function(require,__non_serpack_require__,module,exports) {
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "compile", {
    enumerable: true,
    get: function() {
        return compile;
    }
});
const _sp3 = require("sp:3");
const _sp1 = require("sp:1");
function asyncGeneratorStep(gen, resolve, reject, _next, _throw, key, arg) {
    try {
        var info = gen[key](arg);
        var value = info.value;
    } catch (error) {
        reject(error);
        return;
    }
    if (info.done) resolve(value);
    else Promise.resolve(value).then(_next, _throw);
}
function _async_to_generator(fn) {
    return function() {
        var self = this, args = arguments;
        return new Promise(function(resolve, reject) {
            var gen = fn.apply(self, args);
            function _next(value) {
                asyncGeneratorStep(gen, resolve, reject, _next, _throw, "next", value);
            }
            function _throw(err) {
                asyncGeneratorStep(gen, resolve, reject, _next, _throw, "throw", err);
            }
            _next(undefined);
        });
    };
}
/** https://zely.vercel.app/serpack/compile */ function compile(entry, compilerOptions) {
    return _async_to_generator(function*() {
        const now = performance.now();
        const compiler = new _sp1.Compiler(entry, compilerOptions);
        yield compiler.compile(entry);
        const output = yield compiler.bundle();
        (0, _sp3.debug)(`Compiled Successfully in ${(performance.now() - now).toFixed()}ms`);
        return {
            code: output.code,
            map: output.map
        };
    })();
}

}),
/* [17] packages\serpack\src\runtime\index.ts */
"17": (function(require,__non_serpack_require__,module,exports) {
Object.defineProperty(exports, "__esModule", {
    value: true
});
_export_star(require("sp:18"), exports);
_export_star(require("sp:20"), exports);
_export_star(require("sp:21"), exports);
_export_star(require("sp:22"), exports);
function _export_star(from, to) {
    Object.keys(from).forEach(function(k) {
        if (k !== "default" && !Object.prototype.hasOwnProperty.call(to, k)) {
            Object.defineProperty(to, k, {
                enumerable: true,
                get: function() {
                    return from[k];
                }
            });
        }
    });
    return from;
}

}),
/* [18] packages\serpack\src\runtime\require.ts */
"18": (function(require,__non_serpack_require__,module,exports) {
/* eslint-disable camelcase */ // export * as __swc_helper__ from '@swc/helpers';
Object.defineProperty(exports, "__esModule", {
    value: true
});
function _export(target, all) {
    for(var name in all)Object.defineProperty(target, name, {
        enumerable: true,
        get: Object.getOwnPropertyDescriptor(all, name).get
    });
}
_export(exports, {
    get createBrowserRequire () {
        return createBrowserRequire;
    },
    get createNodeRequire () {
        return createNodeRequire;
    },
    get createRequire () {
        return createRequire;
    }
});
const _sp19 = require("sp:19");
const _sp20 = require("sp:20");
function createNodeRequire(modules) {
    const __serpack_module_cache__ = {};
    function callModule(id) {
        const module = {
            exports: {}
        };
        __serpack_module_cache__[id] = _sp19.__SERPACK_MODULE_PENDING__;
        modules[id].call(module.exports, // eslint-disable-next-line no-use-before-define
        __serpack_require__, require, module, module.exports);
        __serpack_module_cache__[id] = module.exports;
        return module.exports;
    }
    function __serpack_require__(id) {
        if (modules[id]) {
            return callModule(id);
        }
        if (!id.startsWith('sp:')) return require(id);
        id = id.slice(3);
        if (__serpack_module_cache__[id]) {
            return __serpack_module_cache__[id];
        }
        return callModule(id);
    }
    __serpack_require__.resolve = require.resolve;
    __serpack_require__.cache = require.cache;
    return __serpack_require__;
}
function createBrowserRequire(modules) {
    const __serpack_module_cache__ = {};
    const __browser_require__ = (id)=>{
        throw new Error(`Cannot find module "${id}"`);
    };
    function __serpack_require__(id) {
        if (!id.startsWith('sp:')) {
            throw new Error(`Cannot find module "${id}"`);
        }
        id = id.slice(3);
        if (__serpack_module_cache__[id]) {
            return __serpack_module_cache__[id];
        }
        const module = {
            exports: {}
        };
        __serpack_module_cache__[id] = _sp19.__SERPACK_MODULE_PENDING__;
        modules[id].call(module.exports, __serpack_require__, __browser_require__, module, module.exports);
        __serpack_module_cache__[id] = module.exports;
        return module.exports;
    }
    return __serpack_require__;
}
function createRequire(modules) {
    var _env;
    const runtimeTarget = (_env = (0, _sp20.env)()) === null || _env === void 0 ? void 0 : _env.target;
    if (runtimeTarget === 'browser') {
        return createBrowserRequire(modules);
    }
    return createNodeRequire(modules);
}

}),
/* [19] packages\serpack\src\core\functions.ts */
"19": (function(require,__non_serpack_require__,module,exports) {
Object.defineProperty(exports, "__esModule", {
    value: true
});
function _export(target, all) {
    for(var name in all)Object.defineProperty(target, name, {
        enumerable: true,
        get: Object.getOwnPropertyDescriptor(all, name).get
    });
}
_export(exports, {
    get __ESM__ () {
        return __ESM__;
    },
    get __NON_SERPACK_REQUIRE__ () {
        return __NON_SERPACK_REQUIRE__;
    },
    get __SERPACK_ENV__ () {
        return __SERPACK_ENV__;
    },
    get __SERPACK_MODULE_CACHE__ () {
        return __SERPACK_MODULE_CACHE__;
    },
    get __SERPACK_MODULE_PENDING__ () {
        return __SERPACK_MODULE_PENDING__;
    },
    get __SERPACK_REQUIRE__ () {
        return __SERPACK_REQUIRE__;
    }
});
const __SERPACK_REQUIRE__ = '__serpack_require__'; // serpack require - used to replace require
const __NON_SERPACK_REQUIRE__ = 'require'; // non-serpack require
const __ESM__ = '__esm__';
const __SERPACK_MODULE_CACHE__ = '__serpack_module_cache__';
const __SERPACK_MODULE_PENDING__ = '__serpack_module_pending__';
const __SERPACK_ENV__ = '__serpack_env__';

}),
/* [20] packages\serpack\src\runtime\env.ts */
"20": (function(require,__non_serpack_require__,module,exports) {
/* eslint-disable no-var */ /* eslint-disable vars-on-top */ /* eslint-disable camelcase */ Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "env", {
    enumerable: true,
    get: function() {
        return env;
    }
});
function env(__serpack_env__) {
    if (!__serpack_env__) {
        var _process_env, _process, _window;
        if (typeof process !== 'undefined' && ((_process = process) === null || _process === void 0 ? void 0 : (_process_env = _process.env) === null || _process_env === void 0 ? void 0 : _process_env.__RUNTIME__)) {
            return JSON.parse(process.env.__RUNTIME__);
        }
        if (typeof window !== 'undefined' && ((_window = window) === null || _window === void 0 ? void 0 : _window.__RUNTIME__)) {
            return JSON.parse(window.__RUNTIME__);
        }
    }
    if (typeof __serpack_env__ === 'string') return JSON.parse(__serpack_env__);
    return __serpack_env__;
}

}),
/* [21] packages\serpack\src\runtime\runtime.ts */
"21": (function(require,__non_serpack_require__,module,exports) {
Object.defineProperty(exports, "__esModule", {
    value: true
});
function _export(target, all) {
    for(var name in all)Object.defineProperty(target, name, {
        enumerable: true,
        get: Object.getOwnPropertyDescriptor(all, name).get
    });
}
_export(exports, {
    get Runtime () {
        return Runtime;
    },
    get createRuntime () {
        return createRuntime;
    }
});
const _path = require("path");
const _sp18 = require("sp:18");
function _define_property(obj, key, value) {
    if (key in obj) {
        Object.defineProperty(obj, key, {
            value: value,
            enumerable: true,
            configurable: true,
            writable: true
        });
    } else obj[key] = value;
    return obj;
}
class Runtime {
    loadModule(id) {
        return this.require(id);
    }
    constructor(modules){
        _define_property(this, "__modules__", void 0);
        _define_property(this, "require", void 0);
        this.__modules__ = modules;
        this.require = (0, _sp18.createNodeRequire)(modules);
    }
}
function createRuntime(path) {
    const absolutePath = (0, _path.isAbsolute)(path) ? path : (0, _path.resolve)(path);
    const modules = require(absolutePath);
    const runtime = new Runtime(modules);
    return {
        runtime,
        execute () {
            return runtime.loadModule('sp:0');
        },
        createExternalModule (id, mod) {
            runtime.__modules__[id] = mod;
        }
    };
}

}),
/* [22] packages\serpack\src\runtime\resolve-esm.ts */
"22": (function(require,__non_serpack_require__,module,exports) {
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "__importDefault", {
    enumerable: true,
    get: function() {
        return __importDefault;
    }
});
function __importDefault(mod) {
    if (mod && mod.__esModule) return mod.default;
    return mod;
}

}),
/* [23] packages\serpack\src\plugin.ts */
"23": (function(require,__non_serpack_require__,module,exports) {
Object.defineProperty(exports, "__esModule", {
    value: true
});

}),
/* [24] packages\serpack\src\dependencies.ts */
"24": (function(require,__non_serpack_require__,module,exports) {
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "getDependencies", {
    enumerable: true,
    get: function() {
        return getDependencies;
    }
});
const _sp1 = require("sp:1");
function asyncGeneratorStep(gen, resolve, reject, _next, _throw, key, arg) {
    try {
        var info = gen[key](arg);
        var value = info.value;
    } catch (error) {
        reject(error);
        return;
    }
    if (info.done) resolve(value);
    else Promise.resolve(value).then(_next, _throw);
}
function _async_to_generator(fn) {
    return function() {
        var self = this, args = arguments;
        return new Promise(function(resolve, reject) {
            var gen = fn.apply(self, args);
            function _next(value) {
                asyncGeneratorStep(gen, resolve, reject, _next, _throw, "next", value);
            }
            function _throw(err) {
                asyncGeneratorStep(gen, resolve, reject, _next, _throw, "throw", err);
            }
            _next(undefined);
        });
    };
}
function getDependencies(filename, compilerOptions) {
    return _async_to_generator(function*() {
        const compiler = new _sp1.Compiler(filename, compilerOptions || {});
        yield compiler.compile(filename);
        return Array.from(compiler.graph.nodes.keys());
    })();
}

}),
});