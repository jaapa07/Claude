// Os golpes no jogo: sequência, golpe no ar, na corrida e carregado; mira, avanço, impacto, tiros, esquiva. As poses ficam em golpes-dados.js.
import * as THREE from 'three';
import { clamp, dAng, amortece } from './ruido.js';
import { avalia, TAM, I } from './corpo.js';
import { GOLPES } from './golpes-dados.js';
import { Marcas } from './marcas.js';
import { Treino } from './treino.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), a = V(), b = V(), c = V(), TAU = Math.PI * 2, volta = x => x - TAU * Math.round(x / TAU), S = Math.sin, C = Math.cos;
// ponta e começo do rastro, no espaço da arma
const LAMINA = { teo: [[0, -.83, 0], [0, -.3, 0]], aurora: [[0, .66, 0], [0, .28, 0]], celeste: [[-.03, .36, 0], [-.01, .12, 0]], caio: [[0, -.76, 0], [0, -.22, 0]] }, COR = { teo: '#dcefff', aurora: '#ffc08a', celeste: '#6fd8ff', caio: '#a9c0ff', lis: '#c8fff0' }, LONGO = { lis: 1, celeste: 1 };

// quem golpeia: guarda o golpe em curso e devolve a pose de cada quadro
export class Lutador {
  constructor(G, id, p) { this.G = G; this.id = id; this.p = p; this.D = GOLPES[id]; this.m = null; this.t = 0; this.n = 0; this.memo = 9; this.fila = 0; this.pose = { v: new Float32Array(TAM), w: 0 }; this.ant = new Float32Array(TAM); this.mix = 0; this.trava = 0; this.carga = 0; this.av = 0; this.im = 0; this.usouAr = 0; this.mira = null; }
  get ativo() { return !!this.m; }
  // quanto o direcional ainda move o corpo durante o golpe
  get solto() { return this.m ? this.m.solto || 0 : 1; }
  comeca(m, tipo) { this.ant.set(this.pose.v); this.mix = this.pose.w > .02 ? 1 : 0; this.m = m; this.tipo = tipo; this.t = 0; this.im = 0; this.fila = 0; this.memo = 0; this.trava = 0; this.sopro = 0; this.enf = null; this.p0 = (this.p0 || V()).copy(this.pos); this.G.som(this, m.som); }
  // giro ou mortal do pulo duplo: enfeite, qualquer golpe passa por cima
  enfeita(ate) { this.enf = { c: this.D.duplo.c, t: 0, ate }; this.G.j.som.toca('golpe', { g: .5 }); }
  solta() { this.m = null; this.av = 0; this.carga = 0; this.fila = 0; }
  passo(dt) {
    const P = this.pose, m = this.m; P.arco = P.flecha = false; this.p.lutando = !!m; if (!m && this.enf) { const f = this.enf; f.t += dt; if (f.t > f.c.d || f.ate?.()) { this.enf = null; this.sai = 9; } else { avalia(f.c, f.t, P.v); P.v[I.gr] = volta(P.v[I.gr]); P.v[I.vi] = volta(P.v[I.vi]); P.w = Math.min(1, P.w + dt / .05); return; } } if (!m) { this.memo += dt; this.av = 0; P.w = Math.max(0, P.w - dt * (this.sai || 6)); if (P.w <= 0) this.mix = 0; return; } if (this.trava > 0) { this.trava -= dt; dt *= .06; } this.sai = 6; this.t += dt; const t = this.t; let v = 0; if (m.av) for (const [t0, t1, q] of m.av) if (t >= t0 && t < t1) v = q; this.av = v;
    avalia(m.c, Math.min(t, m.c.d), P.v); P.v[I.gr] = volta(P.v[I.gr]); P.v[I.vi] = volta(P.v[I.vi]); if (this.tipo === 'prepara') { const k = Math.min(1, this.carga); P.v[I.bc] += S(t * 70) * .004 * k; P.v[I.bc + 1] += S(t * 3) * .008; } if (this.mix > 0) { this.mix = Math.max(0, this.mix - dt / .075); const k = this.mix * this.mix * (3 - 2 * this.mix), A = this.ant; for (let i = 0; i < TAM; i++) P.v[i] += (A[i] - P.v[i]) * k; }
    P.w = Math.min(1, P.w + dt / .055); if (m.arco) { P.arco = t > m.arco[0] + .03 && t < m.arco[1]; P.flecha = t > m.arco[0] && t < m.arco[1]; } if (m.som2 && !this.sopro && t > m.som2) { this.sopro = 1; this.G.som(this, m.som); }
    if (m.im) while (this.im < m.im.length && t >= m.im[this.im].t) this.G.impacto(this, m.im[this.im++]);
  }
}

export class Golpes {
  constructor(j) { this.j = j; this.mk = new Marcas(j.cena, j.ef); this.mk.aquece(); this.treino = new Treino(j); this.eu = null; this.seg = 0; j.batidas = []; }
  lutador(id, p) { return p.luta?.id === id ? p.luta : p.luta = new Lutador(this, id, p); }
  // o que dá para acertar por perto, na direção para onde se quer ir
  procura(pos, dir, R, meia) { let m = null, mk = 1e9; for (const q of this.alvos()) { const dx = q.x - pos.x, dz = q.z - pos.z, d = Math.hypot(dx, dz); if (d > R || d < .2 || Math.abs(q.y - pos.y - 1) > 6) continue; const g = Math.abs(dAng(dir, Math.atan2(dx, dz))); if (g > (d < 2.2 ? meia * 1.5 : meia)) continue; const k = d * (1 + g * 1.4); if (k < mk) { mk = k; m = q; } } return m; }
  alvos() { return [...this.treino.alvos(), ...(this.j.brisas?.alvos?.() || [])]; }
  // ---------- quem joga
  passo(dt, E, livre) {
    const j = this.j, J = j.jog, id = j.cia?.eu || 'teo', l = this.eu = this.lutador(id, J.p); J.luta = l; l.pos = J.pos; l.dono = 1; const chao = J.modo === 'chao', ar = J.modo === 'ar', D = l.D; j.batidas.length = 0;
    if (J.modo !== 'ar') l.usouAr = 0; if (l.m && !(chao || ar) || !livre && l.tipo !== 'esquiva' && l.m || J.pose) l.solta();
    j.entrada = E; const toca = livre && (E.foi('golpe') || E.foi('clique')), segura = livre && E.tem('golpe'), mag = Math.hypot(E.x, E.y), cy = J.cam.yaw, quer = mag > .3 ? Math.atan2(S(cy) * E.y - C(cy) * E.x, C(cy) * E.y + S(cy) * E.x) : null; this.seg = segura ? this.seg + dt : 0;
    this.tc = chao && livre ? (this.tc || 0) + dt : 0; if (livre && chao && this.tc > .12 && E.foi('solta') && J.folego > 4 && !J.cansado && J.tTrava <= 0 && (!l.m || l.t > l.m.sol && l.tipo !== 'esquiva' || l.t > l.m.jan || l.tipo === 'prepara')) { J.gasta(9); this.aponta(l, quer ?? J.dir, 0); l.comeca(D.esquiva, 'esquiva'); l.fugiu = quer == null ? 1 : 0; }
    if (toca) { if (!l.m) this.ataca(l, quer, chao, ar); else if (l.t > .07) l.fila = 1; }
    const m = l.m; if (m) {
      const t = l.t; if (l.tipo === 'prepara') { l.carga += dt / .7; if (l.carga >= 1 && !l.cheio) { l.cheio = 1; j.som.toca('cheio'); this.brilha(l, 14); E.vibra?.(60, .2, .5); } if (l.carga > .25 && (this.tb = (this.tb || 0) - dt) < 0) { this.tb = .07; this.brilha(l, 1); } if (LONGO[id]) l.mira = this.rumo(l, quer); else if (quer != null) l.mira = quer; if (!segura) { if (l.carga > .35 && chao) { this.aponta(l, l.mira ?? J.dir, LONGO[id]); l.forca = Math.min(1, l.carga); l.comeca(D.carga, 'carga'); J.gasta(6); } else l.solta(); } else if (!chao) l.solta(); }
      else if (l.fila && t >= m.jan && (chao || ar && !l.usouAr)) { if (l.tipo === 'combo' || l.tipo === 'corrida' || l.tipo === 'carga' || l.tipo === 'pouso' || l.tipo === 'esquiva') this.ataca(l, quer, chao, ar, 1); }
      else if (chao && segura && this.seg > .24 && t >= m.fim && l.tipo !== 'esquiva') { l.carga = 0; l.cheio = 0; l.comeca(D.prepara, 'prepara'); }
      else if (l.tipo === 'ar' && m.chao && chao) { this.queda = Math.min(1.6, (l.y0 - J.pos.y) / 4 + .6); l.comeca(m.chao, 'pouso'); }
      else if (t >= m.d || t >= m.fim && mag > .45 && !l.fila || ar && l.tipo !== 'ar' && l.tipo !== 'esquiva' && t > .12 || chao && l.tipo === 'ar' && !m.chao) { l.sai = t >= m.d ? 5 : 9; l.solta(); }
    }
    if (l.m && l.mira != null && l.t < .16) J.dir += dAng(J.dir, l.mira) * (1 - Math.exp(-26 * dt)); else if (l.m && l.tipo === 'prepara' && l.mira != null) J.dir += dAng(J.dir, l.mira) * (1 - Math.exp(-9 * dt));
    l.dir = J.dir; J.golpe = l.m && l.tipo !== 'esquiva' && l.tipo !== 'prepara' ? 1 : 0; this.mk.passo(dt, (p, r, f) => this.acha(p, r, f), (f, k, no) => this.chega(f, k, no)); this.treino.passo(dt);
  }
  rumo(l, quer) { const J = this.j.jog, base = l.dono ? J.cam.yaw : l.dir, q = quer != null && Math.abs(dAng(base, quer)) > 1.2 ? quer : base, x = this.procura(l.pos, q, 26, .42); l.alvo = x; return x ? Math.atan2(x.x - l.pos.x, x.z - l.pos.z) : q; }
  aponta(l, d, longe) { l.mira = longe ? this.rumo(l, null) : d; if (!longe) l.alvo = null; }
  ataca(l, quer, chao, ar, liga) {
    const J = this.j.jog, D = l.D, longe = LONGO[l.id]; if (longe) l.mira = this.rumo(l, quer); else { const d = quer ?? J.dir, x = this.procura(l.pos, d, 3.6, .95); l.alvo = x; l.mira = x ? Math.atan2(x.x - l.pos.x, x.z - l.pos.z) : d; }
    if (ar) { if (l.usouAr) return; l.usouAr = 1; l.y0 = J.pos.y; l.comeca(D.ar, 'ar'); if (D.ar.sobe) J.vel.y = Math.max(J.vel.y * .4, D.ar.sobe); if (D.ar.frente) { J.vel.x = S(l.mira) * D.ar.frente * .4; J.vel.z = C(l.mira) * D.ar.frente * .4; } return; }
    if (!chao) return; if (!liga && J.correndo && J.vh > 6.5 || liga && l.tipo === 'esquiva' && quer != null) { l.n = 0; l.comeca(D.corrida, 'corrida'); return; }
    l.n = liga && l.tipo === 'combo' || l.memo < .3 && l.tipo === 'combo' ? (l.n + 1) % D.combo.length : 0; l.comeca(D.combo[l.n], 'combo');
  }
  // ---------- quem vai junto imita: o mesmo tipo de golpe, no jeito dele
  imita(s, dt) {
    const l = this.lutador(s.id, s.p), J = this.j.jog, e = this.eu; l.pos = s.pos; l.dir = s.dir; l.dono = 0; if (!e) return l; if (s.modo !== 'chao' && l.m) l.solta();
    if (e.m && e.tipo !== 'prepara' && e.m !== s.viu) { s.viu = e.m; if (e.tipo !== 'pouso') s.vez = .14; } if (!e.m) s.viu = null; if (s.vez > 0 && (s.vez -= dt) <= 0 && s.modo === 'chao' && (!l.m || l.t > l.m.jan * .8)) { const t = e.tipo === 'esquiva' ? null : e.tipo === 'carga' ? 'carga' : 'combo'; if (t) { const x = this.procura(s.pos, J.dir, LONGO[s.id] ? 26 : 3.6, 1.1); l.alvo = x; l.mira = x ? Math.atan2(x.x - s.pos.x, x.z - s.pos.z) : J.dir; if (t === 'carga') l.comeca(l.D.carga, 'carga'); else { l.n = l.memo < .8 || l.m ? (l.n + 1) % l.D.combo.length : 0; l.comeca(l.D.combo[l.n], 'combo'); } } }
    if (l.m) { if (l.mira != null && l.t < .2) s.dir += dAng(s.dir, l.mira) * (1 - Math.exp(-20 * dt)); if (l.t >= l.m.d || l.t > l.m.fim && s.vel > 2.5) { l.sai = 5; l.solta(); } } return l;
  }
  // depois da pose pronta: rastro da arma e vento em volta
  depois(l, dt) {
    const m = l.m, L = LAMINA[l.id], t = this.j.t; if (L) { const r = this.mk.rastros[l.id]; if (m?.ra && l.t >= m.ra[0] && l.t <= m.ra[1] && !(l.trava > 0)) { const M = l.p.espada.matrixWorld; this.mk.rastro(l.id, COR[l.id]).poe(a.set(...L[0]).applyMatrix4(M), b.set(...L[1]).applyMatrix4(M), t); } r?.passo(t); }
    if (!m) return; const ef = this.j.ef, p = l.pos; if (m.vento && (l.av > 6 || l.tipo === 'ar')) ef.solta(2, a.set(p.x + S(l.dir) * 1.2, p.y + 1.1, p.z + C(l.dir) * 1.2), { cor: '#d8fff4', k: 1.7, v: .4, t: .24, f: 3, a: .6, esp: 1 }); if (m.luz && l.t < m.fim) ef.solta(1, a.set(p.x, p.y + .8, p.z), { cor: '#9fd8ff', k: 2, v: .7, t: .16, f: .6, a: .7, esp: .9 });
    if (l.id === 'celeste' && m.ra && l.t > m.ra[0] && l.t < m.ra[1]) ef.solta(1, a.set(-.03, .3, 0).applyMatrix4(l.p.espada.matrixWorld), { cor: '#7fd8ff', k: 2.2, v: .5, t: .1, f: .4, a: .8, esp: .1 });
  }
  brilha(l, n) { const p = l.id === 'lis' ? a.set(0, 0, 0).applyMatrix4(l.p.escudo.matrixWorld) : a.set(...LAMINA[l.id][0]).multiplyScalar(.8).applyMatrix4(l.p.espada.matrixWorld); this.j.ef.solta(n, p, { cor: COR[l.id], k: 2.2, v: .5, t: .1, f: n > 3 ? 3 : .8, vy: .3, a: .8, esp: n > 3 ? .2 : .5 }); }
  som(l, n) { if (n && (l.dono || l.pos && this.j.jog.pos.distanceTo(l.pos) < 20)) this.j.som.toca(n, { g: l.dono ? 1 : .45, i: l.n || 0 }); }
  treme(l, f) { if (!l.dono) return; const c = this.j.jog.cam; c.treme = Math.max(c.treme, f); this.j.entrada?.vibra?.(40 + 120 * f, f, f * .6); }
  impacto(l, im) {
    const j = this.j, p = l.pos, d = l.dir; if (im.k === 'flecha' || im.k === 'orbe') return this.atira(l, im); let f = im.f || 0; if (im.risco) f = 1.3 - (Math.hypot(p.x - l.p0.x, p.z - l.p0.z) + 1.3) * im.f; const x = p.x + S(d) * f + C(d) * (im.lado || 0), z = p.z + C(d) * f - S(d) * (im.lado || 0);
    if (im.k === 'estrela') { const x2 = l.alvo && im.forte ? l.alvo.x : x, z2 = l.alvo && im.forte ? l.alvo.z : z, h = Math.max(j.ter.altura(x2, z2), 0); this.mk.orbe(V(x2 - S(d) * 3.4, h + 11, z2 - C(d) * 3.4), V(S(d) * 9.3, -30, C(d) * 9.3), { cai: 1, dono: l, forte: im.forte, r: .17 }); return; }
    if (im.risco) { this.mk.risco(a.set(x, p.y + 1.05, z), d + (Math.random() - .5) * 1.6, 0, 2.4); j.som.toca('golpe', { g: .7, i: 2 }); }
    const q = { x, y: p.y + (im.y ?? 1), z, r: im.r, forte: im.forte || 0, k: im.k, l, dir: d, ate: f > .8 }, h = j.jog.sobre && l.dono ? p.y : j.ter.altura(x, z), pegou = this.bate(q);
    if (im.k === 'baque' || im.k === 'luz') { const N = j.jog.sobre && l.dono ? null : j.jog.normalLarga(x, z).clone(), lz = im.k === 'luz', perto = Math.abs(h - p.y) < 1.4; if (perto) this.mk.anel(a.set(x, h + .07, z), N, (im.r + .5) * (l.tipo === 'pouso' ? this.queda || 1 : 1), lz ? '#7fd8ff' : l.id === 'aurora' ? '#ffdcb0' : '#fff2d8', lz ? .7 : .42); if (im.forte) { if (perto) { j.som.toca('baque', { g: .5 + im.forte * .3 }); const n = lz ? 16 : 8 + im.forte * 5; for (let i = 0; i < n; i++) { const g = i / n * TAU; j.ef.solta(1, a.set(x + S(g) * .5, h + .15, z + C(g) * .5), lz ? { cor: '#9fe4ff', k: 2, v: .9, t: .16, vx: S(g) * 5, vz: C(g) * 5, vy: 1.4, f: .5, a: .8, esp: .1 } : { cor: '#cdbb95', v: .8, t: .42, vx: S(g) * 4, vz: C(g) * 4, vy: .7, f: .6, a: .4, esp: .2 }); } } this.treme(l, .28 + im.forte * .12); } }
    if (l.dono && pegou) { l.trava = im.forte ? .085 : .055; this.treme(l, im.forte ? .42 : .24); }
  }
  // o golpe chega: capim, boneco, tronco, pedra, brisa
  bate(q) {
    const j = this.j, l = q.l; j.batidas.push(q); const n = this.treino.bate(q); if (l.dono || l.id === 'caio') { const R = q.k === 'ponta' ? .5 : q.r * .75, m = q.k === 'ponta' ? 1 : q.r > 2 ? 5 : 3; for (let i = 0; i < m; i++) { const g = q.r > 1.9 ? i / m * TAU : q.dir + Math.PI / 2 + (i - (m - 1) / 2) * Math.PI * .9; j.corta(q.x + (m > 1 && (i !== (m - 1) / 2 || q.r > 1.9) ? S(g) * R : 0), q.z + (m > 1 && (i !== (m - 1) / 2 || q.r > 1.9) ? C(g) * R : 0), l.pos.y, l.dono && j.jog.sobre, m > 3 ? .5 : .8); } }
    if (n) return n; const K = this.kk ||= []; K.length = 0; j.arv.colisores(q.x, q.z, K); let bem = 0; for (const c of K) { const dx = c[0] - l.pos.x, dz = c[1] - l.pos.z, d = Math.hypot(dx, dz); if (q.y < c[3] || q.y - .4 > c[4] || Math.hypot(c[0] - q.x, c[1] - q.z) > c[2] + q.r * .55 || Math.abs(dAng(q.dir, Math.atan2(dx, dz))) > 1.3) continue; const s = Math.max(0, d - c[2]) / (d || 1); this.lasca(l.pos.x + dx * s, q.y, l.pos.z + dz * s, c[5], c); bem = 1; break; } return bem;
  }
  lasca(x, y, z, pedra, c) { const j = this.j; j.som.toca('lasca', { pedra }); j.ef.solta(7, a.set(x, y, z), pedra ? { cor: '#fff0c0', k: 2, v: .3, t: .06, f: 5, g: 9, esp: .1 } : { cor: '#8a6238', v: .6, t: .09, f: 3.4, g: 9, a: 1, esp: .15 }); if (!pedra) j.ef.solta(6, b.set(c[0], c[4] - 1, c[1]), { cor: '#7fa03e', v: 1.8, t: .15, f: 1.4, vy: -.6, g: .8, a: 1, esp: 2.6 }); }
  // ---------- tiros
  atira(l, im) {
    const j = this.j, J = j.jog, d = l.dir, n = im.n || 1; l.p.g.updateMatrixWorld?.(); const o = l.id === 'lis' ? V(.01, -.05, .1).applyMatrix4(l.p.escudo.matrixWorld) : V(-.03, .36, 0).applyMatrix4(l.p.espada.matrixWorld);
    // sem alvo, vai para onde a câmera olha
    const x = l.alvo; if (x && Math.abs(dAng(d, Math.atan2(x.x - l.pos.x, x.z - l.pos.z))) < .6) c.set(x.x, x.y, x.z); else { const pit = l.dono && !im.baixo ? clamp(.07 - J.cam.pit * .55, -.5, .6) : 0, R = im.baixo ? 8 : 34; c.set(l.pos.x + S(d) * R, im.baixo ? Math.max(0, j.ter.altura(l.pos.x + S(d) * R, l.pos.z + C(d) * R)) + .3 : o.y + Math.tan(pit) * R, l.pos.z + C(d) * R); }
    // colado no alvo a mão já passou dele: o tiro sai de dentro do peito
    if (x && Math.hypot(x.x - l.pos.x, x.z - l.pos.z) < 1.7) o.set(l.pos.x + S(d) * .3, o.y, l.pos.z + C(d) * .3);
    for (let i = 0; i < n; i++) { const L = o.distanceTo(c), v = l.id === 'lis' ? (im.forte > 1 ? 62 : 44) : 19, g = (i - (n - 1) / 2) * .16 + (im.lado || 0), w = c.clone().sub(o).normalize().applyAxisAngle(b.set(0, 1, 0), g).multiplyScalar(v); if (l.id === 'lis') { w.y += L / v * 2.5; this.mk.flecha(o, w, { forte: im.forte || 0, dono: l }); } else { if (x) w.y += 1.5; this.mk.orbe(o, w, { alvo: x && !im.lado ? x : null, dono: l }); } }
    if (l.id === 'lis') { j.ef.solta(im.forte > 1 ? 12 : 4, o, { cor: '#d8fff4', k: 1.6, v: .35, t: .14, f: im.forte > 1 ? 4 : 1.6, a: .6, esp: .15 }); if (l.dono) this.treme(l, im.forte > 1 ? .3 : .1); } else j.ef.solta(6, o, { cor: '#9fd8ff', k: 2, v: .35, t: .12, f: 2, a: .8, esp: .1 });
  }
  acha(p, r, f) {
    const j = this.j, h = j.ter.altura(p.x, p.z), w = j.jog.agua(p.x, p.z); const x = this.treino.toca(p, r, f); if (x) return x; for (const q of j.brisas?.alvos?.() || []) if (f.ja !== q.k && Math.hypot(q.x - p.x, q.z - p.z) < .75 && Math.abs(q.y - p.y) < .9) { f.ja = q.k; j.batidas.push({ x: q.x, y: q.y, z: q.z, r: .6, k: 'flecha', l: f.dono, dir: 0 }); return f.forte > 1 ? { fura: 1 } : { alvo: 1 }; }
    if (p.y < h + .03) return { chao: 1 }; if (p.y < w) return { agua: 1 }; const K = this.kf ||= []; K.length = 0; j.arv.colisores(p.x, p.z, K); for (const c of K) if (p.y > c[3] && p.y < c[4] && Math.hypot(c[0] - p.x, c[1] - p.z) < c[2]) return { tronco: c, pedra: c[5] }; for (const c of j.obras.col.perto(p.x, p.z)) if (p.y > c.y0 && p.y < c.y1 && j.jog.dentro(c, p.x, p.z)) return { parede: 1 }; return null;
  }
  chega(f, k, no) {
    const j = this.j, p = k === 'flecha' || k === 'orbe' ? (k === 'flecha' ? this.mk.flechas : this.mk.orbes).includes(f) ? f.m.position : f.m.position : f.m.position, l = f.dono, perto = p.distanceTo(j.jog.pos) < 45;
    if (no.agua) { j.ef.solta(9, p, { cor: '#ffffff', v: .6, t: .2, f: 2, vy: 2.4, g: 8, a: .7, esp: .3 }); if (perto) j.som.toca('boia'); return; }
    if (k === 'flecha') { if (no.x == null && !no.fura) { if (no.tronco) this.lasca(p.x, p.y, p.z, no.pedra, no.tronco); else if (perto) j.som.toca('cravou'); if (no.chao) { j.corta(p.x, p.z, p.y, false, .5); if (f.forte > 1) this.mk.anel(a.copy(p).setY(j.ter.altura(p.x, p.z) + .07), j.jog.normalLarga(p.x, p.z).clone(), 2.4, '#c8fff0', .5); } } else if (no.x != null) { this.treino.bate({ x: p.x, y: p.y, z: p.z, r: .3, forte: f.forte, k: 'flecha', l, dir: Math.atan2(f.vel.x, f.vel.z), so: no }); if (l.dono) this.treme(l, .18); } return; }
    const R = f.cai ? 1.9 : 1.15, h = j.ter.altura(p.x, p.z), rente = p.y - h < 1; j.ef.solta(f.cai ? 12 : 9, p, { cor: f.cai ? '#ffe9a0' : '#8fdcff', k: 2.3, v: .55, t: .15, f: 5, vy: 1, g: 2, a: .9, esp: .2 }); if (rente) this.mk.anel(a.set(p.x, h + .07, p.z), j.jog.normalLarga(p.x, p.z).clone(), R, f.cai ? '#ffe9a0' : '#7fd8ff', .45); if (perto) j.som.toca('estoura', { i: Math.random() * 6 | 0, g: f.cai ? .8 : 1 }); this.bate({ x: p.x, y: p.y, z: p.z, r: R, forte: f.forte, k: 'orbe', l, dir: Math.atan2(f.vel.x, f.vel.z) }); if (l.dono) this.treme(l, f.forte ? .4 : .14);
  }
}
