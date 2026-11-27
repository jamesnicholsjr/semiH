// SemiHealthy illustration library — modular SVG food components.
// Every component draws in its own local coordinate box and is composed with place().
// Class hooks let one drawing render in several treatments (paper / ink / render):
//   .f  base form (gets an outline in the ink treatment)
//   .sh shading planes     .hl highlights     .ln detail linework
//   .tx surface texture    .mk structural marks (grill marks, sauce) — always on
//   .cast ground shadow

export const C = {
  bun: '#E2A65A', bunSh: '#BE7D37', bunHi: '#F3CB8A',
  grain: '#B57A3F', grainSh: '#8E5A28', grainHi: '#CF9A5E', oat: '#F2DFB6',
  lettuce: '#8DB94F', lettuceSh: '#5D8B33', lettuceHi: '#BAD97F',
  tomato: '#DE4E36', tomatoSh: '#AE321F', tomatoIn: '#F28C6E',
  grilled: '#EBC48C', grilledSh: '#C68F52', mark: '#6A3B1C',
  fried: '#DC9C3E', friedSh: '#AE6C21', friedHi: '#F3C56E',
  pickle: '#A2B348', pickleSh: '#6E8226',
  fry: '#F2C04E', frySh: '#D59A2F', fryHole: '#B9741F', fryHi: '#FBDD8E',
  kraft: '#D8B889', kraftSh: '#B6905C', kraftIn: '#9E7746',
  glass: '#E2EEEC', water: '#BEDBD8', waterSh: '#98C3BF', ice: '#F8FCFB',
  lemon: '#F6D74B', rind: '#E1AC1E',
  coffee: '#6C3F27', latte: '#C08B5F', milk: '#ECD8BA',
  patty: '#6A3A24', pattySh: '#45241A', pattyHi: '#91573A',
  cheese: '#F4B62F', cheeseSh: '#D5911B',
  sausage: '#B5532F', sausageSh: '#843820', sausageHi: '#DE8B66', mustard: '#F3C431',
  crust: '#D79B50', crustSh: '#AE7234', mozz: '#F5D06C', mozzSh: '#E3AC40', pep: '#C2422D', pepSh: '#8E2B1D',
  rice: '#F5EFE1', riceSh: '#DCD1BA', bean: '#4E302A', beanHi: '#7C5347',
  guac: '#9DB84A', guacSh: '#748F37', salsa: '#D8452D', corn: '#F2C14E', chick: '#C88949', chickSh: '#9C622D',
  mac: '#F2BA3D', macSh: '#CF8F26', squash: '#E6873A', squashSh: '#BC6224', greens: '#5E8E3A', greensSh: '#3F6A26',
  cream: '#FFF8EC', creamSh: '#E8D6BB', shake: '#F2DEBC', shakeSh: '#DDBF92', cherry: '#C8312A',
  ceramic: '#EEE6D6', ceramicSh: '#CFC1A3', foil: '#DCD5C6', foilSh: '#B7AE9B',
  basil: '#1E3B2A', sage: '#A9C29C', straw: '#C9543A', strawHi: '#F6E7D2',
  avoSkin: '#34502A', avo: '#CFE08B', avoIn: '#A6C257', pit: '#7A4A2B',
};

// ---------- deterministic randomness + path helpers ----------
export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const r1 = (n) => Math.round(n * 10) / 10;

// Smooth closed (or open) curve through points (Catmull-Rom -> cubic Bezier)
export function smooth(pts, closed = true, k = 1) {
  const n = pts.length;
  const P = (i) => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
  let d = `M${r1(pts[0][0])},${r1(pts[0][1])}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6 * k, p1[1] + (p2[1] - p0[1]) / 6 * k];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6 * k, p2[1] - (p3[1] - p1[1]) / 6 * k];
    d += ` C${r1(c1[0])},${r1(c1[1])} ${r1(c2[0])},${r1(c2[1])} ${r1(p2[0])},${r1(p2[1])}`;
  }
  return d + (closed ? 'Z' : '');
}

// Organic blob around a center
export function blob(cx, cy, rx, ry, n = 10, jitter = 0.08, seed = 1, rot = 0) {
  const r = rng(seed);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rot;
    const j = 1 + (r() * 2 - 1) * jitter;
    pts.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]);
  }
  return smooth(pts, true);
}

let _uid = 0;
const uid = (p) => `${p}${++_uid}`;

// Scatter points inside an ellipse (rejection sampling)
function scatter(cx, cy, rx, ry, count, seed, filter = () => true) {
  const r = rng(seed); const out = []; let guard = 0;
  while (out.length < count && guard++ < count * 40) {
    const x = cx + (r() * 2 - 1) * rx, y = cy + (r() * 2 - 1) * ry;
    if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && filter(x, y)) out.push([x, y, r()]);
  }
  return out;
}

// ---------- shared defs (patterns, filters) — include once per page ----------
export function defs() {
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
  <pattern id="wf-holes" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <rect x="2" y="2" width="9" height="9" rx="2.4" fill="${C.fryHole}"/>
  </pattern>
  <filter id="grain" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="4" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 .08  0 0 0 0 .1  0 0 0 0 .06  0 0 0 -.55 .36" result="a"/>
    <feComposite in="a" in2="SourceGraphic" operator="in" result="g"/>
    <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="g"/></feMerge>
  </filter>
</defs></svg>`;
}

// ---------- building blocks ----------
function topBun({ x0 = 38, x1 = 302, top = 18, base = 118, color = C.grain, sh = C.grainSh, hi = C.grainHi, flecks = 'oat', seed = 3 } = {}) {
  const cx = (x0 + x1) / 2, w = (x1 - x0) / 2;
  let s = `<path class="f" fill="${color}" d="M${x0},${base} C${x0},${top + 22} ${cx - w * 0.45},${top} ${cx},${top} C${cx + w * 0.45},${top} ${x1},${top + 22} ${x1},${base} Q${x1},${base + 14} ${cx},${base + 16} Q${x0},${base + 14} ${x0},${base}Z"/>`;
  s += `<path class="sh" fill="${sh}" d="M${x0},${base - 6} Q${cx},${base + 20} ${x1},${base - 6} L${x1},${base} Q${x1},${base + 14} ${cx},${base + 16} Q${x0},${base + 14} ${x0},${base}Z"/>`;
  s += `<path class="sh" fill="${sh}" opacity=".45" d="M${x1 - 6},${base - 10} C${x1 - 4},${top + 40} ${cx + w * 0.5},${top + 8} ${cx + w * 0.15},${top + 2} C${cx + w * 0.55},${top + 18} ${x1 - 26},${top + 50} ${x1 - 22},${base - 4}Z"/>`;
  s += `<path class="hl" fill="${hi}" d="M${x0 + 30},${top + 58} C${x0 + 44},${top + 24} ${cx - w * 0.35},${top + 10} ${cx - 8},${top + 10} C${cx - w * 0.3},${top + 22} ${x0 + 60},${top + 38} ${x0 + 44},${top + 66}Z"/>`;
  const domeY = (x) => base - (base - top) * Math.sqrt(Math.max(0, 1 - ((x - cx) / (w * 1.02)) ** 2));
  if (flecks === 'oat') {
    for (const [x, y, k] of scatter(cx, (top + base) / 2, w * 0.82, (base - top) * 0.42, 34, seed, (x, y) => y > domeY(x) + 8 && y < base - 8)) {
      s += `<ellipse class="tx" cx="${r1(x)}" cy="${r1(y)}" rx="${r1(3 + k * 2)}" ry="1.8" transform="rotate(${r1(k * 160 - 80)} ${r1(x)} ${r1(y)})" fill="${C.oat}"/>`;
    }
  } else if (flecks === 'sesame') {
    for (const [x, y, k] of scatter(cx, (top + base) / 2, w * 0.8, (base - top) * 0.42, 26, seed, (x, y) => y > domeY(x) + 9 && y < base - 12)) {
      s += `<path class="tx" fill="#FBEBC6" d="M${r1(x)},${r1(y - 3.6)} q2.6,3.6 0,7.2 q-2.6,-3.6 0,-7.2Z" transform="rotate(${r1(k * 120 - 60)} ${r1(x)} ${r1(y)})"/>`;
    }
  } else if (flecks === 'gloss') {
    s += `<path class="hl" fill="#FFF1CF" opacity=".55" d="M${cx - 30},${top + 16} C${cx - 4},${top + 10} ${cx + 30},${top + 12} ${cx + 52},${top + 22} C${cx + 24},${top + 20} ${cx},${top + 20} ${cx - 30},${top + 24}Z"/>`;
  }
  return s;
}

function bottomBun({ x0 = 40, x1 = 300, y = 198, color = C.grain, sh = C.grainSh } = {}) {
  const cx = (x0 + x1) / 2;
  return `<path class="f" fill="${color}" d="M${x0},${y} Q${x0},${y + 38} ${cx},${y + 42} Q${x1},${y + 38} ${x1},${y} Q${x1},${y - 14} ${cx},${y - 16} Q${x0},${y - 14} ${x0},${y}Z"/>
  <path class="sh" fill="${sh}" d="M${x0 + 2},${y + 8} Q${x0 + 12},${y + 38} ${cx},${y + 42} Q${x1 - 12},${y + 38} ${x1 - 2},${y + 8} Q${x1 - 54},${y + 26} ${cx},${y + 27} Q${x0 + 54},${y + 26} ${x0 + 2},${y + 8}Z"/>`;
}

function lettuceFrill({ x0 = 24, x1 = 316, y = 186, sag = 10, depth = 15, n = 13, seed = 5 } = {}) {
  const r = rng(seed);
  const yf = (x) => y + sag * Math.sin(Math.PI * (x - x0) / (x1 - x0));
  const sc = (off, dep) => {
    let d = ''; const w = (x1 - x0) / n;
    for (let i = 0; i < n; i++) {
      const xa = x0 + i * w, xb = xa + w;
      d += ` Q${r1(xa + w / 2)},${r1(yf((xa + xb) / 2) + off + dep * (0.65 + 0.7 * r()))} ${r1(xb)},${r1(yf(xb) + off)}`;
    }
    return d;
  };
  const topEdge = ` L${x1},${y - 14} Q${(x0 + x1) / 2},${y - 28} ${x0},${y - 14}Z`;
  let s = `<path class="sh" fill="${C.lettuceSh}" d="M${x0 + 4},${yf(x0) + 5}${sc(5, depth)}${topEdge}"/>`;
  s += `<path class="f" fill="${C.lettuce}" d="M${x0},${yf(x0)}${sc(0, depth)}${topEdge}"/>`;
  s += `<path class="hl" fill="none" stroke="${C.lettuceHi}" stroke-width="3" stroke-linecap="round" d="M${x0 + 30},${y - 6} Q${(x0 + x1) / 2},${y - 14} ${x1 - 40},${y - 6}"/>`;
  for (let i = 0; i < 6; i++) {
    const xx = x0 + 30 + i * ((x1 - x0 - 60) / 5);
    s += `<path class="ln" fill="none" stroke="${C.lettuceSh}" stroke-width="1.6" stroke-linecap="round" d="M${r1(xx)},${r1(yf(xx) - 6)} q${r1(-4 + r() * 8)},${r1(8 + r() * 4)} ${r1(-2 + r() * 4)},${r1(14 + r() * 4)}"/>`;
  }
  return s;
}

function tomatoBand({ x0 = 48, x1 = 292, y = 170 } = {}) {
  const cx = (x0 + x1) / 2;
  let s = `<path class="f" fill="${C.tomato}" d="M${x0},${y} Q${cx},${y + 18} ${x1},${y} L${x1 + 2},${y + 11} Q${cx},${y + 30} ${x0 - 2},${y + 11}Z"/>`;
  s += `<path class="sh" fill="${C.tomatoSh}" d="M${x0 - 2},${y + 6} Q${cx},${y + 25} ${x1 + 2},${y + 6} L${x1 + 2},${y + 11} Q${cx},${y + 30} ${x0 - 2},${y + 11}Z"/>`;
  for (let i = 0; i < 7; i++) {
    const t = (i + 0.5) / 7; const x = x0 + (x1 - x0) * t; const yy = y + 4 + 16 * Math.sin(Math.PI * t) * 0.5;
    s += `<ellipse class="tx" cx="${r1(x)}" cy="${r1(yy + 3)}" rx="4" ry="2" fill="${C.tomatoIn}"/>`;
  }
  return s;
}

function grilledFillet({ seed = 11 } = {}) {
  const id = uid('gf');
  const body = 'M34,150 C28,128 84,116 170,118 C258,116 314,130 306,152 C300,172 250,180 170,180 C92,180 40,172 34,150Z';
  let s = `<path class="f" fill="${C.grilled}" d="${body}"/>`;
  s += `<path class="sh" fill="${C.grilledSh}" d="M36,156 C50,170 100,178 170,178 C244,178 296,170 304,156 C300,172 250,180 170,180 C92,180 42,172 36,156Z"/>`;
  s += `<clipPath id="${id}"><path d="${body}"/></clipPath><g clip-path="url(#${id})">`;
  const r = rng(seed);
  for (let x = 70; x <= 300; x += 30) {
    s += `<path class="mk" fill="none" stroke="${C.mark}" stroke-width="6.5" stroke-linecap="round" opacity=".85" d="M${x},${121 + r() * 3} Q${x - 10},${138} ${x - 24},${158 + r() * 4}"/>`;
  }
  s += `</g>`;
  s += `<path class="hl" fill="#E9BA82" opacity=".7" d="M70,132 C110,122 170,121 214,124 C170,128 116,130 76,140Z"/>`;
  return s;
}

function friedFillet({ seed = 21 } = {}) {
  const r = rng(seed);
  const pts = [];
  const n = 46;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const j = 1 + (r() * 2 - 1) * 0.05 + (i % 2 ? 0.035 : -0.02);
    pts.push([170 + Math.cos(a) * 152 * j, 156 + Math.sin(a) * 40 * j]);
  }
  const body = smooth(pts, true);
  let s = `<path class="f" fill="${C.fried}" d="${body}"/>`;
  s += `<path class="sh" fill="${C.friedSh}" d="M22,162 C50,186 110,194 170,194 C236,194 292,186 318,162 C306,190 240,198 170,198 C100,198 34,190 22,162Z"/>`;
  for (const [x, y, k] of scatter(170, 150, 130, 26, 30, seed + 2)) {
    s += `<path class="hl" fill="${C.friedHi}" d="${blob(x, y, 9 + k * 10, 4 + k * 4, 7, 0.3, Math.floor(k * 999))}"/>`;
  }
  for (const [x, y, k] of scatter(170, 152, 132, 24, 22, seed + 5)) {
    s += `<path class="tx" fill="${C.friedSh}" opacity=".7" d="${blob(x, y, 3 + k * 4, 1.6 + k * 1.6, 6, 0.3, Math.floor(k * 777))}"/>`;
  }
  return s;
}

function pickles(y = 120) {
  let s = '';
  for (const [x, rot] of [[96, -8], [176, 4], [250, 9]]) {
    s += `<g transform="rotate(${rot} ${x} ${y})"><ellipse class="f" fill="${C.pickle}" cx="${x}" cy="${y}" rx="30" ry="9"/>
    <ellipse class="sh" fill="${C.pickleSh}" cx="${x}" cy="${y + 3}" rx="28" ry="5" opacity=".55"/>
    <path class="ln" fill="none" stroke="${C.pickleSh}" stroke-width="1.4" d="M${x - 18},${y - 2} q18,-5 36,0"/></g>`;
  }
  return s;
}

// ---------- components ----------
// Each returns { w, h, svg }

export function sandwich({ variant = 'grilled' } = {}) {
  let s = `<ellipse class="cast" cx="170" cy="244" rx="150" ry="13"/>`;
  if (variant === 'grilled') {
    s += bottomBun({});
    s += lettuceFrill({});
    s += tomatoBand({});
    s += `<g class="swap swap-fillet" data-state="grilled">${grilledFillet()}</g>`;
    s += topBun({});
  } else {
    s += bottomBun({ color: C.bun, sh: C.bunSh });
    s += `<g class="swap swap-fillet" data-state="fried">${friedFillet()}</g>`;
    s += pickles(116);
    s += topBun({ color: C.bun, sh: C.bunSh, hi: C.bunHi, flecks: 'gloss', top: 14, base: 106 });
  }
  return { w: 340, h: 262, svg: s };
}

export function burger() {
  let s = `<ellipse class="cast" cx="170" cy="286" rx="150" ry="13"/>`;
  s += bottomBun({ y: 240, color: C.bun, sh: C.bunSh });
  // patty
  const pb = 'M30,200 C26,178 80,170 170,170 C262,170 316,178 310,200 C316,226 262,236 170,236 C78,236 24,226 30,200Z';
  s += `<path class="f" fill="${C.patty}" d="${pb}"/>`;
  s += `<path class="sh" fill="${C.pattySh}" d="M30,206 C40,226 90,236 170,236 C252,236 302,226 310,206 C308,232 252,242 170,242 C88,242 32,232 30,206Z"/>`;
  for (const [x, y, k] of scatter(170, 204, 130, 22, 40, 41)) {
    s += `<circle class="tx" cx="${r1(x)}" cy="${r1(y)}" r="${r1(1.4 + k * 2.2)}" fill="${k > 0.5 ? C.pattyHi : C.pattySh}"/>`;
  }
  // cheese with drips
  s += `<path class="f" fill="${C.cheese}" d="M28,176 L312,176 L318,186 Q290,190 282,196 Q276,226 266,226 Q256,224 254,198 Q210,204 168,204 Q150,204 146,228 Q140,246 130,244 Q120,240 120,204 Q74,200 52,196 Q46,214 38,212 Q30,208 30,190Z"/>`;
  s += `<path class="sh" fill="${C.cheeseSh}" d="M30,188 Q100,204 168,204 Q232,204 318,186 L316,192 Q240,208 168,208 Q96,208 30,194Z" opacity=".8"/>`;
  s += tomatoBand({ x0: 50, x1: 290, y: 158 });
  s += lettuceFrill({ y: 162, sag: 8, depth: 13, seed: 9 });
  s += topBun({ top: 16, base: 140, color: C.bun, sh: C.bunSh, hi: C.bunHi, flecks: 'sesame', seed: 8 });
  return { w: 340, h: 300, svg: s };
}

export function waffleFry(x, y, rot, sc = 1, seed = 1) {
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${sc})">
  <path class="f" fill="${C.fry}" d="${blob(0, 0, 40, 31, 11, 0.07, seed)}"/>
  <path class="sh" fill="${C.frySh}" d="M-39,5 Q-30,30 0,32 Q30,30 39,5 Q24,22 0,23 Q-24,22 -39,5Z"/>
  <ellipse class="tx" fill="url(#wf-holes)" cx="0" cy="-1" rx="29" ry="21" opacity=".92"/>
  <path class="hl" fill="none" stroke="${C.fryHi}" stroke-width="4" stroke-linecap="round" d="M-27,-17 Q-6,-28 18,-23"/>
  </g>`;
}

export function waffleFries() {
  let s = `<ellipse class="cast" cx="150" cy="292" rx="112" ry="11"/>`;
  // inner back wall
  s += `<path class="f" fill="${C.kraftIn}" d="M44,112 Q150,92 256,112 L262,140 Q150,120 38,140Z"/>`;
  const fries = [[84, 96, -58, 1.05, 2], [150, 70, -82, 1.12, 3], [214, 92, 62, 1.05, 4], [116, 118, -20, 1.12, 6], [190, 122, 16, 1.1, 7]];
  for (const f of fries) s += waffleFry(...f);
  // front of carton
  s += `<path class="f" fill="${C.kraft}" d="M30,128 Q150,158 270,128 L242,284 Q150,300 58,284Z"/>`;
  s += `<path class="sh" fill="${C.kraftSh}" d="M226,140 Q250,136 270,128 L242,284 Q230,287 214,289Z" opacity=".75"/>`;
  s += `<path class="mk" fill="${C.sage}" d="M41,188 Q150,214 259,188 L254,218 Q150,244 46,218Z"/>`;
  s += `<path class="mk" fill="${C.basil}" opacity=".85" d="M46,224 Q150,250 253,224 L252,230 Q150,256 47,230Z"/>`;
  s += `<path class="hl" fill="#F0D8AE" opacity=".7" d="M44,142 Q60,148 76,150 L82,272 Q70,270 62,268Z"/>`;
  s += `<path class="ln" fill="none" stroke="${C.kraftSh}" stroke-width="2" stroke-linecap="round" d="M30,128 Q150,158 270,128"/>`;
  return { w: 300, h: 304, svg: s };
}

export function water() {
  const id = uid('wg');
  let s = `<ellipse class="cast" cx="80" cy="252" rx="66" ry="9"/>`;
  // straw behind
  s += `<g transform="rotate(9 104 120)"><rect class="f" x="97" y="-34" width="14" height="230" rx="3" fill="${C.straw}"/>
    <path class="tx" fill="${C.strawHi}" d="M97,-24 l14,-9 v10 l-14,9Z M97,6 l14,-9 v10 l-14,9Z M97,36 l14,-9 v10 l-14,9Z"/></g>`;
  const glass = 'M10,22 L24,244 A56,9 0 0 0 136,244 L150,22Z';
  s += `<path class="f" fill="${C.glass}" fill-opacity=".92" d="${glass}"/>`;
  s += `<clipPath id="${id}"><path d="${glass}"/></clipPath><g clip-path="url(#${id})">`;
  s += `<path fill="${C.water}" d="M0,64 L160,64 L160,260 L0,260Z"/>`;
  s += `<ellipse fill="#D3E9E7" cx="80" cy="64" rx="70" ry="10"/>`;
  s += `<path class="sh" fill="${C.waterSh}" d="M118,64 L160,64 L160,260 L108,260Z" opacity=".7"/>`;
  s += `<rect fill="${C.ice}" opacity=".55" x="46" y="118" width="32" height="28" rx="6" transform="rotate(18 62 132)"/>`;
  s += `<g transform="rotate(-14 96 92)"><circle class="f" cx="96" cy="92" r="24" fill="${C.rind}"/><circle cx="96" cy="92" r="19" fill="${C.lemon}"/>
    <path class="ln" fill="none" stroke="#F8EBA6" stroke-width="2" d="M96,74 V110 M78,92 H114 M83,79 L109,105 M109,79 L83,105"/></g>`;
  s += `</g>`;
  s += `<rect class="f" fill="${C.ice}" opacity=".9" x="36" y="44" width="34" height="30" rx="7" transform="rotate(-14 53 59)"/>`;
  s += `<rect class="f" fill="${C.ice}" opacity=".85" x="82" y="50" width="30" height="27" rx="7" transform="rotate(11 97 63)"/>`;
  s += `<path class="hl" fill="#FFFFFF" opacity=".75" d="M22,40 L34,226 L41,226 L30,40Z"/>`;
  s += `<path class="hl" fill="#FFFFFF" opacity=".5" d="M128,40 L120,214 L124,214 L134,40Z"/>`;
  s += `<ellipse class="f" fill="none" stroke="#FFFFFF" stroke-width="3" opacity=".9" cx="80" cy="22" rx="70" ry="11"/>`;
  return { w: 160, h: 264, svg: s };
}

export function icedCoffee() {
  const id = uid('ic');
  let s = `<ellipse class="cast" cx="85" cy="296" rx="64" ry="9"/>`;
  s += `<g transform="rotate(-7 92 60)"><rect class="f" x="86" y="-40" width="13" height="190" rx="3" fill="${C.basil}"/></g>`;
  const cup = 'M14,48 L33,286 A52,8 0 0 0 137,286 L156,48Z';
  s += `<path class="f" fill="${C.glass}" fill-opacity=".9" d="${cup}"/>`;
  s += `<clipPath id="${id}"><path d="${cup}"/></clipPath><g clip-path="url(#${id})">`;
  s += `<path fill="${C.coffee}" d="M0,150 Q40,140 85,152 Q130,164 170,148 L170,300 L0,300Z"/>`;
  s += `<path fill="${C.latte}" d="M0,70 L170,70 L170,150 Q130,166 85,154 Q40,140 0,152Z"/>`;
  s += `<path class="tx" fill="${C.milk}" opacity=".85" d="M10,96 C40,84 60,112 92,100 C120,90 140,104 162,96 L162,108 C138,118 118,104 92,114 C62,126 40,100 10,112Z"/>`;
  s += `<path class="tx" fill="${C.coffee}" opacity=".35" d="M0,186 C40,176 60,200 100,190 C130,182 150,192 170,186 L170,196 C150,204 130,194 100,202 C60,212 40,188 0,198Z"/>`;
  s += `<rect fill="${C.ice}" opacity=".5" x="40" y="96" width="30" height="26" rx="6" transform="rotate(14 55 109)"/>`;
  s += `<rect fill="${C.ice}" opacity=".45" x="88" y="116" width="28" height="25" rx="6" transform="rotate(-10 102 128)"/>`;
  s += `<path class="sh" fill="#000" opacity=".1" d="M124,48 L170,48 L170,300 L116,300Z"/>`;
  s += `</g>`;
  s += `<rect class="f" fill="${C.ice}" opacity=".85" x="34" y="64" width="34" height="30" rx="7" transform="rotate(-12 51 79)"/>`;
  s += `<rect class="f" fill="${C.ice}" opacity=".8" x="92" y="66" width="32" height="28" rx="7" transform="rotate(9 108 80)"/>`;
  // flat lid
  s += `<path class="f" fill="#F4F2EC" fill-opacity=".9" d="M6,48 Q6,36 85,34 Q164,36 164,48 Q164,60 85,62 Q6,60 6,48Z"/>`;
  s += `<path class="sh" fill="#D6D2C6" opacity=".7" d="M6,48 Q85,64 164,48 Q164,60 85,62 Q6,60 6,48Z"/>`;
  s += `<path class="hl" fill="#FFFFFF" opacity=".7" d="M26,72 L42,270 L48,270 L34,72Z"/>`;
  return { w: 170, h: 306, svg: s };
}

export function hotDog() {
  let s = `<ellipse class="cast" cx="180" cy="146" rx="160" ry="11"/>`;
  s += `<path class="f" fill="${C.bun}" d="M48,86 Q46,42 86,42 L274,42 Q314,42 312,86Z"/>`;
  s += `<path class="sh" fill="${C.bunSh}" opacity=".5" d="M60,84 Q60,58 88,56 L272,56 Q300,58 300,84Z"/>`;
  s += `<path class="f" fill="${C.sausage}" d="M34,56 L326,56 Q350,56 350,75 Q350,94 326,94 L34,94 Q10,94 10,75 Q10,56 34,56Z"/>`;
  s += `<path class="sh" fill="${C.sausageSh}" d="M16,84 Q20,94 34,94 L326,94 Q340,94 346,84Z"/>`;
  s += `<path class="hl" fill="${C.sausageHi}" d="M40,62 L318,62 Q330,62 330,67 L40,67 Q30,67 30,64Z"/>`;
  let z = 'M46,70'; for (let i = 0; i < 14; i++) z += ` L${58 + i * 19},${i % 2 ? 72 : 60}`;
  s += `<path class="mk" fill="none" stroke="${C.mustard}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" d="${z}"/>`;
  for (const [x, y] of [[90, 80], [130, 76], [170, 82], [214, 78], [262, 82], [300, 76]]) s += `<rect class="tx" x="${x}" y="${y}" width="6" height="5" rx="1.5" fill="${C.lettuce}" transform="rotate(${x % 40} ${x} ${y})"/>`;
  s += `<path class="f" fill="${C.bun}" d="M44,84 Q44,136 92,138 L268,138 Q316,136 316,84 Q180,104 44,84Z"/>`;
  s += `<path class="sh" fill="${C.bunSh}" d="M46,104 Q56,136 92,138 L268,138 Q306,136 314,104 Q298,124 268,126 L92,126 Q60,124 46,104Z"/>`;
  s += `<path class="hl" fill="${C.bunHi}" d="M80,104 Q180,114 282,104 L280,110 Q180,120 82,110Z" opacity=".8"/>`;
  return { w: 360, h: 158, svg: s };
}

export function pizzaSlice() {
  let s = `<ellipse class="cast" cx="140" cy="292" rx="70" ry="8"/>`;
  s += `<path class="sh" fill="${C.crustSh}" d="M240,62 L136,284 L142,288 L248,66Z"/>`;
  s += `<path class="f" fill="${C.mozz}" d="M20,60 Q130,24 240,60 L136,284 Q130,292 124,284Z"/>`;
  s += `<path class="sh" fill="${C.mozzSh}" opacity=".7" d="M200,70 Q220,64 240,60 L136,284 Q150,200 200,70Z"/>`;
  s += `<path class="mk" fill="${C.pep}" opacity=".55" d="M22,64 Q130,30 238,64 L232,76 Q130,44 28,76Z"/>`;
  for (const [x, y, r] of [[86, 96, 19], [160, 92, 18], [122, 148, 17], [168, 160, 13], [96, 196, 12], [138, 222, 11]]) {
    s += `<circle class="f" cx="${x}" cy="${y}" r="${r}" fill="${C.pep}"/><path class="sh" fill="${C.pepSh}" d="M${x - r},${y} A${r},${r} 0 0 0 ${x + r},${y} A${r},${r * 0.55} 0 0 1 ${x - r},${y}Z"/>`;
    s += `<circle class="hl" cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.22}" fill="#E07A5F"/>`;
  }
  s += `<path class="f" fill="${C.crust}" d="M12,48 Q130,4 248,48 L242,66 Q130,30 18,66Z"/>`;
  s += `<path class="hl" fill="#ECBE7E" d="M40,40 Q130,12 220,40 L218,44 Q130,18 42,44Z"/>`;
  for (let i = 0; i < 7; i++) s += `<ellipse class="tx" cx="${44 + i * 28}" cy="${38 - Math.sin(i / 6 * Math.PI) * 14}" rx="4" ry="2" fill="${C.crustSh}" opacity=".6"/>`;
  s += `<path class="f" fill="${C.mozz}" d="M120,270 Q118,296 126,300 Q134,296 132,272Z"/>`;
  return { w: 260, h: 304, svg: s };
}

// Bowl contents are modular mounds
function mound(kind, cx, cy, w, h, seed) {
  const base = blob(cx, cy, w, h, 9, 0.12, seed);
  const tex = (n, fn) => scatter(cx, cy - h * 0.1, w * 0.82, h * 0.7, n, seed + 7).map(fn).join('');
  const map = {
    rice: [C.rice, C.riceSh, () => tex(26, ([x, y, k]) => `<ellipse class="tx" cx="${r1(x)}" cy="${r1(y)}" rx="4.4" ry="1.8" transform="rotate(${r1(k * 180)} ${r1(x)} ${r1(y)})" fill="#FFFFFF"/><ellipse class="tx" cx="${r1(x + 2)}" cy="${r1(y + 2)}" rx="4" ry="1.4" transform="rotate(${r1(k * 180)} ${r1(x)} ${r1(y)})" fill="${C.riceSh}" opacity=".6"/>`)],
    beans: [C.bean, '#2F1C18', () => tex(18, ([x, y, k]) => `<ellipse class="tx" cx="${r1(x)}" cy="${r1(y)}" rx="6" ry="3.8" transform="rotate(${r1(k * 180)} ${r1(x)} ${r1(y)})" fill="#3A221E"/><ellipse class="tx" cx="${r1(x - 1.5)}" cy="${r1(y - 1.2)}" rx="2.2" ry="1" fill="${C.beanHi}"/>`)],
    chicken: [C.chick, C.chickSh, () => tex(9, ([x, y, k]) => `<rect class="tx" x="${r1(x - 9)}" y="${r1(y - 7)}" width="18" height="14" rx="3.5" transform="rotate(${r1(k * 60 - 30)} ${r1(x)} ${r1(y)})" fill="${k > 0.5 ? '#D9A066' : C.chick}"/><path class="mk" d="M${r1(x - 6)},${r1(y + 1)} l10,-5" stroke="${C.mark}" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>`)],
    guac: [C.guac, C.guacSh, () => tex(14, ([x, y, k]) => `<circle class="tx" cx="${r1(x)}" cy="${r1(y)}" r="${r1(1.5 + k * 2.5)}" fill="${k > 0.5 ? '#C3D774' : C.guacSh}"/>`)],
    salsa: [C.salsa, '#A93220', () => tex(16, ([x, y, k]) => `<rect class="tx" x="${r1(x)}" y="${r1(y)}" width="6" height="6" rx="1.4" fill="${k > 0.7 ? '#FFFFFF' : k > 0.45 ? C.lettuce : '#F07A5E'}" transform="rotate(${r1(k * 90)} ${r1(x)} ${r1(y)})"/>`)],
    lettuce: [C.lettuce, C.lettuceSh, () => tex(12, ([x, y, k]) => `<path class="tx" d="M${r1(x - 10)},${r1(y)} q10,${r1(-5 + k * 4)} 20,0" stroke="${k > 0.5 ? C.lettuceHi : C.lettuceSh}" stroke-width="3" fill="none" stroke-linecap="round"/>`)],
    corn: [C.corn, '#D39D2C', () => tex(20, ([x, y]) => `<rect class="tx" x="${r1(x)}" y="${r1(y)}" width="5" height="4.4" rx="1.4" fill="#F8D978"/>`)],
    greens: [C.greens, C.greensSh, () => tex(10, ([x, y, k]) => `<path class="tx" fill="${k > 0.5 ? '#79A94C' : C.greensSh}" d="${blob(x, y, 9, 5, 6, 0.3, Math.floor(k * 1000))}"/>`)],
    squash: [C.squash, C.squashSh, () => tex(9, ([x, y, k]) => `<rect class="tx" x="${r1(x - 7)}" y="${r1(y - 6)}" width="14" height="12" rx="3" transform="rotate(${r1(k * 70)} ${r1(x)} ${r1(y)})" fill="${k > 0.5 ? '#F2A35A' : C.squash}"/>`)],
    mac: [C.mac, C.macSh, () => tex(16, ([x, y, k]) => `<path class="tx" d="M${r1(x - 6)},${r1(y)} a6,5 0 0 1 12,0" transform="rotate(${r1(k * 180)} ${r1(x)} ${r1(y)})" stroke="${k > 0.5 ? '#F8D27A' : C.macSh}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`)],
    potato: ['#F1E3C3', '#D6C29A', () => tex(4, ([x, y]) => `<path class="tx" d="M${r1(x - 10)},${r1(y)} q10,-6 20,0" stroke="#D6C29A" stroke-width="2" fill="none"/>`) + `<ellipse class="mk" cx="${cx}" cy="${cy - h * 0.25}" rx="${w * 0.22}" ry="${h * 0.14}" fill="#F7D57A"/>`],
  };
  const [fill, sh, texFn] = map[kind];
  return `<g><path class="f" fill="${fill}" d="${base}"/><path class="sh" fill="${sh}" opacity=".5" d="M${cx - w},${cy + h * 0.1} Q${cx},${cy + h * 1.3} ${cx + w},${cy + h * 0.1} Q${cx},${cy + h * 0.75} ${cx - w},${cy + h * 0.1}Z"/>${texFn()}</g>`;
}

export function bowl({ contents = 'chipotle', vessel = 'foil' } = {}) {
  const id = uid('bw');
  const V = vessel === 'foil' ? [C.foil, C.foilSh, '#EEE9DE'] : vessel === 'terracotta' ? ['#C8653F', '#9E4728', '#E08C66'] : [C.ceramic, C.ceramicSh, '#FAF6EE'];
  let s = `<ellipse class="cast" cx="170" cy="210" rx="150" ry="13"/>`;
  s += `<path class="f" fill="${V[0]}" d="M14,84 Q22,196 170,204 Q318,196 326,84Z"/>`;
  s += `<path class="sh" fill="${V[1]}" d="M240,96 Q300,96 326,84 Q318,196 170,204 Q256,180 240,96Z" opacity=".8"/>`;
  s += `<ellipse class="f" fill="${V[1]}" cx="170" cy="84" rx="156" ry="50"/>`;
  s += `<clipPath id="${id}"><path d="M14,84 A156,50 0 0 0 326,84 L326,-60 L14,-60Z"/></clipPath><g clip-path="url(#${id})">`;
  const sets = {
    chipotle: [['rice', 88, 74, 82, 38, 1], ['beans', 192, 58, 74, 30, 2], ['chicken', 268, 78, 66, 34, 3], ['lettuce', 104, 112, 76, 26, 4], ['corn', 266, 116, 54, 22, 5], ['salsa', 190, 116, 58, 24, 6], ['guac', 170, 84, 46, 28, 7]],
    hotbar: [['greens', 92, 72, 84, 38, 11], ['squash', 206, 58, 70, 30, 12], ['chicken', 270, 84, 62, 34, 13], ['mac', 128, 114, 76, 26, 14], ['potato', 230, 114, 64, 24, 15]],
    queso: [['rice', 90, 74, 82, 36, 21], ['beans', 200, 58, 74, 30, 22], ['chicken', 266, 84, 64, 34, 23], ['lettuce', 120, 114, 78, 24, 24], ['salsa', 236, 116, 58, 22, 25]],
  };
  s += `<ellipse cx="170" cy="86" rx="150" ry="46" fill="${contents === 'hotbar' ? C.greensSh : C.riceSh}"/>`;
  for (const m of sets[contents]) s += mound(...m);
  if (contents === 'queso') s += `<path class="f" fill="#EFCB7C" d="M96,76 C120,62 160,70 186,64 C214,58 246,66 250,80 C254,92 232,96 222,104 C216,112 212,124 204,122 C196,120 198,106 186,104 C170,102 160,112 150,110 C138,108 144,96 128,94 C108,92 84,90 96,76Z"/><path class="hl" fill="#FAE3AE" d="M118,76 C140,70 170,74 196,70 C210,68 226,72 230,78 C206,78 180,82 150,84 C134,85 120,82 118,76Z"/>`;
  s += `</g>`;
  s += `<path class="f" fill="none" stroke="${V[2]}" stroke-width="5" d="M14,84 A156,50 0 0 0 326,84"/>`;
  s += `<path class="hl" fill="${V[2]}" opacity=".6" d="M30,112 Q44,166 110,190 Q60,160 46,116Z"/>`;
  return { w: 340, h: 224, svg: s };
}

export function milkshake() {
  let s = `<ellipse class="cast" cx="85" cy="316" rx="58" ry="8"/>`;
  s += `<g transform="rotate(10 112 60)"><rect class="f" x="104" y="-30" width="15" height="170" rx="3" fill="${C.straw}"/>
    <path class="tx" fill="${C.strawHi}" d="M104,-20 l15,-9 v10 l-15,9Z M104,10 l15,-9 v10 l-15,9Z M104,40 l15,-9 v10 l-15,9Z"/></g>`;
  s += `<path class="f" fill="${C.glass}" fill-opacity=".9" d="M20,92 C24,180 50,246 52,282 L118,282 C120,246 146,180 150,92Z"/>`;
  s += `<path fill="${C.shake}" d="M26,104 C30,180 54,244 56,276 L114,276 C116,244 140,180 144,104Z"/>`;
  s += `<path class="sh" fill="${C.shakeSh}" d="M120,104 L144,104 C140,180 116,244 114,276 L100,276 C108,220 122,160 120,104Z"/>`;
  s += `<path class="f" fill="${C.glass}" d="M52,282 L118,282 L112,298 L58,298Z"/><ellipse class="f" fill="${C.glass}" cx="85" cy="304" rx="46" ry="9"/>`;
  s += `<path class="hl" fill="#FFFFFF" opacity=".75" d="M32,104 C36,170 52,224 58,262 L63,262 C56,220 42,168 39,104Z"/>`;
  // whipped cream
  s += `<path class="f" fill="${C.cream}" d="M14,96 C10,76 34,70 44,72 C44,56 66,50 78,56 C84,40 104,40 110,54 C126,50 146,62 140,78 C158,80 160,98 150,104 C110,112 54,112 14,96Z"/>`;
  s += `<path class="sh" fill="${C.creamSh}" d="M20,98 C60,106 110,106 150,100 C148,108 110,114 80,113 C50,112 26,108 20,98Z M50,80 C70,86 100,86 128,80 C110,92 70,92 50,80Z"/>`;
  s += `<path class="f" fill="${C.cream}" d="M48,60 C50,40 70,30 84,36 C92,22 112,28 112,44 C122,50 118,64 106,66 C88,72 62,72 48,60Z"/>`;
  s += `<path class="sh" fill="${C.creamSh}" d="M54,62 C72,68 96,68 112,60 C104,70 70,72 54,62Z"/>`;
  s += `<path class="ln" fill="none" stroke="#5E8C34" stroke-width="3" stroke-linecap="round" d="M88,22 Q92,6 106,-2"/>`;
  s += `<circle class="f" cx="86" cy="28" r="13" fill="${C.cherry}"/><circle class="hl" cx="81" cy="23" r="4" fill="#F07A6A"/>`;
  return { w: 170, h: 320, svg: s };
}

// ---------- specimens (single ingredients) ----------
export function avocado() {
  let s = `<path class="f" fill="${C.avoSkin}" d="M60,10 C90,8 108,40 112,70 C118,112 96,140 60,140 C24,140 2,112 8,70 C12,40 30,12 60,10Z"/>`;
  s += `<path class="f" fill="${C.avo}" d="M60,20 C84,18 100,46 102,72 C106,108 88,130 60,130 C32,130 14,108 18,72 C20,46 36,22 60,20Z"/>`;
  s += `<path class="sh" fill="${C.avoIn}" d="M60,34 C80,34 92,60 92,80 C92,108 78,122 60,122 C42,122 28,108 28,80 C28,60 40,34 60,34Z" opacity=".6"/>`;
  s += `<circle class="f" cx="60" cy="88" r="22" fill="${C.pit}"/><circle class="hl" cx="52" cy="80" r="7" fill="#A8704A"/>`;
  return { w: 120, h: 150, svg: s };
}
export function lemonWheel() {
  let s = `<circle class="f" cx="60" cy="60" r="52" fill="${C.rind}"/><circle cx="60" cy="60" r="45" fill="#FBEFB5"/>`;
  for (let i = 0; i < 9; i++) {
    const a0 = (i / 9) * Math.PI * 2 + 0.05, a1 = ((i + 1) / 9) * Math.PI * 2 - 0.05;
    s += `<path class="f" fill="${C.lemon}" d="M${r1(60 + Math.cos(a0) * 6)},${r1(60 + Math.sin(a0) * 6)} L${r1(60 + Math.cos(a0) * 40)},${r1(60 + Math.sin(a0) * 40)} A40,40 0 0 1 ${r1(60 + Math.cos(a1) * 40)},${r1(60 + Math.sin(a1) * 40)} Z"/>`;
  }
  s += `<circle cx="60" cy="60" r="5" fill="#FBEFB5"/>`;
  return { w: 120, h: 120, svg: s };
}
export function tomatoWhole() {
  let s = `<path class="f" fill="${C.tomato}" d="M60,24 C96,20 116,48 112,80 C108,114 84,130 60,130 C36,130 12,114 8,80 C4,48 24,20 60,24Z"/>`;
  s += `<path class="sh" fill="${C.tomatoSh}" d="M98,46 C114,70 110,110 76,126 C96,104 104,76 98,46Z"/>`;
  s += `<ellipse class="hl" cx="38" cy="56" rx="10" ry="16" transform="rotate(30 38 56)" fill="#F08A70"/>`;
  s += `<path class="f" fill="${C.lettuceSh}" d="M60,30 L46,16 L58,24 L56,8 L64,24 L76,12 L68,28 L84,30 L66,34Z"/>`;
  return { w: 120, h: 136, svg: s };
}
export function romaine() {
  let s = `<path class="f" fill="${C.lettuce}" d="M60,140 C30,120 10,80 20,44 C28,18 46,6 62,6 C80,8 98,24 102,52 C108,90 88,124 60,140Z"/>`;
  s += `<path class="sh" fill="${C.lettuceSh}" d="M62,6 C80,8 98,24 102,52 C108,90 88,124 60,140 C80,110 92,70 62,6Z" opacity=".55"/>`;
  s += `<path class="ln" fill="none" stroke="${C.lettuceHi}" stroke-width="4" stroke-linecap="round" d="M60,138 C58,100 58,60 60,16"/>`;
  for (let i = 0; i < 5; i++) s += `<path class="ln" fill="none" stroke="${C.lettuceHi}" stroke-width="2" stroke-linecap="round" d="M60,${120 - i * 20} q${i % 2 ? 26 : -26},-8 ${i % 2 ? 34 : -34},-22"/><path class="ln" fill="none" stroke="${C.lettuceHi}" stroke-width="2" stroke-linecap="round" d="M60,${112 - i * 20} q${i % 2 ? -24 : 24},-8 ${i % 2 ? -30 : 30},-20"/>`;
  return { w: 120, h: 146, svg: s };
}
export function beanPile() {
  let s = '';
  const r = rng(77);
  for (let i = 0; i < 16; i++) {
    const x = 20 + r() * 80, y = 60 + r() * 40 - Math.max(0, 30 - Math.abs(x - 60)) * 0.8;
    s += `<ellipse class="f" cx="${r1(x)}" cy="${r1(y)}" rx="12" ry="7.5" transform="rotate(${r1(r() * 180)} ${r1(x)} ${r1(y)})" fill="${C.bean}"/><ellipse class="hl" cx="${r1(x - 3)}" cy="${r1(y - 2)}" rx="4" ry="1.6" fill="${C.beanHi}"/>`;
  }
  return { w: 120, h: 120, svg: s };
}
export function singleFry() {
  return { w: 120, h: 100, svg: waffleFry(60, 50, -14, 1.3, 9) };
}
export function grilledPiece() {
  const g = grilledFillet();
  return { w: 340, h: 200, svg: `<g transform="translate(0,-100)">${g}</g>` };
}

// ---------- composition ----------
export const library = { sandwich, burger, waffleFries, water, icedCoffee, hotDog, pizzaSlice, bowl, milkshake, avocado, lemonWheel, tomatoWhole, romaine, beanPile, singleFry };

export function place(comp, x, y, scale = 1, extra = '') {
  return `<g transform="translate(${x},${y}) scale(${scale})" ${extra}>${comp.svg}</g>`;
}

// Treatment: 'paper' | 'ink' | 'render'.  For ink, a silhouette offset shadow is rendered beneath.
export function art(inner, { w, h, label, treatment = 'paper', className = '', shadow = { dx: 10, dy: 10 } } = {}) {
  const silo = treatment === 'ink' ? `<g class="silo" transform="translate(${shadow.dx},${shadow.dy})" aria-hidden="true">${inner}</g>` : '';
  return `<svg class="art art-${treatment} ${className}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}" preserveAspectRatio="xMidYMid meet">${silo}<g class="body">${inner}</g></svg>`;
}

export function single(name, opts = {}, artOpts = {}) {
  const c = library[name](opts);
  const pad = artOpts.pad ?? 16;
  return art(place(c, pad, pad), { w: c.w + pad * 2, h: c.h + pad * 2, ...artOpts });
}

// Hero meal: grilled sandwich + waffle fries + water, as one composition
export function mealKeepTheFries(artOpts = {}) {
  const inner = place(water(), 70, 40, 1.12) + place(waffleFries(), 330, 92, 1.0) + place(sandwich({ variant: artOpts.variant || 'grilled' }), 120, 250, 1.12);
  return art(inner, { w: 660, h: 560, label: 'Grilled chicken sandwich, small waffle fries and a glass of water with lemon', ...artOpts });
}
export function mealQueso(artOpts = {}) {
  const inner = place(bowl({ contents: 'queso', vessel: 'foil' }), 20, 70, 1.25);
  return art(inner, { w: 470, h: 360, label: 'Burrito bowl with chicken, rice, beans, lettuce, salsa and queso', ...artOpts });
}
export function mealMacchiato(artOpts = {}) {
  return art(place(icedCoffee(), 20, 20, 1), { w: 210, h: 346, label: 'Iced caramel macchiato', ...artOpts });
}
export function mealShack(artOpts = {}) {
  const inner = place(milkshake(), 330, 10, 0.95) + place(burger(), 20, 70, 1.05);
  return art(inner, { w: 520, h: 400, label: 'Burger with lettuce and tomato beside a vanilla milkshake', ...artOpts });
}
