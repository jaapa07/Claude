// ===== Geração do mundo: clubes, jogadores, ligas, tabelas =====
'use strict';
const ATTRS = ['ref', 'pas', 'dri', 'fin', 'des', 'cab', 'vel', 'res', 'for', 'vis', 'pos', 'det'];
const ATTR_NAME = { ref: 'Reflexo (GOL)', pas: 'Passe', dri: 'Drible', fin: 'Finalização', des: 'Desarme', cab: 'Cabeceio', vel: 'Velocidade', res: 'Resistência', for: 'Força', vis: 'Visão', pos: 'Posicionamento', det: 'Garra' };
const PHYS = ['vel', 'res', 'for'], TECH = ['pas', 'dri', 'fin', 'des', 'cab', 'ref'], MENT = ['vis', 'pos', 'det'];
const POS = ['GOL', 'ZAG', 'LAT', 'VOL', 'MEI', 'PON', 'ATA'];
const POS_NAME = { GOL: 'Goleiro', ZAG: 'Zagueiro', LAT: 'Lateral', VOL: 'Volante', MEI: 'Meia', PON: 'Ponta', ATA: 'Atacante' };
const POS_W = {
  GOL: { ref: 6, pos: 3, cab: 1, det: 1, for: 1 },
  ZAG: { des: 4, cab: 3, for: 2, pos: 3, vel: 1, det: 1 },
  LAT: { des: 2, vel: 3, res: 2, pas: 2, dri: 1, pos: 1 },
  VOL: { des: 3, pas: 3, pos: 2, res: 2, vis: 1, for: 1, det: 1 },
  MEI: { pas: 4, vis: 4, dri: 2, fin: 1, pos: 1 },
  PON: { dri: 4, vel: 4, pas: 1, fin: 2, vis: 1 },
  ATA: { fin: 5, cab: 2, dri: 1, vel: 2, pos: 2, for: 1 }
};
const NEAR = { 'ZAG-VOL': .8, 'ZAG-LAT': .8, 'LAT-PON': .8, 'LAT-VOL': .75, 'VOL-MEI': .85, 'MEI-PON': .85, 'MEI-ATA': .8, 'PON-ATA': .85 };
function roleFit(p, role) {
  if (p.pos === role || (p.alt && p.alt.includes(role))) return 1;
  if (p.pos === 'GOL' || role === 'GOL') return 0.25;
  return NEAR[p.pos + '-' + role] || NEAR[role + '-' + p.pos] || 0.6;
}
function rawOvr(p, role) {
  const w = POS_W[role]; let t = 0, n = 0;
  for (const k in w) { t += p.a[k] * w[k]; n += w[k]; }
  return Math.round((t / n) * 5 - 2);
}
function ovrFor(p, role) { return Math.round(rawOvr(p, role) * roleFit(p, role)); }
function ovr(p) { return rawOvr(p, p.pos); }

// Formações: [papel, x (0 = gol próprio → 1 = gol adversário), y (0..1)]
const FORMS = {
  '4-4-2': [['GOL', .04, .5], ['LAT', .24, .12], ['ZAG', .2, .38], ['ZAG', .2, .62], ['LAT', .24, .88], ['PON', .5, .13], ['VOL', .44, .4], ['MEI', .5, .6], ['PON', .5, .87], ['ATA', .74, .4], ['ATA', .74, .6]],
  '4-3-3': [['GOL', .04, .5], ['LAT', .24, .12], ['ZAG', .2, .38], ['ZAG', .2, .62], ['LAT', .24, .88], ['VOL', .4, .5], ['MEI', .5, .3], ['MEI', .5, .7], ['PON', .72, .15], ['ATA', .78, .5], ['PON', .72, .85]],
  '4-2-3-1': [['GOL', .04, .5], ['LAT', .24, .12], ['ZAG', .2, .38], ['ZAG', .2, .62], ['LAT', .24, .88], ['VOL', .4, .38], ['VOL', .4, .62], ['PON', .6, .15], ['MEI', .6, .5], ['PON', .6, .85], ['ATA', .8, .5]],
  '3-5-2': [['GOL', .04, .5], ['ZAG', .2, .28], ['ZAG', .18, .5], ['ZAG', .2, .72], ['LAT', .45, .1], ['VOL', .4, .38], ['MEI', .52, .5], ['VOL', .4, .62], ['LAT', .45, .9], ['ATA', .76, .4], ['ATA', .76, .6]],
  '5-3-2': [['GOL', .04, .5], ['LAT', .28, .1], ['ZAG', .2, .3], ['ZAG', .18, .5], ['ZAG', .2, .7], ['LAT', .28, .9], ['VOL', .42, .35], ['MEI', .5, .5], ['VOL', .42, .65], ['ATA', .74, .4], ['ATA', .74, .6]],
  '4-1-4-1': [['GOL', .04, .5], ['LAT', .24, .12], ['ZAG', .2, .38], ['ZAG', .2, .62], ['LAT', .24, .88], ['VOL', .36, .5], ['PON', .56, .13], ['MEI', .52, .38], ['MEI', .52, .62], ['PON', .56, .87], ['ATA', .78, .5]],
  '3-4-3': [['GOL', .04, .5], ['ZAG', .2, .28], ['ZAG', .18, .5], ['ZAG', .2, .72], ['LAT', .45, .1], ['VOL', .42, .38], ['VOL', .42, .62], ['LAT', .45, .9], ['PON', .72, .18], ['ATA', .8, .5], ['PON', .72, .82]]
};
const PERSONAS = [
  ['Profissional', 'Treina sério e raramente reclama.'], ['Ambicioso', 'Quer títulos e clubes grandes.'], ['Mercenário', 'Pensa primeiro no salário.'],
  ['Leal ao clube', 'Valoriza a história com o clube.'], ['Pavio curto', 'Reage mal a críticas.'], ['Baladeiro', 'Gosta da noite; rende menos se solto.'],
  ['Líder nato', 'Puxa o vestiário com ele.'], ['Tímido', 'Precisa de confiança.'], ['Família em 1º lugar', 'Pesa muito a vida pessoal.']
];

let NEXT_PID = 1, NEXT_CID = 1;
function genName(nat) {
  const b = NAMES[nat] || NAMES.br;
  if (nat === 'br' && chance(0.22)) return pick(b.nick);
  return pick(b.f) + ' ' + pick(b.s);
}
function genPlayer(pos, target, age, nat, clubId) {
  const base = target / 5;
  const w = POS_W[pos];
  const a = {};
  for (const k of ATTRS) {
    let v;
    if (w[k]) v = base + 0.4 + gauss() * 1.6;
    else v = base - 3 + gauss() * 2.4;
    if (k === 'ref' && pos !== 'GOL') v = ri(1, 5);
    if (pos === 'GOL' && (k === 'fin' || k === 'dri')) v = ri(1, 6);
    a[k] = clamp(Math.round(v), 1, 20);
  }
  const p = { id: NEXT_PID++, n: genName(nat), nat, age, pos, a, clubId, mor: 70, fit: 100, inj: 0, sus: 0, yel: 0, gls: 0, ast: 0, apps: 0, rat: [], pers: ri(0, PERSONAS.length - 1), loan: null, sellOn: null, listed: 0, prom: null, focus: null, happy: 70, hist: [] };
  // posição secundária
  if (pos !== 'GOL' && chance(0.4)) { const opts = Object.keys(NEAR).map(k => k.split('-')).filter(x => x.includes(pos)).map(x => x[0] === pos ? x[1] : x[0]); if (opts.length) p.alt = [pick(opts)]; }
  const o = ovr(p);
  const young = age <= 23 ? (24 - age) : 0;
  let pot = o + young * rf(0.5, 2.6) + rf(0, 4); if (pot > 84) pot = 84 + (pot - 84) * 0.45;
  p.pot = clamp(Math.round(pot), o, 95);
  return p;
}
function valueOf(p) {
  const o = ovr(p);
  let ageF = p.age < 21 ? 1.35 : p.age < 25 ? 1.2 : p.age < 29 ? 1 : p.age < 31 ? 0.75 : p.age < 33 ? 0.5 : 0.28;
  const potF = 1 + Math.max(0, p.pot - o) / 35;
  let v = 150000 * Math.pow(1.18, o - 45) * ageF * potF;
  if (v > 1e6) v = Math.round(v / 1e5) * 1e5; else v = Math.round(v / 1e4) * 1e4;
  return Math.max(10000, v);
}
function fairWage(p, wealth) { // mensal
  return Math.max(3000, Math.round(valueOf(p) * 0.024 * (0.6 + 0.25 * (wealth || 1)) / 1000) * 1000);
}

function genClubName(country, city) {
  const L = country.lang;
  const root = pick(ROOTS[L]), pre = pick(PREF[L]);
  if (L === 'en') return `${pre} ${city} ${root}`;
  if (L === 'br' || L === 'pt') return `${pre} ${root} de ${city}`;
  if (L === 'es') return `${pre} ${root} de ${city}`;
  if (L === 'sp') return `${pre} ${root} ${city}`;
  if (L === 'fr') return `${pre} ${root} de ${city}`;
  if (L === 'tr') return `${city} ${root}spor`;
  if (L === 'sc') return `${city} ${root} ${pre}`;
  if (L === 'gr' || L === 'ru') return `${pre} ${root} ${city}`;
  return `${pre} ${root} ${city}`;
}
function makeClub(country, seed, rep) {
  const [name, city, c1, c2, pattern] = seed;
  const id = NEXT_CID++;
  let short = initials(name);
  if (short.length < 3) short = (short + city.replace(/[^A-Za-zÀ-ú]/g, '').toUpperCase()).slice(0, 3);
  return {
    id, name, short: short.slice(0, 3), city, country: country.id, cont: country.cont, c1, c2, pattern,
    crest: ri(0, 3), rep, form: pick(Object.keys(FORMS)), ment: 0,
    fans: Math.round(2000 + rep * rep * 18 * (0.6 + country.wealth * 0.25) * rf(0.8, 1.2)),
    cap: Math.round(clamp(3000 + rep * rep * 7 * rf(0.8, 1.2), 4000, 80000) / 500) * 500,
    money: Math.round(country.wealth * rep * rep * rep * rf(100, 180) / 1e4) * 1e4,
    leagueId: null, ai: true
  };
}
function squadFor(club, country) {
  const lvl = 28 + club.rep * 0.52 + Math.log2(1 + country.wealth) * 2.5;
  const small = club.rep < 55 && country.wealth < 1;
  club.sq = small ? 20 : 24;
  const plan = small ? [['GOL', 2], ['ZAG', 3], ['LAT', 3], ['VOL', 3], ['MEI', 3], ['PON', 3], ['ATA', 3]] : [['GOL', 3], ['ZAG', 4], ['LAT', 4], ['VOL', 3], ['MEI', 3], ['PON', 3], ['ATA', 4]];
  const ids = [];
  for (const [pos, n] of plan) {
    for (let i = 0; i < n; i++) {
      const starter = i < (pos === 'GOL' ? 1 : Math.ceil(n / 2));
      const target = clamp(lvl + (starter ? ri(-2, 6) : ri(-10, -1)), 25, 92);
      const age = clamp(Math.round(26 + gauss() * 4.2), 17, 37);
      let nat = country.nat;
      if (country.cont === 'EUR' && chance(club.rep > 80 ? 0.4 : 0.22)) nat = pick(['br', 'es', 'es', 'fr', 'pt', 'en', 'it', 'de', 'nl']);
      else if (country.cont === 'SUL' && chance(0.1)) nat = pick(['br', 'es']);
      else if (country.cont === 'NCA' && chance(club.rep > 65 ? 0.3 : 0.12)) nat = pick(['br', 'es', 'es', 'en', 'fr']);
      const p = genPlayer(pos, target, age, nat, club.id);
      p.wage = fairWage(p, country.wealth);
      p.until = 2027 + ri(0, 3);
      S.players[p.id] = p;
      ids.push(p.id);
    }
  }
  return ids;
}
function roundRobin(ids) {
  const t = ids.slice(); if (t.length % 2) t.push(null);
  const n = t.length, rounds = [];
  for (let r = 0; r < n - 1; r++) {
    const m = [];
    for (let i = 0; i < n / 2; i++) {
      const a = t[i], b = t[n - 1 - i];
      if (a != null && b != null) m.push(r % 2 ? [b, a] : [a, b]);
    }
    rounds.push(m);
    t.splice(1, 0, t.pop());
  }
  return rounds.concat(rounds.map(r => r.map(([a, b]) => [b, a])));
}
function newTable(ids) { const t = {}; for (const id of ids) t[id] = { p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0, form: [] }; return t; }
function sortTable(tbl) {
  return Object.entries(tbl).map(([id, r]) => ({ id: +id, ...r })).sort((a, b) => b.pts - a.pts || (b.w - a.w) || ((b.gf - b.ga) - (a.gf - a.ga)) || b.gf - a.gf || a.id - b.id);
}

let S = null; // estado global do jogo
function buildWorld(seed) {
  seedRng(seed);
  NEXT_PID = 1; NEXT_CID = 1;
  S = { v: 2, seed, season: 2027, week: 1, slot: 0, clubs: {}, players: {}, comps: {}, leagues: [], countries: {}, inbox: [], news: [], known: {}, user: null, history: [], champions: [], nid: 1, pending: [], market: [], log: [] };
  for (const co of COUNTRIES) {
    const total = sum(co.tiers.map(t => t[1]));
    const clubs = [];
    co.seeds.slice(0, total).forEach(sd => clubs.push(makeClub(co, sd, sd[5])));
    const cities = shuffle(co.cities.slice());
    let ci = 0;
    while (clubs.length < total) {
      const city = cities[ci++ % cities.length];
      const tierIdx = Math.floor(clubs.length / (total / co.tiers.length));
      const maxRep = co.seeds.length ? Math.min(...co.seeds.map(s => s[5])) - 2 : Math.round(40 + co.wealth * 30);
      const rep = clamp(Math.round(maxRep - tierIdx * (co.cont === 'EUR' && co.wealth >= 1.4 ? 7 : 11) - rf(0, 12)), 12, 75);
      let name = genClubName(co, city), guard = 0;
      while (clubs.some(c => c.name === name) && guard++ < 20) name = genClubName(co, city);
      let c1 = pick(PALETTE), c2 = pick(PALETTE); while (colorDist(c1, c2) < 150) c2 = pick(PALETTE);
      clubs.push(makeClub(co, [name, city, c1, c2, pick(PATTERNS)], rep));
    }
    clubs.sort((a, b) => b.rep - a.rep);
    const lids = [];
    let k = 0;
    co.tiers.forEach(([lname, size], ti) => {
      const lc = clubs.slice(k, k + size); k += size;
      const lid = co.id + (ti + 1);
      for (const c of lc) { c.leagueId = lid; S.clubs[c.id] = c; c.squad = squadFor(c, co); }
      S.comps[lid] = { id: lid, type: 'league', name: lname, country: co.id, tier: ti + 1, clubs: lc.map(c => c.id) };
      lids.push(lid);
    });
    S.countries[co.id] = { id: co.id, name: co.name, cont: co.cont, leagues: lids, move: co.move, wealth: co.wealth };
  }
  return S;
}

// Escudo SVG gerado (formas + cores + iniciais)
function crestSVG(c, size = 32) {
  const id = 'g' + c.id + '_' + size;
  const shapes = [
    'M16 2 L29 6 L29 16 Q29 26 16 31 Q3 26 3 16 L3 6 Z',
    'M16 2 A14 14 0 1 1 15.9 2 Z',
    'M16 1 L31 16 L16 31 L1 16 Z',
    'M4 3 L28 3 L28 20 Q28 29 16 31 Q4 29 4 20 Z'
  ];
  const d = shapes[c.crest % 4];
  let deco = '';
  if (c.pattern === 'listras') deco = [8, 14, 20, 26].map(x => `<rect x="${x - 2}" y="0" width="3" height="32" fill="${c.c2}"/>`).join('');
  else if (c.pattern === 'horiz' || c.pattern === 'faixa') deco = `<rect x="0" y="12" width="32" height="7" fill="${c.c2}"/>`;
  else if (c.pattern === 'diagonal') deco = `<path d="M0 8 L8 0 L32 24 L24 32 Z" fill="${c.c2}"/>`;
  else if (c.pattern === 'metade') deco = `<rect x="16" y="0" width="16" height="32" fill="${c.c2}"/>`;
  const txtCol = lum(c.c1) > 0.6 ? '#111' : '#fff';
  return `<svg class="crest" width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true"><defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><g clip-path="url(#${id})"><rect width="32" height="32" fill="${c.c1}"/>${deco}</g><path d="${d}" fill="none" stroke="${lum(c.c1) > 0.85 && lum(c.c2) > 0.85 ? '#888' : shade(c.c2 === '#ffffff' ? c.c1 : c.c2, -0.3)}" stroke-width="1.6"/><text x="16" y="20.5" text-anchor="middle" font-size="8.5" font-weight="700" font-family="Pixelify Sans, monospace" fill="${txtCol}" stroke="${txtCol === '#111' ? '#fff' : '#000'}" stroke-width=".6" paint-order="stroke">${esc(c.short)}</text></svg>`;
}
