// record.cjs SCRIPT.sculta OUTDIR : plays the agent-terminal + live 3D viewer page (viewer.html served on :8765 with three.js
// and the GLB that sculta exported) and records it frame by frame (CDP screencast, 900x800). Writes frames/, frames.json,
// marks.json (fixed scene starts), events.json (key ticks while typing, a pop when each part appears).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const SRC = fs.readFileSync(process.argv[2], 'utf8'), OUT = process.argv[3]; fs.mkdirSync(path.join(OUT, 'frames'), { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const c = await b.newContext({ viewport: { width: 900, height: 800 } }); const p = await c.newPage();
  const frames = [], events = []; let n = 0; const now = () => Date.now() / 1000;
  await p.exposeBinding('__ev', (_, k) => { events.push({ t: now(), k }); });
  await p.addInitScript(() => { window.__key = () => window.__ev('key'); window.__pop = () => window.__ev('drop'); });
  const cdp = await c.newCDPSession(p);
  cdp.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
    const f = `${String(++n).padStart(5, '0')}.jpg`; fs.writeFileSync(path.join(OUT, 'frames', f), Buffer.from(data, 'base64'));
    frames.push({ f, t: metadata.timestamp }); try { await cdp.send('Page.screencastFrameAck', { sessionId }); } catch (e) {}
  });
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForFunction(() => window.ready && window.ready(), null, { timeout: 30000 }); await p.waitForTimeout(800);
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 900, maxHeight: 800, everyNthFrame: 1 });
  const t0 = now();
  await p.evaluate(s => window.run(s, 6.5), SRC); console.log('typed at', (now() - t0).toFixed(1));
  await p.evaluate(() => window.finish('27.53ms')); console.log('finished at', (now() - t0).toFixed(1));
  for (const i of [1, 2, 3]) { events.push({ t: now(), k: 'click' }); await p.evaluate(i => badge(i), i); await p.waitForTimeout(600); }
  while (now() - t0 < 15.4) await p.waitForTimeout(100);
  await cdp.send('Page.stopScreencast'); await p.waitForTimeout(300);
  const marks = { hook: t0, code: t0 + 4.0, rust: t0 + 8.4, end: t0 + 11.5, stop: t0 + 15.0 };
  fs.writeFileSync(path.join(OUT, 'frames.json'), JSON.stringify(frames));
  fs.writeFileSync(path.join(OUT, 'marks.json'), JSON.stringify(marks, null, 1));
  fs.writeFileSync(path.join(OUT, 'events.json'), JSON.stringify(events));
  console.log(n, 'frames over', (frames[frames.length - 1].t - frames[0].t).toFixed(1), 's');
  await b.close();
})();
