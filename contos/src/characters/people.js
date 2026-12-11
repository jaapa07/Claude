import * as THREE from 'three';
import { Actor, mesh } from './humanoid.js';
import { rng, TAU } from '../timeline/util.js';

// Elenco das três histórias, todos sobre o mesmo rig. Cada ficha de cores fica aqui e vale para o filme inteiro.
export const S = (r, w = 12, h = 9) => new THREE.SphereGeometry(r, w, h), B = (x, y, z) => new THREE.BoxGeometry(x, y, z), C = (a, b, h, s = 12, o = false) => new THREE.CylinderGeometry(a, b, h, s, 1, o);
export const grp = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };

export function patternTex(base, ink, kind, seed = 1) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, 256, 256); g.fillStyle = ink; g.strokeStyle = ink;
  if (kind === 'flowers') for (let i = 0; i < 22; i++) { const x = r() * 256, y = r() * 256, s = 6 + r() * 8; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; g.beginPath(); g.arc(x + Math.cos(a) * s * 0.7, y + Math.sin(a) * s * 0.7, s * 0.55, 0, TAU); g.fill(); } g.fillStyle = '#fff3c0'; g.beginPath(); g.arc(x, y, s * 0.35, 0, TAU); g.fill(); g.fillStyle = ink; }
  if (kind === 'waves') { g.lineWidth = 3; for (let y = 10; y < 256; y += 26) for (let x = 0; x < 256; x += 32) { g.beginPath(); g.arc(x + (y / 26 % 2) * 16, y, 14, Math.PI, TAU); g.stroke(); g.beginPath(); g.arc(x + (y / 26 % 2) * 16, y, 8, Math.PI, TAU); g.stroke(); } }
  if (kind === 'stripes') { for (let x = 0; x < 256; x += 18) g.fillRect(x, 0, 6, 256); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); return t;
}
export function hairCap(a, color, y = 0.185, coverage = 1.5) {
  const M = a.M('hair', color, { roughness: 0.55 });
  const cap = mesh(new THREE.SphereGeometry(0.2, 18, 12, 0, TAU, 0, coverage), M, 0, y, -0.014); cap.rotation.x = -0.5; a.j.head.add(cap); return M;
}
export function bangs(a, M, n = 6, y = 0.29, len = 0.12) { for (let i = 0; i < n; i++) { const f = mesh(new THREE.ConeGeometry(0.04, len, 5), M, (i - (n - 1) / 2) * 0.055, y - Math.abs(i - (n - 1) / 2) * 0.012, 0.15); f.rotation.set(2.75, 0, (i - (n - 1) / 2) * -0.2); a.j.head.add(f); } }
/** veste longa (quimono/vestido): saia em cone presa ao quadril que acompanha as pernas */
export function robe(a, mat, len = 0.75, r0 = 0.22, r1 = 0.36) {
  const skirt = mesh(C(r0, r1, len, 16), mat, 0, -len / 2 + 0.06, 0); skirt.scale.z = 0.82; a.j.hips.add(skirt); a.robe = skirt;
  a.hooks.push(() => { const l = a.j.legL.rotation.x, r = a.j.legR.rotation.x; skirt.rotation.x = (l + r) * 0.35; skirt.scale.x = 1 + Math.abs(l - r) * 0.25; });
  return skirt;
}
export function sleeves(a, mat, w = 0.12, l = 0.3) { for (const s of ['L', 'R']) { a.j['arm' + s].add(mesh(C(0.075, w, l, 10), mat, 0, -l / 2 + 0.02, 0)); const sl = mesh(C(0.08, w + 0.05, 0.2, 10), mat, 0, -0.1, -0.01); a.j['fore' + s].add(sl); } }
/** pose sentado sobre os calcanhares (seiza) */
export function seiza(a, k = 1) {
  a.set('legL', -1.55, 0, 0.05, k); a.set('legR', -1.55, 0, -0.05, k); a.set('shinL', 2.75, 0, 0, k); a.set('shinR', 2.75, 0, 0, k);
  a.set('footL', 0.4, 0, 0, k); a.set('footR', 0.4, 0, 0, k); a.body.position.y -= 0.62 * k * (a.body.scale.y);
  if (a.robe) a.robe.visible = k < 0.5;
  return a;
}
/** deitado de barriga para cima (sobre o futon) */
export function lying(a, k = 1) { a.root.rotation.x = -Math.PI / 2 * k; a.set('armL', 0, 0, 0.18, k); a.set('armR', 0, 0, -0.18, k); return a; }

// ------------------------------------------------------------ O Milésimo Dragão
export function makeHana() {
  const a = new Actor({ seed: 3, skin: 0xf6d2b4, hair: 0x101016, under: 0xe8a830, scale: 0.74, iris: 0x3a2410, shoe: 0xa83a2a });
  const j = a.j, M = a.M; a.j.head.scale.setScalar(1.18);
  const kim = M('kimono', 0xffffff, { map: patternTex('#e8a830', '#c8402a', 'flowers', 4), roughness: 0.8 }), obi = M('obi', 0xc8222e, { roughness: 0.6 });
  const top = mesh(C(0.24, 0.21, 0.42), kim, 0, 0.2, 0); top.scale.z = 0.78; j.chest.add(top);
  for (const sx of [1, -1]) { const col = mesh(B(0.05, 0.34, 0.02), M('collar', 0xfff2e0), 0.045 * sx, 0.25, 0.17); col.rotation.z = 0.32 * sx; j.chest.add(col); }
  sleeves(a, kim, 0.14, 0.3); robe(a, kim, 0.78, 0.21, 0.3);
  const ob = mesh(C(0.215, 0.215, 0.12, 14), obi, 0, 0.1, 0); ob.scale.z = 0.8; j.hips.add(ob);
  const bow = grp(j.hips, 0, 0.1, -0.18); for (const sx of [1, -1]) { const l = mesh(B(0.16, 0.1, 0.03), obi, 0.08 * sx, 0, 0); l.rotation.z = 0.35 * sx; bow.add(l); }
  const hm = hairCap(a, 0x101016); bangs(a, hm, 7, 0.3, 0.13);
  for (const sx of [1, -1]) {                                                    // maria-chiquinhas com fitas vermelhas
    const tie = grp(j.head, 0.17 * sx, 0.24, -0.06); tie.add(mesh(S(0.035, 8, 6), obi));
    let p = grp(tie, 0.02 * sx, -0.02, 0); for (let i = 0; i < 3; i++) { p.add(mesh(C(0.05 - i * 0.01, 0.04 - i * 0.01, 0.13, 7), hm, 0, -0.065, 0)); a.sway(p, 0.14, 1.4, i + sx, i ? 0.15 : 0.35 * sx, 'z'); p = grp(p, 0, -0.13, 0); }
    const rb = mesh(B(0.11, 0.05, 0.01), obi, 0.03 * sx, 0.01, 0); rb.rotation.z = 0.5 * sx; tie.add(rb);
  }
  return a;
}
export function makeGrandpa() {
  const a = new Actor({ seed: 5, skin: 0xe2bf9c, hair: 0xe8e8ee, under: 0x3a4a68, scale: 0.94, iris: 0x2a1a10, shoe: 0x2a2018, brow: 0xf0f0f4 });
  const j = a.j, M = a.M;
  const yuk = M('yukata', 0xffffff, { map: patternTex('#4a5a7a', '#3a4866', 'stripes', 2), roughness: 0.85 }), haori = M('haori', 0x2a2a34, { roughness: 0.8 });
  const top = mesh(C(0.245, 0.21, 0.42), yuk, 0, 0.2, 0); top.scale.z = 0.78; j.chest.add(top);
  const vest = mesh(C(0.255, 0.24, 0.4, 12, true), haori, 0, 0.19, -0.01); vest.scale.z = 0.82; vest.material.side = THREE.DoubleSide; j.chest.add(vest);
  sleeves(a, yuk, 0.13, 0.3); robe(a, yuk, 0.86, 0.22, 0.32);
  j.hips.add(mesh(C(0.218, 0.218, 0.08, 14), M('belt', 0x2a2420), 0, 0.1, 0));
  const white = hairCap(a, 0xe8e8ee, 0.17, 1.05);                                // calvo no topo, cabelo branco nas laterais
  for (const sx of [1, -1]) { const side = mesh(S(0.08, 8, 6), white, 0.15 * sx, 0.17, -0.06); side.scale.set(0.6, 1, 1.3); j.head.add(side); }
  const beard = mesh(new THREE.ConeGeometry(0.11, 0.32, 8), white, 0, -0.03, 0.12); beard.rotation.x = Math.PI + 0.25; j.head.add(beard); a.sway(beard, 0.06, 0.9, 2, Math.PI + 0.25, 'x');
  const must = mesh(B(0.14, 0.025, 0.03), white, 0, 0.105, 0.17); j.head.add(must);
  for (const sx of [1, -1]) { const w = mesh(B(0.045, 0.006, 0.006), M('wr', 0x9a7860), 0.11 * sx, 0.12, 0.165, false); w.rotation.z = -0.5 * sx; j.head.add(w); }
  for (let i = 0; i < 2; i++) j.head.add(mesh(B(0.1 - i * 0.02, 0.005, 0.006), a.mats.wr, 0, 0.3 + i * 0.02, 0.166 - i * 0.01, false));
  j.spine.rotation.x = 0; a.hunch = 0.18;
  a.hooks.push(() => { a.j.spine.rotation.x += a.hunch; a.j.head.rotation.x -= a.hunch * 0.6; });
  return a;
}

// ------------------------------------------------------------ O Farol no Fim do Mundo
export function makeTakeshi() {
  const a = new Actor({ seed: 6, skin: 0xd8b08c, hair: 0xdedee6, under: 0x2a3040, scale: 0.97, iris: 0x2a1a10, shoe: 0x1a1410, brow: 0xe8e8ee });
  const j = a.j, M = a.M, oil = M('oil', 0xf2c230, { roughness: 0.35, metalness: 0.05 });
  const coat = mesh(C(0.255, 0.22, 0.44), oil, 0, 0.2, 0); coat.scale.z = 0.8; j.chest.add(coat);
  for (let i = 0; i < 4; i++) j.chest.add(mesh(S(0.018, 6, 4), M('btn', 0x3a2a1a), 0.02, 0.33 - i * 0.09, 0.19));
  sleeves(a, oil, 0.1, 0.3); robe(a, oil, 0.7, 0.23, 0.31);
  for (const s of ['L', 'R']) a.j['shin' + s].add(mesh(C(0.08, 0.07, 0.3, 8), M('boot', 0x1a1a1e), 0, -0.28, 0));
  hairCap(a, 0xdedee6, 0.17, 1.2);
  const hat = grp(j.head, 0, 0.27, -0.02); hat.rotation.x = -0.15; a.hat = hat;                  // chapéu de chuva (sudoeste)
  hat.add(mesh(S(0.2, 14, 8), oil)); hat.children[0].scale.set(1, 0.62, 1.02);
  const brim = mesh(C(0.32, 0.36, 0.03, 18), oil, 0, -0.05, -0.04); brim.rotation.x = -0.12; hat.add(brim);
  const beard = mesh(S(0.12, 10, 8), a.mats.hair, 0, 0.02, 0.07); beard.scale.set(1.15, 1.1, 0.8); j.head.add(beard);
  j.head.add(mesh(B(0.13, 0.028, 0.03), a.mats.hair, 0, 0.105, 0.17));
  const scarf = mesh(C(0.1, 0.12, 0.08, 12), M('scarf', 0x2a4a7a), 0, 0.37, 0); j.chest.add(scarf);
  return a;
}
export function makeRen() {
  const a = new Actor({ seed: 7, skin: 0xf0c8a2, hair: 0x14141a, under: 0x1c2846, scale: 1.0, iris: 0x2a1a10, shoe: 0x1a1410 });
  const j = a.j, M = a.M, coat = M('coat', 0x1e2c58, { roughness: 0.7 }), gold = M('gold', 0xe2b04a, { metalness: 0.8, roughness: 0.3 });
  const top = mesh(C(0.25, 0.21, 0.44), coat, 0, 0.2, 0); top.scale.z = 0.8; j.chest.add(top);
  for (let r = 0; r < 3; r++) for (const sx of [1, -1]) j.chest.add(mesh(S(0.017, 6, 4), gold, 0.07 * sx, 0.32 - r * 0.09, 0.18));
  sleeves(a, coat, 0.085, 0.3); robe(a, coat, 0.42, 0.23, 0.28);
  const scarf = mesh(C(0.1, 0.12, 0.09, 12), M('scarf', 0xb8222e), 0, 0.37, 0); j.chest.add(scarf);
  const tail = grp(j.chest, 0.08, 0.36, -0.12); tail.add(mesh(B(0.07, 0.34, 0.015), a.mats.scarf, 0, -0.17, 0)); a.sway(tail, 0.25, 1.6, 3, 0.4);
  const hm = hairCap(a, 0x14141a); bangs(a, hm, 5, 0.3, 0.14);
  const r = rng(12); for (let i = 0; i < 9; i++) { const th = r() * TAU, sp = grp(j.head, Math.sin(th) * 0.15, 0.32, Math.cos(th) * 0.13 - 0.02); sp.add(mesh(new THREE.ConeGeometry(0.04, 0.12, 5), hm, 0, 0.04, 0)); sp.rotation.set(Math.cos(th) * 0.8, 0, -Math.sin(th) * 0.8); }
  return a;
}

// ------------------------------------------------------------ O Reino Dentro da Gota
export function makeMei() {
  const a = new Actor({ seed: 8, skin: 0xf8dcc4, hair: 0x2a1a30, under: 0xeaf6ff, scale: 0.86, iris: 0x2a5a8a, shoe: 0xbfe8ff });
  const j = a.j, M = a.M; a.j.head.scale.setScalar(1.08);
  const dress = M('dress', 0xffffff, { map: patternTex('#eaf6ff', '#5ab8e0', 'waves', 3), roughness: 0.6 }), aqua = M('aqua', 0x3ac0d8, { roughness: 0.5 });
  const top = mesh(C(0.23, 0.19, 0.42), dress, 0, 0.2, 0); top.scale.z = 0.78; j.chest.add(top);
  sleeves(a, dress, 0.12, 0.3); robe(a, dress, 0.86, 0.2, 0.42);
  j.hips.add(mesh(C(0.205, 0.205, 0.08, 14), aqua, 0, 0.1, 0));
  // capa
  const cape = grp(j.chest, 0, 0.36, -0.16); for (let i = 0; i < 3; i++) { const p = grp(cape, (i - 1) * 0.12, 0, 0); p.rotation.z = (i - 1) * -0.08; p.add(mesh(B(0.13, 0.95, 0.012), M('cape', 0x48d0e8, { side: THREE.DoubleSide, roughness: 0.4, transparent: true, opacity: 0.85 }), 0, -0.47, 0)); a.sway(p, 0.12, 1.1, i * 1.7, 0.18); }
  const hm = hairCap(a, 0x2a1a30); bangs(a, hm, 6, 0.3, 0.12);
  const bun = mesh(S(0.11, 12, 10), hm, 0, 0.4, -0.06); j.head.add(bun);
  j.head.add(mesh(S(0.035, 10, 8), M('pearl', 0xf6f0ff, { roughness: 0.15, metalness: 0.3, emissive: 0x9ad0ff, emissiveIntensity: 0.4 }), 0.08, 0.44, -0.02));
  const tiara = mesh(new THREE.TorusGeometry(0.17, 0.012, 6, 24, Math.PI), M('tiara', 0xbfefff, { metalness: 0.8, roughness: 0.2, emissive: 0x3ac0d8, emissiveIntensity: 0.6 }), 0, 0.27, 0.02); tiara.rotation.x = -0.35; j.head.add(tiara);
  for (const sx of [1, -1]) { const lock = grp(j.head, 0.17 * sx, 0.2, 0.06); lock.add(mesh(C(0.025, 0.012, 0.24, 6), hm, 0, -0.12, 0)); a.sway(lock, 0.1, 1.2, sx, 0.05); }
  a.glow = new THREE.PointLight(0x9ae8ff, 0.4, 3, 2); a.glow.position.set(0, 1.4, 0.4); a.body.add(a.glow);
  return a;
}
export function makeYui() {
  const a = new Actor({ seed: 9, skin: 0xe8c09a, hair: 0x2a1a12, under: 0xc86a3a, scale: 0.66, iris: 0x2a1a10, shoe: 0x6a4a30 });
  const j = a.j, M = a.M; a.j.head.scale.setScalar(1.2);
  const kim = M('kimono', 0xffffff, { map: patternTex('#c86a3a', '#e8a050', 'stripes', 5), roughness: 0.85 });
  const top = mesh(C(0.245, 0.22, 0.42), kim, 0, 0.2, 0); top.scale.z = 0.8; j.chest.add(top);
  sleeves(a, kim, 0.12, 0.3); robe(a, kim, 0.62, 0.21, 0.29);
  j.hips.add(mesh(C(0.215, 0.215, 0.08, 14), M('obi', 0x6a8a3a), 0, 0.1, 0));
  const hm = hairCap(a, 0x2a1a12, 0.18, 1.75); bangs(a, hm, 7, 0.29, 0.12);              // cabelo chanel
  return a;
}

// ------------------------------------------------------------ O Garoto da Raposa de Fogo
function amulet(M) {                                                            // cordão vermelho com conta de jade
  const g = new THREE.Group(); g.add(mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 16), M('cord', 0xc0202a), 0, 0, 0)); g.children[0].rotation.x = Math.PI / 2;
  g.add(mesh(S(0.028, 8, 6), M('jade', 0x3ac08a, { roughness: 0.2, emissive: 0x1a8a5a, emissiveIntensity: 0.5 }), 0, 0, 0.065)); return g;
}
export function makeKaito() {
  const a = new Actor({ seed: 11, skin: 0xf2c8a0, hair: 0x8a1a22, under: 0x1e2530, scale: 0.8, iris: 0x6a3a12, shoe: 0x2a2a30, brow: 0x5a1016 });
  const j = a.j, M = a.M; j.head.scale.setScalar(1.15);
  const jk = M('jacket', 0x2c4656, { roughness: 0.75 }), trim = M('trim', 0xd8d2c0);
  const top = mesh(C(0.245, 0.215, 0.44), jk, 0, 0.2, 0); top.scale.z = 0.78; j.chest.add(top);
  j.chest.add(mesh(B(0.03, 0.4, 0.02), trim, 0.03, 0.2, 0.175));
  for (const s of ['L', 'R']) { j['arm' + s].add(mesh(C(0.08, 0.075, 0.28, 10), jk, 0, -0.13, 0)); j['shin' + s].add(mesh(C(0.078, 0.062, 0.26, 8), M('wrap', 0xe8e4da), 0, -0.24, 0)); j['fore' + s].add(mesh(C(0.06, 0.055, 0.12, 8), a.mats.wrap ?? M('wrap', 0xe8e4da), 0, -0.22, 0)); }
  j.hips.add(mesh(C(0.205, 0.205, 0.07, 14), M('belt', 0x6a4a2a), 0, 0.1, 0));
  // cachecol cinza com pontas longas
  const scarf = M('scarf', 0x8a929c, { roughness: 0.85 }); j.chest.add(mesh(C(0.11, 0.13, 0.1, 12), scarf, 0, 0.37, 0));
  for (const sx of [1, -1]) { const tail = grp(j.chest, 0.07 * sx, 0.36, -0.12); tail.add(mesh(B(0.08, 0.42, 0.015), scarf, 0, -0.21, 0)); a.sway(tail, 0.22, 1.5, sx * 2, 0.45); }
  // cabelo espetado
  const hm = hairCap(a, 0x8a1a22, 0.19, 1.45); bangs(a, hm, 6, 0.3, 0.15);
  const r = rng(41); for (let i = 0; i < 14; i++) { const th = (i / 14) * TAU + r() * 0.3, up = 0.55 + r() * 0.5; if (Math.cos(th) > 0.75) continue; const sp = grp(j.head, Math.sin(th) * 0.15, 0.3, Math.cos(th) * 0.14 - 0.03); sp.add(mesh(new THREE.ConeGeometry(0.055, 0.2 + r() * 0.08, 5), hm, 0, 0.08, 0)); sp.rotation.set(-Math.cos(th) * up - 0.3, 0, -Math.sin(th) * up); }
  a.amulet = amulet(M); a.amulet.position.set(0, -0.12, 0); j.foreL.add(a.amulet); a.amulet.visible = false;
  a.fireEyes = (k) => { const m = a.mats.iris; m.emissive.setHex(0xffa020); m.emissiveIntensity = k * 2.5; m.color.setHex(k > 0.5 ? 0xffc040 : 0x6a3a12); };
  a.scroll = null;
  return a;
}
export function makeHiro() {
  const a = new Actor({ seed: 12, skin: 0xe4b892, hair: 0x18141a, under: 0x2a2a34, scale: 1.0, iris: 0x2a1a10, shoe: 0x1a1410 });
  const j = a.j, M = a.M, hao = M('haori', 0x3c5c7c, { roughness: 0.75 }), wht = M('white', 0xe8e6e0), hak = M('hakama', 0x2a2c36);
  const top = mesh(C(0.255, 0.22, 0.44), hao, 0, 0.2, 0); top.scale.z = 0.8; j.chest.add(top);
  for (const sx of [1, -1]) { const col = mesh(B(0.045, 0.36, 0.02), wht, 0.05 * sx, 0.24, 0.18); col.rotation.z = 0.3 * sx; j.chest.add(col); }
  sleeves(a, hao, 0.13, 0.3); robe(a, hak, 0.82, 0.22, 0.34);
  j.hips.add(mesh(C(0.215, 0.215, 0.08, 14), M('obi', 0x1a1a22), 0, 0.1, 0));
  const hm = hairCap(a, 0x18141a, 0.18, 1.3); j.head.add(mesh(S(0.07, 10, 8), hm, 0, 0.42, -0.06)); j.head.add(mesh(C(0.03, 0.03, 0.06, 8), M('tie', 0xc0202a), 0, 0.37, -0.06));
  a.amulet = amulet(M); a.amulet.position.set(0, -0.12, 0); j.foreL.add(a.amulet);
  return a;
}
export function makeGensai() {
  const a = new Actor({ seed: 13, skin: 0xdccab8, hair: 0xe8e8ee, under: 0x16121e, scale: 1.06, iris: 0xc01818, shoe: 0x0e0c12, brow: 0xd0d0d8 });
  const j = a.j, M = a.M, cloak = M('cloak', 0x1c1628, { roughness: 0.6 }), red = M('red', 0x8a1420);
  const top = mesh(C(0.27, 0.22, 0.46), cloak, 0, 0.2, 0); top.scale.z = 0.8; j.chest.add(top);
  sleeves(a, cloak, 0.14, 0.3); robe(a, cloak, 0.9, 0.23, 0.4);
  j.hips.add(mesh(C(0.215, 0.215, 0.07, 14), red, 0, 0.1, 0));
  for (const sx of [1, -1]) { const sh = mesh(B(0.16, 0.06, 0.24), M('pad', 0x2a2236, { metalness: 0.4 }), 0.24 * sx, 0.42, 0); sh.rotation.z = -0.3 * sx; j.chest.add(sh); }
  const hm = hairCap(a, 0xe8e8ee, 0.18, 1.35); bangs(a, hm, 5, 0.3, 0.16);
  const back = grp(j.head, 0, 0.26, -0.13); back.add(mesh(B(0.3, 0.62, 0.04), hm, 0, -0.3, 0)); a.sway(back, 0.08, 0.9, 1, 0.12);
  const cape = grp(j.chest, 0, 0.38, -0.17); cape.add(mesh(B(0.5, 1.2, 0.02), M('cape', 0x120e1a, { side: THREE.DoubleSide }), 0, -0.6, 0)); a.sway(cape, 0.1, 1.0, 2, 0.15);
  return a;
}
export function makeVillager(i) {
  const cols = [0x7a5a3a, 0x4a6a5a, 0x6a4a6a, 0x5a5a7a, 0x8a6a4a, 0x4a5a3a];
  const old = i % 3 === 2;
  const a = new Actor({ seed: 60 + i, skin: [0xe8c09a, 0xd8a880, 0xf0cca8][i % 3], hair: old ? 0xb8b8c0 : 0x1a1614, under: 0x2a2620, scale: 0.92 + (i % 4) * 0.03, shoe: 0x3a2a1a });
  const j = a.j, M = a.M, kim = M('kimono', cols[i % cols.length], { roughness: 0.85 });
  const top = mesh(C(0.25, 0.22, 0.44), kim, 0, 0.2, 0); top.scale.z = 0.8; j.chest.add(top);
  sleeves(a, kim, 0.12, 0.3); robe(a, kim, 0.78, 0.22, 0.33);
  j.hips.add(mesh(C(0.215, 0.215, 0.08, 14), M('obi', 0x2a2420), 0, 0.1, 0));
  hairCap(a, a.style.hair, 0.18, 1.3); if (i % 2) j.head.add(mesh(S(0.07, 8, 6), a.mats.hair, 0, 0.41, -0.05));
  if (i % 4 === 3) { const hat = mesh(new THREE.ConeGeometry(0.36, 0.16, 14), M('straw', 0xc8a868), 0, 0.42, 0); j.head.add(hat); }
  if (old) j.spine.rotation.x = 0.2;
  return a;
}
