import fs from 'node:fs';
const which = process.argv.slice(2);
const all = { a: './concepts/a-field-guide.mjs', b: './concepts/b-keep-the-fries.mjs', c: './concepts/c-the-counter.mjs' };
for (const k of which.length ? which : Object.keys(all)) {
  if (!fs.existsSync(all[k])) continue;
  const mod = await import(all[k] + '?t=' + Date.now());
  fs.writeFileSync(`out/concept-${k}.html`, mod.default());
  console.log('built', k);
}
