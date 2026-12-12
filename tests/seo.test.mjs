import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { slugs, pagesOf } from './helpers.mjs';

for (const slug of slugs) {
  const site = parse(readFileSync(`sites/${slug}/site.yaml`, 'utf8'));
  const base = `https://${site.domain}`;
  const urlOf = (file) =>
    base + file.slice(`dist/${slug}`.length).replace(/index\.html$/, '').replace(/\\/g, '/');

  test(`${slug}: head has absolute self canonical, description, unique titles`, () => {
    const pages = pagesOf(slug);
    const titles = new Set();
    for (const { file, html } of pages) {
      const canon = html.match(/<link rel="canonical" href="([^"]+)"/);
      assert.ok(canon, `${file} canonical`);
      assert.equal(canon[1], urlOf(file), `${file} canonical is self`);
      assert.match(html, /<meta name="description" content="[^"]+"/, `${file} description`);
      assert.match(html, /<meta property="og:type" content="profile"/, `${file} og:type`);
      const title = html.match(/<title>([^<]+)<\/title>/)[1];
      assert.ok(!titles.has(title), `${file} duplicate title`);
      titles.add(title);
    }
  });

  test(`${slug}: og:image only with image`, () => {
    for (const { file, html } of pagesOf(slug)) {
      assert.equal(/property="og:image"/.test(html), Boolean(site.person.image), file);
    }
  });

  test(`${slug}: sitemap lists exactly the built pages`, () => {
    const xml = readFileSync(`dist/${slug}/sitemap.xml`, 'utf8');
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort();
    assert.deepEqual(locs, pagesOf(slug).map((p) => urlOf(p.file)).sort());
    assert.ok(xml.includes(`<lastmod>${site.updated}</lastmod>`));
    assert.ok(!/priority|changefreq/.test(xml));
  });
}
