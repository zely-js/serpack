export interface GreetingErrorOptions {
  message: string;
}

function throwWithType(opts: GreetingErrorOptions): never {
  throw new Error(opts.message);
}

throwWithType({ message: 'Dev mode error with sourcemap!' });
