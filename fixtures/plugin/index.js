/*onSetup*/console.log("\n----------\n");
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
/* [0] fixtures\plugin\index.ts */
"0": (function(require,__non_serpack_require__,module,exports) {
Object.defineProperty(exports, "__esModule", {
    value: true
});
require("sp:1");
console.log("inserted - C:\\Users\\kangd\\Documents\\code\\serpack\\fixtures\\plugin\\index.ts");
console.log('File 1');

}),
/* [1] fixtures\plugin\foo\bar.ts */
"1": (function(require,__non_serpack_require__,module,exports) {
console.log("inserted - C:\\Users\\kangd\\Documents\\code\\serpack\\fixtures\\plugin\\foo\\bar.ts");
console.log('File 2');

}),
});