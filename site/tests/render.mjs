// Renders review screenshots of Concept D against the local server, and runs interaction checks.
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
import fs from 'node:fs';
const BASE = process.env.BASE_URL || 'http://localhost:8765';
const CHROME = process.env.CHROME_PATH || undefined;
const OUT = (process.env.RENDER_DIR ? process.env.RENDER_DIR.replace(/\/?$/, '/') : new URL('../../renders/', import.meta.url).pathname); fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch(CHROME ? { executablePath: CHROME } : {});
const log = [];
const check = (name, ok, detail = '') => { log.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`); };

async function ctx(width) {
  const c = await browser.newContext({ viewport: { width, height: width < 600 ? 844 : 900 }, deviceScaleFactor: width < 600 ? 2 : 1, reducedMotion: 'reduce' });
  await c.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE });
  return c;
}
async function settle(p) { await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(250); }
async function shot(p, name, full = true) { await settle(p); await p.screenshot({ path: OUT + name + '.png', fullPage: full }); }

for (const [w, tag] of [[1440, 'desktop-1440'], [390, 'mobile-390']]) {
  const c = await ctx(w); const p = await c.newPage();
  // 1. home, first visit
  await p.goto(BASE + '/'); await shot(p, `01-home-first-visit-${tag}`);
  if (w < 600) await shot(p, `01b-home-first-visit-${tag}-above-fold`, false);
  check(`[${tag}] no saved orders shown on first visit`, await p.locator('[data-usuals]').isHidden());
  const sw = await p.evaluate(() => document.documentElement.scrollWidth); check(`[${tag}] home has no horizontal overflow`, sw <= w, `scrollWidth ${sw}`);
  if (w < 600) { const box = await p.locator('.places').boundingBox(); check(`[${tag}] all six restaurants visible above the fold`, box.y + box.height <= 844, `list ends at ${Math.round(box.y + box.height)}px`); }

  // 2. home: select restaurant + craving (two interactions)
  await p.click('[data-restaurant="chick-fil-a"]');
  await p.click('[data-craving="chick-fil-a/waffle-fries"]');
  await p.waitForTimeout(400);
  check(`[${tag}] two taps from home reveal a full order`, await p.locator('[data-order="chick-fil-a/waffle-fries"]').first().isVisible());
  await shot(p, `02-home-order-selected-${tag}`);
  if (w < 600) await shot(p, `02b-home-order-selected-${tag}-viewport`, false);
  // copy
  await p.locator('[data-order="chick-fil-a/waffle-fries"] [data-copy]').click();
  const clip = await p.evaluate(() => navigator.clipboard.readText());
  check(`[${tag}] copy puts the order on the clipboard`, clip.startsWith('Chick-fil-A order: Grilled Chicken Sandwich'), clip);
  // save
  await p.locator('[data-order="chick-fil-a/waffle-fries"] [data-save]').click();
  const saved = await p.evaluate(() => JSON.parse(localStorage.getItem('semihealthy:usuals:v1') || '[]').length);
  check(`[${tag}] save writes to localStorage`, saved === 1);

  // 3. home, returning visitor (real saved order)
  await p.goto(BASE + '/'); await p.waitForTimeout(200);
  check(`[${tag}] saved order appears for returning visitor`, await p.locator('[data-usuals]').isVisible());
  await shot(p, `03-home-returning-${tag}`, w >= 600 ? true : false);

  // 4. Chick-fil-A arrival
  const c2 = await ctx(w); const p2 = await c2.newPage();
  await p2.goto(BASE + '/chick-fil-a/'); await shot(p2, `04-chick-fil-a-${tag}`);
  if (w < 600) await shot(p2, `04b-chick-fil-a-${tag}-above-fold`, false);
  const sw2 = await p2.evaluate(() => document.documentElement.scrollWidth); check(`[${tag}] Chick-fil-A page has no horizontal overflow`, sw2 <= w, `scrollWidth ${sw2}`);

  // 5. selected order state via URL
  await p2.goto(BASE + '/chick-fil-a/?order=waffle-fries'); await p2.waitForTimeout(500);
  await shot(p2, `05-chick-fil-a-selected-${tag}`);
  if (w < 600) await shot(p2, `05b-chick-fil-a-selected-${tag}-viewport`, false);
  check(`[${tag}] ?order= deep link opens that order`, await p2.locator('#order-chick-fil-a-waffle-fries').isVisible());
  if (w < 600) check(`[${tag}] sticky copy bar visible with an order selected`, await p2.locator('#dock').isVisible());

  // keyboard: tab to a craving and activate with Enter
  await p2.goto(BASE + '/chick-fil-a/');
  await p2.focus('[data-craving="chick-fil-a/sauce"]'); await p2.keyboard.press('Enter'); await p2.waitForTimeout(300);
  check(`[${tag}] keyboard Enter selects a craving`, await p2.locator('#order-chick-fil-a-sauce').isVisible());
  await c.close(); await c2.close();
}
// no-JS: all five orders readable
const nj = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } }); const pn = await nj.newPage();
await pn.goto(BASE + '/chick-fil-a/');
const txt = await pn.locator('.all-list').innerText();
check('no-JS: all five orders are in the HTML', ['Keep the fries.', 'Keep the original.', 'Keep the crunch.', 'Keep the sauce.', 'Keep the biscuit.'].every((h) => txt.includes(h)));
await browser.close();
fs.writeFileSync(OUT + 'checks.txt', log.join('\n') + '\n');
console.log(log.join('\n'));
