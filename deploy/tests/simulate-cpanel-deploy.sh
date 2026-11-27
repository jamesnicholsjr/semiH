#!/usr/bin/env bash
# Rehearses deploy/cpanel-deploy.sh against a simulated Bluehost account shaped like the real one
# (semihealthylife.com production in public_html, Nichols sites, ~/.ssh, a fresh preview subdomain).
# Proves: wrong targets are refused with nothing written, production is byte-identical after every
# operation, deploys are idempotent, stale files are pruned, foreign files kept, rollback works.
set -uo pipefail
[ -n "${SIM_DEBUG:-}" ] && set -x
REPO_SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd -P)"
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
H="$T/home4/semihea1"; mkdir -p "$H"
PASS=0; FAIL=0
ok()   { PASS=$((PASS+1)); printf '  ok   %s\n' "$1"; }
bad()  { FAIL=$((FAIL+1)); printf '  FAIL %s\n' "$1"; }
check(){ if eval "$2"; then ok "$1"; else bad "$1"; fi; }
treehash() { ( cd "$1" && find . -printf '%p %m %s\n' | sort && find . -type f -exec sha256sum {} + | sort ) | sha256sum | cut -c1-16; }

# ---- simulated account
mkdir -p "$H/public_html/images2" "$H/public_html/gym/images" "$H/public_html/website_3c10acf1" "$H/plan.nichols.com/api/storage" "$H/.ssh" "$H/repositories/nichols-app" "$H/nichols-config"
echo '<title>Health & Wellness Coaching</title>' > "$H/public_html/index.html"; echo png > "$H/public_html/images2/semilogo2.png"; echo jpg > "$H/public_html/gym/images/1_1.jpg"
echo 'RewriteEngine On' > "$H/public_html/.htaccess"; echo nichols-prod > "$H/public_html/website_3c10acf1/index.html"
echo plan > "$H/plan.nichols.com/index.html"; echo upload > "$H/plan.nichols.com/api/storage/a.jpg"
echo 'Host x' > "$H/.ssh/config"; echo key > "$H/.ssh/xcitium_backup"; echo secret > "$H/nichols-config/config.php"
P="$H/preview.semihealthylife.com"; mkdir -p "$P/cgi-bin" "$P/.well-known/acme-challenge"
echo token > "$P/.well-known/acme-challenge/abc"; echo '<p>placeholder</p>' > "$P/index.html"
printf '# php -- BEGIN cPanel-generated handler, do not edit\nAddHandler application/x-httpd-ea-php83 .php\n# php -- END cPanel-generated handler, do not edit\n' > "$P/.htaccess"
ln -s "$H/public_html" "$H/www"

# ---- simulated cPanel checkout of the preview branch (built from this repo)
build_checkout() { # $1 = dir, $2 = label (changes content), $3 = extra file name to add (optional)
  rm -rf "$1"; mkdir -p "$1"
  ( cd "$REPO_SRC" && SH_ENV=preview SH_COMMIT="sim$2" SH_DATE=2026-11-27 SH_OUT="$1/site" node site/build.mjs >/dev/null )
  [ -n "${3:-}" ] && echo extra > "$1/site/$3"
  mkdir -p "$1/deploy" && cp "$REPO_SRC/deploy/cpanel-deploy.sh" "$1/deploy/"
  printf -- '---\ndeployment:\n  tasks:\n    - /bin/bash deploy/cpanel-deploy.sh --target %s\n' "$P" > "$1/.cpanel.yml"
  ( cd "$1" && git init -q -b preview && git add -A && git -c user.email=t@t -c user.name=t commit -qm "build $2" )
}
R="$H/repositories/semihealthy-preview"; build_checkout "$R" 1 old-file.txt
D() { HOME="$H" bash "$R/deploy/cpanel-deploy.sh" "$@" >"$T/out" 2>&1; }

PROD0="$(treehash "$H/public_html")"; NICH0="$(treehash "$H/plan.nichols.com")"; SSH0="$(treehash "$H/.ssh")"; CFG0="$(treehash "$H/nichols-config")"
untouched() { [ "$(treehash "$H/public_html")" = "$PROD0" ] && [ "$(treehash "$H/plan.nichols.com")" = "$NICH0" ] && [ "$(treehash "$H/.ssh")" = "$SSH0" ] && [ "$(treehash "$H/nichols-config")" = "$CFG0" ]; }
ALL0="$(treehash "$H")"

echo "Refusals (nothing may be written):"
for t in "" "relative/path" "/home/USER/<placeholder>" "$H/public_html" "$H/public_html/preview" "$H/www" "$H/plan.nichols.com" "$H" "$P/../public_html" "$H/does-not-exist"; do
  if [ -z "$t" ]; then D; else D --target "$t"; fi; rc=$?
  check "refuses target '${t:-<none>}'" "[ $rc -ne 0 ] && grep -q STOP '$T/out'"
done
mkdir -p "$H/public_html/preview.semihealthylife.com"; D --target "$H/public_html/preview.semihealthylife.com"; check "refuses a look-alike folder inside public_html" "[ $? -ne 0 ]"; rmdir "$H/public_html/preview.semihealthylife.com"
mv "$P" "$H/real-preview"; ln -s "$H/real-preview" "$P"; D --target "$P"; check "refuses a symlinked target" "[ $? -ne 0 ]"; rm "$P"; mv "$H/real-preview" "$P"
ln -s "$H/public_html" "$P/sneaky"; D --target "$P"; check "refuses a target containing symlinks" "[ $? -ne 0 ] && grep -q symlink '$T/out'"; rm "$P/sneaky"
echo stray > "$P/someone-elses.txt"; D --target "$P"; check "first deploy refuses unknown existing files" "[ $? -ne 0 ] && grep -q someone-elses '$T/out'"; rm "$P/someone-elses.txt"
check "every refusal left the whole account byte-identical" "[ '$(treehash "$H")' = '$ALL0' ]"
check "no state folder was created by refusals" "[ ! -e '$H/.semihealthy-deploy' ]"

echo "Wrong branch / dirty checkout:"
W="$H/repositories/wrong"; mkdir -p "$W/deploy"; cp "$REPO_SRC/deploy/cpanel-deploy.sh" "$W/deploy/"; ( cd "$W" && git init -q -b develop && git add -A && git -c user.email=t@t -c user.name=t commit -qm x )
HOME="$H" bash "$W/deploy/cpanel-deploy.sh" --target "$P" >"$T/out" 2>&1; check "refuses a checkout without a built site (develop/main)" "[ $? -ne 0 ] && grep -q \"preview' branch\" '$T/out'"
echo dirty >> "$R/site/robots.txt"; D --target "$P"; check "refuses a dirty checkout" "[ $? -ne 0 ]"; ( cd "$R" && git checkout -q -- site/robots.txt )
cp -r "$R" "$T/prodbuild"; ( cd "$T/prodbuild" && SH_OUT="$T/prodbuild/site" node "$REPO_SRC/site/build.mjs" >/dev/null 2>&1; git add -A; git -c user.email=t@t -c user.name=t commit -qm prod )
HOME="$H" bash "$T/prodbuild/deploy/cpanel-deploy.sh" --target "$P" >"$T/out" 2>&1; check "refuses a production build (preview env required)" "[ $? -ne 0 ] && grep -q 'not a .preview. build' '$T/out'"

echo "Check mode:"
ALL0="$(treehash "$H")"
D --target "$P" --check; check "--check passes on the real target" "[ $? -eq 0 ] && grep -q 'ready to deploy' '$T/out'"
check "--check wrote nothing" "[ '$(treehash "$H")' = '$ALL0' ] && [ ! -e '$H/.semihealthy-deploy' ]"

echo "First deploy:"
D --target "$P"; check "first deploy succeeds" "[ $? -eq 0 ]"
check "production, Nichols, ~/.ssh and configs are byte-identical" "untouched"
check "site files match the build" "diff -rq '$R/site' '$P' -x cgi-bin -x .well-known -x .htaccess >/dev/null"
check ".well-known and cgi-bin preserved" "[ -f '$P/.well-known/acme-challenge/abc' ] && [ -d '$P/cgi-bin' ]"
check "cPanel PHP handler block kept exactly once" "[ \$(grep -c 'BEGIN cPanel-generated handler' '$P/.htaccess') -eq 1 ] && grep -q 'Force HTTPS' '$P/.htaccess'"
FIRSTB="$(ls -1 "$H/.semihealthy-deploy/backups/"preview-000001-*.tar.gz)"
check "placeholder was backed up before the first deploy" "tar -tzf '$FIRSTB' | grep -q index.html && tar -xzOf '$FIRSTB' ./index.html 2>/dev/null | grep -q placeholder || tar -xzOf '$FIRSTB' index.html | grep -q placeholder"
check "state folder is private (700)" "[ \$(stat -c %a '$H/.semihealthy-deploy') = 700 ]"
check "checkout still clean (cPanel requirement)" "[ -z \"\$(git -C '$R' status --porcelain)\" ]"
check "version.json reports sim1" "grep -q '\"commit\": \"sim1\"' '$P/version.json'"

echo "Redeploy same commit (same second):"
H1="$(treehash "$P")"; D --target "$P"; check "redeploy is identical" "[ \$? -eq 0 ] && [ '$(treehash "$P")' = \"\$(treehash '$P')\" ] && [ \"\$(treehash '$P')\" = '$H1' ]"

echo "Next release (file removed, file added) with a foreign file present:"
echo mine > "$P/uploaded-by-james.txt"
build_checkout "$R" 2 new-file.txt; D --target "$P"; check "deploy sim2 succeeds" "[ $? -eq 0 ]"
check "stale file from previous release removed" "[ ! -e '$P/old-file.txt' ]"
check "new file present" "[ -f '$P/new-file.txt' ]"
check "files we didn't create are kept" "[ -f '$P/uploaded-by-james.txt' ]"
check "production still byte-identical" "untouched"

echo "Rollback:"
D --target "$P" --rollback; check "rollback succeeds" "[ $? -eq 0 ] && grep -q 'rolled back' '$T/out'"
check "rollback restored sim1" "grep -q '\"commit\": \"sim1\"' '$P/version.json' && [ -f '$P/old-file.txt' ] && [ ! -e '$P/new-file.txt' ]"
check "rollback kept the PHP handler block once" "[ \$(grep -c 'BEGIN cPanel-generated handler' '$P/.htaccess') -eq 1 ]"
H2="$(treehash "$P")"; D --target "$P" --rollback; check "rollback is idempotent" "[ \$? -eq 0 ] && [ \"\$(treehash '$P')\" = '$H2' ]"
check "production still byte-identical after rollbacks" "untouched"
FIRST="$(basename "$FIRSTB")"
D --target "$P" --rollback "$FIRST"; [ -n "${SIM_DEBUG:-}" ] && { cat "$T/out"; echo "FIRST=$FIRST"; ls -la "$P"; head -3 "$P/index.html"; } || true; check "rollback to the pre-SemiHealthy placeholder" "[ \$? -eq 0 ] && grep -q placeholder '$P/index.html' && [ ! -e '$P/version.json' ]"
D --target "$P"; check "after a full rollback, deploy again refuses files it didn't create" "[ \$? -ne 0 ] && grep -q uploaded-by-james '$T/out'"
mv "$P/uploaded-by-james.txt" "$T/"
D --target "$P"; check "redeploy after full rollback works" "[ \$? -eq 0 ] && grep -q '\"commit\": \"sim2\"' '$P/version.json'"
D --target "$P" --rollback "../../public_html/x.tar.gz"; check "rollback refuses paths outside the backup folder" "[ \$? -ne 0 ]"
D --list-backups; check "--list-backups lists backups" "[ \$? -eq 0 ] && grep -q tar.gz '$T/out'"
check "backup names never collide (6+ distinct backups kept)" "[ \$(ls '$H/.semihealthy-deploy/backups/' | grep -c 'tar.gz$') -ge 6 ]"
check "deploy log records every write" "[ \$(grep -c -E 'DEPLOY|ROLLBACK' '$H/.semihealthy-deploy/deploy.log') -ge 6 ]"
for i in 1 2 3 4 5 6 7 8 9 10 11; do D --target "$P" >/dev/null; done
check "keeps only the newest 10 backups" "[ \$(ls '$H/.semihealthy-deploy/backups/' | grep -c 'tar.gz$') -eq 10 ]"
D --target "$P" --rollback; check "rollback still picks the newest deploy backup after pruning" "[ \$? -eq 0 ] && grep -q '\"commit\": \"sim2\"' '$P/version.json'"
check "production, Nichols and ~/.ssh untouched at the end" "untouched"

echo; echo "$PASS passed, $FAIL failed"; [ "$FAIL" -eq 0 ]
