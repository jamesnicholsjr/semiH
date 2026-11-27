/* SemiHealthy — progressive enhancement for selection, copy, save and usual orders.
   Pages are fully readable without this script. No dependencies. */
(() => {
  const KEY = 'semihealthy:usuals:v1';
  const data = JSON.parse(document.getElementById('sh-data')?.textContent || '{"orders":{}}');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const live = $('#sh-live');
  const say = (msg) => { if (!live) return; live.textContent = ''; setTimeout(() => (live.textContent = msg), 30); };

  // ---------- storage ----------
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const write = (list) => { try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, 12))); } catch {} };
  const isSaved = (key) => read().some((u) => u.key === key);

  // ---------- copy ----------
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch {
      const t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} t.remove(); return ok;
    }
  }
  function flash(btn, label) {
    if (!btn) return; const orig = btn.dataset.label || btn.textContent; btn.dataset.label = orig;
    btn.textContent = label; btn.classList.add('is-done');
    clearTimeout(btn._t); btn._t = setTimeout(() => { btn.textContent = orig; btn.classList.remove('is-done'); }, 2200);
  }
  async function doCopy(key, btn) {
    const o = data.orders[key] || read().find((u) => u.key === key); if (!o) return;
    const ok = await copyText(o.copy);
    flash(btn, ok ? 'Copied' : 'Press and hold to copy');
    say(ok ? `Copied: ${o.copy}` : 'Copy was blocked by the browser.');
  }

  // ---------- save ----------
  function toggleSave(key) {
    const list = read(); const i = list.findIndex((u) => u.key === key);
    if (i >= 0) { list.splice(i, 1); write(list); say('Removed from your usual orders.'); }
    else { const o = data.orders[key]; if (!o) return; list.unshift({ ...o, savedAt: new Date().toISOString() }); write(list); say('Saved to your usual orders on this device.'); }
    sync();
  }

  // ---------- selection ----------
  let current = null;
  function showOrder(key, { scroll = false, updateUrl = true } = {}) {
    const art = $(`[data-order="${key}"]`); if (!art) return;
    const scope = art.closest('[data-scope]') || document;
    $$('[data-order]', scope).forEach((a) => (a.hidden = a !== art));
    $$('[data-craving]', scope).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.craving === key)));
    $$('[data-prompt]', scope).forEach((p) => (p.hidden = true));
    if (!reduce) { art.classList.remove('is-in'); void art.offsetWidth; art.classList.add('is-in'); }
    current = key; sync();
    if (updateUrl && document.body.dataset.page === 'restaurant') { const u = new URL(location.href); u.searchParams.set('order', key.split('/')[1]); history.replaceState(null, '', u); }
    if (scroll) requestAnimationFrame(() => art.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }));
  }
  function showRestaurant(slug, { scroll = false } = {}) {
    const panel = $(`[data-picker="${slug}"]`); if (!panel) return false;
    $$('[data-picker]').forEach((p) => (p.hidden = p !== panel));
    $$('[data-campaign]').forEach((c) => (c.hidden = true));
    $$('[data-restaurant]').forEach((b) => b.setAttribute('aria-current', String(b.dataset.restaurant === slug)));
    if (scroll) requestAnimationFrame(() => panel.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }));
    return true;
  }
  const narrow = () => matchMedia('(max-width: 820px)').matches;

  document.addEventListener('click', (e) => {
    const r = e.target.closest('[data-restaurant]');
    if (r && $(`[data-picker="${r.dataset.restaurant}"]`)) { e.preventDefault(); showRestaurant(r.dataset.restaurant, { scroll: narrow() }); return; }
    const c = e.target.closest('[data-craving]'); if (c) { e.preventDefault(); showOrder(c.dataset.craving, { scroll: narrow() || c.tagName === 'A' }); return; }
    const cp = e.target.closest('[data-copy]'); if (cp) { doCopy(cp.dataset.copy || current, cp); return; }
    const sv = e.target.closest('[data-save]'); if (sv) { toggleSave(sv.dataset.save || current); return; }
    const rm = e.target.closest('[data-remove]'); if (rm) { const list = read().filter((u) => u.key !== rm.dataset.remove); write(list); say('Removed.'); sync(); return; }
    const go = e.target.closest('[data-campaign-go]'); if (go) { e.preventDefault(); showRestaurant(go.dataset.r); showOrder(go.dataset.campaignGo, { scroll: narrow() }); }
  });

  // ---------- render usual orders + dock + save states ----------
  const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  function usualCard(u, full) {
    return `<li class="usual"><div class="usual-txt"><span class="usual-r">${esc(u.restaurant)}</span><span class="usual-h">${esc(u.headline)}</span><span class="usual-l">${esc(u.line)}</span></div>
      <div class="usual-act"><button class="btn btn-primary btn-sm" data-copy="${esc(u.key)}">Copy</button><a class="btn btn-ghost btn-sm" href="/${esc(u.slug)}/?order=${esc(u.id)}">Open</a>${full ? `<button class="btn btn-quiet btn-sm" data-remove="${esc(u.key)}" aria-label="Remove ${esc(u.headline)} from usual orders">Remove</button>` : ''}</div></li>`;
  }
  function sync() {
    const list = read();
    $$('[data-usual-count]').forEach((el) => { el.textContent = list.length ? String(list.length) : ''; el.hidden = !list.length; });
    $$('[data-usuals]').forEach((box) => {
      const full = box.dataset.usuals === 'full';
      const ul = $('ul', box); const items = full ? list : list.slice(0, 2);
      ul.innerHTML = items.map((u) => usualCard(u, full)).join('');
      box.hidden = !list.length && !full;
      const empty = $('[data-empty]', box); if (empty) empty.hidden = !!list.length;
      const more = $('[data-more]', box); if (more) more.hidden = list.length <= 2;
    });
    $$('[data-save]').forEach((b) => { const k = b.dataset.save || current; const on = !!k && isSaved(k); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Saved to my usuals' : (b.dataset.saveLabel || 'Save to my usuals'); });
    const dock = $('#dock');
    if (dock) { dock.hidden = !current; document.body.classList.toggle('has-dock', !!current); const o = data.orders[current]; const t = $('[data-dock-title]', dock); if (t && o) t.textContent = `${o.restaurant} · ${o.headline}`; }
  }

  // ---------- boot ----------
  const params = new URLSearchParams(location.search);
  const slug = document.body.dataset.slug;
  if (slug && params.get('order')) showOrder(`${slug}/${params.get('order')}`, { scroll: true, updateUrl: false });
  document.documentElement.classList.add('js');
  sync();
  addEventListener('storage', (e) => e.key === KEY && sync());
})();
