import { defineConfig } from 'astro/config';
import { existsSync } from 'node:fs';
import { loadSite } from './src/lib/site';

const slug = process.env.SITE;
if (!slug || slug.startsWith('_') || !existsSync(`sites/${slug}/site.yaml`)) {
  throw new Error(`SITE is missing or unknown: ${slug}`);
}
const site = loadSite(slug);

export default defineConfig({
  site: `https://${site.domain}`,
  outDir: `dist/${slug}`,
  publicDir: `sites/${slug}/public`,
  cacheDir: `node_modules/.astro/${slug}`,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'never' },
});
