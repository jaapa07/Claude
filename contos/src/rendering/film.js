import * as THREE from 'three';
import { Stage } from './stage.js';
import { noise1 } from '../timeline/util.js';
import { Atmosphere } from '../shaders/sky.js';
import { Burst, Motes, PX } from '../particles/particles.js';
import { makeShockRing } from '../shaders/energy.js';

/** Base de cada história: palco 9:16, céu/luz, câmera com tremor determinístico, partículas e efeitos de tela.
 *  Cada história registra os seus cenários e personagens; begin() esconde tudo, a história liga o que o quadro usa. */
export class Film {
  constructor(canvas, scale = 1) {
    const st = (this.stage = new Stage(canvas, scale)), sc = (this.scene = st.scene);
    this.atmo = new Atmosphere(sc);
    this.actors = []; this.sets = []; this.resets = [];
    this.gold = [0, 1, 2].map((i) => new Burst(1400, { color: 0xffc050, color2: 0xfff0b8, speed: 2.4, life: 3, size: 0.034, gravity: 0.3 }, 21 + i));
    this.blue = [0, 1].map((i) => new Burst(900, { color: 0x6fc8ff, color2: 0xe0f6ff, speed: 5, life: 1.8, size: 0.03, gravity: 0, drag: 2.2 }, 61 + i));
    this.motes = new Motes(520, 31, 0xffe0a0);
    this.rings = [makeShockRing(0xffe0a0), makeShockRing(0x9fd8ff)];
    for (const b of [...this.gold, ...this.blue]) sc.add(b.points); sc.add(this.motes.points, ...this.rings);
    this.fill = new THREE.DirectionalLight(0xffe6cc, 0); sc.add(this.fill, this.fill.target);
    this.cam = { p: new THREE.Vector3(0, 2, 10), l: new THREE.Vector3(0, 1, 0), fov: 40, roll: 0, shake: 0 };
    this.focus = new THREE.Vector3(); this.v = new THREE.Vector3(); this.v2 = new THREE.Vector3();
    this.setScale(scale);
  }
  addSet(obj) { this.scene.add(obj); this.sets.push(obj); return obj; }
  addActor(a) { this.scene.add(a.root); this.actors.push(a); return a; }
  onBegin(fn) { this.resets.push(fn); }
  setScale(s) { this.stage.setScale(s); PX.value = 960 * s; }
  begin(T) {
    this.T = T; this.stage.resetFx(T);
    for (const s of this.sets) s.visible = false;
    for (const a of this.actors) { a.root.visible = false; a.reset(); if (a.robe) a.robe.visible = true; a.root.scale.setScalar(1); a.root.rotation.set(0, 0, 0); a.dissolve(0); }
    for (const b of [...this.gold, ...this.blue]) { b.points.visible = false; b.u.uDirBias.value.set(0, 0, 0); b.u.uStagger.value = 0; const g = this.gold.includes(b); b.u.uLife.value = g ? 3 : 1.8; b.u.uSpeed.value = g ? 2.4 : 5; b.u.uGain.value = 1.4; }
    this.motes.points.visible = false; this.motes.u.uBox.value.set(20, 12, 20); this.motes.u.uSize.value = 0.02;
    for (const r of this.rings) r.visible = false;
    this.cam.roll = 0; this.cam.shake = 0; this.fill.intensity = 0.45;
    for (const fn of this.resets) fn(T);
  }
  show(...a) { for (const x of a) x.root.visible = true; }
  applyCam() {
    const t = this.T, c = this.cam, cam = this.stage.camera, s = c.shake;
    cam.position.set(c.p.x + noise1(t * 23.0) * 0.05 * s + noise1(t * 0.7 + 5) * 0.015, c.p.y + noise1(t * 27.0 + 9) * 0.05 * s + noise1(t * 0.6 + 2) * 0.015, c.p.z + noise1(t * 19.0 + 3) * 0.04 * s);
    cam.up.set(Math.sin(c.roll + noise1(t * 21 + 7) * 0.012 * s), Math.cos(c.roll), 0);
    cam.lookAt(c.l.x + noise1(t * 25.0 + 1) * 0.06 * s, c.l.y + noise1(t * 22.0 + 4) * 0.06 * s, c.l.z);
    cam.fov = c.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    this.fill.position.copy(cam.position); this.fill.position.y += 1.5; this.fill.target.position.copy(c.l);
  }
  end(T) { for (const a of this.actors) if (a.root.visible) a.update(T); this.applyCam(); this.stage.render(); }
  wave(slot, p, radius, amp) { this.applyCam(); this.stage.wave(slot, p, radius, amp); }
  rays(strength, worldPos, color) {
    this.applyCam(); const u = this.stage.fx, p = worldPos ?? this.v.copy(this.stage.camera.position).addScaledVector(this.atmo.sunDir, 1000);
    this.v2.copy(p).project(this.stage.camera); u.uSun.value[0] = this.v2.x * 0.5 + 0.5; u.uSun.value[1] = this.v2.y * 0.5 + 0.5; u.uRays.value = this.v2.z < 1 ? strength : 0;
    const c = color ?? [this.atmo.sun.color.r, this.atmo.sun.color.g, this.atmo.sun.color.b]; u.uRayColor.value[0] = c[0]; u.uRayColor.value[1] = c[1]; u.uRayColor.value[2] = c[2];
  }
  ahead(d = 8, out = this.focus) { const c = this.cam; return out.copy(c.l).sub(c.p).normalize().multiplyScalar(d).add(c.p); }
}
