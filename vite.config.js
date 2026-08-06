import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  plugins: [svelte()],
  // relative asset paths so the built site also works from a
  // GitHub Pages project URL like username.github.io/repo-name/
  base: './',
  // GitHub Pages can only serve from the repo root or /docs, not /dist
  build: { outDir: 'docs' }
});
