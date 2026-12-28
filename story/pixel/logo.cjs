const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), D = path.join(__dirname, '../heroi/logo_bito/');
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto('file://' + path.join(__dirname, 'logo.html')); await p.waitForFunction('window.READY', null, { timeout: 15000 });
  for (const [n, f, c] of [['bito_perfil', 1, 0], ['bito_transparente', 0, 0]]) { const d = await p.evaluate(([f, c]) => { desenha(f); return exporta(10, c); }, [f, c]); fs.writeFileSync(D + n + '.png', Buffer.from(d.split(',')[1], 'base64')); }
  await b.close(); })();
