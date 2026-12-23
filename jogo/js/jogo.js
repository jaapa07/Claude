/* ---------- Mundo ---------- */
const LETRAS = 'ABCDEFG', CHAVE = 'sinofundo.v1', PASSO = 1 / 120;
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, toque = matchMedia('(pointer: coarse)').matches;
const portas = {}; // letra -> as duas salas que ela liga
for (const id in SALAS) {
  const s = SALAS[id]; s.id = id; s.itens = []; s.portas = {};
  s.g0 = s.mapa.trim().split('\n').map((l, y) => [...l].map((ch, x) => {
    if (LETRAS.includes(ch)) { (s.portas[ch] ??= { x, y0: y, y1: y }).y1 = y; return ch; }
    if ('#=^T.'.includes(ch)) return ch;
    s.itens.push({ c: ch, x: x * T + T / 2, y: (y + 1) * T }); return '.';
  }));
  s.w = s.g0[0].length; s.h = s.g0.length; s.g = s.g0.map(l => [...l]);
  for (const p in s.portas) (portas[p] ??= []).push(id);
}
const tecla = toque ? { pulo: 'Pular', golpe: 'Golpe', repique: 'Repique', eco: 'Eco', cima: '▲', baixo: '▼', anda: '◀ ▶' } : { pulo: 'Z', golpe: 'X', repique: 'C', eco: 'V', cima: '↑', baixo: '↓', anda: '← →' };
SALAS.poco.placas = [[5.6, 13, `${tecla.anda} para andar`], [18.8, 13, toque ? 'Pular e Golpe, à direita' : 'Z pula, X golpeia'], [31.6, 13, `No ar, ${tecla.baixo} + ${tecla.golpe} quica nos cacos`]];
SALAS.largo.placas = [[40.6, 15, `${tecla.eco}: toque solta onda, segure para curar`]];
SALAS.barro.placas = [[4.4, 11, 'Fundição dos sinos, em frente']];

const novosDados = () => ({ v: 1, sala: 'poco', vidaMax: 5, poder: false, fita: false, vida: false, chefe: false, buzios: 0, taipas: [], vistas: ['poco'], mapa: ['poco'], eco: null, quedas: 0, tempo: 0, falou: 0, banco: false });
let dados = novosDados(), modo = 'titulo', sala = SALAS.largo, arte = null, estados = false;
let inimigos = [], objetos = [], tiros = [], buzios = [], lascas = [], mortos = new Set();
let congela = 0, tremor = 0, relogio = 0, cartela = null, trans = null, aviso = null, clarao = 0;
const cam = { x: 0, y: 0 };

const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(dados)); } catch {} };
const ler = () => { try { const d = JSON.parse(localStorage.getItem(CHAVE)); return d && d.v === 1 ? { ...novosDados(), ...d } : null; } catch { return null; } };

/* ---------- Colisão ---------- */
const tile = (s, x, y) => s.g[lim(y, 0, s.h - 1)][lim(x, 0, s.w - 1)];
const solido = (s, x, y) => { const v = tile(s, x, y); return v === '#' || v === 'T' || !!s.trancada && LETRAS.includes(v); };
function mover(s, e, dt) {
  const dx = e.vx * dt, dy = e.vy * dt; e.bateu = 0; e.taipa = null;
  e.x += dx;
  if (dx) {
    const tx = Math.floor((dx > 0 ? e.x + e.w - .001 : e.x) / T);
    for (let ty = Math.floor(e.y / T); ty <= Math.floor((e.y + e.h - .01) / T); ty++) if (solido(s, tx, ty)) { e.bateu = Math.sign(dx); if (tile(s, tx, ty) === 'T') e.taipa = [tx, ty]; }
    if (e.bateu) e.x = dx > 0 ? tx * T - e.w : (tx + 1) * T;
  }
  const antes = e.y + e.h; e.y += dy; e.noChao = false; e.emPrancha = false; e.teto = false;
  const x0 = Math.floor((e.x + .01) / T), x1 = Math.floor((e.x + e.w - .01) / T);
  if (dy >= 0) {
    const ty = Math.floor((e.y + e.h) / T); let firme = false, prancha = false;
    for (let x = x0; x <= x1; x++) { if (solido(s, x, ty)) firme = true; else if (tile(s, x, ty) === '=' && !(e.tDesce > 0) && antes <= ty * T + .01) prancha = true; }
    if (firme || prancha) { e.y = ty * T - e.h; e.noChao = true; e.emPrancha = !firme; e.vy = 0; }
  } else {
    const ty = Math.floor(e.y / T);
    for (let x = x0; x <= x1; x++) if (solido(s, x, ty)) { e.y = (ty + 1) * T; e.vy = 0; e.teto = true; break; }
  }
}
const beira = (s, e) => { const x = Math.floor((e.face > 0 ? e.x + e.w + 3 : e.x - 3) / T), y = Math.floor((e.y + e.h + 4) / T); return !solido(s, x, y) && tile(s, x, y) !== '='; };
const toca = (a, b, f = 0) => a.x + f < b.x + b.w && a.x + a.w - f > b.x && a.y + f < b.y + b.h && a.y + a.h - f > b.y;
const cx = e => e.x + e.w / 2, cy = e => e.y + e.h / 2;

/* ---------- Jogador ---------- */
const novoJogador = () => ({ x: 0, y: 0, w: 18, h: 28, vx: 0, vy: 0, face: 1, vida: dados.vidaMax, eco: 0, noChao: false, tCoiote: 0, tPulo: 0, tRepique: 0, tRec: 0, temAr: true, tEmpurra: 0, tDesce: 0, tInv: 0, tGolpe: 0, tRecGolpe: 0, tQuerGolpe: 0, tPouso: 0, dirGolpe: 'lado', alcance: 46, acertos: new Set(), tEco: 0, tCura: 0, curando: false, morto: 0, sentado: false, seguro: null, fita: [], poder: dados.poder });
let j = novoJogador();

// Física pura do jogador: o teste de alcance roda esta mesma função, sem desenhar nada.
function fisicaJogador(j, i, dt, s, ev) {
  j.tCoiote -= dt; j.tPulo -= dt; j.tRec -= dt; j.tEmpurra -= dt; j.tDesce -= dt;
  if (i.puloP) j.tPulo = .12;
  if (i.repiqueP && j.poder && j.tRec <= 0 && j.temAr && !j.curando) { const d = (i.dir ? 1 : 0) - (i.esq ? 1 : 0); if (d) j.face = d; j.tRepique = .17; j.tRec = .5; j.temAr = false; j.pulando = false; ev.push('repique'); }
  if (j.tRepique > 0) { j.tRepique -= dt; j.vx = j.face * 540; j.vy = 0; if (j.tRepique <= 0) j.vx = j.face * 210; }
  else {
    if (j.tEmpurra <= 0) {
      const d = j.curando ? 0 : (i.dir ? 1 : 0) - (i.esq ? 1 : 0), alvo = d * 210, a = (j.noChao ? 2600 : 1900) * dt;
      j.vx += lim(alvo - j.vx, -a, a); if (d && j.tGolpe <= 0) j.face = d;
    }
    j.vy = Math.min(j.vy + (j.vy > 0 ? 1700 : 1500) * dt, 640);
    if (j.tPulo > 0 && !j.curando) {
      if (i.baixo && j.emPrancha) { j.tDesce = .16; j.tPulo = 0; j.tCoiote = 0; }
      else if (j.tCoiote > 0) { j.vy = -562; j.tPulo = 0; j.tCoiote = 0; j.pulando = true; ev.push('pulo'); }
    }
    if (j.pulando && !i.pulo && j.vy < -190) j.vy = -190;
    if (j.vy >= 0) j.pulando = false;
  }
  const caia = j.vy, chao = j.noChao; mover(s, j, dt);
  if (j.bateu) { if (j.taipa && j.tRepique > 0) ev.push('taipa'); else if (j.tRepique > 0) j.tRepique = 0; if (!j.taipa) j.vx = 0; }
  if (j.noChao) { j.tCoiote = .08; j.temAr = true; if (!chao && caia > 260) ev.push('pouso'); }
}
const noCaco = (s, j) => { const y = j.y + j.h - 1, ty = Math.floor(y / T); if (y - ty * T < 13) return false; for (const x of [j.x + 3, j.x + j.w - 3]) if (tile(s, Math.floor(x / T), ty) === '^') return true; return false; };

function quebraTaipa(s, x, y) {
  const fila = [[x, y]];
  while (fila.length) { const [a, b] = fila.pop(); if (s.g[b]?.[a] !== 'T') continue; s.g[b][a] = '.'; dados.taipas.push(`${s.id}:${a},${b}`); solta(a * T + 16, b * T + 16, 7, ['#c98a55', '#e8b57c', '#6b3a1e'], 260); fila.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); }
  Som.toca('quebra'); treme(7); salvar();
}

const solta = (x, y, n, cores, v = 180, vida = .6) => { for (let i = 0; i < n && lascas.length < 170; i++) { const a = Math.random() * 6.28, k = v * (.3 + Math.random() * .7); lascas.push({ x, y, vx: Math.cos(a) * k, vy: Math.sin(a) * k - v * .3, t: vida * (.6 + Math.random() * .6), d: vida, r: 2 + Math.random() * 4, g: 620, cor: cores[Math.random() * cores.length | 0], a: Math.random() * 6 }); } };
const treme = n => { if (!calmo) tremor = Math.max(tremor, n); };

function caixaGolpe() {
  const r = j.alcance;
  return j.dirGolpe === 'cima' ? { x: cx(j) - 22, y: j.y - r + 6, w: 44, h: r + 4 } : j.dirGolpe === 'baixo' ? { x: cx(j) - 22, y: j.y + j.h - 8, w: 44, h: r - 2 } : { x: j.face > 0 ? cx(j) : cx(j) - r - 8, y: j.y - 6, w: r + 8, h: 38 };
}

function passoJogador(dt) {
  const ev = [], i = lerEntrada();
  if (j.morto > 0) { j.morto -= dt; if (j.morto <= 0) transita(renasce); return; }
  j.tInv -= dt; j.tGolpe -= dt; j.tRecGolpe -= dt; j.tQuerGolpe -= dt; j.tPouso -= dt;
  if (j.sentado && (i.esq || i.dir || i.puloP || i.golpeP)) j.sentado = false;

  // Eco: toque curto solta a onda, segurar cura.
  if (i.ecoP) j.tEco = .0001;
  if (j.tEco > 0) {
    if (i.eco) { j.tEco += dt; if (!j.curando && j.tEco > .22 && j.noChao && j.eco >= 3 && j.vida < dados.vidaMax) { j.curando = true; j.tCura = 0; Som.toca('carrega'); } }
    else { if (j.tEco < .22 && j.eco >= 3) { j.eco -= 3; tiros.push({ tipo: 'onda', x: cx(j) + j.face * 8 - 13, y: j.y - 5, w: 26, h: 36, vx: j.face * 430, t: .75, acertos: new Set() }); j.vx -= j.face * 90; Som.toca('onda'); } j.tEco = 0; j.curando = false; }
  }
  if (j.curando) {
    j.tCura += dt; if (Math.random() < .3) lascas.push({ x: cx(j) + (Math.random() - .5) * 50, y: j.y + j.h - Math.random() * 40, vx: 0, vy: -50, t: .4, d: .4, r: 2.5, g: 0, cor: '#ffe9a8', a: 0 });
    if (j.tCura > .85) { j.tCura = 0; j.vida++; j.eco -= 3; Som.toca('cura'); solta(cx(j), cy(j), 10, [CREME, '#ffe9a8'], 150); if (j.eco < 3 || j.vida >= dados.vidaMax) j.curando = false; else Som.toca('carrega'); }
  }

  fisicaJogador(j, i, dt, sala, ev);
  for (const e of ev) {
    if (e === 'taipa') { quebraTaipa(sala, ...j.taipa); congela = .06; }
    else { Som.toca(e); if (e === 'pouso') { j.tPouso = .1; solta(cx(j), j.y + j.h, 4, [TEMAS[sala.tema].pedra], 80, .35); } if (e === 'repique') solta(cx(j), cy(j), 7, [CREME, RUBRO], 120, .3); }
  }

  // Golpe
  if (i.golpeP) j.tQuerGolpe = .12;
  if (j.tQuerGolpe > 0 && j.tRecGolpe <= 0 && j.tRepique <= 0 && !j.curando) { j.tQuerGolpe = 0; j.tGolpe = .24; j.tRecGolpe = .34; j.golpePar = !j.golpePar; j.dirGolpe = i.cima ? 'cima' : i.baixo && !j.noChao ? 'baixo' : 'lado'; j.alcance = dados.fita ? 64 : 46; j.acertos.clear(); Som.toca('golpe'); }
  if (j.tGolpe > .1) golpeia();

  if (j.noChao && !j.emPrancha) { const ty = Math.floor((j.y + j.h + 2) / T); if ([-12, j.w + 12].every(d => tile(sala, Math.floor((j.x + d) / T), ty) === '#')) j.seguro = { x: j.x, y: j.y }; }
  if (noCaco(sala, j) && j.tRepique <= 0) { feridoPor(cx(j), true); return; }
  if (j.tInv <= 0) for (const e of inimigos) if (!e.fora && !e.m.manso?.(e) && toca(e, j, 4)) { feridoPor(cx(e)); break; }

  // Passagem de sala
  const c = tile(sala, Math.floor(cx(j) / T), Math.floor(cy(j) / T));
  if (LETRAS.includes(c) && !trans) { const para = portas[c].find(p => p !== sala.id); transita(() => entra(para, c)); }

  // Coisas com que se interage
  perto = null; for (const o of objetos) if (o.rotulo?.() && Math.abs(o.x - cx(j)) < 40 && Math.abs(o.y - j.y - j.h) < 40) perto = o;
  if (perto && i.cimaP && j.noChao) perto.usa();
}
let perto = null;

function golpeia() {
  const g = caixaGolpe(); let quica = false;
  for (const e of inimigos) if (!e.fora && !j.acertos.has(e) && toca(e, g)) { j.acertos.add(e); if (e.estado === 'cai') continue; j.eco = Math.min(9, j.eco + 1); fere(e, 1, j.dirGolpe === 'lado' ? j.face : 0); if (j.dirGolpe === 'baixo') quica = true; else if (j.dirGolpe === 'lado' && j.tEmpurra <= 0) { j.vx = -j.face * 150; j.tEmpurra = .06; } }
  for (const o of objetos) if (o.tipo === 'pote' && !j.acertos.has(o) && toca({ x: o.x - 12, y: o.y - 28, w: 24, h: 28 }, g)) { j.acertos.add(o); o.fora = true; mortos.add(o.chave); derrama(o.x, o.y - 14, 3); solta(o.x, o.y - 14, 10, ['#c4693a', CREME], 200); Som.toca('quebra'); if (j.dirGolpe === 'baixo') quica = true; }
  for (const t of tiros) if (t.tipo === 'sino' && t.vy && !j.acertos.has(t) && toca(t, g)) { j.acertos.add(t); t.fora = true; solta(cx(t), cy(t), 9, ['#c79b50', TINTA], 200); j.eco = Math.min(9, j.eco + 1); Som.toca('acerto'); if (j.dirGolpe === 'baixo') quica = true; }
  for (let y = Math.floor(g.y / T); y <= Math.floor((g.y + g.h) / T); y++) for (let x = Math.floor(g.x / T); x <= Math.floor((g.x + g.w) / T); x++) {
    const v = tile(sala, x, y);
    if (v === '^' && j.dirGolpe === 'baixo' && !j.acertos.has('caco')) { j.acertos.add('caco'); quica = true; Som.toca('pedra'); solta(cx(j), y * T + 12, 4, [CREME], 130, .3); }
    if (v === 'T' && !j.acertos.has('taipa')) { j.acertos.add('taipa'); Som.toca('pedra'); solta(x * T + 16, cy(j), 4, ['#c98a55'], 120, .4); avisa(j.poder ? `Use o repique (${tecla.repique}) contra a taipa` : 'Taipa rachada. Golpe não basta: precisa de impulso'); }
  }
  if (quica) { j.vy = -440; j.temAr = true; j.pulando = false; }
}

function feridoPor(ox, caco) {
  if (j.tInv > 0 && !caco) return;
  j.vida--; j.tInv = 1.25; j.curando = false; j.tEco = 0; j.tRepique = 0; congela = .13; treme(9); Som.toca('dor'); solta(cx(j), cy(j), 12, [RUBRO, CREME], 240);
  if (j.vida <= 0) return morre();
  if (caco) { const p = j.seguro ?? { x: j.x, y: j.y - 90 }; transita(() => { j.x = p.x; j.y = p.y; j.vx = j.vy = 0; j.tInv = 1; prendeFita(); }, .16); }
  else { j.vx = Math.sign(cx(j) - ox || 1) * 270; j.vy = -270; j.tEmpurra = .17; }
}
function morre() {
  j.vida = 0; j.morto = 1.5; j.vx = j.vy = 0; dados.quedas++; Som.toca('morte'); solta(cx(j), cy(j), 40, [CREME, RUBRO, '#d9b76a'], 330, 1);
  const s = j.seguro ?? j;
  // A queda deixa um eco com os búzios. Cair de novo antes de buscá-lo apaga o anterior.
  dados.eco = dados.buzios ? sala.id === 'nave' ? { sala: 'adro', x: 53 * T, y: 11 * T, v: dados.buzios } : { sala: sala.id, x: s.x, y: s.y + j.h, v: dados.buzios } : null;
  dados.buzios = 0; salvar();
}
function renasce() { mortos.clear(); const alvo = dados.banco ? dados.sala : 'poco'; j = novoJogador(); entra(alvo, null, true); }

/* ---------- Inimigos: cada um é uma máquina de estados (entra, passo -> próximo estado) ---------- */
const dist = e => ({ dx: cx(j) - cx(e), dy: cy(j) - cy(e) });
const olha = e => { e.face = Math.sign(dist(e).dx) || e.face; };
const espera = (seg, prox) => ({ passo: e => { e.vx *= .9; return e.tEst > seg ? prox : null; } });
const ritmo = (e, a, b) => e.fase === 2 ? b : a;

const MAQUINAS = {
  lodo: {
    w: 32, h: 20, vida: 2, buzios: 2, inicio: 'patrulha', aoFerir: (e, d) => { e.vx = d * 210; return 'atordoado'; },
    estados: {
      patrulha: { passo(e) { e.vx = e.face * 44; if (e.bateu || beira(sala, e)) return 'vira'; } },
      vira: { passo(e) { e.vx = 0; if (e.tEst > .25) { e.face *= -1; return 'patrulha'; } } },
      atordoado: { passo(e) { e.vx *= .94; if (beira(sala, { ...e, face: Math.sign(e.vx) })) e.vx = 0; if (e.tEst > .28) return 'patrulha'; } },
    },
  },
  candeia: {
    w: 26, h: 24, vida: 2, buzios: 3, voa: true, inicio: 'vaga', aoFerir: (e, d) => { e.vx = d * 260; e.vy = d ? -40 : dist(e).dy > 0 ? -220 : 220; return 'recua'; },
    estados: {
      vaga: { passo(e) { const t = relogio + e.ox; e.vx = lim((e.ox + Math.sin(t * .7) * 46 - e.x) * 2, -50, 50); e.vy = lim((e.oy + Math.sin(t * 1.9) * 12 - e.y) * 2, -50, 50); if (Math.abs(e.vx) > 6) e.face = Math.sign(e.vx); const { dx, dy } = dist(e); if (Math.hypot(dx, dy) < 185) return 'alerta'; } },
      alerta: { entra(e) { olha(e); }, passo(e) { e.vx = 0; e.vy = -16; if (e.tEst > .4) return 'persegue'; } },
      persegue: { passo(e, dt) { const { dx, dy } = dist(e), d = Math.hypot(dx, dy) || 1; olha(e); e.vx = lim(e.vx + dx / d * 230 * dt, -112, 112); e.vy = lim(e.vy + (dy - 4) / d * 230 * dt, -96, 96); if (d > 330 || e.tEst > 7) return 'vaga'; } },
      recua: { passo(e) { e.vx *= .965; e.vy *= .965; if (e.tEst > .4) return 'persegue'; } },
    },
  },
  carranca: {
    w: 40, h: 50, vida: 5, buzios: 6, inicio: 'espreita', aoFerir: (e, d) => { e.x += d * 2; return e.estado === 'espreita' ? 'aviso' : null; },
    estados: {
      espreita: { passo(e) { e.vx = 0; const { dx, dy } = dist(e); if (Math.abs(dx) < 330) olha(e); if (e.tEst > .55 && Math.abs(dx) < 235 && Math.abs(dy) < 52) return 'aviso'; } },
      aviso: { entra(e) { olha(e); Som.toca('aviso'); }, passo(e) { e.vx = 0; if (e.tEst > .5) return 'investida'; } },
      investida: { passo(e) { e.vx = e.face * 345; if (Math.random() < .3) solta(cx(e), e.y + e.h, 1, [TEMAS[sala.tema].pedra], 90, .3); if (e.bateu) { treme(5); Som.toca('baque'); return 'tonto'; } if (beira(sala, e) || e.tEst > 1) return 'freia'; } },
      freia: { passo(e) { e.vx = beira(sala, e) ? 0 : e.vx * .93; if (e.tEst > .4) return 'espreita'; } },
      tonto: { passo(e) { e.vx = 0; if (e.tEst > 1.15) return 'espreita'; } },
    },
  },
  eco: {
    w: 24, h: 28, vida: 2, buzios: 0, voa: true, inicio: 'vela', aoFerir: (e, d) => { e.vx = d * 170; return 'recua'; }, manso: e => e.estado === 'vela' || e.estado === 'recua',
    estados: {
      vela: { passo(e) { e.vx = 0; e.vy = Math.sin(relogio * 2) * 6; olha(e); if (Math.hypot(dist(e).dx, dist(e).dy) < 120 && e.tEst > .8) return 'cerca'; } },
      cerca: { passo(e) { const { dx, dy } = dist(e), d = Math.hypot(dx, dy) || 1; olha(e); e.vx = dx / d * 62; e.vy = dy / d * 62; if (d > 260) return 'vela'; } },
      recua: { passo(e) { e.vx *= .96; e.vy *= .96; if (e.tEst > .4) return 'cerca'; } },
    },
  },
  sineiro: {
    w: 62, h: 116, vida: 34, buzios: 30, inicio: 'dorme', manso: e => ['dorme', 'tonto', 'cai', 'acorda'].includes(e.estado),
    aoFerir(e) {
      if (e.estado === 'dorme') return 'acorda';
      if (e.fase === 1 && e.vida <= 17 && e.noChao) { e.fase = 2; e.abalo = 0; return 'ruge'; }
      if (++e.abalo >= 11 && e.noChao && !['tonto', 'ruge', 'acorda'].includes(e.estado)) { e.abalo = 0; return 'tonto'; }
    },
    estados: {
      dorme: { passo(e) { e.fase ??= 1; e.abalo ??= 0; if (Math.abs(dist(e).dx) < 330) return 'acorda'; } },
      acorda: { entra(e) { sala.trancada = true; olha(e); Som.toca('acorda'); treme(12); cartela = { t: 0, a: 'O Sineiro', b: 'guarda da última badalada' }; }, passo: e => e.tEst > 1.8 ? 'pensa' : null },
      ruge: { entra(e) { e.vx = 0; Som.toca('acorda'); treme(14); solta(cx(e), e.y + 20, 24, ['#c79b50', RUBRO], 320, .8); }, passo: e => e.tEst > 1.1 ? 'pensa' : null },
      pensa: { passo(e) { olha(e); e.vx = Math.abs(dist(e).dx) > 70 ? e.face * ritmo(e, 46, 74) : 0; if (e.tEst > ritmo(e, .75, .42)) return escolhe(e); } },
      preparaSalto: { entra(e) { olha(e); e.vx = 0; Som.toca('aviso'); }, passo: e => e.tEst > ritmo(e, .5, .36) ? 'salto' : null },
      salto: { entra(e) { e.vy = -800; e.vx = lim(dist(e).dx / .96, -560, 560); e.noChao = false; Som.toca('pulo'); }, passo: e => e.tEst > .1 && e.noChao ? 'esmaga' : null },
      esmaga: {
        entra(e) { e.vx = 0; treme(13); Som.toca('baque'); solta(cx(e), e.y + e.h, 16, [TEMAS.igreja.pedra, CREME], 260); for (const d of [-1, 1]) tiros.push({ tipo: 'choque', x: cx(e) + d * 34 - 12, y: e.y + e.h - 30, w: 24, h: 30, vx: d * 270, t: 3 }); if (e.fase === 2) for (let k = 0; k < 2; k++) cai(cx(j) + (Math.random() - .5) * 260, .5 + k * .2); },
        passo(e) { if (e.tEst > ritmo(e, .6, .42)) { if (e.fase === 2 && !e.combo && Math.random() < .6) { e.combo = 1; return 'preparaSalto'; } e.combo = 0; return 'pensa'; } },
      },
      preparaVarre: { entra(e) { olha(e); e.vx = 0; Som.toca('aviso'); }, passo: e => e.tEst > ritmo(e, .58, .44) ? 'varre' : null },
      varre: {
        entra() { Som.toca('golpe'); Som.toca('onda'); },
        passo(e) { e.vx = e.face * 60; if (e.tEst > .17 && j.tInv <= 0 && j.morto <= 0 && toca({ x: e.face > 0 ? cx(e) : cx(e) - 186, y: e.y + e.h - 50, w: 186, h: 50 }, j, 2)) feridoPor(cx(e)); if (e.tEst > .3) { treme(5); return 'recolhe'; } },
      },
      recolhe: espera(.5, 'pensa'),
      chamaChuva: { entra(e) { e.vx = 0; Som.toca('acorda'); }, passo: e => e.tEst > ritmo(e, .7, .5) ? 'chuva' : null },
      chuva: { entra(e) { e.gotas = ritmo(e, 6, 9); for (let k = 0; k < e.gotas; k++) cai(k % 2 ? cx(j) + (Math.random() - .5) * 90 : 60 + Math.random() * (sala.w * T - 120), .5 + k * .21); }, passo: e => e.tEst > .6 + e.gotas * .19 ? 'pensa' : null },
      tonto: { entra(e) { e.vx = 0; Som.toca('pedra'); treme(6); }, passo: e => e.tEst > 2.6 ? 'pensa' : null },
      cai: {
        entra(e) { e.vx = 0; tiros = []; e.prox = 0; Som.toca('acorda'); treme(16); },
        passo(e) { if (e.tEst > e.prox) { e.prox += .28; solta(cx(e) + (Math.random() - .5) * 60, e.y + Math.random() * 100, 12, ['#c79b50', CREME, RUBRO], 280, .9); Som.toca('acerto'); treme(6); } if (e.tEst > 2.4) { e.fora = true; dados.chefe = true; sala.trancada = false; clarao = 1; Som.toca('poder'); derrama(cx(e), cy(e), 30); solta(cx(e), cy(e), 50, ['#c79b50', CREME], 420, 1.3); objetos.push(corda()); salvar(); } },
      },
    },
  },
};
function escolhe(e) {
  const d = Math.abs(dist(e).dx), op = d < 170 ? ['preparaVarre', 'preparaVarre', 'preparaSalto', 'chamaChuva'] : ['preparaSalto', 'preparaSalto', 'chamaChuva', 'preparaVarre'];
  let k; do k = op[Math.random() * op.length | 0]; while (k === e.ultimo && (k === 'chamaChuva' || e.repetiu)); e.repetiu = k === e.ultimo; e.ultimo = k; return k;
}
const cai = (x, atraso) => tiros.push({ tipo: 'sino', x: lim(x, T + 20, sala.w * T - T - 20) - 13, y: T + 2, w: 26, h: 28, vx: 0, vy: 0, espera: atraso, t: 6 });
const muda = (e, est) => { e.estado = est; e.tEst = 0; e.m.estados[est].entra?.(e); };
function cria(tipo, x, y, chave) { const m = MAQUINAS[tipo], e = { tipo, m, chave, w: m.w, h: m.h, x: x - m.w / 2, y: y - m.h, vx: 0, vy: 0, face: tipo === 'sineiro' ? -1 : 1, vida: m.vida, tDor: 0, tEst: 0 }; e.ox = e.x; e.oy = e.y; e.estado = m.inicio; return e; }
function fere(e, n, d) {
  e.vida -= n; e.tDor = .09; congela = Math.max(congela, .045); treme(3); Som.toca('acerto'); solta(cx(e) - d * 8, cy(e), 7, [CREME, '#d9b76a', TINTA], 230, .4);
  if (e.vida <= 0) {
    if (e.tipo === 'sineiro') { congela = .4; return muda(e, 'cai'); }
    e.fora = true; mortos.add(e.chave); derrama(cx(e), cy(e), e.m.buzios); solta(cx(e), cy(e), 20, [TINTA, CREME, RUBRO], 300, .8); Som.toca('quebra');
    if (e.tipo === 'eco') { dados.buzios += dados.eco.v; avisa(`Você recuperou ${dados.eco.v} búzios`); dados.eco = null; Som.toca('poder'); salvar(); }
    return;
  }
  const p = e.m.aoFerir?.(e, d); if (p) muda(e, p);
}
const derrama = (x, y, n) => { for (let i = 0; i < n; i++) buzios.push({ x, y, w: 8, h: 8, vx: (Math.random() - .5) * 260, vy: -160 - Math.random() * 200, t: 0 }); };

/* ---------- Objetos, falas ---------- */
const corda = () => ({ tipo: 'corda', x: 16 * T, y: 12 * T, rotulo: () => 'Tocar o sino', usa: badalada });
function descansa(o) {
  j.vida = dados.vidaMax; j.sentado = true; j.vx = 0; j.x = o.x - j.w / 2; mortos.clear(); const novas = dados.vistas.filter(v => !dados.mapa.includes(v)).length;
  dados.sala = sala.id; dados.banco = true; dados.mapa = [...dados.vistas]; povoa(); salvar(); Som.toca('banco'); avisa(novas ? 'Descansou. O mapa foi atualizado' : 'Descansou. Jogo salvo');
}
function pegaPoder() {
  dados.poder = j.poder = true; clarao = .8; Som.toca('poder'); treme(8); solta(cx(j), cy(j), 40, ['#f2cf7c', CREME], 340, 1); salvar();
  falar([['Repique', `O impulso dos sinos grandes. Aperte ${tecla.repique} para investir, no chão ou no ar.`], ['Repique', 'Ele atravessa vãos largos e quebra taipa rachada. Há uma parede dessas lá em cima, na saída.']]);
}
function conversa() {
  if (dados.chefe) return falar([['Zefa', 'O Sineiro caiu? Então a corda está solta. Vá lá e toque, menino. A vila já esperou demais.']]);
  const l = [];
  if (!dados.falou) l.push(['Zefa', 'Ih, um sininho! Fazia anos que nada vivo caía neste poço.'], ['Zefa', 'Quando fecharam a represa, a água cobriu a vila inteira. Só faltou uma coisa: a última badalada da matriz.'], ['Zefa', 'O Sineiro trancou a igreja e não deixa ninguém tocar. Diz que, se o sino bater, a vila vai embora de vez.']);
  if (!dados.poder) l.push(['Zefa', 'O caminho da matriz, aqui à direita, está tapado com taipa. Na Fundição ensinavam os sinos a investir contra parede. Desça pelo buraco e siga para a esquerda.']);
  else if (dados.falou < 2) l.push(['Zefa', 'Que repique bonito! Agora a taipa não segura você. A matriz fica à direita, depois do Adro.']);
  dados.falou = dados.poder ? 2 : 1; salvar();
  if (dados.fita) return falar(l.length ? l : [['Zefa', 'A fita combinou com você. Bate mais longe, não bate?']]);
  l.push(['Zefa', dados.buzios >= 30 ? 'Tenho uma fita comprida para amarrar o badalo. O golpe alcança mais longe. Trinta búzios.' : `Junte trinta búzios e eu lhe vendo uma fita comprida: o golpe alcança mais longe. Você tem ${dados.buzios}.`]);
  falar(l, dados.buzios >= 30 ? [['Comprar por 30', () => { dados.buzios -= 30; dados.fita = true; Som.toca('poder'); salvar(); avisa('Fita comprida: o golpe alcança mais longe'); }], ['Agora não', () => {}]] : null);
}
function badalada() {
  modo = 'fim'; clarao = 1.4; Som.toca('final'); treme(16);
  const min = Math.floor(dados.tempo / 60), seg = String(Math.floor(dados.tempo % 60)).padStart(2, '0');
  setTimeout(() => { $('fim-tempo').textContent = `${min}:${seg}`; $('fim-quedas').textContent = dados.quedas; $('fim-tudo').textContent = percurso() + '%'; mostra('fim'); }, calmo ? 300 : 2600);
}
const percurso = () => Math.round(100 * (dados.vistas.length + (dados.poder + dados.fita + dados.vida + dados.chefe) * 2 + Math.min(3, new Set(dados.taipas.map(t => t.split(':')[0])).size)) / 18);

function povoa() {
  const s = sala; inimigos = []; objetos = []; tiros = []; buzios = [];
  s.itens.forEach((o, n) => {
    const chave = s.id + n, { x, y } = o; if (mortos.has(chave)) return;
    const tipo = { l: 'lodo', c: 'candeia', r: 'carranca' }[o.c];
    if (tipo) inimigos.push(cria(tipo, x, y, chave));
    else if (o.c === 'S') dados.chefe ? objetos.push(corda()) : inimigos.push(cria('sineiro', x, y, chave));
    else if (o.c === 'p') objetos.push({ tipo: 'pote', x, y, chave });
    else if (o.c === 'N') { const b = { tipo: 'banco', x, y, rotulo: () => !j.sentado && 'Descansar' }; b.usa = () => descansa(b); objetos.push(b); }
    else if (o.c === 'Z') objetos.push({ tipo: 'zefa', x, y, rotulo: () => 'Conversar', usa: conversa });
    else if (o.c === 'K') objetos.push({ tipo: 'poder', x, y, rotulo: () => !dados.poder && 'Pegar o badalo', usa: pegaPoder });
    else if (o.c === 'H' && !dados.vida) objetos.push({ tipo: 'vida', x, y, rotulo: () => !dados.vida && 'Pegar', usa() { dados.vida = true; this.fora = true; j.vida = ++dados.vidaMax; clarao = .5; Som.toca('poder'); avisa('Sinete de barro: uma vida a mais'); salvar(); } });
  });
  if (dados.eco?.sala === s.id) inimigos.push(cria('eco', dados.eco.x + 9, dados.eco.y - 4, 'eco'));
}
function entra(id, porta, noBanco) {
  sala = SALAS[id]; sala.trancada = false; sala.g = sala.g0.map((l, y) => l.map((v, x) => v === 'T' && dados.taipas.includes(`${id}:${x},${y}`) ? '.' : v));
  const p = sala.portas[porta];
  if (p) { const dir = p.x === 0 ? 1 : -1; j.x = (p.x + .5 + dir * 1.5) * T - j.w / 2; j.y = (p.y1 + 1) * T - j.h; j.face = dir; j.vx = dir * 130; j.vy = 0; j.tRepique = 0; }
  else { const o = sala.itens.find(o => o.c === (noBanco && id !== 'poco' ? 'N' : id === 'poco' ? 'P' : 'N')); j.x = o.x - j.w / 2; j.y = o.y - j.h; j.vx = j.vy = 0; j.sentado = o.c === 'N'; }
  j.seguro = { x: j.x, y: j.y }; j.noChao = true; povoa(); prendeFita(); lascas = [];
  if (!dados.vistas.includes(id)) dados.vistas.push(id);
  cartela = { t: 0, a: sala.nome }; arte = arteDaSala(id, sala, escArte); miraCam(1); salvar();
}
const prendeFita = () => { j.fita = Array.from({ length: 7 }, (_, i) => ({ x: cx(j) - j.face * (6 + i * 3), y: j.y + 12, px: cx(j) - j.face * (6 + i * 3), py: j.y + 12 })); };
const transita = (meio, dur = .3) => { trans = { t: 0, dur, meio }; };
const avisa = t => { aviso = { t: 2.8, texto: t }; };

/* ---------- Simulação ---------- */
function passo(dt) {
  if (trans) { trans.t += dt; if (trans.meio && trans.t >= trans.dur) { const m = trans.meio; trans.meio = null; m(); } if (trans?.t >= trans?.dur * 2) trans = null; if (trans?.meio) return; }
  if (congela > 0) { congela -= dt; return; }
  relogio += dt; dados.tempo += dt;
  passoJogador(dt);
  for (const e of inimigos) {
    if (e.fora) continue;
    e.tDor -= dt; e.tEst += dt; if (!e.m.voa) e.vy = Math.min(e.vy + 1700 * dt, 700);
    mover(sala, e, dt); if (e.m.voa) { if (e.bateu) e.vx *= -.4; if (e.teto || e.noChao) e.vy *= -.4; }
    const p = e.m.estados[e.estado].passo(e, dt); if (p && !e.fora) muda(e, p);
  }
  for (const t of tiros) {
    t.t -= dt; if (t.t <= 0) t.fora = true; if (t.espera > 0) { t.espera -= dt; continue; }
    if (t.tipo === 'sino') { t.vy = Math.min(t.vy + 1300 * dt, 560); t.y += t.vy * dt; if (solido(sala, Math.floor(cx(t) / T), Math.floor((t.y + t.h) / T))) { t.fora = true; solta(cx(t), t.y + t.h, 8, ['#c79b50', TINTA], 190, .4); Som.toca('pedra'); } }
    else { t.x += t.vx * dt; if (solido(sala, Math.floor((t.vx > 0 ? t.x + t.w : t.x) / T), Math.floor(cy(t) / T))) { t.fora = true; solta(cx(t), cy(t), 6, [CREME], 140, .3); } }
    if (t.tipo === 'onda') { for (const e of inimigos) if (!e.fora && !t.acertos.has(e) && e.estado !== 'cai' && toca(t, e)) { t.acertos.add(e); fere(e, 3, Math.sign(t.vx)); } }
    else if (j.morto <= 0 && j.tInv <= 0 && toca(t, j, 4)) feridoPor(cx(t));
  }
  for (const b of buzios) {
    b.t += dt; const dx = cx(j) - b.x, dy = cy(j) - b.y, d = Math.hypot(dx, dy);
    if (b.t > .45 && d < 86 && j.morto <= 0) { b.x += dx / d * 330 * dt; b.y += dy / d * 330 * dt; if (d < 18) { b.fora = true; dados.buzios++; Som.toca('buzio'); } }
    else { b.vy += 900 * dt; const q = b.vy; mover(sala, b, dt); if (b.bateu) b.vx *= -.5; if (b.noChao) { b.vy = q > 90 ? -q * .4 : 0; b.vx *= .8; } }
  }
  for (const l of lascas) { l.t -= dt; l.vy += l.g * dt; l.x += l.vx * dt; l.y += l.vy * dt; l.a += dt * 6; }
  inimigos = inimigos.filter(e => !e.fora); objetos = objetos.filter(o => !o.fora); tiros = tiros.filter(t => !t.fora); buzios = buzios.filter(b => !b.fora); lascas = lascas.filter(l => l.t > 0);
  passoFita(dt); miraCam(1 - Math.exp(-dt * 6)); tremor = Math.max(0, tremor - dt * 26); Som.ambiente(dt);
}
function passoFita(dt) {
  const f = j.fita; if (!f.length) return; const seg = dados.fita ? 7.5 : 4.6;
  f[0].x = cx(j) - j.face * 7; f[0].y = j.y + j.h - 11;
  for (let i = 1; i < f.length; i++) { const p = f[i], vx = (p.x - p.px) * .965, vy = (p.y - p.py) * .965; p.px = p.x; p.py = p.y; p.x += vx + Math.sin(relogio * 5 + i) * .012 - j.face * .018; p.y += vy + 260 * dt * dt; }
  for (let k = 0; k < 4; k++) for (let i = 1; i < f.length; i++) { const a = f[i - 1], b = f[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, m = (d - seg) / d; if (i === 1) { b.x -= dx * m; b.y -= dy * m; } else { a.x += dx * m / 2; a.y += dy * m / 2; b.x -= dx * m / 2; b.y -= dy * m / 2; } }
  for (const p of f) p.y = Math.min(p.y, j.noChao ? j.y + j.h - 2 : 1e9);
}
function miraCam(k) {
  const W = sala.w * T, H = sala.h * T, x = W <= VW ? (W - VW) / 2 : lim(cx(j) + j.face * 46 - VW / 2, 0, W - VW), deitado = toque && innerWidth > innerHeight, // no celular deitado os botões cobrem a base da tela: a câmera desce
    y = H <= VH && !deitado ? (H - VH) / 2 : lim(cy(j) - VH * (deitado ? .42 : .54), 0, Math.max(0, H - VH) + (deitado ? 72 : 0));
  cam.x += (x - cam.x) * k; cam.y += (y - cam.y) * k;
}

/* ---------- Entrada ---------- */
const TECLAS = { ArrowLeft: 'esq', KeyA: 'esq', ArrowRight: 'dir', KeyD: 'dir', ArrowUp: 'cima', KeyW: 'cima', ArrowDown: 'baixo', KeyS: 'baixo', KeyZ: 'pulo', Space: 'pulo', KeyX: 'golpe', KeyJ: 'golpe', KeyC: 'repique', KeyK: 'repique', ShiftLeft: 'repique', KeyV: 'eco', KeyL: 'eco', KeyM: 'mapa', Tab: 'mapa', Escape: 'pausa', KeyP: 'pausa', KeyF: 'estados', KeyN: 'som' };
const seguro = {}, apertou = {};
function lerEntrada() { const i = { ...seguro, puloP: apertou.pulo, golpeP: apertou.golpe, repiqueP: apertou.repique, ecoP: apertou.eco, cimaP: apertou.cima }; for (const k in apertou) delete apertou[k]; return i; }
function aperta(a) {
  if (a === 'som') return botaoSom();
  if (modo === 'fala') { if (['golpe', 'pulo', 'cima'].includes(a)) avanca(); return; }
  if (a === 'pausa') { if (modo === 'jogo') pausa(); else if (modo === 'pausa' || modo === 'mapa') volta(); return; }
  if (a === 'mapa') { if (modo === 'jogo') { modo = 'mapa'; solta_(); } else if (modo === 'mapa') volta(); return; }
  if (a === 'estados') { estados = !estados; return; }
  if (modo === 'jogo') { seguro[a] = true; apertou[a] = true; }
}
const solta_ = () => { for (const k in seguro) delete seguro[k]; for (const k in apertou) delete apertou[k]; };
addEventListener('keydown', e => {
  const a = TECLAS[e.code]; if (!a || e.ctrlKey || e.metaKey || e.altKey) return;
  const noBotao = e.target.closest?.('button') && modo !== 'jogo' && modo !== 'mapa';
  if (noBotao && (a === 'pulo' && e.code === 'Space')) return;
  if (modo === 'titulo' || modo === 'fim') { if (a === 'mapa') return; if (['golpe', 'pulo'].includes(a) && !e.repeat) { e.preventDefault(); document.querySelector('.tela:not([hidden]) button')?.click(); } return; }
  if (modo === 'pausa' && a === 'mapa') return;
  if (modo === 'fala' && (a === 'esq' || a === 'dir')) { const b = [...$('fala-op').children]; if (b.length) b[(b.indexOf(document.activeElement) + 1) % b.length].focus(); }
  e.preventDefault(); if (!e.repeat) aperta(a);
});
addEventListener('keyup', e => { const a = TECLAS[e.code]; if (a) delete seguro[a]; });
addEventListener('blur', () => { solta_(); if (modo === 'jogo') pausa(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && modo === 'jogo') pausa(); });

/* ---------- Telas em HTML ---------- */
const $ = id => document.getElementById(id);
const mostra = id => { document.body.classList.toggle('joga', !id); document.querySelectorAll('.tela').forEach(t => { t.hidden = t.id !== id; }); const b = id && document.querySelector(`#${id} button`); b?.focus({ preventScroll: true }); };
function pausa() { modo = 'pausa'; solta_(); $('pausa-tudo').textContent = `${sala.nome}, ${percurso()}% do percurso`; mostra('pausa'); }
function volta() { modo = 'jogo'; solta_(); mostra(null); $('tela').focus({ preventScroll: true }); }
let fila = [], opcoes = null;
function falar(l, op = null) { fila = l.slice(); opcoes = op; modo = 'fala'; solta_(); mostra('fala'); avanca(true); }
function avanca(primeira) {
  if (!primeira && $('fala-op').children.length) { const b = document.activeElement; if (b?.parentNode === $('fala-op')) b.click(); else $('fala-op').firstChild.focus(); return; }
  const f = fila.shift(); if (!f) return volta();
  Som.toca('fala'); $('fala-quem').textContent = f[0]; $('fala-texto').textContent = f[1]; $('fala-op').replaceChildren();
  $('fala-mais').hidden = !fila.length && !!opcoes;
  if (!fila.length && opcoes) { for (const [t, fn] of opcoes) { const b = document.createElement('button'); b.textContent = t; b.onclick = ev => { ev.stopPropagation(); $('fala-op').replaceChildren(); volta(); fn(); }; $('fala-op').append(b); } opcoes = null; $('fala-op').firstChild.focus(); }
}
$('fala').addEventListener('click', e => { if (!e.target.closest('#fala-op')) avanca(); });
function botaoSom() { const m = Som.alterna(); document.querySelectorAll('.som').forEach(b => { b.textContent = m ? 'Ligar o som' : 'Desligar o som'; }); }
function comeca(d) { Som.liga(); dados = d; mortos.clear(); j = novoJogador(); entra(d.banco ? d.sala : 'poco', null, true); volta(); }
$('continuar').onclick = () => comeca(ler() ?? novosDados());
$('novo').onclick = () => comeca(novosDados());
$('voltar').onclick = volta;
$('ver-estados').onclick = () => { estados = !estados; $('ver-estados').textContent = estados ? 'Esconder os estados' : 'Ver os estados'; };
$('sair').onclick = () => { salvar(); abreTitulo(); };
$('fim-seguir').onclick = () => { transita(() => entra('adro', null, true)); volta(); };
$('fim-novo').onclick = () => comeca(novosDados());
document.querySelectorAll('.som').forEach(b => { b.onclick = botaoSom; });
$('cheia').onclick = () => { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(); p?.catch?.(() => {}); };
function abreTitulo() {
  modo = 'titulo'; const d = ler(); $('continuar').hidden = !d; $('novo').textContent = d ? 'Recomeçar' : 'Descer';
  const g = dados; dados = novosDados(); j = novoJogador(); entraVitrine(); dados = g; mostra('titulo'); (d ? $('continuar') : $('novo')).focus({ preventScroll: true });
}
function entraVitrine() { sala = SALAS.largo; sala.g = sala.g0.map(l => [...l]); povoa(); inimigos = []; j.x = 12.5 * T; j.y = 15 * T - j.h; j.x = 21 * T; j.noChao = true; j.fita = []; prendeFita(); arte = arteDaSala('largo', sala, escArte); cartela = aviso = trans = null; cam.x = 9 * T; cam.y = 6 * T; }

for (const b of document.querySelectorAll('#toque button')) {
  const a = b.dataset.a, sai = () => { delete seguro[a]; b.classList.remove('on'); };
  b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture?.(e.pointerId); b.classList.add('on'); aperta(a); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, sai);
}

/* ---------- Desenho ---------- */
const cv = $('tela'), c = cv.getContext('2d'); let E = 1, escArte = 1.5, telaMapa = null;
function ajusta() {
  const r = cv.getBoundingClientRect(), w = Math.round(lim(r.width * (window.devicePixelRatio || 1), 480, 1920)); if (cv.width === w && arte) return;
  cv.width = w; cv.height = Math.round(w * 9 / 16); E = w / VW; const n = E > 1.6 ? 2 : E > 1.1 ? 1.5 : 1; if (n !== escArte || !arte) { escArte = n; arte = arteDaSala(sala.id, sala, n); }
}
new ResizeObserver(ajusta).observe(cv);

function texto(t, x, y, tam, cor, al = 'center', borda = 4) { c.font = `${tam}px ${FONTE}`; c.textAlign = al; c.textBaseline = 'alphabetic'; if (borda) { c.strokeStyle = TINTA; c.lineWidth = borda; c.lineJoin = 'round'; c.strokeText(t, x, y); } c.fillStyle = cor; c.fillText(t, x, y); }

function desenha() {
  const s = sala, tm = TEMAS[s.tema], t = relogio, sx = tremor ? Math.sin(relogio * 91 + congela * 400) * tremor * .5 : 0, sy = tremor ? Math.cos(relogio * 77 + congela * 300) * tremor * .4 : 0, X = cam.x + sx, Y = cam.y + sy;
  c.setTransform(E, 0, 0, E, 0, 0); c.imageSmoothingEnabled = true; c.drawImage(arte.ceu, 0, 0, VW, VH);
  if (s.tema !== 'barro') for (let i = 0; i < 4; i++) { c.globalAlpha = .1 + .05 * Math.sin(t * .5 + i * 1.7); const x = 110 + i * 190 - X * .08 % 190; forma(c, tm.corte, p => { p.moveTo(x, -5); p.lineTo(x + 46 + i * 9, -5); p.lineTo(x - 70, VH); p.lineTo(x - 190, VH); }); c.globalAlpha = 1; }
  for (const k of arte.camadas) c.drawImage(k.cv, -Math.max(0, cam.x) * k.p - sx * k.p - 6, s.h * T <= VH ? 0 : -cam.y * k.p - sy * k.p);
  c.save(); c.translate(-X, -Y);
  // luz nas saídas: o olho acha a porta sem seta
  for (const p in s.portas) { const q = s.portas[p]; if (!s.trancada) halo(c, q.x ? (q.x + 1) * T : 0, (q.y0 + q.y1 + 1) / 2 * T, 120, .85); }
  for (const [px, py, txt] of s.placas ?? []) { c.font = `17px ${FONTE}`; const w = c.measureText(txt).width + 22, x = px * T, y = py * T; risco(c, x, y, x, y - 60, tm.tinta, 6); forma(c, tm.corte, p => p.roundRect(x - w / 2, y - 88, w, 30, 3), tm.tinta, 2.6); texto(txt, x, y - 67, 17, TINTA, 'center', 0); }
  for (const o of objetos) { c.save(); c.translate(o.x, o.y); OBJETO[o.tipo](c, o, t, tm); c.restore(); }
  // Além das bordas o terreno continua em tinta chapada.
  c.fillStyle = tm.tinta; if (Y < 0) c.fillRect(X, Y, VW, -Y + 1); if (Y + VH > s.h * T) c.fillRect(X, s.h * T - 1, VW, Y + VH - s.h * T + 2);
  { const vx = Math.max(0, X), vy = Math.max(0, Y), w = Math.min(VW, s.w * T - vx), h = Math.min(VH, s.h * T - vy); c.drawImage(arte.terreno, vx * escArte, vy * escArte, w * escArte, h * escArte, vx, vy, w, h); }
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const v = s.g[y][x]; if (v === 'T') desTaipa(c, x, y, s); else if (s.trancada && LETRAS.includes(v)) for (const d of [6, 20]) risco(c, x * T + d, y * T, x * T + d, y * T + T, '#c79b50', 5); }
  for (const e of inimigos) { c.save(); c.translate(cx(e), e.y + e.h); c.scale(e.face, 1); DESENHO[e.tipo](c, e, t); c.restore(); c.globalAlpha = 1; }
  if (j.morto <= 0) { desFita(c, j.fita, RUBRO); desSininho(c, j, t); desGolpe(c, j); }
  for (const q of tiros) {
    if (q.tipo === 'onda') { c.globalAlpha = Math.min(1, q.t * 3); for (let i = 0; i < 3; i++) forma(c, null, p => p.ellipse(cx(q) - Math.sign(q.vx) * i * 11, cy(q), 9, 20 - i * 4, 0, q.vx > 0 ? -1.4 : 1.74, q.vx > 0 ? 1.4 : 4.54), i ? '#ffe9a8' : CREME, 5 - i); c.globalAlpha = 1; }
    else if (q.tipo === 'choque') { const b = q.y + q.h, d = Math.sign(q.vx); forma(c, CREME, p => { p.moveTo(cx(q) - d * 26, b); p.quadraticCurveTo(cx(q) - d * 4, b - 10, cx(q) + d * 4, b - 33 - Math.sin(t * 30) * 3); p.quadraticCurveTo(cx(q) + d * 17, b - 14, cx(q) + d * 13, b); }, TINTA, 2.6); c.fillStyle = RUBRO; goiva(c, cx(q) + d * 3, b - 11, 15, 1.4, 2); }
    else if (q.espera > 0) { c.globalAlpha = .55 + Math.sin(t * 28) * .25; risco(c, cx(q), T, cx(q), (s.h - 3) * T, CREME, 1.5); bola(c, cx(q), (s.h - 3) * T - 2, 15, 4, null, RUBRO, 2.5); c.globalAlpha = 1; }
    else { c.save(); c.translate(cx(q), q.y + q.h); forma(c, '#c79b50', p => perfilSino(p, 14, 26), TINTA, 2.6); risco(c, -9, -7, 9, -7, TINTA, 2); c.restore(); }
  }
  for (const b of buzios) { bola(c, b.x + 4, b.y + 4, 5, 3.8, CREME, TINTA, 1.8); risco(c, b.x + 1.5, b.y + 4, b.x + 6.5, b.y + 4, RUBRO, 1.3); }
  for (const l of lascas) { c.globalAlpha = Math.min(1, l.t / l.d * 1.6); c.fillStyle = l.cor; goiva(c, l.x, l.y, l.r * 3, l.a, l.r * .75); } c.globalAlpha = 1;
  if (!calmo) for (let i = 0; i < 26; i++) { const mx = ((i * 197.3 + Math.sin(t * .4 + i) * 30) % VW + VW - X * .9 % VW + VW) % VW + X, my = ((i * 91.7 + (s.tema === 'barro' ? t * 13 : -t * (9 + i % 5 * 3))) % VH + VH * 3 - Y * .9 % VH) % VH + Y; c.globalAlpha = .24 + (i % 4) * .1; bola(c, mx, my, 1 + i % 3 * .7, null, tm.corte); } c.globalAlpha = 1;
  if (perto && modo === 'jogo') { const r = perto.rotulo(); if (r) texto(`${tecla.cima}  ${r}`, perto.x, perto.y - (perto.tipo === 'corda' ? 60 : 84), 20, CREME); }
  if (estados) desEstados();
  c.restore();
  c.globalAlpha = .93; c.drawImage(arte.frente, -Math.max(0, cam.x) * arte.pf, 0, arte.frente.width * 5, VH); c.globalAlpha = 1;
  const v = vinheta(tm.sombra), lx = cx(j) - X, ly = cy(j) - Y, R = 640; c.drawImage(v, lx - R, ly - R, R * 2, R * 2);
  c.fillStyle = `rgba(${tm.sombra},.72)`; if (lx - R > 0) c.fillRect(0, 0, lx - R, VH); if (lx + R < VW) c.fillRect(lx + R, 0, VW - lx - R, VH);
  if (modo !== 'titulo' && modo !== 'fim') placar();
  if (clarao > 0) { c.globalAlpha = Math.min(1, clarao); c.fillStyle = CREME; c.fillRect(0, 0, VW, VH); c.globalAlpha = 1; }
  if (trans) { c.globalAlpha = 1 - Math.abs(1 - trans.t / trans.dur); c.fillStyle = tm.tinta; c.fillRect(0, 0, VW, VH); c.globalAlpha = 1; }
  if (modo === 'mapa') desMapa();
}
function placar() {
  // O sino grande enche de eco; os pequenos são a vida.
  c.save(); c.translate(38, 56); forma(c, null, p => p.arc(0, -43, 5, 0, 7), TINTA, 7); forma(c, null, p => p.arc(0, -43, 5, 0, 7), CREME, 2.5); forma(c, '#2b3b3a', p => perfilSino(p, 24, 38), TINTA, 6);
  c.save(); c.beginPath(); perfilSino(c, 24, 38); c.clip(); const n = 5 - j.eco / 9 * 45; c.fillStyle = j.eco >= 3 ? '#ffe9a8' : '#a9a184'; c.beginPath(); c.moveTo(-30, 12); c.lineTo(-30, n); for (let x = -30; x <= 30; x += 6) c.lineTo(x, n + Math.sin(relogio * 4 + x * .2) * (j.eco && j.eco < 9 ? 1.6 : 0)); c.lineTo(30, 12); c.fill(); c.restore();
  forma(c, null, p => perfilSino(p, 24, 38), CREME, 2.4); c.restore();
  for (let i = 0; i < dados.vidaMax; i++) { c.save(); c.translate(82 + i * 25, 37); const cheia = i < j.vida; forma(c, cheia ? CREME : 'rgba(16,25,27,.55)', p => perfilSino(p, 9, 17), TINTA, 4); forma(c, cheia ? CREME : null, p => perfilSino(p, 9, 17), cheia ? null : 'rgba(246,236,210,.55)', 1.5); if (cheia) risco(c, -6, -4, 6, -4, RUBRO, 2); c.restore(); }
  bola(c, 82, 55, 7, 5.4, CREME, TINTA, 2.4); risco(c, 78.5, 55, 85.5, 55, RUBRO, 1.6); texto(dados.buzios, 95, 61, 18, CREME, 'left');
  if (cartela) { const k = cartela.t, a = Math.min(1, k * 2.5, (3 - k) * 1.4); if (a > 0) { c.globalAlpha = a; texto(cartela.a, VW / 2, cartela.b ? 152 : 128, cartela.b ? 62 : 46, CREME, 'center', 8); if (cartela.b) texto(cartela.b, VW / 2, 180, 21, CREME); c.globalAlpha = 1; } }
  if (aviso) { c.globalAlpha = Math.min(1, aviso.t * 2); texto(aviso.texto, VW / 2, VH - 34, 20, CREME, 'center', 5); c.globalAlpha = 1; }
}
function desEstados() {
  const cx0 = (e, n, cor) => { c.strokeStyle = cor; c.lineWidth = 1.5; c.strokeRect(e.x, e.y, e.w, e.h); texto(n, cx(e), e.y - 9, 15, cor, 'center', 3.5); };
  for (const e of inimigos) cx0(e, `${e.estado} ${e.tEst.toFixed(1)}s  ♥${e.vida}`, '#ffd67a');
  const q = j.curando ? 'curando' : j.tRepique > 0 ? 'repique' : j.tGolpe > 0 ? 'golpe ' + j.dirGolpe : j.tEmpurra > 0 ? 'empurrado' : !j.noChao ? j.vy < 0 ? 'sobe' : 'cai' : Math.abs(j.vx) > 20 ? 'corre' : 'parado';
  cx0(j, q, '#bff5e2'); if (j.tGolpe > .1) { const g = caixaGolpe(); c.strokeStyle = RUBRO; c.strokeRect(g.x, g.y, g.w, g.h); } for (const t of tiros) { c.strokeStyle = RUBRO; c.strokeRect(t.x, t.y, t.w, t.h); }
}
function desMapa() {
  c.fillStyle = 'rgba(16,25,27,.93)'; c.fillRect(0, 0, VW, VH);
  const v = dados.vistas.map(i => SALAS[i]), x0 = Math.min(...v.map(s => s.gx)), y0 = Math.min(...v.map(s => s.gy)), x1 = Math.max(...v.map(s => s.gx + s.w)), y1 = Math.max(...v.map(s => s.gy + s.h)), k = Math.min(680 / (x1 - x0), 270 / (y1 - y0), 8), ox = (VW - (x1 - x0) * k) / 2 - x0 * k, oy = 236 - (y1 + y0) / 2 * k;
  texto('Mapa da vila', VW / 2, 52, 36, CREME, 'center', 0);
  for (const s of v) {
    const certo = dados.mapa.includes(s.id); c.fillStyle = certo ? TEMAS[s.tema].cam[0] : 'rgba(246,236,210,.16)';
    c.beginPath(); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.g0[y][x] !== '#') c.rect(ox + (s.gx + x) * k - .3, oy + (s.gy + y) * k - .3, k + .6, k + .6);
    c.fill();
    if (certo) { const b = s.itens.find(o => o.c === 'N'); if (b) { c.save(); c.translate(ox + s.gx * k + b.x / T * k, oy + s.gy * k + b.y / T * k); forma(c, CREME, p => perfilSino(p, 6, 11), TINTA, 2); c.restore(); } }
  }
  const e = dados.eco; if (e) { const s = SALAS[e.sala]; bola(c, ox + (s.gx + e.x / T) * k, oy + (s.gy + e.y / T) * k - 5, 5, 5, '#2f6f74', CREME, 2); }
  bola(c, ox + (sala.gx + cx(j) / T) * k, oy + (sala.gy + cy(j) / T) * k, 5 + Math.sin(performance.now() / 180), null, RUBRO, CREME, 2);
  texto(sala.nome + (dados.mapa.includes(sala.id) ? '' : ': descanse num banco para firmar no mapa'), VW / 2, VH - 32, 19, CREME, 'center', 0);
}

let ult = 0, acum = 0;
function quadro(ms) {
  requestAnimationFrame(quadro); const dt = Math.min(.05, (ms - ult) / 1000 || 0); ult = ms;
  if (modo === 'jogo') { acum += dt; while (acum >= PASSO) { passo(PASSO); acum -= PASSO; if (modo !== 'jogo') { acum = 0; break; } } if (cartela && (cartela.t += dt) > 3) cartela = null; if (aviso && (aviso.t -= dt) < 0) aviso = null; }
  else if (modo === 'titulo' || modo === 'fim' || modo === 'fala') { relogio += dt; if (modo === 'titulo') { cam.x = 9 * T + (calmo ? 0 : Math.sin(relogio * .16) * 90); passoFita(PASSO * 2); } if (modo === 'fim') tremor = Math.max(0, tremor - dt * 8); }
  clarao = Math.max(0, clarao - dt * .7); desenha();
}
const quente = window.claude?.hot;
function inicia(g) { ajusta(); if (g?.dados && g.jogando) { dados = { ...novosDados(), ...g.dados }; salvar(); } abreTitulo(); document.fonts?.load?.(`20px ${FONTE}`).catch(() => {}); requestAnimationFrame(quadro); }
quente?.snapshot?.(() => ({ dados, jogando: modo !== 'titulo' }));
if (quente?.ready) quente.ready(inicia); else inicia(quente?.data);
