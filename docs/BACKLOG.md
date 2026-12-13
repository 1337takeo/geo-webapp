# Backlog

Each build run takes the **first unchecked** item, does only that item, runs its acceptance command and ticks it.
If an item says `BLOCKED`, the run stops and waits for a human. Spec: `docs/ARCHITECTURE.md`.
Only tick `[x]` or append ` BLOCKED: <reason>` to the end of the `- [ ] Bn` line itself (first line of the item);
do not reword items.

`ALL` = `pnpm install --frozen-lockfile && pnpm check && pnpm build:all && pnpm test`
(run in bash with Node >= 22.23.4; in the cloud prefix `export PATH=/opt/node24/bin:$PATH &&`)

- [x] B1 Scaffold. package.json (type module, engines, scripts from ARCHITECTURE, `"packageManager": "pnpm@<pnpm -v>"`;
  if install warns about ignored build scripts, list those packages in `pnpm.onlyBuiltDependencies`), `astro`, `yaml`,
  `@astrojs/check`, `typescript`, tsconfig strict, .gitignore (node_modules, dist, .astro), `astro.config.ts`
  (build model), `src/lib/site.ts` (schema without refinements + `loadSite`), `scripts/sites.mjs` (`list`, `build`, `check`),
  `sites/_template`, `sites/demo-de`, `sites/demo-en` (fictional, as specified, with two Markdown sections each),
  minimal `src/pages/index.astro` (h1 = name).
  Accept: `pnpm install && pnpm check && pnpm build:all && test -f dist/demo-de/index.html && test -f dist/demo-en/index.html`
- [x] B2 Schema refinements and test harness. Add the refinements from ARCHITECTURE to `src/lib/site.ts`.
  `tests/helpers.mjs` (slugs from `sites/`, pages from `dist/<slug>`), `tests/schema.test.mjs` with fixtures
  (valid passes; every failing case listed in ARCHITECTURE CI step 2 fails),
  `tests/pages.test.mjs` (html lang, one h1, non-empty title).
  Accept: `ALL`
- [x] B3 Template and home page. `layouts/Base.astro`, components Hero, FactList (fields per ARCHITECTURE), Sections (content collection),
  Profiles, Footer (last updated; legal links may 404 until B7), `lib/i18n.ts`, `styles/global.css`. No client JS.
  Tests: home title format, first paragraph contains the name, sections render as h2 in `order`.
  Accept: `ALL`
- [x] B4 SEO head and sitemap. BaseHead (title, description, canonical, Open Graph + profile tags, og:image only
  with image), `pages/sitemap.xml.ts` (lastmod = `updated`, no priority/changefreq).
  Tests: canonical absolute and self, titles unique per site, description present, sitemap = built pages.
  Accept: `ALL`
- [x] B5 JSON-LD. `lib/jsonld.ts` + script tag on home (graph as in ARCHITECTURE).
  Tests: parses; `@id`s link up; name = h1; every sameAs is a visible link; dateModified = `updated`; no FAQPage/HowTo.
  Accept: `ALL`
- [x] B6 robots.txt. `lib/robots.ts` + `pages/robots.txt.ts` (crawler policy).
  Tests: `*` group never disallows `/`; search/user bots never in a Disallow group; training group present
  exactly when `allowTraining: false`; absolute `Sitemap:` line.
  Accept: `ALL`
- [x] B7 Legal pages. `pages/impressum.astro`, `pages/privacy.astro` (privacy template text de/en in i18n,
  outline in ARCHITECTURE), Footer links on every page.
  Tests: both pages exist per site, linked from every page, Impressum shows `legal.name` and `legal.email`.
  Accept: `ALL`
- [x] B8 Guardrail tests. Meta CSP in BaseHead. Tests: no `<script>` except JSON-LD; no third-party origins except
  `<a href>`; CSP present; no hidden-text CSS; no model-directed phrases; internal links resolve; no cross-site
  name leak between `dist/` folders.
  Accept: `ALL`
- [x] B9 new-site / delete-site. `new` and `delete` in `scripts/sites.mjs` (validation, `SITES_DIR` override,
  printed next steps / human checklist). `tests/sites-cli.test.mjs` on a temp dir (creates, rejects bad slug,
  bad domain, existing slug; delete refuses `_template` and missing; delete removes).
  Accept: `ALL && test -z "$(git ls-files --others sites/)"`
- [x] B10 CI workflow. `.github/workflows/ci.yml` (steps 1-2 of ARCHITECTURE CI; `permissions: contents: read`;
  pnpm/action-setup + actions/setup-node 24 with pnpm cache). If the push of the workflow file is rejected,
  mark BLOCKED (human must allow it).
  Accept: `ALL && node -e "require('yaml').parse(require('fs').readFileSync('.github/workflows/ci.yml','utf8'))"`
- [x] B11 Accessibility check. `playwright`, `@axe-core/playwright`; `tests/a11y.mjs` (stdlib static server,
  system Chrome via `channel: 'chrome'`, fall back to `CHROME_PATH`), every page of every site; add as CI step.
  Fix any violation in the template.
  Accept: `ALL && pnpm test:a11y`
- [x] B12 Deploy job. `list --deploy --json` in `scripts/sites.mjs` (+ test), `wrangler` dev dependency, job `deploy`
  in ci.yml (ARCHITECTURE CI step 4 and Deploy: `setup` + `deploy` jobs; `concurrency: deploy`).
  Never run a real deploy from an automated run.
  Accept: `ALL && test "$(node scripts/sites.mjs list --deploy --json)" = "[]" && pnpm exec wrangler --version && node -e "require('yaml').parse(require('fs').readFileSync('.github/workflows/ci.yml','utf8'))"`
- [ ] B13 Walk-through and docs sync. Exception to the site rule, for this item only: run the README "Add a site"
  flow for a throwaway site (`pnpm new-site e2e-check e2e-check.example --lang en`, fill TODOs with fictional values,
  `build:all`, `test`), then `pnpm delete-site e2e-check`; never commit it. Make README, ARCHITECTURE and the
  "Stack and commands" lines of CONTRIBUTING.md match the real commands and files.
  Accept: `ALL && pnpm test:a11y && test ! -e sites/e2e-check`
