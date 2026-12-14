// record.cjs OUTDIR : plays anim.html (served on :8766) with beat times matched to the narration and records it frame by frame
// (CDP screencast, 900x800). Writes frames/, frames.json, marks.json (scene starts), events.json (pops for the sound).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2]; fs.mkdirSync(path.join(OUT, 'frames'), { recursive: true });
const T = { acoes: 6.0, words: [6.5, 7.3, 7.9, 8.65, 9.65], criadores: 10.9, atencao: 14.7, stop: 19.0 };
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 900, height: 800 } }); const p = await c.newPage();
  const frames = [], events = []; let n = 0; const now = () => Date.now() / 1000;
  await p.exposeBinding('__ev', (_, k) => { events.push({ t: now(), k: k === 'pop' ? 'click' : 'none' }); });
  const cdp = await c.newCDPSession(p);
  cdp.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
    const f = `${String(++n).padStart(5, '0')}.jpg`; fs.writeFileSync(path.join(OUT, 'frames', f), Buffer.from(data, 'base64'));
    frames.push({ f, t: metadata.timestamp }); try { await cdp.send('Page.screencastFrameAck', { sessionId }); } catch (e) {}
  });
  await p.goto('http://127.0.0.1:8766/anim.html'); await p.waitForTimeout(1000);
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 900, maxHeight: 800, everyNthFrame: 1 });
  const t0 = now(); p.evaluate(T => window.start(T), T);
  // keep the page repainting so still moments still get frames
  while (now() - t0 < T.stop + 0.4) { await p.mouse.move(450 + 5 * Math.sin(now()), 790); await p.waitForTimeout(40); }
  await cdp.send('Page.stopScreencast'); await p.waitForTimeout(300);
  const marks = { predict: t0, acoes: t0 + T.acoes, criadores: t0 + T.criadores, atencao: t0 + T.atencao, stop: t0 + T.stop };
  fs.writeFileSync(path.join(OUT, 'frames.json'), JSON.stringify(frames));
  fs.writeFileSync(path.join(OUT, 'marks.json'), JSON.stringify(marks, null, 1));
  fs.writeFileSync(path.join(OUT, 'events.json'), JSON.stringify(events));
  console.log(n, 'frames over', (frames[frames.length - 1].t - frames[0].t).toFixed(1), 's');
  await b.close();
})();
