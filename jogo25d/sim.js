// Regras do jogo, sem nada de desenho: roda igual no navegador e no Node (testes/robo.js).
// Tudo vive num plano (s = distância ao longo do caminho, y = altura). O 3D é só apresentação.
// Inimigos e obstáculos são funções do tempo, então uma partida pode ser copiada e simulada à frente.
(function (root) {
'use strict';
const DT = 1 / 60, R = .35, ALT = 1.35;
const F = { correr: 8.6, grav: 40, pulo: 15.6, plana: -2.3, rabo: .34 };
// fases escuras (L.escuro): a luz do Caju é combustível. O clarão custa um quarto dela.
const LUZ = { max: 100, ini: 50, custo: 25, vaga: 6, gasta: 2, raio: 9.5, ponte: 8, gelo: 4, cega: 5, breu: 4 };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const frac = v => v - Math.floor(v);

/* ---------- construção de fases ---------- */
function Fase(cfg) {
  const L = Object.assign({ chaos: [], caixas: [], molas: [], flores: [], trilhos: [], espinhos: [], lasers: [], pendulos: [], prensas: [],
    farois: [], abrigos: [], ventos: [], cacas: [], quedas: [], inimigos: [], luzes: [], sementes: [], marcos: [], zonas: [], dicas: [], fim: 0 }, cfg);
  let c = 0, h = 0;
  const A = {
    L, get c() { return c }, get h() { return h },
    ir(s, y) { c = s; if (y !== undefined) h = y },
    // chão de comprimento n, subindo dy; onda = ondulação do relevo
    chao(n, dy = 0, onda = 0, mais) {
      const pts = [], k = Math.max(1, Math.ceil(n / 1.5));
      for (let i = 0; i <= k; i++) { const u = i / k, e = u * u * (3 - 2 * u); pts.push(h + dy * e + onda * Math.sin(u * Math.PI * 2) * Math.sin(u * Math.PI)) }
      const g = Object.assign({ s0: c, s1: c + n, pts, k, base: -30 }, mais); L.chaos.push(g); c += n; h += dy; return g },
    vao(n) { c += n }, sobe(dy) { h += dy },
    caixa(ds, y, w, alt, tipo, mais) { const b = Object.assign({ s: c + ds, y: h + y, w, h: alt, tipo, ow: alt < .7 }, mais); L.caixas.push(b); return b },
    luz(ds, y) { L.luzes.push({ s: c + ds, y: h + y }) },
    linha(ds, y, n, passo = 1.1) { for (let i = 0; i < n; i++) A.luz(ds + i * passo, y) },
    arco(ds, y, w, alt, n) { for (let i = 0; i < n; i++) { const u = i / (n - 1); A.luz(ds + w * u, y + 4 * alt * u * (1 - u)) } },
    semente(ds, y) { L.sementes.push({ s: c + ds, y: h + y }) },
    mola(ds, y = 0, v = 22) { L.molas.push({ s: c + ds, y: h + y, v }) },
    flor(ds, y, ate, yate, d, dur = 1.7) { L.flores.push({ s: c + ds, y: h + y, s2: c + ate, y2: h + yate, d, dur }) },
    trilho(a, ya, b, yb) { L.trilhos.push({ s0: c + a, y0: h + ya, s1: c + b, y1: h + yb }) },
    espinho(a, b, y = 0) { L.espinhos.push({ s0: c + a, s1: c + b, y: h + y }) },
    laser(ds, y0, y1, per, on, fase = 0) { L.lasers.push({ s: c + ds, y0: h + y0, y1: h + y1, per, on, fase }) },
    pendulo(ds, y, comp, amp, per, fase = 0, r = .75) { L.pendulos.push({ s: c + ds, y: h + y, comp, amp, per, fase, r }) },
    prensa(ds, w, abre, per, fase = 0) { L.prensas.push({ s: c + ds, w, y: h, abre, per, fase }) },
    farol(ds, amp, per, fase = 0, w = 1.7) { L.farois.push({ s: c + ds, y: h, amp, per, fase, w }) },
    abrigo(a, b) { L.abrigos.push({ s0: c + a, s1: c + b, y: h }) },
    bicho(tipo, ds, y = 0, amp = 2, per = 4, fase = 0) { L.inimigos.push({ tipo, s: c + ds, y: h + y, amp, per, fase }) },
    vento(a, b, y0, y1, f = 8) { L.ventos.push({ s0: c + a, s1: c + b, y0: h + y0, y1: h + y1, f }) },
    caca(a, b, v, folga = 12) { L.cacas.push({ s0: c + a, s1: c + b, v, folga }) },
    ponte(ds, y, w = 2.8) { return A.caixa(ds, y, w, .3, 'luz') }, // só existe depois de um clarão
    porta(ds, alt = 6) { return A.caixa(ds, alt, .9, alt, 'porta') }, // abre com um clarão e fica aberta
    queda(ds, y, per, fase = 0) { L.quedas.push({ s: c + ds, y: h + y, y0: h, per, fase }) },
    marco(ds = 0) { L.marcos.push({ s: c + ds, y: h }) },
    zona(a, b, dist, dy = 0) { L.zonas.push({ s0: c + a, s1: c + b, dist, dy }) },
    dica(ds, id) { L.dicas.push({ s: c + ds, id }) },
    fim(ds) { L.fim = c + ds; L.fimY = h }
  };
  return A;
}
function alturaChao(g, s) {
  const u = clamp((s - g.s0) / (g.s1 - g.s0), 0, 1) * g.k, i = Math.min(g.k - 1, Math.floor(u));
  return g.pts[i] + (g.pts[i + 1] - g.pts[i]) * (u - i);
}
/* ---------- posições em função do tempo ---------- */
function caixaEm(b, t, S, i) {
  let s = b.s, y = b.y;
  if (b.mv) { const a = Math.sin((t / b.mv[2] + (b.mv[3] || 0)) * Math.PI * 2); s += b.mv[0] * a; y += b.mv[1] * a }
  if (b.tipo === 'cai' && S && S.cai[i] > 0) { const q = S.t - S.cai[i] - .55; if (q > 0) y -= q > 3 ? 999 : 20 * q * q }
  if (S && (b.tipo === 'luz' ? !(S.ace[i] > t) : b.tipo === 'porta' && S.ace[i] > 0)) y -= 999;
  return [s, y];
}
// chão mais próximo de s e nível da água: mínimo e média com o mesmo raio, então a água nunca passa do chão
const altMed = (L, s) => { let b = 1e9, y = 0; for (const g of L.chaos) { const q = s < g.s0 ? g.s0 - s : s > g.s1 ? s - g.s1 : 0; if (q < b) { b = q; y = alturaChao(g, clamp(s, g.s0, g.s1)) } } return y };
function aguaEm(L, s) {
  if (!L.nivel) { const n = Math.ceil((L.fim + 500) / 2), bs = Array.from({ length: n + 1 }, (_, i) => { let y = 1e9; for (let q = -19; q <= 19; q += 1.9) y = Math.min(y, altMed(L, i * 2 - 250 + q)); return y - 7.6 }); L.nivel = bs.map((_, i) => { let a = 0; for (let j = -9; j <= 9; j++) a += bs[clamp(i + j, 0, n)]; return a / 19 }) }
  return L.nivel[clamp(Math.round((s + 250) / 2), 0, L.nivel.length - 1)];
}
// relógio próprio de cada inimigo: para enquanto ele está congelado e depois segue atrasado
const tempoDe = (S, i, t) => S.gel[i] > t ? S.gel0[i] : t - S.atr[i];
const VOA = { drone: 1, escaravelho: 1 }, DURO = { espinho: 1, anubis: 1, viking: 1 }; // DURO: não dá para pisar, só rabada
const ARMA = { anubis: 2.8, viking: 3.6, cobra: 2.6 }; // segundos entre ataques
function bichoEm(e, t) {
  const a = (t / e.per + e.fase) * Math.PI * 2;
  if (VOA[e.tipo]) return [e.s + Math.sin(a) * e.amp, e.y + 1.5 + Math.sin(a * 2) * .35, Math.cos(a)];
  if (e.tipo === 'cobra') return [e.s, e.y, -1];
  if (e.tipo === 'corvo') return [e.s + Math.sin(a) * e.amp, e.y + 1.1 + 2.1 * Math.pow(Math.cos(a * 1.5), 2), Math.cos(a)];
  if (e.tipo === 'salta' || e.tipo === 'lobo') return [e.s + Math.sin(a) * e.amp, e.y + Math.abs(Math.sin(a * 3)) * 1.1, Math.cos(a)];
  return [e.s + Math.sin(a) * e.amp, e.y, Math.cos(a)];
}
// Ataque armado: devolve {av: 0..1 aviso, s, y, r} e só fere quando r > 0.
function golpeEm(e, t) {
  const c = ARMA[e.tipo]; if (!c) return null; const q = t / c + e.fase, u = frac(q), g = { av: u > .8 ? (u - .8) / .2 : 0, s: 0, y: 0, r: 0, u };
  if (e.tipo === 'anubis') { if (u < .2) { const [s, y, d] = bichoEm(e, t), k = Math.sin(u / .2 * Math.PI); g.s = s + (d > 0 ? 1 : -1) * (.7 + 1.5 * k); g.y = y + 1; g.r = k > .35 ? .42 : 0; g.k = k } return g }
  const t0 = (Math.floor(q) - e.fase) * c, [s, y, d] = bichoEm(e, t0), sg = d > 0 ? 1 : -1;
  if (e.tipo === 'viking' && u < .52) { const k = u / .52; g.s = s + sg * (.6 + 6.2 * Math.sin(k * Math.PI)); g.y = y + 1.05; g.r = .5 }
  if (e.tipo === 'cobra' && u < .5) { const k = u / .5; g.s = s - .6 - 8 * k; g.y = y + 1.25 + 1.5 * Math.sin(k * Math.PI) - 1.1 * k * k; g.r = .36 }
  return g;
}
const quedaEm = (p, t) => { const u = frac(t / p.per + p.fase); if (u < .55) return [p.y, 0]; if (u < .72) return [p.y, 1]; const q = (u - .72) * p.per; return [p.y - 19 * q * q, 2] }; // [altura, estado]
function penduloEm(p, t) { const a = p.amp * Math.sin((t / p.per + p.fase) * Math.PI * 2); return [p.s + Math.sin(a) * p.comp, p.y - Math.cos(a) * p.comp, a] }
function prensaEm(p, t) { // altura da base da prensa acima do chão
  const u = frac(t / p.per + p.fase);
  if (u < .5) return p.abre; if (u < .62) return p.abre + Math.sin(u * 400) * .05;
  if (u < .66) return p.abre * (1 - (u - .62) / .04); if (u < .78) return 0;
  return p.abre * (u - .78) / .22;
}
const farolEm = (f, t) => f.s + Math.sin((t / f.per + f.fase) * Math.PI * 2) * f.amp;
const laserLigado = (l, t) => frac(t / l.per + l.fase) < l.on;

/* ---------- estado ---------- */
function novo(L, marco = 0) {
  const m = L.marcos[marco];
  const S = { L, t: 0, ev: [], pego: new Uint8Array(L.luzes.length), sem: new Uint8Array(L.sementes.length), morto: new Uint8Array(L.inimigos.length),
    cai: new Float32Array(L.caixas.length), n: 0, marco, tombos: 0, cac: -1, cs: 0, afu: 0, piso: '', cb: 0, cbt: 0, cbm: 0, hpM: 4, ima: 0, venceu: 0, boss: null,
    s: m.s, y: m.y, d: 0, vs: 0, vy: 0, dir: 1, chao: true, coy: 0, buf: 0, segura: false, plana: false, par: 0, trava: 0,
    chama: L.escuro ? LUZ.ini : 0, lcd: 0, breu: 0, usos: 0, ace: new Float64Array(L.caixas.length), gel: new Float64Array(L.inimigos.length), gel0: new Float64Array(L.inimigos.length), atr: new Float64Array(L.inimigos.length), ceg: new Float64Array(L.farois.length),
    rabo: 0, rcd: 0, arr: 1, inv: 0, hp: 4, modo: 'n', mt: 0, mi: 0, visto: 0, sobre: -1, ig: 0 };
  if (L.chefe) S.boss = { hp: L.chefe.hp, st: 'dorme', t: 0, n: 0, alvo: 0, lado: 1, f: 1 };
  return S;
}
function copia(S) {
  const c = Object.assign({}, S); c.ev = [];
  c.pego = S.pego.slice(); c.sem = S.sem.slice(); c.morto = S.morto.slice(); c.cai = S.cai.slice(); for (const k of ['ace', 'gel', 'gel0', 'atr', 'ceg']) c[k] = S[k].slice();
  if (S.boss) c.boss = Object.assign({}, S.boss); return c;
}
// volta ao marco. Nas fases escuras os vaga-lumes do trecho voltam junto: sempre há luz para tentar de novo.
function volta(S, tudo) {
  const m = S.L.marcos[S.marco];
  Object.assign(S, { s: m.s, y: m.y, d: 0, vs: 0, vy: 0, chao: true, modo: 'n', inv: 1.5, visto: 0, rabo: 0, plana: false, par: 0, trava: 0, sobre: -1, cac: -1, afu: 0, cb: 0 });
  S.cai.fill(0); if (S.L.escuro) { S.chama = Math.max(S.chama, LUZ.ini); S.breu = 0; S.L.luzes.forEach((l, i) => { if (S.pego[i] && l.s > m.s) { S.pego[i] = 0; S.n-- } }) }
  if (tudo) S.hp = S.hpM; S.ev.push(['volta']);
  if (S.boss && S.boss.st !== 'dorme' && S.boss.hp > 0) { S.boss.st = 'espera'; S.boss.t = -.8 }
}
function fere(S, de) {
  if (S.inv > 0 || S.modo !== 'n') return;
  S.hp--; S.inv = 1.4; S.vs = (S.s < de ? -1 : 1) * 7; S.vy = 9; S.trava = .25; S.chao = false; S.rabo = 0; S.visto = 0; S.ev.push(['ai']);
  if (S.hp <= 0) morre(S);
}
function morre(S) { if (S.modo === 'x') return; S.modo = 'x'; S.mt = 0; S.tombos++; S.ev.push(['morre']) }

/* ---------- luz como combustível ---------- */
function luzes(S, I, t) {
  const L = S.L; S.lcd = Math.max(0, S.lcd - DT); S.chama = Math.max(0, S.chama - LUZ.gasta * DT);
  const m = L.marcos[S.marco]; if (S.chama < LUZ.ini && Math.abs(m.s - S.s) < 2.6 && Math.abs(m.y - S.y) < 3) S.chama = Math.min(LUZ.ini, S.chama + 22 * DT); // o lampião do marco reabastece
  if (I.luzP && S.lcd <= 0) { if (S.chama >= LUZ.custo) clarao(S, t); else { S.lcd = .3; S.ev.push(['semluz']) } }
  if (S.chama > 0) { S.breu = Math.max(0, S.breu - DT * 3); return }
  if (S.breu === 0) S.ev.push(['breu']); S.breu += DT;
  if (S.breu > LUZ.breu && S.modo === 'n') { S.breu = 0; S.chama = LUZ.custo; S.inv = 0; fere(S, S.s + S.dir) } // devolve luz para um clarão: ninguém fica preso
}
function clarao(S, t) {
  const L = S.L, y = S.y + .7; S.chama -= LUZ.custo; S.lcd = .6; S.breu = 0; S.usos++; S.ev.push(['clarao', S.s, y]);
  const acesas = [];
  L.caixas.forEach((b, i) => { if (b.tipo !== 'luz' && b.tipo !== 'porta') return;
    if (Math.max(0, Math.abs(b.s - S.s) - b.w / 2) > LUZ.raio || Math.max(0, b.y - b.h - y, y - b.y) > LUZ.raio) return;
    if (b.tipo === 'luz') { S.ace[i] = t + LUZ.ponte; acesas.push(i) } else if (!S.ace[i]) { S.ace[i] = t; S.ev.push(['porta', b.s, b.y - b.h, i]) } });
  for (const i of acesas) L.caixas.forEach((b, j) => { if (b.tipo === 'luz' && !acesas.includes(j) && Math.abs(b.s - L.caixas[i].s) < 8 && Math.abs(b.y - L.caixas[i].y) < 4) { acesas.push(j); S.ace[j] = t + LUZ.ponte } }); // uma placa acende a vizinha
  L.inimigos.forEach((e, i) => { if (S.morto[i]) return; const te = tempoDe(S, i, t), [es, ey] = bichoEm(e, te); if (Math.hypot(es - S.s, ey - S.y) > LUZ.raio) return; S.gel[i] = t + LUZ.gelo; S.gel0[i] = te; S.atr[i] = S.gel[i] - te; S.ev.push(['gela', es, ey]) });
  L.farois.forEach((f, i) => { if (Math.abs(farolEm(f, t) - S.s) < LUZ.raio + 4 && Math.abs(f.y - S.y) < 9) S.ceg[i] = t + LUZ.cega });
  if (S.cac >= 0) { S.cs -= 7; S.ev.push(['recua', S.cs]) }
}

function passo(S, I) { // I: {x, pulo (segurado), puloP (apertou), raboP, luzP}
  const L = S.L; S.t += DT; const t = S.t, tp = t - DT;
  S.inv = Math.max(0, S.inv - DT); S.rcd = Math.max(0, S.rcd - DT); S.trava = Math.max(0, S.trava - DT); S.ig = Math.max(0, S.ig - DT);
  if (S.cbt > 0 && (S.cbt -= DT) <= 0) S.cb = 0;
  S.buf = I.puloP ? .13 : Math.max(0, S.buf - DT);
  if (S.venceu) { S.venceu += DT; I = { x: 0 } }
  if (S.modo === 'x') { S.mt += DT; S.cac = -1; if (S.mt > .9) { volta(S, S.hp <= 0) } return }
  if (L.escuro && !S.venceu) { luzes(S, I, t); if (S.modo === 'x') return }
  if (S.cac >= 0 || L.cacas.length) { persegue(S); if (S.modo === 'x') return }
  if (S.modo === 'voo') {
    const f = L.flores[S.mi]; S.mt += DT; const u = Math.min(1, S.mt / f.dur);
    S.s = f.s + (f.s2 - f.s) * u; S.y = f.y + (f.y2 - f.y) * u + 4 * 4.2 * u * (1 - u); S.d = Math.sin(u * Math.PI) * f.d; S.chao = false;
    colhe(S); if (u >= 1) { S.modo = 'n'; S.d = 0; S.vy = -2; S.vs = 6 * Math.sign(f.s2 - f.s); S.arr = 1 } return;
  }
  if (S.modo === 'trilho') {
    const r = L.trilhos[S.mi], len = Math.hypot(r.s1 - r.s0, r.y1 - r.y0); S.vs = Math.min(17, S.vs + 14 * DT);
    S.mt += S.vs * DT / len; S.s = r.s0 + (r.s1 - r.s0) * S.mt; S.y = r.y0 + (r.y1 - r.y0) * S.mt; S.dir = 1; S.arr = 1;
    if (S.buf > 0) { S.modo = 'n'; S.vy = F.pulo; S.buf = 0; S.ig = .3; S.segura = true; S.ev.push(['pulo']) }
    else if (S.mt >= 1) { S.modo = 'n'; S.vy = 6; S.ig = .3 }
    colhe(S); perigos(S, t); return;
  }
  /* movimento */
  const gelo = S.chao && S.piso === 'gelo', areia = S.chao && S.piso === 'areia';
  const x = S.trava > 0 ? 0 : (I.x || 0), alvo = x * F.correr * (areia ? .55 : 1);
  if (x) S.dir = Math.sign(x);
  if (S.rabo > 0) S.rabo -= DT;
  if (S.trava <= 0) {
    const ac = gelo ? (x ? 24 : 7) : S.chao ? (x ? 70 : 60) : (x ? 48 : 22), dv = alvo - S.vs;
    const max = Math.abs(S.vs) > F.correr && Math.sign(S.vs) === Math.sign(x) ? 14 : ac;
    S.vs += clamp(dv, -max * DT, max * DT);
  }
  if (I.raboP && S.rcd <= 0 && (S.chao || S.arr)) {
    S.rabo = F.rabo; S.rcd = .5; S.ev.push(['rabo']); S.vs = S.dir * (S.chao ? 11.5 : 15); if (!S.chao) { S.arr = 0; S.vy = Math.max(S.vy, 2.5) }
  }
  S.coy = S.chao ? .1 : Math.max(0, S.coy - DT);
  if (S.buf > 0) {
    if (S.coy > 0) { S.vy = F.pulo - S.afu * 2.4; S.afu = 0; S.chao = false; S.coy = 0; S.buf = 0; S.segura = true; S.sobre = -1; S.ev.push(['pulo']) }
    else if (S.par) { S.vy = 15; S.vs = -S.par * 9.5; S.dir = -S.par; S.trava = .16; S.par = 0; S.buf = 0; S.segura = true; S.arr = 1; S.ev.push(['parede']) }
  }
  if (!I.pulo) { if (S.segura && S.vy > 5) S.vy = 5; S.segura = false }
  S.vy -= F.grav * DT; S.plana = false;
  if (!S.chao && I.pulo && S.vy < 0) { if (S.vy < F.plana) S.vy = F.plana; S.plana = S.vy < -.8 }
  if (I.pulo && !S.chao) for (const w of L.ventos) if (S.s > w.s0 && S.s < w.s1 && S.y > w.y0 && S.y < w.y1) { S.vy += (w.f * Math.min(1, (w.y1 - S.y) / 1.5) - S.vy) * Math.min(1, 7 * DT); S.plana = true; S.arr = 1 }
  if (S.par && S.vy < -3.2) S.vy = -3.2;
  if (S.vy < -24) S.vy = -24;

  /* horizontal */
  const ps = S.s, py = S.y; let ns = ps + S.vs * DT; S.par = 0;
  const parede = (a, b, topo, baixo) => {
    if (py + .4 >= topo || py + ALT <= baixo) return;
    if (ps <= a - R + .02 && ns > a - R) { ns = a - R; if (S.vs > 0) S.vs = 0; if (!S.chao && x > 0) S.par = 1 }
    else if (ps >= b + R - .02 && ns < b + R) { ns = b + R; if (S.vs < 0) S.vs = 0; if (!S.chao && x < 0) S.par = -1 }
  };
  for (const g of L.chaos) if (g.s0 - 1 < ns && g.s1 + 1 > ns) { const pa = S.par; parede(g.s0, 1e9, g.pts[0], g.base); parede(-1e9, g.s1, g.pts[g.k], g.base); if (g.liso) S.par = pa } // liso: não dá pulo de parede
  for (let i = 0; i < L.caixas.length; i++) {
    const b = L.caixas[i]; if (b.ow || Math.abs(b.s - ns) > b.w / 2 + 8) continue;
    const [bs, by] = caixaEm(b, t, S, i), pa = S.par; parede(bs - b.w / 2, bs + b.w / 2, by, by - b.h); if (b.tipo === 'porta') S.par = pa;
    if (S.par && x === 0) S.par = 0;
  }
  ns = Math.max(L.marcos[0].s - 3, ns);
  if (S.boss && S.boss.st !== 'dorme' && S.boss.hp > 0) ns = clamp(ns, L.chefe.s0 + .6, L.chefe.s1 - .6);
  /* vertical */
  let ny = py + S.vy * DT, pisou = false; const antes = S.chao; let sobre = -1, tipoP = '';
  for (const g of L.chaos) {
    if (ns < g.s0 - .22 || ns > g.s1 + .22) continue; const yf = alturaChao(g, ns);
    if (S.vy <= 0 && py >= yf - .45 && ny <= yf + (antes ? .28 : 0)) { ny = yf; pisou = true; tipoP = g.gelo ? 'gelo' : g.areia ? 'areia' : '' }
  }
  for (let i = 0; i < L.caixas.length; i++) {
    const b = L.caixas[i]; if (Math.abs(b.s - ns) > b.w / 2 + 8) continue;
    const [bs, by] = caixaEm(b, t, S, i), [os, oy] = caixaEm(b, tp, S, i);
    if (S.sobre === i && !S.trava) ns += bs - os;
    if (Math.abs(ns - bs) > b.w / 2 + .2) continue;
    if (S.vy <= 0 && py >= oy - .16 && ny <= by + (antes && S.sobre === i ? .25 : 0)) { ny = by; pisou = true; sobre = i; if (b.tipo === 'cai' && !S.cai[i]) { S.cai[i] = t; S.ev.push(['racha', bs, by]) } }
    else if (!b.ow && S.vy > 0 && py + ALT <= by - b.h + .1 && ny + ALT > by - b.h && Math.abs(ns - bs) < b.w / 2) { ny = by - b.h - ALT; S.vy = 0 }
  }
  for (let i = 0; i < L.caixas.length; i++) if (S.cai[i] && t - S.cai[i] > 3.6) S.cai[i] = 0;
  if (pisou && !antes && S.vy < -6) S.ev.push(['pousa', -S.vy]);
  if (pisou) { S.vy = 0; S.arr = 1; S.par = 0 }
  if (pisou) S.piso = sobre >= 0 ? '' : tipoP;
  if (pisou && S.piso === 'areia') { S.afu += DT; if (S.afu > 1.9) { S.hp--; morre(S); return } } else if (pisou) S.afu = 0;
  S.chao = pisou; S.sobre = sobre; S.s = ns; S.y = ny;

  for (let i = 0; i < L.molas.length; i++) { const m = L.molas[i];
    if (Math.abs(m.s - S.s) < .95 && S.y < m.y + .75 && S.y > m.y - .5 && S.vy <= 0) { S.vy = m.v; S.y = m.y + .75; S.chao = false; S.coy = 0; S.segura = false; S.arr = 1; S.sobre = -1; S.ev.push(['mola', i]) } }
  for (let i = 0; i < L.flores.length; i++) { const f = L.flores[i];
    if (Math.abs(f.s - S.s) < .8 && Math.abs(f.y - S.y) < 1.1) { S.modo = 'voo'; S.mi = i; S.mt = 0; S.plana = false; S.rabo = 0; S.chao = false; S.dir = Math.sign(f.s2 - f.s); S.ev.push(['flor', i]); return } }
  if (S.ig <= 0 && S.vy <= 0) for (let i = 0; i < L.trilhos.length; i++) { const r = L.trilhos[i]; if (S.s < r.s0 || S.s > r.s1 - 1) continue;
    const u = (S.s - r.s0) / (r.s1 - r.s0), yr = r.y0 + (r.y1 - r.y0) * u;
    if (py >= yr - .35 && S.y <= yr + .1) { S.modo = 'trilho'; S.mi = i; S.mt = u; S.vs = Math.max(9, S.vs); S.y = yr; S.vy = 0; S.plana = false; S.chao = false; S.ev.push(['trilho']); return } }
  for (let i = S.marco + 1; i < L.marcos.length; i++) if (S.s > L.marcos[i].s && S.y > L.marcos[i].y - 3) { S.marco = i; S.hp = Math.min(S.hpM, S.hp + 1); S.ev.push(['marco', i]) }
  colhe(S); perigos(S, t); if (S.boss) chefe(S);
  if (S.modo === 'n') {
    let piso = -1e9; for (const g of L.chaos) if (g.s0 - 14 < S.s && g.s1 + 14 > S.s) piso = Math.max(piso, Math.min(g.pts[0], g.pts[g.k]));
    if (S.y < aguaEm(L, S.s) - 1 || S.y < (piso < -1e8 ? -20 : piso) - 11) { // caiu na água: não dá para planar por baixo do mundo
      S.hp--; morre(S) }
    if (!S.venceu && L.fim && S.s > L.fim && (!S.boss || S.boss.hp <= 0)) { S.venceu = DT; S.ev.push(['fim']) }
  }
}
function colhe(S) {
  const L = S.L, cy = S.y + .7, ra = S.modo === 'voo' ? 2.2 : S.ima ? 2.1 : 1.05;
  for (let i = 0; i < L.luzes.length; i++) if (!S.pego[i]) { const l = L.luzes[i]; if (Math.abs(l.s - S.s) < ra && Math.abs(l.y - cy) < ra + .1) { S.pego[i] = 1; S.n++; if (L.escuro) S.chama = Math.min(LUZ.max, S.chama + LUZ.vaga); S.ev.push(['luz', l.s, l.y]) } }
  for (let i = 0; i < L.sementes.length; i++) if (!S.sem[i]) { const l = L.sementes[i]; if (Math.abs(l.s - S.s) < 1.1 && Math.abs(l.y - cy) < 1.2) { S.sem[i] = 1; S.ev.push(['semente', l.s, l.y]) } }
}
function perigos(S, t) {
  const L = S.L, cy = S.y + .7;
  for (let i = 0; i < L.inimigos.length; i++) {
    if (S.morto[i]) continue; const e = L.inimigos[i]; if (Math.abs(e.s - S.s) > e.amp + 9) continue;
    const te = tempoDe(S, i, t), gel = S.gel[i] > t, [es, ey] = bichoEm(e, te), ds = Math.abs(es - S.s), dy = S.y - ey;
    if (S.rabo > 0 && ds < 1.75 && Math.abs(cy - ey - .5) < 1.5) { abate(S, i, es, ey); continue }
    if (ds < .85 && dy < 1.15 && dy > -1.25) {
      if (S.vy < 0 && dy > .3 && (gel || !DURO[e.tipo])) { abate(S, i, es, ey); S.vy = 13.5; S.arr = 1; S.chao = false; continue }
      else if (!gel) fere(S, es);
    }
    if (ARMA[e.tipo] && !gel) { const g = golpeEm(e, te); if (g.r && S.rabo <= 0 && Math.abs(g.s - S.s) < g.r + .3 && Math.abs(g.y - cy) < g.r + .62) fere(S, g.s) }
  }
  for (const e of L.espinhos) if (S.s > e.s0 - .1 && S.s < e.s1 + .1 && S.y < e.y + .5 && S.y > e.y - 1) { if (S.inv <= 0) fere(S, S.s - S.dir * -1); }
  for (const l of L.lasers) if (Math.abs(l.s - S.s) < .42 && S.y < l.y1 && S.y + ALT > l.y0 && laserLigado(l, t)) fere(S, l.s);
  for (const p of L.pendulos) { if (Math.abs(p.s - S.s) > p.comp + 2) continue; const [a, b] = penduloEm(p, t); if (Math.hypot(a - S.s, b - cy) < p.r + .5) fere(S, a) }
  for (const p of L.quedas) { if (Math.abs(p.s - S.s) > .75) continue; const [y, st] = quedaEm(p, t); if (st === 2 && y > p.y0 - .5 && y < S.y + ALT + .1 && y + 1.3 > S.y) fere(S, p.s) }
  for (const p of L.prensas) if (Math.abs(p.s - S.s) < p.w / 2 + .15 && S.y < p.y + p.abre + 2) { if (p.y + prensaEm(p, t) < S.y + ALT - .15) fere(S, p.s) }
  let luz = false;
  for (let i = 0; i < L.farois.length; i++) { const f = L.farois[i]; if (!(S.ceg[i] > t) && Math.abs(farolEm(f, t) - S.s) < f.w && Math.abs(S.y - f.y) < 6) luz = true }
  if (luz) for (const a of L.abrigos) if (S.s > a.s0 && S.s < a.s1 && S.y < a.y + 1.4) luz = false;
  if (luz) { const v = S.visto; S.visto += DT; if (v === 0) S.ev.push(['visto']); if (S.visto > .55) { fere(S, S.s + S.dir); S.visto = 0 } } else S.visto = Math.max(0, S.visto - DT * 2);
}
function abate(S, i, s, y) { S.morto[i] = 1; S.cb++; S.cbt = 2.6; S.cbm = Math.max(S.cbm, S.cb); S.ev.push(['abate', s, y, i, S.cb]) }
// algo enorme vem rolando atrás: se encostar, volta ao marco
function persegue(S) {
  const L = S.L;
  if (S.cac < 0) { for (let i = 0; i < L.cacas.length; i++) { const c = L.cacas[i]; if (S.s > c.s0 && S.s < c.s0 + 3) { S.cac = i; S.cs = c.s0 - 11; S.ev.push(['caca', i]) } } return }
  const c = L.cacas[S.cac]; S.cs += c.v * DT; if (S.s - S.cs > c.folga) S.cs = S.s - c.folga;
  if (S.s > c.s1) { S.ev.push(['cacafim', S.cs]); S.cac = -1; return }
  if (S.s - S.cs < 2.1) { S.hp--; morre(S) }
}
/* ---------- chefes: mesma máquina de estados, golpes escolhidos por fase ---------- */
const acaso = n => frac(Math.sin(n * 127.1 + 3.7) * 43758.5);
function chuvaDe(L, n, i) { const c = L.chefe; return c.s0 + 2 + (c.s1 - c.s0 - 4) * ((i + acaso(n * 7 + i)) / 5) }
function chefe(S) {
  const B = S.boss, C = S.L.chefe;
  if (B.st === 'dorme') { if (S.s > C.s0 + 4) { B.st = 'intro'; B.t = 0; S.ev.push(['chefe']) } return }
  if (B.st === 'fim') { B.t += DT; return }
  const vel = B.hp <= C.hp / 2 ? 1.25 : 1; B.f = vel; B.t += DT * vel;
  const vai = st => { B.st = st; B.t = 0 };
  if (B.st === 'intro' && B.t > 2.4) vai('espera');
  else if (B.st === 'espera' && B.t > .7) { const p = C.golpes[B.n++ % C.golpes.length]; B.duplo = p === 'duplo' ? 1 : 0; vai(p === 'soco' ? 'mira' : p === 'chuva' ? p : 'carga'); S.ev.push([B.st]); B.lado = B.n % 4 < 2 ? 1 : -1 }
  else if (B.st === 'mira') { if (B.t < .75) B.alvo += (S.s - B.alvo) * .2; if (B.t > 1.1) { vai('soco'); S.ev.push(['soco', B.alvo]) } }
  else if (B.st === 'soco') { if (B.t < .22 && Math.abs(S.s - B.alvo) < 1.75 && S.y < C.y + 2.2) fere(S, B.alvo);
    else if (B.t >= .1) {
      const ds = Math.abs(S.s - B.alvo), dy = S.y - C.y;
      if ((S.rabo > 0 && ds < 2.7 && dy < 2.4) || (ds < 1.7 && S.vy < 0 && dy < 1.9 && dy > .7)) {
        B.hp--; if (S.rabo <= 0) S.vy = 15; S.arr = 1; S.ev.push(['dano', B.alvo, B.hp]); if (B.hp <= 0) { vai('fim'); S.ev.push(['derrota']) } else vai('dor') } }
    if (B.st === 'soco' && B.t > 2.3) vai('espera') }
  else if (B.st === 'dor' && B.t > 1.2) vai('espera');
  else if (B.st === 'carga' && B.t > 1) { vai('raio'); S.ev.push(['raio']) }
  else if (B.st === 'raio' && B.t > 2.1) vai('espera');
  else if (B.st === 'chuva') { for (let i = 0; i < 5; i++) { const q = B.t - .9 - i * .28; if (q > 0 && q < .5) { const y = C.y + 12 * (1 - q / .5); if (Math.abs(chuvaDe(S.L, B.n, i) - S.s) < 1 && y < S.y + 1.3) fere(S, chuvaDe(S.L, B.n, i)) } }
    if (B.t > 3) vai('espera') }
  for (const p of rolosEm(S.L, B)) if (Math.abs(p - S.s) < .55 && S.y < C.y + .95) fere(S, p);
}
// tudo o que corre pelo chão da arena agora
function rolosEm(L, B) {
  const C = L.chefe; if (B.st === 'raio') { const p = raioEm(L, B); return B.duplo ? [p, C.s0 + C.s1 - p] : [p] }
  if (B.st === 'soco' && C.onda && B.t > .3 && B.t < 1.5) { const d = 1.4 + (B.t - .3) * 8; return [B.alvo - d, B.alvo + d].filter(p => p > C.s0 && p < C.s1) } return [];
}
function raioEm(L, B) { const C = L.chefe, u = B.t / 2.1; return B.lado > 0 ? C.s1 - (C.s1 - C.s0) * u : C.s0 + (C.s1 - C.s0) * u }

root.Sim = { DT, F, LUZ, tempoDe, altMed, aguaEm, Fase, novo, copia, passo, alturaChao, caixaEm, bichoEm, penduloEm, prensaEm, farolEm, laserLigado, chuvaDe, raioEm, rolosEm, golpeEm, quedaEm, ARMA, acaso, frac, clamp };
})(typeof window === 'undefined' ? globalThis : window);
