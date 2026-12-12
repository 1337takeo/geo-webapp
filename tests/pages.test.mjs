import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { slugs, pagesOf } from './helpers.mjs';

for (const slug of slugs) {
  const lang = parse(readFileSync(`sites/${slug}/site.yaml`, 'utf8')).lang;
  test(`${slug}: pages have lang, one h1, title`, () => {
    const pages = pagesOf(slug);
    assert.ok(pages.length > 0, 'no built pages');
    for (const { file, html } of pages) {
      assert.match(html, new RegExp(`<html[^>]*\\blang="${lang}"`), `${file} lang`);
      assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${file} h1`);
      assert.match(html, /<title>[^<]+<\/title>/, `${file} title`);
    }
  });
}
