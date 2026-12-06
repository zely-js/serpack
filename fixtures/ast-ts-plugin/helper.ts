export interface GreetingOptions {
  target: string;
  count: number;
}

export function formatGreeting(opts: GreetingOptions): string {
  return `Hello, ${opts.target}! (#${opts.count})`;
}
