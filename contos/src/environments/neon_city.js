import * as THREE from 'three';
import { rng, TAU } from '../timeline/util.js';
import { makeHouse, makeTorii, makeLantern, houseMats } from './village.js';

// Neo-Kagami: grade de torres com janelas acesas, letreiros de néon, trem elevado, o prédio do Kaito
// (telhado em ROOF), o prédio vizinho (NEXT) e a praça do templo da Cerimônia (TEMPLE). Torre da Guarda em HQ.
export const ROOF = new THREE.Vector3(0, 14.3, 0);
export const NEXT = new THREE.Vector3(0, 22.3, -30);
export const TEMPLE = new THREE.Vector3(0, 0, 100);
export const HQ = new THREE.Vector3(62, 0, -64);
export const TRAIN_Z = -15, TRAIN_Y = 9;
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });
const add = (p, geo, mat, x = 0, y = 0, z = 0, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; p.add(m); return m; };
const BOX = new THREE.BoxGeometry(1, 1, 1);
const sbox = (p, m, sx, sy, sz, x, y, z, cast = true) => { const b = add(p, BOX, m, x, y, z, cast); b.scale.set(sx, sy, sz); return b; };

function facade(seed, tint) {
  const c = document.createElement('canvas'), e = document.createElement('canvas'); c.width = e.width = 128; c.height = e.height = 256;
  const g = c.getContext('2d'), h = e.getContext('2d'), r = rng(seed);
  g.fillStyle = tint; g.fillRect(0, 0, 128, 256); h.fillStyle = '#000'; h.fillRect(0, 0, 128, 256);
  for (let y = 4; y < 256; y += 12) for (let x = 4; x < 128; x += 10) {
    g.fillStyle = '#0c0e16'; g.fillRect(x, y, 7, 8);
    if (r() < 0.38) { const warm = r() < 0.6; h.fillStyle = warm ? `rgba(255,${190 + r() * 40 | 0},${110 + r() * 60 | 0},1)` : `rgba(${120 + r() * 60 | 0},${200 + r() * 40 | 0},255,1)`; h.fillRect(x, y, 7, 8); g.fillStyle = '#3a3a44'; g.fillRect(x, y, 7, 8); }
  }
  if (r() < 0.5) { const col = ['#ff3aa8', '#3ae8ff', '#b05aff', '#ffcc3a'][seed % 4]; h.fillStyle = col; h.fillRect(r() < 0.5 ? 0 : 124, 0, 4, 256); }
  const mk = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; return t; };
  return { map: mk(c), emissiveMap: mk(e) };
}
function signTex(seed, color) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d'), r = rng(seed);
  g.fillStyle = '#05040a'; g.fillRect(0, 0, 64, 256); g.strokeStyle = color; g.lineWidth = 5; g.lineCap = 'round'; g.shadowColor = color; g.shadowBlur = 8;
  g.strokeRect(4, 4, 56, 248);
  for (let k = 0; k < 4; k++) { const y0 = 20 + k * 58; for (let s = 0; s < 4; s++) { g.beginPath(); const x1 = 14 + r() * 36, y1 = y0 + r() * 40, horiz = r() < 0.5; g.moveTo(x1, y1); g.lineTo(horiz ? x1 + 10 + r() * 20 : x1 + (r() - 0.5) * 10, horiz ? y1 + (r() - 0.5) * 6 : y1 + 12 + r() * 20); g.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export class NeonCity {
  /** opts.heights: { 'gx,gz': altura do teto onde se pisa } (sobrepõe a altura sorteada) */
  constructor(opts = {}) {
    const g = (this.group = new THREE.Group()); const r = rng(808); this.roofs = {};
    this.groundMat = std(0x14151c, { roughness: 0.28, metalness: 0.35 });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2), this.groundMat); ground.receiveShadow = true; g.add(ground);
    // faixas de rua
    const lineM = std(0x6a6a50, { emissive: 0x2a2a18, emissiveIntensity: 0.4 });
    for (let k = -6; k <= 6; k++) { sbox(g, lineM, 0.25, 0.02, 400, k * 30 + 15, 0.01, 0, false); sbox(g, lineM, 400, 0.02, 0.25, 0, 0.01, k * 30 + 15, false); }
    // torres
    this.towerMats = []; this.signMats = [];
    const tints = ['#1c1e2a', '#22202a', '#1a2026', '#26222a', '#181a22'];
    const fac = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => facade(i * 13 + 1, tints[i % tints.length]));
    for (let gx = -7; gx <= 7; gx++) for (let gz = -7; gz <= 7; gz++) {
      const cx = gx * 30, cz = gz * 30;
      if (Math.abs(gx) <= 1 && gz >= 2 && gz <= 4) continue;                                   // praça do templo
      if (gx === 2 && gz === -2) continue;                                                     // torre da Guarda
      let h = 18 + Math.pow(r(), 1.6) * 90 * (1 + Math.max(0, 4 - Math.hypot(gx, gz)) * 0.05);
      if (gx === 0 && gz === 0) h = ROOF.y - 0.5; if (gx === 0 && gz === -1) h = NEXT.y - 0.5; if (gx === 1 && gz === 0) h = 10; if (gx === -1 && gz === 0) h = 18; if (gx === 0 && gz === 1) h = 12;
      const hk = opts.heights?.[gx + ',' + gz]; if (hk != null) h = hk - 0.5;
      const w = 16 + r() * 5, d = 16 + r() * 5, f = fac[(((gx * 7 + gz * 3) % fac.length) + fac.length) % fac.length];
      const map = f.map.clone(), em = f.emissiveMap.clone(); map.repeat.set(w / 8, h / 16); em.repeat.copy(map.repeat); map.needsUpdate = em.needsUpdate = true;
      const m = std(0xffffff, { map, emissiveMap: em, emissive: 0xffffff, emissiveIntensity: 1, roughness: 0.6, metalness: 0.2 }); this.towerMats.push(m);
      sbox(g, m, w, h, d, cx, h / 2, cz);
      this.roofs[gx + ',' + gz] = { x: cx, z: cz, w, d, y: h + 0.5 };
      sbox(g, std(0x22242c), w + 0.6, 0.5, d + 0.6, cx, h + 0.25, cz);
      if (r() < 0.55 && !(gx === 0 && gz === 0)) {                                             // letreiro vertical
        const col = ['#ff3aa8', '#3ae8ff', '#b05aff', '#ffcc3a', '#ff5a3a'][(gx + gz + 20) % 5];
        const sm = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: signTex(gx * 31 + gz, col), emissiveIntensity: 1.4 }); this.signMats.push(sm);
        const sh = 6 + r() * 8, side = r() < 0.5 ? 1 : -1, sg = add(g, new THREE.PlaneGeometry(1.8, sh), sm, cx + side * (w / 2 + 0.05), Math.min(h - sh / 2 - 1, 8 + r() * 20), cz + (r() - 0.5) * d * 0.6, false); sg.rotation.y = side * Math.PI / 2;
      }
    }
    // ---- telhado do Kaito (prédio 0,0)
    const roofM = std(0x3a3c44, { roughness: 0.7 }), metal = std(0x6a6e78, { metalness: 0.6, roughness: 0.4 }), rust = std(0x7a4a2a);
    for (const [sx, sz, lx, lz] of [[0, 1, 18, 0.4], [0, -1, 18, 0.4], [1, 0, 0.4, 18], [-1, 0, 0.4, 18]]) sbox(g, roofM, lx, 0.9, lz, sx * 9, ROOF.y + 0.45, sz * 9);
    const tank = add(g, new THREE.CylinderGeometry(1.4, 1.4, 2.4, 14), rust, -5.5, ROOF.y + 3.1, -5.5); for (let k = 0; k < 4; k++) sbox(g, metal, 0.15, 1.9, 0.15, -5.5 + (k % 2 ? 1 : -1) * 1, ROOF.y + 0.95, -5.5 + (k > 1 ? 1 : -1) * 1);
    for (let k = 0; k < 3; k++) sbox(g, metal, 1.6, 1.1, 1.2, 5 - k * 2.2, ROOF.y + 0.55, -6.5);
    add(g, new THREE.CylinderGeometry(0.05, 0.05, 7, 5), metal, 6.5, ROOF.y + 3.5, 6.5); this.antennaLight = add(g, new THREE.SphereGeometry(0.15, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff2a2a, toneMapped: false }), 6.5, ROOF.y + 7, 6.5, false);
    sbox(g, std(0x2a2c34), 2.4, 2.6, 2.4, 6, ROOF.y + 1.3, -1);                              // casinha da escada
    // telhado do prédio vizinho
    for (const [sx, sz, lx, lz] of [[0, 1, 18, 0.4], [1, 0, 0.4, 18], [-1, 0, 0.4, 18]]) sbox(g, roofM, lx, 0.9, lz, sx * 9, NEXT.y + 0.45, NEXT.z + sz * 9);
    // ---- trem elevado
    const railM = std(0x2a2c34, { metalness: 0.4 });
    sbox(g, railM, 900, 0.6, 3.2, 0, TRAIN_Y, TRAIN_Z); for (let x = -440; x <= 440; x += 24) sbox(g, railM, 0.8, TRAIN_Y, 0.8, x, TRAIN_Y / 2, TRAIN_Z);
    this.train = new THREE.Group(); g.add(this.train);
    const carM = std(0xd8dce4, { metalness: 0.5, roughness: 0.35 }), winM = std(0x000000, { emissive: 0xfff0d0, emissiveIntensity: 1.2 }), stripe = std(0x000000, { emissive: 0xff3aa8, emissiveIntensity: 1.6 });
    for (let k = 0; k < 6; k++) { const car = new THREE.Group(); car.position.x = k * 15.5; this.train.add(car); sbox(car, carM, 15, 3, 2.8, 0, 1.9, 0); sbox(car, winM, 13.5, 0.9, 2.84, 0, 2.3, 0, false); sbox(car, stripe, 15, 0.12, 2.86, 0, 1.4, 0, false); }
    this.train.position.set(0, TRAIN_Y + 0.3, TRAIN_Z);
    // ---- praça do templo (Cerimônia)
    const T = (this.temple = new THREE.Group()); T.position.copy(TEMPLE); g.add(T); const HM = houseMats();
    sbox(T, std(0x8a8680, { roughness: 0.9 }), 80, 0.3, 80, 0, 0.15, 0); const tor = makeTorii(HM); tor.scale.setScalar(2.2); tor.position.set(0, 0.3, -22); T.add(tor);
    const hall = makeHouse(14, 10, 5.5, HM, 2); hall.position.set(0, 0.3, 18); hall.rotation.y = Math.PI; T.add(hall);
    sbox(T, std(0x5a4a3a), 10, 0.8, 6, 0, 0.7, 9);                                            // palco
    for (const sx of [-1, 1]) for (let k = 0; k < 6; k++) { const l = makeLantern(HM); l.position.set(sx * 7, 0.3, -16 + k * 5); l.scale.setScalar(1.4); T.add(l); }
    this.paper = HM.paper;
    // ---- torre da Guarda
    const hq = (this.hq = new THREE.Group()); hq.position.copy(HQ); g.add(hq);
    sbox(hq, std(0x101218, { metalness: 0.6, roughness: 0.3 }), 18, 130, 18, 0, 65, 0); const bl = std(0x000000, { emissive: 0x3aa8ff, emissiveIntensity: 2 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) sbox(hq, bl, 0.3, 130, 0.3, sx * 9.05, 65, sz * 9.05, false);
    for (let y = 20; y < 130; y += 22) sbox(hq, bl, 18.3, 0.25, 18.3, 0, y, 0, false);
  }
  /** night 0..1 (luzes), t para o trem e o piscar dos letreiros */
  update(t, night = 1) {
    for (const m of this.towerMats) m.emissiveIntensity = 0.12 + night * 1.0;
    this.signMats.forEach((m, i) => { m.emissiveIntensity = (0.3 + night * 1.4) * (((i * 7 + Math.floor(t * 3)) % 23 === 0) ? 0.25 : 1); });
    this.train.position.x = ((t * 22) % 700) - 350 - 46;
    this.antennaLight.visible = Math.floor(t * 1.2) % 2 === 0;
    this.paper.emissiveIntensity = 0.3 + night * 0.8;
  }
}
export { std, add, sbox, facade, signTex };
