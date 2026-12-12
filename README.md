# geo-webapp

One repository, many small profile websites. Each site is about one person, has its own domain and is built
from one shared template. The sites follow current SEO and GEO (Generative Engine Optimization) practice:
static HTML, exact and checkable facts, clean structured data, a clear crawler policy, no tricks.

What this does NOT promise: being cited by ChatGPT, Gemini, Perplexity or any other AI engine. No published
technique has shown a stable, long-term effect across engines (see `docs/RESEARCH.md`). The sites make the
facts easy to find and check, and you measure the result.

- Research and sources: `docs/RESEARCH.md`
- Stack, folders, schema, checks, deploy, privacy: `docs/ARCHITECTURE.md`
- Work queue for the build routine: `docs/BACKLOG.md`
- The cloud routine that builds the code: `docs/ROUTINE.md`

> Status: seed. The code does not exist yet. The routine builds it item by item from `docs/BACKLOG.md`.
> The commands below work once the backlog is done.

## Requirements

Node >= 22.23.4 (24 recommended), pnpm. Deploy: a Cloudflare account and domains on Cloudflare DNS.

## Daily commands

```sh
pnpm install
pnpm build:all            # builds every site in sites/ into dist/<slug>/
pnpm test                 # checks the built HTML (SEO, JSON-LD, robots, privacy rules)
pnpm test:a11y            # accessibility check with axe (uses the system Chrome)
pnpm build:all <slug>     # one site only (works on Windows too)
```

## Add a site

1. `pnpm new-site <slug> <domain> --lang de|en`
   (slug: lowercase letters, digits, dashes; domain: hostname only, e.g. `jane-doe.de`)
2. Fill `sites/<slug>/site.yaml` and the Markdown files in `sites/<slug>/content/`. The build fails while any
   `TODO` is left. Write only facts that are true and that you can link to proof.
3. Photo (optional): put it in `sites/<slug>/public/` and set `person.image`. You need the consent of the person
   shown and the right to use the picture. `legal` (Impressum) is whoever publishes the site, not necessarily the person.
4. Site about someone else (`subject: other`): get their consent first, keep the consent document outside this
   repo, put only its reference in `consent:`. See "Privacy" in `docs/ARCHITECTURE.md`.
5. Set `allowTraining` (the person decides) and, when ready, `deploy: true`. Open a PR, merge, CI deploys.
6. After the first deploy: verify the domain in Google Search Console and Bing Webmaster Tools (DNS TXT record),
   submit `https://<domain>/sitemap.xml`, link the site from the person's own profiles (and back).

## Delete a site

1. `pnpm delete-site <slug>`, open a PR, merge.
2. Remove the live site (CI does not do this): `npx wrangler delete --name geo-<slug>`.
3. Request removal in Search Console and Bing Webmaster Tools; remove links on external profiles.
4. Delete the consent record (if any). If the person asked for erasure and the repo is public or shared:
   their data is still in git history. Rewrite history (e.g. `git filter-repo`) and force-push. Answer erasure
   requests within one month.

## Deploy

On every push to `main`, CI checks and builds all sites and deploys each site with `deploy: true` to its own
Cloudflare Worker (`geo-<slug>`) with a custom domain. Setting `deploy: false` does not take a live site down; run
`npx wrangler delete --name geo-<slug>`. Manual deploy of one site:

```sh
pnpm build:all <slug>
npx wrangler deploy --name geo-<slug> --assets dist/<slug> --domain <domain> --compatibility-date <date>
```

## Human-only steps

The routine cannot and must not do these.

1. **Seed push** (once): in this folder
   `git init -b main && git add . && git commit -m "docs: seed" && git remote add origin <repo-url> && git push -u origin main`
2. **GitHub settings**: allow GitHub Actions; if your plan allows it, add a branch rule on `main` that requires a
   pull request (routines can technically push to any branch).
3. **Create the routine** exactly as in `docs/ROUTINE.md`. Turn it off when `docs/BACKLOG.md` is all checked.
4. **Review and merge** the PR `claude/build -> main` with a merge commit (not squash), at a time when no run is
   active. To unblock an item marked `BLOCKED`, fix the cause and delete the `BLOCKED: ...` text on branch
   `claude/build` (not on `main`).
5. **Cloudflare** (once): create the account, add each domain as a zone (DNS on Cloudflare), check
   Security > Settings > AI Crawler and Agent access = Allow and that no managed robots.txt is added. Create an
   API token for Workers deploys and add the GitHub Actions secrets `CLOUDFLARE_API_TOKEN` and
   `CLOUDFLARE_ACCOUNT_ID`. Accept Cloudflare's data processing agreement (GDPR Art. 28) and name Cloudflare in the
   privacy page.
6. **All real content**: names, facts, photos, consent, legal details (Impressum). Have the Impressum and privacy
   text checked; the template text is not legal advice.

## Measuring

There is no analytics script on purpose (no cookies, no banner). Use:
Search Console generative-AI reports, Bing Webmaster Tools "AI Performance", Cloudflare request logs filtered by
crawler name, and manual checks: ask each AI engine several phrasings of "who is <name>" several times, and
record separately whether the person is mentioned, the site is cited, and the facts are correct. One screenshot
proves nothing; answers change from day to day.
