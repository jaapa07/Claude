// ===== Mercado: compra, venda, troca (2x1), empréstimo, cláusulas, IA de mercado, fim de temporada, save =====
'use strict';
function yearsLeft(p) { return p.until - S.season; }
function isStarter(p) { const c = S.clubs[p.clubId]; if (!c) return false; return autoLineup(c).slots.some(s => s.pid === p.id); }
function askPrice(p) {
  const c = S.clubs[p.clubId]; const v = valueOf(p);
  let m = 1.2 + (isStarter(p) ? 0.35 : 0) + (c.rep > UC().rep + 10 ? 0.15 : 0) - (yearsLeft(p) <= 0 ? 0.4 : 0) - (p.listed ? 0.2 : 0);
  return Math.round(v * m * agentDiscount(p) / 1e4) * 1e4;
}
function swapValue(sp, club) {
  const same = club.squad.map(id => S.players[id]).filter(x => x.pos === sp.pos);
  const lvl = same.length ? Math.max(...same.map(ovr)) : 0;
  const o = ovr(sp);
  let interest = o >= lvl - 2 ? 0.9 : o >= lvl - 7 ? 0.55 : 0.2;
  if (sp.age > 31) interest *= 0.6;
  return valueOf(sp) * interest;
}
function playerAcceptsMove(p, to) {
  const from = S.clubs[p.clubId] || { rep: 0 }; const P = PERSONAS[p.pers][0];
  let s = (to.rep - from.rep) / 20 + (60 - p.happy) / 40 + (p.listed ? 0.5 : 0) + rf(-0.2, 0.2);
  if (P === 'Ambicioso') s += (to.rep - from.rep) / 15;
  if (P === 'Leal ao clube' && !p.listed) s -= 0.6;
  if (P === 'Mercenário') s += 0.3;
  if (p.clubId === 0) s += 1;
  if (s > -0.6) return { ok: true };
  return { ok: false, why: `${p.n} não quer se transferir para o ${to.name}.` };
}
function negKey(pid) { const n = S.neg[pid]; if (n && n.until < S.season * 100 + S.week) delete S.neg[pid]; return S.neg[pid] || (S.neg[pid] = { pat: 3, until: S.season * 100 + S.week + 6 }); }
// avalia proposta de compra/empréstimo do usuário para um jogador de outro clube
function evaluateOffer(o) {
  const p = S.players[o.pid]; const seller = S.clubs[p.clubId]; const me = UC();
  if (!inWindow() && p.clubId !== 0) return { st: 'reject', msg: 'A janela de transferências está fechada. Volte na janela (semanas 1–8 ou 23–27).' };
  const neg = negKey(p.id);
  if (neg.pat <= 0) return { st: 'reject', msg: `O ${seller.name} encerrou as negociações por ${p.n}. Tente mais tarde.` };
  if (o.kind === 'clause') { if (me.money < p.clause) return { st: 'reject', msg: 'Caixa insuficiente para pagar a multa rescisória.' }; return { st: 'accept', msg: `Multa rescisória de ${money(p.clause)} depositada. O ${seller.name} não pode recusar: agora só falta convencer o jogador.` }; }
  for (const id of o.swaps || []) { const r = playerAcceptsMove(S.players[id], seller); if (!r.ok) return { st: 'reject', msg: r.why + ' (jogador da troca recusou)' }; }
  if (o.kind === 'loan') {
    const v = valueOf(p);
    if (isStarter(p) && seller.rep >= me.rep - 5) { neg.pat--; return { st: 'reject', msg: `${p.n} é titular. O ${seller.name} não empresta.` }; }
    const score = (o.money || 0) / (v * 0.1 + 1) + (o.share || 0) / 100 + (o.buyOpt ? clamp(o.buyOpt / (v * 1.3), 0, 1) * 0.3 : 0);
    if (score >= 1.15) return { st: 'accept', msg: `O ${seller.name} aceitou emprestar ${p.n}.` };
    neg.pat--;
    if (score >= 0.75) return { st: 'counter', msg: `"Quase lá. Pague ${money(Math.round(v * 0.15 / 1e4) * 1e4)} de taxa ou assuma 100% do salário."`, counter: { money: Math.round(v * 0.15 / 1e4) * 1e4, share: 100 } };
    return { st: 'reject', msg: `O ${seller.name} achou a proposta de empréstimo fraca.` };
  }
  const ask = askPrice(p);
  const inst = o.inst || 1;
  const val = (o.money || 0) * (1 - 0.025 * (inst - 1)) + sum((o.swaps || []).map(id => swapValue(S.players[id], seller))) + (o.sellOn || 0) / 100 * valueOf(p) * 0.6;
  const top = seller.squad.map(id => S.players[id]).sort((a, b) => ovr(b) - ovr(a)).slice(0, 3).map(x => x.id);
  const need = (top.includes(p.id) && seller.rep >= me.rep + 15) ? 1.4 : 1;
  const ratio = val / (ask * need);
  if ((o.money || 0) > me.money) return { st: 'reject', msg: `Você não tem ${money(o.money)} em caixa (tem ${money(me.money)}). Use parcelas ou inclua jogadores.` };
  if (ratio >= 1) return { st: 'accept', msg: `O ${seller.name} aceitou a proposta por ${p.n}!` };
  neg.pat--;
  if (ratio >= 0.72 && neg.pat > 0) { const extra = Math.round((ask * need - val) * 1.05 / 1e4) * 1e4; return { st: 'counter', msg: `"Ainda não. Acrescente ${money(extra)} e fechamos." (paciência: ${neg.pat})`, counter: { money: (o.money || 0) + extra } }; }
  return { st: 'reject', msg: neg.pat > 0 ? `"Proposta muito abaixo." O ${seller.name} pede algo perto de ${money(Math.round(ask * need / 1e5) * 1e5)}. (paciência: ${neg.pat})` : `O ${seller.name} se irritou e encerrou as negociações.` };
}
function contractDemand(p, to) {
  const from = S.clubs[p.clubId] || { rep: to.rep - 10 }; const P = PERSONAS[p.pers][0];
  let d = fairWage(p, wealthOf(to)) * (P === 'Mercenário' ? 1.3 : P === 'Ambicioso' && to.rep < from.rep ? 1.2 : 1) * (1 + Math.max(0, from.rep - to.rep) / 50);
  if (p.clubId === to.id) d = Math.max(d, p.wage * 1.05);
  return Math.round(d / 1000) * 1000;
}
function evaluateContract(p, to, k) {
  const d = contractDemand(p, to);
  const lv = teamLevel(to); const o = ovr(p);
  let s = k.wage / d + (k.bonus || 0) / (d * 24);
  if (k.role === 'tit') s += o >= lv - 3 ? 0.08 : 0; if (k.role === 'res' && o >= lv - 4) s -= 0.15; if (k.role === 'rot') s += 0;
  if (p.age >= 30 && k.years < 2) s -= 0.1;
  if (p.age <= 22 && k.years >= 4) s += 0.03;
  const neg = negKey('c' + p.id);
  if (s >= 1) return { st: 'accept', msg: `${p.n} aceitou os termos! Contrato até ${S.season + k.years}.` };
  neg.pat--;
  if (neg.pat <= 0) return { st: 'reject', msg: `${p.n} cansou de negociar e encerrou a conversa.` };
  return { st: 'counter', msg: `"Quero pelo menos ${money(Math.round(d * (1.02 - ((k.bonus || 0) / (d * 24))) / 1000) * 1000)}/mês." (paciência: ${neg.pat})` };
}
function moveTo(p, clubId) {
  const old = S.clubs[p.clubId]; if (old) old.squad = old.squad.filter(x => x !== p.id);
  p.clubId = clubId; const c = S.clubs[clubId]; if (c && !c.squad.includes(p.id)) c.squad.push(p.id);
  p.listed = 0; p.prom = null; p.benchRun = 0; p.youth = false;
  if (S.clubs[clubId]?.lineup) S.clubs[clubId].lineup = null;
}
function executeBuy(o, k) {
  const p = S.players[o.pid]; const seller = S.clubs[p.clubId]; const me = UC();
  if (o.kind === 'clause') { addMoney(-p.clause, 'Compras'); }
  else if (o.kind === 'loan') { addMoney(-(o.money || 0), 'Compras'); }
  else {
    const inst = o.inst || 1; const per = Math.round((o.money || 0) / inst);
    addMoney(-per, 'Compras');
    for (let i = 1; i < inst; i++) S.payables.push({ v: per, w: Math.min(S.week + i * 4, SEASON_WEEKS), p: p.n });
    for (const id of o.swaps || []) moveTo(S.players[id], seller.id);
  }
  const fromName = seller ? seller.name : 'sem clube';
  if (seller && o.kind !== 'loan') { for (let i = seller.squad.length; i < 20; i++) regenFor(seller); }
  moveTo(p, me.id);
  p.wage = k.wage; p.until = S.season + k.years; p.clause = Math.round(valueOf(p) * 3);
  if (k.bonus) addMoney(-k.bonus, 'Luvas');
  if (o.kind === 'loan') { p.loan = { from: seller.id, share: (o.share ?? 100) / 100, buyOpt: o.buyOpt || 0 }; p.until = Math.max(p.until, S.season + 1); }
  else if (o.sellOn) p.sellOn = { club: seller.id, pct: o.sellOn };
  p.happy = 75; p.mor = 75; p.fit = Math.max(p.fit, 80);
  if (k.role === 'tit') p.prom = { type: 'start', until: Math.min(S.week + 10, SEASON_WEEKS), games: 0, starts: 0 };
  news(`${me.name} ${o.kind === 'loan' ? 'pega emprestado' : 'contrata'} ${p.n} (${fromName}).`, true);
  delete S.neg[p.id]; delete S.neg['c' + p.id];
}
function completeSale(pid, buyerId, fee, loan) {
  const p = S.players[pid]; const buyer = S.clubs[buyerId]; const me = UC();
  if (loan) { p.loan = { from: me.id, share: 0 }; moveTo(p, buyerId); news(`${p.n} é emprestado pelo ${me.name} ao ${buyer.name}.`); return; }
  let net = fee;
  if (p.sellOn && p.sellOn.club !== buyerId) { const cut = Math.round(fee * p.sellOn.pct / 100); net -= cut; mail('Cláusula de revenda', `${money(cut)} da venda de ${p.n} foram repassados ao ${S.clubs[p.sellOn.club].name} (${p.sellOn.pct}%).`, 'info'); }
  addMoney(net, 'Vendas'); p.sellOn = null; p.loan = null;
  moveTo(p, buyerId);
  p.wage = Math.max(p.wage, fairWage(p, wealthOf(buyer)));
  news(`${buyer.name} compra ${p.n} do ${me.name} por ${money(fee)}.`, true);
  boardConf(fee > 5e6 ? 2 : 0.5);
}
function regenFor(c) {
  const co = COUNTRIES.find(x => x.id === c.country);
  const need = ['GOL', 'ZAG', 'LAT', 'VOL', 'MEI', 'PON', 'ATA'];
  const counts = {}; for (const id of c.squad) counts[S.players[id].pos] = (counts[S.players[id].pos] || 0) + 1;
  const min = { GOL: 2, ZAG: 3, LAT: 3, VOL: 2, MEI: 2, PON: 2, ATA: 3 };
  const pos = need.find(x => (counts[x] || 0) < min[x]) || pick(need.slice(1));
  const lvl = 28 + c.rep * 0.52 + Math.log2(1 + co.wealth) * 2.5;
  const p = genPlayer(pos, clamp(lvl + ri(-8, 2), 25, 90), ri(17, 23), co.nat, c.id);
  p.wage = fairWage(p, co.wealth); p.until = S.season + ri(1, 4); p.clause = Math.round(valueOf(p) * 3);
  S.players[p.id] = p; c.squad.push(p.id); return p;
}
// ---------- IA de mercado ----------
function marketTick() {
  const me = UC();
  if (inWindow()) {
    // propostas por jogadores do usuário
    for (const id of me.squad) {
      const p = S.players[id]; if (p.youth || p.clubId !== me.id || (p.loan && p.loan.from !== me.id)) continue;
      if (S.inbox.some(m => !m.done && m.kind === 'offer_in' && m.data.pid === id)) continue;
      const v = valueOf(p);
      const prob = (p.listed === 1 ? 0.35 : p.listed === 2 ? 0.3 : 0.015) * (ovr(p) > 60 ? 1.3 : 1);
      if (!chance(prob)) continue;
      const loan = p.listed === 2;
      const buyers = Object.values(S.clubs).filter(c => c.ai && c.id !== me.id && (loan ? c.rep <= me.rep + 5 : (c.rep >= me.rep - 15 && c.money >= v * 0.8)) && (loan || c.rep >= ovr(p) - 25));
      if (!buyers.length) continue;
      const b = pick(buyers);
      const fee = loan ? 0 : Math.round(v * rf(0.75, 1.2) / 1e4) * 1e4;
      mail(loan ? `Pedido de empréstimo: ${p.n}` : `Proposta por ${p.n}`, loan ? `O ${b.name} quer ${p.n} emprestado até o fim da temporada, pagando o salário integral.` : `O ${b.name} oferece ${money(fee)} por ${p.n} (valor de mercado ${money(v)}).`, 'offer_in', { pid: id, buyer: b.id, fee, max: Math.round(v * rf(1.0, 1.45) / 1e4) * 1e4, loan });
    }
    // transferências entre clubes da IA
    for (let i = 0; i < 6; i++) aiTransfer();
  }
  // contratação de livres
  const free = Object.values(S.players).filter(p => p.clubId === 0);
  for (const p of free) if (chance(0.08)) { const c = pick(Object.values(S.clubs).filter(c => c.ai && c.squad.length < 26 && Math.abs(c.rep * 0.52 + 28 - ovr(p)) < 12)); if (c) { moveTo(p, c.id); p.until = S.season + ri(1, 2); } }
}
function aiTransfer() {
  const clubs = Object.values(S.clubs).filter(c => c.ai);
  const buyer = pick(clubs.filter(c => c.rep > 55));
  if (!buyer) return;
  const lvl = teamLevel(buyer);
  const sellerPool = clubs.filter(c => c.id !== buyer.id && c.rep < buyer.rep - 5 && (c.cont === buyer.cont || buyer.cont === 'EUR'));
  const seller = pick(sellerPool); if (!seller) return;
  const cand = seller.squad.map(id => S.players[id]).filter(p => !p.loan && p.age <= 28 && ovr(p) >= lvl - 2).sort((a, b) => ovr(b) - ovr(a))[0];
  if (!cand) return;
  const fee = Math.round(valueOf(cand) * rf(1, 1.5) / 1e4) * 1e4;
  if (buyer.money < fee) return;
  buyer.money -= fee; seller.money += fee;
  moveTo(cand, buyer.id); cand.wage = fairWage(cand, wealthOf(buyer)); cand.until = S.season + ri(2, 5);
  // vende excesso
  if (buyer.squad.length > 27) { const w = buyer.squad.map(id => S.players[id]).sort((a, b) => ovr(a) - ovr(b))[0]; moveTo(w, 0); }
  while (seller.squad.length < 21) regenFor(seller);
  if (fee >= 4e6) news(`${buyer.name} contrata ${cand.n} do ${seller.name} por ${money(fee)}.`);
}

// ---------- fim de temporada ----------
function endSeason() {
  const me = UC();
  // campeões de liga e premiação
  const finalPos = {};
  for (const co of Object.values(S.countries)) for (const lid of co.leagues) {
    const tbl = sortTable(S.comps[lid].table); tbl.forEach((r, i) => finalPos[r.id] = i + 1);
    S.champions.unshift({ s: S.season, comp: S.comps[lid].name, id: lid, club: tbl[0].id, user: isUserClub(tbl[0].id), league: true });
    if (S.comps[lid].tier === 1) news(`🏆 ${S.clubs[tbl[0].id].name} é campeão da ${S.comps[lid].name} ${S.season}!`, true);
    tbl.forEach((r, i) => { const c = S.clubs[r.id]; const n = tbl.length; c.rep = clamp(Math.round(c.rep + (i < 3 ? 2 : i < n / 2 ? 0.5 : i >= n - 3 ? -2 : -0.5) + rf(-1, 1)), 8, 97); });
  }
  const lg = S.comps[me.leagueId];
  const myPos = finalPos[me.id];
  const prize = Math.round([0, 25e6, 6e6, 1.5e6, 0.4e6][lg.tier] * wealthOf(me) * (lg.clubs.length - myPos + 1) / lg.clubs.length / 1e4) * 1e4;
  addMoney(prize, 'Premiações');
  if (myPos === 1) { S.user.titles = (S.user.titles || 0) + 1; S.user.rep = clamp(S.user.rep + 8, 0, 100); }
  if (S.sponsor && S.sponsor.bonus && myPos <= (S.sponsor.goal || S.board.goal.pos)) addMoney(S.sponsor.bonus, 'Patrocínio');
  else if (S.sponsor && S.sponsor.goal) { mail('Patrocinador insatisfeito', `${S.sponsor.n} exigia terminar até o ${S.sponsor.goal}º lugar e não renovará.`, 'info'); S.sponsor.until = 0; }
  const met = myPos <= S.board.goal.pos;
  boardConf(met ? 22 : -28);
  S.user.rep = clamp(S.user.rep + (met ? 4 + (S.user.rep < 40 ? 3 : 0) + (myPos <= 3 ? 2 : 0) : -Math.max(1.5, 4 * S.user.rep / 60)), 0, 100);
  S.user.hist.unshift({ s: S.season, club: me.name, comp: lg.name, pos: myPos, goal: S.board.goal.t, met });
  S.user.seasons++;
  mail(`Fim da temporada ${S.season}`, `${me.name} terminou a ${lg.name} em ${myPos}º lugar. Meta: ${S.board.goal.t} — ${met ? 'CUMPRIDA ✔' : 'NÃO cumprida ✘'}. Premiação: ${money(prize)}.`, 'info');
  seasonAwards(me);
  // acesso e rebaixamento
  for (const co of Object.values(S.countries)) {
    const m = co.move; if (!m || co.leagues.length < 2) continue;
    const tabs = co.leagues.map(l => sortTable(S.comps[l].table).map(r => r.id));
    for (let t = 0; t < tabs.length - 1; t++) {
      const down = tabs[t].slice(-m), up = tabs[t + 1].slice(0, m);
      const A = S.comps[co.leagues[t]], B = S.comps[co.leagues[t + 1]];
      A.clubs = A.clubs.filter(x => !down.includes(x)).concat(up); B.clubs = B.clubs.filter(x => !up.includes(x)).concat(down);
      for (const id of up) { S.clubs[id].leagueId = A.id; S.clubs[id].rep = clamp(S.clubs[id].rep + 4, 8, 97); }
      for (const id of down) { S.clubs[id].leagueId = B.id; S.clubs[id].rep = clamp(S.clubs[id].rep - 4, 8, 97); }
      if (up.includes(me.id)) { mail('ACESSO!', `${me.name} subiu para a ${A.name}!`, 'info'); S.user.rep = clamp(S.user.rep + 6, 0, 100); boardConf(15); }
      if (down.includes(me.id)) { mail('Rebaixamento', `${me.name} caiu para a ${B.name}.`, 'info'); S.user.rep = clamp(S.user.rep - 6, 0, 100); }
    }
  }
  // classificados para as continentais (pela tabela final)
  const prevQ = qualifyFromRep();
  // jogadores: idade, evolução da IA, contratos, aposentadoria, empréstimos
  for (const p of Object.values(S.players)) {
    if (p.age <= 23 && p.clubId) devYear(p, p.clubId === me.id || !!(p.loan && p.loan.from === me.id), 38);
    p.hist.push({ s: S.season, c: p.clubId, apps: p.apps, g: p.gls }); if (p.hist.length > 8) p.hist.shift();
    p.apps = 0; p.gls = 0; p.ast = 0; p.yel = 0; p.sus = 0;
    p.age++;
    const mine = p.clubId === me.id;
    if (!mine) annualGrowth(p);
    agingDecline(p);
    if (p.loan) {
      if (p.loan.from === me.id) { moveTo(p, me.id); p.loan = null; mail('Volta de empréstimo', `${p.n} voltou do empréstimo.`, 'info'); }
      else if (mine) { moveTo(p, p.loan.from); p.loan = null; mail('Fim de empréstimo', `${p.n} voltou ao clube de origem.`, 'info'); }
      else p.loan = null;
    }
    if (p.pre) { moveTo(p, p.pre.club); p.wage = p.pre.wage; p.until = S.season + 1 + p.pre.years; p.pre = null; news(`${p.n} chega por pré-contrato.`); continue; }
    if (p.prom && p.prom.type === 'raise') { if (p.wage <= p.prom.wage) { p.happy = clamp(p.happy - 20, 0, 100); mail(`${p.n} cobra o aumento`, `${p.n} lembra que você prometeu revisar o salário. Ele está irritado.`, 'talk', { pid: p.id, topic: 'raise' }); } p.prom = null; }
    const retireAge = p.pos === 'GOL' ? 39 : 35;
    if (p.age >= retireAge || (p.age >= retireAge - 3 && chance(0.3))) { retire(p); continue; }
    if (p.clubId && p.until <= S.season) {
      if (mine) { mail('Fim de contrato', `${p.n} não renovou e deixou o clube como jogador livre.`, 'info'); moveTo(p, 0); }
      else if (chance(0.75)) p.until = S.season + ri(1, 3);
      else moveTo(p, 0);
    }
  }
  // garante elenco mínimo para o usuário
  const pros = me.squad.filter(id => !S.players[id].youth && S.players[id].clubId === me.id).length;
  if (!S.user.fired && pros < 18) { const n = 18 - pros; for (let i = 0; i < n; i++) { const p = regenFor(me); p.wage = Math.round(p.wage * 0.7 / 1000) * 1000; } mail('Reforços de emergência', `O elenco estava curto. A diretoria contratou ${n} jogador(es) baratos para completar o grupo. Vá ao mercado para buscar reforços melhores.`, 'info'); }
  // completa elencos da IA
  for (const c of Object.values(S.clubs)) { if (!c.ai) continue; while (c.squad.length < (c.sq || 22) - 2) regenFor(c); c.money = Math.round(wealthOf(c) * c.rep ** 3 * rf(100, 180) / 1e4) * 1e4; }
  // remove livres antigos
  for (const p of Object.values(S.players)) if (p.clubId === 0 && p.age > 33) delete S.players[p.id];
  S.season++; S.week = 1; S.slot = 0;
  S.fin.season = {};
  S.comps.MUN.clubs = [];
  setupSeason(prevQ);
  S.neg = {};
  if (!S.user.fired) { seasonStartUser(); if (S.user.rep > me.rep + 5 || chance(0.3)) jobOffers(false); }
  for (const id of me.squad) { const p = S.players[id]; if (yearsLeft(p) <= 0) mail(`Contrato de ${p.n} termina`, `O contrato de ${p.n} acaba no fim desta temporada. Renove pela conversa com o jogador.`, 'info'); }
  S.nextPid = NEXT_PID; S.nextCid = NEXT_CID;
}
// Prêmios: artilheiro, craque e revelação da liga do usuário + Bola de Ouro Prancheta
function seasonAwards(me) {
  const lg = S.comps[me.leagueId];
  const inL = lg.clubs.flatMap(id => S.clubs[id].squad).map(id => S.players[id]).filter(p => p && p.apps > 0);
  const tag = p => ({ pid: p.id, n: p.n, club: p.clubId, pos: p.pos, gls: p.gls, rat: +avg(p.rat).toFixed(2), age: p.age });
  const top = inL.slice().sort((a, b) => b.gls - a.gls || b.apps - a.apps)[0];
  const score = p => avg(p.rat) * 10 + p.gls * 0.35 + p.ast * 0.2 + Math.min(p.apps, 30) * 0.15;
  const best = inL.filter(p => p.apps >= 12).sort((a, b) => score(b) - score(a))[0];
  const young = inL.filter(p => p.age <= 21 && p.apps >= 8).sort((a, b) => score(b) - score(a))[0];
  const tier1 = Object.values(S.comps).filter(c => c.type === 'league' && c.tier === 1);
  let ball = null, bs = -1;
  for (const c of tier1) { const lr = avg(c.clubs.map(id => S.clubs[id].rep)); for (const id of c.clubs) for (const pid of S.clubs[id].squad) { const p = S.players[pid]; if (!p || p.apps < 15) continue; const sc = ovr(p) * 1.2 + score(p) * 0.6 + lr * 0.5; if (sc > bs) { bs = sc; ball = p; } } }
  const a = { s: S.season, league: lg.name, top: top && tag(top), best: best && tag(best), young: young && tag(young), ball: ball && tag(ball) };
  S.awards = S.awards || []; S.awards.unshift(a); if (S.awards.length > 40) S.awards.length = 40;
  const mine = ['top', 'best', 'young', 'ball'].filter(k => a[k] && a[k].club === me.id);
  const label = { top: 'Artilheiro', best: 'Craque da liga', young: 'Revelação', ball: 'Bola de Ouro Prancheta' };
  if (ball) news(`Bola de Ouro Prancheta ${S.season}: ${ball.n} (${S.clubs[ball.clubId]?.name || 'sem clube'}).`, true);
  mail(`Prêmios da temporada ${S.season}`, ['top', 'best', 'young', 'ball'].filter(k => a[k]).map(k => `${label[k]}: ${a[k].n} (${S.clubs[a[k].club]?.short || '—'})${k === 'top' ? ' · ' + a[k].gls + ' gols' : ''}`).join('\n') + (mine.length ? `\n\nSeu clube levou: ${mine.map(k => label[k]).join(', ')}!` : ''), 'info');
  for (const k of mine) { const p = S.players[a[k].pid]; if (p) { p.mor = clamp(p.mor + 10, 0, 100); p.happy = clamp(p.happy + 8, 0, 100); p.awards = (p.awards || 0) + 1; } }
  // recordes de artilharia
  S.rec = S.rec || {};
  if (top && (!S.rec.gls || top.gls > S.rec.gls.gls)) S.rec.gls = { gls: top.gls, n: top.n, s: S.season, club: S.clubs[top.clubId]?.name || '' };
}
function annualGrowth(p) {
  const o = ovr(p); let d;
  if (p.age <= 21) d = (p.pot - o) * rf(0.2, 0.45);
  else if (p.age <= 25) d = (p.pot - o) * rf(0.15, 0.4);
  else if (p.age <= 28) d = rf(-1, 1.5);
  else if (p.age <= 31) d = rf(-0.8, 0.8);
  else return; // a queda a partir dos 32 vem de agingDecline
  if (d > 0) d *= o >= 88 ? 0.35 : o >= 84 ? 0.6 : o >= 80 ? 0.8 : 1;
  let steps = Math.round(Math.abs(d) * 0.6);
  const keys = Object.keys(POS_W[p.pos]);
  while (steps-- > 0) { if (d > 0 && ovr(p) >= p.pot) break; const k = chance(0.75) ? pick(keys) : pick(ATTRS); p.a[k] = clamp(p.a[k] + Math.sign(d), 1, 20); }
}
function retire(p) { const c = S.clubs[p.clubId]; if (c) c.squad = c.squad.filter(x => x !== p.id); if (c && !c.ai) mail('Aposentadoria', `${p.n} anunciou a aposentadoria aos ${p.age} anos.`, 'info'); delete S.players[p.id]; }

// ---------- salvar / carregar ----------
const DB_NAME = 'prancheta-fm', DB_STORE = 'saves';
function idb() { return new Promise((res, rej) => { try { const r = indexedDB.open(DB_NAME, 1); r.onupgradeneeded = () => r.result.createObjectStore(DB_STORE); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } }); }
async function saveGame(slot = 1) {
  S.rng = RNG_STATE; S.nextPid = NEXT_PID; S.nextCid = NEXT_CID; S.savedAt = Date.now();
  const db = await idb();
  await new Promise((res, rej) => { const t = db.transaction(DB_STORE, 'readwrite'); t.objectStore(DB_STORE).put(JSON.stringify(S), 'slot' + slot); t.oncomplete = res; t.onerror = () => rej(t.error); });
  try { localStorage.setItem('prancheta-meta-' + slot, JSON.stringify({ club: UC().name, season: S.season, week: S.week, t: S.savedAt, mgr: S.user.name })); } catch (e) { }
}
async function loadGame(slot = 1) {
  const db = await idb();
  const txt = await new Promise((res, rej) => { const t = db.transaction(DB_STORE, 'readonly'); const r = t.objectStore(DB_STORE).get('slot' + slot); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  if (!txt) return false;
  restoreState(JSON.parse(txt)); return true;
}
function restoreState(obj) { S = obj; if (S.credit == null) S.credit = 60; for (const c of Object.values(S.comps)) if (c.type === "league") c.name = leagueName(c.country, c.tier); RNG_STATE = S.rng || 1; NEXT_PID = S.nextPid || (Math.max(...Object.keys(S.players).map(Number)) + 1); NEXT_CID = S.nextCid || 9999; }
function saveMeta(slot) { try { return JSON.parse(localStorage.getItem('prancheta-meta-' + slot)); } catch (e) { return null; } }
