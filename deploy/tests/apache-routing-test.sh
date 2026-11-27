#!/usr/bin/env bash
# Serves a preview build with real Apache 2.4 (+ mod_ssl, self-signed cert) using the generated .htaccess,
# and checks HTTPS redirect, routing, 404, headers and hidden-file protection. Needs apache2 + openssl (Linux CI).
set -uo pipefail
REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd -P)"
W="$(mktemp -d)"; DOC="$W/preview.semihealthylife.com"; PASS=0; FAIL=0
cleanup() { apache2 -f "$W/httpd.conf" -k stop >/dev/null 2>&1; sleep 0.5; rm -rf "$W"; }; trap cleanup EXIT
( cd "$REPO" && SH_ENV=preview SH_OUT="$DOC" node site/build.mjs >/dev/null )
mkdir -p "$DOC/.well-known/acme-challenge" "$DOC/.git"; echo token > "$DOC/.well-known/acme-challenge/t1"; echo secret > "$DOC/.git/config"
openssl req -x509 -newkey rsa:2048 -nodes -days 1 -subj "/CN=preview.semihealthylife.com" -keyout "$W/k.pem" -out "$W/c.pem" >/dev/null 2>&1
MOD=/usr/lib/apache2/modules
if [ "$(id -u)" = 0 ]; then RUNUSER=www-data; RUNGROUP=www-data; chmod 755 "$W"; else RUNUSER=$(id -un); RUNGROUP=$(id -gn); fi
cat > "$W/httpd.conf" <<CONF
ServerRoot "$W"
PidFile "$W/httpd.pid"
ErrorLog "$W/error.log"
LogLevel warn
Listen 127.0.0.1:18080
Listen 127.0.0.1:18443
User $RUNUSER
Group $RUNGROUP
$(for m in mpm_event authz_core authz_host dir mime rewrite headers expires deflate filter setenvif alias ssl socache_shmcb; do echo "LoadModule ${m}_module $MOD/mod_${m}.so"; done)
TypesConfig /etc/mime.types
ServerName preview.semihealthylife.com
<Directory />
  AllowOverride None
  Require all denied
</Directory>
<Directory "$DOC">
  AllowOverride All
  Require all granted
</Directory>
<FilesMatch "^\.ht">
  Require all denied
</FilesMatch>
<VirtualHost 127.0.0.1:18080>
  ServerName preview.semihealthylife.com
  DocumentRoot "$DOC"
</VirtualHost>
<VirtualHost 127.0.0.1:18443>
  ServerName preview.semihealthylife.com
  DocumentRoot "$DOC"
  SSLEngine on
  SSLCertificateFile "$W/c.pem"
  SSLCertificateKeyFile "$W/k.pem"
</VirtualHost>
CONF
apache2 -f "$W/httpd.conf" -t >/dev/null 2>&1 || { echo "apache config invalid:"; apache2 -f "$W/httpd.conf" -t; exit 1; }
apache2 -f "$W/httpd.conf" -k start; sleep 1
H="--noproxy localhost,127.0.0.1,preview.semihealthylife.com --resolve preview.semihealthylife.com:18080:127.0.0.1 --resolve preview.semihealthylife.com:18443:127.0.0.1 -k -s"
http()  { curl $H -o /dev/null -w '%{http_code} %{redirect_url}' "http://preview.semihealthylife.com:18080$1"; }
https() { curl $H -o "$W/body" -D "$W/hdr" -w '%{http_code} %{redirect_url}' "https://preview.semihealthylife.com:18443$1"; }
check() { if eval "$2"; then PASS=$((PASS+1)); printf '  ok   %s\n' "$1"; else FAIL=$((FAIL+1)); printf '  FAIL %s  [%s]\n' "$1" "${3:-}"; fi; }

r="$(http /)";                 check "http -> https (301)"                        '[[ "$r" == "301 https://preview.semihealthylife.com"*"/" ]]' "$r"
r="$(http /chick-fil-a/?order=sauce)"; check "http deep link keeps path + query"   '[[ "$r" == 301*"/chick-fil-a/?order=sauce" ]]' "$r"
r="$(http /.well-known/acme-challenge/t1)"; check "SSL renewal path is not redirected" '[[ "$r" == "200 "* ]]' "$r"
r="$(https /)";                check "home 200 over HTTPS"                         '[[ "$r" == "200 "* ]] && grep -q "Eat what you love" "$W/body"' "$r"
check "preview sends X-Robots-Tag noindex"  'grep -qi "^X-Robots-Tag: noindex" "$W/hdr"'
check "HTML is not cached long"              'grep -qi "^Cache-Control: no-cache" "$W/hdr"'
check "security headers present"             'grep -qi "^X-Content-Type-Options: nosniff" "$W/hdr" && grep -qi "^Referrer-Policy" "$W/hdr"'
r="$(https /chick-fil-a)";     check "/chick-fil-a -> /chick-fil-a/ (301)"         '[[ "$r" == 301*"/chick-fil-a/" ]]' "$r"
r="$(https /chick-fil-a/)";    check "/chick-fil-a/ 200"                           '[[ "$r" == "200 "* ]] && grep -q "Chick-fil-A, " "$W/body"' "$r"
r="$(https '/chick-fil-a/?order=sauce')"; check "/chick-fil-a/?order=sauce 200"   '[[ "$r" == "200 "* ]]' "$r"
r="$(https /my-orders/)";      check "/my-orders/ 200"                             '[[ "$r" == "200 "* ]]' "$r"
r="$(https /version.json)";    check "/version.json 200, preview env"              '[[ "$r" == "200 "* ]] && grep -q "\"env\": \"preview\"" "$W/body"' "$r"
r="$(https /starbucks/)";      check "unknown route -> 404 with branded page"      '[[ "$r" == "404 "* ]] && grep -q "not on the menu" "$W/body"' "$r"
r="$(https /.htaccess)";       check ".htaccess not served"                        '[[ "$r" == 403* || "$r" == 404* ]]' "$r"
r="$(https /.git/config)";     check ".git/ not served"                            '[[ "$r" == 403* || "$r" == 404* ]]' "$r"
r="$(https /assets/)";         check "no directory listings"                       '[[ "$r" == 403* || "$r" == 404* ]] && ! grep -q "Index of" "$W/body"' "$r"
r="$(https /assets/fonts/instrument-serif-latin-400-normal.woff2)"; check "fonts served as font/woff2 with long cache" '[[ "$r" == "200 "* ]] && grep -qi "^Content-Type: font/woff2" "$W/hdr" && grep -qi "^Cache-Control: max-age=31536000" "$W/hdr"' "$r"
curl $H -H 'Accept-Encoding: gzip' -o /dev/null -D "$W/hdr" "https://preview.semihealthylife.com:18443/"; check "HTML is gzip-compressed" 'grep -qi "^Content-Encoding: gzip" "$W/hdr"'
r="$(https /robots.txt)";      check "robots.txt served"                           '[[ "$r" == "200 "* ]]' "$r"
grep -i 'error\|alert' "$W/error.log" | grep -v 'AH01630\|client denied\|AH00128' | head -3
echo; echo "$PASS passed, $FAIL failed"; [ "$FAIL" -eq 0 ]
