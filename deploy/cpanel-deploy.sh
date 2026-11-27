#!/usr/bin/env bash
# SemiHealthy — guarded deploy for cPanel Git™ Version Control (Bluehost).
#
# Writes ONLY to <home>/preview.semihealthylife.com. Refuses public_html and everything in it,
# because that is where the live semihealthylife.com site (and other sites on this account) live.
#
#   bash deploy/cpanel-deploy.sh --target /home/USER/preview.semihealthylife.com            deploy
#   bash deploy/cpanel-deploy.sh --target ... --check                                       verify only, writes nothing
#   bash deploy/cpanel-deploy.sh --target ... --rollback [latest|<backup file name>]        restore the site as it was before the last deploy
#   bash deploy/cpanel-deploy.sh --list-backups
#
# State (logs, manifest, backups) lives in ~/.semihealthy-deploy, outside every web root.
set -euo pipefail
umask 022

ALLOWED_NAME="preview.semihealthylife.com"   # the one folder this script may ever write to
REQUIRED_ENV="preview"                        # site/version.json must say this
STATE="${SEMIHEALTHY_STATE:-$HOME/.semihealthy-deploy}"
KEEP_BACKUPS=10
FIRST_DEPLOY_OK='^(cgi-bin|\.well-known|index\.html|index\.php|default\.html?|\.htaccess|favicon\.ico)$'
NEVER_TOUCH='^(cgi-bin|\.well-known)(/|$)'

MODE=deploy; TARGET=""; ROLLBACK_FROM="latest"
while [ $# -gt 0 ]; do
  case "$1" in
    --target) TARGET="${2:-}"; shift 2 ;;
    --check) MODE=check; shift ;;
    --rollback) MODE=rollback; if [ -n "${2:-}" ] && [ "${2#--}" = "$2" ]; then ROLLBACK_FROM="$2"; shift; fi; shift ;;
    --list-backups) MODE=list; shift ;;
    -h|--help) sed -n '2,13p' "$0"; exit 0 ;;
    *) echo "STOP: unknown argument: $1" >&2; exit 2 ;;
  esac
done

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd -P)"
SRC="$REPO/site"
TS="$(date -u +%Y%m%dT%H%M%SZ)"
say()  { printf '%s\n' "$*"; }
stop() { printf 'STOP: %s\nNothing was written.\n' "$*" >&2; exit 1; }
log()  { [ "$MODE" = check ] && return 0; mkdir -p "$STATE"; printf '%s %s\n' "$(date -u +%FT%TZ)" "$*" >> "$STATE/deploy.log"; }

# Backups are named preview-<seq>-<utc time>-<label>.tar.gz; <seq> only ever increases, so names never collide
# and "newest" is a plain reverse sort by name (file times are not trusted).
newest_first() { ls -1 "$STATE/backups" 2>/dev/null | grep '^preview-[0-9]\{6\}-.*\.tar\.gz$' | sort -r; }
if [ "$MODE" = list ]; then L="$(newest_first)"; [ -n "$L" ] && printf '%s\n' "$L" || say "(no backups yet)"; exit 0; fi

# ---------------------------------------------------------------- 1. target
[ -n "$TARGET" ] || stop "no --target given."
case "$TARGET" in /*) ;; *) stop "--target must be an absolute path (got '$TARGET')." ;; esac
case "$TARGET" in *PLACEHOLDER*|*'<'*|*'>'*) stop "--target is still a placeholder. Put the verified path in .cpanel.yml." ;; esac
case "/$TARGET/" in */../*|*/./*) stop "--target may not contain '.' or '..' segments." ;; esac
HOME_REAL="$(cd "$HOME" && pwd -P)"
EXPECTED="$HOME_REAL/$ALLOWED_NAME"
[ -e "$TARGET" ] || stop "$TARGET does not exist. Create the subdomain first (document root: $ALLOWED_NAME)."
[ -L "$TARGET" ] && stop "$TARGET is a symlink. Refusing."
[ -d "$TARGET" ] || stop "$TARGET is not a folder."
TARGET_REAL="$(cd "$TARGET" && pwd -P)"
[ "$TARGET_REAL" = "$EXPECTED" ] || stop "target resolves to $TARGET_REAL; the only allowed target is $EXPECTED."
for pub in "$HOME/public_html" "$HOME_REAL/public_html" "$HOME/www"; do
  [ -e "$pub" ] || continue
  PUB_REAL="$(cd "$pub" && pwd -P)"
  case "$TARGET_REAL/" in "$PUB_REAL/"*) stop "target is inside $PUB_REAL (production). Refusing." ;; esac
  case "$PUB_REAL/" in "$TARGET_REAL/"*) stop "production folder $PUB_REAL is inside the target. Refusing." ;; esac
done
LINKS="$(find "$TARGET_REAL" -type l 2>/dev/null | head -5)"
[ -z "$LINKS" ] || stop "the target contains symlinks, which could redirect writes elsewhere:
$LINKS"

# ---------------------------------------------------------------- 2. source (deploy/check only)
COMMIT="$(git -C "$REPO" rev-parse --short=12 HEAD 2>/dev/null || echo unknown)"
BRANCH="$(git -C "$REPO" rev-parse --abbrev-ref HEAD 2>/dev/null || echo unknown)"
if [ "$MODE" != rollback ]; then
  [ -f "$SRC/index.html" ] && [ -f "$SRC/version.json" ] || stop "this checkout has no built site/ folder. Deploy the 'preview' branch (branch here: $BRANCH)."
  grep -q "\"env\": \"$REQUIRED_ENV\"" "$SRC/version.json" || stop "site/version.json is not a '$REQUIRED_ENV' build."
  [ "$BRANCH" = preview ] || [ "$BRANCH" = HEAD ] || [ "$BRANCH" = unknown ] || stop "checked-out branch is '$BRANCH'; only 'preview' deploys."
  BAD="$(cd "$SRC" && find . \( -type l -o -name '.git' \) -print | head -3)"
  [ -z "$BAD" ] || stop "site/ contains symlinks or .git: $BAD"
  ( cd "$SRC" && find . -path './.well-known*' -o -path './cgi-bin*' | grep -q . ) && stop "site/ may not contain .well-known or cgi-bin."
  if [ -n "$(git -C "$REPO" status --porcelain 2>/dev/null)" ]; then stop "the checkout has uncommitted changes; cPanel deploys need a clean checkout."; fi
fi

MANIFEST="$STATE/manifest.txt"
# Files currently in the target (excluding never-touch folders), relative paths
target_files() { ( cd "$TARGET_REAL" && find . -mindepth 1 \( -type f -o -type d \) -print | sed 's|^\./||' | grep -Ev "$NEVER_TOUCH" | sort ) || true; }

if [ ! -f "$MANIFEST" ] && [ "$MODE" != rollback ]; then
  UNKNOWN="$(cd "$TARGET_REAL" && find . -mindepth 1 -maxdepth 1 -print | sed 's|^\./||' | grep -Ev "$FIRST_DEPLOY_OK" || true)"
  [ -z "$UNKNOWN" ] || stop "first deploy, but the target already holds files this script did not create:
$UNKNOWN
Move them out (or tell Claude) before deploying."
fi

if [ "$MODE" = check ]; then
  say "SemiHealthy preview deploy — CHECK ONLY (nothing written)"
  say "  home:        $HOME_REAL"
  say "  target:      $TARGET_REAL"
  say "  branch:      $BRANCH @ $COMMIT"
  say "  site build:  $(tr -d '\n ' < "$SRC/version.json")"
  say "  files:       $(cd "$SRC" && find . -type f | wc -l | tr -d ' ') to copy"
  say "  previous:    $( [ -f "$STATE/current" ] && cat "$STATE/current" || echo 'none (first deploy)')"
  say "  backups:     $(newest_first | grep -c . || true) kept in $STATE/backups"
  for pub in "$HOME/public_html"; do [ -d "$pub" ] && say "  production:  $(cd "$pub" && pwd -P) — will not be touched"; done
  say "Result: ready to deploy"
  exit 0
fi

mkdir -p "$STATE/backups"; chmod 700 "$STATE"

backup() { # $1 = label
  local seq; seq=$(( $(cat "$STATE/backups/.seq" 2>/dev/null || echo 0) + 1 )); echo "$seq" > "$STATE/backups/.seq"
  local name; name="$(printf 'preview-%06d-%s-%s.tar.gz' "$seq" "$TS" "$1")"
  ( cd "$TARGET_REAL" && find . -mindepth 1 -maxdepth 1 -print | sed 's|^\./||' | grep -Ev "$NEVER_TOUCH" > "$STATE/.backup-list" ) || true
  if [ -s "$STATE/.backup-list" ]; then tar -czf "$STATE/backups/$name" -C "$TARGET_REAL" -T "$STATE/.backup-list"; else tar -czf "$STATE/backups/$name" -T /dev/null; fi
  [ -f "$MANIFEST" ] && cp "$MANIFEST" "$STATE/backups/${name%.tar.gz}.manifest" || : > "$STATE/backups/${name%.tar.gz}.manifest"
  rm -f "$STATE/.backup-list"
  newest_first | tail -n +$((KEEP_BACKUPS + 1)) | while read -r old; do rm -f "$STATE/backups/$old" "$STATE/backups/${old%.tar.gz}.manifest"; done
  say "  backup:  $STATE/backups/$name"
}
keep_handler() { # preserve cPanel's MultiPHP handler block, if any, from the current .htaccess
  sed -n '/# php -- BEGIN cPanel-generated handler/,/# php -- END cPanel-generated handler/p' "$TARGET_REAL/.htaccess" 2>/dev/null || true
}
remove_listed() { # remove files from a manifest (only files we created), then empty dirs we created
  local list="$1"
  [ -f "$list" ] || return 0
  grep -Ev "$NEVER_TOUCH" "$list" | while IFS= read -r f; do [ -n "$f" ] && [ -f "$TARGET_REAL/$f" ] && [ ! -L "$TARGET_REAL/$f" ] && rm -f "$TARGET_REAL/$f"; done
  grep -Ev "$NEVER_TOUCH" "$list" | sort -r | while IFS= read -r f; do [ -n "$f" ] && [ -d "$TARGET_REAL/$f" ] && rmdir "$TARGET_REAL/$f" 2>/dev/null || true; done
}

if [ "$MODE" = rollback ]; then
  if [ "$ROLLBACK_FROM" = latest ]; then
    # newest backup taken by a deploy = the site exactly as it was before the most recent deploy
    FROM="$(newest_first | grep -v 'before-rollback' | head -1 || true)"; [ -n "$FROM" ] && FROM="$STATE/backups/$FROM"
  else
    FROM="$STATE/backups/$(basename "$ROLLBACK_FROM")"
  fi
  [ -n "$FROM" ] && [ -f "$FROM" ] || stop "no backup found ($ROLLBACK_FROM). Use --list-backups."
  tar -tzf "$FROM" | grep -Eq '(^|/)\.\.(/|$)|^/' && stop "backup $FROM contains unsafe paths."
  say "Rolling back $TARGET_REAL to $(basename "$FROM")"
  HANDLER="$(keep_handler)"
  SAVED="$FROM"; backup "before-rollback"
  remove_listed "$MANIFEST"
  tar -xzf "$SAVED" -C "$TARGET_REAL" --no-same-owner
  if [ -s "${SAVED%.tar.gz}.manifest" ]; then cp "${SAVED%.tar.gz}.manifest" "$MANIFEST"; else rm -f "$MANIFEST"; fi
  if [ -n "$HANDLER" ] && [ -f "$TARGET_REAL/.htaccess" ] && ! grep -q 'BEGIN cPanel-generated handler' "$TARGET_REAL/.htaccess"; then printf '\n%s\n' "$HANDLER" >> "$TARGET_REAL/.htaccess"; fi
  RESTORED="$(sed -n 's/.*"commit": "\([^"]*\)".*/\1/p' "$TARGET_REAL/version.json" 2>/dev/null || echo 'pre-SemiHealthy contents')"
  echo "${RESTORED:-pre-SemiHealthy contents} (rollback)" > "$STATE/current"
  log "ROLLBACK to $(basename "$SAVED") -> ${RESTORED:-pre-SemiHealthy contents}"
  say "Result: rolled back. Now serving: ${RESTORED:-the pre-SemiHealthy contents}"
  exit 0
fi

# ---------------------------------------------------------------- 3. deploy
say "Deploying SemiHealthy preview $COMMIT to $TARGET_REAL"
HANDLER="$(keep_handler)"
backup "before-$COMMIT"
NEW_LIST="$(mktemp)"; ( cd "$SRC" && find . -mindepth 1 \( -type f -o -type d \) -print | sed 's|^\./||' | sort ) > "$NEW_LIST"
# Copy: directories first, then files (cp -p keeps times; no symlinks exist in site/)
( cd "$SRC" && find . -mindepth 1 -type d -print ) | while IFS= read -r d; do mkdir -p "$TARGET_REAL/${d#./}"; done
( cd "$SRC" && find . -type f -print ) | while IFS= read -r f; do cp -p "$SRC/${f#./}" "$TARGET_REAL/${f#./}.sh-new" && mv -f "$TARGET_REAL/${f#./}.sh-new" "$TARGET_REAL/${f#./}"; done
if [ -n "$HANDLER" ]; then printf '\n%s\n' "$HANDLER" >> "$TARGET_REAL/.htaccess"; fi
# Remove files a previous SemiHealthy release created that this release no longer has
if [ -f "$MANIFEST" ]; then
  comm -23 "$MANIFEST" "$NEW_LIST" > "$STATE/.stale"
  remove_listed "$STATE/.stale"; rm -f "$STATE/.stale"
fi
cp "$NEW_LIST" "$MANIFEST"; rm -f "$NEW_LIST"
echo "$COMMIT" > "$STATE/current"
log "DEPLOY $BRANCH $COMMIT -> $TARGET_REAL"
say "Result: deployed $COMMIT. Check https://$ALLOWED_NAME/version.json"
