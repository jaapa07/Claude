// =====================================================================
// Equipe de gestão: assistentes que cuidam do dia a dia quando o técnico quiser
// e a "Prancheta do dia", que junta tudo o que precisa de atenção em um só lugar.
// =====================================================================
const ASSIST = {
  fin: { n: 'Diretor Financeiro', who: 'Otávio Caixeta', look: 0x5a1c3, cor: '#2f9e5b',
    does: ['Assina o melhor patrocínio', 'Ajusta o preço do ingresso para cada jogo em casa', 'Pede empréstimo se o caixa ficar negativo e quita quando sobra dinheiro'],
    opt: [['obras', 'Também aprovar obras no CT quando sobrar dinheiro']] },
  base: { n: 'Coordenador da Base', who: 'Dona Lurdes Prado', look: 0x31f07, cor: '#d98f1e',
    does: ['Promove os garotos que ficam prontos', 'Dispensa quem não vai vingar (19+ anos e pouco potencial)', 'Manda olheiros e contrata promessas que cabem no orçamento'],
    opt: [['promessas', 'Contratar promessas (gasta até 5% do caixa por garoto)']] },
  tec: { n: 'Auxiliar Técnico', who: 'Professor Bento', look: 0x9e215, cor: '#2b7bd0',
    does: ['Escala o melhor time disponível antes de cada jogo', 'Poupa quem está machucado ou suspenso', 'Responde às coletivas de imprensa com cautela'],
    opt: [] },
  dev: { n: 'Preparador de Treinos', who: 'Mestre Joca', look: 0x7b3e1, cor: '#c0392b',
    does: ['Monta a agenda da semana pelo que o time mais precisa (técnico, físico ou tático)', 'Escolhe o treino individual de cada jogador: finalização, passe, desarme…', 'Alivia a carga quando o elenco está cansado ou com jogos seguidos'],
    opt: [] },
  ger: { n: 'Gerente de Futebol', who: 'Rui Andrade', look: 0x14a8d, cor: '#8e44ad',
    does: ['Conversa com jogadores que pedem aumento, minutos ou têm problemas', 'Renova os contratos de quem é importante (dentro do teto de salários)', 'Responde a propostas por reservas e troca a comissão técnica por gente melhor'],
    opt: [['vender', 'Vender reservas quando a proposta for boa (titulares nunca)']] }
};
const ASSIST_KEYS = Object.keys(ASSIST);

function assistInit() {
  if (!S.assist) S.assist = { fin: false, base: false, tec: false, dev: false, ger: false, opts: { obras: false, promessas: true, vender: true } };
  if (!S.assist.opts) S.assist.opts = { obras: false, promessas: true, vender: true };
  if (S.assist.dev === undefined) S.assist.dev = !!S.assist.tec; // saves antigos: o treino era do Auxiliar
  if (!S.alog) S.alog = [];
  return S.assist;
}
function assistOn(k) { return !!(S.assist && S.assist[k]); }
function alog(k, t) { assistInit(); S.alog.unshift({ s: S.season, w: S.week, k, t }); if (S.alog.length > 80) S.alog.length = 80; }
function quietMail(m) { m.read = true; m.done = true; }
function pros(c) { return c.squad.map(id => S.players[id]).filter(p => p && !p.youth && p.clubId === c.id); }

// ---------- Diretor Financeiro ----------
function bestSponsorIdx() {
  const offs = S.sponsorOffers || []; if (!offs.length) return -1;
  const c = UC(); const lg = S.comps[c.leagueId]; const exp = topBy(lg.clubs).indexOf(c.id) + 1;
  let bi = -1, bv = -1;
  offs.forEach((o, i) => { const safe = !o.goal || exp + 1 <= o.goal; const v = o.wk * (safe ? 1 : 0.8) + (o.goal ? 0 : o.bonus / 46); if (v > bv) { bv = v; bi = i; } });
  return bi;
}
function bestTicketPrice() {
  const c = UC(); const nx = nextUserMatches(6).find(f => isUserClub(f.h) && !f.neutral); if (!nx) return null;
  const opp = S.clubs[nx.a]; const big = S.comps[nx.cid].type !== 'league' || opp.rep > 75;
  const max = Math.round(200 * (0.6 + 0.4 * wealthOf(c))); const keep = c.price;
  let best = keep, bv = -1;
  for (let pr = 5; pr <= max; pr += 1) { c.price = pr; const v = attendanceFor(c, opp, big) * pr; if (v > bv * 1.002) { bv = v; best = pr; } }
  c.price = keep; return best;
}
function finTick() {
  const c = UC(); const o = S.assist.opts;
  if ((!S.sponsor || S.sponsor.until < S.season || S.sponsor.club !== c.id) && (S.sponsorOffers || []).length) {
    const i = bestSponsorIdx(); if (i >= 0) { const sp = S.sponsorOffers[i]; S.sponsor = { ...sp, club: c.id }; S.sponsor.until = S.season + S.sponsor.years - 1; S.inbox.forEach(m => { if (m.kind === 'sponsor') quietMail(m); }); alog('fin', `Assinou patrocínio com ${sp.n}: ${money(sp.wk)}/semana até ${S.sponsor.until}.`); }
  }
  const pr = bestTicketPrice(); if (pr && pr !== c.price) { if (S.assist.tixS !== S.season) { S.assist.tixS = S.season; alog('fin', `Ajusta o preço do ingresso a cada jogo em casa para render mais (agora R$ ${pr}, era R$ ${c.price}).`); } c.price = pr; }
  if (c.money < 0 && !S.loan && !loanAllowed()) {
    const need = Math.round((-c.money + wageBill()) / 1e5) * 1e5 + 1e5; const v = Math.min(creditLimit(), need);
    for (const wks of [52, 78, 104]) { if (v > 0 && takeLoan(v, wks) === true) { alog('fin', `Caixa negativo: pegou ${money(v)} no banco em ${wks} semanas (${money(S.loan.wk)}/semana).`); break; } }
  }
  if (S.loan) { const rest = Math.round(S.loan.wk * S.loan.left * 0.92); if (c.money > rest + wageBill() * 3) { if (payoffLoan() === true) alog('fin', `Quitou o empréstimo antecipado por ${money(rest)} (8% de desconto).`); } }
  if (o.obras && S.week % 2 === 0 && c.builds.length < 2) {
    const reserve = wageBill() * 4 + staffBill() * 4 + 2e6 * wealthOf(c);
    const order = ['campo', 'base', 'medico', 'academia', 'aloj', 'fisio', 'olheiros', 'video', 'refeit', 'loja'].filter(k => k in FAC);
    const cand = order.map(k => ({ k, i: buildInfo(k) })).filter(x => x.i && c.rep >= x.i.rep && !c.builds.some(b => b.k === x.k)).sort((a, b) => a.i.cost - b.i.cost)[0];
    if (cand && c.money - cand.i.cost > reserve) { if (!startBuild(cand.k)) alog('fin', `Aprovou obra: ${FAC[cand.k].n} nível ${cand.i.to} (${money(cand.i.cost)}, ${cand.i.weeks} semanas).`); }
  }
}

// ---------- Coordenador da Base ----------
function youthReady(p, lv) { return p.youth && (ovr(p) >= lv - 7 || (p.age >= 18 && p.pot >= 66) || p.age >= 19 && ovr(p) >= 55); }
function youthHopeless(p) { return p.youth && p.age >= 19 && p.pot < 62 && ovr(p) < 55; }
function baseTick() {
  const c = UC(); const lv = teamLevel(c);
  for (const p of c.squad.map(id => S.players[id]).filter(p => p && p.youth)) {
    if (youthReady(p, lv) && pros(c).length < 30) { p.youth = false; p.wage = Math.max(p.wage, fairWage(p, wealthOf(c)) * 0.6 | 0); p.mor = 85; alog('base', `Promoveu ${p.n} (${p.pos}, ${p.age} anos, força ${ovr(p)}) ao profissional.`); }
    else if (youthHopeless(p)) { moveTo(p, 0); p.until = S.season; alog('base', `Dispensou ${p.n} (${p.age} anos): não deve chegar ao nível do time.`); }
  }
  S.inbox.forEach(m => { if (!m.done && m.kind === 'info' && /^Joia da base|^Nova geração|^Relatório de promessas/.test(m.title)) quietMail(m); });
  if (!S.assist.opts.promessas) return;
  if (!(S.trips || []).length && c.squad.length < 34 && S.week % 6 === 3) {
    const home = { SUL: ['BR', 'AR', 'SA'], NCA: ['NA'], EUR: ['EU', 'EL'] }[c.cont] || ['BR', 'SA'];
    const r = SCOUT_REGIONS.filter(r => home.includes(r[0]) && scoutCost(r) < c.money * 0.03).sort((a, b) => scoutCost(a) - scoutCost(b))[0];
    if (r && startScoutTrip(r[0]) === true) alog('base', `Mandou olheiros para ${r[1]} (${money(scoutCost(r))}).`);
  }
  const best = (S.prospects || []).filter(x => x.p.prospect.fee <= Math.max(0, c.money) * 0.05).sort((a, b) => b.p.pot - a.p.pot)[0];
  if (best && c.squad.length < 36 && best.p.pot >= 72) { const p = best.p, fee = p.prospect.fee; if (signProspect(p.id) === true) alog('base', `Contratou a promessa ${p.n} (${p.pos}, ${p.age} anos) por ${money(fee)}.`); }
}

// ---------- Auxiliar Técnico ----------
function tecLineup(c) { const L = autoLineup(c); c.lineup = { form: c.form, slots: L.slots.map(s => ({ pid: s.pid })), subs: L.subs }; }
function tecTick() {
  const c = UC();
  tecLineup(c);
  for (const m of S.inbox.filter(m => !m.done && m.kind === 'press')) {
    const q = PRESS_Q[m.data.q]; let bi = 0, bv = -99;
    q.a.forEach((a, i) => { const f = a[1]; const v = (f.conf || 0) * 3 + (f.mor || 0) + (f.fans || 0) * 0.5 - Object.values(f).filter(x => x < 0).length * 4; if (v > bv) { bv = v; bi = i; } });
    applyFx(q.a[bi][1]); quietMail(m); alog('tec', `Coletiva: respondeu ${q.a[bi][0]}`);
  }
}

// ---------- Gerente de Futebol ----------
function keyPlayer(p, c, lv) { return isStarter(p) || ovr(p) >= lv - 2 || (p.age <= 23 && p.pot >= lv + 5); }
function gerRenew(p, c) {
  const d = contractDemand(p, c); const years = p.age >= 31 ? 1 : p.age >= 28 ? 2 : 3;
  const wage = Math.round(d * 1.02 / 1000) * 1000; const extra = wage - p.wage;
  if (!wageRoom(extra).ok) return `${p.n}: o teto de salários não comporta (${money(wage)}/mês).`;
  const r = evaluateContract(p, c, { wage, years, bonus: 0, role: isStarter(p) ? 'tit' : 'rot' });
  if (r.st !== 'accept') return `${p.n} não aceitou ${money(wage)}/mês.`;
  p.wage = wage; p.until = S.season + years; p.happy = clamp(p.happy + 12, 0, 100); if (p.prom && p.prom.type === 'raise') p.prom = null; delete S.neg['c' + p.id];
  return true;
}
function gerTick() {
  const c = UC(); const lv = teamLevel(c);
  // conversas pendentes
  for (const m of S.inbox.filter(m => !m.done && m.kind === 'talk')) {
    const p = S.players[m.data.pid]; if (!p || p.clubId !== c.id) { quietMail(m); continue; }
    let key;
    switch (m.data.topic) {
      case 'raise': key = /cobra/.test(m.title) ? (wageRoom(Math.round(p.wage * 0.1)).ok ? 'r10' : 'rno') : p.pers === 2 ? 'rlater' : wageRoom(Math.round(p.wage * 0.1)).ok && p.wage < fairWage(p, wealthOf(c)) * 1.1 ? 'r10' : 'rlater'; break;
      case 'minutes': key = (p.pers === 0 || PERSONAS[p.pers][0] === 'Leal ao clube') ? 'explain' : keyPlayer(p, c, lv) ? 'promise' : 'explain'; break;
      case 'leave': key = keyPlayer(p, c, lv) ? 'stay' : 'list'; break;
      default: key = 'support';
    }
    const r = talkPick(p, key); quietMail(m);
    alog('ger', `Conversou com ${p.n}: ${r.txt.replace(/"/g, '').slice(0, 110)}`);
  }
  // renovações (a partir da semana 20, para quem vence nesta temporada)
  if (S.week >= 20) for (const p of pros(c).filter(p => p.until <= S.season && !p.loan && !p.pre && keyPlayer(p, c, lv) && p.age <= 33).slice(0, 2)) {
    const r = gerRenew(p, c); if (r === true) alog('ger', `Renovou com ${p.n} até ${p.until} por ${money(p.wage)}/mês.`); else if (S.week % 6 === 0) alog('ger', `Não conseguiu renovar: ${r}`);
  }
  // propostas recebidas
  for (const m of S.inbox.filter(m => !m.done && m.kind === 'offer_in')) {
    const D = m.data; const p = S.players[D.pid]; if (!p || p.clubId !== c.id) { quietMail(m); continue; }
    if (keyPlayer(p, c, lv) || p.youth) { // decisões grandes ficam com o técnico; só propostas fracas são recusadas
      if (!D.loan && D.fee < valueOf(p) * 1.3) { quietMail(m); alog('ger', `Recusou ${money(D.fee)} do ${S.clubs[D.buyer].name} por ${p.n}: peça importante, só sai por proposta muito alta.`); }
      else if (D.loan) { quietMail(m); alog('ger', `Recusou emprestar ${p.n} ao ${S.clubs[D.buyer].name}: ele é importante aqui.`); }
      continue;
    }
    if (!S.assist.opts.vender) continue;
    const enough = pros(c).length > 20;
    if (D.loan) { if (enough && p.age <= 23) { completeSale(p.id, D.buyer, 0, true); quietMail(m); alog('ger', `Emprestou ${p.n} ao ${S.clubs[D.buyer].name} para ganhar minutos.`); } continue; }
    const v = valueOf(p);
    if (enough && D.fee >= v * 0.95 && inWindow()) { const want = Math.round(D.fee * 1.15 / 1e4) * 1e4; const fee = want <= D.max ? want : D.fee; completeSale(p.id, D.buyer, fee, false); quietMail(m); alog('ger', `Vendeu o reserva ${p.n} ao ${S.clubs[D.buyer].name} por ${money(fee)}${fee > D.fee ? ' (negociou +15%)' : ''}.`); }
    else if (D.fee < v * 0.7 || !enough) { quietMail(m); alog('ger', `Recusou ${money(D.fee)} do ${S.clubs[D.buyer].name} por ${p.n}${enough ? ' (abaixo do valor)' : ' (elenco curto)'}.`); }
  }
  // comissão técnica
  if (S.week % 4 === 1 && S.staffMarket) for (const r of Object.keys(STAFF_ROLES)) {
    const cur = S.staff[r]; const q0 = cur ? cur.q : 0;
    const best = S.staffMarket.filter(s => s.role === r && s.q >= q0 + 4).sort((a, b) => b.q - a.q)[0];
    if (best && best.wage <= (cur ? cur.wage * 1.6 : 1e9) && c.money > best.wage * 12 + (cur ? cur.wage * 2 : 0)) {
      if (cur) addMoney(-cur.wage * 2, 'Comissão técnica'); S.staff[r] = best; S.staffMarket.splice(S.staffMarket.indexOf(best), 1);
      alog('ger', `Contratou ${best.n} como ${STAFF_ROLES[r]} (qualidade ${best.q}/20, ${money(best.wage)}/mês).`);
      break;
    }
  }
}


// ---------- Preparador de Treinos ----------
const POS_LOW = { GOL: 'goleiro', ZAG: 'zagueiro', LAT: 'lateral', VOL: 'volante', MEI: 'meia', PON: 'ponta', ATA: 'atacante' };
const CAT_OF = k => PHYS.includes(k) ? 'fis' : MENT.includes(k) ? 'tat' : 'tec';
function keyAttrs(p) { return Object.entries(POS_W[p.pos] || {}).filter(([, w]) => w > 0).sort((a, b) => b[1] - a[1]).map(([k]) => k); }
// o atributo que mais faz falta para a posição: peso na posição × distância para o nível dos outros pontos fortes
function trainSuggest(p) {
  const ks = keyAttrs(p); if (!ks.length) return null;
  const W = POS_W[p.pos]; const ref = Math.max(...ks.map(k => p.a[k]));
  let best = null, bv = -1;
  for (const k of ks) { if (p.a[k] >= 20) continue; const v = W[k] * (ref + 2 - p.a[k]) * (p.age >= 32 && PHYS.includes(k) ? 0.4 : 1); if (v > bv) { bv = v; best = k; } }
  if (!best) return null;
  const weak = p.a[best] <= ref - 4;
  const why = weak ? `${ATTR_NAME[best]} ${p.a[best]} é o ponto fraco de um ${POS_LOW[p.pos]}` : `${ATTR_NAME[best]} é o que mais rende força para um ${POS_LOW[p.pos]}`;
  return { k: best, why, short: `Treinar ${ATTR_NAME[best].toLowerCase()} · ${weak ? 'ponto fraco (' + p.a[best] + ')' : 'mais força na posição'}` };
}
function teamNeeds(c) {
  const L = lineupFor(c); const d = { tec: 0, fis: 0, tat: 0 };
  for (const s of L.slots) { const p = S.players[s.pid]; if (!p) continue; const W = POS_W[p.pos]; for (const [k, w] of Object.entries(W)) if (w > 0) d[CAT_OF(k)] += w * Math.max(0, 15 - p.a[k]); }
  return d;
}
function trainPlanFor(c) {
  const sq = pros(c); const fit = avg(sq.map(p => p.fit)); const inj = sq.filter(p => p.inj > 0).length;
  const busy = nextUserMatches(3).filter(f => f.w <= S.week + 1).length >= 2;
  const rec = fit < 75 || inj >= 4 ? 2 : (fit < 88 || busy) ? 1 : 0;
  const d = teamNeeds(c); const tot = d.tec + d.fis + d.tat || 1; const free = 5 - rec;
  const order = Object.keys(d).sort((a, b) => d[b] - d[a]);
  const n = {}; let left = free; for (const k of order) { n[k] = Math.floor(free * d[k] / tot); left -= n[k]; }
  for (const k of order) { if (left <= 0) break; n[k]++; left--; }
  if (!n.tec && free >= 2) { n.tec = 1; n[order.find(k => k !== 'tec' && n[k] > 1) || order[0]]--; }
  const plan = []; for (const k of order) for (let i = 0; i < n[k]; i++) plan.push(k); while (plan.length < 5) plan.push('rec');
  const int = fit < 72 || inj >= 4 ? 0 : fit > 88 && !busy ? 2 : 1;
  return { plan: plan.slice(0, 5), int, fit, need: order[0] };
}
function devTick() {
  const c = UC(); const P = trainPlanFor(c);
  if (S.train.int !== P.int || S.train.plan.join() !== P.plan.join()) { S.train.plan = P.plan; S.train.int = P.int; const key = P.need + P.int; if (S.assist.planKey !== key) { S.assist.planKey = key; } else return focusPass(c); alog('dev', `Agenda: ${['leve', 'normal', 'pesada'][P.int]} · ${P.plan.map(k => TRAIN_TYPES[k]).join(', ')}. Prioridade: treino ${TRAIN_TYPES[P.need].toLowerCase()}. Condição média ${Math.round(P.fit)}%.`); }
  focusPass(c);
}
function focusPass(c) {
  let n = 0; const ex = [];
  for (const id of c.squad) { const p = S.players[id]; if (!p || p.clubId !== c.id) continue; if (p.focus && S.week % 4 !== 1 && keyAttrs(p).includes(p.focus)) continue; const sg = trainSuggest(p); if (sg && p.focus !== sg.k) { p.focus = sg.k; n++; if (ex.length < 3) ex.push(`${p.n} → ${ATTR_NAME[sg.k]}`); } }
  if (n) alog('dev', `Treino individual de ${n} jogador(es): ${ex.join(', ')}${n > 3 ? '…' : ''}.`);
}

// ---------- Dicas da comissão (gerais) ----------
function dicas() {
  const c = UC(); if (S.user.fired) return [];
  const out = []; const add = (t, act, v, extra = {}) => out.push({ t, act, v, ...extra });
  const L = lineupFor(c); const st = L.slots.map(s => S.players[s.pid]).filter(Boolean);
  if (!assistOn('dev')) {
    const P = trainPlanFor(c); const cnt = k => S.train.plan.filter(x => x === k).length;
    if (cnt(P.need) < P.plan.filter(x => x === P.need).length) add(`O time precisa de mais treino ${TRAIN_TYPES[P.need].toLowerCase()}: a agenda ideal agora é ${P.plan.map(k => TRAIN_TYPES[k]).join(', ')}.`, 'go', 'training');
    const nofocus = st.filter(p => !p.focus); if (nofocus.length >= 3) { const p = nofocus[0], sg = trainSuggest(p); if (sg) add(`${nofocus.length} titulares sem treino individual. Ex.: ${p.n} deveria treinar ${ATTR_NAME[sg.k].toLowerCase()} (${sg.why.toLowerCase()}).`, 'go', 'training'); }
  }
  if (st.length >= 11) { const lv = avg(st.map(ovr)); const w = st.slice().sort((a, b) => ovr(a) - ovr(b))[0]; if (ovr(w) <= lv - 6) add(`Posição mais fraca do time: ${POS_LOW[w.pos]} (${w.n}, força ${ovr(w)} contra média ${Math.round(lv)}). Vale procurar reforço no mercado.`, 'mkt', w.pos); }
  const est = Object.values(S.comps).find(x => x.state && x.clubs.includes(c.id));
  if (est && S.week <= 5 && !S.champions.some(x => x.s === S.season && x.id === est.id)) add(`O ${est.name} rende até ${money(estPrizeTotal(est) + est.prizeWin * 7)} ao campeão, e o título dá +1 de evolução para o elenco todo.`, 'go', 'comps');
  if (!(S.opts && S.opts.extra) && c.money < wageBill() * 2) add('Dinheiro curto? Em Finanças dá para chamar o Aportador: um investidor que só coloca dinheiro, sem cobrança.', 'go', 'finance');
  if (c.money > wageBill() * 12 && fac('campo') < 5 && !c.builds.length) add(`Caixa folgado: subir os Campos de treino (nível ${fac('campo')}) faz todo o elenco evoluir mais rápido.`, 'go', 'ct');
  if (!assistOn('fin') && S.week > 4) { const pr = bestTicketPrice(); if (pr && Math.abs(pr - c.price) >= 8) add(`Ingresso a R$ ${c.price}: com R$ ${pr} a renda do próximo jogo em casa seria maior.`, 'go', 'stadium'); }
  const yg = st.filter(p => p.age <= 21 && p.pot >= ovr(p) + 8); if (yg.length && S.week % 3 === 0) add(`${yg[0].n} (${yg[0].age} anos) tem muito a crescer: minutos em campo e treino individual aceleram.`, 'player', yg[0].id);
  return out;
}

function assistTick() {
  if (!S.assist || S.user.fired) return;
  if (S.assist.fin) finTick();
  if (S.assist.base) baseTick();
  if (S.assist.tec) tecTick();
  if (S.assist.dev) devTick();
  if (S.assist.ger) gerTick();
}

// ---------- Prancheta do dia: o que precisa da sua atenção ----------
function pendencias() {
  const c = UC(); if (S.user.fired) return [{ t: 'Você está sem clube. Veja as propostas de emprego na caixa de entrada.', sev: 3, act: 'allMail' }];
  const out = []; const lv = teamLevel(c); const sq = pros(c);
  const add = (sev, t, act, extra = {}) => out.push({ sev, t, act, ...extra });
  const press = S.inbox.filter(m => !m.done && m.kind === 'press');
  if (press.length) add(2, press.length > 1 ? `${press.length} coletivas de imprensa esperando você` : 'Coletiva de imprensa esperando você', 'openMail', { id: press[0].id, lbl: 'Responder', who: 'tec' });
  const open = S.inbox.filter(m => !m.done && ['offer_in', 'talk', 'job', 'aporte'].includes(m.kind));
  for (const m of open.slice(0, 4)) add(m.kind === 'job' || m.kind === 'aporte' ? 3 : 2, m.title, 'openMail', { id: m.id, lbl: 'Abrir', who: m.kind === 'talk' ? 'ger' : m.kind === 'press' ? 'tec' : m.kind === 'offer_in' ? 'ger' : null });
  if (open.length > 4) add(1, `Mais ${open.length - 4} mensagem(ns) esperando resposta.`, 'allMail', { lbl: 'Ver' });
  if (!S.sponsor || S.sponsor.until < S.season || S.sponsor.club !== c.id) add(2, 'O clube está sem patrocínio máster: dinheiro parado na mesa.', 'go', { v: 'finance', lbl: 'Escolher', who: 'fin' });
  if (c.money < 0) add(3, `Caixa negativo (${money(c.money)}). A diretoria perde confiança toda semana.`, 'go', { v: 'finance', lbl: 'Finanças', who: 'fin' });
  const wr = wageRoom(0); if (wr.bill > wr.cap * 0.97) add(1, `Folha em ${Math.round(wr.bill / wr.cap * 100)}% do teto aprovado (${money(wr.cap)}/mês). Novas contratações serão vetadas.`, 'go', { v: 'finance', lbl: 'Ver' });
  const exp = sq.filter(p => p.until <= S.season && !p.loan && !p.pre && keyPlayer(p, c, lv));
  if (exp.length && S.week >= 15) add(S.week >= 36 ? 3 : 2, `${exp.length} jogador(es) importante(s) com contrato acabando: ${exp.slice(0, 3).map(p => p.n).join(', ')}${exp.length > 3 ? '…' : ''}.`, 'renew', { id: exp[0].id, lbl: 'Renovar', who: 'ger' });
  const ys = c.squad.map(id => S.players[id]).filter(p => p && youthReady(p, lv));
  if (ys.length && !assistOn('base')) add(1, `${ys.length} garoto(s) da base pronto(s) para subir: ${ys.slice(0, 3).map(p => p.n).join(', ')}.`, 'go', { v: 'youth', lbl: 'Base', who: 'base' });
  const yh = c.squad.map(id => S.players[id]).filter(p => p && youthHopeless(p));
  if (yh.length && !assistOn('base')) add(1, `${yh.length} jovem(ns) com 19+ anos que não devem vingar ocupando vaga na base.`, 'go', { v: 'youth', lbl: 'Base', who: 'base' });
  if (!assistOn('tec') && c.lineup) { const bad = c.lineup.slots.map(s => S.players[s.pid]).filter(p => p && !available(p)); if (bad.length) add(2, `Escalação com desfalque: ${bad.map(p => p.n + (p.inj > 0 ? ' (lesionado)' : ' (suspenso)')).join(', ')}. O auxiliar vai repor, mas talvez não como você quer.`, 'go', { v: 'tactics', lbl: 'Escalar', who: 'tec' }); }
  const fit = avg(sq.map(p => p.fit)); if (!assistOn('dev') && fit < 70) add(2, `Elenco cansado (condição média ${Math.round(fit)}%). Um treino mais leve ajuda.`, 'go', { v: 'training', lbl: 'Treino', who: 'dev' });
  const sad = sq.filter(p => p.happy < 30); if (sad.length && !assistOn('ger')) add(1, `${sad.length} jogador(es) insatisfeito(s): ${sad.slice(0, 3).map(p => p.n).join(', ')}.`, 'go', { v: 'squad', lbl: 'Elenco', who: 'ger' });
  if (S.board.conf < 30) add(3, `Diretoria com só ${Math.round(S.board.conf)}% de confiança. Meta: ${S.board.goal.t}.`, 'go', { v: 'board', lbl: 'Ver' });
  if (!assistOn('base') && (S.prospects || []).length) add(1, `${S.prospects.length} promessa(s) dos olheiros esperando decisão.`, 'go', { v: 'youth', lbl: 'Ver' });
  return out.sort((a, b) => b.sev - a.sev);
}
