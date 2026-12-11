// fx.js — atmosphere and cartoon effects. Every effect is a pure function of t (deterministic).
import * as THREE from 'three';
import { clamp, lerp, smooth, pulse, rng, radialTex, canvasTex, noise1, v3, ease, TAU } from './util.js';
import { starShape } from './character.js';

/** volumetric-looking sun shafts: long soft boxes along the sun direction with scrolling noise */
export function lightShafts(engine, spots, { color = '#ffe2b0', strength = 0.13 } = {}) {
  const g = new THREE.Group(); engine.add(g);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(color) }, uStr: { value: strength } },
    vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv=uv; vec4 wp = modelMatrix*vec4(position,1.0); vN = normalize(mat3(modelMatrix)*normal); vV = normalize(cameraPosition - wp.xyz); gl_Position = projectionMatrix*viewMatrix*wp; }`,
    fragmentShader: `uniform float uTime, uStr; uniform vec3 uColor; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      void main(){ float edge = pow(abs(dot(vN, vV)), 1.5); float along = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.6, vUv.y);
        float stripes = 0.55 + 0.45 * n(vec2(vUv.x * 7.0 + uTime * 0.05, vUv.y * 1.2 - uTime * 0.03));
        gl_FragColor = vec4(uColor * edge * along * stripes * uStr, 1.0); }`,
  });
  const dir = engine.sunDir.clone();
  for (const [x, y, z, w, len] of spots) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(w, w * 1.25, len, 24, 1, true), mat);
    m.position.set(x, y, z); m.quaternion.setFromUnitVectors(v3(0, 1, 0), dir); m.renderOrder = 5; g.add(m);
  }
  engine.on(t => { mat.uniforms.uTime.value = t; });
  return g;
}

/** floating dust motes catching the light */
export function dust(engine, center = [0, 1.2, 0], size = [6, 2.5, 12], n = 500, seed = 4) {
  const R = rng(seed), pos = new Float32Array(n * 3), base = [];
  for (let i = 0; i < n; i++) base.push([R.range(-0.5, 0.5) * size[0] + center[0], R.range(-0.5, 0.5) * size[1] + center[1], R.range(-0.5, 0.5) * size[2] + center[2], R() * 100]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ size: 0.018, map: radialTex('rgba(255,240,200,1)', 'rgba(255,220,160,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.7, sizeAttenuation: true });
  const pts = new THREE.Points(geo, mat); engine.add(pts);
  engine.on(t => { for (let i = 0; i < n; i++) { const [x, y, z, s] = base[i]; pos[i * 3] = x + noise1(t * 0.15 + s, 1) * 0.3; pos[i * 3 + 1] = y + noise1(t * 0.12 + s, 2) * 0.25 + Math.sin(t * 0.3 + s) * 0.05; pos[i * 3 + 2] = z + noise1(t * 0.1 + s, 3) * 0.3; } geo.attributes.position.needsUpdate = true; });
  return pts;
}

/** soft steam rising from emitters (world positions) */
export function steam(engine, emitters, { n = 10, rise = 0.55, life = 2.6, size = 0.16, gust = null } = {}) {
  const tex = radialTex('rgba(255,255,255,0.55)', 'rgba(255,255,255,0)');
  const all = [];
  emitters.forEach((e, ei) => {
    for (let i = 0; i < n; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 })); engine.add(s);
      const ph = (i / n) * life + ei * 0.37, sw = rng(ei * 31 + i)() * 6;
      all.push({ s, e: v3(...e), ph, sw });
    }
  });
  engine.on(t => {
    for (const p of all) {
      const age = ((t + p.ph) % life) / life; const gx = gust ? gust(t) : 0;
      p.s.position.copy(p.e); p.s.position.y += age * rise; p.s.position.x += Math.sin(age * 4 + p.sw) * 0.05 + gx * age * 0.6; p.s.position.z += Math.cos(age * 3 + p.sw) * 0.04;
      p.s.scale.setScalar(size * (0.4 + age * 1.6)); p.s.material.opacity = 0.5 * Math.sin(Math.PI * age) * (1 - age * 0.3); p.s.material.rotation = p.sw + age;
    }
  });
}

/** a sprite with canvas-drawn text/emoji, popping in and out at [t0,t1], following an anchor */
export function emote(engine, anchor, t0, t1, text, { size = 0.22, offset = [0.12, 0.12, 0], color = '#fff', bg = null, font = '700 180px "Fredoka", "Noto Color Emoji"', wobble = 0.15, rise = 0 } = {}) {
  const tx = canvasTex(256, 256, (g, w, h) => { if (bg) { g.fillStyle = bg; g.beginPath(); g.arc(w / 2, h / 2, w * 0.45, 0, TAU); g.fill(); } g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeStyle = 'rgba(60,30,10,0.85)'; if (!/\p{Extended_Pictographic}/u.test(text)) g.strokeText(text, w / 2, h / 2 + 8); g.fillStyle = color; g.fillText(text, w / 2, h / 2 + 8); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, depthTest: false, fog: false })); s.renderOrder = 100; engine.add(s);
  const tmp = v3();
  engine.on(t => {
    const k = (t - t0) / 0.25, out = (t1 - t) / 0.2; const v = t >= t0 && t <= t1;
    s.visible = v; if (!v) return;
    const sc = size * (k < 1 ? ease('back.out(3)')(clamp(k)) : 1) * clamp(out, 0, 1);
    anchor.updateWorldMatrix(true, false); anchor.getWorldPosition(tmp); s.position.set(tmp.x + offset[0], tmp.y + offset[1] + rise * (t - t0), tmp.z + offset[2]);
    s.scale.setScalar(sc); s.material.rotation = Math.sin((t - t0) * 9) * wobble;
  });
  return s;
}

/** burst of 4-point star sparkles around a point (or fn) */
export function sparkles(engine, t0, t1, where, { n = 10, r = 0.25, size = 0.06, color = '#fff6c0', seed = 1 } = {}) {
  const R = rng(seed), geo = new THREE.ShapeGeometry(starShape(1, 0.25, 4));
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
  const items = Array.from({ length: n }, () => { const m = new THREE.Mesh(geo, mat); engine.add(m); return { m, o: v3(R.range(-1, 1), R.range(-0.6, 1), R.range(-1, 1)).normalize().multiplyScalar(r * R.range(0.4, 1)), d: R.range(0, (t1 - t0) * 0.7), life: R.range(0.35, 0.7) }; });
  engine.on(t => {
    const W = typeof where === 'function' ? where(t) : where;
    for (const it of items) { const k = (t - t0 - it.d) / it.life; it.m.visible = k > 0 && k < 1; if (!it.m.visible) continue; it.m.position.set(W[0] + it.o.x, W[1] + it.o.y + k * 0.05, W[2] + it.o.z); it.m.scale.setScalar(size * Math.sin(Math.PI * k)); it.m.quaternion.copy(engine.camera.quaternion); it.m.rotateZ(k * 2); }
  });
}

/** confetti: instanced paper bits falling with flutter */
export function confetti(engine, t0, center, { n = 160, spread = 1.2, h = 1.8, seed = 9 } = {}) {
  const R = rng(seed), cols = ['#ff6f91', '#ffd34d', '#7ad3ff', '#8be38b', '#c59bff', '#ff9a3c'];
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.03, 0.045), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.5, emissive: 0xffffff, emissiveIntensity: 0.15 }), n);
  const P = []; for (let i = 0; i < n; i++) { P.push({ x: center[0] + R.range(-0.2, 0.2), z: center[2] + R.range(-0.2, 0.2), vx: R.range(-1, 1) * spread, vz: R.range(-1, 1) * spread, vy: R.range(2.5, 4.2), s: R() * 6, w: R.range(4, 9) }); mesh.setColorAt(i, new THREE.Color(R.pick(cols))); }
  mesh.frustumCulled = false; engine.add(mesh); const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = v3(), sc = v3(1, 1, 1);
  engine.on(t => {
    const a = t - t0;
    for (let i = 0; i < n; i++) {
      if (a < 0) { M.makeScale(0, 0, 0); mesh.setMatrixAt(i, M); continue; }
      const c = P[i]; const drag = 1 - Math.exp(-a * 2.2);
      const x = c.x + c.vx * drag / 2.2 + Math.sin(a * c.w + c.s) * 0.05, z = c.z + c.vz * drag / 2.2;
      let y = center[1] + c.vy * drag / 2.2 - 0.55 * Math.max(0, a - 0.4) - 0.5 * a * a * 0.3; y = Math.max(0.005, y);
      p.set(x, y, z); e.set(a * c.w + c.s, a * c.w * 0.7, c.s); q.setFromEuler(e); M.compose(p, q, sc); mesh.setMatrixAt(i, M);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });
}

/** dust puff on impact at a ground point */
export function puff(engine, t0, at, { n = 9, r = 0.35, seed = 2, color = '#e8d8c0' } = {}) {
  const R = rng(seed), tex = radialTex('rgba(255,255,255,0.75)', 'rgba(255,255,255,0)');
  const items = Array.from({ length: n }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, transparent: true, depthWrite: false })); engine.add(s); const a = R() * TAU; return { s, d: v3(Math.cos(a), R.range(0.1, 0.5), Math.sin(a)), sp: R.range(0.6, 1) }; });
  engine.on(t => { const k = (t - t0) / 0.9; for (const it of items) { it.s.visible = k > 0 && k < 1; if (!it.s.visible) continue; const kk = ease('power3.out')(k); it.s.position.set(at[0] + it.d.x * r * kk * it.sp, at[1] + 0.05 + it.d.y * r * kk, at[2] + it.d.z * r * kk * it.sp); it.s.scale.setScalar(0.12 + 0.3 * kk); it.s.material.opacity = 0.7 * (1 - k); } });
}

/** speed lines over the frame (HUD), opacity from a track fn */
export function speedLines(engine, amount) {
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false,
    uniforms: { uT: { value: 0 }, uA: { value: 0 }, uAsp: { value: engine.W / engine.H } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: `uniform float uT, uA, uAsp; varying vec2 vUv; float h(float x){ return fract(sin(x*91.7)*43758.5); }
      void main(){ vec2 d = (vUv - 0.5) * vec2(uAsp, 1.0); float a = atan(d.y, d.x); float r = length(d);
        float id = floor(a / 6.2831 * 90.0); float on = step(0.55, h(id + floor(uT * 12.0)));
        float line = on * smoothstep(0.32, 0.62, r) * (1.0 - smoothstep(0.0, 0.5, abs(fract(a / 6.2831 * 90.0) - 0.5) * 2.0 - 0.4));
        gl_FragColor = vec4(vec3(1.0), line * uA * 0.55); }`,
  });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); q.frustumCulled = false; engine.hud.add(q);
  engine.on(t => { mat.uniforms.uT.value = t; mat.uniforms.uA.value = amount(t); q.visible = amount(t) > 0.01; });
}

/** title / caption cards on the HUD: lines of text with a soft pill background */
export function card(engine, t0, t1, lines, { y = 0.72, size = 0.07, color = '#fff8ea', stroke = '#5a2a10', pill = 'rgba(40,20,10,0.0)', font = '"Fredoka"', weight = 700, anim = 'pop' } = {}) {
  const W = 2048, H = 512 * lines.length * 0.6 + 64;
  const tx = canvasTex(W, H, (g) => {
    if (pill) { g.fillStyle = pill; g.beginPath(); g.roundRect(40, 20, W - 80, H - 40, 120); g.fill(); }
    lines.forEach((l, i) => {
      const [txt, sc = 1, col = color, f = font] = Array.isArray(l) ? l : [l]; const fs = 230 * sc;
      g.font = `${weight} ${fs}px ${f}, "ZCOOL KuaiLe"`; g.textAlign = 'center'; g.textBaseline = 'middle';
      const yy = H * (i + 0.5) / lines.length;
      g.lineJoin = 'round'; g.lineWidth = fs * 0.18; g.strokeStyle = stroke; g.strokeText(txt, W / 2, yy);
      g.fillStyle = col; g.fillText(txt, W / 2, yy);
    });
  });
  tx.colorSpace = THREE.SRGBColorSpace;
  const asp = engine.W / engine.H, w = 1.8, h = w * H / W * asp;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthTest: false, toneMapped: false }));
  m.position.y = (y - 0.5) * 2; engine.hud.add(m);
  engine.on(t => {
    const k = clamp((t - t0) / 0.35), o = clamp((t1 - t) / 0.3);
    m.visible = t >= t0 && t <= t1; if (!m.visible) return;
    const s = anim === 'pop' ? ease('back.out(2.5)')(k) : 1; m.scale.set(s * size / 0.07, s * size / 0.07, 1); m.material.opacity = Math.min(k * 2, 1) * o;
  });
  return m;
}
