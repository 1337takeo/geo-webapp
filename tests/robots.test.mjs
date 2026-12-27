import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { slugs } from './helpers.mjs';

const TRAINING = ['GPTBot', 'ClaudeBot', 'Google-Extended', 'Applebot-Extended', 'CCBot', '__usage_ai-training'];
const SEARCH_USER = [
  'OAI-SearchBot', 'ChatGPT-User', 'Claude-SearchBot', 'Claude-User',
  'PerplexityBot', 'Perplexity-User', 'Googlebot', 'Bingbot', 'Applebot',
];

function groups(text) {
  return text
    .split(/\n\s*\n/)
    .map((block) => {
      const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
      return {
        agents: lines.filter((l) => /^user-agent:/i.test(l)).map((l) => l.split(':')[1].trim()),
        disallow: lines.filter((l) => /^disallow:/i.test(l)).map((l) => l.slice(l.indexOf(':') + 1).trim()),
      };
    })
    .filter((g) => g.agents.length);
}

for (const slug of slugs) {
  const site = parse(readFileSync(`sites/${slug}/site.yaml`, 'utf8'));
  const text = readFileSync(`dist/${slug}/robots.txt`, 'utf8');
  const gs = groups(text);

  test(`${slug}: robots.txt keeps * open and search/user bots allowed`, () => {
    const star = gs.find((g) => g.agents.includes('*'));
    assert.ok(star, 'star group');
    assert.ok(!star.disallow.some((d) => d === '/'), 'star never disallows /');
    for (const g of gs.filter((g) => g.disallow.includes('/'))) {
      for (const bot of SEARCH_USER) assert.ok(!g.agents.includes(bot), `${bot} disallowed`);
    }
  });

  test(`${slug}: training group present exactly when allowTraining is false`, () => {
    const g = gs.find((g) => g.agents.includes('GPTBot'));
    if (site.allowTraining) {
      assert.equal(g, undefined);
      for (const bot of TRAINING) assert.ok(!text.includes(bot), bot);
    } else {
      assert.ok(g && g.disallow.includes('/'));
      for (const bot of TRAINING) assert.ok(g.agents.includes(bot), bot);
    }
  });

  test(`${slug}: absolute Sitemap line`, () => {
    assert.match(text, new RegExp(`^Sitemap: https://${site.domain.replace(/\./g, '\\.')}/sitemap\\.xml$`, 'm'));
  });
}
