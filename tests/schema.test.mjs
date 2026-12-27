import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { siteSchema } from '../src/lib/site.ts';

const base = () => parse(readFileSync('tests/fixtures/valid.yaml', 'utf8'));
const other = (scope) => (d) => {
  d.subject = 'other';
  d.consent = { ref: 'C-TEST-1', date: '2026-01-01', scope };
};
const cases = {
  TODO: (d) => (d.person.jobTitle = 'TODO'),
  'unknown key': (d) => (d.extra = 1),
  'other without consent': (d) => (d.subject = 'other'),
  'scope without name': other(['bio']),
  'scope without bio': other(['name']),
  'image without photo scope': (d) => {
    other(['name', 'bio', 'links'])(d);
    d.person.image = { src: '/p.jpg', alt: 'x', width: 8, height: 8 };
  },
  'sameAs without links scope': (d) => other(['name', 'bio'])(d),
  'example domain with deploy': (d) => (d.deploy = true),
  'description without name': (d) => (d.person.description = 'Plant Grünflächen.'),
};

test('valid fixture passes', () => {
  assert.equal(siteSchema.safeParse(base()).success, true);
});

test('subject other with full consent passes', () => {
  const d = base();
  other(['name', 'bio', 'links'])(d);
  assert.equal(siteSchema.safeParse(d).success, true);
});

for (const [name, mutate] of Object.entries(cases)) {
  test(`fails: ${name}`, () => {
    const d = base();
    mutate(d);
    assert.equal(siteSchema.safeParse(d).success, false);
  });
}
