const { chromium } = require('playwright');
const OUT = '/home/user/Claude/jogo-futebol-manager/prints/';
(async () => {
  const b = await chromium.launch(); const errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: 'dark' });
  const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('http://localhost:8765/index.html'); await pg.waitForFunction(() => typeof ACT === 'object');
  await pg.click('[data-act=newgame]'); await pg.waitForTimeout(300);
  await pg.evaluate(() => { UI.setup.tier = 3; renderSetup(); });
  const btns = await pg.$$('.clubpick button'); await btns[btns.length - 1].click(); await pg.click('[data-act=start]');
  console.log(await pg.evaluate(() => { const ests = Object.values(S.comps).filter(c => c.state); return ests.map(c => `${c.name}: ${c.clubs.length} clubes, campeão ${money(c.prize[1] + c.prize[2])}`).join('\n') + '\nMEU: ' + UC().name + ' ' + UC().city + ' liga ' + S.comps[UC().leagueId].name + ' est ' + (Object.values(S.comps).find(c => c.state && c.clubs.includes(UC().id)) || {}).name + '\nalcance: ' + marketReach().label + ' ovr<=' + marketReach().ovr; }));
  console.log('próx:', await pg.evaluate(() => nextUserMatches(6).map(f => `S${f.w}/${f.sl} ${S.comps[f.cid].name}`).join(' | ')));
  await pg.evaluate(() => go('market')); await pg.waitForTimeout(300); await pg.screenshot({ path: OUT + '30_mercado_alcance.png' });
  console.log('mkt top', await pg.evaluate(() => [...document.querySelectorAll('#view tbody tr[data-act=player]')].slice(0, 5).map(r => r.innerText.replace(/\s+/g, ' ')).join(' / ')));
  await pg.evaluate(() => go('training')); await pg.waitForTimeout(400); await pg.screenshot({ path: OUT + '31_treino_dicas.png' }); await (await pg.$('.tlist')).scrollIntoViewIfNeeded(); await pg.evaluate(() => window.scrollBy(0, -120)); await pg.screenshot({ path: OUT + '34_treino_individual.png' });
  // joga o estadual
  const r = await pg.evaluate(() => { fastForward(6); closeModal(); const e = Object.values(S.comps).find(c => c.state && c.clubs.includes(UC().id)); UI.comp = e.id; go('comps'); return { champs: S.champions.filter(x => x.s === S.season && S.comps[x.id] && S.comps[x.id].state).map(x => x.comp + ': ' + S.clubs[x.club].short).join(', '), fin: JSON.stringify(S.fin.season), stages: e.stages.length, tbl: sortTable(e.groups[0].table).map(r => S.clubs[r.id].short + r.pts).join(' ') }; });
  console.log(JSON.stringify(r, null, 1));
  await pg.screenshot({ path: OUT + '32_estadual.png', fullPage: true });
  await pg.evaluate(() => { go('office'); }); await pg.waitForTimeout(400); const pc = await pg.$('.prancheta'); await pc.screenshot({ path: OUT + '33_prancheta_dicas.png' });
  console.log(errs.join('\n') || 'NO ERRORS'); await b.close();
})();
