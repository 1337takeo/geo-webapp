import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { parse } from 'yaml';
import { slugs, pagesOf } from './helpers.mjs';

for (const slug of slugs) {
  const site = parse(readFileSync(`sites/${slug}/site.yaml`, 'utf8'));

  test(`${slug}: legal pages exist, are linked from every page, impressum shows operator`, () => {
    const imp = `dist/${slug}/impressum/index.html`;
    assert.ok(existsSync(imp), 'impressum built');
    assert.ok(existsSync(`dist/${slug}/privacy/index.html`), 'privacy built');
    for (const { file, html } of pagesOf(slug)) {
      assert.match(html, /<a href="\/impressum\/">/, `${file} links impressum`);
      assert.match(html, /<a href="\/privacy\/">/, `${file} links privacy`);
    }
    const html = readFileSync(imp, 'utf8');
    assert.ok(html.includes(site.legal.name), 'legal.name');
    assert.ok(html.includes(site.legal.email), 'legal.email');
  });
}
