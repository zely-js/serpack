Test sideEffects pruning (package.json sideEffects + unused pure imports)

$ node ./packages/serpack/dist/cli.js ./fixtures/side-effects/index.ts --cwd=./fixtures/side-effects

## Expected output

side-effect module executed
entry executed
