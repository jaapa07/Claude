import * as THREE from 'three';
import { rng } from '../timeline/util.js';
import { std, add, sbox, facade, signTex } from './neon_city.js';

// A Cidade Baixa de Neo-Kagami: um beco estreito sob o viaduto do trem, onde vivem os de máscara rachada.
// O beco corre ao longo de z (local -32..+32), largura 7 m (x ±3.5). Viaduto cruza em z = 0, y = 8.
// Ao fundo (-z), bem longe, a Torre do Silêncio.
export const LOW = new THREE.Vector3(0, 0, -520);
export const TOWER = new THREE.Vector3(0, 0, -790);

function shutterTex(seed) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d'), r = rng(seed);
  g.fillStyle = ['#3a3e46', '#4a3a34', '#343a40'][seed % 3]; g.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 6) { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, y, 128, 2); }
  for (let k = 0; k < 5; k++) { g.strokeStyle = ['#ff3aa8', '#3ae8ff', '#ffcc3a', '#f0f0f0'][(seed + k) % 4]; g.globalAlpha = 0.55; g.lineWidth = 3 + r() * 4; g.beginPath(); g.moveTo(r() * 128, 40 + r() * 80); for (let i = 0; i < 4; i++) g.lineTo(r() * 128, 40 + r() * 80); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export class LowerCity {
  constructor() {
    const g = (this.group = new THREE.Group()); g.position.copy(LOW); const r = rng(303);
    this.lights = [];
    const ground = add(g, new THREE.PlaneGeometry(14, 80).rotateX(-Math.PI / 2), std(0x15161c, { roughness: 0.18, metalness: 0.45 }), 0, 0.01, 0, false);
    // poças
    const pud = std(0x0a0c12, { roughness: 0.02, metalness: 0.9 });
    for (let k = 0; k < 9; k++) { const p = add(g, new THREE.CircleGeometry(0.6 + r() * 0.9, 20).rotateX(-Math.PI / 2), pud, (r() - 0.5) * 5, 0.02, -28 + k * 7 + r() * 3, false); p.scale.x = 1.4; }
    // fachadas dos dois lados
    const tints = ['#2a2228', '#22262a', '#2a2620', '#262230'];
    const signs = this.signMats = [];
    for (const side of [-1, 1]) for (let z = -32; z < 32; ) {
      const len = 5 + r() * 4, h = 8 + r() * 7, f = facade(Math.floor(r() * 99), tints[Math.floor(r() * 4)]);
      const map = f.map.clone(), em = f.emissiveMap.clone(); map.repeat.set(len / 8, h / 16); em.repeat.copy(map.repeat); map.needsUpdate = em.needsUpdate = true;
      const m = std(0xffffff, { map, emissiveMap: em, emissive: 0xffffff, emissiveIntensity: 0.7, roughness: 0.7 });
      sbox(g, m, 4, h, len - 0.2, side * 5.5, h / 2, z + len / 2);
      // loja térrea: porta de aço pichada + toldo
      const sh = add(g, new THREE.PlaneGeometry(len - 1.2, 2.6), std(0xffffff, { map: shutterTex(Math.floor(r() * 30)), roughness: 0.6, metalness: 0.3 }), side * 3.49, 1.3, z + len / 2, false); sh.rotation.y = -side * Math.PI / 2;
      if (r() < 0.6) { const aw = sbox(g, std([0x8a1a20, 0x1a4a6a, 0x6a5a1a][Math.floor(r() * 3)], { roughness: 0.9 }), 1.4, 0.08, len - 1.4, side * 2.85, 3.0, z + len / 2); aw.rotation.z = side * 0.25; }
      if (r() < 0.7) { const col = ['#ff3aa8', '#3ae8ff', '#b05aff', '#ffcc3a', '#ff5a3a'][Math.floor(r() * 5)];
        const sm = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: signTex(Math.floor(r() * 999), col), emissiveIntensity: 1.5 }); signs.push(sm);
        const sg = add(g, new THREE.PlaneGeometry(0.9, 3.2), sm, side * 3.2, 5.2 + r() * 2, z + 0.8 + r() * (len - 1.6), false); sg.rotation.y = Math.PI / 2 * (side > 0 ? -1 : 1) * 0 + (side > 0 ? 0 : Math.PI); sg.rotation.y = side > 0 ? -Math.PI / 2 + 1.57 : Math.PI / 2 - 1.57; }
      z += len;
    }
    // viaduto do trem
    const conc = std(0x2a2c32, { roughness: 0.85 });
    sbox(g, conc, 30, 1.2, 4, 0, 8.6, 0); for (const sx of [-1, 1]) sbox(g, conc, 0.8, 8, 0.8, sx * 2.9, 4, 0);
    sbox(g, std(0x1a1a20, { emissive: 0x3ae8ff, emissiveIntensity: 1.2 }), 30, 0.1, 0.1, 0, 8.0, 2.02, false);
    // varais de lanternas
    const lanM = new THREE.MeshStandardMaterial({ color: 0x2a0a08, emissive: 0xff5a2a, emissiveIntensity: 2.2 });
    for (let z = -26; z <= 26; z += 6.5) { const n = 7; for (let i = 0; i < n; i++) { const u = i / (n - 1), x = -3.4 + u * 6.8, y = 4.8 - Math.sin(u * Math.PI) * 0.55; const l = add(g, new THREE.SphereGeometry(0.16, 10, 8), lanM, x, y, z + Math.sin(i) * 0.2, false); l.scale.y = 1.25; } }
    for (const [x, y, z, c, i] of [[0, 4.2, -13, 0xff7a3a, 14], [0, 4.2, 6.5, 0xff7a3a, 14], [-2.8, 5, 19.5, 0xff3aa8, 10], [2.8, 5, -1.5, 0x3ae8ff, 10]]) { const L = new THREE.PointLight(c, i, 16, 1.5); L.position.set(x, y, z); g.add(L); this.lights.push(L); }
    // barraca de comida
    const wood = std(0x4a3424, { roughness: 0.9 });
    sbox(g, wood, 2.0, 1.0, 1.0, -2.3, 0.5, -6); sbox(g, std(0xb8a888), 2.3, 0.06, 1.5, -2.3, 2.3, -6); for (const s of [-1, 1]) sbox(g, wood, 0.08, 2.3, 0.08, -2.3 + s * 1.0, 1.15, -6.5);
    // abrigo dos rachados: lona, caixotes, cobertores
    const tarp = add(g, new THREE.PlaneGeometry(3, 2.4), std(0x3a5a6a, { roughness: 0.95, side: THREE.DoubleSide }), 2.4, 2.1, 8.5, false); tarp.rotation.set(-Math.PI / 2 + 0.35, 0, 0);
    for (const [x, z, s] of [[2.8, 7.4, 0.7], [1.6, 9.6, 0.6], [3.0, 10.2, 0.8], [-2.9, 14, 0.7], [-2.6, 15.1, 0.5], [2.9, -1.6, 0.7], [2.2, -2.6, 0.55]]) sbox(g, wood, s, s, s, x, s / 2, z);
    // canos de vapor
    for (const z of [-18, 12, 24]) add(g, new THREE.CylinderGeometry(0.15, 0.15, 10, 8), std(0x4a4a50, { metalness: 0.6, roughness: 0.4 }), -3.3, 5, z);
    // cartaz de procurado colado na parede
    this.poster = add(g, new THREE.PlaneGeometry(0.8, 1.2), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 }), 3.48, 1.9, 2.8, false); this.poster.rotation.y = -Math.PI / 2;
    // Torre do Silêncio (longe, além do fim do beco)
    const tw = (this.tower = new THREE.Group()); tw.position.copy(TOWER).sub(LOW); g.add(tw);
    sbox(tw, std(0x08080c, { roughness: 0.4, metalness: 0.7 }), 22, 240, 22, 0, 120, 0);
    const red = std(0x000000, { emissive: 0xff2a1a, emissiveIntensity: 3 });
    for (let y = 30; y < 240; y += 26) sbox(tw, red, 22.4, 0.5, 22.4, 0, y, 0, false);
    sbox(tw, red, 1.2, 30, 1.2, 0, 255, 0, false);
  }
  update(t) { this.signMats.forEach((m, i) => { m.emissiveIntensity = 1.5 * (((i * 5 + Math.floor(t * 4)) % 19 === 0) ? 0.2 : 1); }); }
}
