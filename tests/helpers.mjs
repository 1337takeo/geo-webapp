import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

export const slugs = readdirSync('sites', { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('_'))
  .map((d) => d.name)
  .sort();

export function pagesOf(slug) {
  const root = join('dist', slug);
  const out = [];
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith('.html')) out.push(p);
    }
  };
  if (existsSync(root)) walk(root);
  return out.map((file) => ({ file, html: readFileSync(file, 'utf8') }));
}
