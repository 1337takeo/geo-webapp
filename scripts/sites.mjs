import { readdirSync, existsSync, rmSync, cpSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { parse } from 'yaml';

const sitesDir = () => process.env.SITES_DIR || 'sites';
const list = () =>
  readdirSync(sitesDir(), { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('_'))
    .map((d) => d.name)
    .sort();

function run(cmd, args, env = {}) {
  const r = spawnSync(cmd, args, { stdio: 'inherit', env: { ...process.env, ...env } });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

const [cmd, ...args] = process.argv.slice(2);

if (cmd === 'list') {
  if (args.includes('--deploy')) {
    const sites = list()
      .map((slug) => ({ slug, ...parse(readFileSync(`${sitesDir()}/${slug}/site.yaml`, 'utf8')) }))
      .filter((s) => s.deploy === true)
      .map((s) => ({ slug: s.slug, domain: s.domain }));
    console.log(args.includes('--json') ? JSON.stringify(sites) : sites.map((s) => s.slug).join('\n'));
  } else console.log(list().join('\n'));
} else if (cmd === 'build') {
  rmSync('dist', { recursive: true, force: true });
  const slugs = args.length ? args : list();
  for (const slug of slugs) {
    if (!existsSync(`${sitesDir()}/${slug}/site.yaml`)) {
      console.error(`unknown site: ${slug}`);
      process.exit(1);
    }
    run('pnpm', ['exec', 'astro', 'build'], { SITE: slug });
  }
} else if (cmd === 'check') {
  const [first] = list();
  if (!first) {
    console.error('no sites');
    process.exit(1);
  }
  run('pnpm', ['exec', 'astro', 'check'], { SITE: first });
} else if (cmd === 'new') {
  const [slug, domain, ...rest] = args;
  const li = rest.indexOf('--lang');
  const lang = li >= 0 ? rest[li + 1] : undefined;
  const fail = (msg) => {
    console.error(msg);
    process.exit(1);
  };
  if (!slug || !domain || !lang) fail('usage: sites.mjs new <slug> <domain> --lang de|en');
  if (!/^[a-z0-9](?:[a-z0-9-]{0,40}[a-z0-9])?$/.test(slug)) fail(`invalid slug: ${slug}`);
  if (!/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/.test(domain)) fail(`invalid domain: ${domain}`);
  if (lang !== 'de' && lang !== 'en') fail(`invalid lang: ${lang}`);
  const dir = `${sitesDir()}/${slug}`;
  if (existsSync(dir)) fail(`site exists: ${slug}`);
  if (!existsSync(`${sitesDir()}/_template`)) fail('missing _template');
  cpSync(`${sitesDir()}/_template`, dir, { recursive: true });
  const file = `${dir}/site.yaml`;
  const yaml = readFileSync(file, 'utf8')
    .replace(/^domain:.*$/m, `domain: ${domain}`)
    .replace(/^lang:.*$/m, `lang: ${lang}`);
  writeFileSync(file, yaml);
  console.log(`created ${dir}
Next steps:
  1. Replace every TODO in ${file} and the Markdown files in ${dir}/content/ (the build fails until you do).
  2. Add a photo to ${dir}/public/ only if you have the rights and the person's consent.
  3. SITE=${slug} pnpm build:site, then pnpm build:all && pnpm test
  4. Set deploy: true only after the human checklist in the README.`);
} else if (cmd === 'delete') {
  const [slug] = args;
  if (!slug || slug.startsWith('_') || slug.includes('/') || slug.includes('..')) {
    console.error(`refusing to delete: ${slug ?? '(no slug)'}`);
    process.exit(1);
  }
  const dir = `${sitesDir()}/${slug}`;
  if (!existsSync(dir)) {
    console.error(`unknown site: ${slug}`);
    process.exit(1);
  }
  rmSync(dir, { recursive: true, force: true });
  console.log(`removed ${dir}
Human checklist:
  - npx wrangler delete --name geo-${slug}
  - remove the site from Search Console / Bing Webmaster Tools
  - remove or update external profiles that link to it
  - archive or delete the consent record (kept outside the repo)
  - rewrite git history if the site must disappear from it`);
} else {
  console.error('usage: sites.mjs list [--deploy --json] | build [slug..] | check | new <slug> <domain> --lang de|en | delete <slug>');
  process.exit(1);
}
