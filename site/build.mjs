// SemiHealthy static site generator (Concept D). Output: ../dist/ — plain HTML/CSS/JS, deployable to Bluehost as-is.
// Usage: node site/build.mjs                  -> production build (canonical semihealthylife.com, indexable)
//        SH_ENV=preview node site/build.mjs   -> preview build (noindex header, build badge)
// Deterministic: same commit + same env => byte-identical output (no timestamps).
import fs from 'node:fs';
import path from 'node:path';
import * as V from './art/illustrations-v2.mjs';
import { execSync } from 'node:child_process';

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const DIST = process.env.SH_OUT ? path.resolve(process.env.SH_OUT) : path.join(ROOT, '../dist');
const ENV = process.env.SH_ENV === 'preview' ? 'preview' : 'production';
const git = (c) => { try { return execSync(`git ${c}`, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return ''; } };
const COMMIT = process.env.SH_COMMIT || git('rev-parse --short=12 HEAD') || 'unknown';
const DIRTY = !process.env.SH_COMMIT && git('status --porcelain -- .') !== '';
const SOURCE_DATE = process.env.SH_DATE || git('log -1 --format=%cs') || '2026-01-01';
const SITE = 'https://semihealthylife.com';
const restaurants = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/restaurants.json'), 'utf8'));
const cfa = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/chick-fil-a.json'), 'utf8'));
const live = { 'chick-fil-a': cfa };

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const short = (r) => r.short || r.name;
const qtyText = (it) => (it.qty === '1' ? it.name : `${it.qty} ${it.name}`);
const orderKey = (r, o) => `${r.slug}/${o.id}`;
const copyText = (r, o) => `${r.name} order: ${o.items.map(qtyText).join(', ')}`;
const semiDot = `<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.4" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M10,1.6 A8.4,8.4 0 0 0 10,18.4Z" fill="currentColor"/></svg>`;

function dataFor(r) {
  const orders = {};
  for (const o of r.orders) orders[orderKey(r, o)] = { key: orderKey(r, o), slug: r.slug, id: o.id, restaurant: r.name, headline: o.headline, line: o.items.map(qtyText).join(' · '), copy: copyText(r, o) };
  return orders;
}

// ---------- partials ----------
function head({ title, description, canonical, jsonld = [], ogImage = '/assets/og/keep-the-fries.png' }) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${SITE}${canonical}">
<meta property="og:type" content="website"><meta property="og:site_name" content="SemiHealthy"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${SITE}${canonical}"><meta property="og:image" content="${SITE}${ogImage}"><meta name="twitter:card" content="summary_large_image">
${ENV === 'preview' ? '<meta name="robots" content="noindex,nofollow">' : ''}<meta name="theme-color" content="#FBF7EE"><link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/instrument-serif-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/styles.css">
${jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join('')}
</head>`;
}
const header = (here) => `<a class="skip" href="#main">Skip to content</a>
<header class="wrap top"><a class="wm" href="/" aria-label="SemiHealthy, home"${here === 'home' ? ' aria-current="page"' : ''}><span><em>Semi</em>Healthy</span>${semiDot}</a>
<nav class="nav" aria-label="Primary"><a class="hide-m" href="/#where">Restaurants</a><a class="hide-m" href="/#how">How it works</a><a href="/my-orders/"${here === 'mine' ? ' aria-current="page"' : ''}>My usuals<span class="count" data-usual-count hidden></span></a></nav></header>`;
const footer = () => `<footer class="foot"><div class="wrap"><p class="big" aria-hidden="true"><em>Semi</em>Healthy</p>
<div class="foot-row"><nav aria-label="Restaurants">${restaurants.map((r) => (r.status === 'live' ? `<a href="/${r.slug}/">${esc(short(r))}</a>` : `<span>${esc(short(r))}</span>`)).join('')}</nav>
<p>General food suggestions, not medical or allergy advice. Menus change; check with the restaurant.</p></div></div></footer>`;
const badge = () => (ENV === 'preview' ? `<p class="env-badge" aria-hidden="true">Preview · ${esc(COMMIT.slice(0, 7))}${DIRTY ? '+' : ''}</p>` : '');
const dock = () => badge() + `<div class="dock" id="dock" hidden><div class="dock-in"><span class="dock-t" data-dock-title></span><button class="btn btn-primary" data-copy>Copy my order</button><button class="btn btn-ghost" data-save data-save-label="Save">Save</button></div></div>
<p id="sh-live" class="sr-only" aria-live="polite"></p>`;
const tail = (data) => `<script id="sh-data" type="application/json">${JSON.stringify({ orders: data })}</script><script src="/assets/app.js" defer></script></body></html>`;

function cravingButtons(r) {
  return `<ul class="cravings">${r.orders.map((o) => `<li><button type="button" class="crave" data-craving="${orderKey(r, o)}" aria-pressed="false" aria-controls="order-${r.slug}-${o.id}" data-accent="${o.accent}"><span class="th">${V.cravingArt[o.id]()}</span><span>${esc(o.craving)}</span></button></li>`).join('')}</ul>`;
}
function orderArticle(r, o, { hidden = true, headingTag = 'h3' } = {}) {
  const key = orderKey(r, o);
  return `<article class="order" id="order-${r.slug}-${o.id}" data-order="${key}" data-accent="${o.accent}" aria-labelledby="t-${r.slug}-${o.id}"${hidden ? ' hidden' : ''}>
  <figure class="stage">${V.meals[o.id]()}</figure>
  <div class="order-body">
    <p class="eyebrow">${esc(r.name)} · ${esc(o.craving)}</p>
    <${headingTag} class="order-title" id="t-${r.slug}-${o.id}">${esc(o.headline)}</${headingTag}>
    <div class="sayit"><p class="sayit-l">Say this at the counter</p><ol class="lines">${o.items.map((it) => `<li><span class="q">${esc(it.qty)}</span><span>${esc(it.name)}</span></li>`).join('')}</ol></div>
    <dl class="ktw"><div><dt>Keep</dt><dd>${esc(o.keep)}</dd></div><div><dt>Tweak</dt><dd>${esc(o.tweak)}</dd></div><div><dt>Why</dt><dd>${esc(o.why)}</dd></div></dl>
    <div class="acts"><button type="button" class="btn btn-primary" data-copy="${key}">Copy my order</button><button type="button" class="btn btn-ghost" data-save="${key}" aria-pressed="false">Save to my usuals</button></div>
    <details class="nutri"><summary>Nutrition details</summary><p>We haven't verified this order's numbers against ${esc(r.name)}'s published nutrition guide yet, so we're not showing any. You can check every item in <a href="${esc(o.sourceUrl)}" rel="noopener">${esc(r.name)}'s official nutrition and allergen information</a>.</p></details>
    <p class="avail">${esc(o.availability)}</p>
  </div></article>`;
}

// ---------- pages ----------
function home() {
  const data = dataFor(cfa);
  const places = restaurants.map((r) => {
    const inner = `<span class="th">${V.thumbs[r.slug]()}</span><span class="nm">${esc(short(r))}</span><span class="mt${r.status === 'live' ? '' : ' soon'}">${r.status === 'live' ? '5 orders' : 'Next build'}</span>`;
    return `<li>${r.status === 'live' ? `<a class="place" href="/${r.slug}/" data-restaurant="${r.slug}" aria-current="false">${inner}</a>` : `<button type="button" class="place" data-restaurant="${r.slug}" aria-current="false">${inner}</button>`}</li>`;
  }).join('');
  const pickers = restaurants.map((r) => {
    if (r.status === 'live') {
      const lr = live[r.slug];
      return `<section class="picker" data-picker="${r.slug}" data-scope aria-labelledby="pk-${r.slug}" hidden>
      <div class="picker-h"><div><p class="eyebrow">${esc(r.name)}</p><h2 id="pk-${r.slug}">What are you craving?</h2></div><a href="/${r.slug}/" class="hide-m" style="font-size:14px;color:var(--muted)">Full page</a></div>
      ${cravingButtons(lr)}<p class="prompt" data-prompt>Pick the thing you'd never give up. We'll build the order around it.</p>
      ${lr.orders.map((o) => orderArticle(lr, o)).join('')}</section>`;
    }
    return `<section class="picker" data-picker="${r.slug}" aria-labelledby="pk-${r.slug}" hidden><div class="soon-panel"><p class="eyebrow">Next build</p><h2 id="pk-${r.slug}">${esc(r.name)} orders are on the way.</h2><p>We're writing and checking five ${esc(short(r))} orders now. Here's what they'll cover:</p><ul>${r.cravings.map((c) => `<li>Keep the ${esc(c.toLowerCase())}</li>`).join('')}</ul></div></section>`;
  }).join('');
  const rows = ['waffle-fries', 'sauce', 'biscuit'].map((id) => { const o = cfa.orders.find((x) => x.id === id); return `<li><a class="row" href="/chick-fil-a/?order=${id}"><span>${V.cravingArt[id]()}</span><span><span class="eyebrow">Chick-fil-A</span><h3>${esc(o.headline)}</h3></span><p class="tw">${esc(o.tweak)}</p><span class="go" aria-hidden="true">→</span></a></li>`; }).join('');
  const jsonld = [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'SemiHealthy', url: SITE + '/', description: 'Better food decisions at the places you already love.' }];
  return head({ title: 'SemiHealthy — Eat what you love. Just a little healthier.', description: 'Pick the restaurant, pick your craving, and get a slightly healthier order you can copy and say at the counter. Chick-fil-A, Starbucks, Costco, Whole Foods, Chipotle and Shake Shack.', canonical: '/', jsonld })
  + `<body data-page="home">${V.defs()}${header('home')}<main id="main">
<section class="wrap hero" aria-labelledby="h1">
  <div>
    <h1 class="h1" id="h1">Eat what you love. <em>Just a little</em> healthier.</h1>
    <p class="lede">Better orders at the places you already go. No calorie math, no food guilt.</p>
    <section class="usuals" data-usuals aria-label="Your usual orders" hidden><p class="usuals-h"><span>Your usuals</span><a href="/my-orders/" data-more hidden>See all</a></p><ul></ul></section>
    <h2 class="ask" id="where">Where are you eating today?</h2>
    <ul class="places" aria-label="Restaurants">${places}</ul>
  </div>
  <div class="counter">
    <section class="campaign" data-campaign aria-labelledby="camp-h">
      ${V.meals['waffle-fries']()}
      <span class="stamp" aria-hidden="true">Campaign<br>no.&nbsp;1</span>
      <div class="campaign-copy"><div><h2 id="camp-h">Keep the fries.</h2><p>Grilled chicken sandwich, small waffle fries, water. At Chick-fil-A.</p></div><a class="btn btn-primary" href="/chick-fil-a/?order=waffle-fries" data-campaign-go="chick-fil-a/waffle-fries" data-r="chick-fil-a">See the order</a></div>
    </section>
    ${pickers}
  </div>
</section>
<section class="band" id="how" aria-labelledby="how-h"><div class="wrap"><h2 class="sr-only" id="how-h">How SemiHealthy works</h2><blockquote>Keep what you love. <em>Tweak</em> what makes sense.</blockquote>
  <dl class="trio"><div><dt>Keep</dt><dd>The thing you came for stays on the tray. We don't negotiate with fries.</dd></div><div><dt>Tweak</dt><dd>One practical change you can say at the counter in five seconds.</dd></div><div><dt>Why</dt><dd>A plain reason: protein, fiber, a little less sugar. Never a lecture.</dd></div></dl></div></section>
<section class="wrap more" aria-labelledby="more-h"><div class="sec-h"><h2 id="more-h">Orders worth repeating.</h2><p>Copy one, say it at the counter, and save the ones that become your usual.</p></div><ul class="rows">${rows}</ul></section>
</main>${footer()}${dock()}${tail(data)}`;
}

function restaurantPage(r) {
  const data = dataFor(r);
  const url = `/${r.slug}/`;
  const jsonld = [
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'SemiHealthy', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: r.name, item: SITE + url }] },
    { '@context': 'https://schema.org', '@type': 'ItemList', name: `Healthier ${r.name} orders`, itemListElement: r.orders.map((o, i) => ({ '@type': 'ListItem', position: i + 1, name: `${o.craving}: ${o.items.map(qtyText).join(', ')}`, url: `${SITE}${url}?order=${o.id}` })) },
  ];
  return head({ title: r.seo.title, description: r.seo.description, canonical: url, jsonld })
  + `<body data-page="restaurant" data-slug="${r.slug}">${V.defs()}${header('r')}<main id="main">
<div class="wrap"><p class="crumbs"><a href="/">Restaurants</a> / ${esc(r.name)}</p>
<section class="r-hero" aria-labelledby="h1"><div><h1 class="h1" id="h1">${esc(r.name)}, <em>just a little</em> healthier.</h1><p class="lede">${esc(r.seo.intro)}</p></div><ul class="notes hide-m">${r.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul></section>
<section class="r-picker" data-scope aria-labelledby="ask"><h2 class="ask" id="ask" style="margin-top:0">What are you craving?</h2>${cravingButtons(r)}
${r.orders.map((o) => orderArticle(r, o, { headingTag: 'h2' })).join('')}<ul class="notes show-m" aria-label="Ordering notes">${r.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul></section></div>
<section class="all" aria-labelledby="all-h"><div class="wrap"><div class="sec-h"><h2 id="all-h">All five ${esc(r.name)} orders</h2><p>Every order keeps one thing you love and changes one thing you won't miss.</p></div>
<ol class="all-list">${r.orders.map((o) => `<li><span class="eyebrow">${esc(o.craving)}</span><h3>${esc(o.headline)}</h3><p>${esc(o.items.map(qtyText).join(', '))}.</p><p><strong>Tweak:</strong> ${esc(o.tweak)}</p><a href="?order=${o.id}" data-craving="${orderKey(r, o)}">Show this order</a></li>`).join('')}</ol></div></section>
<section class="wrap about" aria-label="About these orders"><div><h2>How we pick these</h2><p>We start with what people actually order at ${esc(r.name)} and keep the part they'd miss most. Then we make one change that's easy to say out loud and meaningfully better: more protein or fiber, less frying, or less added sugar. Smaller isn't automatically better, so we don't just shrink portions.</p></div>
<div><h2>A note on nutrition</h2><p>We only publish numbers after checking them against ${esc(r.name)}'s own nutrition guide. These recommendations aren't medical advice and aren't safe-for-allergy claims; check allergens with the restaurant.</p></div></section>
</main>${footer()}${dock()}${tail(data)}`;
}

function myOrders() {
  return head({ title: 'My usual orders | SemiHealthy', description: 'Your saved SemiHealthy orders, stored on this device.', canonical: '/my-orders/' }).replace('<meta name="theme-color"', '<meta name="robots" content="noindex"><meta name="theme-color"')
  + `<body data-page="mine">${V.defs()}${header('mine')}<main id="main" class="wrap mine"><h1 class="h1">My usual orders</h1><p class="lede">Saved on this device only. No account, nothing sent anywhere.</p>
<section class="usuals" data-usuals="full" aria-label="Saved orders"><ul></ul><p class="empty" data-empty>Nothing saved yet. Open any order and tap <strong>Save to my usuals</strong>; it'll be here next time, ready to copy. <a href="/#where">Pick a restaurant</a>.</p></section></main>${footer()}${dock()}${tail(dataFor(cfa))}`;
}

function notFound() {
  return head({ title: 'Not on the menu | SemiHealthy', description: 'This page does not exist.', canonical: '/404.html' }).replace('<meta name="theme-color"', '<meta name="robots" content="noindex"><meta name="theme-color"')
  + `<body data-page="404">${V.defs()}${header('404')}<main id="main" class="wrap mine"><h1 class="h1">That one's <em>not on the menu.</em></h1><p class="lede">The page you're looking for doesn't exist. Try picking a restaurant instead.</p><p style="margin-top:24px"><a class="btn btn-primary" href="/">Where are you eating today?</a></p></main>${footer()}${badge()}<p id="sh-live" class="sr-only" aria-live="polite"></p>${tail({})}`;
}
const htaccess = () => `# SemiHealthy ${ENV} build ${COMMIT}. Generated by site/build.mjs; edit there, not on the server.
Options -Indexes
DirectoryIndex index.html
DirectorySlash On
ErrorDocument 404 /404.html
<IfModule mod_rewrite.c>
RewriteEngine On
# Force HTTPS (also behind a proxy/CDN that sets X-Forwarded-Proto)
RewriteCond %{HTTPS} !=on
RewriteCond %{HTTP:X-Forwarded-Proto} !https
RewriteCond %{REQUEST_URI} !^/\\.well-known/
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [R=301,L]
# Never serve dotfiles or deploy metadata (except .well-known for SSL renewals)
RewriteRule (^|/)\\.(?!well-known/) - [F,L]
</IfModule>
<IfModule mod_headers.c>
Header always set X-Content-Type-Options "nosniff"
Header always set Referrer-Policy "strict-origin-when-cross-origin"
Header always set X-Frame-Options "SAMEORIGIN"
${ENV === 'preview' ? 'Header always set X-Robots-Tag "noindex, nofollow"\n' : ''}<FilesMatch "(^|/)(index\\.html|404\\.html|version\\.json)$">
Header set Cache-Control "no-cache"
</FilesMatch>
</IfModule>
<IfModule mod_deflate.c>
AddOutputFilterByType DEFLATE text/html text/css application/javascript image/svg+xml application/json text/plain application/xml
</IfModule>
<IfModule mod_expires.c>
ExpiresActive On
ExpiresByType font/woff2 "access plus 1 year"
ExpiresByType text/css "access plus 1 hour"
ExpiresByType application/javascript "access plus 1 hour"
</IfModule>
AddType font/woff2 .woff2
`;

// ---------- write ----------
fs.rmSync(DIST, { recursive: true, force: true });
const w = (p, s) => { fs.mkdirSync(path.dirname(path.join(DIST, p)), { recursive: true }); fs.writeFileSync(path.join(DIST, p), s); };
w('index.html', home());
w('chick-fil-a/index.html', restaurantPage(cfa));
w('my-orders/index.html', myOrders());
w('assets/styles.css', fs.readFileSync(path.join(ROOT, 'src/styles.css'), 'utf8') + V.css);
w('assets/app.js', fs.readFileSync(path.join(ROOT, 'src/app.js'), 'utf8'));
w('assets/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><circle cx="10" cy="10" r="9" fill="#FBF7EE"/><circle cx="10" cy="10" r="8" fill="none" stroke="#1D3A29" stroke-width="1.8"/><path d="M10,2 A8,8 0 0 0 10,18Z" fill="#1D3A29"/></svg>`);
w('robots.txt', ENV === 'preview' ? `# Preview environment. Pages carry X-Robots-Tag: noindex.\nUser-agent: *\nAllow: /\n` : `User-agent: *\nAllow: /\nDisallow: /my-orders/\nSitemap: ${SITE}/sitemap.xml\n`);
const today = SOURCE_DATE;
w('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/', '/chick-fil-a/'].map((u) => `<url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod></url>`).join('')}</urlset>\n`);
w('.htaccess', htaccess());
w('404.html', notFound());
w('version.json', JSON.stringify({ site: 'semihealthy', env: ENV, commit: COMMIT, dirty: DIRTY, sourceDate: SOURCE_DATE }, null, 2) + '\n');
fs.mkdirSync(path.join(DIST, 'assets/fonts'), { recursive: true });
for (const f of fs.readdirSync(path.join(ROOT, 'fonts'))) fs.copyFileSync(path.join(ROOT, 'fonts', f), path.join(DIST, 'assets/fonts', f));
console.log(`built ${ENV} ${COMMIT}${DIRTY ? ' (uncommitted changes)' : ''} -> ${DIST}`);
