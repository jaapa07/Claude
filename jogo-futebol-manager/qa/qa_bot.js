// Bot de QA: joga como um técnico ativo usando as mesmas ações da interface (ACT / botões)
(() => {
  let bs = 12345; const br = () => { bs = (bs * 1664525 + 1013904223) >>> 0; return bs / 4294967296; };
  const bpick = a => a[Math.floor(br() * a.length)];
  const Q = window.QA = { log: [], bugs: [], stats: [], counts: {}, errors: [] };
  const cnt = k => Q.counts[k] = (Q.counts[k] || 0) + 1;
  const bug = (where, msg) => { if (Q.bugs.length < 300) Q.bugs.push(`T${S.season} S${S.week} [${where}] ${msg}`); };
  window.addEventListener('error', e => Q.errors.push(`T${S && S.season} S${S && S.week} ${e.message} @${e.filename}:${e.lineno}`));
  window.addEventListener('unhandledrejection', e => Q.errors.push(`T${S && S.season} S${S && S.week} promise: ${e.reason && (e.reason.stack || e.reason)}`));
  const safe = (name, fn) => { try { return fn(); } catch (e) { bug(name, (e && e.stack || e).toString().split('\n').slice(0, 3).join(' | ')); } };
  const modalBtns = () => [...document.querySelectorAll('#modal [data-act]')].filter(b => b.dataset.act !== 'close' && !b.disabled);
  const click = b => b && b.dispatchEvent(new MouseEvent('click', { bubbles: true }));

  // ---------- decisões ----------
  function handleMail() {
    for (const m of S.inbox.filter(m => !m.done && !m.read).slice(0, 8)) {
      if (m.kind === 'job') continue;
      safe('mail:' + m.kind, () => {
        openMail(m.id); cnt('mail_' + m.kind);
        if (m.kind === 'talk' || m.kind === 'press' || m.kind === 'offer_in') {
          for (let step = 0; step < 4; step++) {
            let bt = modalBtns(); if (!bt.length) break;
            if (m.kind === 'offer_in') { const want = br() < 0.35 ? 'yes' : br() < 0.5 ? 'c15' : 'no'; bt = bt.filter(b => b.dataset.r === want).concat(bt); }
            const b = m.kind === 'offer_in' ? bt[0] : bpick(bt);
            const act = b.dataset.act; click(b); cnt('btn_' + act + (b.dataset.k ? ':' + b.dataset.k : ''));
            if (act === 'sendContract' || !document.querySelector('#modal.open, #modal:not([hidden])')) break;
            if (act === 'talkPick' && b.dataset.k === 'renew') { const c = modalBtns().find(x => x.dataset.act === 'sendContract'); click(c); }
          }
        }
        closeModal();
      });
    }
  }
  function handleJobs(force) {
    const jobs = S.inbox.filter(m => m.kind === 'job' && !m.done);
    if (!jobs.length) return false;
    const cur = S.user.fired ? -1 : UC().rep;
    let best = null; for (const m of jobs) { const c = S.clubs[m.data.club]; if (c && (!best || c.rep > S.clubs[best.data.club].rep)) best = m; }
    const bc = S.clubs[best.data.club];
    if (force || S.user.fired || bc.rep > cur + 6 || (S.week > 40 && bc.rep > cur + 2)) {
      const from = S.user.fired ? '(sem clube)' : UC().name;
      ACT.job({ m: best.id, r: 'yes' }); cnt('job_taken'); Q.log.push(`T${S.season} S${S.week}: ${from} -> ${bc.name} (${S.comps[bc.leagueId].name}, rep ${Math.round(bc.rep)})`);
      for (const m of jobs) if (m !== best && !m.done) ACT.job({ m: m.id, r: 'no' });
      return true;
    }
    for (const m of jobs) ACT.job({ m: m.id, r: 'no' }); cnt('job_declined'); return false;
  }
  function weakestStarter(c) { const L = lineupFor(c); let w = null; for (const s of L.slots) { const p = S.players[s.pid]; if (p && (!w || ovr(p) < ovr(w))) w = p; } return w; }
  function tryBuy() {
    const c = UC(); const weak = weakestStarter(c); if (!weak) return;
    const budget = Math.max(0, c.money) * 0.45;
    const pool = []; const lg = S.comps[c.leagueId];
    const ids = (lg.clubs || lg.teams || []).filter(x => x !== c.id);
    for (const id of ids) for (const pid of S.clubs[id].squad) { const p = S.players[pid]; if (p.pos === weak.pos && ovr(p) > ovr(weak) + 2 && p.age <= 30 && valueOf(p) < budget && !p.loan) pool.push(p); }
    if (!pool.length) { cnt('buy_nocand'); return; }
    const p = bpick(pool); const kind = br() < 0.15 ? 'loan' : 'buy';
    safe('buy', () => {
      ACT.offer({ id: p.id, k: kind }); cnt('offer_' + kind);
      if (UI.offer && br() < 0.3) UI.offer.inst = 2;
      ACT.sendOffer();
      if (UI.offer && UI.offer.counter && !UI.contract) { ACT.useCounter(); cnt('offer_counter'); }
      for (let i = 0; i < 4 && UI.contract && UI.contract.pid === p.id && S.players[p.id].clubId !== c.id; i++) {
        if (!document.querySelector('#modal [data-act=sendContract]')) break;
        if (i) UI.contract.wage = Math.round(UI.contract.wage * 1.12 / 1000) * 1000;
        ACT.sendContract();
      }
      if (S.players[p.id] && S.players[p.id].clubId === c.id) { cnt('bought_' + kind); }
      closeModal(); UI.contract = null; UI.offer = null;
    });
  }
  function trySell() {
    const c = UC(); const sq = c.squad.map(id => S.players[id]);
    if (sq.length > 27) { const L = lineupFor(c); const st = new Set(L.slots.map(s => s.pid));
      const cand = sq.filter(p => !st.has(p.id) && !p.youth && !p.loan).sort((a, b) => ovr(a) - ovr(b));
      for (const p of cand.slice(0, 2)) { safe('list', () => { playerModal(p.id); ACT.list({ id: p.id, l: br() < 0.8 ? '1' : '2' }); closeModal(); cnt('listed'); }); }
    }
  }
  function youth() {
    for (const p of UC().squad.map(id => S.players[id]).filter(p => p && p.youth)) {
      if (ovr(p) >= 58 || p.age >= 19) { if (ovr(p) >= 50 || br() < 0.3) { ACT.promote({ id: p.id }); cnt('promoted'); } else { UI.confirm = null; ACT.release({ id: p.id }); ACT.release({ id: p.id }); closeModal(); cnt('youth_released'); } }
    }
  }
  function smallStuff() {
    const c = UC();
    if (br() < 0.08) safe('trip', () => { const r = bpick(SCOUT_REGIONS); ACT.trip({ r: r[0] }); cnt('trip'); });
    if ((S.prospects || []).length && br() < 0.15) safe('signPros', () => { const best = S.prospects.slice().sort((a, b) => prospectStars(b.p).txt.length - prospectStars(a.p).txt.length)[0] || S.prospects[0]; ACT.signPros({ id: best.p.id }); cnt('signPros'); });
    if (S.agents && br() < 0.06) safe('agent', () => { const a = bpick(S.agents); const r = agentTalkOpen(a.id); if (!r.err) { ACT.agTalk({ a: a.id }); const bt = modalBtns().filter(b => b.dataset.act === 'agPick'); if (bt.length) { click(bpick(bt)); cnt('agent_talk'); } closeModal(); } });
    if (S.agents && br() < 0.03) safe('agLunch', () => { ACT.agLunch({ a: bpick(S.agents).id }); cnt('agent_lunch'); });
    if (S.agents && br() < 0.03) safe('agPromo', () => { ACT.agPromo({ a: bpick(S.agents).id }); cnt('agent_promo'); });
    if (br() < 0.04) safe('build', () => { const k = bpick(Object.keys(UC().fac || {})); if (k) { const e = startBuild(k); cnt(e ? 'build_refused' : 'build_ok'); renderTop(); } });
    if (br() < 0.05) S.train.plan = S.train.plan.map(() => bpick(Object.keys(TRAIN_TYPES)));
    if (br() < 0.02 && S.staffMarket && S.staffMarket.length) safe('hire', () => { ACT.hire({ i: Math.floor(br() * S.staffMarket.length) }); cnt('hire'); });
    // patrocínio
    if (S.sponsorOffers && S.sponsorOffers.length && (!S.sponsor || S.sponsor.until < S.season || S.sponsor.club !== c.id)) safe('sponsor', () => { ACT.sponsor({ i: Math.floor(br() * S.sponsorOffers.length) }); cnt('sponsor'); });
    // banco
    if (c.money < 0 && !S.loan && br() < 0.5) safe('loan', () => { if (!loanAllowed()) { const r = takeLoan(Math.min(creditLimit(), 5e6), 52); cnt(r === true ? 'loan_taken' : 'loan_refused'); } else cnt('loan_refused'); });
    if (S.loan && c.money > S.loan.wk * S.loan.left * 1.6 && br() < 0.2) safe('payoff', () => { ACT.payoff(); cnt('loan_payoff'); });
    // renovações de titulares que vencem
    if (S.week > 30 && br() < 0.3) for (const p of c.squad.map(id => S.players[id]).filter(p => p && p.until <= S.season && !p.loan && !p.youth && ovr(p) >= 60).slice(0, 1)) safe('renew', () => { ACT.renew({ id: p.id }); for (let i = 0; i < 3 && UI.contract && document.querySelector('#modal [data-act=sendContract]'); i++) { if (i) UI.contract.wage = Math.round(UI.contract.wage * 1.15 / 1000) * 1000; ACT.sendContract(); } closeModal(); UI.contract = null; cnt('renew_try'); });
  }

  // ---------- invariantes ----------
  Q.check = function (tag) {
    const fixes = repairState(); if (fixes.length) bug('integridade ' + tag, fixes.slice(0, 6).join('; ') + (fixes.length > 6 ? ` (+${fixes.length - 6})` : ''));
    let nBad = 0; const owner = new Map();
    for (const p of Object.values(S.players)) {
      for (const [k, v] of Object.entries(p.a)) if (!Number.isFinite(v) || v < 1 || v > 99) { nBad++; if (nBad < 4) bug('atributo', `${p.n} ${k}=${v}`); }
      if (!Number.isFinite(p.age) || p.age < 14 || p.age > 46) bug('idade', `${p.n} ${p.age}`);
      if (!Number.isFinite(ovr(p))) bug('ovr', p.n);
      if (!Number.isFinite(p.wage) || p.wage < 0) bug('salario', `${p.n} ${p.wage}`);
    }
    for (const c of Object.values(S.clubs)) {
      if (!Number.isFinite(c.money)) bug('caixa', c.name);
      if (c.squad.length < 14) bug('elenco pequeno', `${c.name} ${c.squad.length}`);
      if (c.squad.length > 45) bug('elenco grande', `${c.name} ${c.squad.length}`);
      for (const id of c.squad) { if (owner.has(id)) bug('duplicado', `${id} em ${owner.get(id)} e ${c.short}`); owner.set(id, c.short); }
    }
    for (const comp of Object.values(S.comps)) if (comp.type === 'league' && comp.table) {
      let gf = 0, ga = 0; for (const r of Object.values(comp.table)) { if (r.w + r.d + r.l !== r.p) bug('tabela', `${comp.name} jogos ${r.p} != ${r.w}+${r.d}+${r.l}`); gf += r.gf || 0; ga += r.ga || 0; }
      if (gf !== ga) bug('tabela', `${comp.name} gf ${gf} != ga ${ga}`);
    }
    if (!Number.isFinite(S.credit)) bug('credito', S.credit);
  };
  Q.renderAll = function () {
    if (S.user.fired) return;
    for (const [v] of VIEWS) safe('view:' + v, () => { go(v); cancelAnimationFrame(UI.anim); if (UI.scene && UI.scene.frame) for (let i = 0; i < 3; i++) UI.scene.frame(); });
    safe('playerModal', () => { playerModal(bpick(UC().squad)); closeModal(); });
    safe('scoutedModal', () => { const any = bpick(Object.keys(S.players)); playerModal(+any); closeModal(); });
    go('office'); cancelAnimationFrame(UI.anim);
  };

  // ---------- uma temporada ----------
  Q.playSeason = async function (opts = {}) { Q.resigned = false;
    const s0 = S.season, t0 = performance.now(); let guard = 0, matches = 0, live = 0, w = 0, d = 0, l = 0;
    while (S.season === s0 && guard++ < 600) {
      if (S.user.fired) {
        if (!handleJobs(true)) { safe('jobsearch', () => ACT.jobsearch()); if (!handleJobs(true)) { jobOffers(true); if (!handleJobs(true)) { bug('SOFTLOCK', `sem propostas de emprego, rep ${S.user.rep}`); return { stuck: true }; } } }
        continue;
      }
      if (S.slot === 0) {
        if (UC().lineup == null || br() < 0.3) safe('autoXI', () => ACT.autoXI());
        handleMail(); handleJobs(false);
        if (inWindow() && br() < 0.25) tryBuy();
        if (br() < 0.2) trySell();
        youth(); smallStuff();
        if (opts.resign && S.week === 20 && !Q.resigned) { Q.resigned = true; safe('resign', () => { ACT.resign(); ACT.resignOk(); }); cnt('resign'); Q.log.push(`T${S.season}: pediu demissão do ${UC().name}`); continue; }
      }
      const r = safe('advance', () => advance()); if (!r) { bug('advance', 'retornou vazio'); break; }
      if (r.match) {
        matches++;
        let x;
        if (br() < 0.12) { // caminho completo da interface: pré-jogo → partida → pular
          x = safe('liveMatch', () => { preMatch(r.match); if (br() < 0.5) UI.pre.talk = bpick(['calm', 'fire', 'praise', 'press']); kickoff(); cancelAnimationFrame(UI.anim); const M = UI.match; if (br() < 0.5) { for (let i = 0; i < 300 && !M.m.done; i++) M.m.step(); } ACT.mskip(); cancelAnimationFrame(UI.anim); live++; return { r: '?' }; });
          if (UI.match) { bug('liveMatch', 'UI.match não foi limpo'); UI.match = null; }
        } else x = safe('quickMatch', () => quickUserMatch(r.match));
        if (x && x.r === 'V') w++; else if (x && x.r === 'E') d++; else if (x && x.r === 'D') l++;
      }
      if (S.week % 8 === 0 && S.slot === 0 && br() < 0.15) safe('renderTop', () => renderTop());
    }
    if (guard >= 600) bug('loop', 'temporada não terminou em 600 passos');
    return { ms: Math.round(performance.now() - t0), matches, live, w, d, l };
  };
  Q.snapshot = function () {
    const ps = Object.values(S.players); const ov = ps.map(ovr).sort((a, b) => b - a);
    const c = S.user.fired ? null : UC();
    const lg = c && S.comps[c.leagueId];
    const pos = c && lg && lg.table ? sortTable(lg.table).findIndex(r => r.id === c.id) + 1 : null;
    return { season: S.season, players: ps.length, clubs: Object.keys(S.clubs).length, top: ov[0], o90: ov.filter(x => x >= 90).length, o80: ov.filter(x => x >= 80).length, avg: Math.round(ov.reduce((a, b) => a + b, 0) / ov.length * 10) / 10,
      club: c ? c.name : '(sem clube)', league: lg ? lg.name : '', money: c ? Math.round(c.money) : 0, rep: Math.round(S.user.rep), stars: mgrStars(S.user.rep), credit: Math.round(S.credit), loan: S.loan ? Math.round(S.loan.left) : 0, trophies: S.champions.filter(x => x.user).length, wages: c ? Math.round(wageBill() / 1e5) / 10 : 0, freeStars: ps.filter(p => p.clubId === 0 && ovr(p) >= 85).length, freeAll: ps.filter(p => p.clubId === 0).length, inbox: S.inbox.length, news: (S.news || []).length, champs: S.champions.length };
  };
})();
