import * as THREE from 'three';
import { TAU } from '../timeline/util.js';

// Raposa de fogo: corpo low-poly feito de chama (aditiva, com ruído que sobe), três caudas que ondulam e olhos de brasa.
const vert = /* glsl */`
  uniform float uTime; varying vec3 vN, vV, vP;
  float h(vec3 p){ p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f);
    return mix(mix(mix(h(i), h(i+vec3(1,0,0)), f.x), mix(h(i+vec3(0,1,0)), h(i+vec3(1,1,0)), f.x), f.y), mix(mix(h(i+vec3(0,0,1)), h(i+vec3(1,0,1)), f.x), mix(h(i+vec3(0,1,1)), h(i+vec3(1,1,1)), f.x), f.y), f.z); }
  void main(){
    vec3 p = position; float d = n3(p * 2.2 - vec3(0.0, uTime * 2.6, 0.0));
    p += normal * (d - 0.4) * 0.16;
    vec4 w = modelMatrix * vec4(p, 1.0); vP = p; vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz);
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const frag = /* glsl */`
  precision highp float; uniform float uTime, uK, uHot; varying vec3 vN, vV, vP;
  float h(vec3 p){ p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f);
    return mix(mix(mix(h(i), h(i+vec3(1,0,0)), f.x), mix(h(i+vec3(0,1,0)), h(i+vec3(1,1,0)), f.x), f.y), mix(mix(h(i+vec3(0,0,1)), h(i+vec3(1,0,1)), f.x), mix(h(i+vec3(0,1,1)), h(i+vec3(1,1,1)), f.x), f.y), f.z); }
  void main(){
    float fr = 1.0 - abs(dot(normalize(vN), normalize(vV)));
    vec3 q = vP * 3.0 - vec3(0.0, uTime * 3.4, 0.0);
    float n = n3(q) * 0.6 + n3(q * 2.3 + 7.0) * 0.4;
    vec3 col = mix(vec3(0.9, 0.12, 0.01), vec3(1.0, 0.42, 0.03), n);
    col = mix(col, vec3(1.0, 0.68, 0.22), pow(fr, 2.2) * (0.5 + uHot * 0.6));
    float a = (0.12 + 0.8 * pow(fr, 1.6)) * (0.55 + 0.7 * n) * uK;
    gl_FragColor = vec4(col * a * 0.75, a);
  }`;

export class FoxSpirit {
  constructor() {
    const g = (this.group = new THREE.Group());
    this.u = { uTime: { value: 0 }, uK: { value: 1 }, uHot: { value: 0.3 } };
    const mat = (this.mat = new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    const part = (geo, x, y, z, sx = 1, sy = 1, sz = 1, parent = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.frustumCulled = false; parent.add(m); return m; };
    const ico = new THREE.IcosahedronGeometry(1, 2);
    part(ico, 0, 1.35, -0.2, 0.72, 0.62, 1.25);                                         // corpo
    part(ico, 0, 1.65, 0.75, 0.62, 0.7, 0.62);                                          // peito
    const head = (this.head = new THREE.Group()); head.position.set(0, 2.35, 1.2); g.add(head);
    part(ico, 0, 0, 0, 0.5, 0.44, 0.5, head);
    const snout = part(new THREE.ConeGeometry(0.26, 0.75, 8), 0, -0.08, 0.5, 1, 1, 0.8, head); snout.rotation.x = Math.PI / 2;
    for (const sx of [1, -1]) { const ear = part(new THREE.ConeGeometry(0.2, 0.62, 6), 0.27 * sx, 0.5, -0.05, 1, 1, 0.6, head); ear.rotation.z = -0.28 * sx; }
    const eyeM = (this.eyeMat = new THREE.MeshBasicMaterial({ color: 0xfff2a0, toneMapped: false, transparent: true }));
    this.eyes = [1, -1].map((sx) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), eyeM); e.position.set(0.19 * sx, 0.1, 0.38); e.scale.set(1.5, 0.6, 0.6); e.rotation.z = 0.35 * sx; head.add(e); return e; });
    this.legs = [];
    for (const [x, z] of [[0.38, 0.75], [-0.38, 0.75], [0.36, -0.95], [-0.36, -0.95]]) { const l = new THREE.Group(); l.position.set(x, 1.15, z); g.add(l); part(new THREE.CylinderGeometry(0.17, 0.08, 1.2, 7), 0, -0.6, 0, 1, 1, 1, l); this.legs.push(l); }
    // três caudas: cadeias de segmentos
    this.tails = [-1, 0, 1].map((k) => {
      const root = new THREE.Group(); root.position.set(0, 1.55, -1.35); root.rotation.set(-0.7, 0, k * 0.55); g.add(root);
      const segs = []; let p = root;
      for (let i = 0; i < 7; i++) { const s = new THREE.Group(); s.position.set(0, 0, i ? -0.42 : 0); p.add(s); part(ico, 0, 0, -0.25, 0.3 - i * 0.022, 0.3 - i * 0.022, 0.38, s); segs.push(s); p = s; }
      return { root, segs, k };
    });
    this.light = new THREE.PointLight(0xff7a2a, 0, 30, 1.6); this.light.position.set(0, 1.8, 0); g.add(this.light);
    g.visible = false;
  }
  /** pos no chão, yaw, k = presença 0..1, s = escala, run 0..1 (galope) */
  update(t, pos, yaw, k = 1, s = 1, o = {}) {
    const g = this.group; g.visible = k > 0.002; if (!g.visible) return;
    g.position.copy(pos); g.rotation.set(0, yaw, 0); g.scale.setScalar(s);
    this.u.uTime.value = t; this.u.uK.value = k; this.u.uHot.value = o.hot ?? 0.3;
    this.eyeMat.opacity = k; this.light.intensity = k * (o.light ?? 0) * s; this.light.distance = 12 * s;
    const run = o.run ?? 0, ph = t * 7;
    this.legs.forEach((l, i) => { l.rotation.x = Math.sin(ph + (i % 2 ? Math.PI : 0) + (i > 1 ? 1.2 : 0)) * 0.7 * run; });
    this.head.rotation.set(-(o.roar ?? 0) * 0.5 + Math.sin(t * 1.3) * 0.05, Math.sin(t * 0.7) * 0.12, 0);
    for (const tl of this.tails) tl.segs.forEach((sg, i) => { sg.rotation.x = Math.sin(t * 2.2 - i * 0.6 + tl.k) * 0.18 + 0.12; sg.rotation.y = Math.sin(t * 1.7 - i * 0.5 + tl.k * 2) * 0.2; });
  }
}
