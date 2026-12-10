// record.cjs PAGE_HTML OUTDIR : scrolls the rendered ai-engineering-hub page (build_page.py) through the demo and records it
// frame by frame (CDP screencast, 900x800). Writes OUTDIR/frames/NNNNN.jpg, frames.json, marks.json, events.json.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const PAGE = process.argv[2], OUT = process.argv[3]; fs.mkdirSync(path.join(OUT, 'frames'), { recursive: true });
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
  const c = await b.newContext({ viewport: { width: 900, height: 800 } });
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
  // smooth scroll so that element matching (selector, text) sits at `top` px; then optionally highlight it
  const go = (sel, re, top = 40, ms = 900) => { events.push({ t: now(), k: 'grab' }); return p.evaluate(([sel, re, top, ms]) => new Promise(res => {
    const e = sel === 'top' ? null : [...document.querySelectorAll(sel)].find(x => new RegExp(re).test(x.innerText));
    const y0 = scrollY, y1 = e ? e.getBoundingClientRect().top + scrollY - top : 0, t0 = performance.now();
    const f = t => { const u = Math.min(1, (t - t0) / ms), k = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; scrollTo(0, y0 + (y1 - y0) * k); u < 1 ? requestAnimationFrame(f) : res(); };
    requestAnimationFrame(f); }), [sel, re, top, ms]); };
  const hl = async (sel, re) => { events.push({ t: now(), k: 'click' }); const r = await p.evaluate(([sel, re]) => { const e = [...document.querySelectorAll(sel)].find(x => new RegExp(re).test(x.innerText)); e.classList.add('hl'); const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; }, [sel, re]); return r; };
  const point = async (sel, re, steps = 16) => { const r = await hl(sel, re); await moveTo(r[0] + Math.min(r[2] * 0.6, 300), r[1] + r[3] / 2, steps); };

  await p.goto('file://' + path.resolve(PAGE)); await wait(1500);
  await moveTo(700, 700, 1);
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 900, maxHeight: 800, everyNthFrame: 1 });
  mark('hook');
  await wait(500); await go('article img', '', 0, 1600);
  await go('article h1', 'AI Engineering Hub', -420, 1400); await wait(300);
  mark('topics');
  await go('article h2', 'Why This Repo', 80, 900); await wait(200);
  await point('article li', 'Production-Ready'); await wait(700);
  await point('article li', 'LLMs, RAG, Agents'); await wait(700);
  await point('article li', 'AI agent'); await wait(500);
  await go('article h2', 'Table of Contents', 80, 800); await wait(200);
  await point('article li', '^Beginner Projects'); await wait(250); await point('article li', '^Intermediate Projects'); await wait(250); await point('article li', '^Advanced Projects'); await wait(800);
  mark('levels');
  await go('article h3', 'Beginner Projects', 60, 900); await point('article h3', 'Beginner Projects'); await wait(1000);
  await go('article h3', 'Intermediate Projects', 60, 1000); await point('article h3', 'Intermediate Projects'); await wait(1000);
  await go('article h3', 'Advanced Projects', 60, 1000); await point('article h3', 'Advanced Projects'); await wait(1000);
  mark('projects');
  await go('article h4', 'OCR & Vision', 60, 900); await point('article li', 'Llama OCR'); await wait(500);
  await go('article h4', 'MCP \\(Model', 60, 900); await point('article li', 'MCP', 14); await wait(500);
  await go('article h4', 'Voice & Audio', 60, 700); await point('article li', 'Real-time Voice Bot', 14); await wait(500);
  await go('article h4', 'Fine-tuning', 60, 700); await point('article li', 'DeepSeek Fine-tuning|Fine-tun', 14); await wait(600);
  mark('end');
  await go('top', '', 0, 1000);
  const s = await p.locator('#star').boundingBox(); await moveTo(s.x + s.width / 2, s.y + s.height / 2, 20); await wait(150);
  events.push({ t: now(), k: 'click' }); await p.mouse.down(); await p.evaluate(() => { const e = document.getElementById('star'); e.classList.add('on'); e.textContent = '★ Starred'; }); await p.mouse.up();
  await wait(2600); mark('stop');
  await cdp.send('Page.stopScreencast'); await wait(300);
  fs.writeFileSync(path.join(OUT, 'frames.json'), JSON.stringify(frames));
  fs.writeFileSync(path.join(OUT, 'marks.json'), JSON.stringify(marks, null, 1));
  fs.writeFileSync(path.join(OUT, 'events.json'), JSON.stringify(events));
  console.log(n, 'frames over', (frames[frames.length - 1].t - frames[0].t).toFixed(1), 's');
  await b.close();
})();
