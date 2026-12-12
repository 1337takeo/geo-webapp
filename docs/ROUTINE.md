# Cloud routine

Claude Code cloud scheduled task ("routine"; research preview, behaviour may change). Docs:
https://code.claude.com/docs/en/routines , https://code.claude.com/docs/en/cloud-environments (checked 2026-12-12).

## Settings

| Setting | Value |
|---|---|
| Create at | claude.ai/code/routines or `/schedule` |
| Repository | this repo (GitHub connected). Needs a default branch: push the seed commit first (README step 1). |
| Trigger | Schedule, cron `CRON_TZ=Europe/Berlin 17 9-17/2 * * *` (09:17 to 17:17 every 2 h; minimum interval is 1 h; off-the-hour minute because on-the-hour starts can be late). If `CRON_TZ` is rejected: `17 8-16/2 * * *` (UTC; matches CET, one hour later in summer). |
| Environment | Default, network "Custom": package managers plus `api.resend.com`. Variables `RESEND_API_KEY` and `NOTIFY_EMAIL` (never committed). No setup script. |
| Connectors | Remove all. |
| Branch | Works on `claude/build` (the default `claude/` prefix allows it). |
| Permissions | Default auto mode. If a run waits for approval, approve only actions the prompt allows. |
| Stop | When every backlog item is `[x]`, runs end at once without changes. Then turn the routine off. |

Why one fixed branch: each run starts from a fresh clone of the default branch and has no memory. Unmerged
`claude/` branches are not on `main`, so the prompt checks out `claude/build` itself. All state is in the repo:
`docs/BACKLOG.md` on that branch. One open PR `claude/build -> main` collects the work; merge it with a merge commit
whenever you like.

"Succeeded" in the run list only means the session ended. Check progress in `docs/BACKLOG.md` on `claude/build`.

## Prompt (paste exactly)

```text
You are the unattended build routine for this repository. Do at most ONE backlog item per run.

0. Commit identity. Run:
   git config user.name "1337takeo" && git config user.email "1337takeo@users.noreply.github.com"
   Write commit messages like a developer: one short imperative sentence about the change. No item ids,
   no trailers, no co-author lines, no mention of AI or tools.
1. Branch. Run:
   git fetch origin
   If origin/claude/build exists:
     git checkout -B claude/build origin/claude/build && git merge --no-edit origin/main
     If the merge conflicts: git merge --abort, change nothing, end with "WAITING: merge conflict".
   Else:
     git checkout -b claude/build origin/main
2. Read CLAUDE.md, docs/ARCHITECTURE.md and docs/BACKLOG.md.
3. Find the first line in docs/BACKLOG.md that starts with "- [ ]".
   - None: change nothing, end with "BACKLOG DONE".
   - The line contains "BLOCKED": change nothing, end with "WAITING: <item id>".
4. Implement only that item, as specified in docs/ARCHITECTURE.md and CLAUDE.md.
   Prefix every shell command that uses node or pnpm with: export PATH=/opt/node24/bin:$PATH &&
   (node -v must be >= 22.23.4). Do not run "playwright install"; use the system Chrome.
5. Run the item's acceptance command ("ALL" is defined at the top of docs/BACKLOG.md). Fix and rerun; after 3 failed
   full runs of the acceptance command, take the BLOCKED path in step 6.
6. If it passes: change "- [ ]" to "- [x]" on that item, commit all changes,
   then git push origin claude/build.
   If it still fails after a serious attempt, or needs something you cannot do (a secret, an account, a permission,
   an unreachable host): discard your code changes (git checkout -- . && git clean -fd), append
   " BLOCKED: <one-line reason>" to the end of the "- [ ] <item id>" line itself, commit,
   git push origin claude/build.
   If any git push is rejected (e.g. workflow files not allowed, or another run pushed first): reset to the remote
   state (git reset --hard origin/claude/build, or origin/main if the branch does not exist yet), append
   " BLOCKED: push rejected" to the item line, commit, push once more. If that also fails, end with
   "WAITING: push rejected".
7. Make sure exactly one open pull request from claude/build to main exists. Use the built-in GitHub tools, or
   gh api with REST endpoints only (GraphQL and "gh pr" do not work here). Take owner/repo from
   git remote get-url origin. If none is open, create it: title "Build from docs/BACKLOG.md",
   body = list of checked items.
8. End with one line: "<item id>: DONE" or "<item id>: BLOCKED - <reason>".
   Whenever you end with BLOCKED, WAITING or BACKLOG DONE (also from steps 1 and 3): if an open PR exists and its latest comment is not that same line, post the
   line as a PR comment (REST), so the human sees it. Whenever you post that comment (or an important
   problem occurs and no PR exists), also send one mail, if RESEND_API_KEY and NOTIFY_EMAIL are set:
   curl -sS https://api.resend.com/emails -H "Authorization: Bearer $RESEND_API_KEY" -H "Content-Type: application/json" \
     -d "{\"from\":\"onboarding@resend.dev\",\"to\":[\"$NOTIFY_EMAIL\"],\"subject\":\"geo-webapp routine\",\"text\":\"<that line>\"}"
   Never print or commit either value. A failed mail does not fail the run.

Never:
- push to main or to any branch other than claude/build; force-push; delete branches or tags; merge pull requests;
- deploy, call Cloudflare, run "wrangler deploy" or "wrangler delete", or add or ask for secrets, or print them (RESEND_API_KEY is used only in step 8);
- write facts about real people; create or edit sites other than sites/_template, sites/demo-de, sites/demo-en
  (B13 only: the throwaway sites/e2e-check, deleted again and never committed);
  set "subject: other" or write "consent" outside test fixtures;
- add analytics, cookies, trackers, third-party scripts, fonts or embeds, hidden text, or text addressed to AI models;
- edit CLAUDE.md (except its "Stack and commands" lines in B13) or docs/ROUTINE.md, reword or reorder backlog
  items, or work on more than one item;
- add dependencies not listed in docs/ARCHITECTURE.md without a reason in the commit body;
- weaken or delete a test to make it pass.
```
