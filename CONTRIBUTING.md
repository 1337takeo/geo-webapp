# Contributing

Read `docs/ARCHITECTURE.md` before changing code. Work items live in `docs/BACKLOG.md`.

## Stack and commands
Astro 7 static output, TypeScript strict, pnpm, Node >= 22.23.4 (in the cloud: `export PATH=/opt/node24/bin:$PATH`).
`pnpm install` · `pnpm check` · `pnpm build:all` · `pnpm test` (after build) · `pnpm test:a11y` · `pnpm new-site <slug> <domain> --lang de|en` · `pnpm delete-site <slug>` · `SITE=<slug> pnpm build:site`

## Rules
- One shared template. Sites differ only by data in `sites/<slug>/`. Never branch on a slug in code.
- One data source (`site.yaml` + `content/*.md`) feeds both the visible HTML and the JSON-LD. Markup only what is visible.
- Every page is complete static HTML. No client-side JavaScript (JSON-LD data blocks are fine).
- Nothing from third-party origins: no analytics, cookies, trackers, embeds, CDN scripts, remote fonts. System fonts.
- No hidden text, no text addressed to AI models, no keyword lists, no generated query-variant or doorway pages.
- No facts about real people, ever. Example sites are fictional and use `.example` domains. Real content is written by a human.
- Only edit `sites/_template`, `sites/demo-de`, `sites/demo-en` (backlog item B13 may create and delete a throwaway `sites/e2e-check`). Demo sites use `subject: self`; never set `subject: other` or write `consent` outside test fixtures.
- No secrets, tokens, real e-mail addresses or other personal data in code, tests or docs (fictional `.example` values are fine).
- Dependencies: only those listed in `docs/ARCHITECTURE.md`. A new one needs a reason in the commit body.
- New logic gets one assertion in `tests/`. Fix the cause, never weaken a test to pass.
- If the code must differ from `docs/ARCHITECTURE.md`, update the affected lines there in the same commit.
- Small diffs, no code "for later". Do not hand-edit `dist/` or the lockfile.

## Branches
- Branches: one per work item, `feature/<what-it-does>` (or `fix/`, `chore/`, `ci/`, `docs/`, `test/`), kebab-case.
