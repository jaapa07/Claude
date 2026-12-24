// Cavaleiros ocos: sombras do próprio herói que guardam as estrelas apagadas.
import * as T from 'three';
import { Rig } from './hero.js';
import { newAir, copyAir } from './glsl.js';
import { damp, lerp } from './noise.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), a = V(), b = V(), c = V(), m = new T.Matrix4(), CY = [.25, 1.5, 1.35];
class Foe {
  constructor(sc, char) { this.air = newAir(); this.rig = new Rig(char, this.air, { hollow: 1, tint: '#39d6c8' }); sc.add(this.rig.group); this.pos = V(); this.up = V(0, 1, 0); this.face = V(0, 0, 1); this.kb = V(); this.home = V(); this.off(); }
  off() { this.on = false; this.rig.group.visible = false; }
  spawn(p, body, camp, boss) { Object.assign(this, { on: true, body, camp, boss, hp: boss ? 48 : 5, max: boss ? 48 : 5, st: 'kneel', t: Math.random() * .6, cd: 1 + Math.random(), hurtT: 0, atk: null, speed: 0, dead: 0, side: Math.random() < .5 ? -1 : 1 }); this.pos.copy(p); this.home.copy(p); this.s = boss ? 4.6 : 1.8; this.rig.group.scale.setScalar(this.s); this.rig.group.visible = true; this.rig.capeInit = false; copyAir(this.air, body.air); this.up.subVectors(p, body.pos).normalize(); this.face.crossVectors(this.up, V(.3, .2, .9)).normalize(); this.kb.set(0, 0, 0); }
}
export class Foes {
  constructor(g, char, n = 6) { this.g = g; this.list = [...Array(n)].map(() => new Foe(g.scene, char)); }
  clear() { for (const f of this.list) f.off(); this.camp = null; }
  closest(p, r) { let k = null, d = r; for (const f of this.list) if (f.on && !f.dead) { const q = f.pos.distanceTo(p) - (f.boss ? 1.4 : 0); if (q < d) { d = q; k = f; } } return k; }
  get active() { return this.list.filter(f => f.on && !f.dead && f.st !== 'kneel').length; }
  get boss() { return this.list.find(f => f.on && f.boss && f.st !== 'kneel'); }
  hit(p, r, dmg, dir, cos, big) {
    let n = 0; for (const f of this.list) { if (!f.on || f.dead) continue; const h = f.boss ? 2.2 : .9; a.copy(f.pos).addScaledVector(f.up, h).sub(p); const d = a.length(); if (d > r + (f.boss ? 1.7 : .5)) continue; a.normalize(); if (dir && d > 1.4 && a.dot(dir) < cos) continue; n++; this.damage(f, dmg, a, big); } return n;
  }
  damage(f, dmg, dir, big) { const g = this.g; f.hp -= dmg; f.hurtT = 1; if (f.st === 'kneel') f.st = 'chase'; f.kb.copy(dir).addScaledVector(f.up, -dir.dot(f.up)).normalize().multiplyScalar(f.boss ? 2 : big ? 17 : 9); if (!f.boss) { f.atk = null; f.cd = .7; } g.sound.play('hit'); c.copy(f.pos).addScaledVector(f.up, f.boss ? 2.4 : 1); g.fx.burst(c, 12, 8, CY, .2, .5); g.stop = Math.max(g.stop, .055); if (f.hp <= 0) { f.dead = .001; g.fx.ring(f.pos, f.up, f.boss ? 14 : 4, '#4fe0d0'); g.fx.burst(c, f.boss ? 130 : 34, f.boss ? 14 : 8, CY, f.boss ? .42 : .24, 1.2); f.camp.left--; g.sound.play(f.boss ? 'boom' : 'kill', 2); g.player.solar = Math.min(1, g.player.solar + .12); if (f.camp.left <= 0) g.campDone(f.camp); } }
  update(dt, P, body) {
    const g = this.g; // acorda o acampamento mais próximo
    if (!this.camp && body && !g.cine && P.mode) for (const k of g.world.camps) { if (k.p !== body || g.cleared.has(g.world.sys.id + ':' + g.world.camps.indexOf(k))) continue; k.pos ||= k.p.at(k.dir); if (k.pos.distanceTo(P.pos) < 85) { this.camp = k; k.left = k.n; const q = k.p.frame(k.dir, V(.4, .3, .8)); for (let i = 0; i < k.n; i++) { const f = this.list[i], an = i / k.n * 6.283 + .5; c.set(Math.sin(an) * (k.star ? 4.7 : 6.5), 0, Math.cos(an) * (k.star ? 4.7 : 6.5)).applyMatrix4(q).sub(k.p.pos).normalize(); f.spawn(k.p.at(c, k.star ? .9 : .1), k.p, k, k.boss && i === 0); if (k.star) f.face.copy(k.pos).sub(f.pos).normalize(); } break; } }
    if (this.camp && (this.camp.p !== body || this.camp.pos.distanceTo(P.pos) > 130)) this.clear();
    let tokens = 2; for (const f of this.list) if (f.on && f.atk) tokens--;
    for (const f of this.list) {
      if (!f.on) continue; const B = f.body, s = f.boss ? 2.5 : 1; f.up.subVectors(f.pos, B.pos).normalize(); f.hurtT = Math.max(0, f.hurtT - dt * 3.4);
      if (f.dead) { f.dead += dt; f.rig.group.scale.setScalar(f.s * Math.max(.01, 1 - f.dead * 2.2)); if (f.dead > .45) f.off(); continue; }
      a.subVectors(P.pos, f.pos); const high = a.dot(f.up); a.addScaledVector(f.up, -high); const D = a.length(); a.normalize(); let v = 0; f.cd -= dt;
      const seen = D < (this.camp?.star ? 24 : 19) && high < 14; if (f.st === 'kneel') { if (seen && P.hp > 0) { f.t += dt; if (f.t > .5) { f.st = 'chase'; g.sound.play('swing'); } } }
      else if (f.atk) { f.atk.t += dt / (f.boss ? 1.25 : .95); if (f.atk.t < .42) f.face.lerp(a, damp(6, dt)).normalize(); if (!f.atk.hit && f.atk.t > .5) { f.atk.hit = true; g.sound.play('swing'); if (f.atk.i === 2) v = 0; const rg = 2.5 * s + .3; if (f.boss && f.atk.i === 2) { c.copy(f.pos).addScaledVector(f.face, 4); g.fx.ring(c, f.up, 9, '#39d6c8'); g.sound.play('boom'); g.player.shake = 1; if (c.distanceTo(P.pos) < 7 && high < 2) P.hurt(f.pos, 1); } else if (D < rg && high < 2.4 * s && a.dot(f.face) > .2) P.hurt(f.pos); } if (f.atk.t < .52 && f.atk.t > .36) v = 7 * s; if (f.atk.t >= 1) { f.atk = null; f.cd = (f.boss ? .7 : 1.1) + Math.random() * 1.2; } }
      else { f.face.lerp(a, damp(7, dt)).normalize(); const want = 1.9 * s; if (D > want + (tokens > 0 ? 0 : 3.4)) v = (f.boss ? 6.4 : 6) * (D > 12 ? 1.35 : 1); else if (tokens <= 0 || f.cd > 0) { v = 1.6; b.crossVectors(f.up, a).multiplyScalar(f.side); a.copy(b); } else if (D < want + .8 && high < 4) { f.atk = { i: Math.random() * 3 | 0, t: 0 }; tokens--; } if (D > 60) { f.st = 'kneel'; f.t = 0; } if (P.hp <= 0) v = 0; }
      const stun = f.hurtT > .4 && !f.boss; if (stun) v = 0; b.copy(f.atk ? f.face : a).multiplyScalar(v).add(f.kb); f.kb.multiplyScalar(Math.exp(-6 * dt)); f.speed = lerp(f.speed, v, damp(9, dt)); f.pos.addScaledVector(b, dt);
      for (const o of this.list) if (o !== f && o.on && !o.dead) { c.subVectors(f.pos, o.pos); const d = c.length(), mn = (f.boss || o.boss ? 3 : 1.5); if (d < mn && d > .01) f.pos.addScaledVector(c, (mn - d) / d * .5); }
      f.up.subVectors(f.pos, B.pos).normalize(); let top = B.R + B.h(f.up); for (const k of B.colliders) { if (k.r > 14 || f.pos.distanceToSquared(k.c) > (k.r + 1.5) ** 2) continue; c.copy(f.pos).applyMatrix4(k.i); const inr = k.t ? Math.hypot(c.x, c.z) < k.h[0] + .3 : Math.abs(c.x) < k.h[0] + .3 && Math.abs(c.z) < k.h[2] + .3; if (!inr) continue; if (c.y > k.h[1] - .9) { c.y = k.h[1]; top = Math.max(top, c.applyMatrix4(k.m).distanceTo(B.pos)); } else if (k.t && !f.boss) { const l = Math.hypot(c.x, c.z) || .01, q = (k.h[0] + .3) / l; c.x *= q; c.z *= q; f.pos.copy(c.applyMatrix4(k.m)); } }
      f.pos.copy(B.pos).addScaledVector(f.up, top); f.face.addScaledVector(f.up, -f.face.dot(f.up)).normalize(); c.crossVectors(f.up, f.face); m.makeBasis(c, f.up, f.face); f.rig.group.quaternion.setFromRotationMatrix(m); f.rig.group.position.copy(f.pos); f.rig.floor = 1; f.vel = b.copy(f.face).multiplyScalar(f.speed);
      f.rig.animate({ speed: f.speed / s * 1.2, grounded: true, kneel: f.st === 'kneel', atk: f.atk ? { i: f.atk.i, t: f.atk.t < .42 ? f.atk.t * .36 : .15 + (f.atk.t - .42) * 1.46 } : null, hurt: f.hurtT, vel: f.vel, up: f.up }, dt); f.rig.mat.uniforms.uFlash.value = f.hurtT > .7 ? (f.boss ? .3 : .55) : f.atk && f.atk.t < .42 ? f.atk.t * .28 : 0; copyAir(f.air, B.air);
    }
  }
}
