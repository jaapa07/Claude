// Offline deterministic renderer: every frame is window.render(f / fps) in headless Chromium (WebGL via SwiftShader on CPU),
// split across N workers (each its own browser + its own ffmpeg segment), then joined. Picture only; scripts/produce.sh muxes the audio.
// node scripts/render.mjs <episode-dir> [--profile preview|fhd|uhd] [--fps 30] [--workers 4] [--out file.mp4] [--from s --to s]
// Prints "PROGRESS done/total eta=Ns" lines (the production UI reads them).
import fs from 'fs'; import path from 'path'; import { spawn, execFileSync } from 'child_process';
import { chromium } from 'playwright-core'; import { serve } from './serve.mjs';
export const PROFILES = { preview: [720, 1280], fhd: [1080, 1920], uhd: [2160, 3840] };
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf(k); if (i < 0) return d; const v = a[i + 1]; a.splice(i, 2); return v; };
const prof = opt('--profile', 'fhd'), [W, H] = PROFILES[prof] || (() => { console.error('perfil desconhecido', prof); process.exit(2); })();
const FPS = +opt('--fps', 30), WK = +opt('--workers', 4), from = opt('--from', null), to = opt('--to', null);
const dir = path.resolve(a.shift() || ''); if (!fs.existsSync(path.join(dir, 'episode.js'))) { console.error('pasta de episódio inválida:', dir); process.exit(2); }
const out = path.resolve(opt('--out', path.join(dir, 'out', `video-${prof}.mp4`)));
const segDir = fs.mkdtempSync(path.join(path.dirname(out), '.segs-')); fs.mkdirSync(path.dirname(out), { recursive: true });
const q = `w=${W}&h=${H}` + (from !== null ? `&from=${from}` : '') + (to !== null ? `&to=${to}` : '');
const { port, root, close } = await serve();
const url = `http://127.0.0.1:${port}/${path.relative(root, dir)}/index.html?${q}`;
const procs = new Set(); let finished = false;
const cleanup = () => { for (const p of procs) p.kill('SIGKILL'); if (!finished) try { fs.rmSync(segDir, { recursive: true, force: true }); } catch {} };
process.on('SIGINT', () => { cleanup(); process.exit(130); }); process.on('SIGTERM', () => { cleanup(); process.exit(143); });
const fail = m => { console.error('ERRO', m); cleanup(); process.exit(1); };
async function open() {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: W, height: H } }); p.setDefaultTimeout(900000);
  p.on('pageerror', e => fail('erro na página: ' + e.message));
  await p.goto(url); await p.waitForFunction('window.READY === true'); return { b, p };
}
const probe = await open(); const DUR = await probe.p.evaluate(() => window.DUR); await probe.b.close();
const TOTAL = Math.round(DUR * FPS), per = Math.ceil(TOTAL / WK), t0 = Date.now(); let done = 0;
console.log(`render ${path.basename(dir)} ${W}x${H} ${FPS}fps ${TOTAL} quadros, ${WK} workers`);
await Promise.all([...Array(WK)].map(async (_, w) => {
  const f0 = w * per, f1 = Math.min(TOTAL, f0 + per); if (f0 >= f1) return;
  const { b, p } = await open();
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', prof === 'uhd' ? '16' : '14', '-pix_fmt', 'yuv420p', '-r', String(FPS), `seg_${w}.mp4`], { cwd: segDir, stdio: ['pipe', 'inherit', 'inherit'] });
  procs.add(ff); const closed = new Promise(r => ff.on('close', r));
  for (let f = f0; f < f1; f++) {
    await p.evaluate(t => window.render(t), f / FPS);
    const buf = await p.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    done++; if (done % 30 === 0) { const el = (Date.now() - t0) / 1000; console.log(`PROGRESS ${done}/${TOTAL} eta=${Math.round(el / done * (TOTAL - done))}s`); }
  }
  ff.stdin.end(); const code = await closed; procs.delete(ff); await b.close();
  if (code !== 0) fail(`ffmpeg do worker ${w} saiu com ${code}`);
}));
fs.writeFileSync(path.join(segDir, 'segs.txt'), [...Array(WK)].map((_, w) => w * per < TOTAL ? `file 'seg_${w}.mp4'\n` : '').join(''));
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', 'segs.txt', '-c', 'copy', 'merged.mp4'], { cwd: segDir, stdio: 'inherit' });
fs.renameSync(path.join(segDir, 'merged.mp4'), out); finished = true; fs.rmSync(segDir, { recursive: true, force: true }); close();
console.log(`PROGRESS ${TOTAL}/${TOTAL} eta=0s`); console.log('done', out, TOTAL, 'quadros', ((Date.now() - t0) / 1000).toFixed(0) + 's');
