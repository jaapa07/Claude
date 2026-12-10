// ===== Núcleo do jogo: temporada, calendário, competições, avanço de semana =====
'use strict';
const SEASON_WEEKS = 46;
const WINDOWS = [[1, 8], [23, 27]];
const inWindow = () => WINDOWS.some(([a, b]) => S.week >= a && S.week <= b);
const UC = () => S.clubs[S.user.clubId];
const isUserClub = id => S.user && id === S.user.clubId;
const countryOf = club => S.countries[club.country];
const wealthOf = club => countryOf(club).wealth;

function news(text, important) { S.news.unshift({ s: S.season, w: S.week, t: text, imp: !!important }); if (S.news.length > 160) S.news.length = 160; }
function mail(title, body, kind = 'info', data = {}) { const m = { id: S.nid++, s: S.season, w: S.week, title, body, kind, data, read: false, done: false }; S.inbox.unshift(m); if (S.inbox.length > 120) S.inbox.length = 120; return m; }

// ---------- competições ----------
function makeKO(id, name, clubs, weeks, opts = {}) {
  const c = { id, type: 'ko', name, clubs: clubs.slice(), weeks, stages: [], ...opts };
  return c;
}
function koStageNames(n) { const names = { 2: 'Final', 4: 'Semifinal', 8: 'Quartas', 16: 'Oitavas', 32: '16 avos', 64: '32 avos' }; return names[n] || 'Fase'; }
function drawStage(comp, i) {
  let teams;
  if (i === 0) teams = shuffle(comp.clubs.slice());
  else teams = comp.stages[i - 1].map(t => t.w);
  if (comp.type === 'groups' && i === 0 && comp.groups.length === 1) { const t = sortTable(comp.groups[0].table).map(r => r.id); teams = [t[0], t[3], t[1], t[2]]; }
  else if (comp.type === 'groups' && i === 0) {
    // cruza 1º de um grupo com 2º de outro
    const g = comp.groups.map(gr => sortTable(gr.table).map(r => r.id));
    teams = [];
    for (let k = 0; k < g.length; k += 2) { teams.push(g[k][0], g[k + 1][1], g[k + 1][0], g[k][1]); }
  }
  const ties = [];
  for (let k = 0; k < teams.length; k += 2) {
    let h = teams[k], a = teams[k + 1];
    if (comp.type !== 'groups' && S.clubs[a].rep > S.clubs[h].rep && chance(0.5)) [h, a] = [a, h];
    ties.push({ h, a, res: null, w: null });
  }
  comp.stages[i] = ties;
}
function makeGroups(id, name, clubs, gWeeks, koWeeks, opts = {}) {
  const pot = clubs.slice().sort((a, b) => S.clubs[b].rep - S.clubs[a].rep);
  const ng = clubs.length / 4, groups = [];
  for (let g = 0; g < ng; g++) groups.push({ clubs: [] });
  for (let p = 0; p < 4; p++) { const slice = shuffle(pot.slice(p * ng, (p + 1) * ng)); slice.forEach((cid, g) => groups[g].clubs.push(cid)); }
  for (const g of groups) { g.table = newTable(g.clubs); g.rounds = roundRobin(g.clubs); }
  return { id, type: 'groups', name, clubs: clubs.slice(), groups, gWeeks, weeks: koWeeks, stages: [], ...opts };
}

function topBy(ids) { return ids.slice().sort((a, b) => S.clubs[b].rep - S.clubs[a].rep); }
function standingsOf(lid) { const c = S.comps[lid]; return c.table && Object.values(c.table).some(r => r.p > 0) ? sortTable(c.table).map(r => r.id) : topBy(c.clubs); }

const CUP_NAMES = { ING: 'Copa Insular', ESP: 'Copa Ibérica', ITA: 'Coppa Peninsulare', ALE: 'Taça Germânica', FRA: 'Coupe Hexagonale', POR: 'Taça Lusitana', HOL: 'Taça dos Diques', MEX: 'Copa Azteca', EUA: 'Copa da Liberdade', TUR: 'Taça Anatólia', BEL: 'Taça Belga', RUS: 'Taça do Volga', COL: 'Copa Cafetera', POL: 'Taça Báltica' };
function powerCut(n, max) { let k = 1; while (k * 2 <= Math.min(n, max)) k *= 2; return k; }
function setupSeason(prev) {
  // ligas
  for (const co of Object.values(S.countries)) for (const lid of co.leagues) {
    const c = S.comps[lid];
    c.rounds = roundRobin(shuffle(c.clubs.slice()));
    c.weekOf = c.rounds.map((_, r) => 5 + Math.floor(r * 38 / c.rounds.length));
    c.table = newTable(c.clubs); c.results = {};
  }
  // limpa copas da temporada anterior
  for (const id of Object.keys(S.comps)) if (S.comps[id].type !== 'league') delete S.comps[id];
  // copas nacionais
  const br = S.countries.BRA.leagues.map(l => S.comps[l].clubs);
  const cupBR = br[0].concat(br[1], br[2], topBy(br[3]).slice(0, 4));
  S.comps.CBR = makeKO('CBR', 'Copa Nacional', cupBR, [8, 12, 16, 20, 26, 32], { country: 'BRA', prize: [0.4e6, 0.9e6, 1.8e6, 3.5e6, 7e6, 15e6, 35e6] });
  const ar = S.countries.ARG.leagues.map(l => S.comps[l].clubs);
  S.comps.CARG = makeKO('CARG', 'Copa Austral', ar[0].concat(topBy(ar[1]).slice(0, 12)), [9, 14, 18, 27, 33], { country: 'ARG', prize: [0.3e6, 0.6e6, 1.2e6, 2.5e6, 5e6, 10e6] });
  for (const [cid, name] of Object.entries(CUP_NAMES)) {
    const co = S.countries[cid]; if (!co) continue;
    const tiers = co.leagues.map(l => S.comps[l].clubs);
    const all = tiers[0].concat(topBy([].concat(...tiers.slice(1))));
    const n = all.length >= 32 ? 32 : 16;
    const weeks = n === 32 ? [9, 14, 18, 27, 33] : [14, 18, 27, 33];
    const w = co.wealth;
    S.comps['C' + cid] = makeKO('C' + cid, name, all.slice(0, n), weeks, { country: cid, prize: (n === 32 ? [0.3, 0.6, 1.2, 2.5, 5, 10] : [0.6, 1.2, 2.5, 5, 10]).map(x => Math.round(x * 1e6 * w)) });
  }
  setupEstaduais();
  // continentais
  const q = prev || qualifyFromRep();
  S.comps.CSUL = makeGroups('CSUL', 'Copa Continental Sul', q.cont, [6, 7, 10, 11, 13, 15], [22, 25, 29, 36], { cont: 'SUL', prizeWin: 1.2e6, prize: [0, 3e6, 6e6, 10e6, 25e6, 60e6] });
  S.comps.TSUL = makeKO('TSUL', 'Taça Sul-Americana de Clubes', q.sula, [17, 19, 23, 28, 34], { cont: 'SUL', prize: [0.5e6, 1e6, 2e6, 4e6, 8e6, 20e6] });
  S.comps.CGIG = makeGroups('CGIG', 'Copa dos Gigantes', q.gig, [6, 7, 10, 11, 13, 15], [22, 25, 29, 36], { cont: 'EUR', prizeWin: 3e6, prize: [0, 10e6, 18e6, 30e6, 60e6, 120e6] });
  S.comps.TEUR = makeKO('TEUR', 'Taça Continental Europeia', q.teur, [17, 19, 23, 28, 34], { cont: 'EUR', prize: [1e6, 2e6, 4e6, 8e6, 15e6, 35e6] });
  S.comps.CNOR = makeKO('CNOR', 'Copa Norte e Caribe', q.cnor, [17, 23, 28, 34], { cont: 'NCA', prize: [0.8e6, 1.6e6, 3e6, 6e6, 15e6] });
  S.comps.MUN = makeKO('MUN', 'Mundial Interclubes', [], [43, 44], { prize: [10e6, 25e6, 50e6], neutral: true });
  S.curFix = null;
}
// Estaduais do Brasil: primeira fase em pontos corridos (turno único) + semifinal (1º×4º, 2º×3º) + final.
// Datas livres antes do Brasileiro e das copas: semanas 1–4 (meio e fim de semana) e o meio de semana 5.
const EST_DATES = [[1, 0], [1, 1], [2, 0], [2, 1], [3, 0], [3, 1], [4, 0], [4, 1], [5, 0]];
function setupEstaduais() {
  const byUf = {};
  for (const lid of S.countries.BRA.leagues) for (const id of S.comps[lid].clubs) { const u = ufOf(S.clubs[id].city); (byUf[u] = byUf[u] || []).push(id); }
  const groups = {};
  for (const [u, ids] of Object.entries(byUf)) { const key = ids.length >= 4 ? u : (UF_REG[u] || 'NCO'); (groups[key] = groups[key] || []).push(...ids); }
  for (const [k, ids] of Object.entries(groups)) if (ids.length < 4 && k !== 'NCO') { delete groups[k]; (groups.NCO = groups.NCO || []).push(...ids); }
  for (const [k, ids0] of Object.entries(groups)) {
    if (ids0.length < 4) continue;
    let ids = topBy(ids0).slice(0, 8);
    const u = S.user && S.user.clubId; if (u && ids0.includes(u) && !ids.includes(u)) ids[ids.length - 1] = u; // o clube do técnico sempre joga o seu estadual
    const g = { clubs: ids.slice(), table: newTable(ids), rounds: null }; { const rr = roundRobin(shuffle(ids.slice())); g.rounds = rr.slice(0, rr.length / 2); } // turno único
    const R = g.rounds.length; const gs = EST_DATES.slice(0, R), ks = EST_DATES.slice(R, R + 2);
    const w = EST_W[k] || 0.4;
    S.comps['EST_' + k] = { id: 'EST_' + k, type: 'groups', name: ESTADUAIS[k] || 'Estadual', clubs: ids.slice(), groups: [g], gWeeks: gs.map(x => x[0]), weeks: ks.map(x => x[0]), sched: { g: gs, k: ks }, stages: [], country: 'BRA', state: true, uf: k,
      prizeWin: Math.round(250000 * w / 1e4) * 1e4, prize: [1.5e6, 2e6, 6e6].map(x => Math.round(x * w / 1e4) * 1e4) };
  }
}
function estPrizeTotal(c) { return c.prize ? c.prize[1] + c.prize[2] + c.prize[0] : 0; }
function qualifyFromRep() {
  const L = cid => standingsOf(S.countries[cid].leagues[0]);
  const take = { BRA: [6, 6], ARG: [5, 6], URU: [3, 2], PAR: [3, 2], CHI: [3, 3], COL: [3, 3], PER: [3, 3], EQU: [3, 3], BOL: [2, 2], VEN: [1, 2] };
  const cont = [], sula = [];
  for (const [cid, [a, b]] of Object.entries(take)) { const s = L(cid); cont.push(...s.slice(0, a)); sula.push(...s.slice(a, a + b)); }
  const gtake = { ING: [5, 2], ESP: [5, 2], ITA: [4, 2], ALE: [4, 2], FRA: [3, 2], POR: [3, 2], HOL: [2, 2], BEL: [1, 2], TUR: [1, 2], ESC: [1, 1], GRE: [1, 1], AUT: [1, 1], SUI: [1, 1], RUS: [0, 2], UCR: [0, 1], DIN: [0, 1], SUE: [0, 1], NOR: [0, 1], POL: [0, 1], TCH: [0, 1], CRO: [0, 1], SER: [0, 1] };
  const gig = [], teur = [];
  for (const [cid, [a, b]] of Object.entries(gtake)) { const s = L(cid); gig.push(...s.slice(0, a)); teur.push(...s.slice(a, a + b)); }
  const ntake = { MEX: 6, EUA: 5, CAN: 1, CRC: 1, HON: 1, GUA: 1, PAN: 1 };
  const cnor = []; for (const [cid, n] of Object.entries(ntake)) cnor.push(...L(cid).slice(0, n));
  return { cont, sula, gig, teur, cnor };
}
const CUP_ORDER = c => c.state ? 0 : c.country ? 1 : c.id === 'MUN' ? 3 : 2;
function cupList() { return Object.values(S.comps).filter(c => c.type !== 'league').sort((a, b) => CUP_ORDER(a) - CUP_ORDER(b)); }

// ---------- calendário / partidas ----------
function fixturesAt(week, slot) {
  const out = [];
  for (const c of Object.values(S.comps)) {
    if (c.sched) {
      const md = c.sched.g.findIndex(([w, s]) => w === week && s === slot); if (md >= 0) c.groups.forEach((g, gi) => g.rounds[md].forEach(([h, a], i) => out.push({ cid: c.id, g: gi, md, i, h, a })));
      const st = c.sched.k.findIndex(([w, s]) => w === week && s === slot); if (st >= 0) { if (!c.stages[st]) drawStage(c, st); c.stages[st].forEach((t, i) => { if (!t.res) out.push({ cid: c.id, st, i, h: t.h, a: t.a, ko: true }); }); }
      continue;
    }
    if (c.type === 'league' && slot === 1) {
      c.weekOf.forEach((w, r) => { if (w === week) c.rounds[r].forEach(([h, a], i) => out.push({ cid: c.id, r, i, h, a })); });
    } else if ((c.slot || 0) === slot && (c.type === 'ko' || c.type === 'groups')) {
      if (c.type === 'groups') { const md = c.gWeeks.indexOf(week); if (md >= 0) c.groups.forEach((g, gi) => g.rounds[md].forEach(([h, a], i) => out.push({ cid: c.id, g: gi, md, i, h, a }))); }
      const st = c.weeks.indexOf(week);
      if (st >= 0) {
        if (c.id === 'MUN' && st === 0) { if (c.clubs.length < 2) continue; if (c.clubs.length < 4 && c.weeks.length === 2) { c.clubs.length = 2; c.weeks = [44]; continue; } }
        if (!c.stages[st]) drawStage(c, st);
        c.stages[st].forEach((t, i) => { if (!t.res) out.push({ cid: c.id, st, i, h: t.h, a: t.a, ko: true, neutral: !!c.neutral || (st === c.weeks.length - 1 && c.type === 'groups') }); });
      }
    }
  }
  return out;
}
function curFixtures() { if (!S.curFix) S.curFix = fixturesAt(S.week, S.slot).map(f => ({ ...f, played: false })); return S.curFix; }
function userFixture() { return curFixtures().find(f => !f.played && (isUserClub(f.h) || isUserClub(f.a))); }
function nextUserMatches(n = 5) {
  const res = []; let w = S.week, sl = S.slot;
  while (res.length < n && w <= SEASON_WEEKS) {
    const fx = (w === S.week && sl === S.slot && S.curFix) ? S.curFix.filter(f => !f.played) : fixturesPreview(w, sl);
    for (const f of fx) if (isUserClub(f.h) || isUserClub(f.a)) res.push({ ...f, w, sl });
    sl++; if (sl > 1) { sl = 0; w++; }
  }
  return res;
}
function fixturesPreview(week, slot) { // sem sortear fases futuras
  const out = [];
  for (const c of Object.values(S.comps)) {
    if (c.sched) {
      const md = c.sched.g.findIndex(([w, s]) => w === week && s === slot); if (md >= 0) c.groups.forEach(g => g.rounds[md].forEach(([h, a]) => out.push({ cid: c.id, h, a })));
      const st = c.sched.k.findIndex(([w, s]) => w === week && s === slot); if (st >= 0 && c.stages[st]) c.stages[st].forEach(t => { if (!t.res) out.push({ cid: c.id, h: t.h, a: t.a, ko: true }); });
      continue;
    }
    if (c.type === 'league' && slot === 1) c.weekOf.forEach((w, r) => { if (w === week) c.rounds[r].forEach(([h, a]) => out.push({ cid: c.id, h, a })); });
    else if (slot === 0 && c.type === 'groups') { const md = c.gWeeks.indexOf(week); if (md >= 0) c.groups.forEach(g => g.rounds[md].forEach(([h, a]) => out.push({ cid: c.id, h, a }))); }
    if ((c.slot || 0) === slot && (c.type === 'ko' || c.type === 'groups')) { const st = c.weeks.indexOf(week); if (st >= 0 && c.stages[st]) c.stages[st].forEach(t => { if (!t.res) out.push({ cid: c.id, h: t.h, a: t.a, ko: true }); }); }
  }
  return out;
}
function compName(cid) { return S.comps[cid]?.name || cid; }
function fixLabel(f) {
  const c = S.comps[f.cid];
  if (c.type === 'league') return `${c.name} · rodada ${f.r + 1}`;
  if (f.g != null) return c.groups.length === 1 ? `${c.name} · ${f.md + 1}ª rodada` : `${c.name} · grupo ${'ABCDEFGH'[f.g]} · ${f.md + 1}ª rodada`;
  const n = c.stages[f.st] ? c.stages[f.st].length * 2 : 0;
  return `${c.name} · ${koStageNames(n)}`;
}

function recordResult(f, hg, ag, pens) {
  f.played = true; f.hg = hg; f.ag = ag;
  const c = S.comps[f.cid];
  const upd = (tbl) => {
    const H = tbl[f.h], A = tbl[f.a]; if (!H || !A) return;
    H.p++; A.p++; H.gf += hg; H.ga += ag; A.gf += ag; A.ga += hg;
    if (hg > ag) { H.w++; A.l++; H.pts += 3; H.form.push('V'); A.form.push('D'); }
    else if (hg < ag) { A.w++; H.l++; A.pts += 3; H.form.push('D'); A.form.push('V'); }
    else { H.d++; A.d++; H.pts++; A.pts++; H.form.push('E'); A.form.push('E'); }
    if (H.form.length > 5) H.form.shift(); if (A.form.length > 5) A.form.shift();
  };
  if (c.type === 'league') { upd(c.table); c.results[f.r + ':' + f.i] = [hg, ag]; }
  else if (f.g != null) { upd(c.groups[f.g].table); c.groups[f.g].res = c.groups[f.g].res || {}; c.groups[f.g].res[f.md + ':' + f.i] = [hg, ag]; }
  else {
    const t = c.stages[f.st][f.i]; t.res = [hg, ag, pens || null];
    t.w = hg > ag ? f.h : ag > hg ? f.a : (pens ? (pens[0] > pens[1] ? f.h : f.a) : (chance(0.5) ? f.h : f.a));
    if (f.st === c.weeks.length - 1 && c.stages[f.st].length === 1) championOf(c, t.w);
  }
  // receita/efeitos do usuário
  for (const side of ['h', 'a']) {
    const cid = f[side];
    if (!isUserClub(cid)) continue;
    const my = side === 'h' ? hg : ag, op = side === 'h' ? ag : hg;
    const win = my > op || (my === op && pens && ((side === 'h') === (pens[0] > pens[1])));
    const R = S.user.rec = S.user.rec || { g: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, run: 0, bestRun: 0 };
    R.g++; R.gf += my; R.ga += op; if (my > op) R.w++; else if (my < op) R.l++; else R.d++;
    R.run = my >= op ? R.run + 1 : 0; R.bestRun = Math.max(R.bestRun, R.run);
    const opp = S.clubs[side === 'h' ? f.a : f.h], txt = `${S.clubs[f.h].short} ${hg}×${ag} ${S.clubs[f.a].short}`;
    if (my - op > 0 && (!R.bigWin || my - op > R.bigWin.d)) R.bigWin = { d: my - op, txt, s: S.season, comp: c.name };
    if (op - my > 0 && (!R.bigLoss || op - my > R.bigLoss.d)) R.bigLoss = { d: op - my, txt, s: S.season, comp: c.name };
    afterUserMatch(f, side, my, op, win);
  }
}
// Embalo do título: moral lá em cima e cada jogador ganha +1 no ponto mais fraco da sua posição
function titleBoost(c) {
  const club = UC(); const got = [];
  for (const id of club.squad) {
    const p = S.players[id]; if (!p || p.clubId !== club.id) continue;
    p.mor = clamp(p.mor + 15, 0, 100); p.happy = clamp(p.happy + 8, 0, 100);
    if (p.youth || ovr(p) >= p.pot + 2) continue;
    const k = keyAttrs(p).sort((a, b) => p.a[a] - p.a[b])[0]; if (k && p.a[k] < 20) { const o0 = ovr(p); p.a[k]++; if (ovr(p) > o0) got.push(p.n); }
  }
  mail('Embalo do título', `A conquista da ${c.name} levantou o vestiário: moral lá em cima, e cada jogador ganhou +1 no ponto mais fraco da sua posição.${got.length ? ` Subiram de força: ${got.slice(0, 8).join(', ')}${got.length > 8 ? '…' : ''}.` : ''}`, 'info');
}
function championOf(c, cid) {
  S.champions.unshift({ s: S.season, comp: c.name, id: c.id, club: cid, user: isUserClub(cid) }); if (S.champions.length > 2500) { const i = S.champions.map(x => !!x.user).lastIndexOf(false); if (i >= 0) S.champions.splice(i, 1); } // títulos do técnico nunca somem
  news(`🏆 ${S.clubs[cid].name} é campeão da ${c.name} ${S.season}!`, true);
  if (isUserClub(cid)) { S.user.titles = (S.user.titles || 0) + 1; S.user.rep = clamp(S.user.rep + (c.state ? 3 : 8), 0, 100); UC().rep = clamp(UC().rep + (c.state ? 1 : 3), 1, 99); UC().fans = Math.round(UC().fans * 1.12); mail('Campeões!', `Você conquistou a ${c.name}! A torcida está em festa e a diretoria agradece.`, 'info'); boardConf(15); }
  if (c.prize) { const p = c.prize[c.prize.length - 1]; if (isUserClub(cid)) addMoney(p, 'Premiações'); }
  if (isUserClub(cid)) titleBoost(c);
  if (['CSUL', 'CGIG', 'CNOR', 'TEUR'].includes(c.id)) { const m = S.comps.MUN; if (!m.clubs.includes(cid)) m.clubs.push(cid); }

}

// Simula todos os jogos restantes do slot e avança o calendário
function simulateRest() {
  for (const f of curFixtures()) {
    if (f.played) continue;
    if (isUserClub(f.h) || isUserClub(f.a)) continue;
    const h = S.clubs[f.h], a = S.clubs[f.a];
    const neutral = !!f.neutral;
    let { hg, ag } = quickMatch(h, a, neutral);
    let pens = null;
    if (f.ko && hg === ag) { if (chance(0.35)) { if (chance(0.5)) hg++; else ag++; } else { pens = chance(0.5) ? [5, 4] : [3, 4]; } }
    recordResult(f, hg, ag, pens);
  }
}
function advance() {
  // retorna { match: fixture } se o usuário tem jogo pendente, senão avança um slot
  if (S.user.fired) return { fired: true };
  const uf = userFixture();
  if (uf) return { match: uf };
  simulateRest();
  if (S.slot === 1) weeklyTick();
  S.slot++; if (S.slot > 1) { S.slot = 0; S.week++; }
  S.curFix = null;
  if (S.week > SEASON_WEEKS) endSeason();
  return { ok: true };
}
