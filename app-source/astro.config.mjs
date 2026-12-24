import { defineConfig } from 'astro/config';
// BASE lets the same build run under a preview folder; the live site uses "/".
export default defineConfig({
  site: 'https://bestofmusthave.com',
  base: process.env.BASE || '/',
  output: 'static',
  trailingSlash: 'ignore',
  build: { format: 'directory', inlineStylesheets: 'never' },
  vite: process.env.NOMIN ? { build: { minify: false } } : {},
});
