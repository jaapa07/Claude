// node render_ep.js <ep> <out.mp4>
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const [ep, out] = process.argv.slice(2);
const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, `cfg_e${ep}.json`)));
const FPS = 30, NF = Math.ceil(cfg.total * FPS);
(async () => {
  const dir = path.join(__dirname, 'fr_' + ep); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.join(__dirname, 'serie.html'));
  await p.evaluate(async c => { await window.ready; setup(c); }, cfg);
  for (let f = 0; f < NF; f++) {
    const d = await p.evaluate(t => { draw(t); return document.getElementById('c').toDataURL('image/jpeg', 0.9); }, f / FPS);
    fs.writeFileSync(path.join(dir, String(f).padStart(5, '0') + '.jpg'), Buffer.from(d.split(',')[1], 'base64'));
  }
  await b.close(); if (errs.length) console.log('PAGE ERRORS', errs.slice(0, 3));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, '%05d.jpg'),
    '-i', path.join(__dirname, `mix_e${ep}.wav`), '-af', 'loudnorm=I=-14:TP=-1.5', '-ar', '48000',
    '-map', '0:v', '-map', '1:a', '-t', String(cfg.total), '-c:v', 'libx264', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-crf', '21',
    '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', out]);
  fs.rmSync(dir, { recursive: true, force: true });
  console.log('ok', out, cfg.total);
})();
