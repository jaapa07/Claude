import * as THREE from 'three';

const TRAIL_N = 30;

/** An 8-point light star (long cross + short diagonals) with a soft centre, drawn once. */
function makeStarTexture(): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  g.translate(64, 64);
  const ray = (len: number, w: number, a: number) => {
    g.save(); g.rotate(a);
    const gr = g.createLinearGradient(0, 0, len, 0);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(0, -w); g.lineTo(len, 0); g.lineTo(0, w); g.closePath(); g.fill();
    g.restore();
  };
  for (let i = 0; i < 4; i++) ray(62, 7, (i * Math.PI) / 2);
  for (let i = 0; i < 4; i++) ray(34, 4, Math.PI / 4 + (i * Math.PI) / 2);
  const core = g.createRadialGradient(0, 0, 0, 0, 0, 26);
  core.addColorStop(0, 'rgba(255,255,255,1)'); core.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = core; g.beginPath(); g.arc(0, 0, 26, 0, Math.PI * 2); g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
import { Assets } from '../core/assets';

// Visual effects: GPU-friendly particle pool (dust, grass bits, sparks, confetti), ball trail ribbon,
// blob shadow, clay ball-marks, perfect-hit flash ring, camera flashes in the crowd.

interface Particle { p: THREE.Vector3; v: THREE.Vector3; life: number; max: number; size: number; color: THREE.Color; grav: number; drag: number; spin: number; rot: number }

/** Camera-facing ribbon that follows a moving point (racket swing arcs). */
class Ribbon {
  mesh: THREE.Mesh;
  private pts: { p: THREE.Vector3; t: number }[] = [];
  private geom = new THREE.BufferGeometry();
  constructor(private n: number, color: string, private width: number, private life: number) {
    this.geom.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 2 * 3), 3));
    this.geom.setAttribute('alpha', new THREE.BufferAttribute(new Float32Array(n * 2), 1));
    const idx: number[] = [];
    for (let i = 0; i < n - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    this.geom.setIndex(idx);
    this.mesh = new THREE.Mesh(this.geom, new THREE.ShaderMaterial({
      uniforms: { uColor: { value: new THREE.Color(color) } },
      vertexShader: 'attribute float alpha; varying float vA; void main(){ vA = alpha; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 uColor; varying float vA; void main(){ gl_FragColor = vec4(uColor, vA); }',
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    }));
    this.mesh.frustumCulled = false;
  }
  update(t: number, head: THREE.Vector3 | null, base: THREE.Vector3 | null, camera: THREE.Camera) {
    if (head) this.pts.unshift({ p: head.clone(), t });
    this.pts = this.pts.filter((q) => t - q.t < this.life).slice(0, this.n);
    const pos = this.geom.getAttribute('position') as THREE.BufferAttribute;
    const al = this.geom.getAttribute('alpha') as THREE.BufferAttribute;
    const cam = (camera as THREE.PerspectiveCamera).position;
    for (let i = 0; i < this.n; i++) {
      const q = this.pts[Math.min(i, this.pts.length - 1)];
      if (!q) { al.setX(i * 2, 0); al.setX(i * 2 + 1, 0); continue; }
      const nx = this.pts[Math.min(i + 1, this.pts.length - 1)].p;
      const dir = new THREE.Vector3().subVectors(q.p, nx);
      // wide side: toward the hand (racket face) if provided, else camera-facing
      const side = base ? new THREE.Vector3().subVectors(base, q.p).normalize() : new THREE.Vector3().crossVectors(dir, new THREE.Vector3().subVectors(cam, q.p)).normalize();
      const w = this.width * (1 - i / this.n);
      pos.setXYZ(i * 2, q.p.x, q.p.y, q.p.z);
      pos.setXYZ(i * 2 + 1, q.p.x + side.x * w, q.p.y + side.y * w, q.p.z + side.z * w);
      const a = this.pts.length > 2 ? Math.max(0, 1 - (t - q.t) / this.life) * (1 - i / this.n) * 0.55 : 0;
      al.setX(i * 2, a); al.setX(i * 2 + 1, a * 0.2);
    }
    pos.needsUpdate = al.needsUpdate = true;
  }
}

export class FX {
  private bounceRing: THREE.Mesh | null = null;
  private spotRing: THREE.Mesh | null = null;
  /** Receiving hints: where the incoming ball will bounce, and where to stand to hit it. */
  hints(bounce: THREE.Vector3 | null, spot: THREE.Vector3 | null, t: number) {
    if (!this.bounceRing) {
      const mk = (r0: number, r1: number, c: string) => {
        const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 40), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
        m.rotation.x = -Math.PI / 2; m.renderOrder = 3; this.group.add(m); return m;
      };
      this.bounceRing = mk(0.16, 0.24, '#ffe14a');
      this.spotRing = mk(0.3, 0.38, '#3ff7ff');
    }
    const set = (m: THREE.Mesh, p: THREE.Vector3 | null, pulse: number) => {
      const mat = m.material as THREE.MeshBasicMaterial;
      mat.opacity = THREE.MathUtils.lerp(mat.opacity, p ? 0.75 : 0, 0.25);
      if (p) { m.position.set(p.x, 0.012, p.z); m.scale.setScalar(1 + 0.12 * Math.sin(t * pulse)); }
    };
    set(this.bounceRing, bounce, 10);
    set(this.spotRing!, spot, 6);
  }
  private ribbons = new Map<number, Ribbon>();
  private clock = 0;
  /** Racket swing arc for actor `id` (head and grip positions while swinging, nulls otherwise). */
  swingTrail(id: number, head: THREE.Vector3 | null, grip: THREE.Vector3 | null, camera: THREE.Camera) {
    let r = this.ribbons.get(id);
    if (!r) { r = new Ribbon(22, '#cfe8ff', 0.42, 0.16); this.ribbons.set(id, r); this.group.add(r.mesh); }
    r.update(this.clock, head, grip, camera);
  }

  group = new THREE.Group();
  private parts: Particle[] = [];
  private pointsGeom: THREE.BufferGeometry;
  private points: THREE.Points;
  private MAX = 1500;
  private trailGeom: THREE.BufferGeometry;
  private trail: THREE.Mesh;
  private trailPts: THREE.Vector3[] = [];
  trailColor = new THREE.Color('#ffb347');
  private shadow: THREE.Mesh;
  private marks: THREE.Mesh[] = [];
  private markMat: THREE.MeshBasicMaterial;
  private rings: { m: THREE.Mesh; t: number }[] = [];
  private ringGeom = new THREE.RingGeometry(0.2, 0.32, 40);
  /** Fixed pool: adding/removing lights mid-match makes every shader recompile (a multi-second freeze on phones). */
  private flashes: { l: THREE.PointLight; t: number }[] = [];
  private flashNext = 0;

  private stars: { s: THREE.Sprite; t: number; size: number }[] = [];
  private starTex = makeStarTexture();
  private ballGlow: THREE.Sprite;

  constructor() {
    this.ballGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: Assets.t('textures/fx_dot.png'), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.group.add(this.ballGlow);
    for (let i = 0; i < 2; i++) {
      const l = new THREE.PointLight('#ffffff', 0, 8);
      l.position.set(0, -50, 0);
      this.group.add(l);
      this.flashes.push({ l, t: 1 });
    }
    const tex = Assets.t('textures/fx_dot.png');
    this.pointsGeom = new THREE.BufferGeometry();
    this.pointsGeom.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.MAX * 3), 3));
    this.pointsGeom.setAttribute('pcolor', new THREE.BufferAttribute(new Float32Array(this.MAX * 4), 4));
    this.pointsGeom.setAttribute('size', new THREE.BufferAttribute(new Float32Array(this.MAX), 1));
    const mat = new THREE.ShaderMaterial({
      uniforms: { uTex: { value: tex }, uScale: { value: window.innerHeight } },
      vertexShader: `attribute float size; attribute vec4 pcolor; varying vec4 vC; uniform float uScale;
        void main(){ vC = pcolor; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = size * uScale / -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform sampler2D uTex; varying vec4 vC; void main(){ vec4 t = texture2D(uTex, gl_PointCoord); gl_FragColor = vec4(vC.rgb, vC.a * t.a); if (gl_FragColor.a < 0.01) discard; }`,
      transparent: true, depthWrite: false,
    });
    this.points = new THREE.Points(this.pointsGeom, mat);
    this.points.frustumCulled = false;
    this.group.add(this.points);

    // trail ribbon (camera-facing strip)
    const N = TRAIL_N;
    this.trailGeom = new THREE.BufferGeometry();
    this.trailGeom.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 2 * 3), 3));
    this.trailGeom.setAttribute('alpha', new THREE.BufferAttribute(new Float32Array(N * 2), 1));
    const sideA = new Float32Array(N * 2);
    for (let i = 0; i < N; i++) { sideA[i * 2] = 1; sideA[i * 2 + 1] = -1; }
    this.trailGeom.setAttribute('side', new THREE.BufferAttribute(sideA, 1));
    const idx: number[] = [];
    for (let i = 0; i < N - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    this.trailGeom.setIndex(idx);
    this.trail = new THREE.Mesh(this.trailGeom, new THREE.ShaderMaterial({
      uniforms: { uColor: { value: this.trailColor } },
      vertexShader: 'attribute float alpha; attribute float side; varying float vA; varying float vS; void main(){ vA = alpha; vS = side; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      // comet: hot white core along the middle, the shot colour toward soft edges
      fragmentShader: 'uniform vec3 uColor; varying float vA; varying float vS; void main(){ float e = 1.0 - abs(vS); float core = pow(e, 3.0); vec3 c = mix(uColor * 1.5, vec3(1.6), core * vA); gl_FragColor = vec4(c, vA * (0.15 + 0.85 * e * e) * 0.75); }',
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    }));
    this.trail.frustumCulled = false;
    this.group.add(this.trail);

    this.shadow = new THREE.Mesh(new THREE.CircleGeometry(0.06, 20), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.45, depthWrite: false }));
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.renderOrder = 2;
    this.group.add(this.shadow);
    this.markMat = new THREE.MeshBasicMaterial({ color: '#7a3416', transparent: true, opacity: 0.55, depthWrite: false });
    window.addEventListener('resize', () => ((this.points.material as THREE.ShaderMaterial).uniforms.uScale.value = window.innerHeight));
  }

  burst(at: THREE.Vector3, opts: { n: number; color: string | THREE.Color; speed: number; up?: number; size?: number; life?: number; grav?: number; spread?: number; drag?: number; dir?: THREE.Vector3 }) {
    const c = new THREE.Color(opts.color);
    for (let i = 0; i < opts.n; i++) {
      if (this.parts.length >= this.MAX) this.parts.shift();
      const dir = new THREE.Vector3(Math.random() - 0.5, Math.random() * (opts.up ?? 0.5), Math.random() - 0.5).normalize();
      if (opts.dir) dir.lerp(opts.dir, 0.6).normalize();
      const sp = opts.speed * (0.4 + Math.random() * 0.8);
      const life = (opts.life ?? 0.8) * (0.6 + Math.random() * 0.6);
      this.parts.push({ p: at.clone().add(new THREE.Vector3((Math.random() - 0.5) * (opts.spread ?? 0.1), 0, (Math.random() - 0.5) * (opts.spread ?? 0.1))), v: dir.multiplyScalar(sp), life, max: life, size: (opts.size ?? 0.08) * (0.6 + Math.random() * 0.8), color: c.clone().offsetHSL(0, 0, (Math.random() - 0.5) * 0.12), grav: opts.grav ?? 9.8, drag: opts.drag ?? 1.5, spin: 0, rot: 0 });
    }
  }

  dust(at: THREE.Vector3, surface: string, strength = 1) {
    if (surface === 'clay') {
      this.burst(at, { n: Math.round(22 * strength), color: '#c9693d', speed: 1.6 * strength, up: 0.6, size: 0.16, life: 1.1, grav: 1.2, spread: 0.25, drag: 2.5 });
    } else if (surface === 'grass') {
      this.burst(at, { n: Math.round(10 * strength), color: '#6fa63e', speed: 1.4 * strength, up: 1.2, size: 0.05, life: 0.7, grav: 6, spread: 0.15 });
    } else {
      this.burst(at, { n: Math.round(6 * strength), color: '#dfe6ee', speed: 0.8, up: 0.5, size: 0.07, life: 0.4, grav: 1, spread: 0.1 });
    }
  }

  impact(at: THREE.Vector3, perfect: boolean) {
    // star-shaped flash at the strings
    const st = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.starTex, color: perfect ? '#ffd65a' : '#ffffff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, rotation: Math.random() * Math.PI }));
    st.position.copy(at);
    this.group.add(st);
    this.stars.push({ s: st, t: 0, size: perfect ? 1.6 : 0.85 });
    this.burst(at, { n: perfect ? 40 : 12, color: perfect ? '#ffd65a' : '#ffffff', speed: perfect ? 5 : 3, up: 1, size: perfect ? 0.09 : 0.05, life: 0.35, grav: 2, drag: 4 });
    if (perfect) {
      const m = new THREE.Mesh(this.ringGeom, new THREE.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: 1, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
      m.position.copy(at);
      this.group.add(m);
      this.rings.push({ m, t: 0 });
    }
  }

  confetti(center: THREE.Vector3) {
    const cols = ['#f5c542', '#ff4d5a', '#3ff7ff', '#ffffff', '#39e36b', '#ff2bd6'];
    for (const c of cols) this.burst(center.clone().add(new THREE.Vector3(0, 8, 0)), { n: 60, color: c, speed: 6, up: 1.5, size: 0.12, life: 4, grav: 1.2, spread: 12, drag: 1.2 });
  }

  ballMark(at: THREE.Vector3) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.05, 16), this.markMat);
    m.scale.set(1, 1.7, 1);
    m.rotation.x = -Math.PI / 2;
    m.position.set(at.x, 0.004, at.z);
    m.renderOrder = 1;
    this.group.add(m);
    this.marks.push(m);
    if (this.marks.length > 24) this.group.remove(this.marks.shift()!);
  }

  clearMarks() {
    for (const m of this.marks) this.group.remove(m);
    this.marks = [];
  }

  cameraFlash(at: THREE.Vector3) {
    const f = this.flashes[this.flashNext++ % this.flashes.length];
    f.l.position.copy(at);
    f.t = 0;
    this.burst(at, { n: 1, color: '#ffffff', speed: 0, size: 0.8, life: 0.08, grav: 0 });
  }

  /** Update ball-attached effects. */
  ball(pos: THREE.Vector3, active: boolean, camera: THREE.Camera, speedKmh: number) {
    this.shadow.position.set(pos.x, 0.006, pos.z);
    const h = Math.max(0, pos.y);
    this.shadow.scale.setScalar(1 + h * 0.25);
    (this.shadow.material as THREE.MeshBasicMaterial).opacity = active ? Math.max(0.12, 0.5 - h * 0.05) : 0;
    if (active) this.trailPts.unshift(pos.clone()); else this.trailPts.length = 0;
    const N = TRAIL_N;
    if (this.trailPts.length > N) this.trailPts.length = N;
    const posA = this.trailGeom.getAttribute('position') as THREE.BufferAttribute;
    const alA = this.trailGeom.getAttribute('alpha') as THREE.BufferAttribute;
    const camPos = (camera as THREE.PerspectiveCamera).position;
    const intensity = THREE.MathUtils.clamp((speedKmh - 40) / 120, 0, 1);
    for (let i = 0; i < N; i++) {
      const p = this.trailPts[Math.min(i, this.trailPts.length - 1)] ?? pos;
      const next = this.trailPts[Math.min(i + 1, this.trailPts.length - 1)] ?? p;
      const dir = new THREE.Vector3().subVectors(p, next);
      const toCam = new THREE.Vector3().subVectors(camPos, p);
      const side = new THREE.Vector3().crossVectors(dir, toCam).normalize();
      const w = (0.05 + 0.03 * intensity) * Math.pow(1 - i / N, 0.7);
      posA.setXYZ(i * 2, p.x + side.x * w, p.y + side.y * w, p.z + side.z * w);
      posA.setXYZ(i * 2 + 1, p.x - side.x * w, p.y - side.y * w, p.z - side.z * w);
      const a = this.trailPts.length > 2 ? Math.pow(1 - i / N, 1.4) * intensity : 0;
      alA.setX(i * 2, a); alA.setX(i * 2 + 1, a);
    }
    posA.needsUpdate = true;
    alA.needsUpdate = true;
    this.ballGlow.position.copy(pos);
    (this.ballGlow.material as THREE.SpriteMaterial).color.copy(this.trailColor);
    (this.ballGlow.material as THREE.SpriteMaterial).opacity = active ? intensity * 0.7 : 0;
    this.ballGlow.scale.setScalar(0.35 + intensity * 0.35);
  }

  update(dt: number, camera: THREE.Camera) {
    this.clock += dt;
    const pos = this.pointsGeom.getAttribute('position') as THREE.BufferAttribute;
    const col = this.pointsGeom.getAttribute('pcolor') as THREE.BufferAttribute;
    const size = this.pointsGeom.getAttribute('size') as THREE.BufferAttribute;
    let n = 0;
    this.parts = this.parts.filter((p) => (p.life -= dt) > 0);
    for (const p of this.parts) {
      p.v.y -= p.grav * dt;
      p.v.multiplyScalar(Math.max(0, 1 - p.drag * dt));
      p.p.addScaledVector(p.v, dt);
      if (p.p.y < 0.01) { p.p.y = 0.01; p.v.y *= -0.2; p.v.x *= 0.7; p.v.z *= 0.7; }
      pos.setXYZ(n, p.p.x, p.p.y, p.p.z);
      const a = Math.min(1, p.life / p.max * 2);
      col.setXYZW(n, p.color.r, p.color.g, p.color.b, a);
      size.setX(n, p.size);
      n++;
    }
    this.pointsGeom.setDrawRange(0, n);
    pos.needsUpdate = col.needsUpdate = size.needsUpdate = true;
    for (const r of this.rings) {
      r.t += dt;
      r.m.scale.setScalar(1 + r.t * 10);
      r.m.quaternion.copy(camera.quaternion);
      (r.m.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - r.t * 3);
    }
    this.rings = this.rings.filter((r) => (r.t < 0.4 ? true : (this.group.remove(r.m), false)));
    for (const st of this.stars) {
      st.t += dt;
      const k = st.t / 0.22;
      st.s.scale.setScalar(st.size * Math.min(1, st.t / 0.05) * (1 + k * 0.4));
      (st.s.material as THREE.SpriteMaterial).opacity = Math.max(0, 1 - k);
    }
    this.stars = this.stars.filter((st) => (st.t < 0.22 ? true : (this.group.remove(st.s), st.s.material.dispose(), false)));
    for (const f of this.flashes) { f.t += dt; f.l.intensity = Math.max(0, 40 * (1 - f.t * 10)); }
  }
}
