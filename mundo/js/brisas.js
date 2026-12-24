// Brisas perdidas: pedacinhos de vento que ficaram para trás quando os cata-ventos pararam. São trinta, quase todas na beira das estradas.
// Cada uma se pega de um jeito, e juntar algumas dá poderes novos (PODERES), que valem desde o primeiro minuto de jogo.
import * as THREE from 'three';
import { Geo, corL } from './geo.js';
import { U, GLSL } from './mat.js';
import { sorte, clamp, lerp, amortece, dAng } from './ruido.js';
import { DECK } from './obras.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), S = Math.sin, C = Math.cos, TAU = Math.PI * 2, longe = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
// corre: foge de ponto em ponto, de (x, z) até (x2, z2). trio: três cata-ventos de papel que precisam girar juntos.
// folhas: esconde-se num dos três montes. alto: está parada lá em cima. As dez primeiras ficam entre a vila, a praia e a Colina
export const LISTA = [
  ['corre', 73, 1001, 63, 984], ['trio', 20, 1008], ['folhas', 6, 927], ['corre', -38, 893, -96, 866], ['trio', -122, 860], ['alto', 'torre'], ['folhas', 124, 1050], ['corre', 30, 1056, -24, 1040], ['alto', 'portal'], ['trio', 52, 866],
  ['folhas', 40, 722], ['corre', 14, 640, 32, 560], ['trio', 28, 436], ['corre', 150, 352, 222, 362], ['folhas', 330, 398], ['trio', 470, 336], ['corre', 560, 336, 640, 318], ['folhas', -110, 320], ['trio', -230, 318], ['corre', -432, 342, -505, 352],
  ['folhas', -650, 346], ['trio', -994, 90], ['corre', 66, 40, 104, -28], ['folhas', 250, -152], ['trio', 440, -428], ['corre', 582, -614, 640, -678], ['trio', 18, -300], ['folhas', -58, -500], ['corre', -472, 432, -538, 508], ['trio', 330, 892],
];
// quantas precisa, nome, o que se lê quando ganha
export const PODERES = [
  [3, 'Pulo duplo', 'No ar, aperte pulo outra vez'], [8, 'Pé de vento', 'Você corre mais depressa'], [15, 'Sopro de largada', 'A pipa abre com um empurrão para cima'],
  [22, 'Peito aberto', 'O fôlego volta duas vezes mais depressa'], [30, 'Pipa dos Ventos', 'Todas as brisas voam com você. Troque no Diário'],
];
const JEITO = {
  corre: 'Uma <b>brisa perdida</b>! Chegue perto e corra atrás dela.', trio: 'Três cata-ventos de papel parados. Passe pelos três <b>bem depressa</b>.',
  folhas: 'Tem uma <b>brisa</b> brincando nas folhas. Veja em que monte ela se esconde.', alto: 'Tem uma <b>brisa</b> ali no alto. Dá para alcançar?',
};
const CORES = ['#ff5a3c', '#ffcf33', '#27c4d6'], FOLHA = ['#c8642a', '#e09a35', '#a8452a', '#d8b040', '#8a6a2a'];

export class Brisas {
  constructor(j) {
    this.j = j; this.tl = 0; this.vivas = []; this.brilho = new THREE.ShaderMaterial({ vertexColors: true, uniforms: U, vertexShader: 'varying vec3 c, w, nn; void main(){ c=color; vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; nn=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*p; }', fragmentShader: `${GLSL} varying vec3 c, w, nn; void main(){ float f=pow(1.-abs(dot(normalize(uCam-w),normalize(nn))),2.); vec3 k=c*(.74+.2*nn.y)+vec3(.30,.72,.68)*f*.8; gl_FragColor=vec4(nevoa(k*(.95+.25*uNoite),w),1.); }` });
    this.L = LISTA.map(([tipo, a, b, c, d], i) => this.monta(i, tipo, a, b, c, d));
  }
  // ---------- desenho
  bicho() { // uma gota de vento: topete enrolado, rabo em espiral e cara de quem aprontou
    if (!this.gB) {
      const g = new Geo(), W = '#f3fffb', A = '#bff0e6'; g.bola(.2, W, 0, 0, 0, [1, .94, .95], 22); const T = [], R = []; for (let i = 0; i <= 16; i++) { const t = i / 16, a = t * 5.2 - .4, r = .13 * (1 - t * .72); T.push([S(a) * r * .5, .14 + t * .25 + C(a) * r * .35, -.05 - C(a) * r]); R.push(.105 * (1 - t) ** .8 + .012); } g.tubo(T, R, W, 9, 0, A);
      const Q = [], q = []; for (let i = 0; i <= 20; i++) { const t = i / 20, a = t * 7.5, r = .09 + .09 * S(t * 3.1); Q.push([S(a) * r * t * 1.3, -.05 - t * .26, -.12 - t * .42 + C(a) * r * t * .5]); q.push(.125 * (1 - t) ** .9 + .008); } g.tubo(Q, q, W, 9, 0, A);
      for (const s of [-1, 1]) { g.bola(.034, '#14323c', s * .072, .025, .178, [.85, 1.35, .55], 10); g.bola(.011, '#ffffff', s * .072 + .012, .048, .2, [1, 1, .6], 6); g.bola(.028, '#ffb3a8', s * .122, -.035, .148, [1.2, .7, .5], 8); } g.tubo([[-.03, -.032, .19], [0, -.045, .194], [.03, -.032, .19]], [.006, .009, .006], '#14323c', 5); this.gB = g.fim();
      const h = new Geo(); for (let k = 0; k < 3; k++) { const P = [], r = []; for (let i = 0; i <= 18; i++) { const t = i / 18, a = k * 2.1 + t * 2.4, d = .36 + .05 * k; P.push([S(a) * d, -.12 + k * .13 + t * .06, C(a) * d]); r.push(.013 * S(t * Math.PI) + .001); } h.tubo(P, r, '#eafffa', 5); } this.gA = h.fim();
    }
    const m = new THREE.Group(), c = new THREE.Mesh(this.gB, this.brilho), a = new THREE.Mesh(this.gA, this.brilho); m.add(c, a); m.a = a; this.j.cena.add(m); return m;
  }
  papel(k) { // cata-vento de papel, do tamanho da cintura
    const O = this.j.obras; if (!this.gP) {
      const h = new Geo(); h.viga([0, -.25, 0], [0, 1.04, 0], .02, '#b98a5c', 6); h.bola(.035, '#fff6ea', 0, 1.04, .16, [1, 1, .8], 8); this.gH = h.fim(); this.mP = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); this.mP.onBeforeCompile = O.matV.onBeforeCompile; this.mP.customProgramCacheKey = O.matV.customProgramCacheKey;
      this.gP = CORES.map(cor => { const g = new Geo(), a = corL(cor), b = corL('#fff6ea'); for (let i = 0; i < 6; i++) { const t = i / 6 * TAU, u = t + .62, R = .42, c = i % 2 ? b : a, o = g.p.length / 3; g.vert(0, 0, .05, 0, 0, 1, c); g.vert(C(t) * R, S(t) * R, .05, 0, 0, 1, c); g.vert(C(u) * R * .8, S(u) * R * .8, .15, -S(u) * .5, C(u) * .5, .8, c); g.vert(C(u) * R * .28, S(u) * R * .28, .13, S(t) * .4, -C(t) * .4, .9, c); g.i.push(o, o + 1, o + 2, o, o + 2, o + 3); } return g.fim(); });
    }
    const m = O.malha(this.gH), p = new THREE.Mesh(this.gP[k], O.matV); p.position.y = 1.04; p.castShadow = true; m.add(p); m.pa = p; return m;
  }
  monte(k) { // monte de folhas secas
    if (!this.gF) this.gF = [0, 1, 2].map(n => { const g = new Geo(), r = sorte(70 + n); g.bola(.5, '#8a5a2a', 0, 0, 0, [1, .52, 1], 14); for (let i = 0; i < 90; i++) { const a = r() * TAU, e = r() ** .6 * 1.45, R = S(e) * .56, y = C(e) * .32, c = corL(FOLHA[r() * 5 | 0]), t = .07 + r() * .06, o = g.p.length / 3, b = r() * TAU, tx = C(b), tz = S(b), nx = S(a) * S(e), nz = C(a) * S(e), ny = C(e) + .3; for (const [u, v, h] of [[-1, 0, 0], [0, -.55, .02], [0, .55, .02], [1.1, 0, .035]]) g.vert(S(a) * R + (tx * u - tz * v) * t, Math.max(.012, y + h + r() * .03 - (tx * u - tz * v) * t * nx * .6), C(a) * R + (tz * u + tx * v) * t, nx, ny, nz, c); g.i.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o, o + 2, o + 1, o + 1, o + 2, o + 3); } return g.fim(); });
    return this.j.obras.malha(this.gF[k]);
  }
  // ---------- lugar
  // o ponto livre mais perto de (x, z): chão quase plano, sem parede, árvore nem água
  acha(x, z, folga = 1, plano = .87) {
    const T = this.j.ter, O = this.j.obras, q = V(), a = []; for (let R = 0; R < 26; R += 1.5) for (let k = 0; k < (R ? 14 : 1); k++) { const X = x + C(k * .449) * R, Z = z + S(k * .449) * R, h = T.altura(X, Z); if (h < .9 || T.normal(X, Z).y < plano) continue; q.set(X, h, Z); if (O.col.tira(q, folga, 2)) continue; a.length = 0; this.j.arv.colisores(X, Z, a); if (a.some(c => Math.hypot(c[0] - X, c[1] - Z) < c[2] + folga)) continue; return V(X, h, Z); } return V(x, T.altura(x, z), z);
  }
  monta(i, tipo, a, b, c, d) {
    const j = this.j, B = { i, tipo, est: 0, t: 0, k: 0, r: sorte(400 + i) }; if (tipo === 'corre') { const n = Math.max(4, Math.round(Math.hypot(c - a, d - b) / 13)), L = Math.hypot(c - a, d - b), ux = (c - a) / L, uz = (d - b) / L; B.pts = []; for (let k = 0; k <= n; k++) { const t = k / n, l = (k % 2 ? 1 : -1) * (k && k < n ? Math.min(4.5, L * .09) : 0); B.pts.push(this.acha(lerp(a, c, t) - uz * l, lerp(b, d, t) + ux * l, .8)); } B.c = B.pts[0]; }
    else if (tipo === 'alto') { if (a === 'torre') { const m = j.obras.moinhos[0], e = m.frente; B.c = V(m.x + e.z * 3.6, m.y + DECK, m.z - e.x * 3.6); } else { const g = Math.atan2(.36, .933); B.c = V(60 + .36 * 34.4 + S(g) * 0, 5 + 4.5, 975 + .933 * 34.4); } }
    else { const n = 3, R = tipo === 'trio' ? 5.6 : 1.75, g0 = B.r() * 6.28; B.c = this.acha(a, b, 1.6, .965); let md = 1e9; // gira a roda até os três caberem sem se amontoar
      for (let e = 0; e < 8 && md > .5; e++) { const g = g0 + e * .26, L = []; let d = 0; for (let k = 0; k < n; k++) { const x = B.c.x + S(g + k * 2.094) * R, z = B.c.z + C(g + k * 2.094) * R, q = this.acha(x, z, .5); L.push(q); d += Math.hypot(q.x - x, q.z - z) + Math.max(0, Math.abs(q.y - B.c.y) - R * .3); } if (d < md) { md = d; B.pts = L; } } B.on = [0, 0, 0]; B.gi = [0, 0, 0]; B.esc = 0; }
    B.p = B.c.clone(); B.dir = B.r() * 6; return B;
  }
  mostra(B, on) {
    if (on && !B.m) { B.m = this.bicho(); if (B.tipo === 'trio') B.x = B.pts.map((p, k) => { const m = this.papel(k); m.position.copy(p); m.rotation.y = Math.atan2(B.c.x - p.x, B.c.z - p.z); return m; }); if (B.tipo === 'folhas') B.x = B.pts.map((p, k) => { const m = this.monte(k); m.position.copy(p); m.rotation.y = k * 2; return m; }); B.p.copy(B.c); B.p.y += 1; } if (B.m) { B.m.visible = on && B.tipo !== 'trio'; B.x?.forEach(m => m.visible = on); }
  }
  // ---------- estado
  get n() { return this.j.E.brisas.filter(Boolean).length; }
  comeca() { for (const B of this.L) { B.est = B.k = B.t = 0; B.on = [0, 0, 0]; this.mostra(B, false); if (B.m) { B.p.copy(B.c); B.p.y += 1; } } this.tl = 0; this.vivas = []; this.poderes(); }
  poderes() { const J = this.j.jog, n = this.n; J.duplo = n >= 3; J.kCorre = n >= 8 ? 1.14 : 1; J.largada = n >= 15; J.kAr = n >= 22 ? 2 : 1; }
  falta() { const n = this.n, p = PODERES.find(q => q[0] > n); return p ? [p[0] - n, p[1]] : null; }
  perto(r = 1e9, ate) { const p = this.j.jog.pos, E = this.j.E; let b = null; for (const B of this.L) { if (E.brisas[B.i] || ate && !ate(B)) continue; const d = longe(B.p, p); if (d < r) { r = d; b = B; } } return b; }
  pega(B) {
    const j = this.j, E = j.E, J = j.jog; E.brisas[B.i] = 1; B.m.visible = false; B.x?.forEach(m => { if (B.tipo === 'folhas') m.visible = false; }); const n = this.n, p = PODERES.find(q => q[0] === n), f = this.falta(); j.som.toca('brisa'); j.ef.solta(26, V(J.pos.x, J.pos.y + 1, J.pos.z), { cor: '#d8fff4', k: 1.9, v: 1.1, t: .17, f: 5, vy: 2.4, fy: 3, esp: .8 }); j.paga(4); this.poderes();
    if (p) { if (n === 30 && !E.pipas.includes(7)) E.pipas.push(7); j.ui.cartaz(p[1], p[2], 'brisa'); if (n === 3) j.ui.dica('Pulo duplo: aperte <kbd>Espaço</kbd> no chão e <b>de novo</b> no ar. Mais uma vez, e a pipa abre, se você já tiver uma.', 11); }
    else if (n === 1) j.ui.cartaz('Uma brisa perdida!', 'O vento não foi embora todo. Junte três e veja o que acontece', 'brisa'); else j.ui.aviso(f ? `Brisa ${n} de 30. ${f[0] === 1 ? 'Falta 1' : `Faltam ${f[0]}`} para ${f[1].toLowerCase()}` : `Brisa ${n} de 30`);
    if (j.faro?.brisa === B.i) j.faro = null; j.salva(); j.atualizaObj();
  }
  solta(B) { B.est = 9; B.t = 0; B.p0 = B.p.clone(); B.m.visible = true; this.j.som.toca('argola', { i: 6 }); }
  // ---------- por passo
  passo(dt, t) {
    const j = this.j, J = j.jog, p = J.pos, E = j.E; if ((this.tl -= dt) < 0) { this.tl = .4; this.vivas = this.L.filter(B => { const v = !E.brisas[B.i] && longe(B.c, p) < (B.est ? 220 : 130); this.mostra(B, v); return v; }); }
    for (const B of this.vivas) {
      if (E.brisas[B.i]) continue; const d = longe(B.p, p), dc = longe(B.c, p), m = B.m; if (dc < 11 && J.modo === 'chao' && !j.preso && !E.dicas['br_' + B.tipo] && Math.abs(p.y - B.c.y) < 8 && E.tempo > 2) { E.dicas['br_' + B.tipo] = 1; j.ui.dica(JEITO[B.tipo], 7); }
      if (B.est === 9) { B.t += dt; const k = clamp(B.t / .7); m.position.set(lerp(B.p0.x, p.x, k * k), lerp(B.p0.y, p.y + 1.1, k) + S(k * 3.14) * 1.1, lerp(B.p0.z, p.z, k * k)); B.p.copy(m.position); if (k >= 1) this.pega(B); } else if (!j.preso) this[B.tipo](B, dt, t, d, dc);
      if (!m.visible) continue; if (B.est !== 9) m.position.set(B.p.x, B.p.y + S(t * 2.6 + B.i) * .09, B.p.z); const vx = B.p.x - (B.ax ?? B.p.x), vz = B.p.z - (B.az ?? B.p.z), an = Math.hypot(vx, vz) > .02; B.ax = B.p.x; B.az = B.p.z; B.dir += dAng(B.dir, an ? Math.atan2(vx, vz) : Math.atan2(p.x - B.p.x, p.z - B.p.z)) * (1 - Math.exp(-8 * dt)); m.rotation.set(an ? .35 : 0, B.dir, S(t * 2.1 + B.i) * .1); const e = 1 + S(t * 5.2 + B.i) * .04; m.scale.set(1.5 / e, 1.5 * e, 1.5 / e); m.a.rotation.y = t * 5;
      if ((B.tp = (B.tp || 0) - dt) < 0 && d < 90) { B.tp = an ? .03 : .22; j.ef.solta(1, m.position, { cor: '#d8fff4', k: 1.5, v: .8, t: .09, f: .7, vy: .3, esp: .5 }); }
    }
  }
  corre(B, dt, t, d) {
    const j = this.j, n = B.pts.length - 1, q = B.pts[B.k]; if (B.est === 1) { const a = B.pts[B.k - 1], L = Math.max(4, longe(a, q)); B.t += dt * 15 / L; const k = clamp(B.t); B.p.set(lerp(a.x, q.x, k), lerp(a.y, q.y, k) + 1 + S(k * 3.14) * 1.5, lerp(a.z, q.z, k)); if (k >= 1) { B.est = 2; B.t = 0; } return; }
    B.p.set(q.x, q.y + 1, q.z); if (B.est === 2 && (B.t += dt) > 8) { B.est = B.k = 0; B.t = 0; j.ef.solta(12, B.p, { cor: '#d8fff4', k: 1.5, v: .8, t: .14, f: 3, esp: .5 }); if (d < 60) j.ui.aviso('A brisa cansou de esperar e voltou para o começo'); return; }
    if (d < (B.k === n ? 1.7 : 2.7) && Math.abs(j.jog.pos.y - q.y) < 3.2) { if (B.k === n) return this.solta(B); B.k++; B.est = 1; B.t = 0; j.som.toca('argola', { i: B.k }); j.ef.solta(8, B.p, { cor: '#d8fff4', k: 1.6, v: .7, t: .14, f: 3, esp: .4 }); }
  }
  trio(B, dt, t) {
    const j = this.j, J = j.jog, p = J.pos, n0 = B.on.filter(Boolean).length; B.pts.forEach((q, k) => {
      const d = longe(q, p), pa = B.x[k].pa; B.gi[k] = amortece(B.gi[k], B.on[k] ? 22 : S(t * 1.3 + k * 2) * .5, B.on[k] ? 6 : 1.6, dt); pa.rotation.z += B.gi[k] * dt; if (!B.on[k] && Math.abs(p.y - q.y) < 2.6 && (d < 1.5 || j.batidas.some(b => Math.hypot(b.x - q.x, b.z - q.z) < b.r + .45))) { B.on[k] = 1; if (!n0) B.t = 6.5; const n = B.on.filter(Boolean).length; j.som.toca('argola', { i: n * 2 }); j.ef.solta(10, V(q.x, q.y + 1.05, q.z), { cor: CORES[k], k: 1.7, v: .8, t: .12, f: 3.4, vy: .8, esp: .4 }); if (n === 3) { B.p.set(B.c.x, B.c.y + 1.4, B.c.z); this.solta(B); } }
    }); if (n0 && B.est !== 9 && (B.t -= dt) < 0) { B.on = [0, 0, 0]; if (longe(B.c, p) < 40) { j.som.toca('erro'); j.ui.aviso('Os três precisam girar ao mesmo tempo'); } }
  }
  // cata-ventinhos que ainda dá para acertar de longe, com flecha ou faísca
  alvos() { const A = []; for (const B of this.vivas || []) if (B.tipo === 'trio' && B.est !== 9 && !this.j.E.brisas[B.i]) B.pts.forEach((q, k) => { if (!B.on[k]) A.push({ x: q.x, y: q.y + 1.05, z: q.z, k: q }); }); return A; }
  folhas(B, dt, t, d, dc) {
    const j = this.j, J = j.jog, m = B.m, pos = k => V(B.pts[k].x, B.pts[k].y + .95, B.pts[k].z); B.x.forEach((q, k) => { q.sac = Math.max(0, (q.sac || 0) - dt * 2.2); q.scale.set(1 + S(t * 34) * .07 * q.sac, 1 + S(t * 27 + 1) * .2 * q.sac, 1 + S(t * 31 + 2) * .07 * q.sac); });
    if (B.est && dc > 16) { B.est = 0; } if (B.est === 0) { m.visible = true; B.p.copy(pos(B.esc)); if (dc < 5.4 && J.modo === 'chao') { B.est = 1; B.t = 0; B.n = 4 + (B.r() * 2 | 0); B.de = null; } }
    else if (B.est === 1) { // mergulha nas folhas e passa de monte em monte
      if ((B.t += dt) < .55) { B.p.copy(pos(B.esc)); B.p.y -= ease(B.t / .55) * .95; if (B.t + dt >= .55) { m.visible = false; this.estoura(B, B.esc, 5); } return; } m.visible = false; const T = Math.max(.36, .62 - (5 - B.n) * .05); if (B.de == null) { B.de = B.esc; B.esc = (B.esc + 1 + (B.r() * 2 | 0)) % 3; B.u = 0; } B.u += dt / T; const a = B.pts[B.de], b = B.pts[B.esc], k = clamp(B.u); if ((B.tr = (B.tr || 0) - dt) < 0) { B.tr = .018; j.ef.solta(1, V(lerp(a.x, b.x, k), lerp(a.y, b.y, k) + .35 + S(k * 3.14) * .35, lerp(a.z, b.z, k)), { cor: '#c8fff0', k: 2, v: .45, t: .15, f: .3, esp: .1 }); } B.p.set(b.x, b.y + .3, b.z);
      if (B.u >= 1) { B.x[B.esc].sac = 1; j.som.toca('capim'); B.de = null; if (--B.n <= 0) { B.est = 2; B.t = 0; } }
    } else if (B.est === 2) { m.visible = false; if (j.batidas.length) { let b = -1, bd = 9; for (const g of j.batidas) if (g.l.dono) B.pts.forEach((q, k) => { const e = Math.hypot(q.x - g.x, q.z - g.z) - g.r; if (e < .75 && e < bd) { bd = e; b = k; } }); if (b >= 0) this.revira(B, b); } }
    else if (B.est === 3 && (B.t -= dt) < 0) { B.est = 1; B.t = .6; B.n = 4; B.de = null; }
  }
  estoura(B, k, n = 22) { const q = B.pts[k]; for (let i = 0; i < 4; i++) this.j.ef.solta(Math.ceil(n / 4), V(q.x, q.y + .3, q.z), { cor: FOLHA[i], v: .9, t: .1, f: 4, vy: 2.6, g: 6, a: 1, esp: .8 }); B.x[k].sac = 1; }
  revira(B, k) { if (B.est !== 2) return; const j = this.j; this.estoura(B, k); j.som.toca('capim'); if (k === B.esc) { B.p.copy(B.pts[k]).y += .4; this.solta(B); } else { j.ui.aviso('Só folha. Olhe de novo para onde ela vai'); B.est = 3; B.t = .9; } }
  alto(B, dt, t, d) { const J = this.j.jog, y = J.pos.y - B.c.y; B.p.set(B.c.x, B.c.y + 1, B.c.z); if (d < 1.5 && y > -2.2 && y < 1.6) this.solta(B); }
  interage(pe) { for (const B of this.vivas) if (B.tipo === 'folhas' && B.est === 2 && !this.j.E.brisas[B.i]) B.pts.forEach((q, k) => pe(q, 1.5, 'Revirar as folhas', () => this.revira(B, k), 2)); }
}
const ease = k => k * k;
