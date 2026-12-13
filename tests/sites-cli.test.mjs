import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, cpSync, existsSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const tmp = mkdtempSync(join(tmpdir(), 'sites-'));
cpSync('sites/_template', join(tmp, '_template'), { recursive: true });
const cli = (...args) =>
  spawnSync('node', ['scripts/sites.mjs', ...args], { env: { ...process.env, SITES_DIR: tmp }, encoding: 'utf8' });

test('new creates a site from the template', () => {
  const r = cli('new', 'my-site', 'my-site.example', '--lang', 'de');
  assert.equal(r.status, 0, r.stderr);
  const yaml = readFileSync(join(tmp, 'my-site', 'site.yaml'), 'utf8');
  assert.match(yaml, /^domain: my-site\.example$/m);
  assert.match(yaml, /^lang: de$/m);
  assert.match(yaml, /TODO/);
});

test('new rejects bad slug, bad domain, bad lang and existing slug', () => {
  assert.notEqual(cli('new', 'Bad_Slug', 'a.example', '--lang', 'en').status, 0);
  assert.notEqual(cli('new', 'ok', 'not a domain', '--lang', 'en').status, 0);
  assert.notEqual(cli('new', 'ok', 'a.example', '--lang', 'fr').status, 0);
  assert.notEqual(cli('new', 'my-site', 'a.example', '--lang', 'en').status, 0);
  assert.equal(existsSync(join(tmp, 'ok')), false);
});

test('list --deploy --json returns only sites with deploy: true', () => {
  const r = cli('list', '--deploy', '--json');
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(JSON.parse(r.stdout), []);
  const yaml = join(tmp, 'my-site', 'site.yaml');
  const src = readFileSync(yaml, 'utf8');
  writeFileSync(yaml, src.replace(/^deploy: .*$/m, 'deploy: true'));
  const on = JSON.parse(cli('list', '--deploy', '--json').stdout);
  assert.deepEqual(on, [{ slug: 'my-site', domain: 'my-site.example' }]);
});

test('delete refuses _template and missing slugs, removes a site', () => {
  assert.notEqual(cli('delete', '_template').status, 0);
  assert.equal(existsSync(join(tmp, '_template')), true);
  assert.notEqual(cli('delete', 'missing').status, 0);
  const r = cli('delete', 'my-site');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /wrangler delete --name geo-my-site/);
  assert.equal(existsSync(join(tmp, 'my-site')), false);
  rmSync(tmp, { recursive: true, force: true });
});
