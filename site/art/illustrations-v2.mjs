// SemiHealthy illustration system v2 — "print edition".
// Technique: flat base colour printed slightly off-register from a tinted contour line,
// halftone shading for form, hand-placed highlights, and a light paper grain.
// One consistent light source (upper left), one perspective (three-quarter, ~20° above).
// v1 (lib/illustrations.mjs) is preserved untouched for comparison.

// ---------- helpers ----------
export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const n1 = (v) => Math.round(v * 10) / 10;
export function smooth(pts, closed = true, k = 1) {
  const n = pts.length; const P = (i) => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
  let d = `M${n1(pts[0][0])},${n1(pts[0][1])}`; const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    d += ` C${n1(p1[0] + (p2[0] - p0[0]) / 6 * k)},${n1(p1[1] + (p2[1] - p0[1]) / 6 * k)} ${n1(p2[0] - (p3[0] - p1[0]) / 6 * k)},${n1(p2[1] - (p3[1] - p1[1]) / 6 * k)} ${n1(p2[0])},${n1(p2[1])}`;
  }
  return d + (closed ? 'Z' : '');
}
export function blob(cx, cy, rx, ry, n = 10, jit = 0.08, seed = 1, rot = 0) {
  const r = rng(seed); const pts = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + rot; const j = 1 + (r() * 2 - 1) * jit; pts.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]); }
  return smooth(pts);
}
// craggy outline: many small bumps (fried breading)
function craggy(cx, cy, rx, ry, n, amp, seed) {
  const r = rng(seed); const pts = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; const j = 1 + (r() * 2 - 1) * amp + (i % 2 ? amp * 0.6 : -amp * 0.3); pts.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]); }
  return smooth(pts, true, 0.85);
}
function scatter(cx, cy, rx, ry, count, seed, ok = () => true) {
  const r = rng(seed); const out = []; let g = 0;
  while (out.length < count && g++ < count * 60) { const x = cx + (r() * 2 - 1) * rx, y = cy + (r() * 2 - 1) * ry; if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && ok(x, y)) out.push([x, y, r()]); }
  return out;
}
let _id = 0; const uid = (p) => `${p}${++_id}`;

// ---------- materials: base / shade / highlight / line ----------
export const M = {
  brioche: { b: '#E3A452', s: '#B87232', h: '#F7D493', l: '#7C4618' },
  grain: { b: '#C98F4E', s: '#9A622C', h: '#E8BE84', l: '#6A3F17' },
  crumb: { b: '#F3DDAE', s: '#DDBE85', h: '#FBF0D4', l: '#B58A4C' },
  fried: { b: '#DC9A3C', s: '#A9661F', h: '#F6CD78', l: '#744012' },
  grilled: { b: '#EECB98', s: '#CC975C', h: '#FBE8C8', l: '#8A5527' },
  char: { b: '#5E3517', l: '#3D200B' },
  pickle: { b: '#A3AE4A', s: '#6E7C26', h: '#D3DA8A', l: '#4A5517' },
  lettuce: { b: '#89B84B', s: '#5B8C2F', h: '#C3E08C', l: '#3B6519' },
  tomato: { b: '#DE4B31', s: '#AA2F1B', h: '#F59A7F', l: '#7A1F10' },
  fry: { b: '#F0BE4E', s: '#C88A27', h: '#FCE29E', l: '#8C5814' },
  carton: { b: '#C9452C', s: '#9A2F1C', h: '#E77457', l: '#651B0E' },
  paper: { b: '#F8F3E9', s: '#E2D7C2', h: '#FFFFFF', l: '#9A8B70' },
  kraft: { b: '#D4B183', s: '#AF8A59', h: '#EBD3AE', l: '#7C5C32' },
  foil: { b: '#D9D6CF', s: '#A9A49A', h: '#F7F6F2', l: '#7F7A71' },
  glass: { b: '#E6F0EE', s: '#BFD5D2', h: '#FFFFFF', l: '#86A5A1' },
  water: { b: '#C6E0DD', s: '#9CC6C2', h: '#EAF5F3', l: '#6E9893' },
  tea: { b: '#B9672D', s: '#86461B', h: '#DE9C60', l: '#5E2E0E' },
  coffee: { b: '#6B3E25', s: '#4A2816', h: '#A06A47', l: '#2F180B' },
  milk: { b: '#F1E4CF', s: '#D8C3A1', h: '#FFFFFF', l: '#9C8562' },
  caramel: { b: '#D4892E', s: '#A4611A', h: '#F2BD6E', l: '#6E3D0C' },
  sauce: { b: '#E89A3A', s: '#BE6E1C', h: '#FAD08A', l: '#844511' },
  biscuit: { b: '#E9B86C', s: '#BE8241', h: '#F8DDA8', l: '#86521F' },
  orange: { b: '#F39A3B', s: '#CB6E1B', h: '#FCC67F', l: '#8A4410' },
  berry: { b: '#D73A3A', s: '#A3232A', h: '#F2827A', l: '#6E1418' },
  blue: { b: '#46508A', s: '#2D3463', h: '#8A93C4', l: '#1E2347' },
  apple: { b: '#F4EBC2', s: '#DCCB8D', h: '#FFFBEA', l: '#A6945A' },
  greens: { b: '#6E9F3D', s: '#47742A', h: '#A8CF72', l: '#2E5315' },
  cheese: { b: '#F3B43A', s: '#CF8E1C', h: '#FAD88A', l: '#8A5A0C' },
  patty: { b: '#6C3B24', s: '#45241A', h: '#9A5C3C', l: '#2E140A' },
  sausage: { b: '#B8532F', s: '#86391F', h: '#E28E68', l: '#5A2312' },
  mustard: { b: '#F2C230', s: '#C89A16', h: '#FBE07C', l: '#8A6A08' },
  rice: { b: '#F5EFE2', s: '#DCD0B7', h: '#FFFFFF', l: '#A99B7C' },
  bean: { b: '#4E302A', s: '#2F1C18', h: '#80584A', l: '#1E100C' },
  chicken: { b: '#CC8E4E', s: '#9C622D', h: '#E8B57C', l: '#6A3E16' },
  salsa: { b: '#D8452D', s: '#A62F1C', h: '#F2826A', l: '#6E1C0E' },
  guac: { b: '#9EBA4B', s: '#748F36', h: '#C9DC85', l: '#4C6019' },
  mac: { b: '#F2BA3D', s: '#CB8E25', h: '#FADB8A', l: '#8C5A10' },
  squash: { b: '#E6883A', s: '#B95F23', h: '#F6B477', l: '#7E3A10' },
  tortilla: { b: '#EFD9AA', s: '#D2B47C', h: '#FBEED2', l: '#9C7E48' },
  potatoBun: { b: '#EDBD5E', s: '#C58B33', h: '#FAE0A0', l: '#82521A' },
  straw: { b: '#1E3B2A', s: '#122619', h: '#3F6A50', l: '#0B170F' },
};

const OFF = 'translate(1.7 1.3)';
// Shape: off-register fill + tinted contour.
function S(d, m, o = {}) {
  const fill = o.fill ?? m.b;
  const fa = `${o.op != null ? ` opacity="${o.op}"` : ''}${o.fo != null ? ` fill-opacity="${o.fo}"` : ''}`;
  return `<path class="f" d="${d}" fill="${fill}" transform="${o.noOff ? '' : OFF}"${fa}/>` + (o.line === false ? '' : `<path class="ol" d="${d}" fill="none" stroke="${o.lc ?? m.l}"${o.lo ? ` stroke-opacity="${o.lo}"` : ''}/>`);
}
// Shade: flat shade tone + halftone dots over it
function SH(d, m, op = 0.55, dense = false) { return `<path class="sh" d="${d}" fill="${m.s}" opacity="${op}"/><path class="ht" d="${d}" fill="url(#${dense ? 'ht2' : 'ht1'})"/>`; }
function HL(d, m, op = 1) { return `<path class="hl" d="${d}" fill="${m.h}" opacity="${op}"/>`; }
function LN(d, color, w = 1.3, op = 1) { return `<path class="ln" d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`; }

// ---------- shared defs ----------
export function defs() {
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
<pattern id="ht1" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><circle cx="2.5" cy="2.5" r=".95" fill="#2A190C" fill-opacity=".34"/></pattern>
<pattern id="ht2" width="4.4" height="4.4" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><circle cx="2.2" cy="2.2" r="1.3" fill="#2A190C" fill-opacity=".4"/></pattern>
<pattern id="htg" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><circle cx="3" cy="3" r="1.5" fill="#16221A" fill-opacity=".22"/></pattern>
<pattern id="wf2" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect x="2.2" y="2.2" width="7.6" height="7.6" rx="2.4" fill="#BC7A20"/><path d="M2.6,3 h6.4" stroke="#8C5814" stroke-width="1" opacity=".55"/></pattern>
<pattern id="crumbp" width="9" height="8" patternUnits="userSpaceOnUse"><ellipse cx="2" cy="2" rx="1.2" ry=".7" fill="#C9A267" opacity=".7"/><ellipse cx="6.4" cy="5.6" rx=".9" ry=".6" fill="#C9A267" opacity=".6"/></pattern>
<filter id="grain2" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="2" seed="7" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .1  0 0 0 0 .08  0 0 0 0 .05  0 0 0 -.32 .19" result="a"/><feComposite in="a" in2="SourceGraphic" operator="in" result="g"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="g"/></feMerge></filter>
</defs></svg>`;
}

export const css = `
.art2{display:block;width:100%;height:auto;overflow:visible}
.art2 .body{filter:url(#grain2)}
.art2 .ol{stroke-width:1.3px;vector-effect:non-scaling-stroke;stroke-linejoin:round;stroke-linecap:round}
.art2 .ln{vector-effect:non-scaling-stroke}
.art2 .ground{fill:url(#ht2)}
.art2.small .ol{stroke-width:1px}
`;

// ---------- bread ----------
function bunTop(cx, base, w, h, m, { flecks = 'none', seed = 3 } = {}) {
  const P = (fx, fy) => [cx + w * fx, base - h * fy];
  const outline = smooth([P(-1, 0), P(-0.97, 0.42), P(-0.8, 0.8), P(-0.42, 0.99), P(0.04, 1), P(0.5, 0.95), P(0.85, 0.74), P(0.99, 0.36), P(1, 0), P(0.62, -0.11), P(0, -0.13), P(-0.62, -0.11)]);
  let s = S(outline, m);
  s += SH(`M${cx + w * 0.18},${base - h * 0.99} C${cx + w * 0.74},${base - h * 0.93} ${cx + w * 1.03},${base - h * 0.52} ${cx + w},${base} C${cx + w * 0.82},${base - h * 0.32} ${cx + w * 0.58},${base - h * 0.76} ${cx + w * 0.18},${base - h * 0.99}Z`, m, 0.5);
  s += SH(`M${cx - w},${base} C${cx - w * 0.6},${base + h * 0.13} ${cx + w * 0.6},${base + h * 0.13} ${cx + w},${base} C${cx + w * 0.6},${base - h * 0.04} ${cx - w * 0.6},${base - h * 0.04} ${cx - w},${base}Z`, m, 0.7, true);
  s += HL(`M${cx - w * 0.72},${base - h * 0.5} C${cx - w * 0.62},${base - h * 0.84} ${cx - w * 0.24},${base - h * 0.97} ${cx + w * 0.04},${base - h * 0.96} C${cx - w * 0.3},${base - h * 0.85} ${cx - w * 0.56},${base - h * 0.7} ${cx - w * 0.64},${base - h * 0.46}Z`, m, 0.9);
  s += LN(`M${cx - w * 0.3},${base - h * 0.9} q${w * 0.12},${-h * 0.05} ${w * 0.26},${-h * 0.04}`, '#FFFFFF', 2.2, 0.7);
  const top = (x) => base - h * Math.sqrt(Math.max(0, 1 - ((x - cx) / (w * 1.02)) ** 2));
  if (flecks === 'oat') {
    for (const [x, y, k] of scatter(cx, base - h * 0.52, w * 0.82, h * 0.42, 30, seed, (x, y) => y > top(x) + 7 && y < base - 8)) {
      s += `<g transform="rotate(${n1(k * 150 - 75)} ${n1(x)} ${n1(y)})"><ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(3.2 + k * 2)}" ry="1.7" fill="#F4E2BC"/><path class="ln" d="M${n1(x - 2)},${n1(y + 0.4)} h4" stroke="${m.l}" stroke-width=".6" opacity=".5"/></g>`;
    }
    for (const [x, y] of scatter(cx, base - h * 0.5, w * 0.8, h * 0.4, 12, seed + 4, (x, y) => y > top(x) + 8 && y < base - 8)) s += `<circle cx="${n1(x)}" cy="${n1(y)}" r="1.2" fill="#5A3A1C" opacity=".7"/>`;
  } else if (flecks === 'sesame') {
    for (const [x, y, k] of scatter(cx, base - h * 0.52, w * 0.8, h * 0.42, 26, seed, (x, y) => y > top(x) + 8 && y < base - 12)) s += `<path d="M${n1(x)},${n1(y - 3.4)} q2.6,3.4 0,6.8 q-2.6,-3.4 0,-6.8Z" fill="#FBEFD0" stroke="${m.l}" stroke-width=".5" stroke-opacity=".4" transform="rotate(${n1(k * 120 - 60)} ${n1(x)} ${n1(y)})"/>`;
  } else if (flecks === 'butter') {
    s += HL(`M${cx - w * 0.1},${base - h * 0.86} c${w * 0.2},${-h * 0.06} ${w * 0.42},${-h * 0.02} ${w * 0.56},${h * 0.1} c${-w * 0.2},${-h * 0.05} ${-w * 0.36},${-h * 0.06} ${-w * 0.56},${-h * 0.1}Z`, { h: '#FFF4D6' }, 0.8);
  }
  return s;
}
function bunBottom(cx, top, w, h, m, face = M.crumb) {
  const body = `M${cx - w},${top} C${cx - w},${top + h * 0.85} ${cx - w * 0.55},${top + h} ${cx},${top + h} C${cx + w * 0.55},${top + h} ${cx + w},${top + h * 0.85} ${cx + w},${top} C${cx + w * 0.55},${top - h * 0.22} ${cx - w * 0.55},${top - h * 0.22} ${cx - w},${top}Z`;
  let s = S(body, m);
  s += SH(`M${cx - w * 0.98},${top + h * 0.3} C${cx - w * 0.8},${top + h * 0.95} ${cx + w * 0.8},${top + h * 0.95} ${cx + w * 0.98},${top + h * 0.3} C${cx + w * 0.9},${top + h * 0.98} ${cx - w * 0.9},${top + h * 0.98} ${cx - w * 0.98},${top + h * 0.3}Z`, m, 0.6, true);
  s += S(`M${cx - w * 0.98},${top} C${cx - w * 0.5},${top - h * 0.24} ${cx + w * 0.5},${top - h * 0.24} ${cx + w * 0.98},${top} C${cx + w * 0.5},${top + h * 0.2} ${cx - w * 0.5},${top + h * 0.2} ${cx - w * 0.98},${top}Z`, face, { op: 1 });
  s += `<path d="M${cx - w * 0.9},${top} C${cx - w * 0.5},${top - h * 0.2} ${cx + w * 0.5},${top - h * 0.2} ${cx + w * 0.9},${top} C${cx + w * 0.5},${top + h * 0.16} ${cx - w * 0.5},${top + h * 0.16} ${cx - w * 0.9},${top}Z" fill="url(#crumbp)"/>`;
  return s;
}

// ---------- fillings ----------
function lettuceLayer(cx, y, w, { seed = 5, n = 15, depth = 16 } = {}) {
  const r = rng(seed); const x0 = cx - w, x1 = cx + w;
  const yf = (x) => y + 9 * Math.sin(Math.PI * (x - x0) / (x1 - x0));
  const edge = (dep, off) => { let d = ''; const sw = (x1 - x0) / n; for (let i = 0; i < n; i++) { const xa = x0 + i * sw, xb = xa + sw; d += ` Q${n1(xa + sw / 2)},${n1(yf((xa + xb) / 2) + off + dep * (0.6 + 0.8 * r()))} ${n1(xb)},${n1(yf(xb) + off)}`; } return d; };
  const topEdge = ` L${x1},${y - 12} C${cx + w * 0.4},${y - 26} ${cx - w * 0.4},${y - 26} ${x0},${y - 12}Z`;
  let s = S(`M${x0 + 6},${yf(x0) + 6}${edge(depth * 0.8, 6)}${topEdge}`, { ...M.lettuce, b: M.lettuce.s });
  s += S(`M${x0},${yf(x0)}${edge(depth, 0)}${topEdge}`, M.lettuce);
  for (let i = 0; i < 9; i++) { const x = x0 + 18 + i * ((2 * w - 36) / 8); s += LN(`M${n1(x)},${n1(yf(x) - 8)} q${n1(-5 + r() * 10)},${n1(8 + r() * 5)} ${n1(-3 + r() * 6)},${n1(16 + r() * 4)}`, M.lettuce.h, 1.6, 0.9); }
  return s;
}
function tomatoLayer(cx, y, w) {
  let s = S(`M${cx - w},${y} C${cx - w * 0.5},${y + 16} ${cx + w * 0.5},${y + 16} ${cx + w},${y} L${cx + w + 2},${y + 10} C${cx + w * 0.5},${y + 28} ${cx - w * 0.5},${y + 28} ${cx - w - 2},${y + 10}Z`, M.tomato);
  s += SH(`M${cx - w - 2},${y + 6} C${cx - w * 0.5},${y + 23} ${cx + w * 0.5},${y + 23} ${cx + w + 2},${y + 6} L${cx + w + 2},${y + 10} C${cx + w * 0.5},${y + 28} ${cx - w * 0.5},${y + 28} ${cx - w - 2},${y + 10}Z`, M.tomato, 0.7);
  for (let i = 0; i < 6; i++) { const t = (i + 0.5) / 6, x = cx - w + 2 * w * t, yy = y + 6 + Math.sin(Math.PI * t) * 7; s += `<path d="M${n1(x - 7)},${n1(yy)} q7,-5 14,0 q-7,5 -14,0Z" fill="${M.tomato.h}"/><circle cx="${n1(x - 2)}" cy="${n1(yy)}" r="1.4" fill="#FBE3B8"/><circle cx="${n1(x + 3)}" cy="${n1(yy)}" r="1.2" fill="#FBE3B8"/>`; }
  return s;
}
function friedFilletV2(cx, cy, rx, ry, seed = 21) {
  const outline = craggy(cx, cy, rx, ry, 64, 0.045, seed);
  let s = S(outline, M.fried);
  s += SH(`M${cx - rx * 0.98},${cy + ry * 0.15} C${cx - rx * 0.7},${cy + ry * 1.05} ${cx + rx * 0.7},${cy + ry * 1.05} ${cx + rx * 0.98},${cy + ry * 0.15} C${cx + rx * 0.7},${cy + ry * 0.62} ${cx - rx * 0.7},${cy + ry * 0.62} ${cx - rx * 0.98},${cy + ry * 0.15}Z`, M.fried, 0.7, true);
  for (const [x, y, k] of scatter(cx, cy - ry * 0.25, rx * 0.88, ry * 0.5, 46, seed + 2)) s += HL(blob(x, y, 3 + k * 5, 1.6 + k * 2, 7, 0.35, Math.floor(k * 997)), M.fried, 0.9);
  for (const [x, y, k] of scatter(cx, cy, rx * 0.9, ry * 0.75, 40, seed + 9)) s += `<path d="${blob(x, y, 1.6 + k * 2.6, 1 + k * 1.4, 6, 0.4, Math.floor(k * 555))}" fill="${M.fried.l}" opacity=".55"/>`;
  return s;
}
function grilledFilletV2(cx, cy, rx, ry, seed = 11) {
  const outline = smooth([[cx - rx, cy + 2], [cx - rx * 0.9, cy - ry * 0.7], [cx - rx * 0.4, cy - ry], [cx + rx * 0.2, cy - ry * 1.02], [cx + rx * 0.78, cy - ry * 0.8], [cx + rx, cy - 2], [cx + rx * 0.82, cy + ry * 0.82], [cx + rx * 0.2, cy + ry], [cx - rx * 0.5, cy + ry * 0.96], [cx - rx * 0.92, cy + ry * 0.7]]);
  const id = uid('gc');
  let s = S(outline, M.grilled);
  s += SH(`M${cx - rx * 0.96},${cy + ry * 0.3} C${cx - rx * 0.6},${cy + ry * 1.05} ${cx + rx * 0.6},${cy + ry * 1.05} ${cx + rx * 0.96},${cy + ry * 0.3} C${cx + rx * 0.6},${cy + ry * 0.7} ${cx - rx * 0.6},${cy + ry * 0.7} ${cx - rx * 0.96},${cy + ry * 0.3}Z`, M.grilled, 0.6);
  s += `<clipPath id="${id}"><path d="${outline}"/></clipPath><g clip-path="url(#${id})">`;
  const r = rng(seed);
  for (let x = cx - rx * 0.72; x <= cx + rx * 0.95; x += rx * 0.21) {
    const y0 = cy - ry * 0.9 + r() * 3, x0 = x + r() * 4;
    s += `<path d="M${n1(x0)},${n1(y0)} C${n1(x0 - 6)},${n1(cy - ry * 0.3)} ${n1(x0 - 12)},${n1(cy + ry * 0.1)} ${n1(x0 - 22)},${n1(cy + ry * 0.55)} L${n1(x0 - 15)},${n1(cy + ry * 0.58)} C${n1(x0 - 6)},${n1(cy + ry * 0.12)} ${n1(x0 - 1)},${n1(cy - ry * 0.3)} ${n1(x0 + 5)},${n1(y0)}Z" fill="${M.char.b}" opacity=".85"/>`;
  }
  s += `</g>`;
  s += HL(`M${cx - rx * 0.7},${cy - ry * 0.45} C${cx - rx * 0.4},${cy - ry * 0.82} ${cx + rx * 0.1},${cy - ry * 0.86} ${cx + rx * 0.36},${cy - ry * 0.78} C${cx},${cy - ry * 0.7} ${cx - rx * 0.4},${cy - ry * 0.6} ${cx - rx * 0.66},${cy - ry * 0.36}Z`, M.grilled, 0.7);
  return s;
}
function pickleChip(x, y, rx, rot, seed) {
  const r = rng(seed); const pts = []; const n = 22;
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; const j = 1 + (i % 2 ? 0.05 : -0.03) + (r() - 0.5) * 0.03; pts.push([x + Math.cos(a) * rx * j, y + Math.sin(a) * rx * 0.34 * j]); }
  let s = `<g transform="rotate(${rot} ${x} ${y})">` + S(smooth(pts), M.pickle) + `<ellipse cx="${x}" cy="${y - 1}" rx="${rx * 0.72}" ry="${rx * 0.22}" fill="${M.pickle.h}" opacity=".8"/>`;
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; s += `<ellipse cx="${n1(x + Math.cos(a) * rx * 0.42)}" cy="${n1(y - 1 + Math.sin(a) * rx * 0.13)}" rx="1.6" ry=".9" fill="#F1EFC2"/>`; }
  return s + `</g>`;
}

// ---------- components (each returns {w,h,svg}) ----------
export function sandwich({ type = 'grilled', foil = false } = {}) {
  let s = '';
  if (type === 'grilled') {
    s += bunBottom(180, 214, 124, 44, M.grain);
    s += lettuceLayer(180, 202, 148, { seed: 6 });
    s += tomatoLayer(180, 180, 128);
    s += grilledFilletV2(180, 160, 146, 30);
    s += bunTop(180, 142, 134, 108, M.grain, { flecks: 'oat' });
  } else {
    s += bunBottom(180, 218, 122, 42, M.brioche);
    s += friedFilletV2(180, 186, 162, 38);
    s += bunTop(180, 142, 128, 104, M.brioche, { flecks: 'butter' });
    s += pickleChip(112, 160, 28, -8, 3) + pickleChip(250, 162, 26, 10, 5);
  }
  if (foil) s += foilSleeve(180, 226, 160, 300);
  return { w: 360, h: foil ? 304 : 270, svg: s };
}
function foilSleeve(cx, top, w, bottom) {
  // Foil-lined sandwich bag, opened and folded down into a cuff.
  const r = rng(91); const n = 9; const pts = [];
  for (let i = 0; i <= n; i++) pts.push([cx - w + (2 * w * i) / n, top + (r() - 0.5) * 7]);
  let d = `M${cx - w - 8},${bottom} L${cx - w},${top}`; for (const [x, y] of pts) d += ` L${n1(x)},${n1(y)}`; d += ` L${cx + w + 8},${bottom}Z`;
  let s = S(d, M.foil);
  for (let i = 0; i < n; i++) { const x = pts[i][0], xb = pts[i + 1][0]; s += `<path d="M${n1(x)},${n1(pts[i][1] + 20)} L${n1(xb)},${n1(pts[i + 1][1] + 20)} L${n1(xb + (r() - 0.5) * 14)},${bottom} L${n1(x + (r() - 0.5) * 14)},${bottom}Z" fill="${i % 2 ? M.foil.h : M.foil.s}" opacity="${n1(0.18 + r() * 0.22)}"/>`; }
  // folded cuff
  let cuff = `M${n1(pts[0][0])},${n1(pts[0][1])}`; for (const [x, y] of pts.slice(1)) cuff += ` L${n1(x)},${n1(y)}`;
  for (const [x, y] of pts.slice().reverse()) cuff += ` L${n1(x + 1)},${n1(y + 20 + (r() - 0.5) * 3)}`; cuff += 'Z';
  s += S(cuff, { ...M.foil, b: '#EEEDE8' });
  s += LN(pts.map(([x, y], i) => `${i ? 'L' : 'M'}${n1(x)},${n1(y + 20)}`).join(' '), M.foil.l, 1.2, 0.8);
  for (let i = 1; i < n; i += 2) s += LN(`M${n1(pts[i][0])},${n1(pts[i][1] + 2)} l${n1((r() - 0.5) * 6)},16`, M.foil.s, 1, 0.7);
  s += SH(`M${cx + w * 0.5},${top + 20} L${cx + w},${top + 20} L${cx + w + 8},${bottom} L${cx + w * 0.42},${bottom}Z`, M.foil, 0.3);
  s += HL(`M${cx - w * 0.82},${top + 30} L${cx - w * 0.74},${top + 30} L${cx - w * 0.7},${bottom - 6} L${cx - w * 0.8},${bottom - 6}Z`, M.foil, 0.9);
  return s;
}
export function waffleFry(x, y, rot, sc = 1, seed = 1) {
  const outer = smooth([[-40, -4], [-34, -26], [-8, -33], [22, -30], [40, -12], [38, 16], [16, 31], [-14, 32], [-36, 20]].map(([a, b]) => [a + (rng(seed)() - 0.5) * 4, b]));
  const inner = smooth([[-31, -3], [-26, -20], [-6, -25], [18, -23], [31, -9], [29, 12], [12, 23], [-11, 24], [-28, 15]]);
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${sc})">${S(outer, { ...M.fry, b: M.fry.s })}<path d="${inner}" fill="${M.fry.b}"/><path d="${inner}" fill="url(#wf2)" opacity=".95"/>${HL('M-28,-12 C-20,-26 0,-30 18,-26 C2,-24 -14,-20 -24,-8Z', M.fry, 0.9)}${SH('M-30,16 C-14,30 14,30 34,12 C30,26 12,33 -12,32 C-24,30 -32,24 -30,16Z', M.fry, 0.5)}</g>`;
}
function edgeFry(x, y, rot, sc = 1) {
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${sc})">${S('M-38,-5 C-20,-11 20,-11 38,-5 C40,0 40,4 38,7 C20,12 -20,12 -38,7 C-40,3 -40,-1 -38,-5Z', M.fry)}${LN('M-34,-1 l6,-4 l6,4 l6,-4 l6,4 l6,-4 l6,4 l6,-4 l6,4 l6,-4 l6,4 l6,-4', M.fry.s, 1.4)}${HL('M-30,-6 C-10,-10 12,-10 30,-6 C12,-7 -10,-7 -30,-6Z', M.fry)}</g>`;
}
export function waffleFriesCarton() {
  let s = S('M46,128 C120,108 196,108 262,128 L254,150 C190,134 120,134 54,150Z', { ...M.carton, b: '#7E2414' });
  for (const f of [[86, 92, -50, 1.05, 2], [150, 66, -84, 1.12, 3], [218, 90, 58, 1.05, 4], [118, 112, -18, 1.1, 6], [194, 116, 14, 1.1, 7]]) s += waffleFry(...f);
  const front = 'M24,132 C110,162 198,162 284,132 L262,262 C196,276 112,276 46,262Z';
  s += S(front, M.carton);
  s += SH('M218,150 C244,146 266,140 284,132 L262,262 C248,265 234,268 216,270Z', M.carton, 0.5);
  s += HL('M42,150 C54,154 66,156 78,157 L86,258 C76,257 66,256 58,254Z', M.carton, 0.55);
  s += LN('M36,150 C112,176 196,176 276,150', M.carton.h, 1.4, 0.7);
  s += LN('M24,132 C110,162 198,162 284,132', M.carton.l, 1.6);
  return { w: 310, h: 282, svg: s };
}
export function looseFries() {
  return { w: 200, h: 80, svg: waffleFry(50, 44, -24, 0.9, 8) + waffleFry(128, 50, 18, 0.82, 9) };
}

export function cup({ liquid = 'water', lid = 'flat', w = 150, h = 250 } = {}) {
  const id = uid('cp'); const cx = w / 2 + 10; const topY = 44, botY = topY + h;
  const tw = w / 2, bw = w * 0.36;
  const body = `M${cx - tw},${topY} L${cx - bw},${botY} C${cx - bw * 0.5},${botY + 8} ${cx + bw * 0.5},${botY + 8} ${cx + bw},${botY} L${cx + tw},${topY}Z`;
  let s = '';
  // straw (behind lid)
  s += `<g transform="rotate(8 ${cx + 14} ${topY})">${S(`M${cx + 8},${topY - 70} h13 v120 h-13Z`, liquid === 'tea' ? M.paper : M.straw)}${liquid === 'tea' ? LN(`M${cx + 8},${topY - 56} l13,-6 M${cx + 8},${topY - 34} l13,-6 M${cx + 8},${topY - 12} l13,-6`, M.tomato.b, 3) : ''}</g>`;
  if (liquid === 'tea') {
    s += S(body, M.paper);
    s += SH(`M${cx + tw * 0.45},${topY} L${cx + tw},${topY} L${cx + bw},${botY} L${cx + bw * 0.4},${botY + 3}Z`, M.paper, 0.6);
    s += `<path d="M${cx - tw * 0.93},${topY + h * 0.36} C${cx},${topY + h * 0.44} ${cx},${topY + h * 0.3} ${cx + tw * 0.93},${topY + h * 0.38} L${cx + tw * 0.9},${topY + h * 0.42} C${cx},${topY + h * 0.34} ${cx},${topY + h * 0.48} ${cx - tw * 0.92},${topY + h * 0.4}Z" fill="#C9452C"/>`;
    s += HL(`M${cx - tw * 0.82},${topY + 14} L${cx - bw * 0.82},${botY - 14} L${cx - bw * 0.62},${botY - 14} L${cx - tw * 0.62},${topY + 14}Z`, M.paper, 0.9);
  } else {
    s += S(body, M.glass, { fo: 0.92 });
    s += `<clipPath id="${id}"><path d="${body}"/></clipPath><g clip-path="url(#${id})">`;
    const lm = liquid === 'water' ? M.water : M.tea;
    s += `<rect x="0" y="${topY + 30}" width="${w + 40}" height="${h}" fill="${lm.b}"/>`;
    s += SH(`M${cx + tw * 0.4},${topY + 30} L${cx + tw + 10},${topY + 30} L${cx + bw + 10},${botY + 10} L${cx + bw * 0.3},${botY + 10}Z`, lm, 0.6);
    s += `<g transform="rotate(-12 ${cx + 18} ${topY + 70})"><circle cx="${cx + 18}" cy="${topY + 70}" r="24" fill="${M.orange.l === '' ? '' : '#E2AE20'}"/><circle cx="${cx + 18}" cy="${topY + 70}" r="19.5" fill="#F7DC58"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M${cx + 18},${topY + 70} L${n1(cx + 18 + Math.cos(i * 0.785) * 18)},${n1(topY + 70 + Math.sin(i * 0.785) * 18)}" stroke="#FBF0B0" stroke-width="1.8"/>`).join('')}</g>`;
    s += `<rect x="${cx - 40}" y="${topY + 110}" width="30" height="27" rx="6" fill="#FFFFFF" opacity=".45" transform="rotate(16 ${cx - 25} ${topY + 124})"/>`;
    s += `</g>`;
    s += `<rect x="${cx - tw * 0.7}" y="${topY + 18}" width="34" height="30" rx="7" fill="#FFFFFF" opacity=".75" stroke="${M.glass.l}" stroke-opacity=".5" transform="rotate(-14 ${cx - tw * 0.7 + 17} ${topY + 33})"/>`;
    s += HL(`M${cx - tw * 0.84},${topY + 10} L${cx - bw * 0.86},${botY - 10} L${cx - bw * 0.7},${botY - 10} L${cx - tw * 0.68},${topY + 10}Z`, M.glass, 0.85);
    s += S(body, M.glass, { fill: 'none', noOff: true });
  }
  // lid
  if (lid === 'flat') {
    s += S(`M${cx - tw - 6},${topY} C${cx - tw - 6},${topY - 14} ${cx + tw + 6},${topY - 14} ${cx + tw + 6},${topY} C${cx + tw + 6},${topY + 12} ${cx - tw - 6},${topY + 12} ${cx - tw - 6},${topY}Z`, liquid === 'tea' ? M.paper : M.glass, { fo: liquid === 'tea' ? 1 : 0.85 });
    s += SH(`M${cx - tw - 6},${topY} C${cx - tw},${topY + 12} ${cx + tw},${topY + 12} ${cx + tw + 6},${topY} C${cx + tw + 6},${topY + 6} ${cx - tw - 6},${topY + 6} ${cx - tw - 6},${topY}Z`, M.paper, 0.5);
  }
  return { w: w + 30, h: h + 60, svg: s };
}

export function hotCup() {
  const cx = 80; let s = '';
  const body = 'M22,64 L40,250 C60,258 100,258 120,250 L138,64Z';
  s += S(body, M.paper);
  s += SH('M104,64 L138,64 L120,250 C112,253 104,254 96,255Z', M.paper, 0.6);
  s += S('M28,124 L134,124 L128,196 L34,196Z', M.kraft);
  s += SH('M104,124 L134,124 L128,196 L100,196Z', M.kraft, 0.5);
  s += LN('M30,140 L132,140 M31,182 L130,182', M.kraft.l, 0.8, 0.5);
  s += S('M14,64 C14,52 146,52 146,64 L146,70 C146,80 14,80 14,70Z', M.paper);
  s += S('M30,54 C34,30 126,30 130,54Z', M.paper);
  s += SH('M96,40 C114,42 128,46 130,54 L96,54Z', M.paper, 0.4);
  s += `<ellipse cx="62" cy="42" rx="9" ry="3" fill="#3B2A1C"/>`;
  s += HL('M36,84 L50,240 L58,240 L46,84Z', M.paper, 0.9);
  return { w: 160, h: 264, svg: s };
}

function nugget(x, y, sc, rot, seed, grilled = false) {
  const m = grilled ? { ...M.grilled, b: '#E7B878', s: '#BE864A' } : M.fried;
  const outline = grilled ? blob(0, 0, 30, 22, 9, 0.12, seed) : craggy(0, 0, 30, 22, 30, 0.07, seed);
  let s = `<g transform="translate(${x},${y}) rotate(${rot}) scale(${sc})">` + S(outline, m);
  s += SH('M-28,6 C-18,24 18,24 30,4 C22,18 -16,20 -28,6Z', m, 0.65, true);
  if (grilled) s += `<path d="M-8,-18 C-11,-6 -13,4 -16,12 M10,-18 C7,-6 5,4 2,14" stroke="${M.char.b}" stroke-width="3.2" stroke-linecap="round" fill="none" opacity=".75"/>`;
  else for (const [a, b, k] of scatter(0, -4, 22, 13, 9, seed + 3)) s += HL(blob(a, b, 3 + k * 5, 2 + k * 2, 6, 0.3, Math.floor(k * 300)), m, 0.95);
  return s + `</g>`;
}
export function nuggetBox({ grilled = false, count = 8 } = {}) {
  let s = S('M30,96 C30,60 270,60 270,96 L260,112 L40,112Z', { ...M.paper, b: '#EDE4D3' });
  const spots = [[82, 88, 0], [134, 80, 20], [190, 84, -14], [238, 94, 30], [104, 106, -30], [160, 102, 8], [214, 108, -6], [62, 108, 40], [138, 92, 60], [186, 96, -40], [118, 118, 10], [176, 120, -20]];
  for (let i = 0; i < count; i++) { const [x, y, r] = spots[i]; s += nugget(x, y, 1, r, i + 3 + (grilled ? 40 : 0), grilled); }
  const front = 'M22,108 C100,128 200,128 278,108 L262,220 C190,236 110,236 38,220Z';
  s += S(front, M.paper);
  s += SH('M226,118 C250,116 266,112 278,108 L262,220 C250,223 236,226 222,228Z', M.paper, 0.6);
  s += `<path d="M30,150 C104,168 196,168 270,150 L268,166 C196,184 104,184 32,166Z" fill="${M.carton.b}"/>`;
  s += HL('M40,124 C50,127 58,129 66,130 L72,214 C62,213 54,212 48,210Z', M.paper, 0.9);
  return { w: 300, h: 240, svg: s };
}

export function sauceCup() {
  const id = uid('sc'); let s = '';
  // peeled lid curling back
  s += S('M60,46 C50,22 80,2 112,6 C130,10 132,30 124,48 C104,40 82,40 60,46Z', M.foil);
  s += HL('M70,36 C70,20 90,12 110,14 C94,18 80,26 76,40Z', M.foil, 0.9);
  const body = 'M14,52 L28,118 C50,128 90,128 112,118 L126,52Z';
  s += S(body, M.paper);
  s += `<clipPath id="${id}"><path d="${body}"/></clipPath><g clip-path="url(#${id})">${[24, 38, 52, 66, 80, 94, 108].map((x) => `<path d="M${x},52 L${x + (x - 70) * 0.18},124" stroke="${M.paper.s}" stroke-width="1.2"/>`).join('')}</g>`;
  s += SH('M92,52 L126,52 L112,118 C104,121 96,123 88,124Z', M.paper, 0.6);
  s += S('M10,52 C10,40 130,40 130,52 C130,64 10,64 10,52Z', M.paper);
  s += S('M18,53 C18,45 122,45 122,53 C122,61 18,61 18,53Z', M.sauce);
  s += HL('M34,50 C54,45 86,45 104,49 C84,50 56,51 38,54Z', M.sauce, 0.95);
  s += SH('M84,57 C100,57 114,55 120,52 C116,58 100,61 84,60Z', M.sauce, 0.6);
  return { w: 140, h: 134, svg: s };
}

export function biscuit() {
  let s = '';
  const B = M.biscuit, top = { ...M.biscuit, b: '#D9984C', s: '#AE6C2C', h: '#F0C27C' };
  // bottom half: short cylinder
  s += S('M52,196 L52,214 C52,236 100,246 160,246 C220,246 268,236 268,214 L268,196Z', B);
  s += SH('M54,214 C60,236 110,246 160,246 C210,246 262,236 266,214 C240,230 200,236 160,236 C120,236 80,230 54,214Z', B, 0.6, true);
  s += LN('M58,206 C100,214 220,214 262,206 M60,222 C110,232 210,232 260,222', B.l, 1, 0.5);
  // chicken peeking out
  s += friedFilletV2(160, 190, 136, 20, 33);
  // top half: cylinder side with flaky laminations
  const side = 'M44,124 L46,176 C52,200 104,210 160,210 C216,210 268,200 274,176 L276,124Z';
  s += S(side, B);
  s += SH('M214,130 C246,128 266,126 276,124 L274,176 C270,192 250,202 222,207Z', B, 0.55);
  const r = rng(12);
  for (let i = 0; i < 5; i++) { const y = 136 + i * 13; let d = `M${46 + i * 0.4},${y}`; for (let x = 60; x <= 276; x += 18) d += ` Q${x - 9},${n1(y + 8 + (r() - 0.5) * 6 + i * 1.6)} ${x},${n1(y + 6 + i * 1.8 + (r() - 0.5) * 4)}`; s += LN(d, B.l, 1.1, 0.55); }
  for (let i = 0; i < 4; i++) { const y = 142 + i * 13; s += LN(`M${62 + i * 9},${y + 4} q${40},${8} ${80},${7}`, B.h, 2, 0.8); }
  // top surface: uneven browned crown
  const crown = craggy(160, 122, 118, 36, 34, 0.04, 44);
  s += S(crown, top);
  s += SH('M220,96 C256,104 280,116 278,128 C262,146 220,156 180,158 C226,140 246,118 220,96Z', top, 0.55);
  for (const [x, y, k] of scatter(150, 116, 92, 24, 16, 9)) s += HL(blob(x, y, 6 + k * 10, 3 + k * 3, 7, 0.3, Math.floor(k * 400)), top, 0.85);
  for (const [x, y, k] of scatter(170, 124, 96, 26, 14, 2)) s += `<path d="${blob(x, y, 2 + k * 3, 1.2 + k, 6, 0.4, Math.floor(k * 300))}" fill="${top.l}" opacity=".5"/>`;
  return { w: 320, h: 256, svg: s };
}
export function fruitCup() {
  const id = uid('fc'); let s = '';
  const body = 'M18,56 L34,196 C60,206 120,206 146,196 L162,56Z';
  s += S(body, M.glass, { fo: 0.9 });
  s += `<clipPath id="${id}"><path d="${body}"/></clipPath><g clip-path="url(#${id})">`;
  s += `<rect x="0" y="70" width="180" height="150" fill="#F6E7C6" opacity=".7"/>`;
  const pieces = [['orange', 50, 100], ['berry', 96, 92], ['apple', 136, 104], ['blue', 70, 128], ['orange', 118, 136], ['berry', 52, 168], ['apple', 92, 166], ['blue', 140, 160], ['orange', 74, 76], ['blue', 112, 112], ['berry', 128, 182]];
  pieces.forEach(([k, x, y], i) => {
    if (k === 'orange') s += `<g transform="rotate(${i * 37} ${x} ${y})">${S(`M${x - 16},${y + 2} C${x - 12},${y - 14} ${x + 12},${y - 14} ${x + 16},${y + 2} C${x + 8},${y - 2} ${x - 8},${y - 2} ${x - 16},${y + 2}Z`, M.orange)}${LN(`M${x - 8},${y - 6} l2,6 M${x},${y - 9} v8 M${x + 8},${y - 6} l-2,6`, M.orange.h, 1.2)}</g>`;
    else if (k === 'berry') s += `${S(`M${x},${y + 14} C${x - 16},${y + 4} ${x - 14},${y - 12} ${x},${y - 10} C${x + 14},${y - 12} ${x + 16},${y + 4} ${x},${y + 14}Z`, M.berry)}${[[-5, -2], [4, 0], [-1, 6], [6, -6]].map(([a, b]) => `<ellipse cx="${x + a}" cy="${y + b}" rx="1.2" ry="1.8" fill="#F8D68A"/>`).join('')}`;
    else if (k === 'apple') s += `<g transform="rotate(${i * 23} ${x} ${y})">${S(`M${x - 14},${y - 10} L${x + 14},${y - 12} L${x + 12},${y + 12} L${x - 12},${y + 10}Z`, M.apple)}<path d="M${x - 14},${y - 10} L${x + 14},${y - 12}" stroke="${M.berry.b}" stroke-width="4"/></g>`;
    else s += S(blob(x, y, 8, 8, 8, 0.06, i), M.blue) + `<circle cx="${x - 2}" cy="${y - 3}" r="2" fill="${M.blue.h}"/>`;
  });
  s += `</g>`;
  s += HL('M30,66 L44,190 L52,190 L40,66Z', M.glass, 0.8);
  s += S(body, M.glass, { fill: 'none', noOff: true });
  s += S('M10,56 C10,44 170,44 170,56 C170,66 10,66 10,56Z', M.glass, { fo: 0.8 });
  return { w: 180, h: 212, svg: s };
}

export function sideSalad() {
  const id = uid('ss'); let s = '';
  s += S('M14,90 C20,160 70,182 150,182 C230,182 280,160 286,90Z', M.glass, { fo: 0.85 });
  s += `<clipPath id="${id}"><path d="M10,90 C20,160 70,184 150,184 C230,184 280,160 290,90 L290,-20 L10,-20Z"/></clipPath><g clip-path="url(#${id})">`;
  const r = rng(17);
  for (let i = 0; i < 16; i++) { const x = 40 + (i % 8) * 30 + r() * 10, y = 66 + Math.floor(i / 8) * 26 + r() * 10; s += S(blob(x, y, 22 + r() * 8, 13 + r() * 5, 8, 0.3, i + 30), i % 3 ? M.greens : M.lettuce); s += LN(`M${n1(x - 12)},${n1(y + 2)} q12,-6 24,0`, M.lettuce.h, 1.4, 0.8); }
  for (const [x, y] of [[86, 64], [168, 58], [222, 80], [120, 92]]) s += S(blob(x, y, 11, 10, 8, 0.05, x), M.tomato) + `<circle cx="${x - 3}" cy="${y - 4}" r="2.6" fill="${M.tomato.h}"/>`;
  for (const [x, y, k] of scatter(150, 70, 100, 26, 22, 8)) s += `<rect x="${n1(x)}" y="${n1(y)}" width="10" height="2.4" rx="1" fill="${k > 0.5 ? M.cheese.b : '#F7EFD8'}" transform="rotate(${n1(k * 180)} ${n1(x)} ${n1(y)})"/>`;
  s += `</g>`;
  s += S('M14,90 C14,70 286,70 286,90 C286,108 14,108 14,90Z', M.glass, { fill: 'none', noOff: true });
  s += HL('M36,110 C50,150 84,170 130,176 C90,164 60,146 46,112Z', M.glass, 0.8);
  return { w: 300, h: 192, svg: s };
}

// ---------- other restaurants ----------
export function icedMacchiato() {
  const id = uid('im'); const body = 'M16,54 L36,290 C60,300 110,300 134,290 L154,54Z'; let s = '';
  s += `<g transform="rotate(-6 92 50)">${S('M84,-34 h13 v130 h-13Z', M.straw)}</g>`;
  s += S(body, M.glass, { fo: 0.9 });
  s += `<clipPath id="${id}"><path d="${body}"/></clipPath><g clip-path="url(#${id})">`;
  s += `<rect x="0" y="70" width="180" height="240" fill="${M.milk.b}"/>`;
  s += `<path d="M0,70 L180,70 L180,128 C140,136 120,118 90,130 C60,142 30,124 0,134Z" fill="${M.coffee.b}"/>`;
  s += `<path d="M0,128 C30,120 60,140 90,126 C120,114 140,132 180,124 L180,170 C140,176 120,156 90,168 C60,180 30,160 0,170Z" fill="#B88458" opacity=".75"/>`;
  s += SH('M118,54 L180,54 L180,300 L112,300Z', M.milk, 0.5);
  s += `<rect x="40" y="96" width="30" height="27" rx="6" fill="#FFFFFF" opacity=".4" transform="rotate(14 55 109)"/><rect x="92" y="150" width="28" height="25" rx="6" fill="#FFFFFF" opacity=".4" transform="rotate(-10 106 162)"/>`;
  s += `</g>`;
  // caramel crosshatch
  s += `<g opacity=".95">${[0, 1, 2, 3, 4].map((i) => `<path d="M${30 + i * 26},74 l20,-14" stroke="${M.caramel.b}" stroke-width="3.4" stroke-linecap="round"/><path d="M${34 + i * 26},60 l20,14" stroke="${M.caramel.b}" stroke-width="3.4" stroke-linecap="round"/>`).join('')}</g>`;
  s += HL('M28,70 L44,280 L52,280 L38,70Z', M.glass, 0.85);
  s += S(body, M.glass, { fill: 'none', noOff: true });
  s += S('M8,54 C8,40 162,40 162,54 C162,66 8,66 8,54Z', M.glass, { fo: 0.7 });
  return { w: 172, h: 304, svg: s };
}
export function hotDogV2() {
  let s = '';
  s += S('M20,96 L340,96 L328,150 C240,162 120,162 32,150Z', M.paper);
  s += S('M52,92 C50,54 80,48 100,48 L262,48 C284,48 310,54 308,92Z', M.potatoBun);
  s += S('M30,64 L330,64 C354,64 354,98 330,98 L30,98 C6,98 6,64 30,64Z', M.sausage);
  s += HL('M40,70 L320,70 C330,70 330,76 320,76 L40,76 C30,76 30,70 40,70Z', M.sausage, 0.8);
  let z = 'M48,80'; for (let i = 0; i < 14; i++) z += ` L${60 + i * 19},${i % 2 ? 84 : 70}`;
  s += `<path d="${z}" fill="none" stroke="${M.mustard.b}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += S('M44,92 C44,140 80,146 106,146 L254,146 C280,146 316,140 316,92 C220,112 140,112 44,92Z', M.potatoBun);
  s += SH('M48,112 C60,140 84,146 106,146 L254,146 C276,146 300,140 312,112 C290,130 270,134 250,134 L110,134 C90,134 70,130 48,112Z', M.potatoBun, 0.6);
  s += SH('M24,118 L336,118 L328,150 C240,162 120,162 32,150Z', M.paper, 0.4);
  return { w: 360, h: 166, svg: s };
}
export function hotBarBox() {
  let s = '';
  s += S('M40,20 L280,20 L292,96 L28,96Z', M.kraft);
  s += SH('M200,20 L280,20 L292,96 L220,96Z', M.kraft, 0.4);
  s += S('M20,98 L300,98 L284,200 C200,212 120,212 36,200Z', M.kraft);
  s += S('M32,102 L288,102 L280,128 C200,140 120,140 40,128Z', { ...M.kraft, b: '#B8935F' });
  const cell = (x, y, w, m, seed) => S(blob(x, y, w, 20, 9, 0.18, seed), m);
  s += cell(84, 100, 56, M.greens, 1) + cell(170, 96, 46, M.mac, 2) + cell(240, 104, 44, M.chicken, 3) + cell(128, 120, 46, M.squash, 4) + cell(206, 124, 40, M.tomato, 5);
  for (const [x, y, k] of scatter(170, 96, 40, 14, 10, 6)) s += `<path d="M${n1(x - 5)},${n1(y)} a5,4 0 0 1 10,0" stroke="${M.mac.s}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  s += SH('M220,110 L300,98 L284,200 C260,204 240,206 222,207Z', M.kraft, 0.45);
  return { w: 320, h: 216, svg: s };
}
export function burritoFoil() {
  let s = '';
  s += S('M40,170 C20,140 40,96 90,80 L250,40 C290,30 320,60 312,96 L300,140 L90,200 C64,206 50,190 40,170Z', M.foil);
  for (let i = 0; i < 6; i++) s += `<path d="M${100 + i * 34},${70 - i * 6} L${84 + i * 34},${196 - i * 8}" stroke="${i % 2 ? M.foil.h : M.foil.s}" stroke-width="10" opacity=".45"/>`;
  s += SH('M90,200 L300,140 L312,96 C300,130 200,170 90,188Z', M.foil, 0.5);
  // open end with cross-section
  s += S(blob(66, 128, 50, 58, 12, 0.05, 2, 0.2), M.tortilla);
  s += S(blob(68, 128, 40, 47, 12, 0.08, 3), M.rice);
  s += S(blob(56, 110, 18, 14, 8, 0.2, 4), M.bean) + S(blob(82, 140, 18, 14, 8, 0.2, 5), M.chicken) + S(blob(60, 148, 14, 10, 8, 0.2, 6), M.salsa) + S(blob(86, 112, 12, 9, 8, 0.2, 7), M.guac);
  for (const [x, y, k] of scatter(68, 128, 36, 40, 14, 8)) s += `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="3.4" ry="1.4" fill="#FFFFFF" transform="rotate(${n1(k * 180)} ${n1(x)} ${n1(y)})"/>`;
  s += SH(blob(66, 128, 50, 58, 12, 0.05, 2, 0.2).replace(/Z$/, 'Z'), M.tortilla, 0.0);
  return { w: 330, h: 216, svg: s };
}
export function shackBurger() {
  let s = '';
  s += bunBottom(160, 222, 116, 40, M.potatoBun);
  const patty = craggy(160, 196, 128, 22, 40, 0.03, 9);
  s += S(patty, M.patty) + SH('M34,200 C80,224 240,224 286,200 C240,214 80,214 34,200Z', M.patty, 0.8, true);
  for (const [x, y] of scatter(160, 192, 110, 14, 22, 3)) s += `<circle cx="${n1(x)}" cy="${n1(y)}" r="1.6" fill="${M.patty.h}"/>`;
  s += S('M36,176 L284,176 L290,186 Q268,190 262,196 Q256,222 246,222 Q238,220 236,198 Q196,202 160,202 Q144,204 140,226 Q134,240 126,238 Q118,234 118,204 Q76,200 56,196 Q50,212 42,210 Q34,206 36,190Z', M.cheese);
  s += tomatoLayer(160, 160, 112);
  s += lettuceLayer(160, 160, 136, { seed: 12, n: 11, depth: 18 });
  s += bunTop(160, 140, 122, 104, M.potatoBun, { flecks: 'none' });
  return { w: 320, h: 270, svg: s };
}

export const lib = { sandwich, waffleFriesCarton, looseFries, cup, hotCup, nuggetBox, sauceCup, biscuit, fruitCup, sideSalad, icedMacchiato, hotDogV2, hotBarBox, burritoFoil, shackBurger };

// ---------- composition ----------
// parts: [{ c: componentResult, x, y, s }] ; drawn in order, each with a halftone ground shadow.
export function compose(parts, { w, h, label, className = '' }) {
  let inner = '';
  parts.forEach((p, i) => {
    const gw = p.c.w * p.s * (p.gw ?? 0.42), gx = p.x + (p.c.w * p.s) / 2, gy = p.y + p.c.h * p.s - (p.gy ?? 6);
    const ground = p.ground === false ? '' : `<ellipse class="ground" cx="${n1(gx + 8)}" cy="${n1(gy)}" rx="${n1(gw)}" ry="${n1(gw * 0.12)}"/>`;
    inner += `<g class="part" style="--i:${i}">${ground}<g transform="translate(${p.x},${p.y}) scale(${p.s})">${p.c.svg}</g></g>`;
  });
  return `<svg class="art2 ${className}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}"><g class="body">${inner}</g></svg>`;
}
export function single(name, opts = {}, { label = '', pad = 12, className = '' } = {}) {
  const c = lib[name](opts);
  return compose([{ c, x: pad, y: pad, s: 1 }], { w: c.w + pad * 2, h: c.h + pad * 2, label, className });
}

// Chick-fil-A order compositions (keyed by order id)
export const meals = {
  'waffle-fries': () => compose([
    { c: cup({ liquid: 'water' }), x: 40, y: 20, s: 1.08 },
    { c: waffleFriesCarton(), x: 360, y: 64, s: 1.02 },
    { c: sandwich({ type: 'grilled', foil: true }), x: 110, y: 218, s: 1.16 },
    { c: looseFries(), x: 450, y: 452, s: 1, ground: false },
  ], { w: 680, h: 580, label: 'Grilled chicken sandwich in a foil sleeve, a carton of waffle fries with two spilling out, and a cup of water with lemon' }),
  'fried-sandwich': () => compose([
    { c: cup({ liquid: 'tea' }), x: 430, y: 10, s: 1.04 },
    { c: fruitCup(), x: 440, y: 300, s: 1.02 },
    { c: sandwich({ type: 'original' }), x: 30, y: 200, s: 1.22 },
  ], { w: 680, h: 560, label: 'Fried chicken sandwich with pickles on a buttered bun, a fruit cup and an unsweetened iced tea' }),
  nuggets: () => compose([
    { c: cup({ liquid: 'tea' }), x: 470, y: 0, s: 0.98 },
    { c: nuggetBox({ count: 8 }), x: 40, y: 140, s: 1.34 },
    { c: sideSalad(), x: 360, y: 370, s: 1.0 },
  ], { w: 680, h: 580, label: 'Eight fried chicken nuggets in an open box, a side salad and an unsweetened iced tea' }),
  sauce: () => compose([
    { c: fruitCup(), x: 470, y: 120, s: 1.0 },
    { c: nuggetBox({ grilled: true, count: 12 }), x: 30, y: 110, s: 1.3 },
    { c: sauceCup(), x: 360, y: 380, s: 1.32 },
  ], { w: 680, h: 580, label: 'Twelve grilled nuggets in an open box, a fruit cup, and a dipping cup of sauce with its lid peeled back' }),
  biscuit: () => compose([
    { c: hotCup(), x: 480, y: 40, s: 1.0 },
    { c: biscuit(), x: 30, y: 230, s: 1.3 },
    { c: fruitCup(), x: 456, y: 330, s: 0.94 },
  ], { w: 680, h: 580, label: 'Chicken biscuit with flaky layers, a fruit cup and a hot coffee' }),
};

// Restaurant thumbnails
export const thumbs = {
  'chick-fil-a': () => single('sandwich', { type: 'original' }, { label: '' , pad: 10 }),
  starbucks: () => single('icedMacchiato', {}, { label: '', pad: 10 }),
  costco: () => single('hotDogV2', {}, { label: '', pad: 10 }),
  'whole-foods': () => single('hotBarBox', {}, { label: '', pad: 10 }),
  chipotle: () => single('burritoFoil', {}, { label: '', pad: 10 }),
  'shake-shack': () => single('shackBurger', {}, { label: '', pad: 10 }),
};
// Craving tiles for Chick-fil-A
export const cravingArt = {
  'waffle-fries': () => single('waffleFriesCarton', {}, { label: '' }),
  'fried-sandwich': () => single('sandwich', { type: 'original' }, { label: '' }),
  nuggets: () => single('nuggetBox', { count: 8 }, { label: '' }),
  sauce: () => single('sauceCup', {}, { label: '' }),
  biscuit: () => single('biscuit', {}, { label: '' }),
};
