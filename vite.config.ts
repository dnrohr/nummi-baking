import { defineConfig } from 'vite';
import { offlineSupport } from './offline-build.mjs';

export default defineConfig({
  base: './',
  plugins: [offlineSupport()],
});
