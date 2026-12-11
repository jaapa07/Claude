import * as THREE from 'three';
import { Actor, mesh } from './humanoid.js';
import { rng, TAU } from '../timeline/util.js';
import { S, B, C, grp, hairCap, bangs, robe, sleeves, makeKaito } from './people.js';
import { makeMask, ghostMaterial } from './masks.js';
import { makeKatana } from './cast.js';

// Elenco de "Máscara em Branco". Cada personagem já sai com a sua máscara (a.mask).

/** Kaito com a máscara em branco (marks = marcas conquistadas até o episódio). */
export function makeKaitoM(marks = []) {
  const a = makeKaito(); a.mask = makeMask(a, { kind: 'blank', seed: 5, marks }); a.mask.glow(0.0); a.mask.wear('side');
  return a;
}
export function makeSora() {
  const a = new Actor({ seed: 21, skin: 0xf0c49c, hair: 0x14141c, under: 0x1a1e2a, scale: 1.0, iris: 0x2a1a10, shoe: 0x101014 });
  const j = a.j, M = a.M, coat = M('coat', 0xeef0f4, { roughness: 0.6 }), trim = M('trim', 0x1e3a7a);
  const top = mesh(C(0.255, 0.22, 0.44), coat, 0, 0.2, 0); top.scale.z = 0.8; j.chest.add(top);
  for (const sx of [1, -1]) { const col = mesh(B(0.05, 0.4, 0.02), trim, 0.06 * sx, 0.22, 0.18); col.rotation.z = 0.25 * sx; j.chest.add(col); }
  sleeves(a, coat, 0.1, 0.3); robe(a, coat, 0.62, 0.22, 0.32);
  j.hips.add(mesh(C(0.215, 0.215, 0.07, 14), trim, 0, 0.1, 0));
  j.armL.add(mesh(C(0.085, 0.085, 0.08, 10), M('band', 0x2a8ad8, { emissive: 0x1a5ab8, emissiveIntensity: 0.6 }), 0, -0.1, 0));
  const hm = hairCap(a, 0x14141c, 0.19, 1.4); bangs(a, hm, 5, 0.3, 0.13);
  const r = rng(22); for (let i = 0; i < 8; i++) { const th = Math.PI + (i / 7 - 0.5) * 2.2; const sp = grp(j.head, Math.sin(th) * 0.13, 0.3, Math.cos(th) * 0.13); sp.add(mesh(new THREE.ConeGeometry(0.045, 0.16, 5), hm, 0, 0.06, 0)); sp.rotation.set(-Math.cos(th) * 0.9, 0, -Math.sin(th) * 0.9); }
  a.mask = makeMask(a, { kind: 'tiger', seed: 9, ears: true, crack: 0.6, paintOver: true }); a.mask.glow(0); a.mask.wear('side');
  return a;
}
export function makeGoda() {
  const a = new Actor({ seed: 23, skin: 0xd8a880, hair: 0x2a2a30, under: 0x14141a, scale: 1.12, iris: 0x2a1a10, shoe: 0x0e0e12 });
  const j = a.j, M = a.M, arm = M('armor', 0x1c1c24, { metalness: 0.6, roughness: 0.35 }), gold = M('gold', 0xc89a2a, { metalness: 0.85, roughness: 0.3 });
  const top = mesh(C(0.29, 0.24, 0.46), arm, 0, 0.2, 0); top.scale.z = 0.82; j.chest.add(top);
  for (const sx of [1, -1]) { const sh = mesh(B(0.2, 0.08, 0.28), gold, 0.27 * sx, 0.43, 0); sh.rotation.z = -0.35 * sx; j.chest.add(sh); }
  j.chest.add(mesh(B(0.16, 0.16, 0.02), gold, 0, 0.28, 0.2));
  sleeves(a, arm, 0.11, 0.3); robe(a, arm, 0.72, 0.24, 0.36);
  const cape = grp(j.chest, 0, 0.42, -0.19); cape.add(mesh(B(0.6, 1.35, 0.02), M('cape', 0x7a1414, { side: THREE.DoubleSide }), 0, -0.67, 0)); a.sway(cape, 0.08, 0.8, 1, 0.12);
  hairCap(a, 0x2a2a30, 0.18, 1.2);
  a.mask = makeMask(a, { kind: 'goda', seed: 11, horns: true }); a.mask.glow(0.2);
  return a;
}
export function makeYume() {
  const a = new Actor({ seed: 24, skin: 0xf4d2b8, hair: 0x2a1438, under: 0x221a2e, scale: 0.82, iris: 0x6a2a8a, shoe: 0x1a1420 });
  const j = a.j, M = a.M; j.head.scale.setScalar(1.12);
  const hood = M('hoodie', 0x3a2a52, { roughness: 0.8 }), scarf = M('scarf', 0xc8202a);
  const top = mesh(C(0.235, 0.205, 0.44), hood, 0, 0.2, 0); top.scale.z = 0.78; j.chest.add(top);
  for (const s of ['L', 'R']) j['arm' + s].add(mesh(C(0.075, 0.07, 0.28, 10), hood, 0, -0.13, 0));
  j.hips.add(mesh(C(0.21, 0.25, 0.22, 12), M('skirt', 0x1a1622), 0, -0.04, 0));
  j.chest.add(mesh(C(0.11, 0.13, 0.1, 12), scarf, 0, 0.37, 0)); const tail = grp(j.chest, -0.08, 0.36, -0.12); tail.add(mesh(B(0.08, 0.5, 0.015), scarf, 0, -0.25, 0)); a.sway(tail, 0.25, 1.4, 4, 0.45);
  const hm = hairCap(a, 0x2a1438, 0.18, 1.75); bangs(a, hm, 7, 0.29, 0.13);
  const lock = grp(j.head, 0.16, 0.2, 0.05); lock.add(mesh(C(0.03, 0.015, 0.3, 6), hm, 0, -0.15, 0)); a.sway(lock, 0.1, 1.2, 1, 0.05);
  a.mask = makeMask(a, { kind: 'fox', seed: 13, ears: true, crack: 0.35 }); a.mask.glow(0.25); a.mask.wear('side');
  return a;
}
export function makeHaru() {
  const a = new Actor({ seed: 25, skin: 0xf2cca8, hair: 0x1a1218, under: 0x8aa8c8, scale: 0.92, iris: 0x3a2410, shoe: 0x6a5a4a });
  const j = a.j, M = a.M, kim = M('kimono', 0x8aa8c8, { roughness: 0.8 });
  const top = mesh(C(0.24, 0.21, 0.42), kim, 0, 0.2, 0); top.scale.z = 0.78; j.chest.add(top);
  sleeves(a, kim, 0.13, 0.3); robe(a, kim, 0.8, 0.21, 0.32); j.hips.add(mesh(C(0.21, 0.21, 0.1, 14), M('obi', 0xe8d8b0), 0, 0.1, 0));
  const hm = hairCap(a, 0x1a1218, 0.18, 1.5); j.head.add(mesh(S(0.09, 10, 8), hm, 0, 0.36, -0.12));
  a.mask = makeMask(a, { kind: 'civ', seed: 1 }); a.mask.glow(0); a.mask.wear('side');
  return a;
}
export function makeGuard(i) {
  const a = new Actor({ seed: 40 + i, skin: 0xe0b890, hair: 0x14141a, under: 0x1a1e26, scale: 1.0 + (i % 3) * 0.03, shoe: 0x0e0e12 });
  const j = a.j, M = a.M, plate = M('plate', 0x3a4250, { metalness: 0.55, roughness: 0.4 }), blue = M('blue', 0x2a8ad8, { emissive: 0x1a6ad8, emissiveIntensity: 0.8 });
  const top = mesh(C(0.26, 0.22, 0.44), plate, 0, 0.2, 0); top.scale.z = 0.8; j.chest.add(top); j.chest.add(mesh(B(0.3, 0.02, 0.02), blue, 0, 0.3, 0.19));
  for (const sx of [1, -1]) { const sh = mesh(B(0.16, 0.07, 0.24), plate, 0.26 * sx, 0.42, 0); sh.rotation.z = -0.3 * sx; j.chest.add(sh); }
  sleeves(a, M('sl', 0x1a1e26), 0.08, 0.3); robe(a, M('coat', 0x1e2430), 0.5, 0.22, 0.3);
  hairCap(a, 0x14141a, 0.18, 1.2);
  const spear = new THREE.Group(); spear.add(mesh(C(0.018, 0.018, 1.9, 6), M('shaft', 0x1a1a1e), 0, 0.5, 0)); spear.add(mesh(new THREE.ConeGeometry(0.04, 0.3, 4), blue, 0, 1.6, 0)); j.handR.add(spear); spear.rotation.x = 0.1; a.spear = spear;
  a.mask = makeMask(a, { kind: 'guard', seed: 20 + i }); a.mask.glow(1);
  return a;
}
export function makeCivilian(i) {
  const cols = [0x7a5a3a, 0x4a6a5a, 0x6a4a6a, 0x5a5a7a, 0x8a6a4a, 0x4a5a3a, 0x8a4a3a, 0x3a5a7a];
  const young = i % 4 === 1;
  const a = new Actor({ seed: 60 + i, skin: [0xe8c09a, 0xd8a880, 0xf0cca8][i % 3], hair: i % 5 === 4 ? 0xb8b8c0 : [0x1a1614, 0x3a2214, 0x14141a][i % 3], under: 0x2a2620, scale: young ? 0.8 : 0.92 + (i % 4) * 0.03, shoe: 0x2a2a2a });
  const j = a.j, M = a.M, cl = M('cloth', cols[i % cols.length], { roughness: 0.85 });
  const top = mesh(C(0.25, 0.22, 0.44), cl, 0, 0.2, 0); top.scale.z = 0.8; j.chest.add(top);
  if (i % 2) { sleeves(a, cl, 0.11, 0.3); robe(a, cl, 0.74, 0.22, 0.32); } else { for (const s of ['L', 'R']) j['arm' + s].add(mesh(C(0.075, 0.07, 0.28, 10), cl, 0, -0.13, 0)); j.hips.add(mesh(C(0.2, 0.2, 0.14, 12), M('pants', 0x22242a), 0, 0.02, 0)); }
  const hm = hairCap(a, a.style.hair, 0.18, i % 3 === 2 ? 1.7 : 1.3); if (i % 3 === 2) bangs(a, hm, 6, 0.29, 0.12);
  a.mask = makeMask(a, { kind: 'civ', seed: i }); a.mask.glow(0); a.mask.wear(young ? 'face' : 'side');
  return a;
}
/** Kagetsu: samurai espectral (aditivo azul), com kabuto de meia-lua e katana. */
export function makeKagetsu() {
  const a = new Actor({ seed: 26, skin: 0xffffff, hair: 0xffffff, under: 0xffffff, scale: 1.08, shoe: 0xffffff });
  const j = a.j, M = a.M, ar = M('ar', 0xffffff);
  const top = mesh(C(0.29, 0.23, 0.46), ar, 0, 0.2, 0); top.scale.z = 0.8; j.chest.add(top);
  for (const sx of [1, -1]) { const sh = mesh(B(0.26, 0.05, 0.3), ar, 0.3 * sx, 0.4, 0); sh.rotation.z = -0.55 * sx; j.chest.add(sh); const sh2 = mesh(B(0.24, 0.05, 0.28), ar, 0.32 * sx, 0.33, 0); sh2.rotation.z = -0.6 * sx; j.chest.add(sh2); }
  robe(a, ar, 0.62, 0.24, 0.42);
  for (let k = 0; k < 4; k++) j.hips.add(mesh(B(0.5 - k * 0.02, 0.06, 0.4), ar, 0, -0.05 - k * 0.09, 0));
  const helm = grp(j.head, 0, 0.2, -0.03); helm.add(mesh(new THREE.SphereGeometry(0.235, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.42), ar)); helm.rotation.x = -0.25;
  const cres = mesh(new THREE.TorusGeometry(0.2, 0.018, 6, 20, Math.PI), ar, 0, 0.2, 0.12); cres.rotation.z = 0; helm.add(cres);
  for (const sx of [1, -1]) { const fl = mesh(B(0.12, 0.22, 0.02), ar, 0.2 * sx, -0.08, -0.05); fl.rotation.set(0, 0.5 * sx, 0.3 * sx); helm.add(fl); }
  const tail = grp(j.head, 0, 0.28, -0.18); tail.add(mesh(C(0.04, 0.02, 0.5, 6), ar, 0, -0.25, 0)); a.sway(tail, 0.2, 1.1, 1, 0.5);
  a.mask = makeMask(a, { kind: 'oni', seed: 2 });
  const katana = makeKatana({ blade: 0xbfe6ff, rune: 0x6ac8ff }); katana.rotation.x = Math.PI / 2; j.handR.add(katana); a.katana = katana;
  const gm = (a.ghost = ghostMaterial(0x5aa8ff));
  a.root.traverse((o) => { if (o.isMesh) { o.material = gm; o.castShadow = false; o.userData.sh = false; } });
  a.light = new THREE.PointLight(0x5aa8ff, 0.6, 4, 2); a.light.position.set(0, 1.4, 0.3); a.body.add(a.light);
  a.setGhost = (k, t) => { gm.uniforms.uK.value = k; gm.uniforms.uTime.value = t; a.light.intensity = 0.8 * k; a.root.visible = k > 0.01; };
  return a;
}
/** Devorado: corpo escuro e curvado com rachaduras vermelhas, garras, crina e a máscara fundida ao rosto. */
export function makeDevorado(kind = 'tiger', seed = 9) {
  const a = new Actor({ seed: 30 + seed, skin: 0x2a2228, hair: 0x0e0a0e, under: 0x16121a, scale: 1.75, iris: 0xff2010, shoe: 0x0a080a });
  const j = a.j, M = a.M, hide = M('hide', 0x18141c, { roughness: 0.7 }), crack = M('crack', 0x2a0606, { emissive: 0xff2a10, emissiveIntensity: 1.4 }), fur = M('fur', kind === 'tiger' ? 0xe8e8ee : 0x3a3036, { roughness: 0.9 });
  const top = mesh(C(0.3, 0.22, 0.46), hide, 0, 0.22, 0); top.scale.z = 0.85; j.chest.add(top);
  for (const s of ['L', 'R']) { j['arm' + s].add(mesh(C(0.1, 0.085, 0.3, 8), hide, 0, -0.14, 0)); j['fore' + s].add(mesh(C(0.09, 0.07, 0.28, 8), hide, 0, -0.13, 0));
    for (let k = 0; k < 3; k++) { const cl = mesh(new THREE.ConeGeometry(0.018, 0.14, 5), M('claw', 0xe8e0d8), (k - 1) * 0.03, -0.08, 0.03); cl.rotation.x = Math.PI + 0.4; j['hand' + s].add(cl); } }
  const r = rng(seed); for (let i = 0; i < 14; i++) { const sp = grp(j.chest, (r() - 0.5) * 0.2, 0.2 + r() * 0.3, -0.16); sp.add(mesh(new THREE.ConeGeometry(0.04, 0.22 + r() * 0.12, 5), fur, 0, 0.1, 0)); sp.rotation.set(-1.2 - r() * 0.5, 0, (r() - 0.5) * 0.8); }
  for (let i = 0; i < 6; i++) { const ln = mesh(B(0.012, 0.18 + r() * 0.12, 0.01), crack, (r() - 0.5) * 0.36, 0.1 + r() * 0.3, 0.19); ln.rotation.z = (r() - 0.5) * 1.2; j.chest.add(ln); }
  hairCap(a, kind === 'tiger' ? 0xe8e8ee : 0x1a1a1e, 0.19, 1.5);
  a.mask = makeMask(a, { kind: kind === 'tiger' ? 'tiger' : 'hollow', seed, ears: kind === 'tiger', crack: 1 }); a.mask.glow(1.4); a.mask.eyes(1.6);
  a.crackMat = crack; a.light = new THREE.PointLight(0xff3a1a, 1.2, 6, 2); a.light.position.set(0, 1.3, 0.4); a.body.add(a.light);
  /** pose curvada de fera */
  a.beast = (k = 1) => { a.set('spine', 0.45, 0, 0, k); a.set('chest', 0.2, 0, 0, k); a.set('head', -0.5, 0, 0, k); a.set('legL', -0.5, 0, 0.18, k); a.set('legR', -0.5, 0, -0.18, k); a.set('shinL', 0.9, 0, 0, k); a.set('shinR', 0.9, 0, 0, k); a.set('armL', -0.5, 0, 0.45, k); a.set('armR', -0.5, 0, -0.45, k); a.set('foreL', -0.6, 0, 0, k); a.set('foreR', -0.6, 0, 0, k); a.body.position.y -= 0.22 * k; return a; };
  return a;
}

/** Kagetsu vivo, há quinhentos anos (só nas memórias): armadura escura com amarras vermelhas, máscara oni. */
export function makeKagetsuMem() {
  const a = new Actor({ seed: 26, skin: 0xe8c09a, hair: 0x141014, under: 0x2a1a1a, scale: 1.08, shoe: 0x1a1414 });
  const j = a.j, M = a.M, ar = M('armor', 0x2a2a30, { metalness: 0.5, roughness: 0.45 }), lace = M('lace', 0x9a1a1a, { roughness: 0.8 });
  const top = mesh(C(0.29, 0.23, 0.46), ar, 0, 0.2, 0); top.scale.z = 0.8; j.chest.add(top);
  for (let k = 0; k < 3; k++) j.chest.add(mesh(B(0.5, 0.02, 0.38), lace, 0, 0.05 + k * 0.1, 0));
  for (const sx of [1, -1]) { const sh = mesh(B(0.26, 0.05, 0.3), ar, 0.3 * sx, 0.4, 0); sh.rotation.z = -0.55 * sx; j.chest.add(sh); }
  robe(a, M('hakama', 0x1a1a22, { roughness: 0.85 }), 0.62, 0.24, 0.42);
  for (let k = 0; k < 4; k++) j.hips.add(mesh(B(0.5 - k * 0.02, 0.06, 0.4), k % 2 ? lace : ar, 0, -0.05 - k * 0.09, 0));
  const helm = grp(j.head, 0, 0.2, -0.03); helm.add(mesh(new THREE.SphereGeometry(0.235, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.42), ar)); helm.rotation.x = -0.25;
  helm.add(mesh(new THREE.TorusGeometry(0.2, 0.018, 6, 20, Math.PI), M('gold', 0xd8a83a, { metalness: 0.8, roughness: 0.3 }), 0, 0.2, 0.12));
  a.mask = makeMask(a, { kind: 'oni', seed: 2 }); a.mask.glow(0.1);
  const katana = makeKatana({ rune: 0xff5a3a }); katana.rotation.x = Math.PI / 2; j.handR.add(katana); a.katana = katana;
  return a;
}
/** A figura de branco com a máscara em branco cheia de marcas: quem trouxe Kagetsu de volta. */
export function makeWhiteMask() {
  const a = new Actor({ seed: 27, skin: 0xf0d8c0, hair: 0xe8e8f0, under: 0xf0f0f4, scale: 1.0, shoe: 0xe0e0e4 });
  const j = a.j, M = a.M, w = M('white', 0xf4f4f8, { roughness: 0.7, emissive: 0x3a3a48, emissiveIntensity: 0.4 });
  const top = mesh(C(0.25, 0.22, 0.44), w, 0, 0.2, 0); top.scale.z = 0.8; j.chest.add(top);
  sleeves(a, w, 0.14, 0.32); robe(a, w, 0.95, 0.22, 0.36);
  const hood = grp(j.head, 0, 0.16, -0.02); hood.add(mesh(new THREE.SphereGeometry(0.27, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6), w)); hood.children[0].rotation.x = -0.35;
  a.mask = makeMask(a, { kind: 'blank', seed: 5, marks: ['gold', 'wave', 'tiger', 'fox', 'crown'] }); a.mask.glow(0.8);
  a.light = new THREE.PointLight(0xfff0d0, 2, 6, 2); a.light.position.set(0, 1.4, 0.4); a.body.add(a.light);
  return a;
}
