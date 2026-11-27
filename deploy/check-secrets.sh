#!/usr/bin/env bash
# Fails if anything that looks like a credential is tracked (or staged) in Git.
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
FILES="$(git ls-files -co --exclude-standard 2>/dev/null)"
[ -n "$FILES" ] || { echo "check-secrets: no files"; exit 0; }
HITS=""
add() { HITS="$HITS$1"$'\n'; }
while IFS= read -r f; do
  [ -f "$f" ] || continue
  case "$f" in deploy/check-secrets.sh) continue ;; esac
  case "$f" in *.pem|*.key|*.p12|*.pfx|.env|.env.*|*id_rsa*|*id_ed25519*|*_deploy|config.php) add "$f: credential-type file" ;; esac
  case "$f" in *.woff2|*.png|*.jpg|*.ico) continue ;; esac
  grep -IlE -- '-----BEGIN ([A-Z]+ )?PRIVATE KEY-----|ghp_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{40,}|AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{10,}|sk_live_[A-Za-z0-9]{16,}|x-access-token:[^@<]{8,}@' "$f" >/dev/null 2>&1 && add "$f: contains a key/token pattern"
  grep -IlE -- "(password|passwd|secret|api_?key)['\"]?[[:space:]]*[:=][[:space:]]*['\"][^'\"<>{}\$ ]{8,}['\"]" "$f" >/dev/null 2>&1 && add "$f: hard-coded credential assignment"
done <<< "$FILES"
if [ -n "$HITS" ]; then printf 'check-secrets: FAILED\n%s' "$HITS"; exit 1; fi
echo "check-secrets: ok ($(printf '%s\n' "$FILES" | wc -l | tr -d ' ') files scanned)"
