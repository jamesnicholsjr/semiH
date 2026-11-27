// Concept B — "Keep the Fries": campaign-led, Graza/Oatly confidence, ink illustrations, color blocking.
import * as I from '../lib/illustrations.mjs';
import { restaurants, featured, saved } from '../lib/content.mjs';
import { page, searchIcon } from '../lib/page.mjs';

const T = { treatment: 'ink' };
const bands = [
  { bg: '#E04A2B', fg: '#FFF4DE', silo: '#16130E', crave: 'Keep the waffle fries. Keep the nuggets. Keep the sauce.' },
  { bg: '#17432F', fg: '#FFF4DE', silo: '#E04A2B', crave: 'Keep the macchiato. Keep the chai. Keep the cold brew.' },
  { bg: '#EADBC0', fg: '#16130E', silo: '#E04A2B', crave: 'Keep the hot dog. Keep the pizza. Keep the bake.' },
  { bg: '#A9C49A', fg: '#16130E', silo: '#17432F', crave: 'Keep the mac. Keep the fried chicken. Build the plate.' },
  { bg: '#F2A196', fg: '#16130E', silo: '#E04A2B', crave: 'Keep the queso. Keep the chips. Keep the burrito.' },
  { bg: '#16130E', fg: '#FFF4DE', silo: '#F5C443', crave: 'Keep the ShackBurger. Keep the shake. Keep the fries.' },
];

const css = `
:root{--honey:#F5C443;--paprika:#E04A2B;--basil:#17432F;--cream:#FFF4DE;--ink:#16130E;--sage:#A9C49A;--radish:#F2A196;--oat:#EADBC0;--gut:clamp(18px,3.2vw,48px)}
body{background:var(--cream);color:var(--ink);font:400 17px/1.5 'Schibsted Grotesk',system-ui,sans-serif}
.d{font-family:'Anybody',sans-serif}
.wrap{max-width:1440px;margin:0 auto;padding:0 var(--gut)}
.hero{background:var(--honey);overflow:hidden;border-bottom:3px solid var(--ink)}
.top{display:flex;align-items:center;justify-content:space-between;padding-block:20px}
.wm{display:flex;flex-direction:column;line-height:.8;text-decoration:none;font-family:'Anybody';text-transform:uppercase;letter-spacing:-.01em}
.wm .s{font-weight:300;font-stretch:150%;font-size:22px;letter-spacing:.04em}.wm .h{font-weight:900;font-stretch:80%;font-size:30px}
.nav{display:flex;gap:10px}
.pill{display:inline-flex;align-items:center;gap:8px;padding:11px 18px;border:2.5px solid var(--ink);border-radius:999px;font-weight:700;font-size:15px;text-decoration:none;background:var(--cream);min-height:46px}
.pill.ghost{background:transparent}
.pill .n{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--paprika);color:var(--cream);font-size:13px}
.hero-grid{display:grid;grid-template-columns:1.06fr 1fr;align-items:end;gap:0 24px;padding-top:clamp(12px,3vw,40px)}
h1{margin:0;font-family:'Anybody';text-transform:uppercase;font-weight:900;font-stretch:72%;font-size:clamp(68px,11.6vw,176px);line-height:.8;letter-spacing:-.015em}
h1 span{display:block}
h1 .lite{font-weight:200;font-stretch:130%;text-transform:none;font-size:.4em;letter-spacing:-.01em;line-height:1.15;margin:.18em 0 .02em}
.hero-art{position:relative;margin-right:calc(var(--gut) * -1);margin-bottom:-36px}
.hero-art .art{width:112%;max-width:none;margin-left:-6%}
.sticker{position:absolute;top:9%;right:8%;width:150px;height:150px;border-radius:50%;background:var(--paprika);color:var(--cream);display:grid;place-items:center;text-align:center;font:900 26px/.86 'Anybody';font-stretch:70%;text-transform:uppercase;transform:rotate(12deg);border:3px solid var(--ink);box-shadow:6px 6px 0 var(--ink)}
.search{display:grid;grid-template-columns:auto 1fr;gap:18px 28px;align-items:center;padding-block:clamp(28px,3.4vw,44px) clamp(32px,4vw,56px)}
.search label{font:800 clamp(24px,2.3vw,34px)/1 'Anybody';font-stretch:85%;text-transform:uppercase}
.sbox{display:flex;align-items:center;gap:14px;height:68px;padding:0 22px;background:var(--cream);border:3px solid var(--ink);box-shadow:6px 6px 0 var(--ink);max-width:760px}
.sbox input{all:unset;flex:1;font-size:20px;font-weight:500}.sbox input::placeholder{color:#6E6556}
.sbox kbd{font:700 13px 'Schibsted Grotesk';border:2px solid var(--ink);border-radius:6px;padding:2px 7px}
/* bands */
.board-h{display:flex;justify-content:space-between;align-items:end;gap:24px;padding-block:clamp(40px,5vw,72px) 24px}
.board-h h2{margin:0;font:900 clamp(44px,6vw,88px)/.85 'Anybody';font-stretch:72%;text-transform:uppercase}
.board-h p{margin:0;max-width:380px;font-weight:500}
.bands{list-style:none;margin:0;padding:0;border-top:3px solid var(--ink)}
.band{position:relative;display:grid;grid-template-columns:64px 1fr minmax(0,330px) 300px;align-items:center;gap:24px;min-height:178px;padding:0 var(--gut);background:var(--bg);color:var(--fg);text-decoration:none;border-bottom:3px solid var(--ink);--silo:var(--s)}
.band .no{font:700 18px 'Schibsted Grotesk';opacity:.8}
.band .nm{font:900 clamp(52px,7.4vw,112px)/.84 'Anybody';font-stretch:76%;text-transform:uppercase;letter-spacing:-.01em}
.band .cr{font-weight:500;font-size:16px;line-height:1.4}
.band .cr b{display:block;font:800 13px 'Schibsted Grotesk';letter-spacing:.1em;text-transform:uppercase;margin-bottom:6px;opacity:.75}
.band .ar{position:relative;height:178px}
.band .ar .art{position:absolute;right:0;bottom:-26px;height:210px;width:auto;max-width:300px;transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.band:hover .ar .art{transform:translateY(-8px) rotate(-3deg)}
.band:nth-child(even) .ar .art{bottom:auto;top:-22px}
/* manifesto */
.mani{padding-block:clamp(64px,9vw,140px)}
.mani p.big{margin:0;font:800 clamp(38px,5.4vw,84px)/.98 'Anybody';font-stretch:88%;letter-spacing:-.01em;max-width:20ch}
.mani .hl{background:var(--honey);box-decoration-break:clone;-webkit-box-decoration-break:clone;padding:0 .1em}
.mani .strike{text-decoration:line-through;text-decoration-thickness:.09em;text-decoration-color:var(--paprika)}
.mani .ico{display:inline-block;width:1.05em;vertical-align:-.12em}
.mani .ico .art{width:100%}
.fine{margin-top:36px;max-width:56ch;font-size:15px;border-top:2.5px solid var(--ink);padding-top:14px}
/* ticket */
.feat{background:var(--basil);color:var(--cream);border-block:3px solid var(--ink)}
.feat .wrap{display:grid;grid-template-columns:1fr 520px;gap:48px;align-items:center;padding-block:clamp(56px,7vw,104px)}
.feat h2{margin:0 0 18px;font:900 clamp(56px,7.6vw,120px)/.82 'Anybody';font-stretch:70%;text-transform:uppercase}
.feat h2 em{font-style:normal;color:var(--honey)}
.feat .lede{max-width:40ch;font-size:18px;color:#D8E2D4;margin:0 0 28px}
.feat .lede b{color:var(--cream)}
.feat-art{display:flex;gap:10px;align-items:flex-end}.feat-art .art{height:300px;width:auto}
.ticket{position:relative;background:var(--cream);color:var(--ink);padding:28px 30px 40px;border:3px solid var(--ink);box-shadow:10px 10px 0 var(--honey);transform:rotate(1.4deg)}
.ticket::after{content:"";position:absolute;left:-3px;right:-3px;bottom:-16px;height:16px;background:linear-gradient(-45deg,transparent 8px,var(--cream) 0) 0 0/16px 16px,linear-gradient(45deg,transparent 8px,var(--cream) 0) 0 0/16px 16px}
.t-head{display:flex;justify-content:space-between;font:700 13px 'Schibsted Grotesk';letter-spacing:.12em;text-transform:uppercase;border-bottom:2.5px dashed var(--ink);padding-bottom:12px;margin-bottom:12px}
.t-lines{list-style:none;margin:0 0 16px;padding:0;font:600 20px/1.35 'Schibsted Grotesk'}
.t-lines li{display:flex;gap:12px;padding:6px 0}.t-lines li::before{content:"1×";font-weight:800;color:var(--paprika)}
.t-ktw{display:grid;gap:10px;margin:0 0 22px;padding-top:14px;border-top:2.5px dashed var(--ink)}
.t-ktw div{display:grid;grid-template-columns:72px 1fr;gap:10px;font-size:15px}
.t-ktw dt{font:900 15px 'Anybody';font-stretch:80%;text-transform:uppercase}.t-ktw dd{margin:0}
.btns{display:flex;flex-wrap:wrap;gap:12px}
.btn{border:2.5px solid var(--ink);padding:13px 20px;font-weight:800;font-size:16px;min-height:50px;background:var(--honey);color:var(--ink);box-shadow:4px 4px 0 var(--ink)}
.btn.alt{background:var(--cream)}
/* usuals */
.usuals{padding-block:clamp(48px,6vw,88px)}
.usuals h2{margin:0 0 24px;font:900 clamp(40px,4.6vw,64px)/.85 'Anybody';font-stretch:72%;text-transform:uppercase}
.u-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr)) minmax(0,.7fr);gap:20px}
.u{border:3px solid var(--ink);padding:20px 22px;background:#fff9ec;display:grid;gap:8px;align-content:start}
.u .pl{font:800 12px 'Schibsted Grotesk';letter-spacing:.12em;text-transform:uppercase;color:var(--paprika)}
.u h3{margin:0;font:900 30px/.9 'Anybody';font-stretch:78%;text-transform:uppercase}
.u p{margin:0;font-size:15px}
.u .row{display:flex;gap:16px;margin-top:6px;font-weight:700;font-size:15px}.u .row a{text-underline-offset:3px}
.u.empty{border-style:dashed;background:transparent;align-content:center;font-weight:600}
.foot{background:var(--ink);color:var(--cream)}
.foot .wrap{padding-block:56px 36px}
.foot .big{margin:0 0 28px;font:900 clamp(72px,15vw,230px)/.8 'Anybody';font-stretch:66%;text-transform:uppercase;color:var(--honey);letter-spacing:-.01em}
.foot-row{display:flex;flex-wrap:wrap;justify-content:space-between;gap:16px 40px;font-size:14px;color:#CFC6B4;border-top:2px solid #3A342A;padding-top:18px}
.foot-row nav{display:flex;flex-wrap:wrap;gap:8px 20px}
@media (max-width:760px){
  .nav .ghost{display:none}
  .hero-grid{grid-template-columns:1fr}
  h1{font-size:clamp(64px,21vw,96px)}
  .hero-art{margin:6px -18px -20px}
  .hero-art .art{width:104%;margin-left:-2%}
  .sticker{width:104px;height:104px;font-size:19px;top:2%;right:6%}
  .search{grid-template-columns:1fr;gap:12px}
  .sbox{height:60px;box-shadow:4px 4px 0 var(--ink)}.sbox kbd{display:none}.sbox input{font-size:17px}
  .board-h{flex-direction:column;align-items:start}
  .band{grid-template-columns:1fr 112px;grid-template-areas:"nm ar" "cr ar";gap:6px 8px;min-height:150px;padding-block:20px}
  .band .no{display:none}.band .nm{grid-area:nm;font-size:44px;align-self:end}.band .cr{grid-area:cr;font-size:14px}.band .cr b{display:none}
  .band .ar{grid-area:ar;height:100%}.band .ar .art,.band:nth-child(even) .ar .art{height:auto;width:124px;max-height:132px;top:50%;bottom:auto;transform:translateY(-50%);right:-8px}
  .feat .wrap{grid-template-columns:1fr}.feat-art .art{height:190px}
  .ticket{padding:22px 20px 34px;transform:none}.t-lines{font-size:17px}
  .u-row{grid-template-columns:1fr}
}
`;

const bandHtml = restaurants.map((r, i) => {
  const b = bands[i];
  const art = I.single(r.art[0], r.art[1] || {}, { ...T, label: `${r.name} illustration`, pad: 14 });
  return `<li><a class="band" href="/${r.slug}" style="--bg:${b.bg};--fg:${b.fg};--s:${b.silo}"><span class="no">0${i + 1}</span><span class="nm">${r.short}</span><span class="cr"><b>5 cravings</b>${b.crave}</span><span class="ar">${art}</span></a></li>`;
}).join('');

const f = featured.macchiato;
const body = `
<header class="hero">
  <div class="wrap">
    <div class="top"><a class="wm" href="/" aria-label="SemiHealthy home"><span class="s">Semi</span><span class="h">Healthy</span></a>
      <nav class="nav" aria-label="Primary"><a class="pill ghost" href="#places">Places</a><a class="pill" href="/my-orders">My usuals <span class="n">2</span></a></nav></div>
    <div class="hero-grid">
      <h1><span>Eat what</span><span>you love.</span><span class="lite">just a little</span><span>healthier.</span></h1>
      <div class="hero-art" style="--silo:#E04A2B">${I.mealKeepTheFries({ ...T, shadow: { dx: 12, dy: 12 } })}<div class="sticker" aria-hidden="true">Keep<br>the<br>fries.</div></div>
    </div>
  </div>
</header>
<main>
  <div style="background:var(--honey);border-bottom:3px solid var(--ink)"><form class="wrap search" role="search" onsubmit="return false"><label for="q">Where are you<br>eating today?</label><div class="sbox">${searchIcon}<input id="q" type="search" placeholder="Try “Chipotle” or “fries”" autocomplete="off"><kbd>/</kbd></div></form></div>

  <section id="places" aria-labelledby="places-h">
    <div class="wrap board-h"><h2 id="places-h">Six places.<br>Thirty orders.</h2><p>Every order keeps the thing you came for. We just change one thing you won't miss.</p></div>
    <ol class="bands">${bandHtml}</ol>
  </section>

  <section class="wrap mani" aria-labelledby="mani-h">
    <h2 id="mani-h" class="sr-only">What we believe</h2>
    <p class="big">We will never tell you to skip the fries <span class="ico">${I.single('singleFry', {}, { ...T, label: 'Waffle fry', pad: 4, shadow: { dx: 4, dy: 4 } })}</span>. We'll suggest <span class="hl">grilled chicken next to them.</span> No <span class="strike">calorie math</span>. No <span class="strike">food guilt</span>. One tweak, said at the counter, then back to your day.</p>
    <p class="fine">We're food people, not doctors. If you have an allergy or a medical diet, the restaurant and your doctor outrank us. Nutrition numbers only appear once we've checked them against the restaurant's own published data.</p>
  </section>

  <section class="feat" aria-labelledby="feat-h">
    <div class="wrap">
      <div>
        <h2 id="feat-h">Same macchiato.<br><em>Fewer pumps.</em></h2>
        <p class="lede">At Starbucks, the drink you love already tastes like espresso and caramel. <b>The extra vanilla is mostly sugar you won't notice is gone.</b></p>
        <div class="feat-art" style="--silo:#F5C443">${I.mealMacchiato(T)}${I.single('milkshake', {}, { ...T, label: 'Vanilla milkshake' })}</div>
      </div>
      <article class="ticket" aria-label="Recommended Starbucks order">
        <div class="t-head"><span>${f.place}</span><span>Order 02 / 30</span></div>
        <ul class="t-lines">${f.order.map((l) => `<li>${l}</li>`).join('')}</ul>
        <dl class="t-ktw"><div><dt>Keep</dt><dd>${f.keep}</dd></div><div><dt>Tweak</dt><dd>${f.tweak}</dd></div><div><dt>Why</dt><dd>${f.why}</dd></div></dl>
        <div class="btns"><button class="btn">Copy my order</button><button class="btn alt">Save to my usuals</button></div>
      </article>
    </div>
  </section>

  <section class="wrap usuals" aria-labelledby="u-h">
    <h2 id="u-h">Your usuals</h2>
    <div class="u-row">${saved.map((s) => `<article class="u"><span class="pl">${s.place}</span><h3>${s.name}</h3><p>${s.line}</p><div class="row"><a href="#">Copy</a><a href="#">Open ${s.place}</a><a href="#">Remove</a></div></article>`).join('')}<div class="u empty">Save any order and it lives here, on this device. No account needed.</div></div>
  </section>
</main>
<footer class="foot"><div class="wrap"><p class="big" aria-hidden="true">Keep the fries.</p><div class="foot-row"><nav aria-label="Restaurants">${restaurants.map((r) => `<a href="/${r.slug}">${r.short}</a>`).join('')}</nav><p style="margin:0">SemiHealthyLife.com · General food suggestions, not medical advice.</p></div></div></footer>`;

export default () => page({ title: 'SemiHealthy — Keep the fries.', css, body });
