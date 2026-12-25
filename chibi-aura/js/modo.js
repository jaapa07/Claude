// Base comum dos três protótipos: cena, câmera, projéteis e combate.
import * as T from 'three';
import { Efeitos, luz } from './efeitos.js'; import { som } from './som.js';
const M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), C = new T.Color(), Z = new T.Vector3(); const { hypot, random } = Math;
export const amort = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const difAng = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
export class Modo {
  constructor(app) {
    this.app = app; this.cena = new T.Scene(); this.cam = new T.PerspectiveCamera(50, innerWidth / innerHeight, .1, 600);
    this.fx = new Efeitos(this.cena, this.cam, app.caixaNum); this.tiros = []; this.tarefas = []; this.gelo = 0; this.trem = 0; this.tempo = 0; this.acabou = false; this.herois = []; this.mobs = null;
    const g = new T.SphereGeometry(1, 12, 9); this.miolo = new T.InstancedMesh(g, new T.MeshBasicMaterial({ color: '#fff', fog: false }), 220); this.halo = new T.InstancedMesh(g, luz('#ffffff', .55), 220);
    for (const m of [this.miolo, this.halo]) { m.frustumCulled = false; m.count = 0; this.cena.add(m); } this.halo.setColorAt(0, C.set('#fff'));
  }
  luzes(ceu, chao, sol, dir, fi = 1.6, fs = 2.4, area = 16) {
    this.cena.add(new T.HemisphereLight(ceu, chao, fi)); const s = this.sol = new T.DirectionalLight(sol, fs); this.solDir = new T.Vector3(...dir); s.castShadow = true; s.shadow.mapSize.set(1024, 1024); Object.assign(s.shadow.camera, { left: -area, right: area, top: area, bottom: -area, near: 1, far: 90 }); s.shadow.bias = -.0006; s.shadow.normalBias = .03; this.cena.add(s, s.target);
  }
  seguirSol(p) { if (!this.sol) return; this.sol.target.position.copy(p); this.sol.position.copy(p).addScaledVector(this.solDir, 40); }
  solo() { return 0; } prende() {}
  treme(v) { this.trem = Math.max(this.trem, v); } congela(s) { this.gelo = Math.max(this.gelo, s); }
  // tarefa recebe (dt, tempo) e devolve false quando termina
  faz(f) { this.tarefas.push({ f, t: 0 }); } depois(s, f) { this.faz((dt, t) => t < s || (f(), false)); }
  inimigosDe(l) { return this.mobs && l.time === 'h' ? this.mobs.vivos : this.herois.filter((h) => h !== l && h.time !== l.time && h.vivo); }
  atira(o) { if (this.tiros.length < 210) this.tiros.push({ r: .2, vida: 2.2, cor: '#fff', p: new T.Vector3(), v: new T.Vector3(), ...o }); }
  area(dono, p, r, dano, o = {}) { let n = 0; for (const a of [...this.inimigosDe(dono)]) { const dx = a.pos.x - p.x, dz = a.pos.z - p.z, d = hypot(dx, dz); if (d < r + a.raio && Math.abs(a.pos.y - p.y) < (o.alt ?? 4)) { const k = d || 1; a.recebe(dano, { dx: dx / k, dz: dz / k, kb: 4, ...o, dono }); n++; } } return n; }
  passoTiros(dt) {
    this.tiros = this.tiros.filter((t) => {
      t.vida -= dt; if (t.vida <= 0) return false;
      if (t.alvo?.vivo && t.gira) { Z.copy(t.alvo.pos); Z.y += t.alvo.alt * .5; Z.sub(t.p).normalize().multiplyScalar(t.v.length()); t.v.lerp(Z, 1 - Math.exp(-t.gira * dt)); }
      if (t.g) t.v.y -= t.g * dt; t.p.addScaledVector(t.v, dt); if (random() < dt * 28) this.fx.faisca(t.p, t.cor, 1, { f: .4, tam: t.r * 1.6, vida: .3 });
      for (const a of this.inimigosDe(t.dono)) { if (t.ja?.has(a)) continue; if (hypot(a.pos.x - t.p.x, a.pos.z - t.p.z) < a.raio + t.r && t.p.y > a.pos.y - .3 && t.p.y < a.pos.y + a.alt + .3) { const l = hypot(t.v.x, t.v.z) || 1; a.recebe(t.dano, { dx: t.v.x / l, dz: t.v.z / l, kb: t.kb ?? 3, stun: t.stun ?? .2, dono: t.dono, cor: t.cor, lento: t.lento, tiro: true }); this.fx.faisca(t.p, t.cor, 7, { f: 4 }); if (t.perfura-- > 0) { (t.ja ??= new Set()).add(a); continue; } return false; } }
      if (t.p.y < this.solo(t.p.x, t.p.z)) { this.fx.faisca(t.p, t.cor, 6, { f: 3, sobe: 2 }); return false; } return true;
    });
    this.tiros.forEach((t, i) => { M.compose(t.p, Q.identity(), S.setScalar(t.r * .62)); this.miolo.setMatrixAt(i, M); M.compose(t.p, Q, S.setScalar(t.r * 1.35)); this.halo.setMatrixAt(i, M); this.halo.setColorAt(i, C.set(t.cor)); });
    for (const m of [this.miolo, this.halo]) { m.count = this.tiros.length; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }
  quadro(real) {
    let dt = real; if (this.gelo > 0) { this.gelo -= real; dt = real * .06; } if (this.lento > 0) { this.lento -= real; dt *= .3; } this.tempo += dt;
    this.logica(dt, real); this.passoTiros(dt);
    const L = this.tarefas; this.tarefas = []; for (const k of L) { k.t += dt; if (k.f(dt, k.t) !== false) this.tarefas.push(k); }
    this.fx.atualiza(dt); this.camera(real); if (this.trem > 0) { const t = this.trem * .35; this.cam.position.x += (random() - .5) * t; this.cam.position.y += (random() - .5) * t; this.trem = Math.max(0, this.trem - real * 2.6); }
  }
  camera() {} logica() {}
  redimensiona(w, h) { this.cam.aspect = w / h; this.cam.fov = w < h ? 64 : 50; this.cam.updateProjectionMatrix(); this.fx.m.uniforms.h.value = h * this.app.r.getPixelRatio() * .9; }
  fim() { for (const e of this.fx.num) e.d.remove(); this.cena.traverse((o) => { if (o.isInstancedMesh) o.dispose(); if (o.geometry && !o.isSkinnedMesh) o.geometry.dispose(); }); }
}
export function explosao(m, p, cor, r = 3) { m.fx.clarao(p, cor, r * .7, .3); m.fx.clarao(p, '#fff', r * .35, .2); m.fx.onda(p, cor, r * 1.4, .5); m.fx.faisca(p, cor, 34, { f: r * 4, tam: .5, vida: .7, sobe: 2, g: 6 }); som('boom'); m.treme(.6); }
