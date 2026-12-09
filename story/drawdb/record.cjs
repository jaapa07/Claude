// record.cjs OUTDIR : drives a local drawDB (npm run dev on :5173) through the demo and records it frame by frame.
// Writes OUTDIR/frames/NNNNN.jpg with OUTDIR/frames.json ([{f, t}], t in s), OUTDIR/marks.json (scene starts) and
// OUTDIR/events.json (clicks and keystrokes, for the sound). A drawn cursor with a click ring is injected, since a
// headless browser shows none. Viewport 1280x800 CSS px at 1.6875x = 2160x1350 frames.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2]; fs.mkdirSync(path.join(OUT, 'frames'), { recursive: true });
const URL = 'http://127.0.0.1:5173';
const CURSOR = `(() => {
  const c = document.createElement('div'); c.id = '__cur';
  c.innerHTML = '<svg width="26" height="30" viewBox="0 0 26 30"><path d="M2 2 L2 24 L8 18.5 L12.5 28 L16.5 26.2 L12 17 L20 17 Z" fill="#111" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>';
  Object.assign(c.style, { position: 'fixed', left: '-50px', top: '-50px', zIndex: 2147483647, pointerEvents: 'none', filter: 'drop-shadow(0 2px 3px rgba(0,0,0,.35))' });
  const st = document.createElement('style'); st.textContent = '.__ring{position:fixed;z-index:2147483646;pointer-events:none;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;border:3px solid #2f80ed;background:rgba(47,128,237,.18);animation:__r .45s ease-out forwards}@keyframes __r{from{transform:scale(.3);opacity:1}to{transform:scale(1.3);opacity:0}}';
  const add = () => { document.documentElement.appendChild(c); document.head.appendChild(st); };
  if (document.head) add(); else document.addEventListener('DOMContentLoaded', add);
  window.addEventListener('pointermove', e => { c.style.left = (e.clientX - 2) + 'px'; c.style.top = (e.clientY - 2) + 'px'; }, true);
  window.addEventListener('pointerdown', e => { const r = document.createElement('div'); r.className = '__ring'; r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px'; document.documentElement.appendChild(r); setTimeout(() => r.remove(), 500); }, true);
})();`;

(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1350 / 800, locale: 'pt-BR' });
  await c.addInitScript(CURSOR);
  const p = await c.newPage();
  const frames = [], marks = {}, events = []; let n = 0;
  const now = () => Date.now() / 1000;
  const mark = k => { marks[k] = now(); console.log('mark', k); };
  const cdp = await c.newCDPSession(p);
  cdp.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
    const f = `${String(++n).padStart(5, '0')}.jpg`; fs.writeFileSync(path.join(OUT, 'frames', f), Buffer.from(data, 'base64'));
    frames.push({ f, t: metadata.timestamp }); try { await cdp.send('Page.screencastFrameAck', { sessionId }); } catch (e) {}
  });
  const wait = ms => p.waitForTimeout(ms);
  const center = async loc => { const r = await loc.boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  const moveTo = async (x, y, steps = 18) => p.mouse.move(x, y, { steps });
  const clickAt = async (x, y, steps) => { await moveTo(x, y, steps); await wait(120); events.push({ t: now(), k: 'click' }); await p.mouse.click(x, y); };
  const click = async (loc, steps) => { const [x, y] = await center(loc); await clickAt(x, y, steps); };
  const type = async text => { for (const ch of text) { events.push({ t: now(), k: 'key' }); await p.keyboard.type(ch); await wait(85 + Math.random() * 40); } };

  await p.goto(URL + '/', { waitUntil: 'networkidle' });
  await moveTo(640, 700, 1); await wait(800);
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 90, maxWidth: 2160, maxHeight: 1350, everyNthFrame: 1 });
  mark('hook');
  // keep the page repainting slowly so the hook has frames: drift the cursor over the hero
  for (let i = 0; i < 40; i++) { await moveTo(560 + 120 * Math.sin(i / 7), 560 + 40 * Math.cos(i / 9), 2); await wait(60); }
  mark('start');
  await click(p.locator('a[href="/editor"]').last(), 25); await p.waitForURL('**/editor'); await wait(1500);
  await click(p.getByText('PostgreSQL', { exact: true }), 22); await wait(500);
  await click(p.getByRole('button', { name: /Continuar|Continue/ }), 18); await wait(700);
  await click(p.getByText('Blank canvas'), 18); await wait(400);
  await click(p.getByRole('button', { name: 'Criar' }), 18); await wait(900);

  const tbl = t => p.locator('foreignObject').filter({ has: p.locator(`text="${t}"`) }).first();
  async function place(t, x, y) { const r = await tbl(t).boundingBox(); if (Math.abs(r.x - x) < 6 && Math.abs(r.y - y) < 6) return; await moveTo(r.x + 70, r.y + 20, 16); await p.mouse.down(); events.push({ t: now(), k: 'grab' }); await p.mouse.move(x + 70, y + 20, { steps: 30 }); await p.mouse.up(); await wait(250); }
  mark('tables');
  const box = () => p.locator('.semi-collapse-item:has(> .semi-collapse-header[aria-expanded="true"])').filter({ hasText: 'Adicionar coluna' }).last();
  async function table(tname, cols, x, y) {
    await click(p.getByRole('button', { name: /Adicionar tabela/ }), 20); await wait(500);
    const fresh = p.locator('foreignObject').filter({ hasText: 'table_' }).first(); await wait(500); const r = await fresh.boundingBox();
    await moveTo(r.x + 70, r.y + 20, 16); await wait(150); await p.mouse.down(); events.push({ t: now(), k: 'grab' }); await p.mouse.move(x + 70, y + 20, { steps: 30 }); await p.mouse.up(); await wait(350);
    console.log('fresh', JSON.stringify(r), '->', JSON.stringify(await fresh.boundingBox()));
    const hdr = p.locator('.semi-collapse-header').filter({ hasText: 'table_' }).last();
    if ((await hdr.getAttribute('aria-expanded')) !== 'true') { const hb = await hdr.boundingBox(); await clickAt(hb.x + hb.width - 16, hb.y + hb.height / 2, 14); await wait(450); }
    await click(box().locator('input[placeholder="Nome"]').first(), 14); await p.keyboard.press('Control+A'); await type(tname); await wait(200);
    for (const [col, typ] of cols) {
      await click(box().locator('button', { hasText: 'Adicionar coluna' }), 16); await wait(300);
      await click(box().locator('input[placeholder="Nome"]').last(), 12); await p.keyboard.press('Control+A'); await type(col);
      await click(box().locator('.semi-select').filter({ hasText: 'Tipo' }).last(), 12); await wait(250);
      await type(typ); await wait(250); events.push({ t: now(), k: 'key' }); await p.keyboard.press('Enter'); await wait(300);
    }
  }
  await table('clientes', [['nome', 'VARCHAR'], ['email', 'VARCHAR']], 392, 120);
  await table('pedidos', [['cliente_id', 'INTEGER'], ['total', 'DECIMAL']], 392, 420);
  await wait(400);

  mark('link');
  await place('clientes', 392, 120); await place('pedidos', 392, 420); await wait(300);
  const dot = tbl('pedidos').locator('div.group', { hasText: 'cliente_id' }).locator('button').first(); const d = await dot.boundingBox();
  const tg = await tbl('clientes').locator('div.group').first().boundingBox();
  await moveTo(d.x + 5, d.y + 5, 18); await wait(250); await p.mouse.down(); events.push({ t: now(), k: 'grab' });
  await p.mouse.move(tg.x + tg.width / 2, tg.y + tg.height / 2, { steps: 50 }); await wait(250);
  await p.mouse.up(); events.push({ t: now(), k: 'drop' }); await wait(1600);

  mark('sql');
  await click(p.getByText('Arquivo', { exact: true }), 22); await wait(700);
  await click(p.locator('.semi-dropdown-item', { hasText: 'Exportar SQL' }), 14); await wait(1200);
  await moveTo(1180, 760, 30); await wait(2500);
  mark('end');
  await wait(1500); mark('stop');
  await cdp.send('Page.stopScreencast'); await wait(300);
  fs.writeFileSync(path.join(OUT, 'frames.json'), JSON.stringify(frames));
  fs.writeFileSync(path.join(OUT, 'marks.json'), JSON.stringify(marks, null, 1));
  fs.writeFileSync(path.join(OUT, 'events.json'), JSON.stringify(events));
  console.log(n, 'frames over', (frames[frames.length - 1].t - frames[0].t).toFixed(1), 's');
  await b.close();
})();
