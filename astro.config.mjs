import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://huayuansong.github.io',
  devToolbar: { enabled: false },
  output: 'static',
  trailingSlash: 'always',
});
