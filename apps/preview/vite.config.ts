import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';

export default defineConfig({
  plugins: [preact()],
  server: {
    port: 4173,
    proxy: {
      // Live-data mode only (`?id=`). The widget bundle itself is served from
      // apps/preview/public/widget.js so the fixture mode needs no backend.
      '/api': 'http://localhost:3000',
    },
  },
  build: { outDir: 'dist' },
});
