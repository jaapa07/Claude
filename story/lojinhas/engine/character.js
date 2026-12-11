// character.js — the articulated, furry, expressive character rig shared by every species.
//
// Rig (character faces +z, feet on y=0):
//   root ─ motion (bob, squash/stretch, lean) ─┬─ legL / legR ─ foot
//                                              └─ hips (twist) ─┬─ body, clothes, anchors
//                                                                ├─ shoulderL/R ─ upper ─ elbow ─ fore ─ paw (hold anchor)
//                                                                ├─ tail chain
//                                                                └─ neck ─ head ─ headMesh, ears, face (eyes, lids, mouth, brows, blush, whiskers)
// A Pose is a flat object of numbers (see POSE_DEFAULTS); Character.update(t) asks its performance for the pose at t
// (and a moment before, for velocity-driven secondary motion: ear drag, tail drag, fur inertia).
import * as THREE from 'three';
import { furMesh } from './fur.js';
import { clamp, lerp, radialTex, v3 } from './util.js';

export const POSE_DEFAULTS = {
  x: 0, y: 0, z: 0, yaw: 0,
  bob: 0, squash: 0, leanX: 0, leanZ: 0, hipTwist: 0, hop: 0,
  headX: 0, headY: 0, headZ: 0,
  aLx: 0.1, aLz: 0.35, aLe: 0.25, aRx: 0.1, aRz: 0.35, aRe: 0.25,   // arm forward-raise, outward-raise, elbow bend
  ikL: 0, ikR: 0,                    // IK weight; targets in pose.ikLt / ikRt (arrays [x,y,z] world)
  lL: 0, lR: 0, fL: 0, fR: 0,        // leg swing (rad, + = forward), foot lift (m)
  earL: 0, earR: 0, earFlop: 0,      // ear rotation back(+)/forward(-), floppiness
  tailWag: 0.15, tailUp: 0.4, tailCurl: 0.3, tailSpeed: 1.2,
  // face
  blink: 0, happy: 0, surprise: 0, sly: 0, sad: 0, angry: 0, sparkle: 0, teary: 0,
  smile: 0.3, mouth: 0, mouthO: 0, frown: 0, talk: 0,
  blush: 0, sweat: 0, lookX: 0, lookY: 0,
};

const DARK = 0x2a1810;

/** the mochi head: a sphere, wider and softer at the cheeks */
export function headShape(R) {
  return (u) => { // u: unit direction → local position
    const cheek = THREE.MathUtils.smoothstep(-u.y, 0.1, 0.75);
    return v3(u.x * R * (1.05 + 0.1 * cheek), u.y * R * (u.y < 0 ? 0.84 : 0.92), u.z * R * (0.94 + 0.03 * cheek));
  };
}
function deformSphere(geo, f) {
  const p = geo.attributes.position, u = v3();
  for (let i = 0; i < p.count; i++) { u.fromBufferAttribute(p, i).normalize(); const q = f(u); p.setXYZ(i, q.x, q.y, q.z); }
  geo.computeVertexNormals(); return geo;
}
/** a gumdrop/ear shape: sphere tapered toward +y */
export function earGeo(w, h, d, taper = 0.8, tip = 1.4) {
  const g = new THREE.SphereGeometry(1, 40, 28), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = (y + 1) / 2, wf = 1 - taper * Math.pow(k, tip);
    p.setXYZ(i, x * w * wf, k * h, z * d * wf);
  }
  g.computeVertexNormals(); return g;
}
/** egg body via lathe; profile = [[r,y]...] */
export function latheFrom(profile, { segs = 72, phiStart = 0, phiLength = Math.PI * 2, scale = 1, samples = 48 } = {}) {
  const curve = new THREE.SplineCurve(profile.map(([r, y]) => new THREE.Vector2(r * scale, y)));
  const pts = curve.getPoints(samples).map(p => new THREE.Vector2(Math.max(0.0001, p.x), p.y));
  const g = new THREE.LatheGeometry(pts, segs, phiStart, phiLength); g.computeVertexNormals(); return g;
}
export const BODY_PROFILE = [[0, -0.1], [0.13, -0.088], [0.2, -0.055], [0.238, 0.0], [0.25, 0.08], [0.235, 0.16], [0.2, 0.25], [0.15, 0.33], [0.08, 0.39], [0, 0.42]];
/** body radius at height y (hips-local) */
export function bodyRadiusAt(y) {
  const P = BODY_PROFILE; for (let i = 1; i < P.length; i++) if (y <= P[i][1]) { const a = P[i - 1], b = P[i]; return lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1])); }
  return 0;
}

const tubeArc = (pts, r = 0.006, color = DARK) => {
  const c = new THREE.CatmullRomCurve3(pts.map(p => v3(...p)));
  const m = new THREE.Mesh(new THREE.TubeGeometry(c, 24, r, 8, false), new THREE.MeshStandardMaterial({ color, roughness: 0.5 }));
  // round caps
  for (const e of [pts[0], pts[pts.length - 1]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), m.material); s.position.set(...e); m.add(s); }
  return m;
};
const quadArc = (a, c, b, n = 9) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1), u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1], u * u * (a[2] || 0) + 2 * u * t * (c[2] || 0) + t * t * (b[2] || 0)]; });

export class Character {
  /**
   * spec: { name, colors:{head,body,arm,leg,paw,tail} GLSL bodies, furLen, R (head radius), eyeScale, lidColor,
   *         noseColor, mouthColor, whiskers, muzzle, build(char) — species/outfit additions }
   */
  constructor(spec) {
    this.spec = spec; this.name = spec.name;
    this.shared = { uGrav: { value: v3(0, -0.6, -0.15) }, uTime: { value: 0 } };
    this.pose = { ...POSE_DEFAULTS };
    this.perf = null;               // set by clips.Performance
    this.anchors = {};
    this.build();
  }
  fur(geo, colorFn, opts = {}) { return furMesh(geo, { colorFn, len: this.spec.furLen ?? 0.018, dens: 190, shared: this.shared, ...opts }); }

  build() {
    const S = this.spec, C = S.colors;
    const root = this.root = new THREE.Group(); root.name = S.name;
    const motion = this.motion = new THREE.Group(); root.add(motion);
    const hips = this.hips = new THREE.Group(); hips.position.y = 0.16; motion.add(hips);
    // body
    this.bodyMesh = this.fur(latheFrom(BODY_PROFILE), C.body, { len: (S.furLen ?? 0.018) * 1.25 }); hips.add(this.bodyMesh);
    // legs
    this.legs = [1, -1].map(s => {
      const g = new THREE.Group(); g.position.set(0.1 * s, 0.135, 0.02); motion.add(g);
      const leg = this.fur(new THREE.CapsuleGeometry(0.055, 0.05, 6, 16), C.leg, { shellScale: 0.5 }); leg.position.y = -0.05; g.add(leg);
      const foot = this.fur(deformSphere(new THREE.SphereGeometry(1, 28, 18), u => v3(u.x * 0.062, u.y * 0.042, u.z * 0.085)), C.paw || C.leg, { shellScale: 0.5 });
      foot.position.set(0, -0.098, 0.022); g.add(foot);
      return g;
    });
    // arms
    this.arms = [1, -1].map(s => {
      const sh = new THREE.Group(); sh.position.set(0.195 * s, 0.25, 0.03); hips.add(sh);
      const up = this.fur(new THREE.CapsuleGeometry(0.05, 0.06, 6, 16), C.arm, { shellScale: 0.5 }); up.position.y = -0.05; sh.add(up);
      const el = new THREE.Group(); el.position.y = -0.1; sh.add(el);
      const fo = this.fur(new THREE.CapsuleGeometry(0.047, 0.045, 6, 16), C.arm, { shellScale: 0.5 }); fo.position.y = -0.045; el.add(fo);
      const paw = this.fur(new THREE.SphereGeometry(0.058, 28, 20), C.paw || C.arm, { shellScale: 0.5 }); paw.position.y = -0.105; el.add(paw);
      const hold = new THREE.Object3D(); hold.position.set(0, -0.12, 0.05); el.add(hold);
      return { sh, el, paw, hold, s };
    });
    this.anchors.handL = this.arms[0].hold; this.anchors.handR = this.arms[1].hold;
    // tail root
    this.tailRoot = new THREE.Group(); this.tailRoot.position.set(0, 0.03, -0.215); hips.add(this.tailRoot); this.tail = [];
    // neck/head
    this.neck = new THREE.Group(); this.neck.position.set(0, 0.34, 0.0); hips.add(this.neck);
    this.head = new THREE.Group(); this.neck.add(this.head);
    const R = S.R ?? 0.3; this.R = R; this.headF = headShape(R);
    this.headCenter = new THREE.Group(); this.headCenter.position.y = 0.26; this.head.add(this.headCenter);
    this.headMesh = this.fur(deformSphere(new THREE.SphereGeometry(1, 96, 72), this.headF), C.head); this.headCenter.add(this.headMesh);
    this.anchors.headTop = new THREE.Object3D(); this.anchors.headTop.position.set(0, R * 0.92 + 0.02, 0); this.headCenter.add(this.anchors.headTop);
    this.anchors.hipL = new THREE.Object3D(); this.anchors.hipL.position.set(0.21, 0.02, 0.06); hips.add(this.anchors.hipL);
    this.anchors.chest = new THREE.Object3D(); this.anchors.chest.position.set(0, 0.18, 0.24); hips.add(this.anchors.chest);
    this.ears = [];
    this.buildFace();
    if (S.build) S.build(this);
  }

  /** point + normal on the head surface along direction d (head-centre local) */
  onHead(d, lift = 0) {
    const u = v3(...d).normalize(), p = this.headF(u), e = 0.01;
    const t1 = v3(0, 1, 0).cross(u); if (t1.lengthSq() < 1e-4) t1.set(1, 0, 0); t1.normalize(); const t2 = u.clone().cross(t1).normalize();
    const pa = this.headF(u.clone().addScaledVector(t1, e).normalize()), pb = this.headF(u.clone().addScaledVector(t2, e).normalize());
    const n = pa.sub(p).cross(pb.sub(p)).normalize(); if (n.dot(u) < 0) n.negate();
    const g = new THREE.Group(); g.position.copy(p).addScaledVector(n, lift);
    g.quaternion.setFromUnitVectors(v3(0, 0, 1), n);
    return g;
  }
  /** add a group to head-centre space, placed on the surface */
  attachHead(d, lift, obj) { const g = this.onHead(d, lift); g.add(obj); this.headCenter.add(g); return g; }

  buildFace() {
    const S = this.spec, es = S.eyeScale ?? 1;
    const eyeMat = new THREE.MeshPhysicalMaterial({ color: 0x140d0a, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 });
    const hiMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const lineMat = new THREE.MeshStandardMaterial({ color: DARK, roughness: 0.5 });
    this.eyes = [1, -1].map(s => {
      const g = this.onHead([0.37 * s, (S.eyeY ?? -0.02), 1], 0.004); this.headCenter.add(g);
      g.rotation.z += 0.0;
      const ball = new THREE.Group(); g.add(ball);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), eyeMat); eye.scale.set(0.05 * es, 0.064 * es, 0.026); ball.add(eye);
      // iris warmth: a slightly brown lower disc
      const iris = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: 0x4a2a1c, transparent: true, opacity: 0.55, map: radialTex('rgba(255,255,255,0)', 'rgba(255,255,255,1)') }));
      iris.scale.set(0.034 * es, 0.03 * es, 1); iris.position.set(0, -0.022 * es, 0.0262); ball.add(iris);
      const h1 = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), hiMat); h1.scale.set(0.0175 * es, 0.0195 * es, 0.004); h1.position.set(-0.016 * es * s, 0.022 * es, 0.026); ball.add(h1);
      const h2 = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), hiMat); h2.scale.set(0.008 * es, 0.008 * es, 0.003); h2.position.set(0.017 * es * s, -0.02 * es, 0.026); ball.add(h2);
      // wet shine for teary eyes
      const wet = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.45), new THREE.MeshPhysicalMaterial({ color: 0xd8f0ff, transparent: true, opacity: 0.35, roughness: 0.02, clearcoat: 1, depthWrite: false }));
      wet.scale.set(0.054 * es, 0.068 * es, 0.03); ball.add(wet);
      // star sparkle highlight
      const star = new THREE.Mesh(new THREE.ShapeGeometry(starShape(0.022 * es, 0.007 * es, 4)), hiMat); star.position.set(0.012 * s * es, 0.012 * es, 0.0275); ball.add(star);
      // closed-eye lines: happy ^ and blink -
      const happy = tubeArc(quadArc([-0.042, -0.012], [0, 0.05], [0.042, -0.012]).map(p => [p[0] * es, p[1] * es, 0.004]), 0.0085); g.add(happy);
      const shut = tubeArc(quadArc([-0.042, 0.0], [0, -0.022], [0.042, 0.0]).map(p => [p[0] * es, p[1] * es, 0.004]), 0.0075); g.add(shut);
      // sly / sad lid: a fur-coloured cap with a dark lash line
      const lid = new THREE.Group(); g.add(lid);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), new THREE.MeshStandardMaterial({ color: S.lidColor ?? 0xf0a050, roughness: 0.85 }));
      cap.scale.set(0.056 * es, 0.07 * es, 0.03); lid.add(cap);
      const lash = tubeArc([[-0.056 * es, 0, 0.012], [0, 0.0, 0.03], [0.056 * es, 0, 0.012]], 0.0065); lid.add(lash);
      // brow
      const brow = tubeArc([[-0.03, 0, 0], [0, 0.008, 0], [0.03, 0, 0]], 0.0075, S.browColor ?? 0x5a2a12); brow.position.set(0, 0.095 * es, 0.01); g.add(brow);
      return { g, ball, eye, h1, h2, wet, star, happy, shut, lid, brow, s, base: g.position.clone() };
    });
    // nose
    const nose = new THREE.Mesh(deformSphere(new THREE.SphereGeometry(1, 20, 14), u => v3(u.x * (u.y > 0 ? 1 : 1 - 0.5 * -u.y), u.y * 0.7, u.z * 0.7)),
      new THREE.MeshPhysicalMaterial({ color: S.noseColor ?? 0xe8828a, roughness: 0.3, clearcoat: 0.6 }));
    nose.scale.setScalar(0.03); this.attachHead([0, -0.17, 1], 0.012, nose); this.nose = nose;
    // muzzle puffs (two soft cheeks around the mouth)
    if (S.muzzle !== false) for (const s of [1, -1]) {
      const m = this.fur(new THREE.SphereGeometry(0.06, 28, 18), S.colors.muzzle || 'return vec3(0.98,0.96,0.93);', { shellScale: 0.5, len: 0.01 });
      m.scale.set(1.1, 0.8, 0.55); this.attachHead([0.075 * s, -0.27, 1], -0.012, m);
    }
    // mouth
    const mouth = this.mouth = this.onHead([0, -0.29, 1], 0.026); this.headCenter.add(mouth);
    const w = tubeArc([...quadArc([-0.036, 0.004], [-0.018, -0.026], [0, 0.002]), ...quadArc([0, 0.002], [0.018, -0.026], [0.036, 0.004]).slice(1)], 0.0055);
    const smile = tubeArc(quadArc([-0.045, 0.012], [0, -0.04], [0.045, 0.012]), 0.006);
    const frown = tubeArc(quadArc([-0.032, -0.016], [0, 0.014], [0.032, -0.016]), 0.006);
    const open = new THREE.Group();
    const cav = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18, 0, Math.PI * 2, 0, Math.PI), new THREE.MeshStandardMaterial({ color: 0x4a1014, roughness: 0.6 }));
    cav.scale.set(0.042, 0.04, 0.012); open.add(cav);
    const tongue = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), new THREE.MeshStandardMaterial({ color: 0xf07a86, roughness: 0.45 }));
    tongue.scale.set(0.026, 0.017, 0.008); tongue.position.set(0, -0.02, 0.006); open.add(tongue);
    open.position.y = -0.03; mouth.add(w, smile, frown, open);
    this.mouthParts = { w, smile, frown, open, cav };
    // blush
    const blushTex = radialTex('rgba(255,120,140,0.95)', 'rgba(255,140,160,0)');
    this.blush = [1, -1].map(s => {
      const m = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ map: blushTex, transparent: true, depthWrite: false, opacity: 0.5 }));
      m.scale.set(0.07, 0.045, 1); this.attachHead([0.62 * s, -0.2, 0.78], 0.024, m); return m;
    });
    // whiskers
    if (S.whiskers) {
      const wm = new THREE.MeshStandardMaterial({ color: S.whiskerColor ?? 0xfff8f0, roughness: 0.6 });
      for (const s of [1, -1]) for (let i = 0; i < 3; i++) {
        const c = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0012, 0.15, 5), wm);
        c.rotation.z = Math.PI / 2 + s * (0.18 - i * 0.16); c.position.x = s * 0.075;
        const g = this.attachHead([0.4 * s, -0.26 + i * 0.03, 0.9], 0.03, c); g.rotation.y += s * 0.25;
      }
    }
    // sweat drop
    const sweat = this.sweat = new THREE.Mesh(deformSphere(new THREE.SphereGeometry(1, 16, 12), u => v3(u.x * (1 - 0.6 * Math.max(0, u.y)), u.y * 1.5, u.z * 0.6 * (1 - 0.6 * Math.max(0, u.y)))),
      new THREE.MeshPhysicalMaterial({ color: 0x8ccfff, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.85 }));
    sweat.scale.setScalar(0.03); this.attachHead([0.85, 0.5, 0.2], 0.035, sweat);
  }

  /** species helpers ------------------------------------------------------------------ */
  addEars(make) { for (const s of [1, -1]) { const e = make(s); this.ears.push(e); } }
  addTail(segs) { // segs: array of {mesh, len}
    let parent = this.tailRoot;
    for (const sg of segs) { const g = new THREE.Group(); parent.add(g); g.add(sg.mesh); sg.mesh.position.y = sg.len / 2; this.tail.push(g); const next = new THREE.Group(); next.position.y = sg.len; g.add(next); parent = next; }
  }

  /** apply the pose at time t (and velocity from t-dt) */
  update(t) {
    if (!this.perf) return;
    const P = this.perf.pose(t), P0 = this.perf.pose(t - 1 / 30);
    this.pose = P; this.shared.uTime.value = t;
    const R = this.root, M = this.motion;
    R.position.set(P.x, P.y, P.z); R.rotation.set(0, P.yaw, 0);
    const vx = (P.x - P0.x) * 30, vz = (P.z - P0.z) * 30, vy = (P.y + P.hop - P0.y - P0.hop) * 30;
    const sq = P.squash; const sy = 1 + sq, sxz = 1 / Math.sqrt(Math.max(0.2, sy));
    M.position.y = P.bob + P.hop; M.scale.set(sxz, sy, sxz); M.rotation.set(P.leanX, 0, P.leanZ);
    this.hips.rotation.y = P.hipTwist;
    // head (+ a little counter motion from bob)
    this.head.rotation.set(P.headX, P.headY, P.headZ, 'YXZ');
    // legs
    this.legs[0].rotation.x = -P.lL; this.legs[1].rotation.x = -P.lR;
    this.legs[0].position.y = 0.135 + P.fL; this.legs[1].position.y = 0.135 + P.fR;
    // arms (FK, then optional IK blend)
    this.root.updateMatrixWorld(true);
    const A = [[P.aLx, P.aLz, P.aLe, P.ikL, P.ikLt], [P.aRx, P.aRz, P.aRe, P.ikR, P.ikRt]];
    this.arms.forEach((a, i) => {
      const [fx, fz, fe, w, tgt] = A[i];
      const qFK = new THREE.Quaternion().setFromEuler(new THREE.Euler(-fx, 0, fz * a.s, 'ZXY'));
      let eFK = fe;
      if (w > 0.001 && tgt) {
        const { q, bend } = this.solveArm(a, v3(...tgt));
        a.sh.quaternion.copy(qFK).slerp(q, clamp(w)); a.el.rotation.x = -lerp(eFK, bend, clamp(w));
      } else { a.sh.quaternion.copy(qFK); a.el.rotation.x = -eFK; }
    });
    // ears: rest + drag from vertical velocity and head turn speed
    const headVel = (P.headY - P0.headY) * 30, drag = clamp(-vy * 0.25 + Math.abs(headVel) * 0.05 + Math.hypot(vx, vz) * 0.08, -0.6, 0.8);
    this.ears.forEach((e, i) => { const own = i === 0 ? P.earL : P.earR; e.pivot.rotation.x = e.rest.x - (own + drag * (e.drag ?? 0.5)) - P.earFlop * (e.flop ?? 0.3); e.pivot.rotation.z = e.rest.z - e.side * P.earFlop * (e.flopSide ?? 0.4); });
    // tail: travelling wave
    const n = this.tail.length, sp = Math.hypot(vx, vz);
    this.tail.forEach((g, i) => {
      const k = i / Math.max(1, n - 1), ph = t * P.tailSpeed * Math.PI * 2 - i * 0.7;
      g.rotation.set(i === 0 ? -1.57 + P.tailUp - clamp(sp * 0.2, 0, 0.5) : P.tailCurl * (0.4 + k) * 0.5, 0, Math.sin(ph) * P.tailWag * (0.4 + k));
    });
    // fur inertia (object space of the meshes ~ character space)
    const back = v3(-vx, 0, -vz).applyAxisAngle(v3(0, 1, 0), -P.yaw).multiplyScalar(0.25);
    this.shared.uGrav.value.set(clamp(back.x, -0.8, 0.8), -0.6 - clamp(vy * 0.2, -0.5, 0.5), -0.12 + clamp(back.z, -0.8, 0.8));
    this.updateFace(P, t);
  }

  solveArm(a, world) {
    const parent = a.sh.parent; const L1 = 0.1, L2 = 0.115;
    const tgt = parent.worldToLocal(world.clone()).sub(a.sh.position);
    let d = tgt.length(); const dir = tgt.clone().normalize(); d = clamp(d, 0.03, L1 + L2 - 0.002);
    const cosE = clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1), bend = Math.PI - Math.acos(cosE);
    const alpha = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
    const q = new THREE.Quaternion().setFromUnitVectors(v3(0, -1, 0), dir).multiply(new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), alpha));
    return { q, bend };
  }

  updateFace(P, t) {
    const closedHappy = clamp(P.happy), blink = clamp(P.blink);
    this.eyes.forEach(e => {
      const surpr = 1 + 0.22 * P.surprise, look = v3(P.lookX * 0.014 * e.s * e.s, P.lookY * 0.012, 0);
      e.ball.position.copy(look);
      const sy = Math.max(0.06, 1 - blink) * (1 - 0.1 * P.sly);
      const vis = closedHappy < 0.5 && blink < 0.85;
      e.ball.visible = vis; e.ball.scale.set(surpr, surpr * sy, 1);
      e.happy.visible = closedHappy >= 0.5; e.shut.visible = closedHappy < 0.5 && blink >= 0.85;
      const hs = 1 + 0.5 * P.sparkle + 0.35 * P.teary; e.h1.scale.set(0.0175 * hs, 0.0195 * hs, 0.004); e.h2.scale.set(0.008 * hs, 0.008 * hs, 0.003);
      e.star.visible = P.sparkle > 0.3; e.star.scale.setScalar(0.6 + 0.6 * P.sparkle); e.star.rotation.z = t * 1.5;
      e.wet.visible = P.teary > 0.05; e.wet.material.opacity = 0.4 * clamp(P.teary);
      // lid: sly (flat lid at half) / sad (tilted outward-down) / angry (tilted inward-down)
      const lidAmt = clamp(Math.max(P.sly * 0.55, P.sad * 0.35, P.angry * 0.4));
      e.lid.visible = vis && lidAmt > 0.02;
      e.lid.position.set(0, (0.064 - lidAmt * 0.08) * (this.spec.eyeScale ?? 1) * surpr, 0.002);
      e.lid.rotation.set(-0.15, 0, (P.sad * 0.35 - P.angry * 0.45) * e.s);
      // brows
      const browAmt = clamp(P.sad + P.angry + P.surprise * 0.8 + P.sly * 0.4);
      e.brow.visible = browAmt > 0.05; e.brow.scale.setScalar(0.6 + 0.4 * browAmt);
      e.brow.rotation.z = (P.sad * 0.45 - P.angry * 0.55 + P.sly * 0.15) * e.s;
      e.brow.position.y = (0.09 + 0.025 * P.surprise - 0.012 * P.angry) * (this.spec.eyeScale ?? 1);
    });
    // mouth: open amount from mouth / talk; closed shape from smile / frown
    const talk = P.talk > 0 ? P.talk * (0.35 + 0.65 * Math.abs(Math.sin(t * 17) * Math.sin(t * 7.3 + 1))) : 0;
    const open = clamp(Math.max(P.mouth, talk, P.mouthO));
    const mp = this.mouthParts;
    mp.open.visible = open > 0.06;
    const wO = lerp(1 + 0.35 * P.smile, 0.62, clamp(P.mouthO));
    mp.open.scale.set(wO, Math.max(0.05, open) * (P.smile > 0.5 && P.mouthO < 0.3 ? 0.9 : 1.15), 1);
    mp.open.position.y = -0.012 - 0.022 * open;
    mp.frown.visible = !mp.open.visible && P.frown > 0.5;
    mp.smile.visible = !mp.open.visible && !mp.frown.visible && P.smile > 0.65;
    mp.w.visible = !mp.frown.visible && !mp.smile.visible && (this.spec.wMouth !== false || mp.open.visible);
    if (!mp.w.visible && !mp.frown.visible && !mp.smile.visible && !mp.open.visible) mp.smile.visible = true;
    this.blush.forEach(b => { b.material.opacity = clamp(0.42 + 0.55 * P.blush); b.scale.set(0.07 * (1 + 0.3 * P.blush), 0.045 * (1 + 0.3 * P.blush), 1); });
    this.sweat.visible = P.sweat > 0.05; this.sweat.scale.setScalar(0.03 * clamp(P.sweat * 1.5));
    this.sweat.position.y = -0.02 * ((t * 0.7) % 1) * P.sweat;
  }
}

export function starShape(R, r, n = 5) {
  const s = new THREE.Shape();
  for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2 + Math.PI / 2, rr = i % 2 ? r : R; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? s.lineTo(x, y) : s.moveTo(x, y); }
  return s;
}
