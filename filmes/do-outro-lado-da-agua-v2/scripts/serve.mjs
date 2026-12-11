// Static server rooted at the project (ES modules need http). 127.0.0.1 only.
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.srt': 'text/plain; charset=utf-8', '.md': 'text/markdown; charset=utf-8', '.txt': 'text/plain; charset=utf-8' };
export function fileFor(url) {
  let u; try { u = decodeURIComponent(url.split('?')[0]); } catch { return null; }
  if (u.endsWith('/')) u += 'index.html';
  const p = path.resolve(ROOT, '.' + u); return p.startsWith(ROOT + path.sep) || p === ROOT ? p : null;
}
export function sendFile(req, res) {
  const p = fileFor(req.url); if (!p) { res.writeHead(403); return res.end(); }
  fs.stat(p, (e, st) => {
    if (e || !st.isFile()) { res.writeHead(404); return res.end('not found'); }
    const type = T[path.extname(p).toLowerCase()] || 'application/octet-stream', range = req.headers.range;
    if (range) { const [a, b] = range.replace('bytes=', '').split('-'); const s = +a, en = b ? +b : st.size - 1;
      res.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${s}-${en}/${st.size}`, 'Accept-Ranges': 'bytes', 'Content-Length': en - s + 1, 'Cache-Control': 'no-store' }); return fs.createReadStream(p, { start: s, end: en }).pipe(res); }
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': st.size, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' }); fs.createReadStream(p).pipe(res);
  });
}
export function serve(port = 0, extra = null) {
  return new Promise(r => { const s = http.createServer((q, res) => { if (extra && extra(q, res)) return; sendFile(q, res); });
    s.listen(port, '127.0.0.1', () => r({ port: s.address().port, root: ROOT, server: s, close: () => s.close() })); });
}
