// ===== Sistemas: instalações, staff, finanças, treino, diretoria, eventos, fim de temporada, save =====
'use strict';
const FAC = {
  campo: { n: 'Campos de treino', d: 'Mais evolução nos treinos e menos lesões no treino.', base: 0.35 },
  academia: { n: 'Academia', d: 'Evolução física (velocidade, força, resistência).', base: 0.25 },
  medico: { n: 'Departamento médico', d: 'Lesões curam mais rápido e acontecem menos.', base: 0.4 },
  fisio: { n: 'Fisioterapia e piscina', d: 'Recuperação de condição física entre jogos.', base: 0.3 },
  video: { n: 'Centro de análise', d: 'Evolução mental e bônus tático nas partidas.', base: 0.3 },
  base: { n: 'Categorias de base', d: 'Jovens melhores e com mais potencial a cada ano.', base: 0.5 },
  aloj: { n: 'Alojamento da base', d: 'Mais jovens por ano e jovens evoluem mais.', base: 0.35 },
  olheiros: { n: 'Rede de olheiros', d: 'Revela atributos de outros clubes com precisão.', base: 0.2 },
  refeit: { n: 'Refeitório e nutrição', d: 'Menos lesões e melhor condição física.', base: 0.15 },
  loja: { n: 'Loja e museu', d: 'Receita semanal com produtos do clube.', base: 0.25 },
  hotel: { n: 'Hotel de concentração', d: 'Moral maior nos jogos em casa.', base: 0.6 }
};
const FAC_KEYS = Object.keys(FAC);
const FAC_REP = [0, 0, 22, 38, 55, 70];       // reputação mínima por nível
const FAC_MULT = [0, 1, 2.4, 5.5, 11, 22];   // custo relativo por nível
const facCost = (k, lvl) => Math.round(FAC[k].base * FAC_MULT[lvl] * 1e6 * (0.7 + 0.3 * wealthOf(UC())) / 1e4) * 1e4;
const facWeeks = lvl => 2 + lvl * 2;
const STADIUM_STEP = [0, 1, 1.25, 1.55, 1.9, 2.3, 2.8];
const STAFF_ROLES = { aux: 'Auxiliar técnico', fis: 'Preparador físico', gol: 'Treinador de goleiros', tec: 'Treinador técnico', med: 'Médico', scout: 'Olheiro-chefe' };
const TRAIN_TYPES = { tec: 'Técnico', fis: 'Físico', tat: 'Tático', rec: 'Recuperação', bol: 'Bola parada' };
const DAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex'];

function fac(k) { return UC().fac[k] || 0; }
function staffQ(r) { return S.staff[r] ? S.staff[r].q : 0; }
function addMoney(v, cat) {
  const c = UC(); c.money += v;
  const seas = S.fin.season; const key = (v >= 0 ? '+' : '-') + cat;
  seas[key] = (seas[key] || 0) + v;
}
function genStaff(role, q) {
  const nat = UC() ? (chance(0.7) ? COUNTRIES.find(x => x.id === UC().country).nat : pick(['br', 'es', 'en', 'it', 'de', 'fr', 'pt'])) : 'br';
  const b = NAMES[nat]; q = q || clamp(Math.round(6 + rnd() * 12), 3, 20);
  return { role, n: pick(b.f) + ' ' + pick(b.s), q, wage: Math.round(q * q * 600 * (0.4 + 0.6 * (UC() ? wealthOf(UC()) : 1)) * (UC() ? 0.4 + UC().rep / 80 : 1) / 1000) * 1000 + 2000 };
}
function refreshStaffMarket() { S.staffMarket = []; for (const r of Object.keys(STAFF_ROLES)) for (let i = 0; i < 3; i++) S.staffMarket.push(genStaff(r)); }

// ---------- novo jogo ----------
function newGame(seed, clubId, managerName) {
  // o mundo já foi gerado com buildWorld(seed) na tela de escolha
  const c = S.clubs[clubId];
  c.ai = false;
  S.user = { clubId, name: managerName || 'Técnico', rep: clamp(Math.round(c.rep * 0.6), 10, 60), titles: 0, seasons: 0, hist: [] };
  const L0 = c.rep < 30 ? 1 : c.rep < 50 ? 2 : c.rep < 70 ? 3 : 4;
  c.fac = {}; for (const k of FAC_KEYS) c.fac[k] = clamp(L0 - (['hotel', 'loja', 'video', 'olheiros'].includes(k) ? ri(1, 2) : ri(0, 1)), 0, 5);
  c.fac.campo = Math.max(1, c.fac.campo);
  c.stadLvl = 1; c.boxes = 0; c.builds = [];
  c.price = Math.round((10 + c.rep * 0.4) * (0.6 + 0.4 * wealthOf(c)));
  c.press = 1; c.lineup = null; c.mood = 60;
  c.money = Math.round(c.money * 0.8);
  S.staff = {}; for (const r of Object.keys(STAFF_ROLES)) S.staff[r] = genStaff(r, clamp(Math.round(4 + c.rep / 10 + rf(-2, 2)), 3, 16));
  refreshStaffMarket();
  S.train = { plan: ['tec', 'fis', 'tat', 'tec', 'rec'], int: 1 };
  S.fin = { season: {}, hist: [c.money] };
  S.loan = null; S.payables = []; S.neg = {}; S.scouting = []; S.credit = 60; S.prospects = []; S.trips = []; S.agents = null; initAgents();
  // salários dos jogadores do usuário ajustados ao país
  for (const id of c.squad) { const p = S.players[id]; p.clause = Math.round(valueOf(p) * 3); }
  setupSeason(null);
  seasonStartUser();
  mail('Bem-vindo ao clube!', `${S.user.name}, a diretoria do ${c.name} deposita confiança no seu trabalho. Confira a meta da temporada na aba Diretoria, ajuste a escalação e o treino, e clique em "Avançar" quando estiver pronto.`, 'info');
}
function seasonStartUser() {
  const c = UC();
  const lg = S.comps[c.leagueId];
  const rank = topBy(lg.clubs).indexOf(c.id), n = lg.clubs.length, pct = rank / n;
  let goal;
  if (lg.tier === 1) goal = pct < 0.1 ? { t: 'Ser campeão da liga', pos: 1 } : pct < 0.3 ? { t: `Terminar entre os ${Math.max(4, Math.round(n * 0.25))} primeiros`, pos: Math.max(4, Math.round(n * 0.25)) } : pct < 0.6 ? { t: 'Terminar na metade de cima', pos: Math.round(n / 2) } : { t: 'Não ser rebaixado', pos: n - (countryOf(c).move || 0) };
  else goal = pct < 0.3 ? { t: 'Conseguir o acesso', pos: countryOf(c).move } : { t: 'Fazer campanha segura', pos: n - countryOf(c).move };
  S.board = { goal, conf: S.board ? clamp(S.board.conf, 35, 80) : 60, budget: Math.round(Math.max(0, c.money) * 0.6), wb0: wageBill() };
  // patrocínio
  if (S.sponsor && S.sponsor.until >= S.season && S.sponsor.club === c.id) { mail('Patrocínio mantido', `O contrato com ${S.sponsor.n} segue até ${S.sponsor.until}.`, 'info'); }
  else {
    S.sponsorOffers = makeSponsorOffers();
    S.sponsor = null;
    mail('Propostas de patrocínio', `Empresas querem estampar a camisa. O porte do patrocinador depende do tamanho do clube (${SPONSOR_TIERS[sponsorTier(c)].n.toLowerCase()} para o ${c.name}). Escolha na aba Finanças.`, 'sponsor');
  }
  youthIntake();
  if (S.assist && S.assist.fin) finTick();
}
function youthIntake() {
  const c = UC(); if (c.intakeS === S.season || S.week > 3) return; c.intakeS = S.season; // uma geração por temporada
  const n = Math.min(2 + Math.floor(fac('aloj') / 2) + (fac('base') >= 4 ? 1 : 0), Math.max(0, 40 - c.squad.length));
  if (!n) return;
  const got = [];
  for (let i = 0; i < n; i++) {
    const pos = pick(['GOL', 'ZAG', 'ZAG', 'LAT', 'VOL', 'MEI', 'MEI', 'PON', 'ATA', 'ATA']);
    const target = clamp(28 + fac('base') * 4 + ri(-4, 8) + c.rep * 0.08, 25, 62);
    const p = genPlayer(pos, target, ri(15, 17), COUNTRIES.find(x => x.id === c.country).nat, c.id);
    p.pot = clamp(p.pot + fac('base') * 3 + ri(0, 8) + (chance(0.08) ? 15 : 0), ovr(p) + 5, 96);
    p.youth = true; p.wage = 1500 + fac('base') * 500; p.until = S.season + 3; p.clause = 1e6 * (1 + fac('base'));
    S.players[p.id] = p; c.squad.push(p.id); got.push(p);
  }
  mail('Nova geração da base', `Chegaram ${got.length} jovens à base: ${got.map(p => `${p.n} (${p.pos}, ${p.age} anos)`).join(', ')}. Veja na aba Base.`, 'info');
}

// ---------- treino ----------
function trainingTick() {
  const c = UC(); const plan = S.train.plan; const share = t => plan.filter(x => x === t).length / 5;
  const intF = [0.7, 1, 1.35][S.train.int];
  S.gains = [];
  const injRisk = [0.002, 0.006, 0.016][S.train.int] * (1 - 0.08 * fac('campo')) * (1 - 0.06 * fac('refeit')) * (1 - share('rec') * 0.6);
  for (const id of c.squad) {
    const p = S.players[id]; if (p.loan && p.clubId !== c.id) continue;
    if (p.inj > 0) continue;
    const o = ovr(p);
    const age = p.age;
    let ageF = age <= 18 ? 1.8 : age <= 20 ? 1.5 : age <= 23 ? 1.2 : age <= 27 ? 0.7 : age <= 30 ? 0.3 : 0.1;
    const gap = p.pot - o; const gapF = gap > 0 ? clamp(gap / 10, 0.15, 1.6) : 0.04;
    const prof = p.pers === 0 ? 1.15 : p.pers === 5 ? 0.8 : 1;
    const youthF = p.youth ? (1 + 0.06 * fac('aloj') + 0.04 * fac('base')) : 1;
    const g0 = 0.0145 * ageF * gapF * intF * prof * youthF * (1 + 0.1 * fac('campo')) * (0.85 + 0.3 * (p.mor / 100));
    for (const k of ATTRS) {
      if (k === 'ref' && p.pos !== 'GOL') continue;
      let typeF = 1;
      if (PHYS.includes(k)) typeF = (0.35 + share('fis') * 2.2) * (1 + 0.1 * fac('academia')) * (1 + staffQ('fis') / 40);
      else if (MENT.includes(k)) typeF = (0.35 + share('tat') * 2.2) * (1 + 0.1 * fac('video')) * (1 + staffQ('aux') / 50);
      else typeF = (0.35 + share('tec') * 2.0 + (k === 'cab' || k === 'fin' ? share('bol') * 1.2 : 0)) * (1 + staffQ(p.pos === 'GOL' ? 'gol' : 'tec') / 40);
      const posW = (POS_W[p.pos][k] || 0) > 0 ? 1.3 : 0.6;
      const focus = p.focus === k ? 2.5 : 1;
      let d = g0 * typeF * posW * focus * rf(0.5, 1.5);
      if (age >= 32 && PHYS.includes(k)) d -= 0.014 * (age - 31) * (1 - 0.05 * fac('academia'));
      p.ax = p.ax || {}; p.ax[k] = (p.ax[k] || 0) + d;
      if (p.ax[k] >= 1) { if (p.a[k] < 20 && (ovr(p) < p.pot + 1 || !POS_W[p.pos][k])) { p.a[k]++; if (S.gains.length < 40) S.gains.push([p.id, k]); } p.ax[k] -= 1; }
      else if (p.ax[k] <= -1) { p.a[k] = Math.max(1, p.a[k] - 1); p.ax[k] += 1; }
    }
    if (!p.youth && chance(injRisk)) { p.inj = ri(1, 4); mail('Lesão no treino', `${p.n} se machucou no treino e fica fora por ${p.inj} semana(s).`, 'info'); }
  }
}

// ---------- finanças ----------
function attendanceFor(c, opp, big) {
  const cap = Math.round(c.cap * STADIUM_STEP[c.stadLvl || 1]);
  const tbl = S.comps[c.leagueId].table[c.id];
  const formF = tbl ? (tbl.form.filter(x => x === 'V').length - tbl.form.filter(x => x === 'D').length) * 0.04 : 0;
  const basePrice = (10 + c.rep * 0.4) * (0.6 + 0.4 * wealthOf(c));
  const priceF = Math.pow(basePrice / Math.max(1, c.price), 1.15);
  const demand = c.fans * (0.32 + formF + (opp.rep / 100) * 0.25 + (big ? 0.25 : 0) + ((c.mood || 60) - 60) / 300) * priceF;
  return Math.round(clamp(demand, cap * 0.08, cap));
}
function afterUserMatch(f, side, my, op, win) {
  const c = UC(); const opp = S.clubs[side === 'h' ? f.a : f.h];
  const draw = my === op && !win, loss = !win && !draw;
  const comp = S.comps[f.cid];
  if (side === 'h' && !f.neutral) {
    const big = comp.type !== 'league' || opp.rep > 75;
    const att = attendanceFor(c, opp, big);
    const inc = att * c.price + (c.boxes || 0) * 120000 * wealthOf(c) / 3;
    addMoney(Math.round(inc), 'Bilheteria');
    S.lastAtt = { att, cap: Math.round(c.cap * STADIUM_STEP[c.stadLvl || 1]), inc: Math.round(inc) };
  }
  if (comp.prizeWin && f.g != null && win) addMoney(comp.prizeWin, 'Premiações');
  if (comp.type === 'ko' || (comp.type === 'groups' && f.st != null)) {
    const t = comp.stages[f.st][f.i];
    if (t.w === c.id && comp.prize) addMoney(comp.prize[Math.min(f.st, comp.prize.length - 1)], 'Premiações');
  }
  const d = win ? 1 : draw ? 0 : -1;
  c.mood = clamp((c.mood || 60) + d * 4, 0, 100);
  c.fans = Math.max(500, Math.round(c.fans * (1 + d * 0.002)));
  const strengthDiff = (clubStrength(opp) - clubStrength(c)) / 10;
  boardConf(d * 2.2 + strengthDiff * (d !== 0 ? 0.8 : 0.5));
  S.user.rep = clamp(S.user.rep + d * 0.25 * (S.user.rep < 40 ? 1.6 : 1) + (win && strengthDiff > 0.5 ? 0.4 : 0), 0, 100);
  for (const id of c.squad) {
    const p = S.players[id]; if (p.youth) continue;
    const played = S.lastMatch && S.lastMatch.stats[id];
    p.mor = clamp(p.mor + d * 5 + (played ? (S.lastMatch.stats[id].rat - 6.5) * 4 : 0), 5, 100);
    if (p.prom && p.prom.type === 'start') { p.prom.games++; if (played && S.lastMatch.stats[id].min0 === 0) p.prom.starts++; }
    if (!played && !p.loan) p.benchRun = (p.benchRun || 0) + 1; else p.benchRun = 0;
  }
  S.user.form = (S.user.form || []).concat(win ? 'V' : draw ? 'E' : 'D').slice(-10);
}
function boardConf(d) { if (!S.board) return; S.board.conf = clamp(S.board.conf + d, 0, 100); }
function wageBill() {
  const c = UC(); let t = 0;
  for (const id of c.squad) { const p = S.players[id]; if (p.clubId !== c.id) continue; t += p.wage * (p.loan && p.loan.from !== c.id ? (p.loan.share ?? 1) : 1); }
  return t;
}
function staffBill() { return sum(Object.values(S.staff).map(s => s ? s.wage : 0)); }
function maintenance() { const c = UC(); let t = 0; for (const k of FAC_KEYS) for (let l = 1; l <= c.fac[k]; l++) t += facCost(k, l); return t * 0.012 + (c.stadLvl - 1) * 60000 * wealthOf(c) + (c.boxes || 0) * 20000; }
function financeTick() {
  const c = UC(); const lg = S.comps[c.leagueId];
  const wk = 4.33;
  addMoney(-Math.round(wageBill() / wk), 'Salários');
  addMoney(-Math.round(staffBill() / wk), 'Comissão técnica');
  addMoney(-Math.round(maintenance() / wk), 'Manutenção');
  const tv = [0, 6e6, 1.5e6, 0.4e6, 0.1e6][lg.tier] * wealthOf(c) * (0.7 + c.rep / 200) / wk;
  if (S.week >= 4 && S.week <= 44) addMoney(Math.round(tv), 'Direitos de TV');
  if (S.sponsor) addMoney(S.sponsor.wk, 'Patrocínio');
  { const x = extraWeekly(); if (x) addMoney(x, 'Patrocínio extra'); }
  if (fac('loja')) addMoney(Math.round(c.fans * fac('loja') * 0.06 * (0.6 + 0.4 * wealthOf(c))), 'Loja');
  addMoney(Math.round(c.fans * 0.04 * (0.5 + c.rep / 100)), 'Sócio-torcedor');
  loanTick();
  for (const pay of S.payables) if (pay.w === S.week) addMoney(-pay.v, 'Parcelas de compras');
  S.payables = S.payables.filter(p => p.w > S.week);
  if (c.money < 0) { boardConf(-1.5); if (S.week % 4 === 0) mail('Caixa negativo', `O clube está com ${money(c.money)} em caixa. A diretoria está preocupada: venda jogadores ou corte gastos.`, 'info'); }
  S.fin.hist.push(c.money); if (S.fin.hist.length > 60) S.fin.hist.shift();
}
function buildTick() {
  const c = UC();
  for (const b of c.builds) {
    b.left--;
    if (b.left <= 0) {
      if (b.k === 'estadio') { c.stadLvl = b.to; mail('Estádio ampliado!', `A ampliação foi inaugurada. Nova capacidade: ${fmtInt(c.cap * STADIUM_STEP[c.stadLvl])} lugares.`, 'info'); }
      else if (b.k === 'boxes') { c.boxes = b.to; mail('Camarotes prontos', `Agora são ${c.boxes} setores de camarotes rendendo em todo jogo em casa.`, 'info'); }
      else { c.fac[b.k] = b.to; mail('Obra concluída', `${FAC[b.k].n} chegou ao nível ${b.to}! Festa de inauguração no CT.`, 'info'); }
      news(`${c.name} inaugura ${b.k === 'estadio' ? 'ampliação do estádio' : b.k === 'boxes' ? 'novos camarotes' : FAC[b.k].n.toLowerCase() + ' nível ' + b.to}.`);
    }
  }
  c.builds = c.builds.filter(b => b.left > 0);
}
function startBuild(k) {
  const c = UC();
  if (c.builds.length >= 2) return 'Já existem 2 obras em andamento.';
  if (c.builds.some(b => b.k === k)) return 'Essa obra já está em andamento.';
  let to, cost, weeks;
  if (k === 'estadio') { to = c.stadLvl + 1; if (to > 6) return 'Estádio no nível máximo.'; cost = Math.round(c.cap * (STADIUM_STEP[to] - STADIUM_STEP[to - 1]) * 2600 * (0.6 + 0.4 * wealthOf(c)) / 1e4) * 1e4; weeks = 6 + to * 2; if (c.rep < [0, 0, 20, 35, 50, 62, 75][to]) return 'Reputação do clube insuficiente.'; }
  else if (k === 'boxes') { to = (c.boxes || 0) + 1; if (to > 3) return 'Camarotes no máximo.'; cost = 1.5e6 * to * (0.6 + 0.4 * wealthOf(c)); weeks = 5; if (c.stadLvl < to + 1) return `Amplie o estádio para o nível ${to + 1} antes.`; }
  else { to = c.fac[k] + 1; if (to > 5) return 'Nível máximo.'; cost = facCost(k, to); weeks = facWeeks(to); if (c.rep < FAC_REP[to]) return `Precisa de reputação ${FAC_REP[to]} (o clube tem ${c.rep}).`; }
  if (c.money < cost) return `Caixa insuficiente: custa ${money(cost)}.`;
  addMoney(-cost, 'Obras');
  c.builds.push({ k, to, left: weeks, total: weeks });
  return null;
}
function buildInfo(k) {
  const c = UC();
  if (k === 'estadio') { const to = c.stadLvl + 1; return to > 6 ? null : { to, cost: Math.round(c.cap * (STADIUM_STEP[to] - STADIUM_STEP[to - 1]) * 2600 * (0.6 + 0.4 * wealthOf(c)) / 1e4) * 1e4, weeks: 6 + to * 2, rep: [0, 0, 20, 35, 50, 62, 75][to] }; }
  if (k === 'boxes') { const to = (c.boxes || 0) + 1; return to > 3 ? null : { to, cost: 1.5e6 * to * (0.6 + 0.4 * wealthOf(c)), weeks: 5, rep: 0 }; }
  const to = c.fac[k] + 1; return to > 5 ? null : { to, cost: facCost(k, to), weeks: facWeeks(to), rep: FAC_REP[to] };
}

// ---------- semana ----------
function weeklyTick() {
  if (S.user.rep < repFloor()) S.user.rep = repFloor();
  const c = UC();
  // recuperação e lesões (todos)
  for (const p of Object.values(S.players)) {
    if (p.clubId === 0) continue;
    const mine = p.clubId === c.id;
    p.fit = clamp(p.fit + 16 + (mine ? fac('fisio') * 3 + fac('refeit') + staffQ('fis') / 5 : 0), 0, 100);
    if (p.inj > 0) { p.inj--; if (mine && p.inj > 0 && chance(fac('medico') * 0.07 + staffQ('med') * 0.012)) p.inj--; }
  }
  trainingTick();
  financeTick();
  buildTick();
  promisesTick();
  marketTick();
  eventsTick();
  tripsTick(); agentsTick(); prospectsExpire(); midSeasonOffers();
  assistTick();
  aporteTick();
  if (S.scouting.length) { for (const id of S.scouting) S.known[id] = 1; mail('Relatório dos olheiros', `Seus olheiros observaram ${S.scouting.length} jogador(es). Os atributos agora aparecem exatos.`, 'info'); S.scouting = []; }
  if (S.week % 4 === 0) refreshStaffMarket();
  if (S.board.conf < 12 && S.week > 6) fireUser();
}
function promisesTick() {
  const c = UC();
  for (const id of c.squad) {
    const p = S.players[id];
    if (p.prom && p.prom.type === 'start' && S.week >= p.prom.until) {
      if (p.prom.games && p.prom.starts / p.prom.games < 0.5) { p.happy = clamp(p.happy - 30, 0, 100); p.mor = clamp(p.mor - 25, 0, 100); mail(`${p.n} está furioso`, `${p.n} diz que você não cumpriu a promessa de titularidade. O vestiário comenta o caso.`, 'info'); for (const j of c.squad) if (j !== id && S.players[j].nat === p.nat) S.players[j].happy = clamp(S.players[j].happy - 5, 0, 100); }
      else { p.happy = clamp(p.happy + 10, 0, 100); }
      p.prom = null;
    }
    // jogadores sem jogar ficam insatisfeitos
    if ((p.benchRun || 0) >= 4 && ovr(p) >= teamLevel(c) - 2 && !p.youth) p.happy = clamp(p.happy - 3, 0, 100);
    p.happy = clamp(p.happy + (p.mor - 60) / 40, 0, 100);
  }
}
function teamLevel(c) { const L = lineupFor(c); return avg(L.slots.filter(s => s.pid).map(s => ovr(S.players[s.pid]))); }

// ---------- eventos e conversas ----------
function eventsTick() {
  const c = UC();
  const pool = c.squad.map(id => S.players[id]).filter(p => !p.youth && p.clubId === c.id && !S.inbox.some(m => !m.done && m.data.pid === p.id));
  if (!pool.length) return;
  if (chance(0.22)) {
    const p = pick(pool); const lv = teamLevel(c);
    let kind;
    if (p.happy < 40 && valueOf(p) > 1e6) kind = 'leave';
    else if ((p.benchRun || 0) >= 3 && ovr(p) >= lv - 4) kind = 'minutes';
    else if (p.raiseS !== S.season && (p.wage < fairWage(p, wealthOf(c)) * 0.8 || (p.pers === 2 && p.wage < fairWage(p, wealthOf(c)) * 1.3))) { kind = 'raise'; p.raiseS = S.season; } // no máximo um pedido por temporada
    else if (chance(0.25)) kind = 'personal';
    if (kind) { const T = { leave: 'quer conversar sobre o futuro', minutes: 'pede mais minutos', raise: 'pede aumento', personal: 'tem um problema pessoal' }[kind]; mail(`${p.n} ${T}`, 'O jogador está esperando você na sala do técnico.', 'talk', { pid: p.id, topic: kind }); }
  }
  if (chance(0.12)) {
    const qs = PRESS_Q.slice(); mail('Coletiva de imprensa', 'Os repórteres esperam você antes do próximo jogo.', 'press', { q: ri(0, qs.length - 1) });
  }
  // jovem pede chance
  const young = c.squad.map(id => S.players[id]).find(p => p.youth && ovr(p) >= teamLevel(c) - 6 && !p.asked);
  if (young && chance(0.3)) { young.asked = true; mail(`Joia da base: ${young.n}`, `O treinador da base diz que ${young.n} (${young.pos}, ${young.age} anos, força ${ovr(young)}) está pronto para o time principal.`, 'info'); }
}
const PRESS_Q = [
  { q: 'O time vem sendo criticado. A torcida tem razão?', a: [['"A torcida sempre tem razão. Vamos melhorar."', { fans: 3, mor: -2 }], ['"Confio no grupo. Críticas fazem parte."', { mor: 4, conf: 1 }], ['"Quem critica não entende de futebol."', { fans: -5, mor: 2, conf: -2 }]] },
  { q: 'Há boatos de que você pode ser demitido. Como responde?', a: [['"Tenho contrato e o apoio da diretoria."', { conf: 2 }], ['"Meu trabalho fala por mim."', { mor: 3 }], ['"Se quiserem me mandar embora, é só falar."', { conf: -5, mor: -3 }]] },
  { q: 'O rival disse que vai vencer fácil o próximo jogo. E aí?', a: [['"Respeitamos todos. Resposta em campo."', { mor: 3 }], ['"Vamos atropelar eles!"', { mor: 7, fans: 4, conf: -1 }], ['"Sem comentários."', {}]] },
  { q: 'O clube vai contratar reforços nesta janela?', a: [['"Estamos atentos ao mercado."', { fans: 2 }], ['"O elenco atual é suficiente."', { mor: 5, fans: -2 }], ['"Precisamos de reforços urgentes."', { mor: -6, fans: 3, conf: -2 }]] },
  { q: 'Qual o objetivo real do time nesta temporada?', a: [['"Brigar por título!"', { fans: 6, conf: -2, mor: 2 }], ['"Cumprir a meta da diretoria."', { conf: 3 }], ['"Um jogo de cada vez."', { mor: 2 }]] }
];
function applyFx(fx) {
  const c = UC();
  if (fx.mor) for (const id of c.squad) S.players[id].mor = clamp(S.players[id].mor + fx.mor, 0, 100);
  if (fx.fans) c.mood = clamp((c.mood || 60) + fx.fans, 0, 100);
  if (fx.conf) boardConf(fx.conf);
}
function avgRating(p) { return p.rat.length ? avg(p.rat.slice(-4)) : 6.3; }
// conversa: retorna { say, opts:[[label, key]] }
function talkOpen(p, topic) {
  const r = avgRating(p);
  const mood = p.happy > 70 ? 'feliz' : p.happy > 45 ? 'tranquilo' : 'insatisfeito';
  switch (topic) {
    case 'chat': return { say: `"E aí, professor. ${mood === 'feliz' ? 'Tô feliz aqui, o grupo tá fechado.' : mood === 'tranquilo' ? 'Tô de boa, querendo ajudar mais.' : 'Sinceramente? Não tô satisfeito com a minha situação.'}"`, opts: [['Elogiar o desempenho', 'praise'], ['Cobrar mais empenho', 'demand'], ['Prometer titularidade', 'promise'], ['Renovar contrato', 'renew'], ['Definir foco de treino', 'focus'], ['Encerrar', 'bye']] };
    case 'raise': return { say: `"Professor, acho que meu salário (${money(p.wage)}/mês) não está à altura do que eu entrego. Quero um aumento."`, opts: [['Dar 20% de aumento', 'r20'], ['Oferecer 10%', 'r10'], ['Prometer revisar no fim da temporada', 'rlater'], ['Recusar', 'rno']] };
    case 'minutes': return { say: `"Tô treinando forte e não entro em campo. Quero jogar, professor."`, opts: [['Prometer titularidade nas próximas semanas', 'promise'], ['Explicar que é peça de rotação', 'explain'], ['Colocar na lista de transferências', 'list']] };
    case 'leave': return { say: `"Recebi sondagens de clubes maiores. Acho que é hora de dar um passo na carreira."`, opts: [['Convencer a ficar', 'stay'], ['Liberar para negociação', 'list'], ['Bater o pé: você não sai', 'block']] };
    case 'personal': return { say: `"Tô passando por um problema em casa, professor. Minha cabeça não tá aqui."`, opts: [['Dar uma semana de folga', 'off'], ['Oferecer apoio do clube', 'support'], ['Pedir foco no trabalho', 'ignore']] };
  }
}
function talkPick(p, key) {
  const c = UC(); const r = avgRating(p); const P = PERSONAS[p.pers][0];
  const done = (txt) => ({ txt });
  const wk = S.season * 100 + S.week;
  switch (key) {
    case 'praise':
      if (p.lastTalk === wk) return done('"Valeu, professor, você já falou isso hoje." (sem efeito)');
      p.lastTalk = wk;
      if (r >= 6.8) { p.mor = clamp(p.mor + 10, 0, 100); p.happy = clamp(p.happy + 4, 0, 100); return done('"Obrigado! Vou continuar assim." Moral subiu bastante.'); }
      p.mor = clamp(p.mor + (P === 'Tímido' ? 8 : 3), 0, 100); return done('"Valeu, professor." (ele sabe que não está no melhor momento) Moral subiu um pouco.');
    case 'demand':
      if (p.lastTalk === wk) return done('Ele apenas acena com a cabeça. (sem efeito)');
      p.lastTalk = wk;
      if (r < 6.3) {
        if (P === 'Pavio curto') { p.mor = clamp(p.mor - 15, 0, 100); p.happy = clamp(p.happy - 10, 0, 100); return done('"Tá me cobrando? Olha o resto do time!" Ele saiu batendo a porta. Moral caiu.'); }
        if (P === 'Tímido') { p.mor = clamp(p.mor - 8, 0, 100); return done('Ele abaixa a cabeça e não fala nada. Moral caiu.'); }
        p.mor = clamp(p.mor + 7, 0, 100); return done('"Tem razão. Vou dar a volta por cima." Moral subiu.');
      }
      p.mor = clamp(p.mor - 10, 0, 100); p.happy = clamp(p.happy - 6, 0, 100); return done('"Cobrar? Eu sou um dos melhores do time!" Ele achou injusto.');
    case 'promise':
      if (p.prom) return done('"Você já me prometeu isso. Vamos ver se cumpre."');
      p.prom = { type: 'start', until: Math.min(S.week + 8, SEASON_WEEKS), games: 0, starts: 0 }; p.happy = clamp(p.happy + 15, 0, 100); p.mor = clamp(p.mor + 8, 0, 100);
      return done(`"Fechado! Vou cobrar, hein." Promessa registrada: ele precisa ser titular em pelo menos metade dos jogos até a semana ${p.prom.until}.`);
    case 'explain':
      if (P === 'Profissional' || P === 'Leal ao clube') return done('"Entendo. Vou estar pronto quando precisar." Ele aceitou bem.');
      p.happy = clamp(p.happy - 8, 0, 100); return done('"Rotação... sei." Ele não gostou nada.');
    case 'list': p.listed = 1; p.happy = clamp(p.happy + 6, 0, 100); return done('Jogador colocado na lista de transferências. Propostas devem chegar.');
    case 'stay': {
      const ok = chance(clamp(0.35 + (P === 'Leal ao clube' ? 0.4 : 0) + (P === 'Ambicioso' ? -0.2 : 0) + (c.rep - 50) / 120 + (p.happy - 40) / 100, 0.05, 0.9));
      if (ok) { p.happy = clamp(p.happy + 20, 0, 100); return done('"Tá certo, vou ficar e fazer história aqui." Ele ficou animado.'); }
      p.happy = clamp(p.happy - 5, 0, 100); return done('"Respeito, mas minha decisão está tomada." Ele continua querendo sair.');
    }
    case 'block': p.happy = clamp(p.happy - 22, 0, 100); p.mor = clamp(p.mor - 12, 0, 100); return done('"Então vou cumprir contrato e só." O clima ficou pesado.');
    case 'r20': { const old = p.wage; p.wage = Math.round(Math.min(p.wage * 1.2, Math.max(p.wage, fairWage(p, wealthOf(UC())) * 1.6)) / 1000) * 1000; p.happy = clamp(p.happy + 18, 0, 100); return done(`Aumento concedido: ${money(old)} → ${money(p.wage)}/mês. Ele saiu sorrindo.`); }
    case 'r10': { const ok = P !== 'Mercenário' || chance(0.4); if (ok) { p.wage = Math.round(p.wage * 1.1 / 1000) * 1000; p.happy = clamp(p.happy + 7, 0, 100); return done(`Ele aceitou os 10%. Novo salário: ${money(p.wage)}/mês.`); } p.happy = clamp(p.happy - 10, 0, 100); return done('"10%? Isso é piada." Ele recusou.'); }
    case 'rlater': p.prom = p.prom || { type: 'raise', until: SEASON_WEEKS, wage: p.wage }; p.happy = clamp(p.happy - 2, 0, 100); return done('"Vou cobrar, professor." Promessa anotada para o fim da temporada.');
    case 'rno': p.happy = clamp(p.happy - 15, 0, 100); if (P === 'Mercenário') { p.listed = 1; return done('"Então quero sair." Ele pediu para ser negociado.'); } return done('Ele ficou chateado com a resposta.');
    case 'off': p.sus = Math.max(p.sus, 1); p.mor = clamp(p.mor + 12, 0, 100); p.happy = clamp(p.happy + 10, 0, 100); return done('Ele agradeceu muito. Vai desfalcar o próximo jogo, mas volta renovado.');
    case 'support': p.mor = clamp(p.mor + 5, 0, 100); p.happy = clamp(p.happy + 6, 0, 100); return done('O clube colocou psicólogo e assistente social à disposição. Ele se sentiu acolhido.');
    case 'ignore': p.mor = clamp(p.mor - 10, 0, 100); p.happy = clamp(p.happy - 12, 0, 100); return done('"Tá bom." Ele saiu de cabeça baixa.');
    default: return done('');
  }
}
// preleção
const TEAM_TALKS = [['Tranquilidade: joguem o nosso jogo', 'calm'], ['Motivação: hoje é dia de história!', 'motivate'], ['Pressão: quero raça do primeiro ao último minuto', 'pressure'], ['Confiança: somos melhores que eles', 'confident']];
function teamTalkEffect(key, myStr, oppStr, halftimeDiff) {
  const fav = myStr - oppStr; const c = UC();
  const leaders = c.squad.filter(id => S.players[id].pers === 6).length;
  let b = 0, msg;
  if (key === 'calm') { b = fav > 0 ? 0.015 : 0.005; msg = 'O time entrou concentrado.'; }
  if (key === 'motivate') { b = fav < 0 ? 0.035 : 0.01; msg = fav < 0 ? 'Os jogadores vibraram! Entraram ligados.' : 'Animados, mas nada demais.'; }
  if (key === 'pressure') { b = (halftimeDiff != null && halftimeDiff < 0) ? 0.03 : -0.005; msg = b > 0 ? 'A cobrança acordou o time!' : 'Alguns jogadores sentiram a pressão.'; }
  if (key === 'confident') { b = fav > 0.5 ? 0.03 : -0.02; msg = b > 0 ? 'Confiantes, foram pra cima.' : 'Excesso de confiança... o time parece relaxado.'; }
  b += leaders * 0.004 + fac('hotel') * 0.004 + staffQ('aux') * 0.001;
  return { b, msg };
}

// ---------- diretoria / demissão / propostas de emprego ----------
// Um técnico com títulos nunca volta à estaca zero
function repFloor() { const t = S.champions.filter(x => x.user).length; return Math.min(45, Math.round(t * 2.5)); }
function fireUser(resigned) {
  if (S.user.fired) return;
  S.user.fired = true; S.user.rep = Math.max(repFloor(), clamp(S.user.rep - 8, 0, 100));
  { const c = UC(); while (c.squad.filter(id => !S.players[id].youth).length < 18) regenFor(c); }
  if (resigned) mail('Você pediu demissão', `Você deixou o ${UC().name}. Escolha uma das propostas de emprego que chegarem.`, 'info');
  else mail('Você foi demitido', `A diretoria do ${UC().name} decidiu encerrar o seu trabalho. Escolha uma das propostas de emprego que chegarem.`, 'info');
  jobOffers(true);
}
function jobOffers(forced, search) {
  const taken = new Set(S.inbox.filter(m => m.kind === 'job' && !m.done).map(m => m.data.club));
  const all = Object.values(S.clubs).filter(c => c.id !== S.user.clubId && !taken.has(c.id) && c.rep <= S.user.rep + 12 && c.rep >= S.user.rep - 30 && (c.cont === 'SUL' || (c.cont === 'NCA' && S.user.rep >= 35) || (c.cont === 'EUR' && S.user.rep >= 48)));
  // prioriza clubes de outros continentes quando a reputação permite
  const far = all.filter(c => c.cont !== UC().cont);
  let offers = shuffle(all).slice(0, forced ? 4 : search ? ri(0, 3) : 2);
  if (far.length && (search || forced) && !offers.some(c => c.cont !== UC().cont) && chance(0.7)) offers[0] = pick(far);
  offers = offers.filter(Boolean);
  if (search && !forced && !offers.length) return;
  if (!offers.length) offers.push(...shuffle(Object.values(S.clubs).filter(c => c.rep < 40)).slice(0, 3));
  for (const c of offers) mail(`Proposta de emprego: ${c.name}`, `O ${c.name} (${S.countries[c.country].name}, ${S.comps[c.leagueId].name}) quer você como técnico.`, 'job', { club: c.id });
}
function takeJob(clubId) {
  const old = UC(); const c = S.clubs[clubId];
  // transfere a estrutura de gestão para o novo clube
  old.ai = true; delete old.lineup;
  while (old.squad.filter(id => !S.players[id].youth).length < 18) regenFor(old); // o clube deixado não fica sem time
  c.ai = false; S.user.clubId = clubId; S.user.fired = false;
  const L0 = c.rep < 30 ? 1 : c.rep < 50 ? 2 : c.rep < 70 ? 3 : 4;
  if (!c.fac) { c.fac = {}; for (const k of FAC_KEYS) c.fac[k] = clamp(L0 - ri(0, 2), 0, 5); c.fac.campo = Math.max(1, c.fac.campo); c.stadLvl = 1; c.boxes = 0; c.builds = []; c.price = Math.round((10 + c.rep * 0.4) * (0.6 + 0.4 * wealthOf(c))); c.press = 1; c.mood = 60; }
  for (const id of c.squad) { const p = S.players[id]; p.clause = p.clause || Math.round(valueOf(p) * 3); }
  // parcelas, empréstimo e histórico bancário ficam com o clube antigo
  S.payables = []; S.loan = null; S.credit = 60; S.bankBan = null;
  S.board = null; S.inbox.forEach(m => { if (m.kind === 'job') m.done = true; });
  S.curFix = null;
  seasonStartUser();
  news(`${S.user.name} é o novo técnico do ${c.name}.`, true);
}

// ---------- Aportes raros: dinheiro grande que cai do céu (no máximo um por temporada) ----------
const APORTES = [
  { t: 'Torcedor bilionário', b: n => `Um torcedor ilustre, dono de uma rede de supermercados, decidiu retribuir as alegrias da infância e doou ${n} ao clube. "Usem para montar um time à altura da nossa história."` },
  { t: 'Herança de sócio benemérito', b: n => `Seu Antenor, sócio do clube há 71 anos, deixou em testamento ${n} para o clube do coração. A torcida fez um minuto de aplausos em homenagem a ele.` },
  { t: 'Naming rights do estádio', b: n => `Uma empresa de tecnologia comprou o direito de dar nome ao estádio por 10 anos e pagou tudo adiantado: ${n} entram no caixa agora.` },
  { t: 'Acordo de TV retroativo', b: n => `A justiça deu ganho de causa ao clube numa disputa antiga sobre direitos de transmissão. A emissora vai pagar ${n} de uma vez.` },
  { t: 'Jogadora da base vira estrela', b: n => `Uma ex-atleta formada na base do clube, hoje estrela do esporte, fechou uma parceria e repassou ${n} para as categorias de base e o futebol profissional.` },
  { t: 'Bilhete premiado do clube', b: n => `A rifa beneficente do clube sorteou um prêmio acumulado da loteria esportiva, e a parte do clube rendeu ${n}.` }
];
function aporteValue(mult) {
  const c = UC(); const base = Math.max(4e6 * wealthOf(c), wageBill() * rf(6, 12) + c.rep * c.rep * 1500 * wealthOf(c));
  return Math.round(base * mult / 1e5) * 1e5;
}
function aporteTick() {
  const c = UC(); if (S.user.fired) return;
  // ofertas de investidor vencem depois de 4 semanas
  for (const m of S.inbox) if (!m.done && m.kind === 'aporte' && m.data.until < S.season * 100 + S.week) { m.done = true; news(`O grupo ${m.data.grupo} desistiu de investir no ${c.name}.`); }
  if (S.aporteS === S.season || S.week < 3 || S.week > 44) return;
  const r = rnd();
  if (r < 0.0008) { // raríssimo: mecenas compra o clube
    S.aporteS = S.season; const v = aporteValue(3.5); addMoney(v, 'Aportes'); c.fans = Math.round(c.fans * 1.1); boardConf(10);
    mail('💰💰 Um mecenas assumiu o clube!', `Um empresário apaixonado comprou o controle do ${c.name} e colocou ${money(v)} no caixa logo no primeiro dia. "Quero ver esse clube no topo do mundo." Agora não tem desculpa: monte o time dos sonhos!`, 'info');
    news(`💰 Mecenas injeta ${money(v)} no ${c.name}!`, true); return;
  }
  if (r < 0.0048) { // aporte direto
    S.aporteS = S.season; const a = pick(APORTES); const v = aporteValue(rf(0.8, 1.6)); addMoney(v, 'Aportes'); boardConf(4);
    mail(`💰 ${a.t}!`, a.b(money(v)), 'info'); news(`💰 ${c.name} recebe ${money(v)}: ${a.t.toLowerCase()}.`, true); return;
  }
  if (r < 0.0068) { // proposta de investidor, com condição: a diretoria passa a cobrar mais
    S.aporteS = S.season; const v = aporteValue(rf(2, 3)); const grupo = pick(['Horizonte Capital', 'Atlas Sports Group', 'Fundo Âncora', 'Aurora Investimentos', 'Grupo Meridiano', 'Oceano Holding']);
    mail(`💼 Proposta de investimento: ${money(v)}`, `O fundo ${grupo} quer colocar ${money(v)} no ${c.name} agora mesmo. Em troca, os investidores entram no conselho e vão cobrar resultado: a meta da temporada fica mais difícil e a confiança da diretoria começa mais baixa. A proposta vale por 4 semanas.`, 'aporte', { v, grupo, until: S.season * 100 + S.week + 4 });
  }
}
function acceptAporte(m) {
  const c = UC(); const D = m.data; m.done = true;
  addMoney(D.v, 'Aportes'); boardConf(-12);
  const g = S.board.goal; if (g.pos > 1) { g.pos = Math.max(1, Math.round(g.pos * 0.6)); g.t = g.pos === 1 ? 'Ser campeão da liga (exigência dos investidores)' : `Terminar entre os ${g.pos} primeiros (exigência dos investidores)`; }
  news(`💼 ${D.grupo} investe ${money(D.v)} no ${c.name}.`, true);
}

// ---------- Patrocínio extra (opção para facilitar: só entra dinheiro, sem cobrança) ----------
const EXTRA_LV = [['Desligado', 0], ['Ajuda', 0.5], ['Ajuda grande', 1], ['Rios de dinheiro', 2.5]];
function extraMonthly(lv) { const c = UC(); const k = EXTRA_LV[lv] ? EXTRA_LV[lv][1] : 0; if (!k) return 0; return Math.round(Math.max(600000 * wealthOf(c), wageBill() * 0.6) * k / 1e4) * 1e4; }
function extraWeekly() { const lv = (S.opts && S.opts.extra) || 0; return lv ? Math.round(extraMonthly(lv) / 4.33) : 0; }
function setExtra(lv) {
  S.opts = S.opts || {}; const was = S.opts.extra || 0; S.opts.extra = lv;
  if (lv > was && S.opts.extraBonusS !== S.season) { const b = extraMonthly(lv) * 2; addMoney(b, 'Patrocínio extra'); S.opts.extraBonusS = S.season; return b; }
  return 0;
}
