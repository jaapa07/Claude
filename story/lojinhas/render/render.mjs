// render.mjs — drive player.html in headless Chromium (SwiftShader WebGL) to write frames, stills or the audio mix.
//   node render/render.mjs ep01 --stills 0,5.5,30 [--w 1080 --h 1920 --q preview] [--out out/stills]
//   node render/render.mjs ep01 --frames [--from 0 --to 1800] --w 2160 --h 3840 --q final --out out/ep01/frames
//   node render/render.mjs ep01 --audio --out out/ep01        (writes mix_sfx_music.wav + cues.json)
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
import { serve, ROOT } from './serve.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const a = process.argv.slice(2), ep = a[0];
const opt = (k, d) => a.includes(k) ? a[a.indexOf(k) + 1] : d;
const W = +opt('--w', 1080), H = +opt('--h', 1920), Q = opt('--q', 'preview'), fps = 30, extra = opt('--params', '');
const out = path.resolve(opt('--out', path.join(ROOT, 'out', ep, a.includes('--frames') ? 'frames' : 'stills')));
fs.mkdirSync(out, { recursive: true });
const srv = await serve();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-watchdog', '--js-flags=--max-old-space-size=8192'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
const errors = []; page.on('pageerror', e => { errors.push(String(e)); page.evaluate('window.__ERR = 1').catch(() => {}); }); page.on('console', m => { if (['error', 'warning'].includes(m.type())) errors.push(m.text()); if (m.text().startsWith('[ep]')) console.log(m.text()); });
const url = `http://127.0.0.1:${srv.address().port}/player.html?ep=${ep}&w=${W}&h=${H}&q=${Q}${extra ? '&' + extra : ''}`;
await page.goto(url);
try { await page.waitForFunction(() => window.READY === true || window.__ERR, null, { timeout: 600000, polling: 500 }); if (!(await page.evaluate('window.READY'))) throw 0; }
catch (e) { console.log('page never became ready:\n' + errors.slice(0, 8).join('\n')); process.exit(1); }
const dur = await page.evaluate('ENGINE.duration');
const t0 = Date.now();
if (a.includes('--audio')) {
  const res = await page.evaluate(async () => { const r = await ENGINE.audio(); return { wav: r.wavBase64, cues: r.cues }; });
  fs.writeFileSync(path.join(out, 'mix_sfx_music.wav'), Buffer.from(res.wav, 'base64'));
  fs.writeFileSync(path.join(out, 'cues.json'), JSON.stringify({ cues: res.cues, voices: await page.evaluate('ENGINE.voices') }, null, 1));
  console.log('audio written', ((Date.now() - t0) / 1000).toFixed(1), 's');
} else {
  const times = a.includes('--stills') ? opt('--stills').split(',').map(Number)
    : (() => { const f0 = +opt('--from', 0), f1 = Math.min(+opt('--to', Math.round(dur * fps)), Math.round(dur * fps)), st = +opt('--step', 1); const r = []; for (let f = f0; f < f1; f += st) r.push(f / fps); return r; })();
  const skip = a.includes('--resume');
  for (let i = 0; i < times.length; i++) {
    const t = times[i], name = a.includes('--stills') ? `t${t.toFixed(2).padStart(6, '0')}.jpg` : `f${String(Math.round(t * fps)).padStart(5, '0')}.jpg`;
    const file = path.join(out, name); if (skip && fs.existsSync(file)) continue;
    const data = await page.evaluate(t => ENGINE.jpeg(t, 0.94), t);
    fs.writeFileSync(file + '.part', Buffer.from(data.split(',')[1], 'base64')); fs.renameSync(file + '.part', file);
    if (i % 30 === 0 || a.includes('--stills')) console.log(`${name}  ${i + 1}/${times.length}  ${((Date.now() - t0) / 1000 / (i + 1)).toFixed(2)} s/frame`);
  }
}
if (errors.length) console.log('PAGE MESSAGES:\n' + [...new Set(errors)].slice(0, 10).join('\n'));
await browser.close(); srv.close();
