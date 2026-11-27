// Concept A — "The Field Guide": editorial, Sweetgreen-led art direction.
import * as I from '../lib/illustrations.mjs';
import { restaurants, featured, saved } from '../lib/content.mjs';
import { page, semiDot, searchIcon } from '../lib/page.mjs';

const T = { treatment: 'paper' };
const thumb = (r) => I.single(r.art[0], r.art[1] || {}, { ...T, label: `${r.name} illustration`, pad: 10 });
const ktw = (f) => `<dl class="ktw"><div><dt>Keep</dt><dd>${f.keep}</dd></div><div><dt>Tweak</dt><dd>${f.tweak}</dd></div><div><dt>Why</dt><dd>${f.why}</dd></div></dl>`;

const css = `
:root{--paper:#F3EBDC;--ivory:#FBF7EE;--basil:#1D3A29;--ink:#16221A;--sage:#B9CAA9;--sage-2:#E2E8D6;--honey:#E6AE3C;--paprika:#B9452A;--rule:rgba(29,58,41,.22);--muted:#4A5B4E;--gut:clamp(20px,3.4vw,56px)}
body{background:var(--paper);color:var(--ink);font:400 17px/1.55 'Instrument Sans',system-ui,sans-serif}
.serif{font-family:'Instrument Serif',Georgia,serif;font-weight:400}
.wrap{max-width:1440px;margin:0 auto;padding:0 var(--gut)}
/* header */
.top{display:flex;align-items:center;justify-content:space-between;padding:22px var(--gut);max-width:1440px;margin:0 auto}
.wm{display:flex;align-items:center;gap:8px;text-decoration:none;font:400 34px/1 'Instrument Serif',serif;letter-spacing:-.02em;color:var(--basil)}
.wm em{font-style:italic}.wm .semi-dot{width:20px;height:20px;margin-top:2px}
.nav{display:flex;gap:30px;font-size:15px;font-weight:500}.nav a{text-decoration:none}.nav .count{font-variant-numeric:tabular-nums;color:var(--paprika)}
.usual{border-block:1px solid var(--rule);background:var(--ivory)}
.usual .wrap{display:flex;gap:18px;align-items:center;padding-block:12px;font-size:15px}
.usual b{font-weight:600}.usual .line{color:var(--muted);flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.textbtn{background:none;border:0;padding:6px 0;font-weight:600;color:var(--basil);text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1.5px}
/* hero */
.hero{display:grid;grid-template-columns:1.08fr .92fr;gap:clamp(24px,4vw,72px);align-items:center;padding-block:clamp(36px,5vw,72px) clamp(40px,6vw,96px)}
.kicker{font-size:15px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--paprika);margin:0 0 22px}
h1{font:400 clamp(58px,8.6vw,132px)/.9 'Instrument Serif',serif;letter-spacing:-.025em;color:var(--basil);margin:0}
h1 em{font-style:italic;color:var(--paprika)}
.where{margin-top:clamp(32px,4vw,56px);max-width:620px}
.where label{display:block;font:400 clamp(28px,2.6vw,38px)/1.1 'Instrument Serif',serif;margin-bottom:14px}
.field{display:flex;align-items:center;gap:14px;border-bottom:2px solid var(--basil);padding:12px 2px}
.field input{all:unset;flex:1;font-size:19px;color:var(--ink)}.field input::placeholder{color:#6F7C70}
.quick{display:flex;flex-wrap:wrap;gap:8px 18px;margin-top:16px;font-size:15px;color:var(--muted)}
.quick a{font-weight:500;color:var(--ink);text-underline-offset:4px;text-decoration-color:var(--rule)}
.plate{margin:0;position:relative}
.dish{position:relative;aspect-ratio:1/1;border-radius:50%;background:var(--sage);box-shadow:inset 0 0 0 22px #C8D6BA,inset 0 0 0 23px rgba(29,58,41,.15)}
.dish .art{position:absolute;left:-6%;top:2%;width:112%}
.plate figcaption{display:grid;grid-template-columns:auto 1fr;gap:4px 18px;margin-top:22px;font-size:15px;color:var(--muted);border-top:1px solid var(--rule);padding-top:14px}
.plate-no{font-weight:600;letter-spacing:.12em;text-transform:uppercase;font-size:12px;color:var(--paprika);padding-top:6px}
.plate figcaption strong{display:block;font:400 30px/1.1 'Instrument Serif',serif;color:var(--basil)}
/* index */
.sec-head{display:grid;grid-template-columns:1.08fr .92fr;gap:72px;align-items:end;padding-bottom:28px;border-bottom:2px solid var(--basil)}
.sec-head h2{font:400 clamp(40px,5vw,72px)/.95 'Instrument Serif',serif;letter-spacing:-.02em;margin:0;color:var(--basil)}
.sec-head p{margin:0;max-width:440px;color:var(--muted)}
.places{list-style:none;margin:0 0 clamp(56px,8vw,120px);padding:0}
.places a{display:grid;grid-template-columns:72px minmax(0,1.15fr) minmax(0,1fr) 190px 32px;align-items:center;gap:24px;text-decoration:none;padding:14px 0;border-bottom:1px solid var(--rule);min-height:132px;transition:background .25s}
.places a:hover,.places a.is-hover{background:var(--sage-2)}
.places .no{font:400 22px/1 'Instrument Serif',serif;font-style:italic;color:var(--paprika);padding-left:8px}
.places .name{font:400 clamp(40px,4.4vw,66px)/1 'Instrument Serif',serif;letter-spacing:-.02em;color:var(--basil)}
.places .cravings{font-size:15px;color:var(--muted);line-height:1.6}
.places .thumb{height:118px;display:flex;align-items:center;justify-content:center}.places .thumb .art{max-height:118px;width:auto}
.places .go{font-size:26px;color:var(--basil)}
/* featured */
.featured{padding-bottom:clamp(56px,8vw,120px)}
.feat-grid{display:grid;grid-template-columns:1.45fr 1fr;gap:clamp(28px,4vw,72px);margin-top:44px}
.feat-main{display:grid;grid-template-columns:1fr 1fr;gap:40px;align-items:start}
.feat-art{background:var(--honey);border-radius:48% 48% 6px 6px / 38% 38% 6px 6px;padding:18% 6% 10%;display:flex;align-items:flex-end}
.eyebrow{font-size:12px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--paprika);margin:0 0 10px}
.feat-main h3{font:400 clamp(44px,4.4vw,64px)/.95 'Instrument Serif',serif;letter-spacing:-.02em;color:var(--basil);margin:0 0 20px}
.order{list-style:none;padding:0;margin:0 0 22px;font-weight:500}
.order li{padding:7px 0;border-bottom:1px dotted var(--rule)}
.ktw{margin:0 0 26px;display:grid;gap:12px}.ktw div{display:grid;grid-template-columns:64px 1fr;gap:12px;font-size:15px}
.ktw dt{font:italic 400 20px/1.2 'Instrument Serif',serif;color:var(--paprika)}.ktw dd{margin:0;color:var(--ink)}
.actions{display:flex;flex-wrap:wrap;gap:12px}
.btn{border:0;border-radius:999px;padding:14px 24px;font-weight:600;font-size:16px;min-height:48px}
.btn-primary{background:var(--basil);color:var(--ivory)}.btn-ghost{background:transparent;color:var(--basil);box-shadow:inset 0 0 0 1.5px var(--basil)}
.feat-side{display:grid;gap:0;align-content:start;border-top:2px solid var(--basil)}
.mini{display:grid;grid-template-columns:1fr 132px;gap:24px;padding:24px 0;border-bottom:1px solid var(--rule);align-items:center}
.mini h4{font:400 34px/1 'Instrument Serif',serif;color:var(--basil);margin:0 0 8px}
.mini p{margin:0 0 10px;font-size:15px;color:var(--muted)}
/* philosophy */
.philo{background:var(--basil);color:var(--ivory)}
.philo .wrap{padding-block:clamp(64px,9vw,128px)}
.philo blockquote{margin:0 0 clamp(48px,6vw,88px);font:400 clamp(46px,6.4vw,104px)/.95 'Instrument Serif',serif;letter-spacing:-.02em;max-width:17ch}
.philo blockquote em{color:var(--honey)}
.trio{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(24px,4vw,64px);border-top:1px solid rgba(251,247,238,.25);padding-top:36px}
.trio .spec{height:150px;display:flex;align-items:flex-end;margin-bottom:22px}.trio .spec .art{height:150px;width:auto}
.trio h3{font:italic 400 40px/1 'Instrument Serif',serif;margin:0 0 10px;color:var(--honey)}
.trio p{margin:0;color:#D5DDD0;max-width:34ch}
.fig{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#9FB39A;margin:-10px 0 18px}
/* footer */
.foot{padding-block:56px 40px}
.foot .big{font:400 clamp(64px,13vw,200px)/.85 'Instrument Serif',serif;letter-spacing:-.04em;color:var(--basil);margin:0 0 28px}
.foot .big em{font-style:italic}
.foot-row{display:flex;flex-wrap:wrap;gap:16px 48px;justify-content:space-between;border-top:1px solid var(--rule);padding-top:20px;font-size:14px;color:var(--muted)}
.foot-row nav{display:flex;flex-wrap:wrap;gap:8px 22px}
@media (max-width:760px){
  body{font-size:16px}
  .nav a:not(.mine){display:none}.wm{font-size:28px}
  .usual .wrap{flex-wrap:wrap;gap:4px 12px}.usual .line{flex-basis:100%;white-space:normal}.usual .textbtn{order:4}
  .hero{grid-template-columns:1fr;padding-top:28px}
  .plate{order:-1;width:92%;margin:0 auto}
  .plate figcaption{display:none}
  .sec-head{grid-template-columns:1fr;gap:14px}
  .places a{grid-template-columns:34px 1fr 92px;grid-template-areas:"no name thumb" "no cr thumb";gap:4px 12px;min-height:112px}
  .places .no{grid-area:no;align-self:start;padding:10px 0 0;font-size:18px}.places .name{grid-area:name;font-size:36px;align-self:end}
  .places .cravings{grid-area:cr;font-size:13.5px;line-height:1.45;align-self:start}.places .thumb{grid-area:thumb;height:84px}.places .thumb .art{max-height:84px}.places .go{display:none}
  .feat-grid,.feat-main{grid-template-columns:1fr}.feat-main{gap:24px}
  .mini{grid-template-columns:1fr 96px}
  .trio{grid-template-columns:1fr;gap:40px}
}
`;

const body = `
<header class="top" role="banner">
  <a class="wm" href="/" aria-label="SemiHealthy home"><span><em>Semi</em>Healthy</span>${semiDot()}</a>
  <nav class="nav" aria-label="Primary"><a href="#places">Restaurants</a><a href="#why">How it works</a><a class="mine" href="/my-orders">My usual orders <span class="count">(2)</span></a></nav>
</header>
<aside class="usual" aria-label="Your usual order"><div class="wrap"><span>Welcome back. Your usual at <b>Chick-fil-A</b></span><span class="line">${saved[0].line}</span><button class="textbtn">Copy order</button></div></aside>
<main>
<section class="wrap hero" aria-labelledby="h1">
  <div>
    <p class="kicker">Lunch, decided</p>
    <h1 id="h1">Eat what you love. <em>Just a little</em> healthier.</h1>
    <form class="where" role="search" onsubmit="return false">
      <label for="q">Where are you eating today?</label>
      <div class="field">${searchIcon}<input id="q" type="search" placeholder="Chick-fil-A, Starbucks, Costco…" autocomplete="off"></div>
      <div class="quick">${restaurants.map((r) => `<a href="/${r.slug}">${r.short}</a>`).join('')}</div>
    </form>
  </div>
  <figure class="plate">
    <div class="dish">${I.mealKeepTheFries(T)}</div>
    <figcaption><span class="plate-no">Plate 01</span><span><strong>Keep the fries.</strong>Grilled chicken sandwich, small waffle fries, water. At Chick-fil-A.</span></figcaption>
  </figure>
</section>

<section class="wrap" id="places" aria-labelledby="places-h">
  <div class="sec-head"><h2 id="places-h">Six places.<br>Five cravings each.</h2><p>Pick where you're eating. Tell us what you're craving. We hand you the exact order, with one small tweak and a plain reason why.</p></div>
  <ol class="places">${restaurants.map((r, i) => `<li><a href="/${r.slug}" class="${i === 0 ? 'is-hover' : ''}"><span class="no">0${i + 1}</span><span class="name">${r.name}</span><span class="cravings">${r.cravings.join(' · ')}</span><span class="thumb">${thumb(r)}</span><span class="go" aria-hidden="true">→</span></a></li>`).join('')}</ol>
</section>

<section class="wrap featured" aria-labelledby="feat-h">
  <div class="sec-head"><h2 id="feat-h">Orders worth repeating.</h2><p>Curated by place and craving. Copy one, say it at the counter, and save the ones that become your usual.</p></div>
  <div class="feat-grid">
    <article class="feat-main">
      <div class="feat-art">${I.mealQueso(T)}</div>
      <div><p class="eyebrow">${featured.queso.place}</p><h3>${featured.queso.headline}</h3>
        <ol class="order">${featured.queso.order.map((l) => `<li>${l}</li>`).join('')}</ol>${ktw(featured.queso)}
        <div class="actions"><button class="btn btn-primary">Copy my order</button><button class="btn btn-ghost">Save to my usuals</button></div></div>
    </article>
    <div class="feat-side">
      ${[['macchiato', I.mealMacchiato(T)], ['shack', I.mealShack(T)], ['fries', I.single('waffleFries', {}, { ...T, label: 'Waffle fries' })]].map(([k, art]) => `<article class="mini"><div><p class="eyebrow">${featured[k].place}</p><h4>${featured[k].headline}</h4><p>${featured[k].tweak}</p><a class="textbtn" href="#">See the order</a></div><div>${art}</div></article>`).join('')}
    </div>
  </div>
</section>

<section class="philo" id="why" aria-labelledby="why-h">
  <div class="wrap">
    <h2 id="why-h" class="sr-only">The SemiHealthy philosophy</h2>
    <blockquote>Keep what you love. <em>Tweak</em> what makes sense.</blockquote>
    <div class="trio">
      <div><div class="spec">${I.single('singleFry', {}, { ...T, label: 'A single waffle fry' })}</div><p class="fig">Fig. 1 — Waffle fry</p><h3>Keep</h3><p>The thing you came for stays on the tray. We don't negotiate with fries.</p></div>
      <div><div class="spec">${I.single('romaine', {}, { ...T, label: 'A romaine leaf' })}</div><p class="fig">Fig. 2 — Romaine</p><h3>Tweak</h3><p>One practical change you can say at the counter in five seconds.</p></div>
      <div><div class="spec">${I.single('beanPile', {}, { ...T, label: 'Black beans' })}</div><p class="fig">Fig. 3 — Black beans</p><h3>Why</h3><p>A plain reason: protein, fiber, a little less sugar. No lectures, no food guilt.</p></div>
    </div>
  </div>
</section>
</main>
<footer class="wrap foot">
  <p class="big" aria-hidden="true"><em>Semi</em>Healthy</p>
  <div class="foot-row"><nav aria-label="Restaurants">${restaurants.map((r) => `<a href="/${r.slug}">${r.short}</a>`).join('')}</nav><p style="margin:0;max-width:52ch">General food suggestions, not medical or allergy advice. Menus change; check with the restaurant.</p></div>
</footer>`;

export default () => page({ title: 'SemiHealthy — Eat what you love. Just a little healthier.', css, body });
