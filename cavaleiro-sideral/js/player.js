// O cavaleiro: anda em volta de mundos redondos, salta, plana, surfa no escudo, luta e usa poderes.
import * as T from 'three';
import { Rig } from './hero.js';
import { G, newAir, copyAir } from './glsl.js';
import { clamp, damp, lerp, smooth } from './noise.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), a = V(), b = V(), c = V(), d = V(), e = V(), q = new T.Quaternion(), m = new T.Matrix4(), PIH = 1.45;
const GOLD = [2.4, 1.5, .5];
export class Player {
  constructor(game, char) {
    this.g = game; this.air = newAir(); this.rig = new Rig(char, this.air); this.rig.group.scale.setScalar(1.8); game.scene.add(this.rig.group);
    this.pos = V(); this.vel = V(); this.up = V(0, 1, 0); this.head = V(0, 0, 1); this.pitch = .08; this.face = V(0, 0, 1); this.mup = V(0, 1, 0); this.mode = 'walk'; this.grounded = false; this.air0 = 0; this.maxHp = 5; this.hp = 5; this.inv = 0; this.powers = new Set(); this.solar = 0; this.sun = 0; this.atk = null; this.combo = 0; this.dash = 0; this.cd = 0; this.dive = false; this.hurtT = 0; this.zoom = 5.4; this.cam = V(); this.focus = V(); this.fov = 58; this.shake = 0; this.bank = 0; this.stepT = 0; this.leapt = false; this.L = V(); this.R = V(); this.block = false; this.lag = V(); this.boost = 0; this.can = true;
  }
  spawn(pos, body, face, fly = false) { this.pos.copy(pos); this.body = body; this.vel.set(0, 0, 0); if (body) { this.up.copy(pos).sub(body.pos).normalize(); this.inG = pos.distanceTo(body.pos) < body.influence; } this.mup.copy(this.up); this.head.copy(face).addScaledVector(this.up, -face.dot(this.up)).normalize(); this.face.copy(this.head); this.pitch = .06; this.mode = fly ? 'fly' : 'walk'; this.grounded = !fly; this.dive = false; this.atk = null; this.rig.capeInit = false; this.snapCam = true; }
  has(p) { return this.powers.has(p); }
  // altura do piso sob um ponto, com construções
  floorAt(p, body) {
    a.subVectors(p, body.pos); const r = a.length(); a.divideScalar(r); let f = body.R + body.h(a); this.wet = false; if (body.sea != null && f < body.R + body.sea - .85) { f = body.R + body.sea - .85; this.wet = true; }
    return f;
  }
  collide(body) {
    const p = this.pos, rad = .38; let top = -1; b.copy(p).addScaledVector(this.gup, .9);
    for (const k of body.colliders) {
      if (b.distanceToSquared(k.c) > (k.r + 1.6) ** 2) continue; c.copy(p).applyMatrix4(k.i); const [hx, hy, hz] = k.h; if (c.y > hy + 1.2 || c.y + 1.6 < -hy) continue;
      const inside = k.t ? Math.hypot(c.x, c.z) < hx + rad : Math.abs(c.x) < hx + rad && Math.abs(c.z) < hz + rad; if (!inside) continue;
      if (c.y > hy - .62) { if (k.t ? Math.hypot(c.x, c.z) < hx + .1 : Math.abs(c.x) < hx + .1 && Math.abs(c.z) < hz + .1) { d.set(c.x, hy, c.z).applyMatrix4(k.m).sub(body.pos); top = Math.max(top, d.length()); } continue; }
      if (k.t) { const l = Math.hypot(c.x, c.z) || .01, s = (hx + rad) / l; c.x *= s; c.z *= s; } else { const dx = hx + rad - Math.abs(c.x), dz = hz + rad - Math.abs(c.z); if (dx < dz) c.x += Math.sign(c.x) * dx; else c.z += Math.sign(c.z) * dz; }
      p.copy(c.applyMatrix4(k.m)); }
    return top;
  }
  update(dt, I) {
    const g = this.g, w = g.world; this.body = w.nearest(this.pos); const body = this.body, dist = this.pos.distanceTo(body.pos), inG = dist < body.influence; this.gup = (this._gu ||= V()).subVectors(this.pos, body.pos).normalize(); this.inG = inG; this.alt = dist - body.R;
    this.inv -= dt; this.cd -= dt; this.hurtT = Math.max(0, this.hurtT - dt * 3); this.shake = Math.max(0, this.shake - dt * 2.2); if (this.sun > 0) { this.sun -= dt; if (this.sun <= 0) g.sound.play('dash'); } else if (this.has('solar')) this.solar = Math.min(1, this.solar + dt / 70);
    const S = this.sun > 0 ? 1 : 0; this.heal = (this.heal || 0) + dt; if (this.heal > (S ? 1.5 : 9) && this.hp < this.maxHp && this.hp > 0) { this.hp++; this.heal = 0; g.ui.hearts(); }
    // olhar
    if (inG) { // o "para cima" acompanha o planeta
      const ang = this.up.angleTo(this.gup), rate = this.mode === 'walk' ? 7 : 1.5 * smooth(body.influence, body.R + body.influence * .12, dist) + .12;
      if (ang > 1e-5) { const k = Math.min(1, rate * dt / ang + (this.mode === 'walk' && ang < .2 ? 1 : 0)); const look = this.look(e).clone(); q.setFromUnitVectors(this.up, this.gup); if (k < 1) q.slerp(_id, 1 - k); const nu = c.copy(this.up).applyQuaternion(q).normalize(); if (this.mode === 'walk') { this.head.applyQuaternion(q); this.up.copy(nu); } else { this.up.copy(nu); this.setLook(look); } }
    }
    // andando de lado ou na diagonal, a câmera acompanha a curva; se a pessoa está olhando em volta, ela espera
    this.eye = Math.abs(I.look.x) + Math.abs(I.look.y) > 1e-4 ? 0 : (this.eye ?? 9) + dt; const mx = this.mode === 'walk' && !this.block && !this.atk ? I.move() : null;
    this.follow = lerp(this.follow || 0, mx ? mx.x * (1 - .35 * Math.max(0, -mx.y)) * (I.touch ? 1.25 : .55) * smooth(.25, .9, this.eye) : 0, damp(4, dt));
    q.setFromAxisAngle(this.up, -I.look.x - this.follow * dt); this.head.applyQuaternion(q); this.pitch += I.look.y;
    if (this.mode === 'fly' && !inG && Math.abs(this.pitch) > .9) { const ex = this.pitch - Math.sign(this.pitch) * .9; this.pitch -= ex; a.crossVectors(this.head, this.up).normalize(); q.setFromAxisAngle(a, -ex); this.up.applyQuaternion(q); this.head.applyQuaternion(q); }
    this.pitch = clamp(this.pitch, -PIH, PIH); if (this.mode === 'walk') this.pitch = lerp(this.pitch, clamp(this.pitch, -.5, 1), damp(14, dt)); this.head.addScaledVector(this.up, -this.head.dot(this.up)).normalize(); this.look(this.L); this.R.crossVectors(this.L, this.up).normalize(); this.zoom = clamp(this.zoom + I.zoom * .7, 3, 14);
    // ações
    if (I.hit('fly') && this.can) this.mode === 'fly' ? this.unmount() : g.save.launched && this.mount(); if (I.hit('atk')) this.swing(); this.block = I.held('block') && !this.atk && this.mode === 'walk'; if (I.hit('dash')) this.doDash(I); if (I.hit('solar')) this.goSolar();
    if (this.atk) this.runAtk(dt);
    if (this.mode === 'fly') this.fly(dt, I, body, dist, S); else this.walk(dt, I, body, S);
    this.pose(dt, body, S); this.camera(dt, body, S);
  }
  look(o) { return o.copy(this.head).multiplyScalar(Math.cos(this.pitch)).addScaledVector(this.up, -Math.sin(this.pitch)); }
  setLook(l) { this.pitch = -Math.asin(clamp(l.dot(this.up), -.999, .999)); a.copy(l).addScaledVector(this.up, -l.dot(this.up)); if (a.lengthSq() > 1e-4) this.head.copy(a.normalize()); }

  walk(dt, I, body, S) {
    const gu = this.gup, mv = I.move(), g = this.g; a.crossVectors(this.head, this.up); b.copy(this.head).multiplyScalar(mv.y).addScaledVector(a, mv.x); b.addScaledVector(gu, -b.dot(gu)); const inp = Math.min(1, b.length()); if (inp > .01) b.normalize(); const want = (this._mv ||= V()).copy(b); // b é reaproveitado pela colisão
    const run = I.held('run'); let sp = (this.block ? 3.4 : run ? 13.5 : 8.2) * (S ? 1.75 : 1) * inp; if (this.wet && this.grounded) sp *= .62; if (this.atk && this.grounded) sp *= .35; this.running = run && inp > .5;
    let vu = this.vel.dot(gu); const vh = this._vh ||= V(); vh.copy(this.vel).addScaledVector(gu, -vu); // na curva o passo segue o corpo: ele faz um arco em vez de deslizar
    if (this.grounded && !this.block && !this.atk && inp > .05) { const al = b.dot(this.face); c.copy(b).addScaledVector(this.face, .9 * Math.max(0, al + .3)).normalize().multiplyScalar(sp * (.45 + .55 * smooth(-.4, .75, al))); } else c.copy(b).multiplyScalar(sp);
    if (this.dash > 0) { this.dash -= dt; vh.copy(this.dashD).multiplyScalar(75); vu = 0; this.ghT = (this.ghT || 0) + dt; if (this.ghT > .045) { this.ghT = 0; g.fx.ghost(this.rig); } if (this.dash <= 0) vh.multiplyScalar(.18); } else vh.lerp(c, damp(this.grounded ? 11 : 2.6, dt));
    // salto, salto estelar, planar
    const J = 9.6 * Math.sqrt(body.g / 24); this.air0 = this.grounded ? 0 : this.air0 + dt; if (this.grounded) this.leapt = false; const jp = I.hit('jump');
    if (jp && this.air0 < .13 && !this.block) { vu = J; this.grounded = false; this.air0 = 1; g.sound.play('jump'); this.dust(6); } else if (jp && !this.grounded && this.has('salto') && !this.leapt) { this.leapt = true; vu = J * 3.1; vh.addScaledVector(b, inp * 9); g.sound.play('leap'); g.fx.ring(this.pos, gu, 7, '#ffd089'); this.shake = .5; for (let i = 0; i < 26; i++) { d.randomDirection().multiplyScalar(5).addScaledVector(gu, -9 * Math.random()); g.fx.emit(this.pos, d, GOLD, .5, .8); } this.trail = 1.1; }
    this.glide = !this.grounded && vu < -1 && I.held('jump') && !this.dive; vu -= body.g * dt * (this.dive ? 3 : 1); if (this.glide) { vu = Math.max(vu, -2.7); if (inp > .1) vh.lerp(c.copy(b).multiplyScalar(run ? 17 : 12.5), damp(2, dt)); } vu = Math.max(vu, this.dive ? -72 : -46); if (this.dive) vh.multiplyScalar(Math.exp(-3 * dt));
    this.vel.copy(vh).addScaledVector(gu, vu); const steps = Math.ceil(this.vel.length() * dt / .5); let top = -1;
    for (let i = 0; i < Math.max(1, steps); i++) { this.pos.addScaledVector(this.vel, dt / Math.max(1, steps)); gu.subVectors(this.pos, body.pos).normalize(); top = Math.max(-1, this.collide(body)); const fl = Math.max(this.floorAt(this.pos, body), top), r = this.pos.distanceTo(body.pos); if (r < fl) { if (this.grounded && fl - r > .9 && top < 0) { this.pos.addScaledVector(vh, -dt / steps); } gu.subVectors(this.pos, body.pos).normalize(); const f2 = Math.max(this.floorAt(this.pos, body), top); this.pos.copy(body.pos).addScaledVector(gu, Math.max(f2, 0)); this.land(vu, body); vu = Math.max(0, vu); break; } else if (this.grounded && vu <= .1 && r - fl < .55) { this.pos.copy(body.pos).addScaledVector(gu, fl); vu = 0; } else if (r - fl > .12) this.grounded = false; }
    this.vel.copy(vh).addScaledVector(gu, vu); this.speed = vh.length(); if (this.block) { const f = this.g.foes?.closest(this.pos, 12); this.steer(f ? c.subVectors(f.pos, this.pos) : this.head, 9, dt); } else if (inp > .05 && !this.atk && this.dash <= 0) this.steer(want, this.grounded ? 10 : 5, dt); else this.spin = lerp(this.spin || 0, 0, damp(12, dt));
    a.crossVectors(gu, this.face); const vl = Math.max(this.speed, .01); this.side = lerp(this.side || 0, this.block ? vh.dot(a) / vl : 0, damp(10, dt)); this.fwd = lerp(this.fwd ?? 1, this.block ? vh.dot(this.face) / vl : 1, damp(10, dt)); if (this.trail > 0) this.trail -= dt;
    if (this.grounded && this.speed > 2) { this.stepT += dt * this.speed; if (this.stepT > (this.speed > 9 ? 3.4 : 2.3)) { this.stepT = 0; g.sound.play('step', this.speed > 9 ? 1.3 : .8); this.dust(this.speed > 9 ? 3 : 1); } }
    if (!this.inG && !this.dive) this.mount();
  }
  // gira o corpo com aceleração e freio; spin > 0 é para a esquerda
  steer(dir, k, dt) {
    const t = d.copy(dir).addScaledVector(this.up, -dir.dot(this.up)); if (t.lengthSq() < 1e-6) return; t.normalize(); a.crossVectors(this.up, this.face); let an = Math.atan2(t.dot(a), t.dot(this.face)); if (Math.abs(an) > 2.8 && Math.abs(this.spin || 0) > .5) an = Math.abs(an) * Math.sign(this.spin);
    this.spin = lerp(this.spin || 0, clamp(an * k, -11, 11), damp(18, dt)); let s = this.spin * dt; if (s * an > 0 && Math.abs(s) > Math.abs(an)) s = an; q.setFromAxisAngle(this.up, s); this.face.applyQuaternion(q).addScaledVector(this.up, -this.face.dot(this.up)).normalize();
  }
  turn(dir, k, dt) { const t = d.copy(dir).addScaledVector(this.up, -dir.dot(this.up)).normalize(); const dt2 = this.face.dot(t); if (dt2 < -.98) this.face.addScaledVector(a.crossVectors(this.up, this.face), .2).normalize(); this.face.lerp(t, damp(k, dt)).addScaledVector(this.up, -this.face.dot(this.up)).normalize(); }
  dust(n) { const col = this.wet ? [.7, .95, 1] : [.5, .45, .36]; for (let i = 0; i < n; i++) { d.randomDirection().multiplyScalar(1.4).addScaledVector(this.gup, 1.4); this.g.fx.emit(this.pos, d, col, this.wet ? .35 : .5, .5, 3, .35); } }
  land(vu, body) { if (this.grounded) return; this.grounded = true; const g = this.g; if (this.dive) { this.dive = false; const R = 13 * (this.sun > 0 ? 1.5 : 1); this.shake = 1.4; g.sound.play('boom'); g.fx.ring(this.pos, this.gup, R, '#ff9a4a', .8); g.fx.ring(this.pos, this.gup, R * .6, '#fff0c8', .5); for (let i = 0; i < 90; i++) { d.randomDirection().multiplyScalar(17).addScaledVector(this.gup, 9); g.fx.emit(this.pos, d, i % 3 ? [2.6, .9, .25] : [2, 1.8, 1.2], .7, 1.1, 2); } g.strike(this.pos, R, 4, null, -1, true); } else if (vu < -11) { this.dust(12); this.shake = Math.min(.6, -vu / 60); g.sound.play('step', 2.4); } }

  mount() { if (this.mode === 'fly') return; this.mode = 'fly'; this.grounded = false; this.dive = false; this.atk = null; this.vel.addScaledVector(this.gup, 9); this.g.sound.play('mount'); this.g.fx.ring(this.pos, this.gup, 3.4, '#ffd089', .5); this.g.fx.wake.forEach(w => w.first = true); }
  unmount() { if (!this.inG) { this.g.ui.toast('Longe demais do chão. Aproxime-se de um mundo para descer.'); return; } this.mode = 'walk'; this.vel.multiplyScalar(.45); this.g.sound.play('mount'); this.leapt = false; }
  fly(dt, I, body, dist, S) {
    const mv = I.move(), near = Math.max(0, dist - body.R), boost = I.held('run') || I.touch && Math.hypot(I.stick.x, I.stick.y) > .97 && near > 80, cr = clamp(24 + near * .42, 24, 190) * (S ? 1.5 : 1), mx = clamp(46 + near * 1.15, 46, 680) * (S ? 1.5 : 1), top = boost ? mx : cr;
    const lift = (I.held('jump') ? 1 : 0) - (I.held('sink') ? 1 : 0); b.copy(this.L).multiplyScalar(Math.max(mv.y, boost && mv.y > -.1 ? 1 : 0) * top + Math.min(0, mv.y) * top * .35).addScaledVector(this.R, mv.x * top * .5).addScaledVector(this.up, lift * Math.min(top, 60) * .8);
    if (this.dash > 0) { this.dash -= dt; this.ghT = (this.ghT || 0) + dt; if (this.ghT > .04) { this.ghT = 0; this.g.fx.ghost(this.rig); } } else this.vel.lerp(b, damp(b.lengthSq() > this.vel.lengthSq() ? 1.7 : 1.35, dt));
    const acc = this.R.dot(b) / Math.max(20, top); this.bank = lerp(this.bank, clamp(acc * 1.1 + clamp(I.look.x / Math.max(dt, .008) * .16, -.8, .8), -1, 1), damp(4, dt)); this.pos.addScaledVector(this.vel, dt); this.boost = lerp(this.boost, boost ? 1 : 0, damp(3, dt)); this.speed = this.vel.length(); this.running = boost;
    const gu = this.gup.subVectors(this.pos, body.pos).normalize(); if (this.inG) { const t = this.collide(body); const fl = Math.max(this.floorAt(this.pos, body), t, body.sea != null ? body.R + body.sea : 0) + .75, r = this.pos.distanceTo(body.pos); if (r < fl) { this.pos.copy(body.pos).addScaledVector(gu, fl); const vn = this.vel.dot(gu); if (vn < 0) this.vel.addScaledVector(gu, -vn); } if (r < fl + 1.2 && this.speed > 8) { const wet = body.sea != null && body.h(gu) < body.sea; for (let i = 0; i < 2; i++) { d.randomDirection().multiplyScalar(3).addScaledVector(gu, 3.5).addScaledVector(this.vel, .15); this.g.fx.emit(c.copy(this.pos).addScaledVector(gu, -.5), d, wet ? [.8, 1.1, 1.2] : [.6, .5, .38], .5, .6, 2, .5); } } }
    for (const k of this.g.world.rocks || []) { const D = this.pos.distanceTo(k.p); if (D < k.r + 1) { a.subVectors(this.pos, k.p).normalize(); this.pos.copy(k.p).addScaledVector(a, k.r + 1); const vn = this.vel.dot(a); if (vn < 0) this.vel.addScaledVector(a, -vn * 1.3); if (vn < -60) this.shake = .8; } }
    const sd = this.pos.length(), SR = this.g.sky.R + 55; if (sd < SR) this.pos.multiplyScalar(SR / sd); if (sd > 9000) { this.vel.addScaledVector(this.pos, -dt * .02); }
  }

  swing() { if (this.mode === 'walk' && !this.grounded && this.has('meteoro') && !this.dive && this.pos.distanceTo(this.body.pos) - this.floorAt(this.pos, this.body) > 4) { this.dive = true; this.atk = null; this.vel.multiplyScalar(.2).addScaledVector(this.gup, 5); this.g.sound.play('leap'); return; } if (this.dive) return; if (this.atk) { if (this.atk.t > .35) this.queue = true; return; } this.combo = this.lastA && this.g.time - this.lastA < .75 ? (this.combo + 1) % 3 : 0; this.atk = { i: this.combo, t: 0, hit: false }; this.g.fx.blade.first = true; this.aim(); this.g.sound.play('swing'); }
  aim() { // vira para o inimigo mais próximo, senão para onde a câmera olha
    const t = this.g.foes?.closest(this.pos, 7); if (this.mode === 'fly') { return; } if (t) this.turn(a.subVectors(t.pos, this.pos), 60, .1); else if (this.speed < 1.5) this.turn(this.head, 60, .1); }
  runAtk(dt) {
    const A = this.atk, D = [.44, .44, .62][A.i]; A.t += dt / D; const f = this.mode === 'fly' ? b.copy(this.L) : b.copy(this.face); if (!A.hit && A.t > .26) { A.hit = true; this.lastA = this.g.time; const S = this.sun > 0, h = c.copy(this.pos).addScaledVector(this.up, 1); if (this.mode === 'walk' && this.grounded) this.vel.addScaledVector(f, 5); const n = this.g.strike(h, A.i === 2 ? 4.2 : 3.4, (A.i === 2 ? 2 : 1) * (S ? 3 : 1), f, .1); if (n) this.shake = Math.max(this.shake, .28); if (this.has('corte')) this.g.fx.wave(d.copy(h).addScaledVector(f, 1.6), f, this.up, (A.i === 2 ? 4.6 : 3.2) * (S ? 2 : 1), this.vel.dot(f) + 46, S ? 3 : 1); }
    if (A.t > .16 && A.t < .78) { this.rig.blade(d, e); this.g.fx.blade.push(d.clone(), e.clone()); this.g.fx.blade.o.value = 1.5; } if (A.t >= 1) { this.lastA = this.g.time; this.atk = null; if (this.queue) { this.queue = false; this.swing(); } }
  }
  doDash(I) { if (!this.has('passo') || this.cd > 0) return; const mv = I.move(); this.cd = .75; this.dash = .19; this.inv = Math.max(this.inv, .4); const D = this.dashD ||= V(); if (this.mode === 'fly') { D.copy(this.L); this.vel.copy(D).multiplyScalar(Math.max(this.speed * 1.6, 240)); } else { a.crossVectors(this.head, this.up); D.copy(this.head).multiplyScalar(mv.y).addScaledVector(a, mv.x); if (D.lengthSq() < .02) D.copy(this.face); D.normalize(); this.turn(D, 99, .1); } this.g.fx.ghost(this.rig); this.g.sound.play('dash'); this.g.fx.burst(this.pos, 16, 6, GOLD, .4, .5); this.g.strike(c.copy(this.pos).addScaledVector(D, 5), 6, 1, null, -1); }
  goSolar() { if (!this.has('solar') || this.solar < 1 || this.sun > 0) return; this.solar = 0; this.sun = 16; this.hp = this.maxHp; this.g.ui.hearts(); this.shake = 1; this.g.flash(.5); this.g.sound.play('power'); this.g.fx.ring(this.pos, this.up, 18, '#ffd36b', 1); this.g.strike(this.pos, 14, 3, null, -1, true); for (let i = 0; i < 80; i++) { d.randomDirection().multiplyScalar(12); this.g.fx.emit(this.pos, d, GOLD, .7, 1.2); } }
  hurt(from, n = 1) { if (this.inv > 0 || this.g.cine || this.hp <= 0 || this.dive || this.sun > 0) return false; a.subVectors(from, this.pos).normalize(); if (this.block && a.dot(this.face) > .1) { this.inv = .35; this.g.sound.play('block'); this.g.fx.burst(c.copy(this.pos).addScaledVector(this.up, 1.2).addScaledVector(this.face, .8), 12, 5, [2, 1.8, 1.2], .25, .4); this.vel.addScaledVector(a, -4); return false; } this.hp -= n; this.heal = 0; this.inv = 1.15; this.hurtT = 1; this.shake = .8; this.vel.addScaledVector(a, -9).addScaledVector(this.gup, 3); this.g.sound.play('hurt'); this.g.ui.hearts(); if (this.hp <= 0) this.g.die(); return true; }

  pose(dt, body, S) {
    const fly = this.mode === 'fly', r = this.rig, f = this._f ||= V(); if (fly) { f.copy(this.L); if (this.speed > 14) f.lerp(c.copy(this.vel).normalize(), .5).normalize(); this.face.lerp(c.copy(f).addScaledVector(this.up, -f.dot(this.up)).normalize(), damp(8, dt)).normalize(); this.ff = (this.ff || f.clone()).lerp(f, damp(6, dt)).normalize(); f.copy(this.ff); a.crossVectors(f, this.up).normalize(); b.crossVectors(a, f).normalize(); b.addScaledVector(a, this.bank * .75).normalize(); this.mup.lerp(b, damp(8, dt)).normalize(); } else { this.ff = null; f.copy(this.face); this.lean = lerp(this.lean || 0, this.grounded && this.dash <= 0 ? clamp((this.spin || 0) * Math.min(this.speed || 0, 14) * .0075, -.34, .34) : 0, damp(9, dt)); b.copy(this.up).addScaledVector(a.crossVectors(this.up, f), this.lean); this.mup.lerp(b, damp(14, dt)).normalize(); }
    f.addScaledVector(this.mup, -f.dot(this.mup)).normalize(); a.crossVectors(this.mup, f); m.makeBasis(a, this.mup, f); r.group.quaternion.setFromRotationMatrix(m); r.group.position.copy(this.pos); r.floor = this.grounded ? 1 : null;
    r.animate({ speed: this.speed, grounded: this.grounded, side: this.side, fwd: this.fwd, turn: this.mode === 'walk' ? this.spin : 0, vy: this.vel.dot(this.gup || this.up), fly, boost: this.boost, bank: this.bank, glide: this.glide, dive: this.dive, block: this.block, atk: this.atk, hurt: this.hurtT, vel: this.vel, up: this.up, lift: this.lift, cheer: this.cheer, kneel: this.kneel }, dt);
    const u = r.mat.uniforms; u.uFlash.value = this.inv > .95 ? .7 : 0; u.uGold.value = lerp(u.uGold.value, S, damp(5, dt)); r.group.visible = !(this.inv > 0 && this.inv < .95 && this.hurtT <= 0 && Math.sin(this.inv * 40) > .6 && !this.g.cine && this.hp > 0 && this.dash <= 0);
    if (body.air.uPr.value && this.alt < body.influence) copyAir(this.air, body.air); else { this.air.uPr.value = 0; this.air.uAk.value = 0; }
    G.uHero.value.copy(this.pos); const fx = this.g.fx; if (S && Math.random() < .7) { d.randomDirection().multiplyScalar(1.1).addScaledVector(this.up, 3.4); fx.emit(c.copy(this.pos).addScaledVector(this.up, Math.random() * 1.8).add(a.randomDirection().multiplyScalar(.4)), d, GOLD, .32, .7, 1, .8); }
    const on = fly ? Math.min(1, this.speed / 60) : this.trail > 0 ? this.trail : S && this.speed > 10 ? .4 : 0; fx.wake.forEach((k, i) => { const s = i ? 1 : -1; a.crossVectors(this.mup, f); c.copy(this.pos).addScaledVector(a, s * .42).addScaledVector(f, -.5); k.push(d.copy(c).addScaledVector(this.mup, .07).clone(), e.copy(c).addScaledVector(this.mup, -.07).clone()); k.o.value = lerp(k.o.value, on * 1.6, damp(5, dt)); }); fx.blade.o.value *= Math.exp(-dt * (this.atk ? 0 : 14));
  }
  solid(p, body, m = 0) { for (const k of body.colliders) { if (k.r < 1.5 || p.distanceToSquared(k.c) > k.r * k.r) continue; c.copy(p).applyMatrix4(k.i); if (Math.abs(c.y) > k.h[1] + m) continue; if (k.t ? Math.hypot(c.x, c.z) < k.h[0] + m : Math.abs(c.x) < k.h[0] + m && Math.abs(c.z) < k.h[2] + m) return true; } return false; }
  camera(dt, body, S) {
    const fly = this.mode === 'fly', cam = this.g.cam; let D = (fly ? this.zoom + 1.6 + this.boost * 2.4 : this.zoom) + (this.dive ? 3 : 0); this.lag.lerp(fly ? c.copy(this.vel).multiplyScalar(.010).clampLength(0, 2.2) : c.copy(this.vel).multiplyScalar(.045).clampLength(0, .8), damp(5, dt));
    this.focus.copy(this.pos).addScaledVector(this.up, fly ? 1.35 : 1.5).addScaledVector(this.R, fly ? 0 : .45 * clamp(this.g.cam.aspect - .5, 0, 1)).sub(this.lag); let k = D; for (let i = 1; i <= 9; i++) { const s = D * i / 9; d.copy(this.focus).addScaledVector(this.L, -s); if (body && this.inG && this.solid(d, body)) { k = Math.max(.9, s - D / 9 - .1); break; } } this.dst = this.snapCam ? k : k < (this.dst ?? k) ? lerp(this.dst, k, damp(24, dt)) : lerp(this.dst ?? k, k, damp(4, dt)); this.snapCam = false;
    cam.position.copy(this.focus).addScaledVector(this.L, -this.dst); if (this.inG && body) { a.subVectors(cam.position, body.pos); const r = a.length(); a.divideScalar(r); const mn = body.R + Math.max(body.h(a), body.sea ?? -99) + .45; if (r < mn) cam.position.copy(body.pos).addScaledVector(a, mn); }
    const sh = this.shake * this.shake * .22; if (sh > .001) { const t = this.g.time * 47; cam.position.addScaledVector(this.R, Math.sin(t) * sh).addScaledVector(this.up, Math.sin(t * 1.31) * sh); }
    cam.up.copy(this.up); if (fly) cam.up.addScaledVector(this.R, -this.bank * .14).normalize(); cam.lookAt(a.copy(this.focus).addScaledVector(this.L, 20)); const f = 58 + (fly ? 4 + this.boost * 20 * clamp(this.speed / 200, .3, 1) : this.running && this.grounded ? 5 : 0) + (this.dash > 0 ? 16 : 0) + S * 3; this.fov = lerp(this.fov, f, damp(4, dt)); cam.fov = this.fov * (cam.aspect < 1 ? 1.22 : 1); cam.updateProjectionMatrix();
  }
}
const _id = new T.Quaternion();
