const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1200, height: 900 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await pg.goto('http://localhost:8765/'); await pg.evaluate(() => localStorage.clear());
  await pg.click('[data-act=newgame]');
  await pg.click('[data-act=pickClub]'); await pg.click('[data-act=start]');
  // pacote via applyPack direto
  const r = await pg.evaluate(() => {
    const c = UC(); const pk = buildPack(c.country);
    const e = pk.clubes.find(x => x.id === c.id);
    e.nome = 'Clube Teste FC'; e.sigla = 'CTF'; e.cidade = 'Testópolis';
    e.jogadores = ['GOL; Goleiro Um; 30; 80', 'ATA; Artilheiro Dois; 25; 88', 'ATA; Novo Cara; 22; 70', 'MEI; Meia Três; 27; 75'];
    pk.ligas[c.leagueId] = 'Liga Teste';
    const res = applyPack(pk); storePack(pk);
    const names = c.squad.map(id => S.players[id]).filter(p => ['Goleiro Um', 'Artilheiro Dois', 'Novo Cara', 'Meia Três'].includes(p.n)).map(p => p.n + ' ' + p.pos + ' ' + p.age + ' ' + ovr(p));
    return { res, name: c.name, liga: S.comps[c.leagueId].name, names };
  });
  console.log(JSON.stringify(r));
  await pg.evaluate(() => { renderGame(); go('system'); });
  await pg.click('[data-act=edSquad]'); 
  await pg.fill('#sqtxt', 'ZAG; Zagueirão; 31; 77\nPON; Pontinha; 19; 66\nCarlos Sem Posição');
  await pg.click('[data-act=edSquadSave]');
  const sq = await pg.evaluate(() => UC().squad.map(id => S.players[id]).filter(p => ['Zagueirão', 'Pontinha', 'Carlos Sem Posição'].includes(p.n)).map(p => p.n + ' ' + p.pos + ' ' + ovr(p)));
  console.log('squad', sq);
  await pg.click('[data-act=edLeagues]'); await pg.locator('#mbox [data-lg]').first().fill('Primeirona'); await pg.click('[data-act=edLeaguesSave]');
  await pg.screenshot({ path: 'edit_sys.png', fullPage: false });
  // ficha do jogador
  await pg.evaluate(() => playerModal(UC().squad[0]));
  await pg.click('[data-act=pEdit]'); await pg.fill('#peN', 'Fulano Editado'); await pg.fill('#peF', '90'); await pg.selectOption('#peP', 'VOL'); await pg.click('[data-act=pEditSave]');
  console.log(await pg.evaluate(() => { const p = S.players[UC().squad[0]]; return p.n + ' ' + p.pos + ' ' + ovr(p); }));
  await pg.screenshot({ path: 'edit_player.png' });
  // novo jogo aplica pacote salvo
  await pg.evaluate(() => { closeModal(); renderTitle(); });
  await pg.click('[data-act=newgame]');
  console.log('auto:', await pg.evaluate(() => Object.values(S.clubs).some(c => c.name === 'Clube Teste FC')));
  await pg.screenshot({ path: 'edit_setup.png' });
  // save roundtrip
  await pg.click('[data-act=pickClub]'); await pg.click('[data-act=start]');
  await pg.evaluate(async () => { const code = await exportCode(); await importCode(code); });
  for (let i = 0; i < 6; i++) await pg.evaluate(() => { try { doAdvance && 0 } catch (e) {} });
  console.log(errs.length ? 'ERRS ' + errs.join('|') : 'NO ERRORS');
  await b.close();
})();
