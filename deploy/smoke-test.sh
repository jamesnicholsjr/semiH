#!/usr/bin/env bash
# Read-only checks against the live preview (and a guard that production is still the existing site).
# Usage: deploy/smoke-test.sh [preview-url] [expected-commit]
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."; . deploy/targets.conf
URL="${1:-$PREVIEW_URL}"; EXPECT="${2:-}"; HOST="${URL#https://}"
PASS=0; FAIL=0; T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
check() { if eval "$2"; then PASS=$((PASS+1)); echo "  ok   $1"; else FAIL=$((FAIL+1)); echo "  FAIL $1 ${3:+[$3]}"; fi; }
get() { curl -sS -m 20 -o "$T/body" -D "$T/hdr" -w '%{http_code} %{redirect_url}' "$@" 2>"$T/err" || echo "000 $(cat "$T/err")"; }
r="$(get "http://$HOST/")";                check "HTTP redirects to HTTPS"            '[[ "$r" == 301\ https://* ]]' "$r"
r="$(get "$URL/")";                        check "HTTPS home 200 (valid certificate)" '[[ "$r" == 200* ]] && grep -q "Eat what you love" "$T/body"' "$r"
check "preview is noindex"                  'grep -qi "^x-robots-tag: noindex" "$T/hdr"'
r="$(get "$URL/chick-fil-a")";             check "/chick-fil-a redirects to slash"    '[[ "$r" == 301*/chick-fil-a/ ]]' "$r"
r="$(get "$URL/chick-fil-a/?order=sauce")"; check "/chick-fil-a/?order=sauce 200"     '[[ "$r" == 200* ]] && grep -q "Keep the sauce" "$T/body"' "$r"
r="$(get "$URL/my-orders/")";              check "/my-orders/ 200"                    '[[ "$r" == 200* ]]' "$r"
r="$(get "$URL/no-such-page/")";           check "unknown route is a branded 404"     '[[ "$r" == 404* ]] && grep -q "not on the menu" "$T/body"' "$r"
r="$(get "$URL/.htaccess")";               check ".htaccess hidden"                   '[[ "$r" == 403* || "$r" == 404* ]]' "$r"
r="$(get "$URL/version.json")";            check "version.json is a preview build"    '[[ "$r" == 200* ]] && grep -q "\"env\": \"preview\"" "$T/body"' "$r"
LIVE="$(sed -n 's/.*"commit": "\([^"]*\)".*/\1/p' "$T/body")"
[ -n "$EXPECT" ] && check "preview serves expected commit $EXPECT" '[ "$LIVE" = "$EXPECT" ]' "live: $LIVE"
r="$(get "$PRODUCTION_URL/")";             check "production is still the existing site (not SemiHealthy preview)" '[[ "$r" == 200* ]] && ! grep -q "Eat what you love" "$T/body"' "$r"
echo "preview commit: ${LIVE:-unknown}"; echo "$PASS passed, $FAIL failed"; [ "$FAIL" -eq 0 ]
