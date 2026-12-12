const { chromium } = require('playwright');
const OUT = '/home/user/Claude/jogo-futebol-manager/prints/';
(async () => { const b = await chromium.launch(); const errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: 'dark' });
  const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('http://localhost:8765/index.html'); await pg.waitForFunction(() => typeof ACT === 'object');
  await pg.click('[data-act=newgame]'); await pg.waitForTimeout(300); await (await pg.$$('.clubpick button'))[9].click(); await pg.click('[data-act=start]');
  await pg.evaluate(() => go('finance')); await pg.waitForTimeout(300);
  const m0 = await pg.evaluate(() => UC().money);
  await pg.click('[data-act=extra][data-lv="2"]'); await pg.waitForTimeout(300);
  const m1 = await pg.evaluate(() => UC().money);
  await pg.evaluate(() => { fastForward(4); closeModal(); go('finance'); }); await pg.waitForTimeout(300);
  console.log(await pg.evaluate(([m0, m1]) => `bônus ${money(m1 - m0)} · semanal ${money(extraWeekly())} · recebido na temporada ${money(S.fin.season['+Patrocínio extra'] || 0)} · folha ${money(wageBill())}`, [m0, m1]));
  const el = await pg.$('.extra'); await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: OUT + '38_patrocinio_extra.png' });
  // salva/importa mantém
  console.log('save:', await pg.evaluate(async () => { const code = await exportCode(); await importCode(code); return S.opts.extra; }));
  console.log(errs.join('\n') || 'NO ERRORS'); await b.close(); })();
