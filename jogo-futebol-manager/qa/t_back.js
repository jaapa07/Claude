const { chromium } = require('playwright');
const OUT = '/home/user/Claude/jogo-futebol-manager/prints/';
(async () => {
  const b = await chromium.launch(); const errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: 'dark' });
  const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('http://localhost:8765/index.html'); await pg.waitForFunction(() => typeof ACT === 'object');
  await pg.click('[data-act=newgame]'); await pg.waitForTimeout(300); await (await pg.$$('.clubpick button'))[3].click(); await pg.click('[data-act=start]');
  await pg.evaluate(() => doAdvance()); await pg.waitForTimeout(300);
  await pg.evaluate(() => { UI.pre.speed = 4; }); await pg.click('[data-act=kickoff]'); await pg.waitForTimeout(2500);
  const min1 = await pg.evaluate(() => UI.match.m.min);
  // sai para outra aba
  await pg.evaluate(() => go('squad')); await pg.waitForTimeout(800);
  await pg.screenshot({ path: OUT + '37_voltar_partida.png' });
  const btn = await pg.$('#bottombar [data-act=backMatch]'); console.log('botão voltar:', !!btn);
  await btn.click({ force: true }); await pg.waitForTimeout(2500);
  console.log('minuto antes', min1, 'depois', await pg.evaluate(() => UI.match && UI.match.m.min), 'canvas', !!(await pg.$('#mcv')));
  // sair de novo e usar Avançar (via ACT) também volta
  await pg.evaluate(() => go('office')); await pg.evaluate(() => doAdvance()); await pg.waitForTimeout(500); console.log('advance volta:', !!(await pg.$('#mcv')));
  // espera intervalo, sai? (modal travado) — termina a partida
  for (let i = 0; i < 60; i++) { const st = await pg.evaluate(() => ({ ht: !!UI.match && !!UI.match.htPending, done: !UI.match })); if (st.done) break; if (st.ht) { await pg.click('[data-act=htTalk]'); } await pg.waitForTimeout(500); }
  await pg.evaluate(() => { if (UI.match) ACT.mskip(); });
  console.log('fim:', await pg.evaluate(() => !UI.match), 'semana', await pg.evaluate(() => S.week));
  await pg.evaluate(() => doAdvance()); await pg.waitForTimeout(300); console.log('avança depois:', await pg.evaluate(() => S.week + '/' + S.slot));
  console.log(errs.join('\n') || 'NO ERRORS'); await b.close();
})();
