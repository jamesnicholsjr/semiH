# SemiHealthy on Bluehost — preview environment runbook

**Staging only.** `https://preview.semihealthylife.com` ← folder `~/preview.semihealthylife.com`.
**Production is never a target.** `https://semihealthylife.com` is the existing wellness-coaching site in `~/public_html`
(which also holds the Nichols production folder `website_3c10acf1`). The deploy script refuses `public_html` and everything inside it.

Same model as Nichols: Bluehost keeps its own checkout of the generated `preview` branch; clicking **Deploy HEAD Commit**
runs `.cpanel.yml`, which copies only the prebuilt `site/` folder into the preview folder. Nothing deploys until you click.

**Cost: $0 extra.** cPanel Git™, Terminal, AutoSSL (free certificate), a subdomain, a free GitHub deploy key and GitHub Actions free tier.

---

## Layout on the hosting account (`~` = /home4/semihea1, to be confirmed in step A)

| Path | What it is | Written by deploys? |
|---|---|---|
| `~/preview.semihealthylife.com` | Preview document root (new) | **Yes — the only folder written** |
| `~/repositories/semihealthy-preview` | Bluehost's checkout of the `preview` branch | Read only |
| `~/.semihealthy-deploy/` | Deploy log, file list, rollback backups, GitHub host key | Yes (SemiHealthy's own records) |
| `~/.ssh/semihealthy_deploy` | New read-only GitHub deploy key | No |
| `~/backups/semihealthy-production/` | Your production backup from step B | No |
| `~/public_html` (semihealthylife.com, Nichols production, other sites) | **Production** | **Never** |
| `~/plan.nichols.com`, `~/repositories/nichols-app`, `~/nichols-config`, `~/.ssh/config`, other keys | Nichols / existing config | **Never** |

## What the deploy script guarantees (`deploy/cpanel-deploy.sh`)
Before writing anything it checks that the target resolves **exactly** to `<home>/preview.semihealthylife.com`; that it isn't
a symlink, doesn't contain symlinks, isn't inside `public_html` (or `www`); that the checkout is the `preview` branch, is clean and holds a
**preview** build. On the first deploy, the folder may contain only what Bluehost creates for a new subdomain (`cgi-bin`,
`.well-known`, a placeholder `index.html`/`index.php`, `.htaccess`), and any other file stops the deploy.

While deploying it: backs up the current folder to `~/.semihealthy-deploy/backups/` (newest 10 kept); copies only `site/`;
never touches `.well-known/` (SSL renewals) or `cgi-bin/`; keeps cPanel's PHP handler block in `.htaccess`; removes only files a previous
SemiHealthy release created; records everything in `~/.semihealthy-deploy/deploy.log`. `--check` writes nothing.

**Verified here:** 51-check rehearsal on a simulated copy of this account (`deploy/tests/simulate-cpanel-deploy.sh`) with production, Nichols
folders and `~/.ssh` byte-identical after every refusal, deploy and rollback; and a 19-check real Apache 2.4 + HTTPS test of the generated
`.htaccess` (`deploy/tests/apache-routing-test.sh`). **Not yet verified:** your real paths, subdomain, certificate, which steps A–G cover.

---

## A. Look before touching anything (read-only)
cPanel → **Advanced → Terminal**. Paste and **send me the output** (it prints paths and sizes only, no passwords):

```bash
echo "HOME=$HOME  real=$(cd ~ && pwd -P)"
echo "--- production (public_html) top level:"; ls -A ~/public_html | head -60
echo "--- production size: $(du -sh ~/public_html 2>/dev/null | cut -f1)   files: $(find ~/public_html -type f | wc -l)"
echo "--- disk:"; uapi Quota get_quota_info 2>/dev/null | grep -E 'megabytes_(used|limit)|inodes_(used|limit)' || quota -s 2>/dev/null
echo "--- domains:"; uapi DomainInfo list_domains 2>/dev/null | sed -n '1,40p'
echo "--- database/PHP hints in production (outside Nichols):"; find ~/public_html -maxdepth 3 \( -name 'wp-config.php' -o -name 'config*.php' -o -name '*.sql' \) -not -path '*website_3c10acf1*' 2>/dev/null | head -20
echo "--- preview folder: $(test -e ~/preview.semihealthylife.com && echo EXISTS || echo free)"
echo "--- repositories: $(ls ~/repositories 2>/dev/null | tr '\n' ' ')"
echo "--- state: $(test -e ~/.semihealthy-deploy && echo EXISTS || echo free)   key: $(test -e ~/.ssh/semihealthy_deploy && echo EXISTS || echo free)"
git --version; tar --version | head -1
```

## B. Back up production (creates new files only, outside every web root)
The GitHub repo is **not** a copy of the live site (production has `images2/`, `gym/` and pages that aren't in Git), so the backup comes from the server.
Check step A's disk numbers first: you need free space of at least the `public_html` size.

```bash
mkdir -p ~/backups/semihealthy-production && chmod 700 ~/backups ~/backups/semihealthy-production
STAMP=$(date -u +%Y%m%dT%H%M%SZ); F=~/backups/semihealthy-production/public_html-$STAMP.tar.gz
cd ~ && tar -czf "$F" public_html && sha256sum "$F" > "$F.sha256" && chmod 600 "$F" "$F.sha256"
echo "files in backup: $(tar -tzf "$F" | grep -vc '/$')   files live: $(find ~/public_html -type f | wc -l)"
ls -lh "$F"; cat "$F.sha256"
```
The two file counts should match. This archive includes everything under `public_html` (including Nichols production); it only reads them.
**Then keep an off-server copy:** File Manager → `backups/semihealthy-production` → select the `.tar.gz` → **Download**.
If step A found a database config (e.g. `wp-config.php`), also export that database: **phpMyAdmin → database → Export → Quick → Go**.

## C. Create the preview subdomain
1. cPanel → **Domains → Create A New Domain** (on Bluehost's dashboard this may be **Domains → Subdomains**).
   - Domain: `preview.semihealthylife.com`
   - **Uncheck "Share document root"**.
   - Document Root: **`preview.semihealthylife.com`** (in your home folder). **Not** `public_html/preview` — the deploy script will refuse anything inside `public_html`.
2. **Security → SSL/TLS Status** → tick `preview.semihealthylife.com` (and `www.preview…` if listed) → **Run AutoSSL**. Free; can take up to an hour.
3. DNS: if the domain uses Bluehost nameservers, the record is created automatically. If DNS is elsewhere, add an **A record** `preview` → the same IP as `semihealthylife.com`.

## D. Read-only GitHub access and Bluehost's checkout
Creates new files only; doesn't edit `~/.ssh/config`, `known_hosts`, or any existing key.

```bash
# 1. New deploy key (refuses to overwrite)
test -e ~/.ssh/semihealthy_deploy && echo "key already exists - stop and tell Claude" || ssh-keygen -t ed25519 -C "bluehost preview read-only (semihealthy)" -f ~/.ssh/semihealthy_deploy -N ""
cat ~/.ssh/semihealthy_deploy.pub
```
On GitHub: **jamesnicholsjr/semiH → Settings → Deploy keys → Add deploy key**. Title `Bluehost preview (read-only)`,
paste the **.pub** line (never the private key), leave **Allow write access unchecked** → **Add key**.

```bash
# 2. GitHub's published host key (fingerprint SHA256:+DiY3wvvV6TuJJhbpZisF/zLDA0zPMSvHdkr4UvCOqU), kept in SemiHealthy's own file
mkdir -p ~/.semihealthy-deploy && chmod 700 ~/.semihealthy-deploy
echo 'github.com ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0SdG6UOoqKLsabgH5C9okWi0dh2l9GKJl' > ~/.semihealthy-deploy/github_known_hosts
# 3. Clone ONLY the preview branch; the key setting is stored only inside this checkout
SSHCMD="ssh -i $HOME/.ssh/semihealthy_deploy -o IdentitiesOnly=yes -o UserKnownHostsFile=$HOME/.semihealthy-deploy/github_known_hosts -o StrictHostKeyChecking=yes"
mkdir -p ~/repositories
if [ -e ~/repositories/semihealthy-preview ]; then echo "already exists - stop and tell Claude"; else GIT_SSH_COMMAND="$SSHCMD" git clone --single-branch --branch preview git@github.com:jamesnicholsjr/semiH.git ~/repositories/semihealthy-preview && git -C ~/repositories/semihealthy-preview config core.sshCommand "$SSHCMD"; fi
```
Register it with cPanel: **Files → Git™ Version Control → Create** → turn **Clone a Repository off** → Repository Path `repositories/semihealthy-preview`
→ Name `semihealthy-preview` → **Create**. Under **Manage → Basic Information**, the checked-out branch must be **`preview`**.

## E. Validate on the real server (read-only)
```bash
cd ~/repositories/semihealthy-preview && bash deploy/cpanel-deploy.sh --target "$(grep -oE -- '--target [^ ]+' .cpanel.yml | cut -d' ' -f2)" --check
```
It should end `Result: ready to deploy` and show your home, the target, the commit and `production: … will not be touched`. **Send me the output.**
If the path differs from `/home4/semihea1`, I'll correct `deploy/targets.conf`, rebuild `preview` and you'll click *Update from Remote*.

## F. First preview deploy
Git™ Version Control → `semihealthy-preview` → **Manage → Pull or Deploy → Deploy HEAD Commit**. Then:
- GitHub → **Actions → Preview smoke test → Run workflow** (or tell me and I'll run it). It checks HTTPS, HTTP→HTTPS, routes, the 404 page,
  the noindex header, that the deployed commit matches the `preview` branch, and that `https://semihealthylife.com` is still the existing site.
- Open `https://preview.semihealthylife.com` on your phone; the small "Preview · abc1234" badge shows the build.

## G. Rollback drill (do once, so we know it works)
After I push a second preview build: **Update from Remote → Deploy HEAD Commit**, confirm `/version.json` shows the new commit, then:
```bash
bash ~/repositories/semihealthy-preview/deploy/cpanel-deploy.sh --target ~/preview.semihealthylife.com --rollback
```
`/version.json` should show the previous commit. Click **Deploy HEAD Commit** again to return to the newest build.
`--list-backups` shows what's available; `--rollback <file name>` restores a specific one.

---

## Day-to-day updates
1. I commit to `develop`; CI must pass. 2. I run `deploy/build-preview-branch.sh --push` and tell you the commit.
3. You: **Update from Remote → Deploy HEAD Commit**. 4. Smoke test. Nothing reaches production.

## If SSH to GitHub is blocked from the server
Use a GitHub **fine-grained personal access token** (free) limited to `jamesnicholsjr/semiH`, **Contents: Read-only**, and clone with
`git clone --single-branch --branch preview https://x-access-token:<token>@github.com/jamesnicholsjr/semiH.git ~/repositories/semihealthy-preview`.
The token then lives only in that checkout's `.git/config` on the server. Never paste it into chat or commit it.

## Later: production
Not part of this setup and not possible with these scripts. It needs your approval of a migration plan (production currently serves the coaching
site and contains other sites' folders), a fresh step-B backup, a separate reviewed change, and your explicit approval for each release.
