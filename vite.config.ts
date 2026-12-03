import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const dir = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  resolve: { alias: { '@engine': dir('./src/engine'), '@game': dir('./src/game') } },
  server: { port: 5187, strictPort: true },
});
