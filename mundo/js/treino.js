// Bonecos de palha: ninguém se machuca, e dá para treinar a sequência de cada herói. Um desenho só para todos.
import * as THREE from 'three';
import { Geo } from './geo.js';
import { U, veste } from './mat.js';
import { clamp, sorte } from './ruido.js';
import { VIAJANTES } from './viajantes.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), S = Math.sin, C = Math.cos;
// [x, z, giro]: três no portal da vila, três com o Caio na estrada da Colina, e alguns perto de cada herói
export const BONECOS = [[83.4, 1001.6, -1.3], [86, 1004.8, -1.6], [83.6, 1008.2, -1.9], [-27.6, 903.1, -1], [-30, 900.9, -.5], [-26.2, 900, -.8], [-32.1, -683.5, -1.6], [-31.4, -687.1, -1.4], [-741.7, 785, 3.1], [-746.2, 783, 2.7], [-737.4, 783.6, -2.7], [326.3, -118.2, 1.1], [325.2, -114.4, 1.7]];
export const META = 12; // golpes seguidos que fecham o treino de um herói

function boneco() {
  const g = new Geo(), P = '#dcb75e', E = '#c08f3c', T = '#c9a877', r = sorte(5); g.cil(.045, .055, 1.5, '#7a5230', 0, .75, 0, 7); g.viga([-.62, 1.3, 0], [.62, 1.3, 0], .032, '#7a5230', 6);
  g.torno([[.06, .62], [.2, .66], [.25, .86], [.235, 1.06], [.27, 1.3], [.2, 1.42], [.07, 1.46]], P, 12); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; g.viga([S(a) * .19, .7, C(a) * .19], [S(a + .1) * (.26 + r() * .1), .42 + r() * .1, C(a + .1) * (.26 + r() * .1)], .014, i % 2 ? P : E, 3); }
  for (const s of [-1, 1]) { g.em(s * .43, 1.3, 0, 0, 0, Math.PI / 2); g.cil(.078, .095, .34, P, 0, 0, 0, 9); g.sai(); g.em(s * .3, 1.3, 0, 0, 0, Math.PI / 2); g.cil(.1, .1, .035, '#a8432f', 0, 0, 0, 9); g.sai(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; g.viga([s * .58, 1.3 + S(a) * .06, C(a) * .06], [s * (.7 + r() * .07), 1.3 + S(a) * .12, C(a) * .12], .011, i % 2 ? P : E, 3); } }
  g.cil(.24, .245, .06, '#a8432f', 0, .9, 0, 14); g.bola(.185, T, 0, 1.63, 0, [1, 1.08, .96], 14); g.cil(.1, .12, .05, '#7a5230', 0, 1.455, 0, 10); g.torno([[.36, 1.68], [.37, 1.69], [.2, 1.755], [.165, 1.9], [.06, 1.945], [0, 1.95]], '#e2c272', 16); g.torno([[.202, 1.75], [.195, 1.795], [.185, 1.79]], '#3f7f9a', 16);
  for (const s of [-1, 1]) for (const q of [-1, 1]) g.viga([s * .07 - .022, 1.66 - .022 * q, .172], [s * .07 + .022, 1.66 + .022 * q, .172], .007, '#3a2418', 4); for (let i = 0; i < 6; i++) { const a = -.9 + i * .3, b = a + .3; g.viga([S(a) * .085, 1.6 - C(a) * .035, .178 - Math.abs(a) * .012], [S(b) * .085, 1.6 - C(b) * .035, .178 - Math.abs(b) * .012], .006, '#3a2418', 4); }
  for (const [R, c, z] of [[.15, '#fff6ea', .246], [.105, '#d8492f', .252], [.055, '#fff6ea', .258]]) { g.em(0, 1.16, z, 0, Math.PI / 2 - .06); g.cil(R, R, .012, c, 0, 0, 0, 18); g.sai(); } return g.fim();
}

export class Treino {
  constructor(j) {
    this.j = j; const n = BONECOS.length, T = j.ter; this.im = new THREE.InstancedMesh(boneco(), veste(new THREE.MeshLambertMaterial({ vertexColors: true }), { borda: .2 }), n); this.im.castShadow = this.im.receiveShadow = true; this.im.frustumCulled = false; j.cena.add(this.im); this.n = 0; this.tn = 0; this.f = 0; this.sai = 0;
    this.b = BONECOS.map(([x, z, d], i) => { const y = T.altura(x, z); j.obras.col.cil(x, z, .24, y, y + 1.75).palha = 1; return { i, x, y0: y, y: y + 1.12, z, d, ax: 0, az: 0, vx: 0, vz: 0, g: 0, vg: 0, cai: 0, M: new THREE.Matrix4(), ac: 1 }; }); this.b.forEach(b => this.poe(b)); this.im.instanceMatrix.needsUpdate = true; this.q = new THREE.Quaternion();
    this.el = document.createElement('p'); this.el.id = 'seguidos'; this.el.hidden = true; document.querySelector('#hud')?.append(this.el);
  }
  poe(b) { const e = Q1.setFromEuler(EU.set(b.ax, b.d + b.g, -b.az, 'XZY')); b.M.compose(P0.set(b.x, b.y0 - .04, b.z), e, UM); this.im.setMatrixAt(b.i, b.M); }
  perto(p, R) { return this.b.some(b => Math.hypot(b.x - p.x, b.z - p.z) < R && Math.abs(b.y0 - p.y) < 6); }
  alvos() { const p = this.j.jog.pos; return this.b.filter(b => Math.abs(b.x - p.x) < 45 && Math.abs(b.z - p.z) < 45); }
  // um tiro no caminho de algum boneco?
  toca(p, r, f) {
    for (const b of this.b) { const dx = p.x - b.x, dz = p.z - b.z; if (dx * dx + dz * dz > .1 + r * r || p.y < b.y0 || p.y > b.y0 + 1.95) continue; if (f.forte > 1) { if (f.ja === b) return null; f.ja = b; this.bate({ x: p.x, y: p.y, z: p.z, r: .3, forte: 2, k: 'flecha', l: f.dono, dir: Math.atan2(f.vel.x, f.vel.z), so: b }); return null; }
      let L = null; return { x: b.x, y: b.y, z: b.z, b, gruda: m => { if (!L) { m.updateMatrix(); L = b.M.clone().invert().multiply(m.matrix); } if (b.ac) { P0.set(0, 0, 0); M1.multiplyMatrices(b.M, L).decompose(m.position, m.quaternion, m.scale); } } }; } return null;
  }
  // golpe de alcance pega também quem está colado, entre o corpo e a ponta da arma
  dista(b, q) { const p = q.l.pos; if (!q.ate) return Math.hypot(b.x - q.x, b.z - q.z); const dx = q.x - p.x, dz = q.z - p.z, k = clamp(((b.x - p.x) * dx + (b.z - p.z) * dz) / (dx * dx + dz * dz || 1)); return Math.hypot(b.x - p.x - dx * k, b.z - p.z - dz * k) + (k ? 0 : .5); }
  bate(q) {
    let n = 0; const j = this.j, l = q.l; for (const b of this.b) { if (q.so ? (q.so.b || q.so) !== b : this.dista(b, q) > q.r + .28 || Math.abs(b.y - q.y) > 1.5) continue; n++; const dx = b.x - l.pos.x, dz = b.z - l.pos.z, d = q.k === 'flecha' ? q.dir : Math.atan2(dx, dz), f = q.forte > 1 ? 13 : q.forte ? 9 : 5.4, lado = q.k === 'corte' ? (l.n % 2 ? -1 : 1) : 0; b.ac = 1; b.vx += C(d) * f - S(d) * lado * f * .5; b.vz += S(d) * f + C(d) * lado * f * .5; b.vg += lado * f * .9 + (Math.random() - .5) * 2; if (q.forte > 1) b.cai = Math.max(b.cai, .9);
      const p = V(b.x - S(d) * .2, clamp(q.y, b.y0 + .5, b.y0 + 1.6), b.z - C(d) * .2); j.ef.solta(q.forte ? 16 : 9, p, { cor: '#e8c76a', v: .8, t: .075, f: q.forte ? 5 : 3.4, vx: S(d) * 2, vz: C(d) * 2, vy: 1.6, g: 6, a: 1, esp: .35 }); j.ef.solta(2, p, { cor: '#fff6d8', k: 2.2, v: .13, t: q.forte ? .34 : .2, cr: 1.5, f: .1, a: .7, esp: .1 }); }
    if (!n) return 0; if (l.dono || j.jog.pos.distanceTo(l.pos) < 20) j.som.toca('palha', { g: l.dono ? 1 : .5, forte: q.forte }); if (l.dono) this.conta(l.id); return n;
  }
  conta(id) {
    const j = this.j, E = j.E; this.n++; this.total = (this.total || 0) + 1; this.tn = 2.2; const n = this.n, m = E.treino ||= {}; if (n >= 3) { this.el.hidden = false; this.el.innerHTML = `<b>${n}</b> golpes seguidos`; this.el.classList.remove('bate'); void this.el.offsetWidth; this.el.classList.add('bate'); }
    if (n === META && !m[id]) { m[id] = 1; const k = Object.keys(m).length; j.som.toca('ok'); j.paga?.(10, j.jog.pos); j.ui.cartaz(`Treino: ${VIAJANTES[id].nome}`, k < 5 ? `${META} golpes seguidos: +10 búzios. ${k} de 5 heróis` : 'Os cinco heróis treinados: +10 búzios'); j.salva(); }
  }
  passo(dt) {
    if ((this.tv = (this.tv || 0) - dt) < 0) { this.tv = .5; const p = U.uCam.value, q = this.j.jog.pos; this.im.visible = this.b.some(b => Math.min(Math.hypot(b.x - p.x, b.z - p.z), Math.hypot(b.x - q.x, b.z - q.z)) < 170); }
    if (this.tn > 0 && (this.tn -= dt) <= 0) { this.n = 0; this.el.hidden = true; } let mexe = 0; for (const b of this.b) { if (!b.ac) continue; mexe = 1; if (b.cai > 0) b.cai -= dt; const k = b.cai > 0 ? 9 : 95, a = b.cai > 0 ? 4 : 5.5, h = Math.min(dt, .03); b.vx += (-b.ax * k - b.vx * a) * h; b.vz += (-b.az * k - b.vz * a) * h; b.vg += (-b.g * 40 - b.vg * 4) * h; b.ax += b.vx * h; b.az += b.vz * h; b.g += b.vg * h; const L = Math.hypot(b.ax, b.az), M = 1.35; if (L > M) { b.ax *= M / L; b.az *= M / L; b.vx *= -.25; b.vz *= -.25; } this.poe(b); if (L + Math.abs(b.g) < .004 && Math.hypot(b.vx, b.vz, b.vg) < .03) { b.ax = b.az = b.g = 0; this.poe(b); b.ac = 0; } } if (mexe) this.im.instanceMatrix.needsUpdate = true;
  }
}
const Q1 = new THREE.Quaternion(), EU = new THREE.Euler(), P0 = V(), UM = V(1, 1, 1), M1 = new THREE.Matrix4();
