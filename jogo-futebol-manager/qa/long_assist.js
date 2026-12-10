const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const pg = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage(); pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('http://localhost:8765/index.html'); await pg.waitForFunction(() => typeof ACT === 'object');
  await pg.click('[data-act=newgame]'); await pg.waitForTimeout(300);
  await pg.click('[data-act=setEasy][data-on="1"]'); await (await pg.$$('.clubpick button'))[12].click(); await pg.click('[data-act=start]');
  for (let s = 0; s < 8; s++) {
    const r = await pg.evaluate(() => { const s0 = S.season; let g = 0; while (S.season === s0 && g++ < 15) { fastForward(99); closeModal(); const jobs = S.inbox.filter(m => m.kind === 'job' && !m.done); if (S.user.fired && jobs.length) ACT.job({ m: jobs[0].id, r: 'yes' }); else jobs.forEach(m => m.done = true); }
      const fixes = repairState(); const c = UC(); const k = {}; for (const x of S.alog) if (x.s === s0) k[x.k] = (k[x.k] || 0) + 1;
      return `T${s0}: ${c.short} caixa ${money(c.money)} folha ${money(wageBill())}/teto ${money(wageCap())} elenco ${c.squad.length} (base ${c.squad.filter(id => S.players[id].youth).length}) spons ${S.sponsor ? 'ok' : 'NÃO'} loan ${S.loan ? 'sim' : '-'} obras ${c.builds.length} acts ${JSON.stringify(k)} fixes ${fixes.length} pend ${JSON.stringify(pendencias().map(x => x.t.slice(0, 40)))}`; });
    console.log(r);
  }
  console.log(errs.join('\n') || 'NO ERRORS'); await b.close();
})();
