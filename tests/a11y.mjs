import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, normalize, sep } from 'node:path';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { slugs, pagesOf } from './helpers.mjs';

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

function serve(root) {
  const server = createServer((req, res) => {
    let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
    let file = join(root, path);
    if (!file.startsWith(root + sep) && file !== root) {
      res.writeHead(403).end();
      return;
    }
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    if (!existsSync(file)) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
    res.end(readFileSync(file));
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

let browser;
try {
  browser = await chromium.launch({ channel: 'chrome' });
} catch (err) {
  if (!process.env.CHROME_PATH) throw err;
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
}

let failures = 0;
let count = 0;
for (const slug of slugs) {
  const root = join(process.cwd(), 'dist', slug);
  const server = await serve(root);
  const { port } = server.address();
  for (const { file } of pagesOf(slug)) {
    const rel = file.slice(join('dist', slug).length).split(sep).join('/').replace(/index\.html$/, '');
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`http://127.0.0.1:${port}${rel}`);
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    await context.close();
    count++;
    for (const v of violations) {
      failures++;
      console.error(`${slug}${rel}: ${v.id} (${v.impact}) ${v.help}`);
      for (const n of v.nodes) console.error(`  ${n.target.join(' ')}`);
    }
  }
  server.close();
}
await browser.close();
console.log(`a11y: ${count} pages, ${failures} violations`);
process.exit(failures ? 1 : 0);
