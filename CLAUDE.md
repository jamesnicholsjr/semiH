# SemiHealthy — instructions for Claude

SemiHealthyLife.com helps people order a little healthier at restaurants they already love.
Static site (HTML/CSS/vanilla JS), no runtime dependencies, hosted on James's existing Bluehost account.
The approved design is **Concept D** (`site/`). Do not redesign it without James's approval.

## Non-negotiable rules
1. **Production is off-limits.** `https://semihealthylife.com` is served from `~/public_html` on Bluehost. That folder also
   contains other live sites (Nichols production lives at `public_html/website_3c10acf1`). Never write, deploy, sync,
   delete or "clean up" anything in `public_html`. No script in this repo may target it.
2. **No production release without James's explicit approval in chat for that specific release.** There is no production
   deploy path yet; adding one is a separate, reviewed change that James must approve first.
3. **Staging only:** the one deploy target is `~/preview.semihealthylife.com` → `https://preview.semihealthylife.com`.
   Deploys happen only when James clicks *Deploy HEAD Commit* in cPanel.
4. **No secrets in Git.** No passwords, tokens, private keys, `.env`, `config.php`, database dumps or backups.
   Run `bash deploy/check-secrets.sh` before every commit. Credentials live on the server (outside web roots) or in GitHub Secrets.
5. **No new monthly costs.** Only existing Bluehost hosting, the domain, GitHub's free tier and free/open-source tools.
   No paid APIs, CDNs, CMSs, databases, image services or hosting upgrades without James's explicit approval.
6. **`master` is a frozen legacy snapshot** (2024 Canvas template, tag `legacy-2024-template`). Never commit to it, rewrite it or delete it.
7. **Nutrition integrity:** never fabricate nutrition values. Numbers stay `null` until verified against the restaurant's
   official guide (record `sourceUrl`, `verifiedOn`, `verificationStatus`). No allergy/medical safety claims.
8. Don't touch `~/.ssh/config`, existing SSH keys, `~/repositories/nichols-app`, `~/plan.nichols.com` or `~/nichols-config`.

## Branches
| Branch | Contents | Who writes it |
|---|---|---|
| `develop` | Source of truth: `site/`, `deploy/`, docs, CI | Claude (via commits/PRs) |
| `preview` | **Generated** build: `site/` (prebuilt), `deploy/cpanel-deploy.sh`, `.cpanel.yml` | Only `deploy/build-preview-branch.sh --push` |
| `master` | Frozen 2024 template snapshot | Nobody |
| `smoke-preview` | Optional trigger for the smoke-test workflow | Anyone (empty pushes) |

## Layout
- `site/build.mjs` — generator. `node site/build.mjs` (production mode) or `SH_ENV=preview node site/build.mjs` → `dist/`
- `site/content/*.json` — structured restaurant/order content (brief §14 fields)
- `site/art/illustrations-v2.mjs` — SVG illustration system (modular components + order compositions)
- `site/src/styles.css`, `site/src/app.js` — design system and progressive enhancement (selection, copy, save, localStorage usuals)
- `site/fonts/` — self-hosted OFL fonts (Instrument Serif/Sans) with licences
- `site/tests/render.mjs` — Playwright interaction suite + review screenshots (1440 and 390)
- `deploy/` — `cpanel-deploy.sh` (server-side, guarded), `build-preview-branch.sh`, `smoke-test.sh`, `check-secrets.sh`, `targets.conf`, `tests/`
- `design/` — archived concepts A–C and the v1 illustration library, kept for comparison only (not built or deployed)
- `DEPLOY_BLUEHOST.md` — server setup, deploy, rollback (the human runbook)

## Commands
```bash
node site/build.mjs                           # production-mode build -> dist/
SH_ENV=preview node site/build.mjs            # preview build (noindex header, build badge)
python3 -m http.server 8765 --directory dist  # local preview
bash deploy/check-secrets.sh                  # must pass before committing
bash deploy/tests/simulate-cpanel-deploy.sh   # deploy rehearsal on a simulated Bluehost account
bash deploy/tests/apache-routing-test.sh      # real Apache + HTTPS routing test (needs apache2)
node site/tests/render.mjs                    # browser suite (needs the dist server running, Playwright)
bash deploy/build-preview-branch.sh --push    # publish develop -> preview branch (does NOT deploy)
bash deploy/smoke-test.sh                     # read-only checks of the live preview + production guard
```

## Release workflow (staging)
1. Commit to `develop`; CI (`.github/workflows/ci.yml`) must be green: secrets scan, builds, deploy rehearsal, Apache test, browser suite.
2. `bash deploy/build-preview-branch.sh --push` — regenerates the `preview` branch from the current `develop` commit.
3. Tell James the preview commit. **James** clicks cPanel → Git™ Version Control → `semihealthy-preview` → *Update from Remote* → *Deploy HEAD Commit*.
4. Run the smoke test (Actions → *Preview smoke test*, or `bash deploy/smoke-test.sh`). It verifies HTTPS, routes, noindex,
   the deployed commit, and that production is still the existing site.

## Rollback (staging)
- Fast: `bash ~/repositories/semihealthy-preview/deploy/cpanel-deploy.sh --target ~/preview.semihealthylife.com --rollback`
  restores the site exactly as it was before the last deploy (backups in `~/.semihealthy-deploy/backups`, newest 10 kept).
- Clean: revert the commit on `develop`, rebuild `preview`, redeploy.

## Production (not set up)
Production is the existing wellness-coaching site in `public_html` and stays untouched until James approves a migration plan.
Any production plan must: back up `public_html` first; never remove `public_html/website_3c10acf1` or other sites' folders;
be a separate reviewed change; and have James's explicit approval for each release.

## Working conventions
- Mobile-first; a drive-thru user must find and copy an order within seconds. Keep the two-interaction path.
- Keep the build deterministic (no timestamps in output) and dependency-free at runtime.
- Before saying something works on the server, verify it (smoke test / James's terminal output). Local tests don't prove server state.
- Keep `CLAUDE.md` and `DEPLOY_BLUEHOST.md` accurate when infrastructure changes.
