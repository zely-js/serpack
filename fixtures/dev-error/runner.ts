import { join } from 'path';
import { dev } from '../../packages/serpack-dev/dist';

dev(join(__dirname, 'index.ts'), {
  dev: {
    output: join(__dirname, 'dist', 'index.js'),
    map: true,
  },
});
