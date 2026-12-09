// record.cjs OUTDIR : drives a local Kestra (server local on :8080, demo flow empresa.dados/etl_vendas) through the demo
// and records it frame by frame (CDP screencast). Writes OUTDIR/frames/NNNNN.jpg, frames.json, marks.json, events.json.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2]; fs.mkdirSync(path.join(OUT, 'frames'), { recursive: true });
const URL = 'http://127.0.0.1:8080';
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
  const c = await b.newContext({ viewport: { width: 1280, height: 800 }, locale: 'pt-BR' });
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
  const moveTo = async (x, y, steps = 18) => p.mouse.move(x, y, { steps });
  const clickAt = async (x, y, steps) => { await moveTo(x, y, steps); await wait(120); events.push({ t: now(), k: 'click' }); await p.mouse.click(x, y); };

  await p.goto(URL + '/ui/login', { waitUntil: 'load' }); await wait(1200);
  await p.locator('input:not([type=hidden])').first().fill('demo@kestra.io'); await p.locator('input[type=password]').fill('Demo1234'); await p.keyboard.press('Enter'); await wait(2500);
  await p.goto(URL + '/ui/main/flows/edit/empresa.dados/etl_vendas/edit', { waitUntil: 'load' }); await wait(4000);
  await p.getByText('Topology', { exact: true }).first().click(); await wait(2000);
  await moveTo(520, 700, 1); await wait(600);
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 1280, maxHeight: 800, everyNthFrame: 1 });
  mark('hook');
  for (let i = 0; i < 36; i++) { await moveTo(470 + 90 * Math.sin(i / 6), 300 + 160 * (i / 36), 2); await wait(60); }
  mark('yaml');
  await moveTo(270, 295, 16); await wait(200); events.push({ t: now(), k: 'grab' }); await p.mouse.down();
  await p.mouse.move(640, 567, { steps: 60 }); await p.mouse.up(); events.push({ t: now(), k: 'drop' }); await wait(900);
  await moveTo(600, 520, 20); await wait(700);
  mark('topo');
  for (const [x, y] of [[1015, 355], [1015, 470], [930, 607], [1100, 607], [1015, 722]]) { await moveTo(x, y, 18); await wait(380); }
  mark('run');
  await clickAt(1114, 29, 22); await wait(900);
  await clickAt(944, 313, 20); await p.waitForURL('**/executions/**'); await wait(300);
  await moveTo(800, 470, 25);
  for (let i = 0; i < 30; i++) { await moveTo(800 + 60 * Math.sin(i / 5), 470 + 60 * Math.sin(i / 8), 2); await wait(120); }
  mark('end');
  await moveTo(1110, 243, 25); await wait(2600); mark('stop');
  await cdp.send('Page.stopScreencast'); await wait(300);
  fs.writeFileSync(path.join(OUT, 'frames.json'), JSON.stringify(frames));
  fs.writeFileSync(path.join(OUT, 'marks.json'), JSON.stringify(marks, null, 1));
  fs.writeFileSync(path.join(OUT, 'events.json'), JSON.stringify(events));
  console.log(n, 'frames over', (frames[frames.length - 1].t - frames[0].t).toFixed(1), 's');
  await b.close();
})();
