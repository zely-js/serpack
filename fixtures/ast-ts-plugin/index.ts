import { formatGreeting, GreetingOptions } from './helper';

const config: GreetingOptions = {
  target: 'Serpack',
  count: 1,
};

console.log(formatGreeting(config));
