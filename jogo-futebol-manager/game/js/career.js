// ===== Carreira: envelhecimento, desenvolvimento de jovens, promessas, agentes, banco, patrocínios =====
'use strict';

// ---------- envelhecimento: a partir dos 32 o nível cai ----------
const PHYS_DECLINE = ['vel', 'res', 'for'];
function agingDecline(p) {
  if (p.age < 32) return 0;
  const f = p.pers === 0 ? 0.8 : 1; // profissionais caem mais devagar
  const n = Math.round((rf(5, 9) + (p.age - 32) * 2.6) * f);
  for (let i = 0; i < n; i++) {
    const k = chance(0.6) ? pick(PHYS_DECLINE) : pick(ATTRS);
    if (k === 'ref' && p.pos !== 'GOL') continue;
    p.a[k] = clamp(p.a[k] - 1, 1, 20);
  }
  p.pot = Math.min(p.pot, ovr(p));
  return n;
}

// ---------- desenvolvimento: joia que estoura ou se perde ----------
const DEV_TXT = {
  boom: ['{n} explodiu! Os treinadores dizem que ele pode virar um craque de verdade.', '{n} subiu de patamar: está jogando como gente grande.'],
  up: ['{n} evoluiu bem nesta temporada.', '{n} ganhou confiança e está crescendo.'],
  down: ['{n} perdeu espaço e anda desmotivado.', '{n} estagnou. Precisa de minutos em campo.'],
  lost: ['{n} se perdeu no caminho: baladas, faltas nos treinos, cabeça fora do lugar.', '{n} não aguentou a pressão e caiu muito de rendimento.']
};
function devYear(p, mine, games) {
  if (p.age > 23) return;
  const share = clamp(p.apps / Math.max(1, games), 0, 1);
  let sc;
  if (mine) {
    const baseF = p.youth ? (fac('base') * 0.06 + fac('aloj') * 0.035) : 0;
    sc = (p.youth ? 0.18 + baseF : share * 1.2 - 0.25) + (p.mor - 55) / 120 + (p.happy - 55) / 160 + staffQ('tec') / 60 + fac('campo') * 0.03
      + (p.pers === 0 ? 0.25 : p.pers === 5 ? -0.3 : p.pers === 4 ? -0.1 : 0) + rf(-0.35, 0.35);
    if (p.loan && p.loan.from === S.user.clubId) sc = share * 1.1 - 0.15 + rf(-0.2, 0.3) + (p.pers === 0 ? 0.2 : 0);
  } else sc = share * 0.9 - 0.25 + rf(-0.4, 0.4);
  let d = 0, kind = null;
  if (sc > 0.8 && chance(0.25)) { d = ri(5, 11); kind = 'boom'; }
  else if (sc > 0.25) { d = ri(1, 4); kind = 'up'; }
  else if (sc < -0.45 && chance(0.4)) { d = -ri(8, 16); kind = 'lost'; }
  else if (sc < -0.05) { d = -ri(1, 5); kind = 'down'; }
  let np = p.pot + d; if (d > 0 && np > 84) np = Math.max(p.pot, Math.round(84 + (np - 84) * 0.5)); // craques de verdade são raros
  p.pot = clamp(np, ovr(p), 97);
  p.dev = kind; p.devS = S.season;
  if (mine && (kind === 'boom' || kind === 'lost')) mail(kind === 'boom' ? `Joia: ${p.n}` : `Preocupação: ${p.n}`, pick(DEV_TXT[kind]).replace('{n}', p.n) + (kind === 'lost' ? '\nDê minutos, converse com ele e mantenha a moral alta para recuperá-lo.' : ''), 'info');
  if (kind === 'lost') { p.mor = clamp(p.mor - 15, 0, 100); }
}
function devLabel(p) {
  if (p.age > 23 && !p.dev) return p.age >= 32 ? ['em declínio', 'r'] : null;
  if (p.age >= 32) return ['em declínio', 'r'];
  return { boom: ['em ascensão meteórica', 'g'], up: ['evoluindo', 'g'], down: ['estagnado', 'y'], lost: ['se perdendo', 'r'] }[p.dev] || (p.age <= 21 ? ['em formação', ''] : null);
}

// ---------- caça a promessas ----------
const SCOUT_REGIONS = [
  ['BR', 'Brasil (várzea e interior)', ['BRA'], 60000], ['AR', 'Argentina e Uruguai', ['ARG', 'URU'], 90000],
  ['SA', 'Resto da América do Sul', ['PAR', 'CHI', 'COL', 'PER', 'EQU', 'BOL', 'VEN'], 80000],
  ['NA', 'México, EUA e Caribe', ['MEX', 'EUA', 'CAN', 'CRC', 'HON', 'GUA', 'PAN', 'SLV', 'JAM'], 120000],
  ['EU', 'Europa Ocidental', ['ING', 'ESP', 'ITA', 'ALE', 'FRA', 'POR', 'HOL', 'BEL'], 220000],
  ['EL', 'Europa do Leste e Nórdicos', ['POL', 'TCH', 'CRO', 'SER', 'ROM', 'UCR', 'RUS', 'HUN', 'DIN', 'SUE', 'NOR', 'TUR', 'GRE'], 150000]
];
function scoutCost(r) { return Math.round(r[3] * (0.5 + 0.5 * wealthOf(UC())) / 1e4) * 1e4; }
function startScoutTrip(rid) {
  const r = SCOUT_REGIONS.find(x => x[0] === rid); if (!r) return false;
  S.trips = S.trips || [];
  if (S.trips.length >= 1 + Math.floor(fac('olheiros') / 2)) return 'Todos os olheiros estão viajando.';
  const cost = scoutCost(r); if (UC().money < cost) return 'Sem dinheiro para a viagem.';
  addMoney(-cost, 'Olheiros');
  S.trips.push({ r: rid, left: ri(2, 3) });
  return true;
}
function genProspect(rid, bonus = 0) {
  const r = SCOUT_REGIONS.find(x => x[0] === rid);
  const coId = pick(r[2]); const co = COUNTRIES.find(x => x.id === coId);
  const pos = pick(['GOL', 'ZAG', 'ZAG', 'LAT', 'VOL', 'MEI', 'MEI', 'PON', 'PON', 'ATA', 'ATA']);
  const age = ri(15, 18);
  const p = genPlayer(pos, clamp(30 + (age - 15) * 5 + ri(-4, 6), 25, 60), age, co.nat, 0);
  const q = fac('olheiros') + staffQ('scout') / 4 + bonus;
  const roll = rnd();
  p.pot = clamp(Math.round(50 + rnd() * 22 + q * 1.0 + (roll < 0.04 + q * 0.004 ? ri(8, 16) : 0)), ovr(p) + 6, 94);
  if (p.pot > 84) p.pot = Math.round(84 + (p.pot - 84) * 0.6);
  p.prospect = { from: co.name, fee: Math.round((60000 + p.pot ** 2 * 110 + (p.pot >= 82 ? 3e6 : 0)) * (0.5 + co.wealth * 0.6) / 1e4) * 1e4 };
  p.wage = 1500; p.until = S.season + 3;
  return p;
}
function tripsTick() {
  if (!S.trips || !S.trips.length) return;
  for (const t of S.trips) t.left--;
  const done = S.trips.filter(t => t.left <= 0); S.trips = S.trips.filter(t => t.left > 0);
  for (const t of done) {
    const n = 2 + Math.floor(fac('olheiros') / 2) + (staffQ('scout') >= 14 ? 1 : 0);
    const list = []; for (let i = 0; i < n; i++) list.push(genProspect(t.r));
    addProspects(list);
    mail('Relatório de promessas', `Seus olheiros voltaram de ${SCOUT_REGIONS.find(x => x[0] === t.r)[1]} com ${n} garoto(s) para avaliar. Veja na aba Base.`, 'info');
  }
}
function addProspects(list) {
  S.prospects = (S.prospects || []).concat(list.map(p => ({ p, exp: S.season * 100 + Math.min(46, S.week + 10) })));
  if (S.prospects.length > 18) S.prospects = S.prospects.slice(-18);
}
function prospectStars(p) { // estimativa com erro conforme a qualidade dos olheiros
  const err = Math.max(0, 14 - fac('olheiros') * 2 - staffQ('scout') / 3);
  const off = ((hashN(p.id * 31) % 100) / 100 - 0.5) * err;
  const est = clamp(p.pot + off, 40, 99); const k = Math.round(est / 20 * 2) / 2;
  return { txt: '★'.repeat(Math.floor(k)) + (k % 1 ? '½' : ''), err: Math.round(err) };
}
function signProspect(pid) {
  const i = (S.prospects || []).findIndex(x => x.p.id === pid); if (i < 0) return 'Promessa não encontrada.';
  const p = S.prospects[i].p; const c = UC();
  if (c.money < p.prospect.fee) return 'Dinheiro insuficiente.';
  if (c.squad.length >= 40) return 'Elenco lotado (40). Libere espaço antes de trazer mais garotos.';
  addMoney(-p.prospect.fee, 'Promessas');
  p.clubId = c.id; p.youth = true; p.clause = Math.round(1e6 * (1 + fac('base')) + p.pot * 40000); delete p.prospect;
  S.players[p.id] = p; c.squad.push(p.id); S.known[p.id] = 1;
  S.prospects.splice(i, 1);
  news(`${c.name} contrata a promessa ${p.n} (${p.age} anos).`);
  return true;
}
function prospectsExpire() { if (S.prospects) S.prospects = S.prospects.filter(x => x.exp >= S.season * 100 + S.week); }

// ---------- agentes ----------
const AGENT_FIRST = ['Jorge', 'Mino', 'Pini', 'Kia', 'Rafaela', 'Federico', 'Jonathan', 'Wagner', 'Giuliano', 'Pere', 'Hélio', 'Sandra', 'Ivo', 'Marta', 'Yusuf', 'Olga'];
const AGENT_LAST = ['Mendonça', 'Raiola Neto', 'Zahavio', 'Joorabchiano', 'Pimenta', 'Barnett-Silva', 'Ribeiro', 'Becker', 'Lombardo', 'Fontaine', 'Kowal', 'Aydın', 'Varela', 'Duarte', 'Novák', 'Herrera'];
function initAgents() {
  if (S.agents) return;
  S.agents = [];
  for (let i = 0; i < 10; i++) {
    const inf = i < 2 ? 5 : i < 4 ? 4 : i < 7 ? 3 : 2;
    S.agents.push({ id: i, n: AGENT_FIRST[(i * 7 + 3) % AGENT_FIRST.length] + ' ' + AGENT_LAST[(i * 5 + 1) % AGENT_LAST.length], inf, rel: ri(15, 35), cont: pick(['SUL', 'SUL', 'EUR', 'EUR', 'NCA']), last: -9, promo: 0, look: hashN(i * 977 + 13) });
  }
}
function agentOf(p) { initAgents(); return S.agents[hashN(p.id * 13 + 5) % S.agents.length]; }
function agentDiscount(p) { if (!S.agents) return 1; const a = agentOf(p); return 1 - Math.max(0, a.rel - 50) / 500; }
const AGENT_TALK = [
  { q: '"Tenho um cliente que se encaixa no seu esquema. Você trabalha com jovens ou só quer pronto?"', a: [['Jovens! Quero formar craques.', 'young'], ['Quero resultado imediato.', 'ready'], ['Depende do preço…', 'price']] },
  { q: '"Andam falando bem do seu trabalho. Qual é o seu plano para os próximos anos?"', a: [['Ganhar tudo e ir para a Europa.', 'ambit'], ['Construir algo sólido aqui.', 'loyal'], ['Não falo de planos.', 'cold']] },
  { q: '"Um clube grande me perguntou sobre técnicos. Posso citar seu nome?"', a: [['Pode, e obrigado pela confiança!', 'thanks'], ['Só se for proposta séria.', 'serious'], ['Não, estou focado aqui.', 'focus']] },
  { q: '"Meus clientes reclamam de salários baixos no seu clube. Como resolvemos?"', a: [['Pago o justo por quem rende.', 'fair'], ['Vou rever os contratos.', 'promise'], ['Quem não estiver feliz pode sair.', 'hard']] }
];
function agentTalkOpen(aid) {
  const a = S.agents[aid];
  if (a.last === S.season * 100 + S.week) return { err: `${a.n} já falou com você esta semana.` };
  const t = AGENT_TALK[(S.week + aid) % AGENT_TALK.length];
  return { a, t };
}
function agentTalkPick(aid, key) {
  const a = S.agents[aid]; a.last = S.season * 100 + S.week;
  const good = { young: 6, ready: 3, price: 1, ambit: 5, loyal: 4, cold: -6, thanks: 8, serious: 5, focus: 1, fair: 4, promise: 7, hard: -8 }[key] || 0;
  const d = good + ri(-2, 3);
  a.rel = clamp(a.rel + d, 0, 100);
  let msg = d >= 5 ? `${a.n} gostou da conversa.` : d >= 0 ? `${a.n} ficou neutro.` : `${a.n} não gostou nada.`;
  if (key === 'thanks' && a.rel >= 45) { const g = a.inf * 0.6; S.user.rep = clamp(S.user.rep + g, 0, 100); msg += ` Ele vai espalhar seu nome por aí (+${g.toFixed(1)} de reputação).`; }
  if (key === 'young' && a.rel >= 40 && chance(0.5)) { addProspects([genProspect(a.cont === 'EUR' ? 'EU' : a.cont === 'NCA' ? 'NA' : pick(['BR', 'AR', 'SA']), 2)]); msg += ' Ele indicou um garoto: veja em Base > Promessas.'; }
  return msg;
}
function agentLunch(aid) {
  const a = S.agents[aid]; const cost = Math.round(a.inf * 25000 * (0.5 + 0.5 * wealthOf(UC())) / 1000) * 1000;
  if (a.last === S.season * 100 + S.week) return `${a.n} já esteve com você esta semana.`;
  if (UC().money < cost) return 'Sem dinheiro para o jantar.';
  addMoney(-cost, 'Relações públicas'); a.last = S.season * 100 + S.week;
  a.rel = clamp(a.rel + ri(6, 12), 0, 100);
  return `Jantar com ${a.n} (${money(cost)}). Relação melhorou.`;
}
function agentPromote(aid) {
  const a = S.agents[aid];
  if (a.rel < 60) return `${a.n} ainda não confia em você o bastante (precisa de relação 60).`;
  if (a.promo === S.season) return `${a.n} já divulgou seu trabalho nesta temporada.`;
  a.promo = S.season; const g = a.inf * 1.2; S.user.rep = clamp(S.user.rep + g, 0, 100); a.rel = clamp(a.rel - 10, 0, 100);
  if (chance(0.3 + a.inf * 0.08)) jobOffers(false, true);
  return `${a.n} fez lobby por você nos bastidores: +${g.toFixed(1)} de reputação.` ;
}
function agentsTick() { if (!S.agents) return; for (const a of S.agents) a.rel = clamp(a.rel - 0.15, 0, 100); }

// ---------- banco ----------
function creditLimit() {
  const c = UC(); const inc = weeklyIncomeEst();
  return Math.max(0, Math.round(inc * 52 * 0.35 * (S.credit / 70) / 1e5) * 1e5);
}
function weeklyIncomeEst() { const s = S.fin.season; const v = Object.entries(s).filter(([k]) => k[0] === '+' && k !== '+Empréstimo bancário').reduce((a, [, x]) => a + x, 0); const w = Math.max(4, S.week); const c = UC(); return Math.max(v / w, c.fans * 0.04 * (0.5 + c.rep / 100) * 3 + c.rep * c.rep * 40); }
// Teto de folha aprovado pela diretoria: ~85% da receita recorrente (TV, bilheteria, patrocínio, loja, sócios)
function recurringWeekly() {
  const s = S.fin.season; const rec = Object.entries(s).filter(([k]) => k[0] === '+' && !/Vendas|Empréstimo|Premia|Rescis/.test(k)).reduce((a, [, x]) => a + x, 0);
  const c = UC(); const est = c.fans * 0.04 * (0.5 + c.rep / 100) * 3 + c.rep * c.rep * 40;
  return S.week >= 6 ? Math.max(rec / S.week, est * 0.5) : est;
}
function wageCap() { return Math.max(300000, Math.round(Math.max(recurringWeekly() * 52 / 12 * 0.85 + Math.max(0, UC().money) / 36, ((S.board && S.board.wb0) || 0) * 1.05) / 1e4) * 1e4); } // receita recorrente + reservas diluídas em 3 anos; nunca abaixo da folha do início da temporada + 5%
function wageRoom(extra) { const cap = wageCap(), bill = wageBill(); return { ok: extra <= 0 || bill + extra <= cap, cap, bill }; }
function loanRate() { return clamp(2.6 - S.credit * 0.022, 0.6, 2.6); } // % ao mês
function loanQuote(v, weeks) { const r = loanRate() / 100; const total = v * (1 + r * weeks / 4.33); return { v, weeks, wk: Math.round(total / weeks / 1000) * 1000, total: Math.round(total), rate: loanRate() }; }
function loanAllowed() {
  if (S.loan) return 'Já existe um empréstimo ativo. Quite-o antes de pedir outro.';
  if (S.credit < 30) return 'Seu crédito está ruim por atrasos. O banco não empresta até você se recuperar.';
  if (S.bankBan && S.bankBan > S.season * 100 + S.week) return 'O banco bloqueou novos empréstimos por calote recente.';
  return null;
}
function takeLoan(v, weeks) {
  const e = loanAllowed(); if (e) return e;
  if (v > creditLimit()) return 'Valor acima do seu limite de crédito.';
  const q = loanQuote(v, weeks);
  if (q.wk > weeklyIncomeEst() * 0.35) return 'A parcela passaria de 35% da sua receita semanal: o banco recusou.';
  S.loan = { v, wk: q.wk, left: weeks, total: weeks, missed: 0, rate: q.rate };
  addMoney(v, 'Empréstimo bancário');
  return true;
}
function payoffLoan() {
  if (!S.loan) return 'Sem empréstimo.';
  const rest = Math.round(S.loan.wk * S.loan.left * 0.92);
  if (UC().money < rest) return `Faltam ${money(rest - UC().money)} para quitar.`;
  addMoney(-rest, 'Empréstimo bancário'); S.loan = null; S.credit = clamp(S.credit + 12, 0, 100);
  mail('Empréstimo quitado', 'Você quitou o empréstimo antes do prazo, com 8% de desconto. Seu crédito no banco melhorou.', 'info');
  return true;
}
function loanTick() {
  if (!S.loan) { S.credit = clamp((S.credit || 60) + 0.1, 0, 100); return; }
  const c = UC(); const L = S.loan;
  if (c.money >= L.wk) {
    addMoney(-L.wk, 'Empréstimo bancário'); L.left--; S.credit = clamp(S.credit + 0.4, 0, 100);
    if (L.left <= 0) { S.loan = null; S.credit = clamp(S.credit + 8, 0, 100); mail('Empréstimo quitado', 'Todas as parcelas foram pagas em dia. O banco melhorou seu crédito e os juros ficam menores.', 'info'); }
  } else {
    L.missed++; const fee = Math.round(L.wk * 0.1); L.left++; addMoney(-fee, 'Multas e juros');
    S.credit = clamp(S.credit - 14, 0, 100); boardConf(-4);
    mail('Parcela atrasada!', `Não havia ${money(L.wk)} em caixa para a parcela do banco. Multa de ${money(fee)}, crédito rebaixado e a diretoria ficou irritada. Atrasos seguidos levam à execução da dívida.`, 'info');
    if (L.missed >= 3) {
      const rest = L.wk * L.left; addMoney(-rest, 'Execução da dívida'); S.loan = null; S.credit = 10; S.bankBan = (S.season + 1) * 100 + S.week; boardConf(-20);
      mail('Banco executou a dívida', `Após 3 atrasos, o banco cobrou o saldo de ${money(rest)} de uma vez e bloqueou novos empréstimos por um ano.`, 'info');
    }
  }
}

// ---------- patrocínios por porte ----------
const SPONSOR_TIERS = [
  { n: 'Local', brands: ['Padaria Pão Quente', 'Auto Peças do Zé', 'Mercadinho Bom Preço', 'Ótica Visão', 'Academia Força', 'Pizzaria Forno'], m: 1 },
  { n: 'Regional', brands: ['Supermercados Serra', 'Cooperativa Agro', 'Rádio Onda FM', 'Construtora Prisma', 'Açaí Brasa', 'Pneus Rota'], m: 1 },
  { n: 'Nacional', brands: ['Bancoverde', 'TurboNet', 'Cervejaria Serra', 'Seguros Farol', 'Fibra Telecom', 'Aero Sul'], m: 1 },
  { n: 'Continental', brands: ['Andes Airlines', 'BetaMóveis', 'Grupo Cóndor', 'Petrolux', 'ViaPay', 'Café Aurora'], m: 1 },
  { n: 'Global', brands: ['Orbit Mobile', 'Nimbus Motors', 'Stellar Bank', 'Quanta Tech', 'Royal Air', 'Zenith Energy'], m: 1 }
];
function sponsorTier(c) { return c.rep < 35 ? 0 : c.rep < 55 ? 1 : c.rep < 72 ? 2 : c.rep < 86 ? 3 : 4; }
function makeSponsorOffers() {
  const c = UC(), lg = S.comps[c.leagueId];
  const t = sponsorTier(c);
  const base = (0.15 + (c.rep / 100) ** 2.4 * 2.6) * 1e6 * wealthOf(c) / 4.33 * (lg.tier === 1 ? 1 : 0.55) * (1 + S.user.rep / 400);
  const tiers = [Math.max(0, t - 1), t, Math.min(4, t + (chance(0.35) ? 1 : 0))];
  S.sponsorPorte = t; const used = new Set();
  return tiers.map((ti, i) => {
    const T = SPONSOR_TIERS[ti]; const strong = ti > t;
    let nm = pick(T.brands); while (used.has(nm)) nm = pick(T.brands); used.add(nm);
    const mult = [0.75, 1, strong ? 1.45 : 1.15][i];
    const goal = strong ? Math.max(1, Math.round((S.board?.goal.pos || 5) * 0.6)) : null;
    return { n: nm, tier: T.n, ti, wk: Math.round(base * mult / 1000) * 1000, bonus: Math.round(base * [6, 12, 20][i] / 1000) * 1000, years: strong ? 1 : ri(1, 3), goal };
  });
}

// ---------- carreira do zero ----------
function careerStartOffers(contId) {
  const pool = Object.values(S.clubs).filter(c => c.rep <= 32 && (!contId || c.cont === contId));
  return shuffle(pool).slice(0, 4).map(c => c.id);
}
function midSeasonOffers() {
  const u = S.user; if (u.fired) return;
  if ((S.week === 22 || S.week === 40) && u.rep > UC().rep + 6 && chance(0.55)) {
    const before = S.inbox.filter(m => m.kind === 'job' && !m.done).length;
    jobOffers(false, true);
    if (S.inbox.filter(m => m.kind === 'job' && !m.done).length > before) news(`Clubes maiores estão de olho em ${u.name}.`, true);
  }
}
function mgrStars(rep) { return rep < 20 ? 1 : rep < 40 ? 2 : rep < 60 ? 3 : rep < 80 ? 4 : 5; }
function mgrTitle(rep) { return ['Desconhecido', 'Promissor', 'Respeitado', 'Renomado', 'Lenda'][mgrStars(rep) - 1]; }
