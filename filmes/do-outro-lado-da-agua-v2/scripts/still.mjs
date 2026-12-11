// Stills: node scripts/still.mjs <episode-dir> t1 t2 … [--w 1080 --h 1920] [--out dir] → <out>/t_<t>.jpg
import { chromium } from 'playwright-core'; import fs from 'fs'; import path from 'path';
import { serve } from './serve.mjs';
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf(k); if (i < 0) return d; const v = a[i + 1]; a.splice(i, 2); return v; };
const W = +opt('--w', 1080), H = +opt('--h', 1920), out = opt('--out', null), q = opt('--q', '');
const dir = path.resolve(a.shift()), ts = a.map(Number), od = path.resolve(out || path.join(dir, 'out', 'stills')); fs.mkdirSync(od, { recursive: true });
const { port, root, close } = await serve();
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: W, height: H } }); p.setDefaultTimeout(900000);
p.on('pageerror', e => { console.error('[pageerror]', e.message); process.exitCode = 1; }); p.on('console', m => { if (m.type() === 'error') console.error('[page]', m.text().slice(0, 300)); });
await p.goto(`http://127.0.0.1:${port}/${path.relative(root, dir)}/index.html?w=${W}&h=${H}&${q}`); await p.waitForFunction('window.READY === true');
for (const t of ts) { const t0 = Date.now(); await p.evaluate(t => window.render(t), t); const f = path.join(od, `t_${t}.jpg`); await p.screenshot({ path: f, type: 'jpeg', quality: 90 }); console.log(f, Date.now() - t0, 'ms'); }
await b.close(); close();
