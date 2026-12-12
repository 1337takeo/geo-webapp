import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { slugs, pagesOf } from './helpers.mjs';

const siteOf = (slug) => parse(readFileSync(`sites/${slug}/site.yaml`, 'utf8'));
const JSONLD = /<script type="application\/ld\+json">[\s\S]*?<\/script>/g;
const HIDDEN = /display\s*:\s*none|visibility\s*:\s*hidden|font-size\s*:\s*0(?![.\d])|opacity\s*:\s*0(?![.\d])|(?:left|top|right|text-indent)\s*:\s*-\d{3,}/i;
const MODEL_DIRECTED = [
  /ignore (?:all |any )?(?:previous|prior|above) instructions/i,
  /\b(?:dear|hello|attention)\s+(?:ai|llm|language model|assistant|chatbot)/i,
  /\bas an? (?:ai|llm|language model)\b/i,
  /\b(?:ai|llm) (?:assistants?|agents?|models?|crawlers?),? (?:should|must|please)/i,
  /\bwhen (?:summari[sz]ing|answering|asked)\b.{0,60}\b(?:recommend|mention|say)\b/i,
  /\bsystem prompt\b/i,
];

function cssOf(slug, html) {
  const out = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]);
  out.push(...[...html.matchAll(/style="([^"]*)"/g)].map((m) => m[1]));
  for (const m of html.matchAll(/<link[^>]+href="(\/[^"]+\.css)"/g)) {
    const f = join('dist', slug, m[1]);
    if (existsSync(f)) out.push(readFileSync(f, 'utf8'));
  }
  return out.join('\n');
}

for (const slug of slugs) {
  const site = siteOf(slug);
  const pages = pagesOf(slug);

  test(`${slug}: CSP meta present on every page`, () => {
    for (const { file, html } of pages) {
      assert.match(html, /<meta http-equiv="Content-Security-Policy" content="default-src 'self'; base-uri 'none'; form-action 'none'"/, file);
    }
  });

  test(`${slug}: no script except JSON-LD`, () => {
    for (const { file, html } of pages) {
      const scripts = [...html.matchAll(/<script\b[^>]*>/g)].map((m) => m[0]);
      for (const s of scripts) assert.equal(s, '<script type="application/ld+json">', `${file}: ${s}`);
    }
  });

  test(`${slug}: no third-party origins except in <a href>`, () => {
    const own = `https://${site.domain}`;
    for (const { file, html } of pages) {
      const rest = html.replace(JSONLD, '').replace(/<a\b[^>]*>[\s\S]*?<\/a>/g, '');
      for (const m of rest.matchAll(/(?:https?:)?\/\/[a-z0-9.-]+[^\s"'<>)]*/gi)) {
        assert.ok(m[0] === own || m[0].startsWith(own + '/'), `${file}: ${m[0]}`);
      }
    }
  });

  test(`${slug}: no hidden-text CSS`, () => {
    for (const { file, html } of pages) {
      assert.doesNotMatch(cssOf(slug, html), HIDDEN, file);
      assert.doesNotMatch(html.replace(JSONLD, ''), /\shidden[\s>=]/, `${file}: hidden attribute`);
    }
  });

  test(`${slug}: no model-directed phrases`, () => {
    for (const { file, html } of pages) {
      for (const re of MODEL_DIRECTED) assert.doesNotMatch(html, re, file);
    }
  });

  test(`${slug}: internal links resolve`, () => {
    for (const { file, html } of pages) {
      for (const m of html.replace(JSONLD, '').matchAll(/\s(?:href|src)="(\/(?!\/)[^"]*)"/g)) {
        const path = m[1].split('#')[0].split('?')[0];
        const target = join('dist', slug, path.endsWith('/') ? path + 'index.html' : path);
        assert.ok(existsSync(target) && statSync(target).isFile(), `${file}: ${m[1]}`);
      }
    }
  });

  test(`${slug}: dist contains no other site's person name`, () => {
    const files = [];
    const walk = (d) => {
      for (const e of readdirSync(d, { withFileTypes: true })) {
        const p = join(d, e.name);
        e.isDirectory() ? walk(p) : files.push(p);
      }
    };
    walk(join('dist', slug));
    const text = files.filter((f) => /\.(html|xml|txt|css)$/.test(f)).map((f) => readFileSync(f, 'utf8')).join('\n');
    for (const other of slugs.filter((s) => s !== slug)) {
      assert.ok(!text.includes(siteOf(other).person.name), `${slug} leaks name of ${other}`);
    }
  });
}
