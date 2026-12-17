// usage: node render.js <v> <audio.wav> <audioDur> <out.mp4> "<caption text>"
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const [v, wav, durS, out, text] = process.argv.slice(2);
const dur = parseFloat(durS), START = 0.3, FPS = 30, T = 10;

// split into groups of ~3 words, time proportional to characters
const words = text.split(/\s+/); const groups = [];
for (let i = 0; i < words.length; i += 3) groups.push(words.slice(i, i + 3).join(' ').toUpperCase());
const tot = groups.reduce((a, g) => a + g.length, 0); let acc = START; const caps = [];
for (const g of groups) { const d = dur * g.length / tot; caps.push([acc, acc + d, g]); acc += d; }
caps[caps.length - 1][1] = T;

(async () => {
  const dir = path.join(__dirname, 'frames_' + v); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + path.join(__dirname, 'scene.html') + '?v=' + v);
  await p.evaluate(async c => { await window.ready; window.CAPS[new URLSearchParams(location.search).get('v')] = c; }, caps);
  for (let f = 0; f < FPS * T; f++) {
    const d = await p.evaluate(t => { window.draw(t); return document.getElementById('c').toDataURL('image/jpeg', 0.93); }, f / FPS);
    fs.writeFileSync(path.join(dir, String(f).padStart(4, '0') + '.jpg'), Buffer.from(d.split(',')[1], 'base64'));
  }
  await b.close();
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, '%04d.jpg'),
    '-i', wav, '-filter_complex', `[1:a]adelay=${START * 1000}|${START * 1000},apad,loudnorm=I=-14:TP=-1.5[a]`,
    '-map', '0:v', '-map', '[a]', '-t', String(T), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20',
    '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', out]);
  console.log('ok', out);
})();
