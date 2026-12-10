const { chromium } = require('playwright');
const OUT = '/home/user/Claude/jogo-futebol-manager/prints/';
(async () => {
  const b = await chromium.launch(); const errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: 'dark' });
  const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('http://localhost:8765/index.html'); await pg.waitForFunction(() => typeof ACT === 'object');
  // A: modo completo, 12 semanas -> prancheta com pendências
  await pg.click('[data-act=newgame]'); await pg.waitForTimeout(300); await (await pg.$$('.clubpick button'))[6].click(); await pg.click('[data-act=start]');
  await pg.evaluate(() => { fastForward(14); closeModal(); go('office'); }); await pg.waitForTimeout(400);
  const pc = await pg.$('.prancheta'); await pc.scrollIntoViewIfNeeded(); await pc.screenshot({ path: OUT + '25_prancheta.png' });
  console.log('A pend:', JSON.stringify(await pg.evaluate(() => pendencias().map(x => x.t))));
  // B: modo tranquilo, temporada inteira
  await pg.evaluate(() => renderTitle()); await pg.click('[data-act=newgame]'); await pg.waitForTimeout(300);
  await pg.click('[data-act=setEasy][data-on="1"]'); await (await pg.$$('.clubpick button'))[8].click(); await pg.click('[data-act=start]');
  const r = await pg.evaluate(() => { const t0 = performance.now(); let g = 0; const s0 = S.season; while (S.season === s0 && g++ < 12) { fastForward(99); closeModal(); if (S.inbox.some(m => m.kind === 'job' && !m.done)) S.inbox.forEach(m => { if (m.kind === 'job') m.done = true; }); }
    const k = {}; for (const x of S.alog) k[x.k] = (k[x.k] || 0) + 1;
    return { ms: Math.round(performance.now() - t0), season: S.season, week: S.week, money: UC().money, sponsor: S.sponsor && S.sponsor.n, kinds: k, open: S.inbox.filter(m => !m.done && m.kind !== 'info').map(m => m.kind), log: S.alog.slice(0, 25).map(x => x.k + ': ' + x.t) }; });
  console.log(JSON.stringify(r, null, 1));
  await pg.evaluate(() => go('office')); await pg.waitForTimeout(400);
  const pc2 = await pg.$('.prancheta'); await pc2.scrollIntoViewIfNeeded(); await pc2.screenshot({ path: OUT + '26_prancheta_tranquilo.png' });
  await pg.evaluate(() => go('assist')); await pg.waitForTimeout(400); await pg.screenshot({ path: OUT + '27_assistentes.png', fullPage: true });
  await pg.evaluate(() => go('tactics')); await pg.waitForTimeout(300); await pg.screenshot({ path: OUT + '28_tatica_auxiliar.png' });
  console.log(errs.join('\n') || 'NO ERRORS'); await b.close();
})();
