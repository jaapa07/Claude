import * as THREE from 'three';
import { rng, TAU } from '../timeline/util.js';
import { roofGeo, makeHouse } from './village.js';
import { makeIsland, CloudSea } from './islands.js';
import { craneGeometry } from '../creatures/dragon.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
const add = (p, geo, mat, x = 0, y = 0, z = 0, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; p.add(m); return m; };
const BOX = new THREE.BoxGeometry(1, 1, 1);
const sbox = (p, m, sx, sy, sz, x, y, z, cast = true) => { const b = add(p, BOX, m, x, y, z, cast); b.scale.set(sx, sy, sz); return b; };

function tatamiTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d'), r = rng(4);
  g.fillStyle = '#b8b070'; g.fillRect(0, 0, 256, 512);
  for (let y = 0; y < 512; y += 3) { g.fillStyle = `rgba(90,90,40,${0.08 + r() * 0.1})`; g.fillRect(0, y, 256, 1); }
  g.fillStyle = '#2a3a2a'; g.fillRect(0, 0, 10, 512); g.fillRect(246, 0, 10, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function shojiTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#fff1d6'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#4a2c1c'; g.lineWidth = 7;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/** A casa de Hana: sala aberta para a varanda (engawa), tatame, futon do avô, mesinha, lanterna,
 *  fios de mil garças (senbazuru) pendurados e pilhas de dragões de papel. Frente aberta para +Z. */
export class HanaHome {
  constructor() {
    const g = (this.group = new THREE.Group());
    const wood = std(0x5a3a26, { roughness: 0.7 }), dark = std(0x3a2618), roof = std(0x2a3448, { flatShading: true, side: THREE.DoubleSide, roughness: 0.6 });
    this.paperMat = std(0xffffff, { map: shojiTex(), emissive: 0xffb860, emissiveMap: shojiTex(), emissiveIntensity: 0.55, side: THREE.DoubleSide });
    const W = 6.4, D = 4.6, Hh = 2.6, fy = 0.5;
    sbox(g, std(0x8a8a90), W + 1.2, 0.4, D + 2.2, 0, 0.2, 0.3);                       // base de pedra
    sbox(g, wood, W + 0.6, 0.12, 1.2, 0, fy - 0.06, D / 2 + 0.5);                      // engawa
    const tat = new THREE.MeshStandardMaterial({ map: tatamiTex(), roughness: 0.9 }); tat.map.repeat.set(3, 1);
    sbox(g, tat, W, 0.1, D, 0, fy, 0);
    sbox(g, wood, W, Hh, 0.12, 0, fy + Hh / 2, -D / 2);                                // parede do fundo
    const back = sbox(g, this.paperMat, W * 0.7, Hh * 0.55, 0.05, 0, fy + Hh * 0.55, -D / 2 + 0.08, false);
    for (const sx of [1, -1]) { sbox(g, this.paperMat, 0.06, Hh * 0.85, D * 0.9, sx * W / 2, fy + Hh / 2, 0, false); sbox(g, wood, 0.16, Hh, 0.16, sx * W / 2, fy + Hh / 2, D / 2); sbox(g, wood, 0.16, Hh, 0.16, sx * W / 2, fy + Hh / 2, -D / 2); }
    sbox(g, wood, W + 0.3, 0.16, 0.16, 0, fy + Hh, D / 2);
    add(g, roofGeo(W * 1.5, D * 1.9, 1.6, 0.4), roof, 0, fy + Hh + 0.02, 0.2);
    sbox(g, this.paperMat, 1.4, Hh * 0.9, 0.05, -(W / 2 - 0.75), fy + Hh * 0.47, D / 2 - 0.05, false);   // shoji aberto no canto esquerdo
    // futon e travesseiro
    sbox(g, std(0xf2ece0), 1.0, 0.12, 2.1, -1.6, fy + 0.11, -0.6); this.blanket = sbox(g, std(0x3a5a9a, { roughness: 0.9 }), 1.05, 0.18, 1.3, -1.6, fy + 0.3, -0.2);
    sbox(g, std(0xe8d8b8), 0.5, 0.14, 0.3, -1.6, fy + 0.22, -1.45);
    // mesinha baixa
    sbox(g, wood, 1.1, 0.06, 0.7, 0.9, fy + 0.34, 0.7); for (const [x, z] of [[0.4, 0.42], [1.4, 0.42], [0.4, 0.98], [1.4, 0.98]]) sbox(g, dark, 0.06, 0.3, 0.06, x, fy + 0.17, z);
    // lanterna de papel (andon)
    this.lampMat = std(0xfff0d0, { emissive: 0xffb050, emissiveIntensity: 1.6 }); sbox(g, this.lampMat, 0.34, 0.5, 0.34, 2.3, fy + 0.3, 0.4, false);
    this.lamp = new THREE.PointLight(0xffb060, 9, 9, 1.6); this.lamp.position.set(2.3, fy + 0.7, 0.5); g.add(this.lamp);
    this.lampFront = new THREE.PointLight(0xffc070, 4, 7, 1.6); this.lampFront.position.set(0.6, fy + 1.6, 1.8); g.add(this.lampFront);
    // senbazuru: fios de garças pendurados no teto
    const r = rng(8), cg = craneGeometry(), N = 26 * 14;
    this.strings = new THREE.InstancedMesh(cg, std(0xffffff, { side: THREE.DoubleSide, flatShading: true, roughness: 0.7 }), N); this.strings.frustumCulled = false;
    const cols = [0xff8aa8, 0xffd27a, 0x9fd0ff, 0xc8a0ff, 0xfff2e0, 0xff6a5a, 0x8ae0a0].map((c) => new THREE.Color(c));
    this.sd = []; let k = 0;
    for (let s = 0; s < 26; s++) { const x = -2.9 + (s % 13) * 0.48, z = s < 13 ? -1.8 : -1.2 + (s % 3) * 0.12, ph = r() * TAU;
      for (let i = 0; i < 14; i++, k++) { this.sd.push([x, fy + Hh - 0.15 - i * 0.13, z, ph, i]); this.strings.setColorAt(k, cols[(s + i) % cols.length]); } }
    g.add(this.strings);
    // pilhas de dragões de papel (pequenos, dobrados) no chão e nas prateleiras
    this.piles = new THREE.InstancedMesh(cg, this.strings.material, 160); this.piles.frustumCulled = false; const d = new THREE.Object3D();
    for (let i = 0; i < 160; i++) { const a = r() * TAU, rr = Math.sqrt(r()); const cx = i < 90 ? 1.9 : (i < 130 ? -2.6 : 0.2), cz = i < 90 ? -1.4 : (i < 130 ? 0.9 : -1.9);
      d.position.set(cx + Math.cos(a) * rr * 0.55, fy + 0.08 + r() * 0.18 * (1 - rr), cz + Math.sin(a) * rr * 0.45); d.rotation.set(r() - 0.5, r() * TAU, r() - 0.5); d.scale.setScalar(0.55 + r() * 0.3); d.updateMatrix(); this.piles.setMatrixAt(i, d.matrix); this.piles.setColorAt(i, cols[i % cols.length]); }
    g.add(this.piles); this.d = d;
    this.tablePos = new THREE.Vector3(0.9, fy + 0.42, 0.7); this.futonPos = new THREE.Vector3(-1.6, fy + 0.18, -0.55); this.floorY = fy + 0.05;
  }
  /** swing: quanto os fios balançam (o dragão passando); lamp: intensidade da lanterna */
  update(t, swing = 0, lamp = 1) {
    const d = this.d; this.sd.forEach(([x, y, z, ph, i], k) => { const sw = (0.05 + swing * 0.5) * Math.sin(t * (1.1 + swing * 3) + ph + i * 0.18) * (i / 14);
      d.position.set(x + sw * (1 + i * 0.4) * 0.12, y, z + sw * 0.05); d.rotation.set(0, ph + t * 0.25 * (1 + swing * 4) + i * 0.6, sw); d.scale.setScalar(0.42); d.updateMatrix(); this.strings.setMatrixAt(k, d.matrix); });
    this.strings.instanceMatrix.needsUpdate = true;
    this.lamp.intensity = 9 * lamp * (0.95 + 0.05 * Math.sin(t * 9)); this.lampMat.emissiveIntensity = 1.6 * lamp; this.lampFront.intensity = 4 * lamp; this.paperMat.emissiveIntensity = 0.55 * lamp;
  }
}

/** O Templo dos Desejos: ilha acima das nuvens, pagode, sino gigante, árvore dos desejos com mil tiras de papel. */
export class WishTemple {
  constructor() {
    const g = (this.group = new THREE.Group()), r = rng(77);
    this.sea = new CloudSea(-60, 30); g.add(this.sea.group);
    const M = { grass: std(0x3f7a5a), rock: std(0x4a3f5c, { flatShading: true, roughness: 0.95 }), trunk: std(0x3a2a20), water: std(0x9fe8ff, { emissive: 0x4ab8e0, emissiveIntensity: 0.8, roughness: 0.2 }),
      wall: std(0xeee3cf), wood: std(0x4a2c1c), roof: std(0x2b3648, { flatShading: true, side: THREE.DoubleSide, roughness: 0.6 }), paper: std(0xffe2b0, { emissive: 0xffb860, emissiveIntensity: 1.1 }), stone: std(0x8a8a98), red: std(0xb8262c, { roughness: 0.6 }) };
    this.fallU = { uTime: { value: 0 }, uGlow: { value: 0.4 }, uCol: { value: new THREE.Color(0xcfeaff) } };
    const fallMat = new THREE.ShaderMaterial({ uniforms: this.fallU, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'precision highp float; uniform float uTime, uGlow; uniform vec3 uCol; varying vec2 vUv; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); } void main(){ float s = h(floor(vec2(vUv.x * 22.0, vUv.y * 9.0 + uTime * 3.0))); float a = smoothstep(0.0, 0.2, vUv.x) * smoothstep(1.0, 0.8, vUv.x) * (0.4 + 0.6 * s) * smoothstep(0.0, 0.5, vUv.y); gl_FragColor = vec4(uCol * (0.8 + uGlow), a * 0.8); }' });
    const canopy = [0xff9ac0, 0xffb0d0, 0xf8c8e0].map((c) => std(c, { flatShading: true, emissive: c, emissiveIntensity: 0.25 }));
    const isl = makeIsland(34, 5, { M, fallMat, canopy }, { falls: 3, fallAngles: [2.5, 3.6, 0.6], trees: 10, keepClear: [0, 0, 22] }); g.add(isl);
    const pag = makeHouse(7, 7, 3.4, M, 4); pag.position.set(0, 0, -16); g.add(pag);
    for (const sx of [1, -1]) { const lan = new THREE.Group(); lan.position.set(sx * 3.4, 0, 6); g.add(lan); sbox(lan, M.stone, 0.6, 0.25, 0.6, 0, 0.12, 0); add(lan, new THREE.CylinderGeometry(0.12, 0.15, 1.1, 6), M.stone, 0, 0.8, 0); sbox(lan, M.paper, 0.42, 0.38, 0.42, 0, 1.5, 0, false); add(lan, roofGeo(1.0, 1.0, 0.35, 0.1, 4), M.stone, 0, 1.7, 0); }
    const torii = new THREE.Group(); torii.position.set(0, 0, 14); g.add(torii);
    for (const sx of [1, -1]) add(torii, new THREE.CylinderGeometry(0.24, 0.28, 5.4, 10), M.red, sx * 2.5, 2.7, 0); sbox(torii, M.red, 6.2, 0.32, 0.36, 0, 4.4, 0); sbox(torii, M.red, 7.2, 0.36, 0.46, 0, 5.3, 0);
    // sino gigante sob uma armação
    const frame = new THREE.Group(); frame.position.set(-6.5, 0, -2); g.add(frame);
    for (const sx of [1, -1]) add(frame, new THREE.CylinderGeometry(0.2, 0.24, 5.2, 8), M.wood, sx * 1.9, 2.6, 0); sbox(frame, M.wood, 4.6, 0.3, 0.4, 0, 5.1, 0); add(frame, roofGeo(5.6, 3.2, 0.9, 0.3, 5), M.roof, 0, 5.3, 0);
    const pts = []; for (let i = 0; i <= 10; i++) { const y = i / 10; pts.push(new THREE.Vector2(0.55 + Math.pow(y, 2.5) * 0.75 + (i === 10 ? 0.06 : 0), 3.2 - y * 2.2)); }
    this.bell = add(frame, new THREE.LatheGeometry(pts, 24), std(0x6a5a3a, { metalness: 0.85, roughness: 0.35, side: THREE.DoubleSide }), 0, 1.6, 0); this.bell.position.y = 0;
    this.bellPivot = new THREE.Group(); this.bellPivot.position.set(0, 5.0, 0); frame.add(this.bellPivot); frame.remove(this.bell); this.bellPivot.add(this.bell); this.bell.position.y = -5.0 + 0.2;
    // árvore dos desejos
    const tree = new THREE.Group(); tree.position.set(5.5, 0, -1); g.add(tree); this.treePos = tree.position.clone();
    add(tree, new THREE.CylinderGeometry(0.55, 0.9, 6, 9), M.trunk, 0, 3, 0);
    for (let b = 0; b < 6; b++) { const a = b * 1.05, br = add(tree, new THREE.CylinderGeometry(0.16, 0.32, 4.4, 6), M.trunk, Math.sin(a) * 1.4, 6.6, Math.cos(a) * 1.4); br.rotation.set(Math.cos(a) * 0.75, 0, -Math.sin(a) * 0.75); }
    this.blossom = std(0xffb6d0, { flatShading: true, emissive: 0xff8ab8, emissiveIntensity: 0.35 });
    for (let k = 0; k < 16; k++) { const a = r() * TAU, rr = r() * 3.3; const c = add(tree, new THREE.IcosahedronGeometry(1.4 + r() * 1.0, 1), this.blossom, Math.sin(a) * rr, 7.6 + r() * 2.4, Math.cos(a) * rr); c.scale.y = 0.75; }
    const N = 900, slip = new THREE.PlaneGeometry(0.12, 0.42); slip.translate(0, -0.21, 0);
    this.slipMat = std(0xffffff, { side: THREE.DoubleSide, emissive: 0xfff0c0, emissiveIntensity: 0.2 });
    this.slips = new THREE.InstancedMesh(slip, this.slipMat, N); this.slips.frustumCulled = false; this.sl = [];
    for (let i = 0; i < N; i++) { const a = r() * TAU, rr = 1.2 + r() * 3.6; this.sl.push([Math.sin(a) * rr, 5.2 + r() * 3.2, Math.cos(a) * rr, r() * TAU]); }
    tree.add(this.slips); this.d = new THREE.Object3D();
    this.altar = new THREE.Vector3(0, 0, -6.5);
    sbox(g, M.wood, 3.4, 0.8, 1.4, 0, 0.4, -9.4); sbox(g, M.red, 3.6, 0.12, 1.6, 0, 0.86, -9.4);
    this.glow = new THREE.PointLight(0xffd090, 0, 40, 1.4); this.glow.position.set(5.5, 6, -1); g.add(this.glow);
  }
  update(t, atmo, o = {}) {
    this.sea.update(t, atmo); this.fallU.uTime.value = t;
    const d = this.d, wish = o.wish ?? 0;
    this.sl.forEach(([x, y, z, ph], i) => { d.position.set(x, y, z); d.rotation.set(Math.sin(t * 1.3 + ph) * 0.25, ph, Math.sin(t * 1.7 + ph) * 0.2); d.scale.setScalar(1); d.updateMatrix(); this.slips.setMatrixAt(i, d.matrix); });
    this.slips.instanceMatrix.needsUpdate = true; this.slipMat.emissiveIntensity = 0.2 + wish * 1.1; this.blossom.emissiveIntensity = 0.35 + wish * 0.5; this.glow.intensity = wish * 60;
    this.bellPivot.rotation.x = (o.bell ?? 0) * Math.sin(t * 5.5) * 0.22;
  }
}
