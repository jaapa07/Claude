// QA completo: 50 temporadas jogadas pelo bot + todas as formas de salvar + recarregar a página
const { chromium } = require('playwright');
const fs = require('fs');
const SEASONS = +(process.argv[2] || 50), MOBILE = process.argv[3] === 'mobile', CAREER0 = process.argv[4] === 'zero';
const OUT = __dirname + '/qa_' + (MOBILE ? 'mobile' : 'desktop') + (CAREER0 ? '_zero' : '');
fs.mkdirSync(OUT, { recursive: true });
const BOT = fs.readFileSync(__dirname + '/qa_bot.js', 'utf8');
const rep = { seasons: [], saves: [], errs: [], notes: [] };
const note = s => { rep.notes.push(s); console.log(s); };

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext(MOBILE ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, acceptDownloads: true } : { viewport: { width: 1280, height: 860 }, acceptDownloads: true });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
  const pg = await ctx.newPage();
  pg.on('pageerror', e => rep.errs.push('PAGEERR ' + e.message + ' ' + (e.stack || '').split('\n')[1]));
  pg.on('console', m => { if (m.type() === 'error') rep.errs.push('CONSOLE ' + m.text()); });
  pg.on('dialog', d => d.dismiss());
  const boot = async () => { await pg.waitForFunction(() => typeof ACT === 'object'); await pg.addScriptTag({ content: BOT }); };
  await pg.goto('http://localhost:8765/index.html'); await boot();
  await pg.evaluate(() => { indexedDB.deleteDatabase('prancheta-fm'); localStorage.clear(); });

  // ---- novo jogo pela interface
  await pg.click('[data-act=newgame]'); await pg.waitForTimeout(300);
  if (CAREER0) { const z = await pg.$('[data-act=career0]'); if (z) { await z.click(); await pg.waitForTimeout(300); } }
  const picks = await pg.$$('.clubpick button'); await picks[Math.min(picks.length - 1, 7)].click();
  await pg.fill('#mgr', 'Bot QA'); await pg.click('[data-act=start]'); await pg.waitForTimeout(300);
  note('Início: ' + await pg.evaluate(() => `${UC().name} (${S.comps[UC().leagueId].name}) rep técnico ${S.user.rep}`));

  const fp = () => pg.evaluate(() => fnv(serializeState()));
  const ACC = { counts: {}, log: [], bugs: [], errors: [] };
  const harvest = async () => { const q = await pg.evaluate(() => ({ bugs: QA.bugs, errors: QA.errors, counts: QA.counts, log: QA.log })); for (const [k, v] of Object.entries(q.counts)) ACC.counts[k] = (ACC.counts[k] || 0) + v; ACC.log.push(...q.log); ACC.bugs.push(...q.bugs); ACC.errors.push(...q.errors); };
  const t0 = Date.now();
  for (let i = 1; i <= SEASONS; i++) {
    const opts = { resign: i % 12 === 6 };
    const r = await pg.evaluate(async o => { await new Promise(r => setTimeout(r, 0)); return QA.playSeason(o); }, opts);
    if (r.stuck) { note('TRAVOU sem propostas de emprego'); break; }
    await pg.evaluate(() => QA.check('fim'));
    if (i % 5 === 0 || i === 1) await pg.evaluate(() => QA.renderAll());
    const snap = await pg.evaluate(() => QA.snapshot());
    rep.seasons.push({ ...snap, ...r });

    // ---- forma de salvar da vez
    const method = ['slot', 'codigo', 'arquivo', 'auto'][i % 4];
    let before = await fp(); let after = null, size = 0, ms = Date.now();
    try {
      if (method === 'slot') {
        size = await pg.evaluate(async () => (await saveGame(1 + S.season % 3)).bytes); before = await fp();
        await pg.evaluate(async () => { await loadGame(1 + S.season % 3); });
      } else if (method === 'codigo') { // pela interface: gera, copia, cola no campo e importa
        await pg.evaluate(() => { go('system'); cancelAnimationFrame(UI.anim); });
        await pg.click('[data-act=copyCode]'); await pg.waitForFunction(() => $('#codeout') && $('#codeout').value.startsWith('PFM'), null, { timeout: 60000 });
        const code = await pg.evaluate(() => $('#codeout').value); size = code.length;
        const clip = await pg.evaluate(() => navigator.clipboard.readText().catch(() => '')); if (clip !== code) rep.errs.push('clipboard diferente do código');
        await pg.evaluate(c => { $('#imp').value = c; }, code);
        await pg.click('[data-act=import]'); await pg.waitForTimeout(400);
        await pg.waitForFunction(() => UI.view === 'office', null, { timeout: 60000 });
      } else if (method === 'arquivo') { // baixa o .pfm e envia de volta pelo botão de arquivo
        await pg.evaluate(() => { go('system'); cancelAnimationFrame(UI.anim); });
        const [dl] = await Promise.all([pg.waitForEvent('download', { timeout: 60000 }), pg.click('[data-act=dlFile]')]);
        const path = OUT + '/' + dl.suggestedFilename(); await dl.saveAs(path); size = fs.statSync(path).size;
        await pg.setInputFiles('#impfile', path); await pg.waitForFunction(() => UI.view === 'office', null, { timeout: 60000 }); await pg.waitForTimeout(300);
        if (i < SEASONS - 4) fs.unlinkSync(path);
      } else { // automático em revezamento: Auto e Auto anterior
        await pg.evaluate(async () => { await saveGame(9); });
        const prev = await fp();
        await pg.evaluate(async () => { const r = advance(); if (r.match) quickUserMatch(r.match); await saveGame(9); });
        const cur = await fp();
        await pg.evaluate(async () => { await loadGame(8); }); const a8 = await fp(); if (a8 !== prev) rep.errs.push(`T${i} Auto anterior não bate`);
        await pg.evaluate(async () => { await loadGame(9); }); after = await fp(); if (after !== cur) rep.errs.push(`T${i} Auto não bate`);
        size = -1;
      }
      if (method !== 'auto') { after = await fp(); if (after !== before) rep.errs.push(`T${i} save por ${method}: estado diferente depois de carregar (${before} vs ${after})`); }
      const rp = await pg.evaluate(() => LAST_REPAIR || []); if (rp.length) rep.errs.push(`T${i} reparo ao carregar: ${rp.join('; ')}`);
    } catch (e) { rep.errs.push(`T${i} falha ao salvar por ${method}: ${e.message.split('\n')[0]}`); }
    rep.saves.push({ season: snap.season, method, size, ms: Date.now() - ms, ok: method === 'auto' ? true : after === before });

    // ---- recarrega a página inteira a cada 10 temporadas e continua pelo menu inicial
    if (i % 10 === 0) {
      const fpb = await pg.evaluate(async () => { await saveGame(2); return fnv(serializeState()); });
      await harvest(); await pg.reload(); await boot();
      await pg.click('[data-act=load][data-slot="2"]'); await pg.waitForFunction(() => S && S.user && UI.view === 'office');
      const fpa = await fp(); if (fpa !== fpb) rep.errs.push(`T${i} recarregar página: estado diferente`);
      note(`  página recarregada e jogo continuado pelo slot 2 (${fpa === fpb ? 'idêntico' : 'DIFERENTE'})`);
    }
    if (i === 3) { // ---- teste de determinismo: mesmo save + mesmas decisões = mesmo resultado
      const res = await pg.evaluate(async () => {
        const code = await exportCode();
        const plain = () => { for (let g = 0; g < 200; g++) { const r = advance(); if (r.fired) break; if (r.match) quickUserMatch(r.match); if (S.week >= 12 && S.slot === 0) break; } return fnv(serializeState()); };
        go('training'); for (let k = 0; k < 50; k++) withSceneRng(() => UI.scene.frame());
        const a = plain(); await importCode(code);
        go('youth'); for (let k = 0; k < 120; k++) withSceneRng(() => UI.scene.frame()); go('ct');
        const b = plain(); await importCode(code); go('office'); cancelAnimationFrame(UI.anim);
        return a === b;
      });
      note(`  determinismo (olhar telas animadas não muda o jogo): ${res ? 'OK' : 'FALHOU'}`); if (!res) rep.errs.push('determinismo falhou');
    }
    const s = rep.seasons[rep.seasons.length - 1];
    note(`T${String(s.season).padEnd(5)} ${(s.ms / 1000).toFixed(1)}s | ${s.club.slice(0, 26).padEnd(26)} ${s.league.slice(0, 30).padEnd(30)} | ${s.w}V ${s.d}E ${s.l}D | caixa ${(s.money / 1e6).toFixed(1)}mi folha ${s.wages}mi/mês | rep ${s.rep} ${'★'.repeat(s.stars)} | taças ${s.trophies} | jogadores ${s.players} top ${s.top} 90+:${s.o90} | livres85+ ${s.freeStars}/${s.freeAll} | save ${method} ${(size / 1e6).toFixed(2)}MB ${rep.saves[rep.saves.length - 1].ok ? 'ok' : 'ERRO'}`);
    if (i % 10 === 0 || i === SEASONS) { await pg.evaluate(() => { go('office'); }); await pg.waitForTimeout(600); await pg.screenshot({ path: `${OUT}/t${i}.png`, fullPage: false }); }
  }

  // ---- testes de códigos estragados
  const bad = await pg.evaluate(async () => {
    const code = await exportCode(); const fp0 = fnv(serializeState()); const out = {};
    const tries = { cortado: code.slice(0, Math.floor(code.length * 0.7)), alterado: code.slice(0, 5000) + (code[5000] === 'A' ? 'B' : 'A') + code.slice(5001), lixo: 'olá, isto não é um save', vazio: '   ', json_quebrado: '{"clubs":', com_espacos: code.replace(/(.{76})/g, '$1\n') };
    for (const [k, v] of Object.entries(tries)) { try { await decodeCode(v); out[k] = 'aceito'; } catch (e) { out[k] = 'recusado: ' + e.message; } }
    out.estado_intacto = fnv(serializeState()) === fp0;
    const old = JSON.stringify(S); try { const o = await decodeCode(old); out.json_antigo = o && o.season === S.season ? 'aceito' : 'erro'; } catch (e) { out.json_antigo = 'recusado: ' + e.message; }
    return out;
  });
  note('Códigos estragados: ' + JSON.stringify(bad, null, 1));
  if (bad.cortado === 'aceito' || bad.alterado === 'aceito' || bad.lixo === 'aceito' || bad.com_espacos !== 'aceito' || !bad.estado_intacto) rep.errs.push('validação de código falhou: ' + JSON.stringify(bad));

  await harvest(); const q = ACC;
  rep.bot = q; rep.totalMin = ((Date.now() - t0) / 60000).toFixed(1);
  fs.writeFileSync(OUT + '/report.json', JSON.stringify(rep, null, 1));
  console.log('\n==== RESUMO ====');
  console.log('tempo total', rep.totalMin, 'min');
  console.log('ERROS DA PÁGINA/SAVES:', rep.errs.length); rep.errs.slice(0, 40).forEach(e => console.log('  ' + e));
  console.log('BUGS DO BOT:', q.bugs.length); q.bugs.slice(0, 40).forEach(e => console.log('  ' + e));
  console.log('ERROS JS:', q.errors.length); q.errors.slice(0, 20).forEach(e => console.log('  ' + e));
  console.log('AÇÕES:', JSON.stringify(q.counts));
  console.log('CARREIRA:'); q.log.forEach(l => console.log('  ' + l));
  await b.close();
})().catch(e => { console.error('FATAL', e); fs.writeFileSync(OUT + '/report.json', JSON.stringify(rep, null, 1)); process.exit(1); });
