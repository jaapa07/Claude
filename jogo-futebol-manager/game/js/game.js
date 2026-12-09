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
  if (comp.type === 'groups' && i === 0) {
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
function standingsOf(lid) { const c = S.comps[lid]; return c.table ? sortTable(c.table).map(r => r.id) : topBy(c.clubs); }

function setupSeason(prev) {
  // ligas
  for (const co of Object.values(S.countries)) for (const lid of co.leagues) {
    const c = S.comps[lid];
    c.rounds = roundRobin(shuffle(c.clubs.slice()));
    c.weekOf = c.rounds.map((_, r) => 5 + Math.floor(r * 38 / c.rounds.length));
    c.table = newTable(c.clubs); c.results = {};
  }
  // copas nacionais
  const br = S.countries.BRA.leagues.map(l => S.comps[l].clubs);
  const cupBR = br[0].concat(br[1], br[2], topBy(br[3]).slice(0, 4));
  S.comps.CBR = makeKO('CBR', 'Copa Nacional', cupBR, [8, 12, 16, 20, 26, 32], { country: 'BRA', prize: [0.4e6, 0.9e6, 1.8e6, 3.5e6, 7e6, 15e6, 35e6] });
  const ar = S.countries.ARG.leagues.map(l => S.comps[l].clubs);
  S.comps.CARG = makeKO('CARG', 'Copa Austral', ar[0].concat(topBy(ar[1]).slice(0, 12)), [9, 14, 18, 27, 33], { country: 'ARG', prize: [0.3e6, 0.6e6, 1.2e6, 2.5e6, 5e6, 10e6] });
  // continentais
  const q = prev || qualifyFromRep();
  S.comps.CSUL = makeGroups('CSUL', 'Copa Continental Sul', q.cont, [6, 7, 10, 11, 13, 15], [22, 25, 29, 36], { cont: 'SUL', prizeWin: 1.2e6, prize: [0, 3e6, 6e6, 10e6, 25e6, 60e6] });
  S.comps.TSUL = makeKO('TSUL', 'Taça Sul-Americana de Clubes', q.sula, [17, 19, 23, 28, 34], { cont: 'SUL', prize: [0.5e6, 1e6, 2e6, 4e6, 8e6, 20e6] });
  S.comps.CGIG = makeGroups('CGIG', 'Copa dos Gigantes', q.gig, [6, 7, 10, 11, 13, 15], [22, 25, 29, 36], { cont: 'EUR', prizeWin: 3e6, prize: [0, 10e6, 18e6, 30e6, 60e6, 120e6] });
  S.comps.MUN = makeKO('MUN', 'Mundial Interclubes', [], [44], { prize: [20e6, 60e6], neutral: true });
  for (const id of ['CBR', 'CARG', 'TSUL']) drawStage(S.comps[id], 0);
  S.curFix = null;
}
function qualifyFromRep() {
  const L = cid => standingsOf(S.countries[cid].leagues[0]);
  const take = { BRA: [6, 6], ARG: [5, 6], URU: [3, 2], PAR: [3, 2], CHI: [3, 3], COL: [3, 3], PER: [3, 3], EQU: [3, 3], BOL: [2, 2], VEN: [1, 2] };
  const cont = [], sula = [];
  for (const [cid, [a, b]] of Object.entries(take)) { const s = L(cid); cont.push(...s.slice(0, a)); sula.push(...s.slice(a, a + b)); }
  const gtake = { ING: 6, ESP: 6, ITA: 5, ALE: 5, FRA: 4, POR: 3, HOL: 3 };
  const gig = []; for (const [cid, n] of Object.entries(gtake)) gig.push(...L(cid).slice(0, n));
  return { cont, sula, gig };
}

// ---------- calendário / partidas ----------
function fixturesAt(week, slot) {
  const out = [];
  for (const c of Object.values(S.comps)) {
    if (c.type === 'league' && slot === 1) {
      c.weekOf.forEach((w, r) => { if (w === week) c.rounds[r].forEach(([h, a], i) => out.push({ cid: c.id, r, i, h, a })); });
    } else if (slot === 0 && (c.type === 'ko' || c.type === 'groups')) {
      if (c.type === 'groups') { const md = c.gWeeks.indexOf(week); if (md >= 0) c.groups.forEach((g, gi) => g.rounds[md].forEach(([h, a], i) => out.push({ cid: c.id, g: gi, md, i, h, a }))); }
      const st = c.weeks.indexOf(week);
      if (st >= 0) {
        if (c.id === 'MUN' && !c.clubs.length) continue;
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
    if (c.type === 'league' && slot === 1) c.weekOf.forEach((w, r) => { if (w === week) c.rounds[r].forEach(([h, a]) => out.push({ cid: c.id, h, a })); });
    else if (slot === 0 && c.type === 'groups') { const md = c.gWeeks.indexOf(week); if (md >= 0) c.groups.forEach(g => g.rounds[md].forEach(([h, a]) => out.push({ cid: c.id, h, a }))); }
    if (slot === 0 && (c.type === 'ko' || c.type === 'groups')) { const st = c.weeks.indexOf(week); if (st >= 0 && c.stages[st]) c.stages[st].forEach(t => { if (!t.res) out.push({ cid: c.id, h: t.h, a: t.a, ko: true }); }); }
  }
  return out;
}
function compName(cid) { return S.comps[cid]?.name || cid; }
function fixLabel(f) {
  const c = S.comps[f.cid];
  if (c.type === 'league') return `${c.name} · rodada ${f.r + 1}`;
  if (f.g != null) return `${c.name} · grupo ${'ABCDEFGH'[f.g]} · ${f.md + 1}ª rodada`;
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
    afterUserMatch(f, side, my, op, win);
  }
}
function championOf(c, cid) {
  S.champions.unshift({ s: S.season, comp: c.name, club: cid });
  news(`🏆 ${S.clubs[cid].name} é campeão da ${c.name} ${S.season}!`, true);
  if (isUserClub(cid)) { S.user.titles = (S.user.titles || 0) + 1; S.user.rep = clamp(S.user.rep + 8, 0, 100); UC().rep = clamp(UC().rep + 3, 1, 99); UC().fans = Math.round(UC().fans * 1.12); mail('Campeões!', `Você conquistou a ${c.name}! A torcida está em festa e a diretoria agradece.`, 'info'); boardConf(15); }
  if (c.prize) { const p = c.prize[c.prize.length - 1]; if (isUserClub(cid)) addMoney(p, 'Premiações'); }
  if (c.id === 'CSUL' || c.id === 'CGIG') { const m = S.comps.MUN; m.clubs.push(cid); if (m.clubs.length === 2) { m.stages[0] = [{ h: m.clubs[0], a: m.clubs[1], res: null, w: null }]; } }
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
