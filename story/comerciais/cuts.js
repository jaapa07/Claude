// cuts.js PAGE OUT.json : opens the page and writes its scene cut times and call-to-action time (for mix.py)
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
(async () => {
  const [page, out] = process.argv.slice(2); const root = path.resolve(__dirname, '..');
  const srv = http.createServer((q, r) => fs.readFile(path.join(root, decodeURIComponent(q.url.split('?')[0])), (e, d) => { if (e) { r.writeHead(404); r.end(); } else r.end(d); }));
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto(`http://127.0.0.1:${srv.address().port}/` + path.relative(root, path.resolve(page)).split(path.sep).join('/'));
  await p.waitForFunction('window.READY === true');
  const r = await p.evaluate('({ cuts: window.CUTS, cta: window.CTA })');
  fs.writeFileSync(out, JSON.stringify(r)); console.log(JSON.stringify(r));
  await b.close(); srv.close();
})();
