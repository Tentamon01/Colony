import { cpSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import type { Plugin } from 'vite';
import { FOLDERS } from './src/game/soundtrack/index.ts';

const dir = (path: string) => fileURLToPath(new URL(path, import.meta.url));

/** The songs lie outside git and outside the bundle: a build takes along the ones the game plays. */
const soundtrack = (): Plugin => ({
  name: 'soundtrack',
  apply: 'build',
  closeBundle() {
    for (const folder of Object.values(FOLDERS)) {
      const from = dir(`./soundtrack/${folder}`);
      if (existsSync(from)) cpSync(from, dir(`./dist/soundtrack/${folder}`), { recursive: true, filter: (path) => !path.endsWith('.part') });
      else this.warn(`no songs in soundtrack/${folder}: the build goes without them`);
    }
  },
});

export default defineConfig({
  plugins: [soundtrack()],
  resolve: { alias: { '@engine': dir('./src/engine'), '@game': dir('./src/game') } },
  server: { port: 5187, strictPort: true },
});
