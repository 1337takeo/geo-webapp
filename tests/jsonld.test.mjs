import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { slugs } from './helpers.mjs';

for (const slug of slugs) {
  const site = parse(readFileSync(`sites/${slug}/site.yaml`, 'utf8'));
  const html = readFileSync(`dist/${slug}/index.html`, 'utf8');
  const base = `https://${site.domain}`;
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];

  test(`${slug}: JSON-LD parses and ids link up`, () => {
    assert.equal(blocks.length, 1);
    const g = JSON.parse(blocks[0][1])['@graph'];
    const by = (t) => g.find((n) => n['@type'] === t);
    const [web, profile, person] = [by('WebSite'), by('ProfilePage'), by('Person')];
    assert.equal(web['@id'], `${base}/#website`);
    assert.equal(profile.mainEntity['@id'], person['@id']);
    assert.equal(profile.isPartOf['@id'], web['@id']);
    assert.equal(person['@id'], `${base}/#person`);
    assert.equal(profile.dateModified, String(site.updated));
    const h1 = html.match(/<h1[^>]*>([^<]+)<\/h1>/)[1];
    assert.equal(person.name, h1);
    for (const u of person.sameAs ?? []) assert.ok(html.includes(`<a href="${u}"`), `sameAs visible: ${u}`);
  });

  test(`${slug}: JSON-LD has no FAQPage or HowTo`, () => {
    assert.doesNotMatch(blocks[0][1], /FAQPage|HowTo/);
  });
}
