# serpack-dev

Watch-mode development runner for TypeScript/JavaScript powered by [Serpack](https://zely.vercel.app/serpack), with automatic re-execution and sourcemap-resolved error reporting.

## CLI

```bash
npm i --save-dev serpack serpack-dev
```

```diff
// package.json
 "scripts": {
+   "dev": "serpack ./hello.ts --dev"
```

> See more options in [documentation](https://zely.vercel.app/serpack/options).
