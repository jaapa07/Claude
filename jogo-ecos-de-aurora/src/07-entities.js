// ===== Entidades (herói, NPC, monstro, item no chão) e efeitos visuais =====
function makeShadow(size) {
  const m = new THREE.Mesh(sharedGeo().plane, new THREE.MeshBasicMaterial({ map: sharedGeo().blobTex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.scale.set(size, size * 0.7, 1); m.renderOrder = 1;
  return m;
}
function spriteFacing(dx, dz, yaw) {
  const away = dx * -Math.sin(yaw) + dz * -Math.cos(yaw);
  const right = dx * Math.cos(yaw) - dz * Math.sin(yaw);
  return { back: away > 0.25 * Math.hypot(dx, dz), left: right < 0 };
}

class HeroEntity {
  constructor(scene, look, isNpc = false) {
    this.scene = scene; this.pos = new THREE.Vector3(); this.isNpc = isNpc;
    this.mat = new THREE.SpriteMaterial({ transparent: true, alphaTest: 0.4 });
    this.sprite = new THREE.Sprite(this.mat); this.sprite.center.set(0.5, 0.02);
    this.h = 2.1; this.sprite.scale.set(this.h * HERO_FW / HERO_FH, this.h, 1);
    this.shadow = makeShadow(1.0);
    scene.add(this.sprite); scene.add(this.shadow);
    this.frame = 0; this.view = 'front'; this.left = false; this.walkT = 0; this.atkT = 0; this.moving = false; this.sitting = false; this.dead = false; this.flash = 0;
    this.setLook(look);
  }
  setLook(o) {
    const key = JSON.stringify(o); if (key === this.lookKey) return; this.lookKey = key;
    if (this.tex) this.tex.dispose();
    this.tex = new THREE.CanvasTexture(makeHeroAtlas(o)); this.tex.repeat.set(1 / 6, 1 / 2);
    this.tex.anisotropy = 4;
    this.mat.map = this.tex; this.mat.needsUpdate = true; this.applyFrame();
  }
  face(dx, dz, yaw) { if (Math.abs(dx) + Math.abs(dz) < 1e-4) return; const f = spriteFacing(dx, dz, yaw); this.view = f.back ? 'back' : 'front'; this.left = f.left; }
  applyFrame() { if (!this.tex) return; this.tex.offset.set(this.frame / 6, this.view === 'front' ? 0.5 : 0); }
  update(dt, map) {
    let f = 0;
    if (this.dead) f = 0; else if (this.atkT > 0) { this.atkT -= dt; f = 3; }
    else if (this.sitting) f = 4;
    else if (this.moving) { this.walkT += dt; f = Math.floor(this.walkT / 0.16) % 4; f = f === 1 ? 1 : f === 3 ? 2 : 0; }
    this.frame = f; this.applyFrame();
    const sx = this.h * HERO_FW / HERO_FH;
    this.sprite.scale.x = this.left ? -sx : sx;
    const y = map.heightAt(this.pos.x, this.pos.z);
    this.sprite.position.set(this.pos.x, y + (this.isNpc ? Math.abs(Math.sin(performance.now() / 600)) * 0.03 : 0), this.pos.z);
    this.shadow.position.set(this.pos.x, y + 0.04, this.pos.z);
    this.mat.rotation = this.dead ? Math.PI / 2 : 0;
    if (this.dead) this.sprite.position.y += 0.5;
    if (this.flash > 0) { this.flash -= dt; this.mat.color.setRGB(1, 0.45, 0.45); } else this.mat.color.setRGB(1, 1, 1);
    this.pos.y = y;
  }
  dispose() { this.scene.remove(this.sprite); this.scene.remove(this.shadow); this.tex && this.tex.dispose(); this.mat.dispose(); this.shadow.material.dispose(); }
}

const _mobTex = {};
function mobTexture(id) {
  if (!_mobTex[id]) { const d = MONSTERS[id]; const c = makeMonsterCanvas(d.sprite, d.boss); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; _mobTex[id] = { tex: t, aspect: c.width / c.height }; }
  return _mobTex[id];
}
class MobEntity {
  constructor(scene, id, x, z) {
    this.scene = scene; this.id = id; this.def = MONSTERS[id];
    this.pos = new THREE.Vector3(x, 0, z); this.home = { x, z };
    const t = mobTexture(id);
    this.mat = new THREE.SpriteMaterial({ map: t.tex, transparent: true, alphaTest: 0.4 });
    this.sprite = new THREE.Sprite(this.mat); this.sprite.center.set(0.5, 0.03);
    this.h = this.def.scale * 0.95; this.w = this.h * t.aspect;
    this.sprite.scale.set(this.w, this.h, 1);
    this.shadow = makeShadow(Math.max(0.7, this.w * 0.75));
    scene.add(this.sprite); scene.add(this.shadow);
    this.hp = this.def.hp; this.maxHp = this.def.hp;
    this.state = 'idle'; this.t = Math.random() * 5; this.wanderT = rand(1, 4); this.dest = null; this.path = null; this.pathT = 0;
    this.atkCd = rand(0.3, 1); this.flash = 0; this.left = false; this.dead = false; this.deadT = 0;
    this.stunUntil = 0; this.slowUntil = 0; this.showHpT = 0; this.skillCd = rand(5, 9); this.enraged = false;
    this.ph = Math.random() * 10;
  }
  get alive() { return !this.dead; }
  update(dt, map, now) {
    this.t += dt;
    const d = this.def, y = map.heightAt(this.pos.x, this.pos.z);
    this.pos.y = y;
    let yo = 0, sy = 1, sx = 1;
    const moving = this.moving && !this.dead;
    if (d.fly) yo = 0.55 + Math.sin(this.t * 3 + this.ph) * 0.12;
    else if (d.sprite.t === 'blob' || d.sprite.t === 'jelly') { const s = Math.sin(this.t * (moving ? 9 : 3) + this.ph); sy = 1 + s * 0.07; sx = 1 - s * 0.05; if (moving) yo = Math.max(0, s) * 0.18; }
    else if (d.sprite.t === 'bunny' || d.sprite.t === 'mushroom' || d.sprite.t === 'sprout') { if (moving) yo = Math.abs(Math.sin(this.t * 8 + this.ph)) * 0.25; else sy = 1 + Math.sin(this.t * 3) * 0.03; }
    else if (moving) yo = Math.abs(Math.sin(this.t * 9 + this.ph)) * 0.08;
    else sy = 1 + Math.sin(this.t * 2.5 + this.ph) * 0.02;
    if (this.atkAnim > 0) { this.atkAnim -= dt; sx *= 1.12; sy *= 0.9; }
    if (this.dead) { this.deadT += dt; this.mat.opacity = Math.max(0, 1 - this.deadT / 0.8); sy *= Math.max(0.05, 1 - this.deadT); this.shadow.material.opacity = this.mat.opacity; }
    this.sprite.position.set(this.pos.x, y + yo, this.pos.z);
    this.sprite.scale.set((this.left ? -1 : 1) * this.w * sx, this.h * sy, 1);
    this.shadow.position.set(this.pos.x, y + 0.04, this.pos.z);
    if (this.flash > 0) { this.flash -= dt; this.mat.color.setRGB(1, 0.5, 0.5); }
    else if (now < this.stunUntil) this.mat.color.setRGB(0.75, 0.75, 1);
    else if (now < this.slowUntil) this.mat.color.setRGB(0.7, 0.9, 1);
    else if (this.enraged) this.mat.color.setRGB(1, 0.75, 0.75);
    else this.mat.color.setRGB(1, 1, 1);
    if (this.showHpT > 0) this.showHpT -= dt;
  }
  dispose() { this.scene.remove(this.sprite); this.scene.remove(this.shadow); this.mat.dispose(); this.shadow.material.dispose(); }
}

class DropEntity {
  constructor(scene, id, qty, x, z, fromY) {
    this.scene = scene; this.id = id; this.qty = qty; this.pos = new THREE.Vector3(x, 0, z);
    const tex = new THREE.CanvasTexture(itemIconCanvas(id));
    this.mat = new THREE.SpriteMaterial({ map: tex, transparent: true, alphaTest: 0.3 });
    this.sprite = new THREE.Sprite(this.mat); this.sprite.center.set(0.5, 0); this.sprite.scale.set(0.6, 0.6, 1);
    scene.add(this.sprite);
    this.t = 0; this.fromY = fromY; this.life = 90;
    const it = ITEMS[id];
    this.rare = it.type === 'essence' || (!isStack(id) && it.type !== 'use');
    if (this.rare) {
      this.glow = new THREE.Mesh(sharedGeo().torus, new THREE.MeshBasicMaterial({ color: it.type === 'essence' ? '#ffd36b' : '#9be6ff', transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }));
      this.glow.rotation.x = -Math.PI / 2; this.glow.scale.setScalar(0.35); scene.add(this.glow);
    }
  }
  update(dt, map) {
    this.t += dt; this.life -= dt;
    const y = map.heightAt(this.pos.x, this.pos.z);
    const k = Math.min(1, this.t / 0.45);
    const arc = Math.sin(k * Math.PI) * 1.2 * (1 - k * 0.3);
    this.sprite.position.set(this.pos.x, lerp(this.fromY, y, k) + arc + 0.05 + (k >= 1 ? Math.sin(this.t * 3) * 0.04 : 0), this.pos.z);
    if (this.glow) { this.glow.position.set(this.pos.x, y + 0.06, this.pos.z); this.glow.rotation.z = this.t; this.glow.material.opacity = 0.5 + Math.sin(this.t * 4) * 0.3; }
    if (this.life < 5) this.mat.opacity = Math.max(0, this.life / 5);
    this.pos.y = y;
  }
  dispose() { this.scene.remove(this.sprite); this.mat.map.dispose(); this.mat.dispose(); if (this.glow) { this.scene.remove(this.glow); this.glow.material.dispose(); } }
}

// ---------------- Efeitos ----------------
let _circleTex = null;
function magicCircleTex() {
  if (_circleTex) return _circleTex;
  const c = makeCanvas(256, 256), x = c.getContext('2d'); x.translate(128, 128);
  x.strokeStyle = '#fff'; x.fillStyle = '#fff'; x.shadowColor = '#fff'; x.shadowBlur = 6;
  x.lineWidth = 4; x.beginPath(); x.arc(0, 0, 120, 0, TAU); x.stroke();
  x.lineWidth = 2; x.beginPath(); x.arc(0, 0, 104, 0, TAU); x.stroke();
  x.beginPath(); x.arc(0, 0, 60, 0, TAU); x.stroke();
  x.lineWidth = 2.5; x.beginPath();
  for (let i = 0; i <= 6; i++) { const a = i * TAU * 2 / 6 - Math.PI / 2; const px = Math.cos(a) * 104, py = Math.sin(a) * 104; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke();
  x.beginPath(); for (let i = 0; i <= 6; i++) { const a = i * TAU * 2 / 6 + Math.PI / 2; const px = Math.cos(a) * 104, py = Math.sin(a) * 104; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke();
  x.font = 'bold 13px serif'; x.textAlign = 'center';
  const runes = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
  for (let i = 0; i < 24; i++) { x.save(); x.rotate(i * TAU / 24); x.fillText(runes[i], 0, -108); x.restore(); }
  _circleTex = new THREE.CanvasTexture(c);
  return _circleTex;
}
class FXManager {
  constructor(scene) { this.scene = scene; this.list = []; }
  add(obj, life, fn, onEnd) { this.scene.add(obj); const e = { obj, life, t: 0, fn, onEnd }; this.list.push(e); return e; }
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const e = this.list[i]; e.t += dt;
      const k = e.life > 0 ? e.t / e.life : 0;
      let keep = e.fn ? e.fn(e.obj, Math.min(1, k), dt, e) : true;
      if ((e.life > 0 && e.t >= e.life) || keep === false || e.kill) {
        if (e.onEnd) e.onEnd(e);
        this.scene.remove(e.obj); const shared = Object.values(sharedGeo());
        e.obj.traverse((o) => { if (o.geometry && !shared.includes(o.geometry)) o.geometry.dispose(); if (o.material) o.material.dispose(); });
        this.list.splice(i, 1);
      }
    }
  }
  clear() { for (const e of this.list) { e.kill = true; } this.update(0); }
  additive(color, opacity = 1) { return new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }); }
  burst(p, color, n = 16, speed = 3, life = 0.6, size = 0.25, up = 1.5) {
    const pos = new Float32Array(n * 3), vel = [];
    for (let i = 0; i < n; i++) { pos[i * 3] = p.x; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z; const a = Math.random() * TAU, s = speed * (0.4 + Math.random() * 0.6); vel.push([Math.cos(a) * s, up * (0.5 + Math.random()), Math.sin(a) * s]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const m = new THREE.PointsMaterial({ color, size, map: sharedGeo().dotTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const pts = new THREE.Points(g, m); pts.frustumCulled = false;
    this.add(pts, life, (o, k, dt) => {
      for (let i = 0; i < n; i++) { pos[i * 3] += vel[i][0] * dt; pos[i * 3 + 1] += vel[i][1] * dt; pos[i * 3 + 2] += vel[i][2] * dt; vel[i][1] -= 4 * dt; }
      g.attributes.position.needsUpdate = true; m.opacity = 1 - k;
    });
  }
  ring(p, color, r0 = 0.3, r1 = 2, life = 0.5, y = 0.1, thick = 0.15) {
    const m = new THREE.Mesh(new THREE.RingGeometry(1 - thick, 1, 40), this.additive(color, 0.9));
    m.rotation.x = -Math.PI / 2; m.position.set(p.x, p.y + y, p.z);
    this.add(m, life, (o, k) => { const r = lerp(r0, r1, 1 - Math.pow(1 - k, 2)); o.scale.set(r, r, r); o.material.opacity = 0.9 * (1 - k); });
  }
  pillar(p, color, height = 5, life = 1, radius = 0.8) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 20, 1, true), this.additive(color, 0.5));
    m.position.set(p.x, p.y + height / 2, p.z);
    this.add(m, life, (o, k) => { o.material.opacity = 0.55 * Math.sin(k * Math.PI); o.scale.set(1 - k * 0.5, 1, 1 - k * 0.5); });
  }
  lightning(p, color = '#c8f0ff') {
    const pts = []; let x = p.x, z = p.z;
    for (let i = 0; i <= 10; i++) { const y = p.y + 9 - i * 0.9; pts.push(new THREE.Vector3(x + (i && i < 10 ? rand(-0.4, 0.4) : 0), y, z + (i && i < 10 ? rand(-0.4, 0.4) : 0))); }
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color, transparent: true, blending: THREE.AdditiveBlending, linewidth: 2 }));
    this.add(l, 0.3, (o, k) => { o.material.opacity = Math.random() > 0.3 ? 1 - k : 0.2; });
    this.burst(p, color, 12, 3, 0.4, 0.3);
    this.ring(p, color, 0.2, 1.4, 0.35);
  }
  projectile(from, target, color, kind, speed, onHit) {
    let obj;
    if (kind === 'arrow') {
      obj = new THREE.Group();
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.8, 5), new THREE.MeshBasicMaterial({ color: '#8a5a32' })); shaft.rotation.x = Math.PI / 2; obj.add(shaft);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 5), new THREE.MeshBasicMaterial({ color: '#dfe8f0' })); tip.rotation.x = Math.PI / 2; tip.position.z = 0.45; obj.add(tip);
    } else {
      obj = new THREE.Group();
      const core = new THREE.Mesh(sharedGeo().sph, new THREE.MeshBasicMaterial({ color: '#ffffff' })); core.scale.setScalar(kind === 'ice' ? 0.13 : 0.15); obj.add(core);
      const halo = new THREE.Mesh(sharedGeo().sph, this.additive(color, 0.6)); halo.scale.setScalar(kind === 'ice' ? 0.3 : 0.34); obj.add(halo);
      if (kind === 'ice') { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.9, 6), this.additive(color, 0.8)); sp.rotation.x = Math.PI / 2; obj.add(sp); }
    }
    obj.position.set(from.x, from.y, from.z);
    const tpos = () => (target.pos ? new THREE.Vector3(target.pos.x, target.pos.y + (target.def ? Math.min(1.2, target.h * 0.45) + (target.def.fly ? 0.55 : 0) : 0.9), target.pos.z) : target);
    let trailT = 0;
    this.add(obj, 4, (o, k, dt) => {
      const tp = tpos(); const dir = tp.clone().sub(o.position); const dist = dir.length();
      if (dist < 0.35 || (target.dead && kind !== 'arrow' && false)) { onHit && onHit(); return false; }
      dir.normalize(); o.position.addScaledVector(dir, Math.min(dist, speed * dt));
      o.lookAt(tp);
      trailT += dt; if (trailT > 0.05 && kind !== 'arrow') { trailT = 0; this.burst(o.position.clone(), color, 2, 0.4, 0.3, 0.2, 0.2); }
    });
  }
  meteor(p, onImpact) {
    const obj = new THREE.Group();
    const core = new THREE.Mesh(sharedGeo().ico, new THREE.MeshBasicMaterial({ color: '#ffcf6a' })); core.scale.setScalar(0.45); obj.add(core);
    const halo = new THREE.Mesh(sharedGeo().sph, this.additive('#ff6a2a', 0.6)); halo.scale.setScalar(0.85); obj.add(halo);
    const start = new THREE.Vector3(p.x - 4, p.y + 12, p.z - 3);
    obj.position.copy(start);
    let tt = 0;
    this.add(obj, 0.55, (o, k, dt) => { o.position.lerpVectors(start, p, k * k); o.rotation.x += dt * 8; tt += dt; if (tt > 0.04) { tt = 0; this.burst(o.position.clone(), '#ff8a3a', 3, 0.6, 0.4, 0.35, 0.3); } }, () => {
      this.burst(p, '#ff7a2a', 30, 5, 0.7, 0.4, 3); this.ring(p, '#ffb43b', 0.3, 3.2, 0.5, 0.1, 0.3); onImpact && onImpact();
    });
  }
  castCircle(color, size = 1.6) {
    const m = new THREE.Mesh(sharedGeo().plane, new THREE.MeshBasicMaterial({ map: magicCircleTex(), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    m.rotation.x = -Math.PI / 2; m.scale.set(size, size, 1); m.renderOrder = 2;
    return this.add(m, 0, (o, k, dt, e) => { o.rotation.z += dt * 1.5; const s = size * (1 + Math.sin(e.t * 6) * 0.03); o.scale.set(s, s, 1); if (e.follow) o.position.set(e.follow.x, e.follow.y + 0.07, e.follow.z); });
  }
  telegraph(p, radius, dur, onDone) {
    const g = new THREE.Group(); g.position.set(p.x, p.y + 0.08, p.z);
    const edge = new THREE.Mesh(new THREE.RingGeometry(0.94, 1, 48), new THREE.MeshBasicMaterial({ color: '#ff3a3a', transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide }));
    const fill = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: '#ff3a3a', transparent: true, opacity: 0.25, depthWrite: false, side: THREE.DoubleSide }));
    edge.rotation.x = fill.rotation.x = -Math.PI / 2; edge.scale.setScalar(radius); g.add(edge); g.add(fill);
    this.add(g, dur, (o, k) => { fill.scale.setScalar(radius * k); }, onDone);
  }
  marker(p) {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.7, 1, 24), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    m.rotation.x = -Math.PI / 2; m.position.set(p.x, p.y + 0.06, p.z);
    this.add(m, 0.45, (o, k) => { o.scale.setScalar(0.4 * (1 - k) + 0.1); o.material.opacity = 1 - k; });
  }
  levelUp(p, color = '#ffd76b') {
    this.pillar(p, color, 7, 1.6, 0.9); this.ring(p, color, 0.3, 2.5, 0.9, 0.1, 0.25); this.ring(p, '#ffffff', 0.2, 1.6, 0.7, 0.1, 0.2);
    for (let i = 0; i < 3; i++) setTimeout(() => this.burst({ x: p.x, y: p.y + 0.5 + i * 0.8, z: p.z }, color, 16, 1.5, 1.0, 0.3, 2), i * 200);
  }
}
