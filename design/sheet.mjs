import fs from 'node:fs';
import * as I from './lib/illustrations.mjs';

const names = [['sandwich', { variant: 'grilled' }], ['sandwich', { variant: 'fried' }], ['burger'], ['waffleFries'], ['water'], ['icedCoffee'], ['hotDog'], ['pizzaSlice'], ['bowl', { contents: 'chipotle' }], ['bowl', { contents: 'hotbar', vessel: 'terracotta' }], ['bowl', { contents: 'queso' }], ['milkshake'], ['avocado'], ['lemonWheel'], ['tomatoWhole'], ['romaine'], ['beanPile'], ['singleFry']];
const rows = ['paper', 'ink', 'render'].map((t) => `<h2>${t}</h2><div class="grid">${names.map(([n, o]) => `<figure>${I.single(n, o || {}, { treatment: t, label: n })}<figcaption>${n} ${o ? JSON.stringify(o) : ''}</figcaption></figure>`).join('')}</div>
<div class="hero">${I.mealKeepTheFries({ treatment: t })}${I.mealShack({ treatment: t })}${I.mealQueso({ treatment: t })}</div>`).join('');
fs.writeFileSync('out/sheet.html', `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="../lib/treatments.css"><style>body{font:14px sans-serif;background:#F4ECDD;margin:20px}.grid{display:grid;grid-template-columns:repeat(6,1fr);gap:20px}figure{margin:0}.hero{display:grid;grid-template-columns:1.3fr 1fr .9fr;gap:20px;align-items:end;margin:20px 0 40px}</style>${I.defs()}${rows}`);
