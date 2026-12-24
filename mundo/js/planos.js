// Direção de cena: poses por cima da animação, cortes de câmera, adereços e os planos da abertura, do Pico, do reencontro e da festa.
import * as THREE from 'three';
import { clamp, lerp, ss, amortece } from './ruido.js';
import { MOINHOS, LUGARES } from './lugares.js';
import { DECK } from './obras.js';
import { Geo } from './geo.js';
import { U, veste } from './mat.js';

const LG = Object.fromEntries(LUGARES.map(l => [l.id, l])), S = Math.sin, C = Math.cos, TAU = Math.PI * 2, v = new THREE.Vector3(), w = new THREE.Vector3();
// ---------- poses: cada uma puxa os ossos para o seu alvo com o peso k; o resto da animação continua por baixo
const osso = (o, k, x, y = 0, z = 0) => { const r = o.rotation; r.set(lerp(r.x, x, k), lerp(r.y, y, k), lerp(r.z, z, k)); };
// ombros (para a frente é negativo), abertura e cotovelos: esquerdo e direito
const bracos = (p, k, ex, ez, ce, dx, dz, cd) => { osso(p.om[0], k, ex, 0, ez); osso(p.om[1], k, dx, 0, -dz); osso(p.co[0], k, ce); osso(p.co[1], k, cd); };
const pulo = (p, k, h) => { p.bacia.position.y += k * h * (p.kb ?? 1); };
export const POSES = {
  abraca: (p, k, t, s = 1) => { bracos(p, k, -1.35 - .35 * s, -.42, -.75, -1.35 + .35 * s, -.42, -.75); osso(p.tronco, k, .12 + S(t * 1.5) * .02, 0, S(t * .9) * .03); osso(p.cabeca, k, .14, s * .38, -s * .1); },
  corre: (p, k, t) => { const s = S(t * 11); bracos(p, k, -1.25, .5, -.35, -1.25, .5, -.35); osso(p.qu[0], k, -.62 * s, 0, .03); osso(p.qu[1], k, .62 * s, 0, -.03); osso(p.jo[0], k, .5 + .45 * s); osso(p.jo[1], k, .5 - .45 * s); osso(p.tronco, k, .2); },
  acena: (p, k, t, f = 9) => { osso(p.om[1], k, -2.7, 0, -.35 - S(t * f) * .3); osso(p.co[1], k, -.4); },
  festeja: (p, k, t) => { const s = S(t * 6.4); bracos(p, k, -2.8, .42 + s * .2, -.25, -2.8, .42 + s * .2, -.25); osso(p.cabeca, k, -.16); pulo(p, k, Math.abs(s) * .09); },
  palmas: (p, k, t) => { const s = Math.abs(S(t * 6.5)); bracos(p, k, -1.3, -.34 + .3 * s, -.95, -1.3, -.34 + .3 * s, -.95); osso(p.cabeca, k, -.05, 0, S(t * 3.2) * .07); },
  danca: (p, k, t) => { const s = S(t * 3.6); bracos(p, k, -1.75 - .75 * s, .42, -.6, -1.75 + .75 * s, .42, -.6); osso(p.bacia, k, 0, 0, s * .1); osso(p.tronco, k, .03, s * .3, -s * .1); osso(p.cabeca, k, -.05, 0, s * .1); pulo(p, k, Math.abs(S(t * 7.2)) * .035); },
  aponta: (p, k, t) => { osso(p.om[1], k, -1.62 + S(t * 1.6) * .03, 0, -.06); osso(p.co[1], k, -.06); osso(p.cabeca, k, -.04, 0, 0); },
  lampiao: (p, k, t) => { osso(p.om[0], k, -1.32 + S(t * 1.3) * .05, 0, .3); osso(p.co[0], k, -.42); osso(p.tronco, k, .1, S(t * .8) * .1); },
  ensina: (p, k, t) => { const s = S(t * 2.6); bracos(p, k, -.78 + s * .08, -.12, -1.15, -.78 - s * .08, -.12, -1.15); osso(p.cabeca, k, .16, S(t * .7) * .3); },
  espia: (p, k, t) => { osso(p.tronco, k, .3, 0, S(t * 1.2) * .03); osso(p.cabeca, k, .12); bracos(p, k, .2, .12, -.5, .2, .12, -.5); },
  olhaAlto: (p, k, t, q = 1) => { osso(p.cabeca, k, -.42 * q); osso(p.tronco, k, -.06); },
  medo: (p, k, t) => { bracos(p, k, -.62, -.28, -1.75, -.62, -.28, -1.75); osso(p.tronco, k, .1 + S(t * 13) * .006, 0, 0); },
};
// quem vai à festa, em arco, e como cada bicho comemora
const ARCO = [['tonho', 'palmas'], ['cida', 'danca'], ['moacir', 'acena', 1.1], ['tiao', 'festeja'], ['bento', 'palmas'], ['anisio', 'acena'], ['iris', 'acena', 7], ['zefa', 'danca'], ['nina', 'festeja'], ['lia', 'festeja'], ['joca', 'danca'], ['bel', 'palmas'], ['raimundo', 'acena', 5]];
const CONFETE = ['#ff5a3c', '#ffcf33', '#27c4d6', '#fff6ea', '#e8468f', '#6cc04a'];

export const PLANOS = {
  // ---------- câmera e tempo
  // corte para uma câmera parada, que se aproxima devagar se tiver destino; sem argumento, devolve a câmera ao jogo
  aproxima(q) { const b = document.body.classList; if (q) { this.close = { d: 12, ate: q.de, ...q, t: 0 }; b.add('cine'); this.ui.acao(null); } else { this.close = null; if (!this.cena_) b.remove('cine'); this.jog.cam.pos.set(0, 0, 0); } this.corte(); },
  // depois de um corte o olho se acostuma na hora
  corte() { if (this.posf) this.posf.tO = 0; },
  poeHora(h, fixa = false) { this.ceu.hora = h; this.ceu.ult = -9; this.horaFixa = fixa ? h : false; },
  // espera no tempo do jogo; quem conta é contaEsperas, chamado a cada passo
  aguarda(s) { return new Promise(ok => (this.esperas ||= []).push({ s, ok })); },
  contaEsperas(dt) { const L = this.esperas; if (!L?.length) return; this.esperas = L.filter(e => (e.s -= dt) > 0); for (const e of L) if (e.s <= 0) e.ok(); },
  // enquadra: põe a câmera num ponto do plano p (0 a 1); em pé, abre a lente para caber quem está em cena
  enquadra(cam, p, k) {
    if (document.body.classList.contains('calmo')) k = 1; const r = cam.aspect < 1 ? lerp(Math.min(p.rp || 1.55, 1.3 / cam.aspect), 1, p.cola ? k : 0) : 1, m = (a, b) => [0, 1, 2].map(i => lerp(a[i], b[i], k)), q = m(p.de, p.ate || p.de), o = m(p.olha, p.olha2 || p.olha), f = lerp(p.fov || 50, p.fov2 || p.fov || 50, k) * Math.PI / 360;
    q[1] = Math.max(q[1], this.ter.altura(q[0], q[2]) + (p.baixa || 1.2)); if (p.treme && !document.body.classList.contains('calmo')) { const s = p.treme * .05; q[0] += S(this.t * 31) * s; q[1] += S(this.t * 37 + 2) * s; } cam.position.set(...q); cam.fov = Math.atan(Math.tan(f) * r) * 360 / Math.PI; cam.updateProjectionMatrix(); cam.lookAt(...o);
  },
  // ---------- atores
  ator(id) { return id === 'teo' ? this.jog.p : (this.gId[id] || this.vida.povo.find(q => q.id === id))?.p; },
  pose(id, nome, arg, vel = 5) { const p = this.ator(id), A = this.atores ||= new Map(); if (!p) return; const a = A.get(p); if (!nome) { if (a) { a.alvo = 0; a.vel = vel; } return; } A.set(p, { f: POSES[nome], arg, vel, alvo: 1, k: vel > 50 ? 1 : a && a.f === POSES[nome] ? a.k : 0, g: this.gId[id], s: (p.semente || 0) % 7 }); },
  // põe alguém num piso alto (tablado de cata-vento, cais): poeGente só conhece o chão
  noAlto(id, x, y, z, dir) { const g = this.gId[id], O = this.obras; this.poeGente(id, x, z, dir); if (g.c) O.col.some(g.c); g.c = O.col.cil(x, z, .36, y - .5, y + 1.4); g.pos.y = y; g.p.g.position.y = y; },
  leva(id, x, z, s) { const g = this.gId[id]; if (g.c) { this.obras.col.some(g.c); g.c = null; } (this.idas ||= []).push({ g, a: g.pos.clone(), b: [x, z], t: 0, s }); },
  poeCao(x, y, z, dir) { const c = this.cao; c.pos.set(x, y, z); c.dir = dir; c.vel = 0; c.par = 9; c.fora = 0; c.g.visible = true; },
  // alguém chega para falar de perto: um lugar livre ao lado de Téo, à frente da câmera
  chega(id) { const J = this.jog, p = J.pos, O = this.obras, s0 = J.sobre; for (const R of [1.7, 2.1]) for (let i = 0; i < 9; i++) { const a = J.cam.yaw + (i % 2 ? 1 : -1) * (.35 + (i >> 1) * .4), x = p.x + S(a) * R, z = p.z + C(a) * R, h = J.chao(x, z, p.y + .3); J.sobre = s0; if (Math.abs(h - p.y) > .5 || h < .1 || O.col.tira({ x, y: h + .05, z }, .4, 1.6)) continue; this.noAlto(id, x, h, z, Math.atan2(p.x - x, p.z - z)); J.dir = Math.atan2(x - p.x, z - p.z); return true; } return false; },
  mao(p, i, o) { const c = p.co[i]; return c.localToWorld(o.set(0, c.position.y * 1.12, .02 / (p.D?.alt || 1))); },
  // a cada quadro, depois da animação de todos
  dirige(dt) {
    if (this.pausaT === this.t) dt = 0; this.pausaT = this.t; const t = this.t;
    if (this.idas?.length) this.idas = this.idas.filter(m => { m.t += dt; const k = clamp(m.t / m.s), q = ss(0, 1, k); m.g.pos.x = lerp(m.a.x, m.b[0], q); m.g.pos.z = lerp(m.a.z, m.b[1], q); if (!m.alto) m.g.pos.y = lerp(m.a.y, this.ter.altura(...m.b), q); m.g.p.g.position.copy(m.g.pos); return k < 1; });
    if (this.palco) for (const id of this.palco) { const g = this.gId[id]; if (!g.p.g.visible) { g.p.g.visible = true; g.p.anima(dt, { modo: 'chao', vel: 0, t: t + g.voz }); } }
    if (this.atores) for (const [p, a] of this.atores) { a.k = amortece(a.k, a.g?.falando && !this.close ? 0 : a.alvo, a.vel, dt); if (a.k < .01 && !a.alvo) { this.atores.delete(p); continue; } a.f(p, a.k, t + a.s, a.arg); }
    // com a câmera parada, quem fala mexe a boca e a cabeça sem se virar para Téo
    const f = this.close && dt && this.ui.fl, q = f && !f.pronta && this.gente.find(g => g.nome === f.nome); if (q && !q.falando && q.p.mand) { q.p.mand.rotation.x = Math.max(0, .5 + .5 * S(t * 17) * S(t * 5.3)) * .26 + .03; q.p.cabeca.rotation.x += S(t * 3.3) * .06; q.p.cabeca.rotation.z = S(t * 2.1) * .05; }
    if (this.oculta) { this.jog.p.g.visible = false; this.cao.g.visible = false; }
    if (this.lamp?.visible) { const p = this.lamp.de; p.g.updateMatrixWorld(true); this.mao(p, 0, v); this.lamp.position.set(v.x, v.y - .24, v.z); this.lamp.rotation.set(S(t * 1.9) * .12, p.g.rotation.y, S(t * 1.5) * .1); this.focoL.splice(0, 4, v.x, v.y - .15, v.z, 1.3); }
    if (this.nozinho?.visible) { const p = this.nozinho.de; p.g.updateMatrixWorld(true); this.mao(p, 0, v); this.mao(p, 1, w); this.nozinho.position.copy(v).add(w).multiplyScalar(.5); this.nozinho.rotation.y = p.g.rotation.y; }
    if (this.cordas) { const q = this.jog.pos; this.cordas.forEach((m, i) => { const o = this.obras.moinhos[i]; m.visible = !this.E.moinhos[o.id] && Math.hypot(o.x - q.x, o.z - q.z) < 150; }); }
    if (this.arraial) { const q = this.jog.pos, d = Math.hypot(q.x - 60, q.z - 975); if (d > 62 && !this.cena_) this.desfaz(); else if (d < 62 && dt && (this.tConf = (this.tConf || 0) - dt) < 0) { this.tConf = .07; const a = Math.random() * TAU, R = Math.random() * 13; this.ef.solta(1, { x: 60 + S(a) * R, y: 13 + Math.random() * 3, z: 975 + C(a) * R }, { cor: CONFETE[Math.random() * 6 | 0], k: 1.15, v: 4.4, t: .075, f: 1.6, vy: -1, fy: .3, g: .35, a: 1, esp: 1 }); } }
  },
  lanterna(id) { if (!id) { if (this.lamp) { this.lamp.visible = false; this.focoL.splice(0, 4, 0, -999, 0, 0); } return; } if (!this.lamp) { this.lamp = this.barco.lamp.clone(); this.lamp.scale.setScalar(1.15); this.cena.add(this.lamp); this.ef.focos.push(this.focoL = [0, -999, 0, 0]); } this.lamp.de = this.ator(id); this.lamp.visible = true; this.ef.tl = 0; },
  // o nó azul que Anísio ensina na festa
  corda(id) { if (!id) { if (this.nozinho) this.nozinho.visible = false; return; } if (!this.nozinho) { const g = new Geo(), A = '#2f6fe0'; g.junta(new THREE.TorusKnotGeometry(.075, .02, 48, 6, 2, 3), A); for (const s of [-1, 1]) g.tubo([[s * .08, 0, 0], [s * .2, .03, .02], [s * .24, -.12, .03], [s * .2, -.34, .02]], [.02, .02, .02, .018], A, 6); this.nozinho = this.obras.malha(g); } this.nozinho.de = this.ator(id); this.nozinho.visible = true; },
  // tira tudo o que é de cena: poses, adereços, câmera parada, gente fora do lugar
  limpaCena() { this.ui.legenda(''); this.atores?.clear(); this.esperas = null; this.idas = null; this.palco = null; this.lanterna(); this.corda(); if (this.oculta) { this.oculta = false; this.jog.p.g.visible = true; this.cao.g.visible = true; } if (this.close) this.aproxima(); this.jog.acena = false; if (this.arraial) this.desfaz(); },
  // liga e desliga as rodas conforme o que já foi solto (ou todas, para uma cena)
  ventos(todos) { MOINHOS.forEach((m, i) => { const o = this.obras.moinhos[i], u = U.uMo.value[i], on = todos || !!this.E.moinhos[m.id]; o.solto = on; o.vel = on ? 1.15 : 0; u.w = on ? 1 : 0; u.z = on ? todos ? 4000 : m.raio : 0; }); if (!todos) this.todos(); },

  // ---------- onde a história começa: na estrada, com o portal emoldurando a praça
  nasce() { const J = this.jog, c = J.cam, d = 3.51; J.vai(77.6, 5.1, 1020.6, d); c.pit = .09; c.d = c.dAlvo = 5.4; J.modo = 'chao'; this.poeCao(J.pos.x - C(d) * 1.35 - S(d) * .2, 5, J.pos.z + S(d) * 1.35 - C(d) * .2, d); },
  // a câmera do jogo logo atrás de Téo, para uma cena terminar nela sem corte
  atrasDeTeo() { const J = this.jog, c = J.cam, f = [J.pos.x, J.pos.y + 1.45, J.pos.z], k = C(c.pit) * c.dAlvo; return { de: [f[0] - S(c.yaw) * k, f[1] + S(c.pit) * c.dAlvo, f[2] - C(c.yaw) * k], olha: f }; },

  // ---------- abertura: o vento, a noite da lanterna, Téo no cais, Téo sem dragão e sem vento
  abertura(fim) {
    const O = this.obras, m = O.moinhos[0], f = m.frente, J = this.jog, z = O.caisZ, y = m.alavPos.y, a = Math.atan2(f.x, f.z) + .62, cam = R => [m.x + S(a) * R, m.y + 15 + (46 - R) * .2, m.z + C(a) * R], l = [m.x - f.x * 3.3 - f.z * 1.5, m.z - f.z * 3.3 + f.x * 1.5], fi = this.fitas.pts.findIndex(q => Math.hypot(q.x - 95, q.z - z - 28) < 1); this.tSalva = 60;
    this.nasce(); const jogo = this.atrasDeTeo(), alto = [jogo.de[0] + 7.5, 19, jogo.de[2] + 17];
    this.cine([
      { d: 4.8, de: cam(48), ate: cam(39), olha: [m.x - C(a) * 5, m.y + 20, m.z + S(a) * 5], olha2: [m.x - C(a) * 3, m.y + 22, m.z + S(a) * 3], fov: 52, txt: 'Nesta ilha, o vento nunca faltou.', ini: () => { this.poeHora(16.7, 1); this.ventos(1); this.oculta = true; } },
      { d: 5.6, de: [l[0] - f.x * 5.4 - f.z * 2.6, y + 2.1, l[1] - f.z * 5.4 + f.x * 2.6], ate: [l[0] - f.x * 4.1 - f.z * 1.9, y + 1.75, l[1] - f.z * 4.1 + f.x * 1.9], olha: [l[0] + f.x * 2, y + 2, l[1] + f.z * 2], olha2: [l[0] + f.x * 2, y + 1.75, l[1] + f.z * 2], fov: 48, rp: 1.25, txt: 'Até a noite em que alguém subiu lá com uma lanterna.', ini: () => { this.poeHora(1.2, 1); m.solto = false; J.vai(m.x, y + .1, m.z - .5, 0); this.noAlto('iris', l[0], y, l[1], Math.atan2(f.x, f.z) + .35); this.palco = ['iris']; this.pose('iris', 'lampiao', 0, 99); this.lanterna('iris'); }, cada: k => { for (const q of U.uMo.value) q.w = 1 - k; m.vel = 1.15 * (1 - k) ** 1.4; } },
      { d: 5.2, de: [99.4, 2.35, z + 18], ate: [98.5, 2.45, z + 18.9], olha: [94.4, 2.4, z + 25.5], fov: 44, rp: 1.35, txt: 'Téo veio de longe, atrás do dragão que rugia aqui.', ini: () => { this.poeHora(7.2, 1); this.lanterna(); this.pose('iris'); this.palco = null; this.poeGente('iris'); this.oculta = false; J.p.g.visible = true; this.ventos(); if (fi >= 0) this.fitas.poe(fi, 0); J.vai(95, 1.4, z + 24, .15); J.modo = 'chao'; this.poeCao(96.25, 1.31, z + 24.2, .3); } },
      { d: 6.4, de: alto, ate: jogo.de, olha: [66, 6, 990], olha2: jogo.olha, fov: 50, fov2: 57, cola: 1, txt: 'Não achou dragão. E, sem vento, não tem como ir embora.', ini: () => { this.poeHora(8.2); if (fi >= 0 && !this.E.fitas[fi]) this.fitas.poe(fi, 1); this.nasce(); } },
    ], () => { this.limpaCena(); this.poeHora(8.2); this.ventos(); this.nasce(); fim?.(); });
  },

  // ---------- o dragão do Pico: Téo olha para cima e entende
  local(m) { const s = S(m.ry), c = C(m.ry); return (x, y, z) => [m.x + c * x + s * z, m.y + DECK + y, m.z - s * x + c * z]; },
  async dragao(bia) {
    const m = this.obras.moinhos[5], L = this.local(m), J = this.jog, p = L(-2.3, .05, -1.9), a = L(0, 0, 2.6); J.vai(...p, Math.atan2(a[0] - p[0], a[2] - p[2])); J.modo = 'chao'; this.pose('teo', 'olhaAlto'); { const q = L(-3.4, 0, -1.6); this.poeCao(q[0], q[1], q[2], J.dir); }
    this.aproxima({ de: L(-3.05, 1.05, -3.8), ate: L(-2.75, 1, -3.55), olha: L(-.5, 3.2, 1), fov: 68, baixa: .2, rp: 1.15 }); this.ruge(.5); await this.aguarda(1.4); await bia(['Então era você.', 'O rugido era o vento passando nas suas pás.']); this.aproxima({ de: L(-1.35, 1.35, .75), ate: L(-1.5, 1.4, .4), olha: L(-2.3, 1.55, -1.9), fov: 36, rp: 1.2 }); this.pose('teo', 'olhaAlto', .45, 99); await bia(['Vim de tão longe para lutar com um dragão.', 'E ele só precisava que alguém soltasse o freio.']); this.aproxima(); this.jog.cam.yaw = J.dir;
  },
  ruge(g = 1) { const s = this.som; if (!s.c) return; s.tom(74, 0, 2.6, { g: .3 * g, at: .5, tipo: 'sawtooth', para: 41, rev: .5 }); s.tom(111, .1, 2.2, { g: .14 * g, at: .5, tipo: 'sawtooth', para: 62, rev: .4 }); s.sopro(0, 3.4, 260, .6, 1.1 * g, { tipo: 'lowpass', para: 90, at: .7 }); },

  // ---------- no alto do Pico: Íris vence o medo e a tempestade chega
  noPico() { const m = this.obras.moinhos[5], L = this.local(m), J = this.jog, a = L(1.5, 0, -3.3), b = L(3, .05, -2.45), d = Math.atan2(b[0] - a[0], b[2] - a[2]); this.poeHora(18.55, 1); this.clima.k = Math.max(this.clima.k, .6); this.clima.manda(.85, .12); m.vel = 1.6; J.vai(...b, d + Math.PI); J.modo = 'chao'; this.noAlto('iris', a[0], a[1], a[2], d); { const q = L(3.6, 0, -1.5); this.poeCao(q[0], q[1], q[2], d + 2.6); } this.closePico(1); },
  closePico(i) { const L = this.local(this.obras.moinhos[5]); this.aproxima(i === 1 ? { de: L(5.9, 1.75, -5.35), ate: L(5.5, 1.7, -5), olha: L(2.1, 1.4, -2.75), fov: 44 } : { de: L(4.95, 1.8, -2.85), ate: L(4.75, 1.75, -2.85), olha: L(1.8, 1.4, -3.15), fov: 40, rp: 1.3 }); },
  async ventania(diz) {
    const m = this.obras.moinhos[5], L = this.local(m), T = this.ter, l = LG.torto, k = this.clima, fogo = [l.x + 2, T.altura(l.x + 2, l.z - 6), l.z - 6], iris = x => diz('Íris', x, 270); this.som.toca('trovao'); k.relampago();
    await iris(['Eu disse que esperava lá embaixo. Subi. Morrendo de medo, mas subi.']); this.pose('iris', 'aponta'); await iris(['Olha o mar, Téo. É ela. A mesma de um ano atrás.']);
    await this.filme([
      { d: 4.4, de: L(-15, -9, 17), ate: L(-13, -7, 20), olha: L(0, 5, 0), fov: 58, treme: 1, txt: 'Três dias de vento guardado. Tudo de uma vez.', ini: () => { this.close = null; this.poeHora(19, 1); this.jog.cam.yaw = Math.atan2(15, -17); k.k = .95; k.manda(1, .3); this.som.toca('trovao'); }, cada: (q, dt, t) => { m.vel = 3.4; if (t > 1.1 && !this.rl) { this.rl = 1; k.yaw = Math.atan2(15, -17) + (this.ladoR || .3); k.relampago(); } } },
      { d: 4.8, de: [l.x - 76, 2.2, l.z - 58], ate: [l.x - 66, 2.7, l.z - 51], olha: [fogo[0], fogo[1] + 1.5, fogo[2]], fov: 30, txt: 'E alguém, lá no escuro, esperando uma luz.', ini: () => { this.rl = 0; this.poeHora(20.6, 1); this.palco = ['anisio']; this.poeGente('anisio', fogo[0] - 1.4, fogo[2] - 1.1, Math.atan2(-76, -58)); this.pose('anisio', 'medo', 0, 99); } },
    ], () => { this.palco = null; this.pose('anisio'); this.poeHora(19.2, 1); this.pose('iris'); this.closePico(2); });
    await iris(['A ilha do Anísio é baixa. Até de manhã a água passa por cima.', 'Desce para o farol e acende aquela luz. Sem ela ninguém volta. Eu te encontro na praia!']);
  },
  // uma cena no meio de uma conversa: quando acaba, Téo continua sem se mexer
  filme(planos, depois) { return new Promise(ok => this.cine(planos, () => { this.preso = true; depois?.(); ok(); })); },
  // o farol acende no meio da tempestade
  farolAceso() { const f = this.obras.farolTopo; return this.filme([{ d: 5, de: [f.x + 74, 3.5, f.z + 118], ate: [f.x + 64, 4.5, f.z + 104], olha: [f.x, f.y - 5, f.z], fov: 42, txt: 'Um ano depois, a luz voltou.' }]); },

  // ---------- reencontro na praia, ao amanhecer
  poeReencontro([x, z], praia) {
    const T = this.ter, n = T.normal(x, z), d = Math.atan2(n.x, n.z), s = [S(d), C(d)], l = [C(d), -S(d)], P = (a, b) => [x + l[0] * a + s[0] * b, z + l[1] * a + s[1] * b], R = this.reenc = { P, y: (a, b) => T.altura(...P(a, b)), d }, para = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]), i = P(-.78, 0), a = P(.78, 0), t = P(-3.4, -2.6), ti = P(-4.5, -1.7), J = this.jog;
    this.barco.passageiro = null; this.barco.poe(...praia, d + 2.6); this.poeHora(6.5, 1); this.clima.k = 0; this.clima.manda(0, 1); U.uRaio.value = 0; this.gId.anisio.levado = false; this.poeGente('iris', ...i, para(i, a)); this.poeGente('anisio', ...a, para(a, i)); this.poeGente('tiao', ...ti, para(ti, [x, z])); J.vai(t[0], T.altura(...t) + .05, t[1], para(t, [x, z])); J.modo = 'chao'; { const c = P(-2.5, -3.2); this.poeCao(c[0], T.altura(...c), c[1], para(c, [x, z])); } this.closePraia(0);
  },
  closePraia(i) { const { P, y } = this.reenc, h = y(0, 0), q = (a, b, e) => { const r = P(a, b); return [r[0], h + e, r[1]]; }; this.aproxima([
    { de: q(.5, -4.1, 1.5), ate: q(.3, -3.6, 1.45), olha: q(0, 0, 1.12), fov: 40, d: 9, baixa: .5, rp: 1.5 },
    { de: q(.9, -3.1, 1.42), ate: q(-.7, -2.7, 1.42), olha: q(0, 0, 1.2), fov: 38, d: 7, baixa: .5, rp: 1.25 },
    { de: q(-1.2, -.4, 1.5), ate: q(-1.5, -.7, 1.5), olha: q(-3.5, -2.6, 1.15), fov: 44, d: 9, baixa: .5, rp: 1.45 }][i]); },
  async cenaPraia(diz) {
    const { P } = this.reenc, iris = x => diz('Íris', x, 270), an = x => diz('Anísio', x, 170); await iris(['Você demorou.']); await an(['O vento atrasou.']); await iris(['Fui eu que atrasei ele. Me perdoa.']); await an(['Eu é que não te escutei no cais. Estamos quites, mana.']);
    this.closePraia(1); this.pose('iris', 'corre', 0, 14); this.pose('anisio', 'corre', 0, 14); this.leva('iris', ...P(-.25, 0), .62); this.leva('anisio', ...P(.25, 0), .62); await this.aguarda(.5); this.pose('iris', 'abraca', 1, 9); this.pose('anisio', 'abraca', -1, 9); this.som.toca('ok'); await this.aguarda(3.4);
    await an(['Agora me conta: quem é esse cavaleiro que navega melhor que nós dois?']); this.closePraia(2); this.pose('teo', 'acena'); this.pose('tiao', 'palmas'); await iris(['É o Téo. Veio lutar com um dragão e acabou devolvendo o vento.']);
  },

  // ---------- a festa na praça
  arco(i) { const a = .58 + (i - 6) * .17, R = 9.4 + (i % 2) * 1.1; return [60 + S(a) * R, 975 + C(a) * R]; },
  reune() {
    const J = this.jog; this.arraial = true; ARCO.forEach(([id, pose, arg], i) => { const [x, z] = this.arco(i), d = Math.atan2(69 - x, 993 - z), g = this.gId[id]; if (id === 'anisio' && !this.camp.on) return; if (g) this.poeGente(id, x, z, d); else { const q = this.vida.povo.find(q => q.id === id); q.pos.set(x, this.ter.altura(x, z), z); q.dir = d; q.alvo = null; q.vel = 0; q.t = 1e6; } this.pose(id, pose, arg); }); this.pose('dora', 'acena', 8);
    J.vai(66.6, 5.05, 985, .45); J.modo = 'chao'; J.cam.yaw = .45 + Math.PI; J.cam.pit = .12; this.poeCao(67.9, 5, 985.2, .5); this.pose('teo', 'acena', 7);
  },
  desfaz() { this.arraial = null; for (const [id] of ARCO) { this.pose(id); const g = this.gId[id]; if (g) { if (id !== 'anisio') this.poeGente(id); } else { const q = this.vida.povo.find(q => q.id === id); q.t = Math.random() * 4; } } this.pose('dora'); if (this.camp.on && this.camp.S?.fim) this.camp.casaDeles(); },
  // o final em quatro planos; na ilha livre, sem o capitão e sem legenda
  planosFinal(leg) {
    const O = this.obras, z = O.caisZ, m = O.moinhos[0], d = Math.atan2(60 - m.x, 975 - m.z) - .35, X = S(d), Z = C(d), y = m.alavPos.y, t = [m.x + X * 4.1, m.z + Z * 4.1], pe = innerWidth < innerHeight ? 9.5 : 6, L = [
      { d: 7, de: [67.4, 7.6, 995.4], ate: [66.6, 6.6, 990.2], olha: [64, 6.9, 981.5], olha2: [64, 6.5, 981], fov: 50, rp: 1.45, txt: 'Naquela tarde, ninguém na vila trabalhou.', ini: () => { this.poeHora(15.6, 1); this.reune(); } },
      { d: 6.4, de: [99.6, 2.3, z + 20.4], ate: [98.6, 2.35, z + 21.2], olha: [94.9, 2.1, z + 26.2], fov: 42, rp: 1.35, txt: 'O capitão ensinou o nó para quem quis aprender.', ini: () => { this.poeHora(16.4, 1); this.oculta = true; const y0 = 1.31, a = [95.5, z + 26.4], para = (p, q) => Math.atan2(q[0] - p[0], q[1] - p[1]), foco = [97.2, z + 23.6]; this.noAlto('anisio', a[0], y0, a[1], para(a, foco)); for (const [id, x, e] of [['nina', 96.7, 25.7], ['tiao', 94.1, 26.9], ['iris', 94.3, 25.2]]) { const p = [x, z + e]; this.noAlto(id, p[0], y0, p[1], para(p, a)); this.pose(id, id === 'tiao' ? 'palmas' : 'espia'); } this.pose('tiao'); this.pose('anisio', 'ensina'); this.corda('anisio'); } },
      { d: 6.4, de: [866, 30, 1078], ate: [846, 25, 1056], olha: [790, 26, 985], fov: 48, rp: 1.2, txt: 'E o farol nunca mais ficou apagado.', ini: () => { this.poeHora(19.12, 1); this.corda(); this.pose('nina'); O.farolLiga.value = 1; } },
      { d: 8, de: [t[0] - X * 2.9 - Z * 2.5, y + 2.1, t[1] - Z * 2.9 + X * 2.5], ate: [t[0] - X * 2.4 - Z * 2.1, y + 2, t[1] - Z * 2.4 + X * 2.1], olha: [t[0] + X * 20 + Z * pe, y - 3, t[1] + Z * 20 - X * pe], fov: 54, txt: 'O vento às vezes assusta. Mas é ele que traz a gente de volta.', ini: () => { this.poeHora(16.9, 1); O.farolLiga.value = this.E.farol ? 1 : 0; this.oculta = false; this.jog.p.g.visible = true; this.pose('teo', null, 0, 99); this.jog.vai(t[0], y + .05, t[1], d + .25); this.jog.modo = 'chao'; this.poeCao(t[0] - Z * 1.05, y + .02, t[1] + X * 1.05, d + .3); } },
    ]; return leg ? L : [L[0], this.E.farol && L[2], L[3]].filter(Boolean).map(p => ({ ...p, txt: '' }));
  },
  depoisDaFesta() { this.corda(); this.oculta = false; this.jog.p.g.visible = true; this.poeHora(16.8); this.reune(); this.pose('teo', null); const c = this.jog.cam; c.dAlvo = c.d = 5.4; },

  // ---------- as torres: placa da escada, porta emperrada e a corda azul no freio
  enfeitaTorres() {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 150; const q = cv.getContext('2d'); q.fillStyle = '#e9d3a6'; q.fillRect(0, 0, 512, 150); q.strokeStyle = '#c9a877'; q.lineWidth = 3; for (const y of [38, 76, 113]) { q.beginPath(); q.moveTo(0, y); q.lineTo(512, y + 3); q.stroke(); } q.fillStyle = '#7a2f1c'; q.font = '700 78px Georgia, serif'; q.textBaseline = 'middle'; q.fillText('ESCADA', 26, 80); q.beginPath(); for (const [x, y] of [[392, 64], [436, 64], [436, 40], [488, 76], [436, 112], [436, 88], [392, 88]]) q.lineTo(x, y); q.fill();
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; const mt = veste(new THREE.MeshLambertMaterial({ map: tx }), {}), O = this.obras, g = new Geo(), A = '#2f6fe0', h = new Geo(); g.cil(.07, .09, 2.5, '#7d5436', 0, .9, -.07, 7); g.caixa(1.94, .62, .07, '#8a5a3a', .28, 1.75, 0, 0, 0, -.03); const gg = g.fim(), pl = new THREE.PlaneGeometry(1.84, .54);
    // a corda dá voltas no toco e na alavanca e sobra uma ponta
    for (const y of [.2, .3, .4]) h.tubo([[-.49, y, .33], [.49, y + .02, .33], [.49, y, -.33], [-.49, y - .02, -.33], [-.49, y, .33]], [.036, .036, .036, .036, .036], A, 6); for (let i = 0; i < 4; i++) h.junta(new THREE.TorusGeometry(.125, .034, 6, 14).rotateX(Math.PI / 2 + (i % 2 ? .14 : -.14)).translate(0, .62 + i * .065, 0), A); for (const s of [-1, 1]) h.tubo([[s * .1, .7, .06], [s * .3, .56, .22], [s * .48, .4, .31]], [.034, .034, .034], A, 6); h.junta(new THREE.TorusKnotGeometry(.075, .03, 40, 6, 2, 3).translate(0, .78, .15), A); h.tubo([[.05, .74, .2], [.18, .55, .4], [.3, .1, .5], [.52, .03, .62]], [.034, .034, .032, .03], A, 6); const hh = h.fim();
    this.cordas = O.moinhos.map(m => { const L = this.local(m), [x, , z] = L(2.75, 0, 5.1), y = this.ter.altura(x, z); O.malha(gg, x, y, z, m.ry); const p = O.malha(pl, x + C(m.ry) * .28 + S(m.ry) * .04, y + 1.75, z - S(m.ry) * .28 + C(m.ry) * .04, m.ry, mt, false); p.rotation.order = 'YXZ'; p.rotation.z = -.03; O.col.cil(x, z, .12, y - 1, y + 2); const c = O.malha(hh, m.alavPos.x, m.alavPos.y, m.alavPos.z, m.ry); c.visible = false; return c; });
  },
  portasTorre(pe) { for (const m of this.obras.moinhos) pe(v.set(m.x + m.frente.x * 4.9, m.y, m.z + m.frente.z * 4.9), 1.9, 'Abrir a porta', () => { this.som.toca('erro'); this.ui.dica('Emperrada. A escada fica do outro lado da torre.', 6); }); },
  // para onde apontar enquanto o freio não foi solto: a torre, a escada, o freio
  alvoTorre(i) { const m = this.obras.moinhos[i], p = this.jog.pos; if (Math.hypot(m.x - p.x, m.z - p.z) > 120) return { x: m.x, y: m.y + DECK + 5, z: m.z, nome: m.nome }; if (p.y < m.y + DECK - 2) { const e = this.obras.col.escadas.reduce((a, b) => Math.hypot(b.x - m.x, b.z - m.z) < Math.hypot(a.x - m.x, a.z - m.z) ? b : a); return { x: e.x + e.nx * .6, y: e.y0 + 1, z: e.z + e.nz * .6, nome: 'Escada' }; } return { x: m.alavPos.x, y: m.alavPos.y, z: m.alavPos.z, nome: 'Freio' }; },
};
