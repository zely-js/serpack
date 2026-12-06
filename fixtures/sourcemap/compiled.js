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
/* C:\Users\kangd\Documents\code\serpack\fixtures\sourcemap\index.ts */
"0": (function(require,__non_serpack_require__,module,exports) {
Object.defineProperty(exports, "__esModule", {
    value: true
});
const _sp1 = require("sp:1");
const _sp3 = require("sp:3");
const _sp4 = /*#__PURE__*/ _interop_require_default(require("sp:4"));
function _interop_require_default(obj) {
    return obj && obj.__esModule ? obj : {
        default: obj
    };
}
try {
    console.log(`JSON Data: ${JSON.stringify(_sp4.default)}!`);
    (0, _sp3.somethingWrong)();
} catch (e) {
    (0, _sp1.emit)(e, './fixtures/sourcemap/compiled.js.map');
}

}),
/* C:\Users\kangd\Documents\code\serpack\fixtures\sourcemap\comsumer\index.ts */
"1": (function(require,__non_serpack_require__,module,exports) {
// src/parse.ts
Object.defineProperty(exports, "__esModule", {
    value: true
});
function _export(target, all) {
    for(var name in all)Object.defineProperty(target, name, {
        enumerable: true,
        get: all[name]
    });
}
_export(exports, {
    emit: function() {
        return emit;
    },
    parse: function() {
        return parse;
    }
});
const _fs = require("fs");
const _sourcemap = require("source-map");
const _sp2 = require("sp:2");
function asyncGeneratorStep(gen, resolve, reject, _next, _throw, key, arg) {
    try {
        var info = gen[key](arg);
        var value = info.value;
    } catch (error) {
        reject(error);
        return;
    }
    if (info.done) {
        resolve(value);
    } else {
        Promise.resolve(value).then(_next, _throw);
    }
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
function parse(err, map) {
    return _parse.apply(this, arguments);
}
function _parse() {
    _parse = _async_to_generator(function*(err, map) {
        const stacks = (0, _sp2.parseError)(err);
        const occured = stacks[0].loc.slice(1, -1);
        const sliced = occured.split(':');
        const column = sliced.pop();
        const line = sliced.pop();
        const trace = {
            filename: occured,
            line: Number(line),
            column: Number(column)
        };
        if (!(0, _fs.existsSync)(map)) {
            throw new Error(".map file desn't exist");
        }
        const sourcemapRaw = JSON.parse((0, _fs.readFileSync)(map, 'utf-8'));
        const sourcemap = new _sourcemap.SourceMapConsumer(sourcemapRaw);
        const result = (yield sourcemap).originalPositionFor(trace);
        const target = result.source;
        const errorFile = (0, _fs.readFileSync)(target, 'utf-8').split('\n');
        const errorLine = errorFile[result.line - 1];
        stacks.unshift({
            at: '',
            loc: `${target}:${result.line}:${result.column}`
        });
        return {
            line: errorLine,
            originalFile: errorFile,
            stacks
        };
    });
    return _parse.apply(this, arguments);
}
function emit(e, map) {
    return _emit.apply(this, arguments);
}
function _emit() {
    _emit = _async_to_generator(function*(e, map) {
        const parsed = yield parse(e, map);
        console.log(e.message);
        console.log(`> ${parsed.line} (at ${parsed.stacks[0].loc})`);
    });
    return _emit.apply(this, arguments);
}

}),
/* C:\Users\kangd\Documents\code\serpack\fixtures\sourcemap\comsumer\parse.ts */
"2": (function(require,__non_serpack_require__,module,exports) {
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "parseError", {
    enumerable: true,
    get: function() {
        return parseError;
    }
});
function parseError(err) {
    var _err_stack;
    const st = (_err_stack = err.stack) === null || _err_stack === void 0 ? void 0 : _err_stack.split('\n').slice(1);
    return st === null || st === void 0 ? void 0 : st.map((stack)=>{
        stack = stack.slice(7);
        const $ = {
            at: '',
            loc: ''
        };
        $.loc = (/\([^)]*\)/.exec(stack) || [])[0] || '';
        $.at = stack.replace($.loc, '');
        return $;
    });
}

}),
/* C:\Users\kangd\Documents\code\serpack\fixtures\sourcemap\something-wrong.ts */
"3": (function(require,__non_serpack_require__,module,exports) {
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "somethingWrong", {
    enumerable: true,
    get: function() {
        return somethingWrong;
    }
});
function somethingWrong() {
    throw new Error('Something is wrong!');
}

}),
/* C:\Users\kangd\Documents\code\serpack\package.json */
"4": (function(require,__non_serpack_require__,module,exports) {
module.exports={
  "private": true,
  "workspaces": [
    "packages/**/*"
  ],
  "devDependencies": {
    "@swc-node/register": "^1.10.9",
    "@swc/core": "^1.7.3",
    "@types/escodegen": "^0.0.10",
    "@types/node": "^18.11.10",
    "@typescript-eslint/eslint-plugin": "^5.62.0",
    "@typescript-eslint/parser": "^5.36.1",
    "esbuild": "^0.18.14",
    "esbuild-node-externals": "^1.8.0",
    "escodegen": "^2.1.0",
    "eslint": "^8.43.0",
    "eslint-config-airbnb-base": "^15.0.0",
    "eslint-plugin-import": "^2.25.4",
    "glob": "^11.0.0",
    "typescript": "^5.6.2",
    "vite-tsconfig-paths": "4.3.2",
    "vitest": "^2.1.8"
  },
  "scripts": {
    "build": "node -r @swc-node/register scripts/build.ts",
    "lint-fix": "eslint --fix --ext .js,.ts .",
    "test": "vitest"
  },
  "version": "0.0.0"
}
;
}),
});
//# sourceMappingURL=compiled.js.map