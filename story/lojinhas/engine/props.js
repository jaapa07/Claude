// props.js — objects the characters touch: squishy toys (real vertex deformation), coins (deterministic physics),
// the coin pouch, steamer baskets and buns, lanterns, signs, crates. Plus Prop scheduling: a prop can follow a
// character's anchor (hand, hip), sit in the world, or fly along an arc, switching at given times.
import * as THREE from 'three';
import { clamp, lerp, smooth, rng, canvasTex, radialTex, signTex, ease, v3, TAU } from './util.js';
import { starShape } from './character.js';
import { fabric } from './species.js';

/* =============== Prop scheduling =============== */
/**
 * schedule(obj, [
 *   { t: 0, at: [x,y,z], rot: [rx,ry,rz] },                 // rest in the world
 *   { t: 3, follow: anchorObject3D, offset:[x,y,z], rot:[..] } // ride on a hand/hip anchor
 *   { t: 5, fly: { to:[x,y,z], h: 0.4, dur: 0.6, spin:[..], e:'none' } } // arc from wherever it was
 * ], engine)
 */
export function schedule(obj, steps, engine, { from = -Infinity } = {}) {
  const m = new THREE.Matrix4(), tmp = new THREE.Object3D();
  const worldOf = (st, t) => {
    if (st.at) { tmp.position.set(...st.at); tmp.rotation.set(...(st.rot || [0, 0, 0])); tmp.scale.setScalar(st.scale ?? 1); tmp.updateMatrix(); return tmp.matrix.clone(); }
    if (st.follow) {
      st.follow.updateWorldMatrix(true, false);
      tmp.position.set(...(st.offset || [0, 0, 0])); tmp.rotation.set(...(st.rot || [0, 0, 0])); tmp.scale.setScalar(st.scale ?? 1); tmp.updateMatrix();
      const w = st.follow.matrixWorld.clone().multiply(tmp.matrix);
      if (st.upright) { const p = v3(), q = new THREE.Quaternion(), s = v3(); w.decompose(p, q, s); const e = new THREE.Euler().setFromQuaternion(q, 'YXZ'); q.setFromEuler(new THREE.Euler(0, e.y, 0)); w.compose(p, q, s); }
      return w;
    }
    return null;
  };
  engine.on(t => {
    if (t < from) return;
    let i = 0; while (i + 1 < steps.length && t >= steps[i + 1].t) i++;
    const st = steps[i];
    if (st.fly) {
      const prev = steps[i - 1]; const from = worldOf(prev, st.t) || new THREE.Matrix4();
      const p0 = v3(), q0 = new THREE.Quaternion(), s0 = v3(); from.decompose(p0, q0, s0);
      const F = st.fly, k = clamp((t - st.t) / F.dur), ke = ease(F.e || 'none')(k);
      const to = F.toFn ? F.toFn() : v3(...F.to);
      const p = p0.clone().lerp(to, ke); p.y += 4 * (F.h ?? 0.3) * ke * (1 - ke);
      const spin = F.spin || [0, 0, 0]; const q = q0.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(spin[0] * k, spin[1] * k, spin[2] * k)));
      if (F.rot && k >= 1) q.setFromEuler(new THREE.Euler(...F.rot));
      obj.matrixAutoUpdate = false; obj.matrix.compose(p, q, s0); obj.matrixWorldNeedsUpdate = true;
    } else {
      const w = worldOf(st, t); obj.matrixAutoUpdate = false; obj.matrix.copy(w); obj.matrixWorldNeedsUpdate = true;
    }
    obj.visible = st.hide ? false : true;
  });
  return obj;
}

/* =============== Squishy toys =============== */
const PASTEL = { pink: '#ffb3c7', mint: '#a8e6cf', lemon: '#ffe680', lav: '#cdb8ff', peach: '#ffcc99', sky: '#a7d8ff', cream: '#fff1dc' };
/** plush material with squeeze deformation: compress along axis A, bulge around, paw dents at the contact points */
function plushMat(color, R, opts = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.82, sheen: 1, sheenRoughness: 0.45, sheenColor: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.6), ...opts });
  m.userData.sq = { value: 0 }; m.userData.axis = { value: v3(1, 0, 0) }; m.userData.R = { value: R }; m.userData.wob = { value: 0 };
  m.onBeforeCompile = sh => {
    sh.uniforms.uSq = m.userData.sq; sh.uniforms.uA = m.userData.axis; sh.uniforms.uR = m.userData.R; sh.uniforms.uWob = m.userData.wob;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      uniform float uSq, uR, uWob; uniform vec3 uA;
      vec3 squish(vec3 p){ float a = dot(p, uA); vec3 perp = p - a * uA; float f = 1.0 - clamp(a*a/(uR*uR), 0.0, 1.0);
        p = perp * (1.0 + 0.32 * uSq * (0.4 + f) + uWob * 0.08 * f) + uA * a * (1.0 - 0.42 * uSq - uWob * 0.1);
        for (int k = 0; k < 2; k++) { float sg = k == 0 ? 1.0 : -1.0; vec3 c = sg * uA * uR; float d = length(p - c * (1.0 - 0.42*uSq));
          p -= sg * uA * 0.22 * uR * uSq * exp(-d * d / (0.16 * uR * uR)); }
        return p; }`)
      .replace('#include <beginnormal_vertex>', `vec3 objectNormal = vec3(normal);
        { vec3 q = position; vec3 t1 = normalize(cross(normal, abs(normal.y) < 0.9 ? vec3(0,1,0) : vec3(1,0,0))); vec3 t2 = cross(normal, t1); float e = 0.002;
          vec3 a = squish(q + t1 * e) - squish(q), b = squish(q + t2 * e) - squish(q); vec3 nn = normalize(cross(a, b)); objectNormal = dot(nn, normal) < 0.0 ? -nn : nn; }`)
      .replace('#include <begin_vertex>', `vec3 transformed = squish(position);`);
  };
  m.customProgramCacheKey = () => 'plush';
  return m;
}
/** the same squish in JS, to keep face features glued to the deforming surface */
function squishJS(p, sq, A, R, wob = 0) {
  const a = p.dot(A), perp = p.clone().addScaledVector(A, -a), f = 1 - clamp(a * a / (R * R));
  const out = perp.multiplyScalar(1 + 0.32 * sq * (0.4 + f) + wob * 0.08 * f).addScaledVector(A, a * (1 - 0.42 * sq - wob * 0.1));
  for (const sg of [1, -1]) { const c = A.clone().multiplyScalar(sg * R * (1 - 0.42 * sq)); const d = out.distanceTo(c); out.addScaledVector(A, -sg * 0.22 * R * sq * Math.exp(-d * d / (0.16 * R * R))); }
  return out;
}

/**
 * makeToy(kind, { color, R }) → { group, setSqueeze(sq, axis, wob) }
 * kinds: mochi (round plush with face), star, duck, bun, bear (big), dango
 */
export function makeToy(kind = 'mochi', { color = PASTEL.pink, R = 0.075, face = true } = {}) {
  const g = new THREE.Group(); g.name = 'toy-' + kind;
  const inner = new THREE.Group(); g.add(inner);
  const mats = []; const features = [];
  const body = (geo, col, r = R, pos = [0, 0, 0]) => { const m = plushMat(col, r); mats.push(m); const me = new THREE.Mesh(geo, m); me.position.set(...pos); me.castShadow = true; me.receiveShadow = true; inner.add(me); return me; };
  const dark = new THREE.MeshPhysicalMaterial({ color: 0x24160f, roughness: 0.2, clearcoat: 1 });
  const feat = (mesh, p) => { inner.add(mesh); features.push({ mesh, p: v3(...p) }); return mesh; };
  const addFace = (r, y = 0, scale = 1) => {
    for (const s of [1, -1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.11 * r * scale, 12, 8), dark); e.scale.z = 0.5; feat(e, [0.33 * r * s, y + 0.08 * r, 0.93 * r]); }
    const bl = new THREE.MeshBasicMaterial({ map: radialTex('rgba(255,110,140,0.9)', 'rgba(255,110,140,0)'), transparent: true, depthWrite: false });
    for (const s of [1, -1]) { const b = new THREE.Mesh(new THREE.CircleGeometry(0.16 * r * scale, 16), bl); feat(b, [0.55 * r * s, y - 0.12 * r, 0.82 * r]).rotation.y = 0.55 * s; }
    const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.07 * r * scale, 0.018 * r * scale, 6, 16, Math.PI), dark); mouth.rotation.z = Math.PI; feat(mouth, [0, y - 0.08 * r, 0.985 * r]);
  };
  let pickH = R;
  if (kind === 'mochi') {
    const geo = new THREE.SphereGeometry(R, 40, 28); geo.scale(1.12, 0.88, 1.0); geo.translate(0, R * 0.88, 0);
    body(geo, color); inner.position.y = 0; addFace(R, R * 0.88); pickH = R * 0.88;
  } else if (kind === 'star') {
    const geo = new THREE.ExtrudeGeometry(starShape(R * 1.25, R * 0.62, 5), { depth: R * 0.5, bevelEnabled: true, bevelThickness: R * 0.28, bevelSize: R * 0.22, bevelSegments: 6, curveSegments: 8 });
    geo.translate(0, 0, -R * 0.25); geo.translate(0, R * 1.05, 0); body(geo, color); addFace(R * 0.85, R * 1.05, 0.9); features.forEach(f => f.p.z = R * 0.55); pickH = R;
  } else if (kind === 'duck') {
    const b = new THREE.SphereGeometry(R, 32, 24); b.scale(1.0, 0.8, 1.2); b.translate(0, R * 0.8, 0); body(b, color);
    const h = new THREE.SphereGeometry(R * 0.62, 28, 20); h.translate(0, R * 1.75, R * 0.35); body(h, color, R * 0.62);
    const beak = new THREE.Mesh(new THREE.SphereGeometry(R * 0.28, 16, 10), new THREE.MeshPhysicalMaterial({ color: 0xff9a2e, roughness: 0.35, clearcoat: 0.5 })); beak.scale.set(1.2, 0.45, 1); feat(beak, [0, R * 1.66, R * 0.95]);
    for (const s of [1, -1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(R * 0.075, 10, 8), dark); feat(e, [R * 0.27 * s, R * 1.9, R * 0.85]); }
    const tail = new THREE.Mesh(new THREE.ConeGeometry(R * 0.3, R * 0.5, 12), mats[0]); tail.rotation.x = -2.2; feat(tail, [0, R * 1.1, -R * 1.15]);
    pickH = R * 1.1;
  } else if (kind === 'bun') {
    const geo = new THREE.SphereGeometry(R, 40, 24, 0, TAU, 0, Math.PI * 0.62); geo.scale(1.15, 0.85, 1.15);
    const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i); const a = Math.atan2(z, x); const k = Math.max(0, y / R - 0.35); p.setY(i, y + Math.sin(a * 9) * 0.06 * R * k); }
    geo.computeVertexNormals(); geo.translate(0, R * 0.32, 0); body(geo, color); addFace(R * 0.9, R * 0.3, 0.9); features.forEach(f => f.p.z = R * 1.0); pickH = R * 0.5;
  } else if (kind === 'bear') { // the big one
    const geo = new THREE.SphereGeometry(R, 56, 40); geo.scale(1.1, 0.95, 0.95); geo.translate(0, R * 0.95, 0); body(geo, color);
    for (const s of [1, -1]) { const e = new THREE.SphereGeometry(R * 0.3, 24, 16); e.translate(R * 0.62 * s, R * 1.75, 0); body(e, color, R * 0.3); const ein = new THREE.Mesh(new THREE.SphereGeometry(R * 0.16, 16, 12), plushMat('#ffd6e0', R * 0.16)); ein.scale.z = 0.4; feat(ein, [R * 0.62 * s, R * 1.75, R * 0.2]); }
    const muz = new THREE.Mesh(new THREE.SphereGeometry(R * 0.3, 24, 16), plushMat(PASTEL.cream, R * 0.3)); muz.scale.set(1.2, 0.85, 0.6); feat(muz, [0, R * 0.82, R * 0.86]);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(R * 0.08, 12, 8), dark); nose.scale.set(1.3, 0.9, 0.8); feat(nose, [0, R * 0.92, R * 1.04]);
    for (const s of [1, -1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(R * 0.075, 12, 8), dark); e.scale.z = 0.5; feat(e, [R * 0.33 * s, R * 1.12, R * 0.9]); }
    const bl = new THREE.MeshBasicMaterial({ map: radialTex('rgba(255,110,140,0.9)', 'rgba(255,110,140,0)'), transparent: true, depthWrite: false });
    for (const s of [1, -1]) { const b = new THREE.Mesh(new THREE.CircleGeometry(R * 0.16, 16), bl); feat(b, [R * 0.58 * s, R * 0.86, R * 0.78]).rotation.y = 0.55 * s; }
    const bow = new THREE.Group(); const bm = plushMat('#ff6f91', R * 0.2); for (const s of [1, -1]) { const l = new THREE.Mesh(new THREE.SphereGeometry(R * 0.16, 16, 10), bm); l.scale.set(1.3, 0.8, 0.5); l.position.x = R * 0.17 * s; bow.add(l); } bow.add(new THREE.Mesh(new THREE.SphereGeometry(R * 0.07, 10, 8), bm)); feat(bow, [0, R * 0.25, R * 0.88]);
    pickH = R;
  } else if (kind === 'dango') {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.06, R * 0.06, R * 4.2, 8), new THREE.MeshStandardMaterial({ color: 0xd8b27a, roughness: 0.7 })); stick.position.y = R * 1.9; inner.add(stick);
    ['#ffb3c7', '#fff6ea', '#a8e6cf'].forEach((c, i) => { const s = new THREE.SphereGeometry(R * 0.62, 28, 20); s.translate(0, R * (0.9 + i * 1.15), 0); body(s, c, R * 0.62); });
    pickH = R * 1.6;
  }
  for (const f of features) f.mesh.position.copy(f.p);
  const A = v3(1, 0, 0);
  const toy = {
    group: g, kind, R, pickH, mats,
    /** sq 0..1, axis (local unit vector), wob = jiggle */
    setSqueeze(sq, axis = [1, 0, 0], wob = 0) {
      A.set(...axis).normalize();
      for (const m of mats) { m.userData.sq.value = sq; m.userData.axis.value.copy(A); m.userData.wob.value = wob; }
      const cy = kind === 'mochi' ? R * 0.88 : kind === 'bear' ? R * 0.95 : kind === 'star' ? R * 1.05 : 0;
      for (const f of features) { const p = f.p.clone(); p.y -= cy; const q = squishJS(p, sq, A, R, wob); q.y += cy; f.mesh.position.copy(q); }
    },
  };
  // deformation is around the toy's local centre: shift geometry so the centre sits at the origin for squishing
  if (['mochi', 'bear', 'star'].includes(kind)) {
    const cy = kind === 'mochi' ? R * 0.88 : kind === 'bear' ? R * 0.95 : R * 1.05;
    inner.children.forEach(c => { if (c.geometry && mats.includes(c.material)) { c.geometry.translate(0, -cy, 0); c.position.y += cy; } });
  }
  return toy;
}
export { PASTEL };

/** squeeze animation helper: list of [tStart, dur, amount, axis] → sets squeeze + jiggle after release */
export function squeezeTrack(engine, toy, presses) {
  engine.on(t => {
    let sq = 0, wob = 0, axis = [1, 0, 0];
    for (const [t0, dur, amt, ax] of presses) {
      if (t < t0) continue; const k = (t - t0) / dur;
      if (k <= 1) { sq = Math.max(sq, amt * Math.sin(Math.PI * Math.min(1, k * 1.25)) ** 0.7 * (k < 0.8 ? 1 : 1 - (k - 0.8) / 0.2)); axis = ax || axis; }
      else { const r = t - t0 - dur; if (r < 1.2) { wob += amt * 0.9 * Math.sin(r * 22) * Math.exp(-r * 4.5); axis = ax || axis; } }
    }
    toy.setSqueeze(sq, axis, wob);
  });
}

/* =============== Coins =============== */
let coinGeo = null;
export function coinGeometry(r = 0.022) {
  if (coinGeo) return coinGeo;
  const s = new THREE.Shape(); s.absarc(0, 0, r, 0, TAU, false);
  const h = new THREE.Path(); const q = r * 0.3; h.moveTo(-q, -q); h.lineTo(-q, q); h.lineTo(q, q); h.lineTo(q, -q); h.lineTo(-q, -q); s.holes.push(h);
  coinGeo = new THREE.ExtrudeGeometry(s, { depth: r * 0.12, bevelEnabled: true, bevelThickness: r * 0.06, bevelSize: r * 0.06, bevelSegments: 2, curveSegments: 28 });
  coinGeo.translate(0, 0, -r * 0.06); coinGeo.rotateX(-Math.PI / 2);
  return coinGeo;
}
export const goldMat = () => new THREE.MeshStandardMaterial({ color: 0xffc94a, metalness: 1, roughness: 0.22, envMapIntensity: 1.6, emissive: 0x3a2400 });

/**
 * coinBurst: N coins launched at tLaunch from a moving source (fn t→[x,y,z]); physics in "story time" given by timeMap.
 * gather: optional { t0, dt, to: fn → [x,y,z] } — each coin hops into the pouch one after another.
 */
export function coinBurst(engine, { n = 26, tLaunch, from, timeMap = t => t, seed = 3, spread = 1.0, up = 2.2, gather = null, ground = 0, onBounce = null }) {
  const R = rng(seed), mesh = new THREE.InstancedMesh(coinGeometry(), goldMat(), n); mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false;
  engine.add(mesh);
  const sims = [];
  const P0 = v3(...from);
  for (let i = 0; i < n; i++) {
    const p = P0.clone().add(v3(R.range(-0.03, 0.03), R.range(0, 0.04), R.range(-0.03, 0.03)));
    const v = v3(R.range(-1, 1) * spread, R.range(0.6, 1) * up, R.range(-1, 1) * spread * 0.8 - 0.4);
    const w = v3(R.range(-20, 20), R.range(-10, 10), R.range(-20, 20)); const rot = v3(R() * 6, R() * 6, R() * 6);
    const S = []; const dt = 1 / 240; let restT = null;
    for (let k = 0; k < 240 * 6; k++) {
      S.push([p.x, p.y, p.z, rot.x, rot.y, rot.z]);
      v.y -= 9.8 * dt; p.addScaledVector(v, dt); rot.addScaledVector(w, dt);
      if (p.y < ground + 0.003) {
        p.y = ground + 0.003; if (v.y < -0.4 && onBounce) onBounce(k * dt, i, p.clone(), -v.y);
        v.y = -v.y * 0.42; v.x *= 0.7; v.z *= 0.7; w.multiplyScalar(0.6);
        if (Math.abs(v.y) < 0.25) { v.y = 0; v.x *= 0.9; v.z *= 0.9; w.x *= 0.5; w.z *= 0.5; rot.x = lerp(rot.x, Math.round(rot.x / Math.PI) * Math.PI, 0.2); rot.z = lerp(rot.z, Math.round(rot.z / Math.PI) * Math.PI, 0.2); }
      }
    }
    sims.push({ S, dt });
  }
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = v3(1, 1, 1), pos = v3();
  engine.on(t => {
    const st = timeMap(t) - timeMap(tLaunch);
    for (let i = 0; i < n; i++) {
      if (t < tLaunch) { M.makeScale(0, 0, 0); mesh.setMatrixAt(i, M); continue; }
      const { S, dt } = sims[i]; const f = clamp(st / dt, 0, S.length - 1), a = Math.floor(f), b = Math.min(S.length - 1, a + 1), u = f - a;
      const s = S[a].map((x, j) => lerp(x, S[b][j], u));
      pos.set(s[0], s[1], s[2]); e.set(s[3], s[4], s[5]); q.setFromEuler(e); sc.setScalar(1);
      if (gather) {
        const tg = gather.t0 + i * gather.dt, k = clamp((t - tg) / 0.38);
        if (k > 0) { const to = v3(...gather.to(t)); const kk = ease('power1.inOut')(k); pos.lerp(to, kk); pos.y += 0.25 * 4 * kk * (1 - kk); sc.setScalar(1 - 0.7 * smooth(0.75, 1, k)); if (k >= 1) sc.setScalar(0); }
      }
      M.compose(pos, q, sc); mesh.setMatrixAt(i, M);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });
  return { mesh, sims };
}

/** a static little pile/stack of coins (for the counter at the end) */
export function coinStack(n = 6, seed = 5) {
  const g = new THREE.Group(), R = rng(seed), m = goldMat();
  for (let i = 0; i < n; i++) { const c = new THREE.Mesh(coinGeometry(), m); c.position.set(R.range(-0.004, 0.004), i * 0.0055, R.range(-0.004, 0.004)); c.rotation.y = R() * 6; c.castShadow = true; g.add(c); }
  return g;
}

/* =============== Coin pouch =============== */
export function makePouch({ color = '#c8342c' } = {}) {
  const g = new THREE.Group();
  const geo = new THREE.SphereGeometry(0.075, 36, 24); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = clamp((y / 0.075 + 1) / 2); const w = 1 - 0.65 * Math.pow(k, 2.2) + 0.05 * Math.sin(Math.atan2(z, x) * 8) * k; p.setXYZ(i, x * w, y * 0.95, z * w * 0.85); }
  geo.computeVertexNormals();
  const em = canvasTex(256, 256, (c, w, h) => { c.fillStyle = color; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 3) { c.fillStyle = 'rgba(0,0,0,0.06)'; c.fillRect(0, y, w, 1); } c.fillStyle = '#ffd34d'; c.font = 'bold 70px "ZCOOL KuaiLe"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('福', w * 0.25, h * 0.6); c.fillText('福', w * 0.75, h * 0.6); });
  const body = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: em, roughness: 0.7, sheen: 1, sheenColor: new THREE.Color('#ffaaaa') })); body.castShadow = true; g.add(body);
  const neck = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.007, 8, 24), new THREE.MeshStandardMaterial({ color: 0xffd34d, roughness: 0.4, metalness: 0.4 })); neck.rotation.x = Math.PI / 2; neck.position.y = 0.045; g.add(neck);
  const ruffle = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.035, 16, 1, true), body.material); ruffle.position.y = 0.068; ruffle.rotation.x = Math.PI; g.add(ruffle);
  // a couple of coins peeking out
  const c1 = new THREE.Mesh(coinGeometry(), goldMat()); c1.position.set(0.006, 0.08, 0); c1.rotation.set(1.2, 0, 0.3); g.add(c1);
  return g;
}

/* =============== Food & stall bits =============== */
export function makeBun(r = 0.045, { dot = true } = {}) {
  const geo = new THREE.SphereGeometry(r, 32, 20, 0, TAU, 0, Math.PI * 0.6); geo.scale(1.1, 0.8, 1.1);
  const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i); const a = Math.atan2(z, x), k = Math.max(0, y / r - 0.45); p.setY(i, y + Math.sin(a * 10) * 0.05 * r * k * 2); }
  geo.computeVertexNormals(); geo.translate(0, -r * 0.25, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: 0xfbf1e0, roughness: 0.6, sheen: 0.6, sheenColor: new THREE.Color('#fff'), clearcoat: 0.1 })); m.castShadow = true; m.receiveShadow = true;
  if (dot) { const d = new THREE.Mesh(new THREE.CircleGeometry(r * 0.15, 12), new THREE.MeshBasicMaterial({ color: 0xd8333a })); d.rotation.x = -Math.PI / 2; d.position.y = r * 0.58; m.add(d); }
  return m;
}
export function bambooTex() {
  return canvasTex(64, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#8a6a2e'); gr.addColorStop(0.35, '#d9b56a'); gr.addColorStop(0.6, '#c49a4c'); gr.addColorStop(1, '#7a5a24'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) { g.fillStyle = `rgba(90,60,20,${Math.random() * 0.06})`; g.fillRect(0, y, w, 1); }
    g.fillStyle = 'rgba(70,45,15,0.75)'; g.fillRect(0, h - 10, w, 6); g.fillStyle = 'rgba(255,230,170,0.4)'; g.fillRect(0, h - 4, w, 3);
  }, { repeat: true });
}
export function greenBambooTex() {
  return canvasTex(64, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#3e6a1c'); gr.addColorStop(0.4, '#8fbf3e'); gr.addColorStop(0.65, '#6f9e2e'); gr.addColorStop(1, '#2f5214'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(40,60,10,0.8)'; g.fillRect(0, h - 12, w, 6); g.fillStyle = 'rgba(230,240,180,0.45)'; g.fillRect(0, h - 6, w, 4);
  }, { repeat: true });
}
let _bt = null, _gbt = null;
/** a bamboo pole between two points */
export function pole(a, b, r = 0.02, green = false) {
  const A = v3(...a), B = v3(...b), L = A.distanceTo(B);
  const t = green ? (_gbt ||= greenBambooTex()) : (_bt ||= bambooTex());
  const tt = t.clone(); tt.needsUpdate = true; tt.repeat.set(1, L / 0.32);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 14, 1), new THREE.MeshStandardMaterial({ map: tt, roughness: 0.55 }));
  m.position.copy(A).lerp(B, 0.5); m.quaternion.setFromUnitVectors(v3(0, 1, 0), B.clone().sub(A).normalize()); m.castShadow = true; m.receiveShadow = true;
  return m;
}
export function steamer(r = 0.13, h = 0.07, { lid = false } = {}) {
  const g = new THREE.Group(); const t = (_bt ||= bambooTex()).clone(); t.needsUpdate = true; t.repeat.set(10, 0.4); t.rotation = 0;
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 40, 1, true), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, side: THREE.DoubleSide })); wall.position.y = h / 2; wall.castShadow = true; wall.receiveShadow = true; g.add(wall);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.008, 6, 40), new THREE.MeshStandardMaterial({ color: 0xa07838, roughness: 0.6 })); rim.rotation.x = Math.PI / 2; rim.position.y = h; g.add(rim);
  const base = new THREE.Mesh(new THREE.CircleGeometry(r, 32), new THREE.MeshStandardMaterial({ color: 0xc9a467, roughness: 0.7 })); base.rotation.x = -Math.PI / 2; base.position.y = 0.01; g.add(base);
  if (lid) { const l = new THREE.Mesh(new THREE.SphereGeometry(r * 1.02, 32, 10, 0, TAU, 0, 0.5), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); l.scale.y = 0.5; l.position.y = h - 0.005; g.add(l); }
  return g;
}
export function lantern({ r = 0.16, color = '#e8332a', glow = 1.6, text = '福' } = {}) {
  const g = new THREE.Group();
  const prof = []; for (let i = 0; i <= 20; i++) { const a = -Math.PI / 2 + Math.PI * i / 20; prof.push(new THREE.Vector2(Math.cos(a) * r * 1.05, Math.sin(a) * r * 0.85)); }
  const tx = canvasTex(512, 256, (c, w, h) => { c.fillStyle = color; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 32) { c.fillStyle = 'rgba(80,0,0,0.35)'; c.fillRect(x, 0, 4, h); } if (text) { c.fillStyle = '#2a0a06'; c.font = '120px "Ma Shan Zheng"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w * 0.25, h * 0.55); c.fillText(text, w * 0.75, h * 0.55); } });
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), new THREE.MeshStandardMaterial({ map: tx, emissive: new THREE.Color(color), emissiveMap: tx, emissiveIntensity: glow, roughness: 0.6, side: THREE.DoubleSide }));
  g.add(body);
  const gold = new THREE.MeshStandardMaterial({ color: 0xd9a53a, metalness: 0.8, roughness: 0.3 });
  for (const s of [1, -1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.45, r * 0.5, 0.03, 24), gold); c.position.y = s * r * 0.86; g.add(c); }
  const tas = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.03, 0.14, 12), new THREE.MeshStandardMaterial({ color: 0xc81e1e, roughness: 0.8 })); tas.position.y = -r * 0.86 - 0.085; g.add(tas);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex('rgba(255,150,80,0.55)', 'rgba(255,120,60,0)'), depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  halo.scale.setScalar(r * 5); g.add(halo);
  g.userData.top = r * 0.86 + 0.015;
  return g;
}
export function signBoard(lines, { w = 0.5, h = 0.25, bg = '#f6edd8', fg = '#2a1a10', border = '#7a4a22', font = 'ZCOOL KuaiLe', vertical = false, depth = 0.02 } = {}) {
  const tx = canvasTex(vertical ? 256 : 512, vertical ? 512 * (h / w) / 2 : 512 * h / w, (g, W, H) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H); const r = rng(lines.join('').length);
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(90,50,20,${r() * 0.06})`; g.fillRect(r() * W, r() * H, r() * 80, 1 + r() * 2); }
    if (border) { g.strokeStyle = border; g.lineWidth = Math.max(6, W * 0.03); g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, W - g.lineWidth, H - g.lineWidth); }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (vertical) { const ch = [...lines[0]], fs = Math.min(W * 0.72, H * 0.86 / ch.length); g.font = `${fs}px "${font}"`; ch.forEach((c, i) => g.fillText(c, W / 2, H / 2 + (i - (ch.length - 1) / 2) * fs * 1.02)); }
    else { const fs = H * 0.78 / lines.length; lines.forEach((l, i) => { g.font = `${fs * (i ? 0.6 : 1)}px "${font}"`; g.fillText(l, W / 2, H * 0.12 + fs * (i + 0.5) * (i ? 0.95 : 1)); }); }
  });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, depth), [0, 1, 2, 3].map(() => new THREE.MeshStandardMaterial({ color: border || bg, roughness: 0.7 })).concat([new THREE.MeshStandardMaterial({ map: tx, roughness: 0.75 }), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.75 })]));
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
export function crate(w = 0.4, h = 0.28, d = 0.32, mat) {
  const g = new THREE.Group(); const m = mat || new THREE.MeshStandardMaterial({ color: 0xa47a48, roughness: 0.8 });
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h / 3 - 0.01, 0.015), m); b.position.set(0, h / 6 + i * h / 3, d / 2); g.add(b); const b2 = b.clone(); b2.position.z = -d / 2; g.add(b2); const s = new THREE.Mesh(new THREE.BoxGeometry(0.015, h / 3 - 0.01, d), m); s.position.set(w / 2, h / 6 + i * h / 3, 0); g.add(s); const s2 = s.clone(); s2.position.x = -w / 2; g.add(s2); }
  const bot = new THREE.Mesh(new THREE.BoxGeometry(w, 0.015, d), m); bot.position.y = 0.01; g.add(bot);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}
