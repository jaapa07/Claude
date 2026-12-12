const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, colorScheme: 'dark' });
  const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(e.message)); pg.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
  await pg.goto('http://localhost:8765/index.html'); await pg.waitForFunction(() => typeof ACT === 'object'); await pg.waitForTimeout(500);
  const m = await pg.evaluate(async () => { const r = await fetch(document.querySelector('link[rel=manifest]').href); const j = await r.json(); const ok = []; for (const i of j.icons) ok.push((await fetch(i.src)).status); return j.short_name + ' ' + ok.join(','); });
  console.log('manifest', m, 'apple', await pg.evaluate(async () => (await fetch(document.querySelector('link[rel=apple-touch-icon]').href)).status));
  await pg.screenshot({ path: '/home/user/Claude/jogo-futebol-manager/prints/39_capa_logo.png' });
  console.log(errs.filter(e => !/fonts/.test(e)).join('\n') || 'NO ERRORS'); await b.close(); })();
