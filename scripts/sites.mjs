import { readdirSync, existsSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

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
  console.log(list().join('\n'));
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
} else {
  console.error('usage: sites.mjs list | build [slug..] | check');
  process.exit(1);
}
