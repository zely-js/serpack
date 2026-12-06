  var __serpack_env__={"target":"node"};
  process.env.__RUNTIME__=JSON.stringify(__serpack_env__);
module.exports=({
/* C:\Users\kangd\Documents\code\serpack\fixtures\runtime\index.ts */
"0": (function(require,__non_serpack_require__,module,exports) {
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "default", {
    enumerable: true,
    get: function() {
        return _default;
    }
});
const _interop_require_default = require("@swc/helpers/_/_interop_require_default");
const _virtualhello = /*#__PURE__*/ _interop_require_default._(require("virtual:hello"));
console.log(`Hello ${_virtualhello.default.name}`);
const _default = _virtualhello.default;

}),
});