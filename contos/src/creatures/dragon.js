import * as THREE from 'three';
import { rng, TAU, clamp, lerp } from '../timeline/util.js';
import { patchDissolve } from '../shaders/dissolve.js';

// DRAGÃO DE PAPEL — origami serpentino: segmentos facetados de papel creme pintado com tinta vermelha e dourada,
// crina de tiras de papel, olhos de tinta dourada. O corpo segue o PASSADO da trajetória da cabeça
// (segmento i está onde a cabeça esteve há i·dt segundos): voo sinuoso, sem estado acumulado.

export function paperTexture(seed = 3, base = '#f3e6cc') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'), r = rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(120,90,50,${r() * 0.05})`; g.fillRect(r() * 512, r() * 256, 1 + r() * 2, 1 + r() * 2); }  // fibras do papel
  g.strokeStyle = 'rgba(190,30,40,0.9)'; g.lineWidth = 7; g.lineCap = 'round';
  for (let i = 0; i < 8; i++) { const x = i * 64 + 32; g.beginPath(); g.arc(x, 128, 26, 0.3, Math.PI - 0.3); g.stroke(); g.beginPath(); g.arc(x, 128, 12, Math.PI + 0.3, TAU - 0.3); g.stroke(); }   // escamas a tinta
  g.strokeStyle = 'rgba(215,160,50,0.95)'; g.lineWidth = 4;
  for (const y of [22, 234]) { g.beginPath(); for (let x = 0; x <= 512; x += 16) g.lineTo(x, y + Math.sin(x * 0.2) * 5); g.stroke(); }
  g.strokeStyle = 'rgba(60,40,30,0.25)'; g.lineWidth = 1.5;                                                      // vincos das dobras
  for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64 + 32, 256); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

export class PaperDragon {
  constructor(n = 46) {
    const g = (this.group = new THREE.Group()); this.n = n;
    this.dis = { uDissolve: { value: 0 }, uDisColor: { value: new THREE.Color(0xffc860) }, uDisScale: { value: 4.0 } };
    const tex = paperTexture(3);
    this.paper = patchDissolve(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, flatShading: true, side: THREE.DoubleSide }), this.dis);
    this.red = patchDissolve(new THREE.MeshStandardMaterial({ color: 0xc8222e, roughness: 0.8, flatShading: true, side: THREE.DoubleSide }), this.dis);
    this.goldM = patchDissolve(new THREE.MeshStandardMaterial({ color: 0xe2b04a, roughness: 0.4, metalness: 0.6, flatShading: true, side: THREE.DoubleSide }), this.dis);
    // segmento: prisma octogonal facetado (um "gomo" de papel dobrado), comprimento 1 ao longo de +Z
    const seg = new THREE.CylinderGeometry(0.5, 0.42, 1, 6, 1); seg.rotateX(Math.PI / 2); seg.rotateZ(Math.PI / 6);
    const p = seg.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.2) p.setY(i, p.getY(i) * 1.35);   // dorso em quilha
    seg.computeVertexNormals();
    this.segs = new THREE.InstancedMesh(seg, this.paper, n); this.segs.castShadow = true; this.segs.frustumCulled = false; g.add(this.segs);
    // crina: tiras de papel vermelho no dorso de cada segmento
    const strip = new THREE.PlaneGeometry(0.16, 0.9); strip.translate(0, 0.45, 0);
    this.mane = new THREE.InstancedMesh(strip, this.red, n * 2); this.mane.frustumCulled = false; g.add(this.mane);
    // patas (4) e barbatanas da cauda: cones de papel
    this.legs = new THREE.InstancedMesh(new THREE.ConeGeometry(0.16, 0.8, 4), this.goldM, 4); this.legs.frustumCulled = false; g.add(this.legs);
    // cabeça
    const head = (this.head = new THREE.Group()); g.add(head);
    const skull = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), this.paper); skull.scale.set(0.95, 0.72, 1.35); head.add(skull);
    const snout = new THREE.Mesh(new THREE.ConeGeometry(0.36, 1.0, 4), this.paper); snout.rotation.x = Math.PI / 2; snout.rotation.y = Math.PI / 4; snout.position.set(0, -0.08, 0.95); snout.scale.set(1, 1, 0.7); head.add(snout);
    this.jaw = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.85, 4), this.red); this.jaw.rotation.x = Math.PI / 2; this.jaw.rotation.y = Math.PI / 4; this.jaw.position.set(0, -0.3, 0.75); this.jaw.scale.set(1, 1, 0.45); head.add(this.jaw);
    for (const sx of [1, -1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.1, 1.1, 4), this.goldM); horn.position.set(0.3 * sx, 0.55, -0.45); horn.rotation.set(-0.9, 0, -0.35 * sx); head.add(horn);
      const whisk = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 1.4), this.red); whisk.position.set(0.22 * sx, -0.15, 1.2); whisk.rotation.set(1.2, 0.5 * sx, 0); head.add(whisk); (this.whiskers ??= []).push(whisk);
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.16), this.red); brow.position.set(0.28 * sx, 0.3, 0.38); brow.rotation.z = -0.35 * sx; head.add(brow);
    }
    this.eyeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.25, 0.18, 0.08), toneMapped: false });
    this.eyes = [1, -1].map((sx) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), this.eyeMat); e.position.set(0.36 * sx, 0.14, 0.42); e.scale.set(1.1, 0.65, 0.5); e.rotation.y = 0.5 * sx; head.add(e); return e; });
    this.eyeLight = new THREE.PointLight(0xffc060, 0, 6, 2); this.eyeLight.position.set(0, 0.2, 0.9); head.add(this.eyeLight);
    this.d = new THREE.Object3D(); this.v = new THREE.Vector3(); this.v2 = new THREE.Vector3(); this.tg = new THREE.Vector3(); this.up = new THREE.Vector3(0, 1, 0); this.q = new THREE.Quaternion(); this.m = new THREE.Matrix4();
    this.pts = [...Array(n + 1)].map(() => new THREE.Vector3());
  }
  /** path(time, out) → posição da cabeça; size: escala do dragão; o: { dt, coil, glow, open, unfold, wave } */
  update(t, path, size = 1, o = {}) {
    const n = this.n, dt = (o.dt ?? 0.06), coil = o.coil ?? 0, d = this.d, pts = this.pts;
    for (let i = 0; i <= n; i++) {
      path(t - i * dt, pts[i]);
      if (coil > 0) {                                                         // enrolado (parado): espiral em volta da cabeça
        const a = i * 0.42, r = (0.55 + i * 0.022) * size * (o.coilR ?? 1), off = o.coilOff ?? [0, -0.1, -0.6];
        this.v.set(Math.cos(a) * r + off[0] * size, off[1] * size + i * 0.004 * size, Math.sin(a) * r + off[2] * size);
        pts[i].lerp(this.v2.copy(pts[0]).add(this.v), coil * clamp(i / 3));
      }
      if (o.wave) pts[i].y += Math.sin(t * 3 - i * 0.45) * o.wave * size * Math.min(1, i / 4);
    }
    const taper = (i) => size * (i < 3 ? 0.9 + i * 0.05 : lerp(1.0, 0.25, Math.pow((i - 3) / (n - 3), 0.8)));
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[i + 1]; this.tg.subVectors(a, b); const len = this.tg.length() || 1e-4; this.tg.divideScalar(len);
      this.m.lookAt(a, b, this.up); this.q.setFromRotationMatrix(this.m);
      d.position.copy(a).add(b).multiplyScalar(0.5); d.quaternion.copy(this.q); const w = taper(i);
      d.scale.set(w, w, Math.max(len * 1.25, w * 0.4)); d.updateMatrix(); this.segs.setMatrixAt(i, d.matrix);
      for (let k = 0; k < 2; k++) {                                            // crina ondulante
        d.position.copy(a).lerp(b, k * 0.5); d.quaternion.copy(this.q); d.rotateX(-0.9 + Math.sin(t * 6 - i * 0.6 + k) * 0.35); d.translateY(w * 0.45);
        d.scale.setScalar(o.maneSkip && i >= o.maneSkip[0] && i <= o.maneSkip[1] ? 0 : w * (i < n - 4 ? 1 : 0.4)); d.updateMatrix(); this.mane.setMatrixAt(i * 2 + k, d.matrix);
      }
    }
    for (let k = 0; k < 4; k++) {                                              // patas no 1º e no 3º quartos do corpo
      const i = k < 2 ? Math.round(n * 0.13) : Math.round(n * 0.39), a = pts[i], b = pts[i + 1], sx = k % 2 ? 1 : -1; this.m.lookAt(a, b, this.up); this.q.setFromRotationMatrix(this.m);
      d.position.copy(a); d.quaternion.copy(this.q); d.translateX(sx * taper(i) * 0.5); d.translateY(-taper(i) * 0.35);
      d.rotateZ(sx * (1.9 + Math.sin(t * 5 + k) * 0.3)); d.rotateX(0.6); d.scale.setScalar(taper(i) * 0.9); d.updateMatrix(); this.legs.setMatrixAt(k, d.matrix);
    }
    this.segs.instanceMatrix.needsUpdate = this.mane.instanceMatrix.needsUpdate = this.legs.instanceMatrix.needsUpdate = true;
    // cabeça olhando para a frente da trajetória (ou para lookAt)
    this.head.position.copy(pts[0]); this.head.scale.setScalar(size * 1.05);
    if (o.lookAt) { this.m.lookAt(o.lookAt, pts[0], this.up); this.head.quaternion.setFromRotationMatrix(this.m); }
    else { this.m.lookAt(pts[0], pts[1], this.up); this.head.quaternion.setFromRotationMatrix(this.m); }
    if (o.nod) this.head.rotateX(o.nod);
    const open = o.open ?? 0; this.jaw.rotation.x = Math.PI / 2 + open * 0.5; this.jaw.position.y = -0.3 - open * 0.12;
    this.whiskers.forEach((w, i) => { w.rotation.x = 1.2 + Math.sin(t * 4 + i) * 0.25; });
    const glow = o.glow ?? 0; this.eyeMat.color.setRGB(lerp(0.25, 2.0, Math.min(glow, 1.4)), lerp(0.18, 1.35, Math.min(glow, 1.4)), lerp(0.08, 0.35, Math.min(glow, 1.4))); this.eyeLight.intensity = glow * 1.2 * size;
    this.dis.uDissolve.value = o.unfold ?? 0; this.dis.uDisScale.value = 4 / Math.max(size, 0.05);
    this.group.visible = true;
  }
  /** pontos do corpo (para emitir partículas/garças quando ele se desfaz) */
  point(i, out) { return out.copy(this.pts[Math.min(this.n, Math.max(0, i))]); }
}

/** Tsuru (garça de origami) — geometria única: corpo em losango, pescoço, cauda e duas asas. */
export function craneGeometry() {
  const v = [], add = (...p) => v.push(...p);
  // corpo (losango) — dois triângulos de cada lado
  add(0, 0.12, 0, -0.08, 0, 0.0, 0, 0, 0.32); add(0, 0.12, 0, 0, 0, 0.32, 0.08, 0, 0.0);
  add(0, 0.12, 0, 0.08, 0, 0.0, 0, 0, -0.3); add(0, 0.12, 0, 0, 0, -0.3, -0.08, 0, 0.0);
  // pescoço e cabeça
  add(0, 0, 0.3, 0.02, 0.06, 0.3, 0, 0.34, 0.5); add(0, 0.34, 0.5, 0, 0.3, 0.62, 0.0, 0.32, 0.48);
  // cauda
  add(0, 0, -0.28, 0.02, 0.05, -0.28, 0, 0.3, -0.5);
  // asas (marcadas por x: o shader as bate)
  add(0.05, 0.08, 0.14, 0.05, 0.08, -0.14, 0.6, 0.18, -0.05); add(-0.05, 0.08, 0.14, -0.6, 0.18, -0.05, -0.05, 0.08, -0.14);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g;
}

/** Bando de garças (instanciado) com asas que batem no vertex shader. pos(i, seeds, out) define cada uma. */
export class CraneFlock {
  constructor(count = 600, colors = [0xfff4e0, 0xff9ab0, 0xffd27a, 0x9fd0ff, 0xc8a0ff], seed = 9) {
    const r = rng(seed); this.count = count; this.seed = new Float32Array(count * 6).map(() => r());
    const geo = craneGeometry(); this.u = { uTime: { value: 0 }, uGlow: { value: 0 }, uGold: { value: 0 } };
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.7, side: THREE.DoubleSide, flatShading: true });
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, this.u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          float wing = smoothstep(0.08, 0.6, abs(position.x));
          float ph = float(gl_InstanceID) * 1.37;
          transformed.y += sin(uTime * 11.0 + ph) * wing * 0.42 * abs(position.x) * 2.0;`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uGlow, uGold;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += mix(diffuseColor.rgb, vec3(1.0, 0.78, 0.35), uGold) * uGlow;')
        .replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = vec4( mix(diffuse, vec3(1.0, 0.8, 0.4), uGold), opacity );');
    };
    this.mesh = new THREE.InstancedMesh(geo, mat, count); this.mesh.frustumCulled = false; this.mesh.castShadow = false;
    const cs = colors.map((c) => new THREE.Color(c)); for (let i = 0; i < count; i++) this.mesh.setColorAt(i, cs[i % cs.length]);
    this.d = new THREE.Object3D(); this.v = new THREE.Vector3(); this.v2 = new THREE.Vector3();
  }
  /** fn(i, s, out, d, t) deve posicionar a garça em out e retornar a escala (0 esconde). A garça olha na direção do movimento. */
  update(t, fn, o = {}) {
    const d = this.d, s = this.seed; this.u.uTime.value = t; this.u.uGlow.value = o.glow ?? 0; this.u.uGold.value = o.gold ?? 0;
    for (let i = 0; i < this.count; i++) {
      const si = s.subarray(i * 6, i * 6 + 6), sc = fn(i, si, this.v, t) ?? 1;
      if (sc <= 0) { d.scale.setScalar(0); d.updateMatrix(); this.mesh.setMatrixAt(i, d.matrix); continue; }
      fn(i, si, this.v2, t + 0.05); d.position.copy(this.v); d.lookAt(this.v2); d.scale.setScalar(sc); d.updateMatrix(); this.mesh.setMatrixAt(i, d.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true; this.mesh.visible = true;
  }
}
