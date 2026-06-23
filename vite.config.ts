import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { crx } from '@crxjs/vite-plugin';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import manifest from './manifest.json';
const __dirname = dirname(fileURLToPath(import.meta.url));
const crxPlugin = crx({ manifest });
export default defineConfig({
  plugins: [react(), crxPlugin],
  resolve: {
    alias: { '@': resolve(__dirname, 'src') },
  },
  build: {
    minify: false,
    sourcemap: true,
    target: 'esnext',
  },
  optimizeDeps: {
    include: ['nspell', 'react', 'react-dom'],
  },
});
