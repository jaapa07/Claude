// extras.js — library additions for episodes 02+: new species and cast, weather & time-of-day moods,
// rain, puddles, sky lanterns, and small props (umbrella, tea set, towel, tarp, chocolate coin, glasses, cane).
// Importing this module also registers the new characters in CAST.
import * as THREE from 'three';
import { earGeo } from './character.js';
import { makeCharacter, OUTFITS, CAST, SPECIES, fabric } from './species.js';
import { lantern, coinGeometry, goldMat, makeBun } from './props.js';
import { canvasTex, radialTex, rng, clamp, smooth, v3, TAU } from './util.js';

/* ======================================================================= species */
const puppy = {
  name: 'puppy', R: 0.3, furLen: 0.019, whiskers: false, lidColor: 0xe8cfa6, browColor: 0x7a4e2a, noseColor: 0x3a2418, eyeScale: 1.08,
  colors: {
    head: `vec3 cr=vec3(0.99,0.9,0.74), br=vec3(0.72,0.47,0.27), wh=vec3(1.0,0.98,0.94);
      float patch1 = 1.0 - ss(0.16,0.24,distance(n, normalize(vec3(0.42,0.12,0.88))));
      float muz = ss(0.55,0.8,n.z)*ss(-0.03,-0.12,p.y);
      vec3 c = mix(cr, br, patch1*0.9);
      return mix(c, wh, max(muz, ss(-0.18,-0.25,p.y)*ss(0.0,0.4,n.z)));`,
    body: `vec3 cr=vec3(0.99,0.9,0.74), wh=vec3(1.0,0.98,0.94); return mix(cr, wh, ss(0.2,0.6,n.z)*ss(0.25,0.05,p.y));`,
    arm: `return vec3(0.99,0.9,0.74);`, leg: `return vec3(0.99,0.9,0.74);`, paw: `return vec3(1.0,0.98,0.94);`,
    muzzle: `return vec3(1.0,0.98,0.94);`,
  },
  build(ch) {
    const col = `vec3 br=vec3(0.66,0.42,0.24), dk=vec3(0.5,0.3,0.16); return mix(br, dk, ss(0.0,-0.12,p.y));`;
    ch.addEars(s => {            // long floppy ears hanging at the sides
      const pivot = new THREE.Group(); const at = ch.headF(v3(0.7 * s, 0.6, 0.05).normalize()); pivot.position.copy(at).multiplyScalar(0.94);
      const e = ch.fur(earGeo(0.1, 0.23, 0.036, 0.9, 1.0), col, { shellScale: 0.7, len: 0.022 }); e.position.y = -0.01; pivot.add(e);
      ch.headCenter.add(pivot); const rz = -2.05 * s; pivot.rotation.set(0.1, 0.35 * s, rz);
      return { pivot, side: s, rest: { x: 0.15, z: rz }, drag: 1.2, flop: 0.4, flopSide: 0.25 };
    });
    const segs = []; for (let i = 0; i < 4; i++) segs.push({ mesh: ch.fur(new THREE.CapsuleGeometry(0.034 - i * 0.004, 0.05, 6, 14), i === 3 ? `return vec3(1.0,0.98,0.94);` : `return vec3(0.99,0.9,0.74);`, { shellScale: 0.7, len: 0.024 }), len: 0.05 });
    ch.addTail(segs);
  },
};

const panda = {
  name: 'panda', R: 0.3, furLen: 0.021, whiskers: false, lidColor: 0x1a1a1c, browColor: 0x8a8a8a, noseColor: 0x18181a, eyeScale: 0.85,
  colors: {
    head: `vec3 wh=vec3(0.97,0.96,0.93), bk=vec3(0.1,0.1,0.11);
      float e1 = distance(n*vec3(1.0,1.25,1.0), normalize(vec3(0.42,-0.06,0.9))); float e2 = distance(n*vec3(1.0,1.25,1.0), normalize(vec3(-0.42,-0.06,0.9)));
      float patchE = (1.0 - ss(0.25,0.33,e1)) + (1.0 - ss(0.25,0.33,e2));
      return mix(wh, bk, clamp(patchE,0.0,1.0));`,
    body: `vec3 wh=vec3(0.97,0.96,0.93), bk=vec3(0.1,0.1,0.11); float band = ss(0.22,0.27,p.y); return mix(wh, bk, band);`,
    arm: `return vec3(0.1,0.1,0.11);`, leg: `return vec3(0.1,0.1,0.11);`, paw: `return vec3(0.08,0.08,0.09);`,
    muzzle: `return vec3(0.99,0.98,0.95);`,
  },
  build(ch) {
    ch.addEars(s => {
      const pivot = new THREE.Group(); const at = ch.headF(v3(0.62 * s, 0.75, 0.0).normalize()); pivot.position.copy(at).multiplyScalar(0.92);
      const e = ch.fur(new THREE.SphereGeometry(0.07, 20, 14), `return vec3(0.1,0.1,0.11);`, { shellScale: 0.7, len: 0.022 }); e.scale.set(1, 1, 0.55); pivot.add(e);
      ch.headCenter.add(pivot); pivot.rotation.set(0, 0, -0.4 * s);
      return { pivot, side: s, rest: { x: 0, z: -0.4 * s }, drag: 0.3, flop: 0.2 };
    });
    ch.addTail([{ mesh: ch.fur(new THREE.SphereGeometry(0.045, 18, 12), `return vec3(0.97,0.96,0.93);`, { len: 0.03 }), len: 0.02 }]);
  },
};

const hamster = {
  name: 'hamster', R: 0.3, furLen: 0.02, whiskers: true, whiskerColor: 0xffffff, lidColor: 0xe0a85a, browColor: 0x8a5a2a, noseColor: 0xf28c9a, eyeScale: 1.12,
  colors: {
    head: `vec3 gd=vec3(0.95,0.68,0.36), wh=vec3(1.0,0.97,0.92);
      float cheek = (1.0 - ss(0.25,0.4,distance(n, normalize(vec3(0.7,-0.3,0.65))))) + (1.0 - ss(0.25,0.4,distance(n, normalize(vec3(-0.7,-0.3,0.65)))));
      float muz = ss(0.5,0.8,n.z)*ss(-0.02,-0.12,p.y);
      return mix(gd, wh, clamp(cheek + muz + ss(-0.15,-0.25,p.y), 0.0, 1.0));`,
    body: `vec3 gd=vec3(0.95,0.68,0.36), wh=vec3(1.0,0.97,0.92); return mix(gd, wh, ss(0.0,0.5,n.z)*ss(0.3,0.0,p.y));`,
    arm: `return vec3(1.0,0.93,0.86);`, leg: `return vec3(1.0,0.93,0.86);`, paw: `return vec3(1.0,0.86,0.84);`,
    muzzle: `return vec3(1.0,0.97,0.92);`,
  },
  build(ch) {
    ch.addEars(s => {
      const pivot = new THREE.Group(); const at = ch.headF(v3(0.55 * s, 0.8, -0.1).normalize()); pivot.position.copy(at).multiplyScalar(0.94);
      const e = ch.fur(new THREE.SphereGeometry(0.06, 18, 12), `return vec3(0.9,0.6,0.32);`, { shellScale: 0.5 }); e.scale.set(1, 1, 0.4); pivot.add(e);
      const inner = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 10), new THREE.MeshStandardMaterial({ color: 0xf3a9b4, roughness: 0.8 })); inner.scale.set(1, 1, 0.3); inner.position.z = 0.018; pivot.add(inner);
      ch.headCenter.add(pivot); pivot.rotation.set(-0.2, 0.2 * s, -0.3 * s);
      return { pivot, side: s, rest: { x: -0.2, z: -0.3 * s }, drag: 0.4, flop: 0.3 };
    });
  },
};
Object.assign(SPECIES, { puppy, panda, hamster });

/* ---------------- small character accessories ---------------- */
export const ACCESSORIES = {
  /** round reading glasses */
  glasses: ({ color = '#7a5a2a' } = {}) => (ch) => {
    const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color, metalness: 0.6, roughness: 0.3 });
    const lens = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 0.9, roughness: 0.05, transparent: true, opacity: 0.25 });
    for (const s of [1, -1]) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.007, 8, 32), m); r.position.x = 0.105 * s; g.add(r);
      const l = new THREE.Mesh(new THREE.CircleGeometry(0.056, 24), lens); l.position.x = 0.105 * s; g.add(l);
    }
    const br = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.006, 6, 16, Math.PI), m); br.position.y = 0.01; g.add(br);
    ch.attachHead([0, -0.02, 1], 0.045, g);
  },
  /** knitted hat / beanie */
  beanie: ({ color = '#5b8fd6' } = {}) => (ch) => {
    const m = fabric(color, { stitch: null, pattern: 'wave', repeatU: 6 });
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.3, 32, 16, 0, TAU, 0, Math.PI * 0.36), m); h.scale.set(1.04, 1.0, 1.04); h.castShadow = true;
    const brim = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.03, 10, 48), fabric('#ffffff', { stitch: null, pattern: 'dots', repeatU: 8 })); brim.rotation.x = Math.PI / 2; brim.position.y = 0.13; brim.scale.set(1.06, 1.06, 1);
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), fabric('#ffffff', { stitch: null })); pom.position.y = 0.31;
    const g = new THREE.Group(); g.add(h, brim, pom); g.position.y = 0.03; g.rotation.z = 0.12; ch.headCenter.add(g);
  },
  /** little scarf for kids */
  scarf: ({ color = '#f2c14e' } = {}) => OUTFITS.neckerchief({ color }),
};

/* ---------------- new cast members ---------------- */
Object.assign(CAST, {
  /** Pipo — a little lost puppy (ep 02, 07) */
  Pipo: () => { const c = makeCharacter(puppy, { name: 'Pipo', outfit: [ACCESSORIES.scarf({ color: '#4fa3e0' })] }); c.root.scale.setScalar(0.72); c.kid = true; return c; },
  /** Dona Bela — Pipo's mum */
  Bela: () => makeCharacter(puppy, { name: 'Bela', outfit: [OUTFITS.wrapTop({ color: '#5a8fd8', obi: '#f6d06a' }), OUTFITS.flower({ color: '#ffffff', side: 1 })] }),
  /** Vovó Lin — an elderly panda customer (ep 05) */
  VovoLin: () => makeCharacter(panda, { name: 'VovoLin', outfit: [OUTFITS.wrapTop({ color: '#7b4f9e', collar: '#f3ead8', obi: '#d9b45a' }), ACCESSORIES.glasses()] }),
  /** Mimi — a little hamster with no money (ep 07) */
  Mimi: () => { const c = makeCharacter(hamster, { name: 'Mimi', outfit: [ACCESSORIES.beanie({ color: '#e86a8a' })] }); c.root.scale.setScalar(0.68); c.kid = true; return c; },
});

/* ======================================================================= moods */
// Light, fog, sky and grade presets. mood(engine, [[t, 'day'], [20, 'rain'], ...]) blends between them over `blend` s.
export const MOODS = {
  day:   { sun: 3.4, sunCol: '#fff0d8', hemi: 0.9, hemiSky: '#cfe4ff', hemiGnd: '#8a6a48', fog: '#f3dcc0', fogD: 0.028, env: 0.55, top: '#7fb4ea', mid: '#cfe3f2', bot: '#f6dcb8', stars: 0, clouds: 1, cloudCol: '#ffffff', warm: 0.06, sat: 1.08, exp: 1.0, wet: 0 },
  rain:  { sun: 0.55, sunCol: '#dfe6f0', hemi: 1.55, hemiSky: '#c3cfdc', hemiGnd: '#57534f', fog: '#9eaab6', fogD: 0.055, env: 0.42, top: '#6f7d8e', mid: '#9aa6b4', bot: '#b9c1ca', stars: 0, clouds: 1.9, cloudCol: '#7d8794', warm: -0.03, sat: 0.9, exp: 1.12, wet: 1 },
  clear: { sun: 3.0, sunCol: '#fff3e2', hemi: 1.0, hemiSky: '#d4e8ff', hemiGnd: '#7a6a58', fog: '#e9e0d2', fogD: 0.03, env: 0.55, top: '#79b2ec', mid: '#cfe6f6', bot: '#f3e4cc', stars: 0, clouds: 1.2, cloudCol: '#ffffff', warm: 0.05, sat: 1.1, exp: 1.0, wet: 0.6 },
  dusk:  { sun: 1.7, sunCol: '#ffb070', hemi: 0.75, hemiSky: '#f2b8a4', hemiGnd: '#5a3e30', fog: '#e3a27c', fogD: 0.032, env: 0.32, top: '#4c5c9c', mid: '#e39278', bot: '#f6c08a', stars: 0.15, clouds: 1, cloudCol: '#ffc6a0', warm: 0.12, sat: 1.12, exp: 1.05, wet: 0 },
  night: { sun: 0.5, sunCol: '#9fb4ff', hemi: 0.32, hemiSky: '#3a4a86', hemiGnd: '#2a1e1a', fog: '#1b2140', fogD: 0.04, env: 0.1, top: '#050a1e', mid: '#18214a', bot: '#3a2e52', stars: 1, clouds: 0.25, cloudCol: '#3a4470', warm: 0.03, sat: 1.12, exp: 1.2, wet: 0 },
};
export function mood(engine, keys, { blend = 1.5, ground = null } = {}) {
  keys = [...keys].sort((a, b) => a[0] - b[0]);
  const col = c => new THREE.Color(c);
  const P = keys.map(([t, name]) => { const m = MOODS[name]; const o = {}; for (const k in m) o[k] = typeof m[k] === 'string' ? col(m[k]) : m[k]; return [t, o]; });
  const cur = {}; const sky = engine.sky.material.uniforms, g = engine.grade.uniforms;
  const gmat = ground?.material; const g0 = gmat ? { r: gmat.roughness, c: gmat.color.clone() } : null;
  engine.on(t => {
    let i = 0; while (i + 1 < P.length && t >= P[i + 1][0]) i++;
    const A = P[i][1], Bm = P[Math.min(i + 1, P.length - 1)][1], tb = P[Math.min(i + 1, P.length - 1)][0];
    // blend into the next mood during the `blend` seconds before its key
    const k = i + 1 < P.length ? smooth(tb - blend, tb, t) : 0;
    for (const key in A) cur[key] = A[key] instanceof THREE.Color ? (cur[key] || new THREE.Color()).copy(A[key]).lerp(Bm[key], k) : A[key] + (Bm[key] - A[key]) * k;
    engine.sun.intensity = cur.sun; engine.sun.color.copy(cur.sunCol);
    engine.hemi.intensity = cur.hemi; engine.hemi.color.copy(cur.hemiSky); engine.hemi.groundColor.copy(cur.hemiGnd);
    engine.scene.fog.color.copy(cur.fog); engine.scene.fog.density = cur.fogD; engine.scene.environmentIntensity = cur.env;
    sky.top.value.copy(cur.top); sky.mid.value.copy(cur.mid); sky.bot.value.copy(cur.bot); sky.stars.value = cur.stars; sky.clouds.value = cur.clouds; sky.cloudCol.value.copy(cur.cloudCol);
    g.warm.value = cur.warm; g.sat.value = cur.sat; engine.view.moodExposure = cur.exp;
    if (gmat) { gmat.roughness = g0.r + (0.22 - g0.r) * cur.wet; gmat.color.copy(g0.c).multiplyScalar(1 - 0.35 * cur.wet); }
    engine.mood = cur;
  });
  return cur;
}

/* ======================================================================= weather fx */
/** rain streaks around what the camera looks at + splashes on the ground. amount(t) in 0..1 */
export function rain(engine, amount, { n = 2600, box = [7, 4.5, 9], speed = 7.5, wind = 0.6, splashes = 420 } = {}) {
  const pos = new Float32Array(n * 6), R = rng(31), seed = Array.from({ length: n }, () => [R(), R(), R(), R()]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.LineBasicMaterial({ color: 0xdfe9f6, transparent: true, opacity: 0.4, depthWrite: false, fog: true });
  const lines = new THREE.LineSegments(geo, mat); lines.frustumCulled = false; engine.add(lines);
  // splashes: tiny expanding rings, as points with a ring texture
  const sp = new Float32Array(splashes * 3), ph = new Float32Array(splashes), sd = Array.from({ length: splashes }, () => [R(), R(), R()]);
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('phase', new THREE.BufferAttribute(ph, 1));
  const sm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { amt: { value: 1 }, scale: { value: engine.H * 0.5 } },
    vertexShader: `attribute float phase; varying float vP; uniform float scale; void main(){ vP = phase; vec4 mv = modelViewMatrix*vec4(position,1.0); gl_PointSize = (0.02 + 0.07*phase) * scale / -mv.z; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `varying float vP; uniform float amt; void main(){ vec2 q = gl_PointCoord*2.0-1.0; q.y *= 2.2; float d = length(q); float ring = smoothstep(0.65,0.85,d)*smoothstep(1.0,0.88,d); gl_FragColor = vec4(0.88,0.93,1.0, ring*(1.0-vP)*0.55*amt); if (gl_FragColor.a < 0.01) discard; }` });
  const pts = new THREE.Points(sg, sm); pts.frustumCulled = false; engine.add(pts);
  engine.on(t => {
    const a = clamp(amount(t)), c = engine.view.center || v3(); const m = Math.floor(n * a);
    mat.opacity = 0.42 * Math.min(1, a * 1.5); sm.uniforms.amt.value = a; lines.visible = pts.visible = a > 0.01;
    for (let i = 0; i < n; i++) {
      const [sx, sy, sz, sv] = seed[i], o = i * 6;
      if (i >= m) { pos.fill(0, o, o + 6); pos[o + 1] = pos[o + 4] = -50; continue; }
      const v = speed * (0.85 + 0.3 * sv), y = box[1] - ((t * v + sy * box[1] * 3) % box[1]);
      const x = c.x + (sx - 0.5) * box[0] + wind * (box[1] - y) * 0.15, z = c.z + (sz - 0.5) * box[2], L = 0.09 + 0.06 * sv;
      pos[o] = x; pos[o + 1] = y; pos[o + 2] = z; pos[o + 3] = x - wind * L * 0.15; pos[o + 4] = y + L; pos[o + 5] = z;
    }
    geo.attributes.position.needsUpdate = true;
    const ms = Math.floor(splashes * a);
    for (let i = 0; i < splashes; i++) {
      const [sx, sz, so] = sd[i], life = 0.35, k = ((t + so * 7) % life) / life, cyc = Math.floor((t + so * 7) / life);
      const r2 = rng(i * 977 + cyc); const x = c.x + (r2() - 0.5) * box[0] * 0.8, z = c.z + (r2() - 0.5) * box[2] * 0.7;
      sp[i * 3] = x; sp[i * 3 + 1] = i < ms ? 0.012 : -50; sp[i * 3 + 2] = z; ph[i] = k;
    }
    sg.attributes.position.needsUpdate = true; sg.attributes.phase.needsUpdate = true;
  });
  return { lines, pts };
}

/** a shallow puddle that mirrors the sky and lanterns */
export function puddle(engine, at, { r = 0.35, sx = 1.4, seed = 1 } = {}) {
  const shape = new THREE.Shape(), R = rng(seed);
  for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, rr = r * (0.8 + 0.25 * Math.sin(a * 3 + R() * 6) * R()); const x = Math.cos(a) * rr * sx, y = Math.sin(a) * rr; i ? shape.lineTo(x, y) : shape.moveTo(x, y); }
  const m = new THREE.Mesh(new THREE.ShapeGeometry(shape, 24), new THREE.MeshPhysicalMaterial({ color: 0x3a4250, roughness: 0.04, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 2.2, transparent: true, opacity: 0.88 }));
  m.rotation.x = -Math.PI / 2; m.position.set(at[0], 0.006, at[2]); m.receiveShadow = true; engine.add(m); return m;
}

/** paper sky lanterns released at t0, rising and drifting */
export function skyLanterns(engine, t0, from, { n = 14, spread = 2.5, seed = 4, color = '#ffb347' } = {}) {
  const R = rng(seed), list = [];
  for (let i = 0; i < n; i++) {
    const l = lantern({ r: 0.07 + R() * 0.03, color, glow: 2.6, text: '' }); l.scale.y = 1.35; engine.add(l);
    const d = { l, delay: R() * 2.2, dx: (R() - 0.5) * spread, dz: (R() - 0.5) * spread, sp: 0.35 + R() * 0.3, ph: R() * 6 }; list.push(d);
  }
  engine.on(t => { for (const d of list) { const k = t - t0 - d.delay; d.l.visible = k > 0; if (k <= 0) return; d.l.position.set(from[0] + d.dx * Math.min(1, k * 0.4) + Math.sin(k * 0.8 + d.ph) * 0.15, from[1] + k * d.sp, from[2] + d.dz * Math.min(1, k * 0.4)); d.l.rotation.y = k * 0.3; } });
  return list;
}
/** soft glowing fireflies / festival sparks drifting in an area */
export function glowDots(engine, center, size, { n = 60, color = 'rgba(255,214,120,1)', seed = 5, from = 0 } = {}) {
  const R = rng(seed), geo = new THREE.BufferGeometry(), p = new Float32Array(n * 3), sd = Array.from({ length: n }, () => [R(), R(), R(), R()]);
  geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.05, map: radialTex(color, 'rgba(255,200,100,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  pts.frustumCulled = false; engine.add(pts);
  engine.on(t => { pts.visible = t >= from; sd.forEach(([a, b, c, d], i) => { p[i * 3] = center[0] + (a - 0.5) * size[0] + Math.sin(t * 0.7 + d * 9) * 0.2; p[i * 3 + 1] = center[1] + (b - 0.5) * size[1] + Math.sin(t * 1.1 + a * 9) * 0.15; p[i * 3 + 2] = center[2] + (c - 0.5) * size[2] + Math.cos(t * 0.6 + b * 9) * 0.2; }); geo.attributes.position.needsUpdate = true; });
  return pts;
}

/* ======================================================================= props */
/** oil-paper umbrella. Origin = bottom of the handle (where the paw holds it). open(k) 0..1 */
export function umbrella({ color = '#d8452c', ribs = 12, len = 0.78, r = 0.42 } = {}) {
  const g = new THREE.Group();
  const tx = canvasTex(512, 64, (c, w, h) => { c.fillStyle = color; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,240,200,0.5)'; for (let i = 0; i < 6; i++) c.fillRect(0, h * 0.7 + i * 2, w, 1); c.fillStyle = 'rgba(255,255,255,0.75)'; for (let x = 20; x < w; x += 512 / ribs) { c.beginPath(); c.arc(x, h * 0.4, 6, 0, 7); c.fill(); } });
  const canopyMat = new THREE.MeshStandardMaterial({ map: tx, roughness: 0.55, side: THREE.DoubleSide, transparent: true, opacity: 0.97 });
  const canopy = new THREE.Mesh(new THREE.ConeGeometry(r, r * 0.38, ribs, 1, true), canopyMat); canopy.castShadow = true;
  const pivot = new THREE.Group(); pivot.position.y = len; g.add(pivot); pivot.add(canopy); canopy.position.y = -r * 0.19 + 0.02;
  const wood = new THREE.MeshStandardMaterial({ color: 0x8a5a2a, roughness: 0.6 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, len + 0.06, 8), wood); shaft.position.y = (len + 0.06) / 2; g.add(shaft);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.12, 10), new THREE.MeshStandardMaterial({ color: 0x3a2a1a, roughness: 0.5 })); grip.position.y = 0.06; g.add(grip);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), wood); knob.position.y = len + 0.08; g.add(knob);
  g.userData.open = (k) => { canopy.scale.set(0.12 + 0.88 * k, 1.8 - 0.8 * k, 0.12 + 0.88 * k); };
  g.userData.open(1);
  return g;
}
/** tea set: pot + cups. Each cup is its own group so it can be handed around */
export function teacup(color = '#f4efe6') {
  const g = new THREE.Group(); const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.25, clearcoat: 0.6 });
  const prof = [[0.0, 0], [0.022, 0], [0.03, 0.006], [0.034, 0.035], [0.036, 0.042], [0.033, 0.042], [0.03, 0.01], [0.0, 0.008]].map(([x, y]) => new THREE.Vector2(x, y));
  const cup = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), m); cup.castShadow = true; g.add(cup);
  const tea = new THREE.Mesh(new THREE.CircleGeometry(0.03, 20), new THREE.MeshPhysicalMaterial({ color: 0x9a5a1a, roughness: 0.1, clearcoat: 1 })); tea.rotation.x = -Math.PI / 2; tea.position.y = 0.034; g.add(tea);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.0345, 0.002, 6, 28), new THREE.MeshStandardMaterial({ color: 0x3a6ab8, roughness: 0.4 })); band.rotation.x = Math.PI / 2; band.position.y = 0.03; g.add(band);
  g.userData.tea = tea; return g;
}
export function teapot(color = '#4f8f6a') {
  const g = new THREE.Group(); const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.3, clearcoat: 0.7 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.075, 28, 18), m); body.scale.y = 0.78; body.position.y = 0.06; body.castShadow = true; g.add(body);
  const lid = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 8, 0, TAU, 0, Math.PI / 2), m); lid.position.y = 0.112; g.add(lid);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.01, 10, 8), m); knob.position.y = 0.15; g.add(knob);
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.014, 0.08, 10), m); spout.position.set(0.085, 0.08, 0); spout.rotation.z = -0.9; g.add(spout);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.008, 8, 20, Math.PI * 1.2), m); handle.position.set(-0.075, 0.07, 0); handle.rotation.z = Math.PI * 0.4; g.add(handle);
  g.userData.spout = v3(0.12, 0.115, 0); return g;
}
/** a folded towel (draped on a head it squashes into a little hood) */
export function towel(color = '#7fc6d8') {
  const geo = new THREE.BoxGeometry(0.26, 0.016, 0.2, 12, 1, 10); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, p.getY(i) - (x * x * 2.4 + z * z * 1.6)); }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, fabric(color, { stitch: '#ffffff', pattern: 'wave', repeatU: 2 })); m.castShadow = true; return m;
}
/** a tarp sheet with a little sag, origin at its centre */
export function tarp(w = 1.5, d = 1.1, color = '#3f7fc4') {
  const geo = new THREE.PlaneGeometry(w, d, 16, 12); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / w, y = p.getY(i) / d; p.setZ(i, -(1 - 4 * x * x) * (1 - 4 * y * y) * 0.05); }
  geo.computeVertexNormals(); geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color, roughness: 0.35, clearcoat: 0.6, side: THREE.DoubleSide })); m.castShadow = true; return m;
}
/** a chocolate coin in gold foil. unwrap(k): 0 wrapped .. 1 foil peeled away */
export function chocolateCoin(r = 0.03) {
  const g = new THREE.Group();
  const foil = new THREE.Mesh(coinGeometry(r), goldMat()); foil.rotation.x = Math.PI / 2; g.add(foil);
  const choc = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.93, r * 0.93, r * 0.18, 28), new THREE.MeshPhysicalMaterial({ color: 0x4a2412, roughness: 0.35, clearcoat: 0.4 })); g.add(choc);
  const bite = new THREE.Mesh(new THREE.SphereGeometry(r * 0.4, 12, 8), new THREE.MeshBasicMaterial({ color: 0xfff6e0 })); bite.visible = false; g.add(bite);
  g.userData.unwrap = k => { foil.visible = k < 0.98; foil.scale.set(1 - 0.3 * k, 1 - 0.3 * k, 1 + k * 2); foil.position.x = k * r * 1.4; foil.rotation.z = k * 1.2; };
  g.userData.unwrap(0); return g;
}
/** a bun that came out of the steamer burnt */
export function burntBun(r = 0.045) {
  const b = makeBun(r, { dot: false }); b.material = b.material.clone(); b.material.color.set('#3a2a20'); b.material.sheen = 0.1; b.material.roughness = 0.9; return b;
}
/** walking cane */
export function cane() {
  const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0x6a4424, roughness: 0.5 });
  const s = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.5, 8), m); s.position.y = -0.22; g.add(s);
  const top = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.011, 8, 16, Math.PI), m); top.position.set(0.035, 0.03, 0); g.add(top);
  return g;
}

/** a column of smoke whose density follows amount(t) (0..1); dark by default */
export function smoke(engine, at, amount, { n = 16, rise = 0.9, life = 2.2, size = 0.22, color = '#3b3430' } = {}) {
  const tex = canvasTex(128, 128, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); }), R = rng(77), list = [];
  for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, transparent: true, depthWrite: true, alphaTest: 0.25, opacity: 0 })); engine.add(s); list.push({ s, ph: (i / n) * life, sw: R() * 6 }); }
  engine.on(t => {
    for (const p of list) {
      const age = ((t + p.ph) % life) / life, born = t - age * life, a = clamp(amount(born)) * clamp(amount(t) * 3);
      p.s.position.set(at[0] + Math.sin(age * 3 + p.sw) * 0.08 * age, at[1] + age * rise, at[2] + Math.cos(age * 2.5 + p.sw) * 0.08 * age);
      p.s.scale.setScalar(size * (0.35 + age * 1.8)); p.s.material.opacity = Math.min(1, 1.5 * a * Math.sin(Math.PI * Math.min(1, age * 1.3)) * (1 - age * 0.4)); p.s.material.rotation = p.sw + age * 1.5;
      p.s.visible = p.s.material.opacity > 0.01;
    }
  });
}
