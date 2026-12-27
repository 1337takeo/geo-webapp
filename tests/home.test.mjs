import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { parse } from 'yaml';
import { slugs } from './helpers.mjs';

for (const slug of slugs) {
  const site = parse(readFileSync(`sites/${slug}/site.yaml`, 'utf8'));
  const html = readFileSync(`dist/${slug}/index.html`, 'utf8');
  const name = site.person.name;

  test(`${slug}: home title format`, () => {
    assert.match(html, new RegExp(`<title>${name} – ${site.person.jobTitle}</title>`));
  });

  test(`${slug}: first paragraph contains the name`, () => {
    assert.ok(html.match(/<p[^>]*>([^<]*)<\/p>/)[1].includes(name));
  });

  test(`${slug}: sections render as h2 in order`, () => {
    const dir = `sites/${slug}/content`;
    const titles = readdirSync(dir)
      .map((f) => readFileSync(`${dir}/${f}`, 'utf8'))
      .map((s) => ({ title: s.match(/^title:\s*(.+)$/m)[1].trim(), order: Number(s.match(/^order:\s*(\d+)/m)[1]) }))
      .sort((a, b) => a.order - b.order)
      .map((s) => s.title);
    const h2 = [...html.matchAll(/<h2[^>]*>([^<]+)<\/h2>/g)].map((m) => m[1]);
    const got = h2.filter((h) => titles.includes(h));
    assert.deepEqual(got, titles);
  });
}
