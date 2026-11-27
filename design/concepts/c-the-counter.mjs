// Concept C — "The Counter": product-led. The hero IS the ordering flow (Chipotle UX + Apple restraint).
import * as I from '../lib/illustrations.mjs';
import { restaurants, featured, saved } from '../lib/content.mjs';
import { page, semiDot } from '../lib/page.mjs';

const T = { treatment: 'render' };
const f = featured.fries;
const thumbs = { 'Chick-fil-A': I.single('sandwich', { variant: 'grilled' }, { ...T, label: '', pad: 8 }), Starbucks: I.single('icedCoffee', {}, { ...T, label: '', pad: 8 }) };

const css = `
:root{--basil:#10301F;--basil-2:#1B4632;--ivory:#F8F3E8;--oat:#EDE4D2;--sage:#C9D8BF;--sage-d:#9DB591;--terra:#C8613B;--honey:#EDB548;--ink:#0F1A14;--muted:#56635A;--gut:clamp(18px,3.2vw,48px)}
body{background:var(--ivory);color:var(--ink);font:400 17px/1.55 'Hanken Grotesk',system-ui,sans-serif}
.serif{font-family:'Young Serif',Georgia,serif;font-weight:400}
.wrap{max-width:1440px;margin:0 auto;padding:0 var(--gut)}
.hero{background:var(--basil);color:var(--ivory)}
.top{display:flex;justify-content:space-between;align-items:center;padding-block:22px}
.wm{display:flex;align-items:baseline;text-decoration:none;font:400 28px/1 'Young Serif',serif;letter-spacing:-.01em}
.wm .i{position:relative}.wm .semi-dot{position:absolute;width:13px;height:13px;left:50%;top:-3px;transform:translateX(-50%);color:var(--honey)}
.wm .dotless{font-family:'Young Serif'}
.nav{display:flex;gap:28px;font-weight:600;font-size:15px}.nav a{text-decoration:none;opacity:.88}.nav .b{display:inline-grid;place-items:center;min-width:22px;height:22px;border-radius:11px;background:var(--honey);color:var(--ink);font-size:12px;margin-left:6px}
.hero-grid{display:grid;grid-template-columns:minmax(0,.86fr) minmax(0,1.14fr);gap:clamp(28px,4vw,64px);padding-top:clamp(24px,4vw,56px);align-items:end}
h1{font:400 clamp(46px,5.6vw,84px)/1 'Young Serif',serif;letter-spacing:-.025em;margin:0 0 clamp(36px,4vw,56px)}
h1 span{color:var(--honey)}
.step{display:flex;align-items:center;gap:12px;font-size:13px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;margin:0 0 14px}
.step i{font-style:normal;display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;border:1.5px solid currentColor;font-size:12px;letter-spacing:0}
.places{list-style:none;margin:0 0 clamp(40px,5vw,72px);padding:0;border-top:1px solid rgba(248,243,232,.2)}
.places button{all:unset;box-sizing:border-box;cursor:pointer;width:100%;display:flex;justify-content:space-between;align-items:center;padding:15px 16px;border-bottom:1px solid rgba(248,243,232,.2);font:400 26px/1.1 'Young Serif',serif;transition:background .2s}
.places button small{font:500 14px 'Hanken Grotesk';opacity:.65}
.places button[aria-pressed=true]{background:var(--ivory);color:var(--basil);border-radius:4px}
.places button[aria-pressed=true] small{opacity:1;color:var(--terra);font-weight:700}
.counter{background:var(--ivory);color:var(--ink);border-radius:28px 28px 0 0;padding:clamp(22px,2.6vw,36px) clamp(22px,2.8vw,40px) clamp(28px,3vw,40px)}
.counter .step{color:var(--terra)}
.cq{font:400 clamp(28px,2.4vw,36px)/1.1 'Young Serif',serif;margin:0 0 18px;letter-spacing:-.01em}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:22px}
.chip{border:1.5px solid #C9C0AE;background:transparent;border-radius:999px;padding:10px 16px;font-weight:600;font-size:15px;min-height:44px;color:var(--ink)}
.chip[aria-pressed=true]{background:var(--basil);border-color:var(--basil);color:var(--ivory)}
.rec{display:grid;grid-template-columns:1.05fr 1fr;gap:28px;align-items:center;border-top:1px solid #DDD3C0;padding-top:24px}
.stage{background:var(--sage);border-radius:50% 50% 24px 24px / 42% 42% 24px 24px;padding:9% 3% 4%}
.rec h2{font:400 clamp(40px,3.6vw,54px)/1 'Young Serif',serif;letter-spacing:-.02em;margin:0 0 12px;color:var(--basil)}
.rec .ord{font-weight:600;font-size:17px;margin:0 0 18px}
.ktw{margin:0 0 22px;display:grid;gap:10px}.ktw div{display:grid;grid-template-columns:62px 1fr;gap:10px;font-size:15px;line-height:1.45}
.ktw dt{font-weight:800;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--terra);padding-top:3px}.ktw dd{margin:0}
.acts{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.btn{border:0;border-radius:14px;padding:14px 20px;font-weight:700;font-size:16px;min-height:50px}
.btn-p{background:var(--basil);color:var(--ivory)}.btn-s{background:var(--oat);color:var(--basil)}
.link{font-weight:700;font-size:15px;color:var(--basil);text-underline-offset:4px}
/* usuals */
.usuals{background:var(--oat)}
.usuals .wrap{padding-block:clamp(44px,5vw,72px);display:grid;grid-template-columns:.8fr 2fr;gap:40px;align-items:start}
.usuals h2,.story h2,.more h2{font:400 clamp(34px,3.6vw,52px)/1.02 'Young Serif',serif;letter-spacing:-.02em;margin:0 0 10px;color:var(--basil)}
.usuals p.sub{margin:0;color:var(--muted);max-width:32ch}
.u-list{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.u{display:grid;grid-template-columns:92px 1fr;gap:18px;align-items:center;background:var(--ivory);border-radius:20px;padding:18px 20px}
.u .th{background:var(--sage);border-radius:16px;padding:6px;aspect-ratio:1}
.u .pl{font-size:12px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--terra)}
.u h3{font:400 24px/1.1 'Young Serif',serif;margin:2px 0 4px;color:var(--basil)}
.u p{margin:0 0 10px;font-size:14px;color:var(--muted)}
.u .row{display:flex;gap:14px;font-size:14px;font-weight:700}.u .row a{color:var(--basil);text-underline-offset:3px}
/* story */
.story .wrap{padding-block:clamp(64px,9vw,136px);text-align:center}
.story h2{font-size:clamp(44px,5.4vw,80px);margin:0 auto 18px;max-width:16ch}
.story .lead{max-width:52ch;margin:0 auto clamp(36px,5vw,64px);color:var(--muted);font-size:19px}
.swap{display:grid;grid-template-columns:1fr auto 1fr;gap:clamp(12px,3vw,48px);align-items:center;max-width:1040px;margin:0 auto}
.swap figure{margin:0}.swap .was{opacity:.55;filter:saturate(.7)}
.swap figcaption{margin-top:14px;font-size:15px;font-weight:600}.swap .was figcaption{text-decoration:line-through;text-decoration-color:var(--terra)}
.swap .arrow{font:400 48px 'Young Serif';color:var(--terra)}
.stays{display:inline-flex;gap:10px;margin-top:36px;padding:10px 18px;border-radius:999px;background:var(--oat);font-weight:600;font-size:15px}
/* more */
.more .wrap{padding-bottom:clamp(64px,8vw,120px)}
.more-h{display:flex;justify-content:space-between;align-items:end;gap:20px;margin-bottom:28px}
.rail{display:grid;grid-template-columns:1.25fr 1fr 1fr;gap:18px}
.tile{border-radius:28px;padding:28px;display:flex;flex-direction:column;justify-content:space-between;min-height:460px;color:var(--ink)}
.tile .art{max-height:230px;width:auto;margin:0 auto 18px}
.tile .pl{font-size:12px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;opacity:.8}
.tile h3{font:400 34px/1.02 'Young Serif',serif;margin:6px 0 8px;letter-spacing:-.01em}
.tile p{margin:0;font-size:15px}
.t1{background:var(--terra);color:var(--ivory)}.t2{background:var(--honey)}.t3{background:var(--sage)}
.foot{background:var(--basil);color:var(--ivory)}
.foot .wrap{padding-block:48px 32px;display:flex;flex-wrap:wrap;justify-content:space-between;gap:24px;align-items:end}
.foot .tag{font:400 clamp(32px,4vw,56px)/1 'Young Serif';margin:0;max-width:16ch}
.foot nav{display:flex;flex-wrap:wrap;gap:8px 20px;font-size:14px;opacity:.85}
.foot small{display:block;width:100%;opacity:.65;border-top:1px solid rgba(248,243,232,.2);padding-top:16px}
@media (max-width:760px){
  .nav a:not(.mine){display:none}
  .hero-grid{grid-template-columns:minmax(0,1fr);gap:0}.hero-grid>*{min-width:0}
  h1{font-size:42px;margin-bottom:28px}
  .places{display:flex;gap:8px;overflow-x:auto;border:0;margin:0 calc(var(--gut) * -1) 24px;padding:0 var(--gut);scrollbar-width:none}
  .places li{flex:none}.places button{border:1.5px solid rgba(248,243,232,.35);border-radius:999px;padding:10px 16px;font:600 15px 'Hanken Grotesk';white-space:nowrap}
  .places button small{display:none}.places button[aria-pressed=true]{border-color:var(--ivory);border-radius:999px}
  .counter{margin:0 calc(var(--gut) * -1);border-radius:24px 24px 0 0}
  .chips{flex-wrap:nowrap;overflow-x:auto;margin-right:calc(var(--gut) * -1);scrollbar-width:none}.chip{white-space:nowrap}
  .rec{grid-template-columns:1fr}
  .usuals .wrap{grid-template-columns:1fr;gap:20px}.u-list{grid-template-columns:1fr}
  .story .lead{font-size:17px}.swap .arrow{font-size:30px}.swap figcaption{font-size:13px}
  .rail{grid-template-columns:1fr}.tile{min-height:0}
  .more-h{flex-direction:column;align-items:start}
}
`;

const body = `
<header class="hero">
  <div class="wrap">
    <div class="top"><a class="wm" href="/" aria-label="SemiHealthy home">sem<span class="i">ı${semiDot()}</span>healthy</a>
      <nav class="nav" aria-label="Primary"><a href="#places">Restaurants</a><a href="#how">How it works</a><a class="mine" href="/my-orders">My usual orders<span class="b">2</span></a></nav></div>
    <div class="hero-grid">
      <div>
        <h1>Eat what you love. <span>Just a little healthier.</span></h1>
        <p class="step" id="places"><i>1</i> Where are you eating today?</p>
        <ul class="places">${restaurants.map((r, i) => `<li><button aria-pressed="${i === 0}">${r.name}<small>${i === 0 ? 'Selected' : '5 orders'}</small></button></li>`).join('')}</ul>
      </div>
      <section class="counter" aria-labelledby="rec-h">
        <p class="step"><i>2</i> Chick-fil-A</p>
        <p class="cq">What are you craving?</p>
        <div class="chips" role="group" aria-label="Cravings">${['Keep the fries', 'Keep the fried chicken', 'Keep the nuggets', 'Keep the sauce', 'Keep the biscuit'].map((c, i) => `<button class="chip" aria-pressed="${i === 0}">${c}</button>`).join('')}</div>
        <div class="rec">
          <div class="stage">${I.mealKeepTheFries(T)}</div>
          <div>
            <h2 id="rec-h">${f.headline}</h2>
            <p class="ord">${f.order.join(', ')}.</p>
            <dl class="ktw"><div><dt>Keep</dt><dd>${f.keep}</dd></div><div><dt>Tweak</dt><dd>${f.tweak}</dd></div><div><dt>Why</dt><dd>${f.why}</dd></div></dl>
            <div class="acts"><button class="btn btn-p">Copy my order</button><button class="btn btn-s">Save to my usuals</button><a class="link" href="#">Nutrition details</a></div>
          </div>
        </div>
      </section>
    </div>
  </div>
</header>
<main>
  <section class="usuals" aria-labelledby="u-h"><div class="wrap">
    <div><h2 id="u-h">Your usuals</h2><p class="sub">Saved on this device. Copy one and you're ready before you reach the counter.</p></div>
    <div class="u-list">${saved.map((s) => `<article class="u"><div class="th">${thumbs[s.place]}</div><div><span class="pl">${s.place}</span><h3>${s.name}</h3><p>${s.line}</p><div class="row"><a href="#">Copy</a><a href="#">Open</a><a href="#">Remove</a></div></div></article>`).join('')}</div>
  </div></section>

  <section class="story" id="how" aria-labelledby="how-h"><div class="wrap">
    <h2 id="how-h">One craving. One tweak.</h2>
    <p class="lead">You pick the part of the meal you'd never give up. We change one thing you won't miss, and tell you why in a sentence.</p>
    <div class="swap">
      <figure class="was">${I.single('sandwich', { variant: 'fried' }, { ...T, label: 'Fried chicken sandwich' })}<figcaption>Breaded fillet</figcaption></figure>
      <span class="arrow" aria-hidden="true">→</span>
      <figure>${I.single('sandwich', { variant: 'grilled' }, { ...T, label: 'Grilled chicken sandwich' })}<figcaption>Grilled fillet</figcaption></figure>
    </div>
    <p class="stays">The fries, the sauce and the lunch break all stay.</p>
  </div></section>

  <section class="more" aria-labelledby="more-h"><div class="wrap">
    <div class="more-h"><h2 id="more-h">More orders worth repeating</h2><a class="link" href="#">See all six restaurants</a></div>
    <div class="rail">
      <article class="tile t1">${I.mealQueso(T)}<div><span class="pl">${featured.queso.place}</span><h3>${featured.queso.headline}</h3><p>${featured.queso.tweak}</p></div></article>
      <article class="tile t2">${I.mealMacchiato(T)}<div><span class="pl">${featured.macchiato.place}</span><h3>${featured.macchiato.headline}</h3><p>${featured.macchiato.tweak}</p></div></article>
      <article class="tile t3">${I.mealShack(T)}<div><span class="pl">${featured.shack.place}</span><h3>${featured.shack.headline}</h3><p>${featured.shack.tweak}</p></div></article>
    </div>
  </div></section>
</main>
<footer class="foot"><div class="wrap"><p class="tag">Keep what you love. Tweak what makes sense.</p><nav aria-label="Restaurants">${restaurants.map((r) => `<a href="/${r.slug}">${r.short}</a>`).join('')}</nav><small>General food suggestions, not medical or allergy advice. Menus change; check with the restaurant.</small></div></footer>`;

export default () => page({ title: 'SemiHealthy — What to order at the places you love', css, body });
