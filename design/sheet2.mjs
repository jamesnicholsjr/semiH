import fs from 'node:fs';
import * as V from './lib/illustrations-v2.mjs';
const items = [['sandwich',{type:'grilled'}],['sandwich',{type:'original'}],['sandwich',{type:'grilled',foil:true}],['waffleFriesCarton'],['nuggetBox'],['nuggetBox',{grilled:true,count:12}],['sauceCup'],['biscuit'],['fruitCup'],['sideSalad'],['cup',{liquid:'water'}],['cup',{liquid:'tea'}],['hotCup'],['icedMacchiato'],['hotDogV2'],['hotBarBox'],['burritoFoil'],['shackBurger']];
const grid = items.map(([n,o])=>`<figure>${V.single(n,o||{},{label:n})}<figcaption>${n} ${o?JSON.stringify(o):''}</figcaption></figure>`).join('');
const meals = Object.entries(V.meals).map(([k,f])=>`<figure>${f()}<figcaption>${k}</figcaption></figure>`).join('');
fs.writeFileSync('out/sheet2.html',`<!doctype html><meta charset="utf-8"><style>${V.css}body{font:13px sans-serif;background:#F4EDE0;margin:20px}.g{display:grid;grid-template-columns:repeat(6,1fr);gap:22px;align-items:end}.m{display:grid;grid-template-columns:repeat(3,1fr);gap:22px;margin-top:30px}figure{margin:0}</style>${V.defs()}<div class="g">${grid}</div><div class="m">${meals}</div>`);
