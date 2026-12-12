# Architecture

Simplest thing that works: **one Astro app, built once per site** from a data folder `sites/<slug>/`, each site
deployed as its own static Cloudflare Worker with its own domain. No monorepo tooling, no per-site apps.
A site is data; the template is code. A fix in the template reaches every site.

Versions (checked 2026-12-12): Astro 7.5.1, needs Node >= 22.23.4 (npm registry). Playwright 1.66 and
@axe-core/playwright 4.14.1 per research notes. All other versions: unverified, use what `pnpm add` resolves;
the lockfile pins them. Astro 7 changed things (Vite 8, new compiler, new Markdown default, `compressHTML: 'jsx'`):
code from older Astro may not work. If docs.astro.build is unreachable, read the types in `node_modules/astro`.

## Folders

```
CLAUDE.md  README.md  package.json  pnpm-lock.yaml  astro.config.ts  tsconfig.json  .gitignore
docs/                 RESEARCH.md ARCHITECTURE.md BACKLOG.md ROUTINE.md
src/
  content.config.ts   collection "sections": glob('*.md', base ./sites/$SITE/content)
  lib/site.ts         Zod schema for site.yaml + loadSite(slug); used by config, pages, scripts, tests
  lib/i18n.ts         UI strings { de, en } (labels, legal page text)
  lib/jsonld.ts       builds the JSON-LD graph from the site object
  lib/robots.ts       builds robots.txt from the crawler policy below
  layouts/Base.astro
  components/         BaseHead Hero FactList Sections Profiles Footer (.astro)
  styles/global.css   system fonts, AA contrast, targets >= 24 px
  pages/              index.astro impressum.astro privacy.astro robots.txt.ts sitemap.xml.ts
sites/
  _template/          site.yaml (TODO for every human choice: subject, allowTraining, person, legal) content/ public/
  demo-de/            fictional person, lang de, deploy: false
  demo-en/            fictional person, lang en, deploy: false
scripts/sites.mjs     list [--deploy --json] | build [slug..] | check | new <slug> <domain> --lang | delete <slug>
tests/                *.test.mjs (node:test), fixtures/, a11y.mjs
.github/workflows/ci.yml   check, build, test, a11y; deploy job on main
```

Dependencies (only these): `astro`, `yaml`; dev: `@astrojs/check`, `typescript`, `playwright`,
`@axe-core/playwright`, `wrangler`, `@types/node` (types for `astro check`). Zod comes with Astro (`astro/zod`; confirm the import path in v7).
Tests use `node:test` and regexes on our own output, no HTML parser.

package.json scripts: `check` = `node scripts/sites.mjs check` (runs `astro check` with the first site),
`build:all` = `node scripts/sites.mjs build`, `build:site` = `astro build` (needs `SITE`),
`test` = `node --test "tests/**/*.test.mjs"`, `test:a11y` = `node tests/a11y.mjs`,
`new-site` = `node scripts/sites.mjs new`, `delete-site` = `node scripts/sites.mjs delete`.
`list`/`build` skip folders starting with `_`.

## Build model

`astro.config.ts` reads `SITE` (throws if missing or unknown), calls `loadSite(SITE)` and sets:
`site: https://<domain>`, `outDir: dist/<slug>`, `publicDir: sites/<slug>/public`,
`cacheDir: node_modules/.astro/<slug>` (separate cache per site, so no entries leak between people),
`trailingSlash: 'always'`, `build.format: 'directory'`, `build.inlineStylesheets: 'never'`.
Pages read the site via `loadSite(process.env.SITE)`. Sections come from the content collection.

Template model: components are the template, `site.yaml` + Markdown are the content. A site that truly needs a
different layout later gets a `template` field and `src/templates/<name>/`; not before.

## Content schema (`sites/<slug>/site.yaml`)

All objects strict (unknown keys fail). Any string containing `TODO` fails. Example (fictional):

```yaml
domain: alex-beispiel.example     # hostname only; baseUrl = https://<domain>
lang: de                          # de | en
deploy: false                     # true: CI deploys it from main (human sets)
updated: 2026-12-12               # last real content edit; used for dateModified and sitemap lastmod
subject: self                     # self | other (human sets; see Privacy)
# consent:                        # required if subject: other; the document stays OUTSIDE the repo
#   ref: C-2026-001               # opaque reference, no personal data
#   date: 2026-12-01
#   scope: [name, bio, photo, links]
allowTraining: false              # false: robots.txt disallows AI-training crawlers (the person decides)
person:
  name: Alex Beispiel
  givenName: Alex
  familyName: Beispiel
  alternateName: []               # spelling variants
  jobTitle: Stadtplaner
  worksFor: { name: Beispiel Planung, url: https://planung.example }   # optional
  location: Musterstadt           # optional, city only
  description: Alex Beispiel ist Stadtplaner in Musterstadt und plant Grünflächen für Wohnviertel.
  knowsAbout: [Stadtplanung, Grünflächen]
  image: { src: /photo.jpg, alt: Porträt von Alex Beispiel, width: 800, height: 800 }  # optional
  sameAs: [https://profile.example/alex-beispiel]   # only profiles that clearly are this person
  # wikidataId: Q000              # optional, only if the item already exists
facts:                            # optional visible fact list
  - { label: Studium, value: Raumplanung, Universität Musterstadt (2015) }
legal:                            # Impressum: the site operator (who publishes), not necessarily the subject
  name: Alex Beispiel
  address: [Musterstraße 1, 12345 Musterstadt]
  email: kontakt@alex-beispiel.example
```

Rules in the schema (Zod refinements):
- `subject: other` requires `consent` with `ref`, `date` and `scope` (values: `name`, `bio`, `photo`, `links`).
  `scope` must contain `name` and `bio`; an `image` requires `photo`; a non-empty `sameAs` requires `links`.
- `deploy: true` requires a domain not ending in `.example`. A photo is optional (data minimisation).
- `person.description` must contain `person.name`.
- No fields for special-category data (health, religion, politics, sexuality, ...). Do not add any.

Sections: `sites/<slug>/content/*.md`, front matter `{ title: string, order: number }`, rendered on the home page
as `<h2>` sections in `order`. Write sentences that name the person; link proof.

Demo sites: `demo-de` = "Alex Beispiel" (above), `demo-en` = "Sam Sample", bridge engineer in Sampletown,
domain `sam-sample.example`. Both fictional, two sections each, `deploy: false`, `allowTraining: false`.

## Pages and components

| Path | Title | Content |
|---|---|---|
| `/` | `<name> – <jobTitle>` | Hero (h1 name, first `<p>` = description, photo if set), FactList (`<dl>`: jobTitle, worksFor, location, knowsAbout, alternateName if set, then `facts`), Sections, Profiles (sameAs links), Footer |
| `/impressum/` | `Impressum – <name>` (en: `Legal notice – <name>`) | `legal` fields |
| `/privacy/` | `Datenschutz – <name>` (en: `Privacy – <name>`) | template text from i18n (below) |
| `/robots.txt`, `/sitemap.xml` | | generated |

BaseHead on every page: `<html lang>`, `<title>`, meta description (home: `person.description`; legal pages: i18n
text), absolute self canonical, og:title, og:type `profile`, og:url, og:locale, profile:first_name/last_name,
og:image + og:image:alt/width/height when an image exists, meta CSP
`default-src 'self'; base-uri 'none'; form-action 'none'`.
Footer on every page: links to Impressum and privacy page, "last updated" = `updated`.
No 404 page (the host returns a plain 404), no hreflang (one language per site), no llms.txt.

## Structured data (home page only)

One `<script type="application/ld+json">` with `@graph`, built in `lib/jsonld.ts` from the same site object:
- `WebSite`: `@id https://<domain>/#website`, `url`, `name` = person name, `inLanguage`.
- `ProfilePage`: `@id https://<domain>/#profile`, `url`, `dateModified` = `updated`, `mainEntity` = `{ @id: https://<domain>/#person }`, `isPartOf` = website.
- `Person`: `@id https://<domain>/#person`, `name`, `givenName`, `familyName`, `alternateName`, `description`,
  `jobTitle`, `worksFor` (Organization), `homeLocation` (Place, name), `knowsAbout`, `image`, `url`,
  `sameAs` (+ `https://www.wikidata.org/wiki/<wikidataId>` if set).
Only values that are visible on the page (givenName/familyName are parts of the visible name). No FAQPage, HowTo or other markup.

## Crawler policy (`robots.txt`)

```
User-agent: *
Allow: /

# only if allowTraining: false
User-agent: GPTBot
User-agent: ClaudeBot
User-agent: Google-Extended
User-agent: Applebot-Extended
User-agent: CCBot
User-agent: __usage_ai-training
Disallow: /

Sitemap: https://<domain>/sitemap.xml
```

Search and user bots are never disallowed: OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User,
PerplexityBot, Perplexity-User, Googlebot, Bingbot, Applebot. No noindex/nosnippet anywhere.
`__usage_ai-training` is Bing's training opt-out, honoured from 2027-02-01. Also check the Cloudflare zone
setting (README, human step 5).

## Add / delete a site

- `pnpm new-site <slug> <domain> --lang de|en`: slug `^[a-z0-9](?:[a-z0-9-]{0,40}[a-z0-9])?$`, domain = hostname,
  folder must not exist. Copies `sites/_template`, fills `domain` and `lang`, prints next steps. TODOs stay, so the
  build fails until a human fills them. `SITES_DIR` env overrides `sites/` for `new`/`delete` (tests only).
- `pnpm delete-site <slug>`: refuses `_template` and missing slugs, removes `sites/<slug>/`, prints the human
  checklist: `npx wrangler delete --name geo-<slug>`, Search Console / Bing removal, external profiles, consent
  record, git history if needed (README "Delete a site").

## CI (`.github/workflows/ci.yml`)

On pull_request and push to main, `permissions: contents: read`, Node 24, pnpm:
1. `pnpm install --frozen-lockfile`, `pnpm check`, `pnpm build:all` (Zod validates every site; `build` first deletes
   `dist/`, so a deleted site leaves no stale output).
2. `pnpm test` on `dist/<slug>` for every slug from `sites/` (not from `dist/`):
   - every page: `<html lang>` = site lang, exactly one h1, non-empty unique title, meta description, absolute self canonical;
   - home: first paragraph contains the name; JSON-LD parses, `@id`s match, name = h1, every sameAs is a visible link, dateModified = `updated`;
   - robots.txt follows the policy above; sitemap lists exactly the built pages with absolute URLs;
   - Impressum and privacy page exist and are linked from every page;
   - no `<script>` except JSON-LD; no third-party origins except in `<a href>`; meta CSP present;
   - no hidden-text CSS (`display:none`, `visibility:hidden`, `font-size:0`, `opacity:0`, large negative offsets) and no model-directed phrases (list in the test);
   - every internal link resolves to a file in `dist/<slug>/`; `dist/A` contains no person name of site B;
   - schema fixtures fail for: TODO, unknown key, `subject: other` without consent, scope without `name`/`bio`,
     image without `photo` scope, sameAs without `links` scope, `.example` domain with deploy, description without name.
3. `pnpm test:a11y`: tiny `node:http` static server per site, Playwright with the system Chrome (`channel: 'chrome'`;
   no `playwright install`, the cloud sandbox cannot download browsers), axe tags wcag2a/aa, wcag21aa, wcag22aa,
   every page, zero violations.
4. Deploy (only on push to main, after the checks). Job `setup` outputs `sites` = `node scripts/sites.mjs list --deploy --json`
   (`[{slug, domain}]`) and `has_secrets` (secret mapped to an env var, then tested; `secrets.*` is not allowed in a
   job-level `if`). Job `deploy`: `if: needs.setup.outputs.sites != '[]' && needs.setup.outputs.has_secrets == 'true'`,
   matrix from `fromJSON(needs.setup.outputs.sites)` (an empty matrix would error).

Not built (add when needed): Lighthouse CI (no client JS), external link checker, IndexNow, preview deploys.

## Deploy

Per site, in the deploy job:
```
SITE=<slug> pnpm build:site
pnpm exec wrangler deploy --name geo-<slug> --assets dist/<slug> --domain <domain> --compatibility-date <fixed date>
```
Assets-only Worker, no wrangler config file. Requires the domain as an active Cloudflare zone (DNS and certificate
then automatic) and the secrets `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`. Static asset requests are free and
unlimited on Workers; Free plan allows 100 Workers per account. Commercial use on the Free plan was not confirmed
from Cloudflare's own text (unverified). Deleting a site's folder or setting `deploy: false` does not remove the
live Worker (human step: `npx wrangler delete --name geo-<slug>`).

## Privacy and legal (owner in Germany/EU; not legal advice)

- No cookies, analytics, trackers, embeds, remote fonts or scripts, so no consent banner. Host logs exist
  (Cloudflare) and are named in the privacy page.
- Every site has an Impressum (from `legal`) and a privacy page. Privacy template text (de and en in `i18n.ts`):
  controller = `legal.name` + contact; what is processed (page content about the person; server logs by the host);
  legal basis (logs: legitimate interest; page about another person: their consent); recipient: the hosting
  provider (Cloudflare) as processor, and the basis for any transfer outside the EU; retention of logs per host;
  rights (access, correction, erasure, objection, withdrawal of consent, complaint to a supervisory authority);
  no cookies, no tracking. A human must review it before a real site goes live.
- **Consent gate for a page about another person** (`subject: other`): the build fails without a `consent` record
  (reference, date, scope). The signed consent stays outside the repo; the repo holds only the opaque `ref`.
  Collect only facts in scope and only verifiable ones; no special-category data; photos only with the person's
  consent and the photographer's licence. Tell the person what is published (Art. 14). On withdrawal or erasure
  request: delete the site within one month (README "Delete a site"), including git history if the repo is public
  or shared.
- The routine never sets `subject: other`, never writes `consent` (except test fixtures) and never writes about real people.
- Repo is public: no secrets in it, dummy data only until real sites are decided. Real site data would stay in
  git history unless history is rewritten.
