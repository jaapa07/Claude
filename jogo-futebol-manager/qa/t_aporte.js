const { chromium } = require('playwright');
const OUT = '/home/user/Claude/jogo-futebol-manager/prints/';
(async () => {
  const b = await chromium.launch(); const errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: 'dark' });
  const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('http://localhost:8765/index.html'); await pg.waitForFunction(() => typeof ACT === 'object');
  await pg.click('[data-act=newgame]'); await pg.waitForTimeout(300); await (await pg.$$('.clubpick button'))[10].click(); await pg.click('[data-act=start]');
  // frequência em 30 temporadas simuladas da função (sem jogar)
  console.log(await pg.evaluate(() => { const k = { mec: 0, dir: 0, inv: 0, none: 0 }; const save = RNG_STATE; for (let s = 0; s < 3000; s++) { let got = null; for (let w = 3; w <= 44 && !got; w++) { const r = rnd(); if (r < 0.0008) got = 'mec'; else if (r < 0.0048) got = 'dir'; else if (r < 0.0068) got = 'inv'; } k[got || 'none']++; } RNG_STATE = save; return 'por 100 temporadas: ' + JSON.stringify(Object.fromEntries(Object.entries(k).map(([a, v]) => [a, Math.round(v / 30)]))) + ' | valores ' + money(aporteValue(1)) + ' / mecenas ' + money(aporteValue(3.5)) + ' / folha ' + money(wageBill()); }));
  // força um aporte direto e uma proposta
  await pg.evaluate(() => { const a = APORTES[0]; const v = aporteValue(1.2); addMoney(v, 'Aportes'); mail(`💰 ${a.t}!`, a.b(money(v)), 'info');
    const v2 = aporteValue(2.5); mail(`💼 Proposta de investimento: ${money(v2)}`, `O fundo Horizonte Capital quer colocar ${money(v2)} no ${UC().name} agora mesmo. Em troca, os investidores entram no conselho e vão cobrar resultado: a meta da temporada fica mais difícil e a confiança da diretoria começa mais baixa. A proposta vale por 4 semanas.`, 'aporte', { v: v2, grupo: 'Horizonte Capital', until: S.season * 100 + S.week + 4 }); go('office'); });
  await pg.waitForTimeout(300); const id = await pg.evaluate(() => S.inbox[0].id); await pg.evaluate(id => openMail(id), id); await pg.waitForTimeout(300);
  await pg.screenshot({ path: OUT + '35_aporte_proposta.png' });
  const m0 = await pg.evaluate(() => UC().money); await pg.click('[data-act=aporte][data-r=yes]'); await pg.waitForTimeout(200);
  console.log('aceito: +', await pg.evaluate(m0 => money(UC().money - m0) + ' meta: ' + S.board.goal.t + ' conf ' + Math.round(S.board.conf), m0));
  await pg.evaluate(() => openMail(S.inbox[1].id)); await pg.waitForTimeout(300); await pg.screenshot({ path: OUT + '36_aporte_doacao.png' });
  console.log(errs.join('\n') || 'NO ERRORS'); await b.close();
})();
