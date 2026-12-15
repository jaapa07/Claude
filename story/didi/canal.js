// gera a arte do canal a partir de didi/canal.html (rode de story/: node didi/canal.js)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const http = require('http');
const root = path.resolve(__dirname, '..');
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0]));
  const t = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2' }[path.extname(p)] || 'application/octet-stream';
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'Content-Type': t }); r.end(d); } }); });
srv.listen(0, async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 2048, height: 1152 } });
  pg.on('console', m => console.log('page:', m.text())); pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto(`http://127.0.0.1:${srv.address().port}/didi/canal.html`); await pg.waitForFunction('window.READY', null, { timeout: 120000 });
  const o = await pg.evaluate('window.OUT'); const out = path.join(__dirname, 'canal'); fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'banner.jpg'), Buffer.from(o.banner.split(',')[1], 'base64'));
  fs.writeFileSync(path.join(out, 'avatar_800.png'), Buffer.from(o.face.split(',')[1], 'base64'));
  await b.close(); srv.close(); console.log('ok');
});
