// record.cjs PAGE_HTML OUTDIR : scrolls the x-algorithm page (build_page.py) through the demo and records it frame by frame
// (CDP screencast, 900x800). Writes frames/, frames.json, marks.json, events.json.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const PAGE = process.argv[2], OUT = process.argv[3]; fs.mkdirSync(path.join(OUT, 'frames'), { recursive: true });
const SC = JSON.parse(process.argv[4]);   // scene lengths (s): hook, pipeline, pesos, end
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
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 900, height: 800 } });
  await c.addInitScript(CURSOR); const p = await c.newPage();
  const frames = [], marks = {}, events = []; let n = 0; const now = () => Date.now() / 1000;
  const cdp = await c.newCDPSession(p);
  cdp.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
    const f = `${String(++n).padStart(5, '0')}.jpg`; fs.writeFileSync(path.join(OUT, 'frames', f), Buffer.from(data, 'base64'));
    frames.push({ f, t: metadata.timestamp }); try { await cdp.send('Page.screencastFrameAck', { sessionId }); } catch (e) {}
  });
  const wait = ms => p.waitForTimeout(ms), moveTo = (x, y, s = 18) => p.mouse.move(x, y, { steps: s });
  let T0; const until = async s => { while (now() - T0 < s) await wait(30); };
  const scrollTo = (y, ms = 900) => { events.push({ t: now(), k: 'grab' }); return p.evaluate(([y1, ms]) => new Promise(res => {
    const y0 = scrollY, t0 = performance.now(); const f = t => { const u = Math.min(1, (t - t0) / ms), k = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; scrollTo(0, y0 + (y1 - y0) * k); u < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); }), [y, ms]); };
  // document y of an element / of a text inside the diagram
  const yOf = sel => p.evaluate(s => document.querySelector(s).getBoundingClientRect().top + scrollY, sel);
  const preBox = txt => p.evaluate(t => { const pre = document.getElementById('diag'); const w = document.createTreeWalker(pre, NodeFilter.SHOW_TEXT); let nd;
    while ((nd = w.nextNode())) { const i = nd.data.indexOf(t); if (i >= 0) { const r = document.createRange(); r.setStart(nd, i); r.setEnd(nd, i + t.length); const b = r.getBoundingClientRect(); return [b.left, b.top + scrollY, b.width, b.height]; } } }, txt);
  const mark = async (txt, h) => { const [x, y, w] = await preBox(txt); events.push({ t: now(), k: 'click' });
    await p.evaluate(([x, y, h]) => { const d = document.createElement('div'); d.className = 'prehl'; Object.assign(d.style, { position: 'absolute', left: (x - 10) + 'px', top: (y - 6) + 'px', width: '440px', height: h + 'px', border: '2px solid #4493f8', borderRadius: '6px', background: 'rgba(68,147,248,.14)' }); document.body.appendChild(d); }, [x, y, h]);
    await moveTo(x + w + 20, y - (await p.evaluate(() => scrollY)) + 8, 14); };
  const line = async (sub, cls) => { const r = await p.evaluate(([s, c]) => { const e = [...document.querySelectorAll('.cl')].find(x => x.textContent.includes(s)); e.classList.add(c); const b = e.getBoundingClientRect(); return [b.top + scrollY, b.height, e.querySelector('.nu') ? e.querySelector('.nu').getBoundingClientRect().right : 500]; }, [sub, cls]); events.push({ t: now(), k: 'click' }); return r; };

  await p.goto('file://' + path.resolve(PAGE)); await wait(800); await moveTo(700, 700, 1);
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 900, maxHeight: 800, everyNthFrame: 1 });
  T0 = now(); const at = [0]; for (const s of SC) at.push(at[at.length - 1] + s);
  marks.hook = T0;
  await wait(600); await scrollTo(150, 900);
  for (const [i, d] of ['home-mixer', 'phoenix', 'thunder', 'simclusters', 'visibility-filtering'].entries()) {
    await p.evaluate(d => document.querySelector(`.row[data-d="${d}"]`).classList.add('hl'), d); events.push({ t: now(), k: 'click' });
    const y = await p.evaluate(d => document.querySelector(`.row[data-d="${d}"]`).getBoundingClientRect().top + 18, d); await moveTo(360, y, 12); await wait(520);
  }
  await until(at[1]); marks.pipeline = now();
  await scrollTo((await yOf('#diag')) - 10 + 150, 1000);
  await wait(300); await scrollTo((await preBox('2. '))[1] - 120, 700); await until(at[1] + 3.0); await mark('CANDIDATE SOURCES', 92);
  await until(at[1] + 3.5); await scrollTo((await preBox('4. '))[1] - 330, 600); await mark('PRE-SCORING FILTERS', 64);
  await until(at[1] + 4.6); await scrollTo((await preBox('5. '))[1] - 330, 500); await mark('5. SCORING', 66);
  await until(at[2]); marks.pesos = now();
  const r1 = await p.evaluate(() => [...document.querySelectorAll('.cl')].find(x => x.textContent.includes('FavoriteWeight')).getBoundingClientRect().top + scrollY);
  await scrollTo(r1 - 200, 1000); await until(at[2] + 2.0);
  let [y, h, x] = await line('reply_weight", 5.0', 'hl'); await moveTo(x + 12, y - await p.evaluate(() => scrollY) + h / 2, 16); await until(at[2] + 4.2);
  [y, h, x] = await p.evaluate(() => { const L = [...document.querySelectorAll('.cl')]; const i = L.findIndex(x => x.textContent.includes('"rust_home_mixer_favorite_weight"')); const e = L[i + 1]; e.classList.add('hl'); const b = e.getBoundingClientRect(); return [b.top + scrollY, b.height, e.querySelector('.nu').getBoundingClientRect().right]; });
  events.push({ t: now(), k: 'click' }); await moveTo(x + 12, y - await p.evaluate(() => scrollY) + h / 2, 16); await until(at[2] + 5.2);
  const r2 = await p.evaluate(() => [...document.querySelectorAll('.cl')].find(x => x.textContent.includes('ReportWeight')).getBoundingClientRect().top + scrollY);
  await scrollTo(r2 - 520, 1300); [y, h, x] = await line('ReportWeight', 'neg'); await moveTo(x + 12, y - await p.evaluate(() => scrollY) + h / 2, 16);
  await until(at[3]); marks.end = now();
  await scrollTo(0, 1000); const s = await p.locator('#star').boundingBox(); await moveTo(s.x + s.width / 2, s.y + s.height / 2, 18); await wait(150);
  events.push({ t: now(), k: 'click' }); await p.mouse.down(); await p.evaluate(() => { const e = document.getElementById('star'); e.classList.add('on'); e.textContent = '★ Starred'; }); await p.mouse.up();
  await until(at[4]); marks.stop = now();
  await cdp.send('Page.stopScreencast'); await wait(300);
  fs.writeFileSync(path.join(OUT, 'frames.json'), JSON.stringify(frames)); fs.writeFileSync(path.join(OUT, 'marks.json'), JSON.stringify(marks, null, 1)); fs.writeFileSync(path.join(OUT, 'events.json'), JSON.stringify(events));
  console.log(n, 'frames', JSON.stringify(Object.fromEntries(Object.entries(marks).map(([k, v]) => [k, (v - T0).toFixed(2)]))));
  await b.close();
})();
