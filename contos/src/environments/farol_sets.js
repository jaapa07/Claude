import * as THREE from 'three';
import { rng, TAU, lerp } from '../timeline/util.js';
import { makeIsland, CloudSea } from './islands.js';
import { makeHouse, roofGeo } from './village.js';
import { Trail } from '../particles/trail.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
const add = (p, geo, mat, x = 0, y = 0, z = 0, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; p.add(m); return m; };
const NOISE = /* glsl */`float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
  float fbm(vec2 p){ float a = 0.5, s = 0.0; for(int i=0;i<5;i++){ s += a*noise(p); p = p*2.07 + 3.1; a *= 0.5; } return s; }`;
const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';

function stripeTex() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 512; const g = c.getContext('2d');
  for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#b8262c' : '#f2ece0'; g.fillRect(0, i * 512 / 6, 64, 512 / 6); }
  const r = rng(3); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(40,30,30,${r() * 0.04})`; g.fillRect(r() * 64, r() * 512, 2, 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/** O farol: ilha de rocha flutuante, torre listrada, galeria com grade, sala da lanterna, cúpula, casinha do faroleiro,
 *  facho giratório volumétrico. Topo da galeria em y = GALLERY. */
export const GALLERY = 16.2;
export class Lighthouse {
  constructor() {
    const g = (this.group = new THREE.Group());
    const M = { grass: std(0x3a5a48), rock: std(0x3a3648, { flatShading: true, roughness: 0.95 }), trunk: std(0x2a2420), water: std(0x9fd8ff, { emissive: 0x3a90c0, emissiveIntensity: 0.6 }),
      wall: std(0xe9e0d0), wood: std(0x4a2c1c), roof: std(0x2b3648, { flatShading: true, side: THREE.DoubleSide, roughness: 0.6 }), paper: std(0xffe2b0, { emissive: 0xffb860, emissiveIntensity: 1.1 }), stone: std(0x8a8a98), red: std(0xb8262c, { roughness: 0.6 }) };
    this.fallU = { uTime: { value: 0 }, uGlow: { value: 0.1 }, uCol: { value: new THREE.Color(0xbfd8f0) } };
    const fallMat = new THREE.ShaderMaterial({ uniforms: this.fallU, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: VERT,
      fragmentShader: `precision highp float; uniform float uTime, uGlow; uniform vec3 uCol; varying vec2 vUv; ${NOISE} void main(){ float s = noise(vec2(vUv.x * 9.0, vUv.y * 5.0 + uTime * 1.9)); float a = smoothstep(0.0, 0.2, vUv.x) * smoothstep(1.0, 0.8, vUv.x) * (0.35 + 0.65 * s) * smoothstep(0.0, 0.5, vUv.y); gl_FragColor = vec4(uCol * (0.7 + uGlow), a * 0.8); }` });
    const isl = makeIsland(16, 13, { M, fallMat, canopy: [std(0x4a6a4a, { flatShading: true })] }, { falls: 2, fallAngles: [2.6, 4.1], trees: 2, keepClear: [0, 0, 9] }); g.add(isl);
    // torre
    const tex = stripeTex(), tower = add(g, new THREE.CylinderGeometry(1.55, 2.3, 14, 24, 1), std(0xffffff, { map: tex, roughness: 0.7 }), 0, 7, 0);
    add(g, new THREE.CylinderGeometry(2.5, 2.6, 0.6, 24), M.stone, 0, 0.3, 0);
    add(g, new THREE.BoxGeometry(0.9, 1.6, 0.2), M.wood, 0, 1.1, 2.28);                               // porta
    for (let i = 0; i < 3; i++) { const w = add(g, new THREE.BoxGeometry(0.35, 0.6, 0.12), M.paper, 0, 4 + i * 3.4, 2.05 - i * 0.17, false); w.lookAt(0, 4 + i * 3.4, 10); }
    // galeria: piso, grade, sala da lanterna, cúpula
    const iron = std(0x1c1e24, { metalness: 0.6, roughness: 0.4 });
    add(g, new THREE.CylinderGeometry(2.6, 2.3, 0.35, 28), iron, 0, GALLERY - 0.18, 0);
    const rail = new THREE.Group(); g.add(rail);
    { const ring = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.04, 6, 40), iron); ring.position.set(0, GALLERY + 1.05, 0); ring.rotation.x = Math.PI / 2; rail.add(ring); }
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, b = add(rail, new THREE.CylinderGeometry(0.025, 0.025, 1.05, 4), iron, Math.sin(a) * 2.5, GALLERY + 0.52, Math.cos(a) * 2.5); }
    add(g, new THREE.CylinderGeometry(1.35, 1.35, 0.5, 20), iron, 0, GALLERY + 0.25, 0);
    this.glassMat = new THREE.MeshStandardMaterial({ color: 0xbfd8ff, transparent: true, opacity: 0.25, roughness: 0.05, metalness: 0.2, side: THREE.DoubleSide, emissive: 0xffd890, emissiveIntensity: 0.0 });
    this.glass = add(g, new THREE.CylinderGeometry(1.3, 1.3, 2.1, 20, 1, true), this.glassMat, 0, GALLERY + 1.55, 0, false);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; add(g, new THREE.BoxGeometry(0.06, 2.1, 0.06), iron, Math.sin(a) * 1.3, GALLERY + 1.55, Math.cos(a) * 1.3); }
    this.cracks = add(g, new THREE.CylinderGeometry(1.31, 1.31, 2.1, 20, 1, true), new THREE.MeshBasicMaterial({ map: crackTex(), transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }), 0, GALLERY + 1.55, 0, false);
    add(g, new THREE.SphereGeometry(1.45, 20, 10, 0, TAU, 0, Math.PI / 2), M.red, 0, GALLERY + 2.6, 0); add(g, new THREE.ConeGeometry(0.12, 1.1, 6), iron, 0, GALLERY + 4.4, 0);
    // lâmpada + facho volumétrico
    this.lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.6, 1.6), toneMapped: false });
    this.lamp = add(g, new THREE.SphereGeometry(0.45, 16, 12), this.lampMat, 0, GALLERY + 1.5, 0, false);
    this.light = new THREE.PointLight(0xffd890, 0, 40, 1.6); this.light.position.set(0, GALLERY + 1.5, 0); g.add(this.light);
    this.beamU = { uK: { value: 0 }, uTime: { value: 0 } };
    const cone = new THREE.ConeGeometry(14, 160, 32, 1, true); cone.translate(0, -80, 0); cone.rotateZ(Math.PI / 2);   // ponta na lâmpada, abre para +X
    const beamMat = new THREE.ShaderMaterial({ uniforms: this.beamU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `precision highp float; uniform float uK, uTime; varying vec3 vP; ${NOISE} void main(){ float x = vP.x / 160.0; float a = (1.0 - smoothstep(0.0, 1.0, x)) * smoothstep(0.0, 0.03, x) * (0.6 + 0.4 * fbm(vec2(x * 8.0 - uTime * 0.4, atan(vP.y, vP.z) * 2.0))); gl_FragColor = vec4(vec3(1.0, 0.88, 0.62) * a * 0.32 * uK, 1.0); }` });
    this.beam = new THREE.Group(); this.beam.position.set(0, GALLERY + 1.5, 0); g.add(this.beam);
    for (const r of [0, Math.PI]) { const b = new THREE.Mesh(cone, beamMat); b.rotation.y = r; b.frustumCulled = false; this.beam.add(b); }
    // casinha do faroleiro
    const house = makeHouse(4.5, 4, 2.4, M); house.position.set(-7.5, 0, 3); house.rotation.y = 0.8; g.add(house);
    this.lampPos = new THREE.Vector3(0, GALLERY + 1.5, 0);
  }
  /** k: lâmpada (0 apagada, 1 acesa); flicker 0..1; crack 0..1; angle: giro do facho */
  update(t, k, angle, crack = 0, flicker = 0) {
    const f = k * (1 - flicker * (0.5 + 0.5 * Math.sin(t * 37) * Math.sin(t * 23)));
    this.lampMat.color.setRGB(0.4 + 1.8 * f, 0.35 + 1.5 * f, 0.25 + 0.9 * f); this.light.intensity = 14 * f; this.beamU.uK.value = f; this.beamU.uTime.value = t;
    this.beam.rotation.y = angle; this.beam.visible = f > 0.01; this.glassMat.emissiveIntensity = f * 0.22; this.cracks.material.opacity = crack;
    this.fallU.uTime.value = t;
  }
}
function crackTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'), r = rng(5);
  g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineCap = 'round';
  for (let k = 0; k < 9; k++) { let x = 80 + r() * 350, y = 60 + r() * 140, a = r() * TAU; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y); for (let i = 0; i < 12; i++) { a += (r() - 0.5) * 1.4; x += Math.cos(a) * 14; y += Math.sin(a) * 14; g.lineTo(x, y); } g.stroke(); }
  return new THREE.CanvasTexture(c);
}

/** Paredes da tempestade (nuvens em fbm iluminadas por relâmpagos), raios em zigue-zague e mar de nuvens. */
export class Storm {
  constructor() {
    const g = (this.group = new THREE.Group()), r = rng(31);
    this.sea = new CloudSea(-40, 20); g.add(this.sea.group);
    this.u = { uTime: { value: 0 }, uStorm: { value: 0 }, uFlash: { value: 0 }, uPart: { value: 0 }, uCol: { value: new THREE.Color() }, uLit: { value: new THREE.Color() } };
    const mat = new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, vertexShader: VERT,
      fragmentShader: `precision highp float; uniform float uTime, uStorm, uFlash, uPart; uniform vec3 uCol, uLit; varying vec2 vUv; ${NOISE}
        void main(){ vec2 p = vUv * vec2(4.0, 2.0); float n = fbm(p + vec2(uTime * 0.05, -uTime * 0.02)), n2 = fbm(p * 2.3 - vec2(uTime * 0.08, 0.0));
          float d = n * 0.7 + n2 * 0.3; float body = smoothstep(0.3, 0.6, d + (0.55 - abs(vUv.y - 0.45)) * 0.9 - 0.2);
          float gap = smoothstep(0.0, 0.3, abs(vUv.x - 0.5) * 2.0 - uPart * 1.15);                       // as nuvens se abrem como cortina
          vec3 col = mix(uCol * 0.6, uLit, smoothstep(0.45, 0.85, n2)) + vec3(0.75, 0.85, 1.0) * uFlash * smoothstep(0.4, 0.9, n) * 1.4;
          gl_FragColor = vec4(col, body * uStorm * gap * smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x)); }` });
    this.walls = [];
    for (let i = 0; i < 7; i++) { const a = -0.9 + i * 0.3, d = 180 + (i % 2) * 40, m = new THREE.Mesh(new THREE.PlaneGeometry(420, 260), mat); m.position.set(Math.sin(a) * d, 40, -Math.cos(a) * d); m.lookAt(0, 40, 0); m.renderOrder = -2; g.add(m); this.walls.push(m); }
    const top = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), mat); top.rotation.x = Math.PI / 2; top.position.y = 140; top.renderOrder = -2; g.add(top);
    // raios
    this.boltMat = new THREE.LineBasicMaterial({ color: 0xdfe8ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    this.bolts = [0, 1, 2].map((k) => { const pts = []; let x = (k - 1) * 70 + r() * 20, y = 150, z = -120 - r() * 40; pts.push(new THREE.Vector3(x, y, z)); for (let i = 0; i < 16; i++) { x += (r() - 0.5) * 16; y -= 9 + r() * 5; z += (r() - 0.5) * 6; pts.push(new THREE.Vector3(x, y, z)); }
      const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), this.boltMat); l.frustumCulled = false; g.add(l); return l; });
    this.flashLight = new THREE.DirectionalLight(0xcfdcff, 0); this.flashLight.position.set(-60, 120, -80); g.add(this.flashLight, this.flashLight.target);
    this._c = new THREE.Color();
  }
  /** storm 0..1, flash 0..1 (relâmpago), part 0..1 (abertura no céu) */
  update(t, atmo, storm, flash, part = 0) {
    this.sea.update(t, atmo); const u = this.u; u.uTime.value = t; u.uStorm.value = storm; u.uFlash.value = flash; u.uPart.value = part;
    u.uCol.value.copy(atmo.u.uLow.value).lerp(this._c.setHex(0x0a0e18), 0.55); u.uLit.value.copy(atmo.hemi.color).multiplyScalar(0.35);
    this.boltMat.opacity = flash; this.flashLight.intensity = flash * 6; this.bolts.forEach((b, i) => { b.visible = flash > 0.05 && i === Math.floor(t * 3.7) % 3; });
  }
}

/** Navio de luz: casco, mastro, velas luminosas, lanternas e esteira de partículas. Proa em +Z. */
export class LightShip {
  constructor() {
    const g = (this.group = new THREE.Group());
    const gold = new THREE.MeshStandardMaterial({ color: 0xffe2a0, emissive: 0xffb850, emissiveIntensity: 0.55, metalness: 0.4, roughness: 0.3, flatShading: true });
    const hs = new THREE.Shape(); hs.moveTo(-1.6, 0); hs.quadraticCurveTo(-1.8, -1.2, 0, -1.6); hs.quadraticCurveTo(1.8, -1.2, 1.6, 0); hs.lineTo(-1.6, 0);
    const hull = new THREE.ExtrudeGeometry(hs, { depth: 9, bevelEnabled: false, steps: 6 }); hull.translate(0, 0, -4.5);
    const p = hull.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i) / 4.5, k = 1 - Math.pow(Math.max(0, z), 3) * 0.85 - Math.pow(Math.max(0, -z), 4) * 0.3; p.setX(i, p.getX(i) * k); p.setY(i, p.getY(i) + Math.pow(Math.abs(z), 2) * 0.6); }
    hull.computeVertexNormals(); g.add(new THREE.Mesh(hull, gold));
    const deck = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.12, 8.2), new THREE.MeshStandardMaterial({ color: 0xffe8c0, emissive: 0xffc070, emissiveIntensity: 0.25 })); deck.position.y = 0.02; g.add(deck);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 9, 8), gold); mast.position.set(0, 4.5, 0.5); g.add(mast);
    this.sailU = { uTime: { value: 0 }, uK: { value: 1 } };
    const sailMat = new THREE.ShaderMaterial({ uniforms: this.sailU, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 vUv; uniform float uTime; void main(){ vUv = uv; vec3 p = position; p.z += sin(uv.y * 3.0 + uTime * 2.0) * 0.4 * uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
      fragmentShader: `precision highp float; uniform float uTime, uK; varying vec2 vUv; ${NOISE} void main(){ float n = fbm(vUv * vec2(3.0, 5.0) + vec2(0.0, uTime * 0.4)); float edge = smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.94, vUv.x) * smoothstep(0.0, 0.05, vUv.y) * smoothstep(1.0, 0.95, vUv.y); gl_FragColor = vec4(mix(vec3(1.0, 0.85, 0.55), vec3(0.7, 0.85, 1.0), n) * (0.6 + 0.8 * n) * edge * uK, 1.0); }` });
    for (const [w, h, y, z] of [[4.6, 4.2, 5.4, 0.7], [3.2, 2.4, 8.4, 0.7]]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 8, 8), sailMat); s.position.set(0, y, z); s.rotation.y = Math.PI / 2 - 0.15; g.add(s); }
    const jib = new THREE.Mesh(new THREE.PlaneGeometry(3, 3.6, 6, 6), sailMat); jib.position.set(0, 3.6, 3.4); jib.rotation.y = Math.PI / 2; g.add(jib);
    this.lights = [new THREE.PointLight(0xffd090, 5, 24, 2), new THREE.PointLight(0xffd090, 3, 16, 2)]; this.lights[0].position.set(0, 3, 4.5); this.lights[1].position.set(0, 2, -3.5); g.add(...this.lights);
    for (const z of [4.4, -4.2]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.4, 1.4), toneMapped: false })); l.position.set(0, 1.0, z); g.add(l); }
    this.wake = new Trail(500, { color: 0xffd890, color2: 0xbfe0ff, size: 0.18, life: 4, spread: 2.6, drift: [0, -0.4, 0], gain: 1.4 }, 17);
  }
  update(t, path, k = 1) { this.sailU.uTime.value = t; this.sailU.uK.value = k * 0.55; this.wake.update(t, path, 0.18, k); this.group.visible = k > 0.01; }
}

/** Barquinho de madeira (lembrança do filho). */
export function toyBoat() {
  const g = new THREE.Group(), wood = std(0x8a5a3a, { roughness: 0.7 }), sail = std(0xf2ece0, { side: THREE.DoubleSide });
  const h = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, 0.26), wood); g.add(h); const bow = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.1, 4), wood); bow.rotation.x = Math.PI / 2; bow.position.z = 0.17; g.add(bow);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.22, 4), wood); m.position.y = 0.12; g.add(m);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.15), sail); s.position.set(0, 0.13, 0.01); s.rotation.y = Math.PI / 2; g.add(s);
  return g;
}
/** Lampião de mão. */
export function handLantern() {
  const g = new THREE.Group(), iron = std(0x2a2a30, { metalness: 0.6, roughness: 0.4 });
  add(g, new THREE.CylinderGeometry(0.07, 0.08, 0.03, 8), iron, 0, -0.1, 0); add(g, new THREE.ConeGeometry(0.08, 0.06, 8), iron, 0, 0.1, 0); add(g, new THREE.TorusGeometry(0.05, 0.008, 4, 10, Math.PI), iron, 0, 0.15, 0);
  const glassM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.0, 1.1), toneMapped: false, transparent: true, opacity: 0.9 });
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.17, 10), glassM); g.add(glass);
  const light = new THREE.PointLight(0xffb860, 0, 8, 2); light.position.y = -0.05; g.add(light);
  g.userData.set = (k) => { glassM.color.setRGB(0.3 + 1.1 * k, 0.25 + 0.8 * k, 0.15 + 0.4 * k); light.intensity = 0.7 * k; };
  g.userData.set(0); return g;
}
