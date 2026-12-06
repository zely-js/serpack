Test serpack-dev watching, running compiled output, and emitting sourcemap-resolved errors

$ node ./packages/serpack-dev/dist/cli.js ./fixtures/dev-error/index.ts --output=./fixtures/dev-error/dist/index.js
$ node -r @swc-node/register ./fixtures/dev-error/runner.ts

## Expected output

[ERROR]: Error: Dev mode error with sourcemap!
    at .../fixtures/dev-error/index.ts:6:9
...
  6 |   throw new Error(opts.message);
      ^
