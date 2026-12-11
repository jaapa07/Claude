import * as THREE from 'three';
import { seg, sseg, lerp, pulse, easeInOut } from '../timeline/util.js';
import { NeonCity, HQ, std, sbox } from '../environments/neon_city.js';
import { Village } from '../environments/village.js';
import { HQInside, HQIN } from '../environments/hq_inside.js';
import { makeKaitoM, makeYume, makeKagetsu, makeKagetsuMem, makeWhiteMask, makeDevorado, makeGuard } from '../characters/mascara_cast.js';
import { makeVillager, seiza, lying } from '../characters/people.js';
import { makeChild } from '../characters/cast.js';
import { makeMaskProp } from '../characters/masks.js';
import { Burst } from '../particles/particles.js';
import { composeFrom } from '../audio/score.js';

// MÁSCARA EM BRANCO · EP. 6 — "Mil Rostos"
// 0–5.3 gancho (o primeiro Devorado) · 5.3–14 a cela · 14–46 a memória de Kagetsu (a vila, o fogo, a queda, a máscara branca)
// 46–58 "Branca. Como a sua." · 58–74 Yume e a fuga · 74–90 o topo da torre e a Torre do Silêncio ao longe
const V = new THREE.Vector3(), V2 = new THREE.Vector3();
const CELL = new THREE.Vector3(40, 0, 1180);
const CL = (x, y, z) => new THREE.Vector3(CELL.x + x, CELL.y + y, CELL.z + z);
const I = (x, y, z) => new THREE.Vector3(HQIN.x + x, HQIN.y + y, HQIN.z + z);
const W = (x, y, z) => new THREE.Vector3(x, y, z);
const SIL = new THREE.Vector3(HQ.x - 120, 0, HQ.z - 360);                        // Torre do Silêncio vista do alto da Guarda
const DIR = new THREE.Vector3(SIL.x - HQ.x, 0, SIL.z - HQ.z).normalize(), SIDE = new THREE.Vector3(DIR.z, 0, -DIR.x);
const RY = Math.atan2(DIR.x, DIR.z), TOP = 130;
const EDGE = new THREE.Vector3(HQ.x, TOP, HQ.z).addScaledVector(DIR, 7.0);
const HOME = W(-4.4, 0, 27.4);                                                    // onde Kagetsu cai

export const score = {
  compose(S) {
    composeFrom(S, { root: 92, bpm: 76, theme: [[0, 0, 1], [1, 3, 0.5], [1.5, 7, 1.5], [3, 8, 0.5], [3.5, 7, 1], [4.5, 3, 0.5], [5, 0, 2]], themes: [[14.4, 0.1, 0], [40, 0.14, 0], [77.4, 0.16, 0]],
      sections: [
        { t0: 0, t1: 5.3, chord: [0, 1, 5, 8], strings: 1.5, choir: 1.4, taiko: 'X...X.x.', e: 1.15 },
        { t0: 5.3, t1: 14, chord: [0, 3, 7, 10], strings: 0.5, e: 0.35 },
        { t0: 14, t1: 23, chord: [3, 7, 10, 14], koto: true, harp: true, pattern: [0, 2, 1, 3, 2, 1], strings: 0.6, e: 0.45 },
        { t0: 23, t1: 32.4, chord: [0, 1, 5, 8], strings: 1.3, choir: 1.0, taiko: 'X..X.xX.', e: 1.0 },
        { t0: 32.4, t1: 39.4, chord: [0, 1, 6, 9], strings: 1.6, choir: 1.5, taiko: 'XxX.XxX.', e: 1.2 },
        { t0: 39.4, t1: 46, chord: [3, 7, 10, 15], harp: true, pattern: [0, 1, 2, 3], strings: 1.0, choir: 1.2, e: 0.7 },
        { t0: 46, t1: 58, chord: [0, 3, 7, 10], strings: 0.6, e: 0.4 },
        { t0: 58, t1: 74, chord: [0, 3, 7, 10], koto: true, fast: true, strings: 1.2, taiko: 'X.x.X.xx', e: 1.0 },
        { t0: 74, t1: 90, chord: [3, 7, 10, 14], strings: 1.5, choir: 1.4, taiko: 'X.......', e: 1.1 },
      ] });
  },
  cues: [
    [0, 'boom', 1, 30, 3.2], [0.05, 'bed', 5.2, 0.08, 'bandpass', 900, 0.6, 0], [1.9, 'whoosh', 0.3, 0.3, 300, 1800, 0], [3.4, 'boom', 0.8, 36, 2.4], [3.5, 'shatter', 0.6, 0.2, 10], [4.6, 'riser', 0.7, 0.3],
    [5.3, 'bed', 8.7, 0.05, 'lowpass', 300, 0.8, 0], ...[...Array(5)].map((_, i) => [6 + i * 1.7, 'step', 0.05, 300]), [9.6, 'shimmer', 1.2, 0.1, 500, 12],
    [14, 'whoosh', 0.8, 0.3, 200, 2400, 0], [14, 'shimmer', 1.6, 0.16, 900, 20], [14.2, 'bed', 8.8, 0.04, 'highpass', 2400, 0.4, 0], ...[...Array(6)].map((_, i) => [14.4 + i * 0.6, 'step', 0.1, 130]),
    [23, 'boom', 0.8, 40, 2], [23, 'bed', 23, 0.1, 'bandpass', 900, 0.6, 0], [23.1, 'rumble', 3, 0.3], ...[...Array(10)].map((_, i) => [23.2 + i * 0.3, 'step', 0.16, 160]), [25.2, 'clash', 0.5], [25.6, 'clash', 0.4],
    [28.2, 'heart', 0.35], [29.4, 'heart', 0.4], [30.6, 'heart', 0.45], [31.8, 'riser', 0.8, 0.3],
    [32.6, 'shatter', 1, 0.3, 20], [32.6, 'boom', 1, 26, 3.6], [32.7, 'whale', 54, 2.6, 0.5], [34.6, 'rumble', 3, 0.5], [36.4, 'boom', 0.8, 34, 2], [36.5, 'whale', 48, 1.8, 0.4],
    [39.4, 'shimmer', 2.4, 0.16, 1000, 24], ...[...Array(6)].map((_, i) => [39.6 + i * 0.5, 'step', 0.07, 180]), [42.6, 'bell', 523, 0.18, 3], [42.6, 'shimmer', 2.6, 0.22, 1200, 30], [43.4, 'whoosh', 1.2, 0.2, 2000, 400, 0], [45.6, 'whoosh', 0.6, 0.3, 300, 2400, 0],
    [46, 'bed', 12, 0.05, 'lowpass', 300, 0.8, 0], [52.4, 'bell', 392, 0.12, 2.4], [52.4, 'heart', 0.35], [53.6, 'heart', 0.38], [55.4, 'shimmer', 2, 0.12, 700, 14],
    [58.2, 'step', 0.18, 140], [58.7, 'step', 0.18, 140], [59.2, 'step', 0.18, 140], [60.6, 'whoosh', 0.3, 0.4, 600, 3000, 0], [60.9, 'clash', 0.6], [61.1, 'boom', 0.5, 60, 1], [61.4, 'step', 0.3, 90],
    [64.4, 'clash', 0.3], [64.5, 'rumble', 0.8, 0.15], ...[...Array(14)].map((_, i) => [68.4 + i * 0.28, 'step', 0.14, 200]), [72.6, 'whoosh', 0.8, 0.3, 300, 2000, 0],
    [74, 'bed', 16, 0.06, 'highpass', 1600, 0.6, 0], [74.2, 'shimmer', 2, 0.1, 600, 16], [77.4, 'boom', 0.6, 30, 3], [80.6, 'heart', 0.4], [81.8, 'heart', 0.45], [83, 'heart', 0.5],
    [84.6, 'riser', 0.8, 0.3], [85.4, 'shimmer', 2, 0.2, 900, 24], [85.5, 'boom', 0.8, 28, 3.4], [87.4, 'whale', 60, 2.2, 0.35],
  ],
};

/** chama aditiva que tremula de forma determinística */
function makeFlame(size, seed) {
  const g = new THREE.Group(), mk = (c, r, h, y) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8, 1, true).translate(0, h / 2, 0), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); m.position.y = y; g.add(m); return m; };
  const parts = [mk(0xff3a08, 0.5 * size, 1.6 * size, 0), mk(0xff8a1a, 0.34 * size, 1.25 * size, 0), mk(0xffd070, 0.18 * size, 0.8 * size, 0)];
  g.userData.tick = (T, k) => { g.visible = k > 0.01; parts.forEach((p, i) => { const f = 1 + 0.22 * Math.sin(T * (9 + i * 3) + seed * 1.7 + i) + 0.12 * Math.sin(T * 23 + seed * 3.1 + i * 2); p.scale.set(k * (1 - 0.08 * Math.sin(T * 13 + seed)), k * f, k * (1 - 0.08 * Math.sin(T * 11 + seed + i))); p.rotation.y = T * (0.6 + i * 0.3) + seed; }); };
  return g;
}

export default {
  build(F) {
    const cam = F.cam;
    const city = new NeonCity(); F.addSet(city.group);
    const village = new Village(); F.addSet(village.group);
    const hq = new HQInside(); F.addSet(hq.group);
    village.group.children.forEach((o) => { if (Math.abs(o.position.x + 3.6) < 0.01 && Math.abs(o.position.z - 24) < 0.01) o.visible = false; });   // lanterna no caminho da câmera
    // ---- a cela (no fundo do quartel)
    const cell = new THREE.Group(); cell.position.copy(CELL); F.addSet(cell);
    const con = std(0x1a1d24, { roughness: 0.95 }), con2 = std(0x23262e, { roughness: 0.9 }), iron = std(0x2a2c32, { metalness: 0.8, roughness: 0.4 });
    sbox(cell, con, 9, 0.1, 9, 0, -0.05, -0.4); sbox(cell, con2, 9, 0.1, 9, 0, 3.05, -0.4);
    sbox(cell, con, 4.6, 3.1, 0.2, 0, 1.55, -4.1); sbox(cell, con, 0.2, 3.1, 4.2, -2.3, 1.55, -2.0); sbox(cell, con, 0.2, 3.1, 4.2, 2.3, 1.55, -2.0);
    sbox(cell, con2, 9, 3.1, 0.2, 0, 1.55, 3.3); sbox(cell, con, 0.2, 3.1, 3.4, -4.3, 1.55, 1.6); sbox(cell, con, 0.2, 3.1, 3.4, 4.3, 1.55, 1.6);
    sbox(cell, con, 2.0, 3.1, 0.2, -3.3, 1.55, -0.05); sbox(cell, con, 2.0, 3.1, 0.2, 3.3, 1.55, -0.05);
    sbox(cell, std(0x000000, { emissive: 0x6ab8ff, emissiveIntensity: 1.6 }), 0.9, 0.12, 0.05, 0.4, 2.6, -3.98, false);            // fresta de luz
    sbox(cell, std(0x000000, { emissive: 0x3ac8ff, emissiveIntensity: 2 }), 8.4, 0.06, 0.06, 0, 2.98, 1.6, false);             // faixa de luz do corredor
    const barGeo = new THREE.CylinderGeometry(0.028, 0.028, 3, 6);
    for (let x = -2.1; x <= 2.11; x += 0.24) if (Math.abs(x) > 0.62) { const b = new THREE.Mesh(barGeo, iron); b.position.set(x, 1.5, 0); cell.add(b); }
    for (const y of [0.12, 1.3, 2.9]) for (const sx of [-1, 1]) sbox(cell, iron, 1.5, 0.06, 0.06, sx * 1.37, y, 0, false);
    const door = new THREE.Group(); cell.add(door);
    for (let x = -0.54; x <= 0.55; x += 0.24) { const b = new THREE.Mesh(barGeo, iron); b.position.set(x, 1.5, 0.04); door.add(b); }
    for (const y of [0.12, 1.3, 2.9]) sbox(door, iron, 1.24, 0.06, 0.06, 0, y, 0.04, false);
    const cellL = new THREE.PointLight(0x6aa8ff, 0, 9, 1.6); cellL.position.set(0, 2.7, 1.7); cell.add(cellL);
    const cellL2 = new THREE.PointLight(0x5a88d8, 0, 6, 1.8); cellL2.position.set(0.4, 2.4, -3.4); cell.add(cellL2);
    // ---- fogo na vila
    const flames = [[-9, 3.3, 25.4, 2.6], [-11, 3.0, 27.6, 2.2], [10.5, 3.1, 14, 2.4], [-11.5, 2.9, 13, 2.2], [12, 3.2, 38, 2.6], [-12, 3.3, 42, 2.8], [-6.6, 0, 30.8, 1.4], [-2.0, 0, 32.2, 1.2], [-7.2, 0, 23.4, 1.1], [2.6, 0, 29.4, 1.3], [-1.2, 0, 24.0, 0.8], [3.2, 0, 36, 1.5]]
      .map(([x, y, z, s], i) => { const f = makeFlame(s, i + 1); f.position.set(x, y, z); F.addSet(f); return f; });
    const fireL = [[-8.8, 3.6, 31], [-1.6, 1.6, 31], [6, 3, 20]].map(([x, y, z]) => { const l = new THREE.PointLight(0xff6a20, 0, 26, 1.5); l.position.set(x, y, z); F.addSet(l); return l; });
    const embers = new Burst(700, { color: 0xff6a20, color2: 0xffd080, gravity: 1.4, speed: 1.2, drag: 0.6, life: 3.2, size: 0.06, swirl: 0.8, stagger: 24, gain: 1.8 }, 61); F.addSet(embers.points);
    const red = new Burst(500, { color: 0xff2a10, color2: 0xff8a40, gravity: 0.2, speed: 6, life: 1.6, size: 0.09, gain: 2 }, 62); F.addSet(red.points);
    // ---- a Torre do Silêncio e o alçapão no topo da Guarda
    const sil = new THREE.Group(); sil.position.copy(SIL); F.addSet(sil);
    sbox(sil, std(0x08080c, { roughness: 0.4, metalness: 0.7 }), 22, 240, 22, 0, 120, 0); const redM = std(0x000000, { emissive: 0xff2a1a, emissiveIntensity: 3 });
    for (let y = 30; y < 240; y += 26) sbox(sil, redM, 22.4, 0.5, 22.4, 0, y, 0, false); sbox(sil, redM, 1.2, 30, 1.2, 0, 255, 0, false);
    const silL = new THREE.PointLight(0xff2a1a, 0, 120, 1.2); silL.position.set(0, 250, 0); sil.add(silL);
    const hatchPos = new THREE.Vector3(HQ.x, TOP, HQ.z).addScaledVector(DIR, -3).addScaledVector(SIDE, 2);
    const hatch = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.3, 1.4), std(0x0a0c10, { emissive: 0x3ac8ff, emissiveIntensity: 0.6 })); hatch.position.copy(hatchPos).add(V.set(0, 0.15, 0)); F.addSet(hatch);
    // ---- elenco
    const kaito = F.addActor(makeKaitoM(['gold', 'fox'])), yume = F.addActor(makeYume()), kage = F.addActor(makeKagetsu());
    const kmem = F.addActor(makeKagetsuMem()), white = F.addActor(makeWhiteMask()), dev = F.addActor(makeDevorado('hollow', 6));
    const wife = F.addActor(makeVillager(1)), girl = F.addActor(makeChild(0)), guard = F.addActor(makeGuard(12));
    const vil = [0, 2, 3, 4].map((i) => F.addActor(makeVillager(i)));
    const bandits = [6, 7, 8].map((i) => F.addActor(makeVillager(i)));
    const torches = bandits.map((b, i) => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.7, 6).translate(0, 0.2, 0), std(0x3a2410))); const f = makeFlame(0.28, 20 + i); f.position.y = 0.52; g.add(f); g.userData.f = f; g.rotation.x = Math.PI / 2; b.j.handR.add(g); return g; });
    const prop = makeMaskProp(); prop.set({ marks: ['gold', 'fox'], crack: 0.45 }); F.addSet(prop.group);
    kaito.mask.set({ crack: 0.45 });

    return {
      update(T) {
        const t = T; F.begin(T);
        const memA = (t < 1.9) || (t >= 3.4 && t < 5.3) || (t >= 14 && t < 46);
        const roof = t >= 74, corr = t >= 68 && t < 74, inCell = !memA && !roof && !corr;
        // ---- atmosfera e cenários
        if (memA) F.atmo.apply(t >= 14 && t < 23 ? 'vdusk' : 'inferno', null, 0, T, t < 23 && t >= 14 ? V.set(0, 0, 30) : V.copy(HOME));
        else if (roof) { F.atmo.apply('neon', null, 0, T, EDGE); F.atmo.scene.fog.density = 0.0017; }
        else F.atmo.apply('neon', null, 0, T, corr ? I(0, 2, -20) : CL(0, 1.5, 0));
        village.group.visible = memA; if (memA) village.update(T, F.atmo.scene.fog.color, 0);
        city.group.visible = roof; sil.visible = roof; hatch.visible = roof; if (roof) city.update(T, 1);
        hq.group.visible = corr; if (corr) hq.update(T, { holo: 0, transfer: 0, alarm: 0, doors: 0, seal: 0.2 });
        cell.visible = inCell; cellL.intensity = inCell ? 8 : 0; cellL2.intensity = inCell ? 3.2 : 0;
        silL.intensity = roof ? 40 : 0;
        const fire = t < 14 ? 1 : t < 23 ? 0 : t < 46 ? sseg(t, 23, 25.4) * (1 - 0.6 * sseg(t, 43.6, 46)) : 0;
        flames.forEach((f, i) => f.userData.tick(T, memA ? fire * (i < 6 ? 1 : sseg(t, 23.6 + i * 0.25, 24.4 + i * 0.25) || (t < 14 ? 1 : 0)) : 0));
        fireL.forEach((l, i) => { l.intensity = memA ? fire * (9 + 3 * Math.sin(T * 9 + i * 2) + 2 * Math.sin(T * 21 + i)) : 0; });
        embers.set(V.set(-4, 1.5, 28), memA && fire > 0 ? (t < 14 ? t + 2 : t - 22) : -1, [8, 2, 6]);
        F.fill.intensity = inCell ? 3.0 : roof ? 2.6 : 2.0;
        // ---- esconde tudo; cada bloco mostra quem precisa
        const all = [kaito, yume, kage, kmem, white, dev, wife, girl, guard, ...vil, ...bandits];
        F.show(...all); for (const a of all) { a.idle(T); a.root.visible = false; }
        prop.group.visible = false;
        const P = (a, p, ry) => { a.root.visible = true; a.place(p.x, p.y, p.z, ry); };
        kaito.fireEyes(0); kaito.mask.glow(0.35); kaito.mask.eyes(0); kaito.mask.wear('side');
        yume.mask.wear('face'); yume.mask.glow(0.3);
        kmem.mask.wear('face'); kmem.mask.set({ crack: 0 }); kmem.mask.glow(0.1); kmem.mask.eyes(0); kmem.katana.visible = true;
        white.mask.wear('face'); white.mask.glow(0.8); white.light.intensity = 2;
        dev.mask.glow(1.4); dev.mask.eyes(1.6); dev.light.intensity = 1.2; dev.crackMat.emissiveIntensity = 1.4;
        guard.mask.glow(1.2); guard.spear.visible = true; guard.spear.rotation.set(0.1, 0, 0);
        kage.setGhost(0, T);
        // =========== MEMÓRIA ===========
        if (memA) {
          const crackK = t < 14 ? 1 : sseg(t, 28.4, 32.4);
          if (t < 1.9) { P(kmem, HOME, Math.PI); kmem.mask.set({ crack: 0.4 + t * 0.3 }); kmem.mask.glow(0.6 + t); kmem.mask.eyes(1.2, 0xff2a10); kmem.set('armL', -0.3, 0, 0.5, 1); kmem.set('armR', -0.3, 0, -0.5, 1); kmem.face({ brow: 1 }); kmem.root.position.x += Math.sin(T * 40) * 0.006; }
          else if (t < 5.3) { P(dev, HOME, Math.PI); dev.beast(1); dev.set('head', -0.9, 0, 0, sseg(t, 3.5, 3.9)); dev.set('armL', -2.2, 0, 0.6, sseg(t, 3.5, 3.9)); dev.set('armR', -2.2, 0, -0.6, sseg(t, 3.5, 3.9)); dev.light.intensity = 3; red.set(V.copy(HOME).add(V2.set(0, 1.6, 0)), t - 3.5, [0.3, 0.6, 0.3]); }
          else if (t < 18.4) {                                                                                             // a vila em paz
            const u = seg(t, 14, 18.4); P(kmem, W(0, 0, lerp(40, 33.2, u)), Math.PI); kmem.walk(T * 1.2, 1, 0); kmem.mask.wear('up'); kmem.face({ mouth: 0.2 });
            vil.forEach((v, i) => { const sx = i % 2 ? 1 : -1, z = 37.4 - i * 1.4; P(v, W(sx * 2.0, 0, z), sx > 0 ? -Math.PI / 2 : Math.PI / 2); const bow = sseg(t, 14.6 + i * 0.9, 15.2 + i * 0.9) * (1 - sseg(t, 16.4 + i * 0.9, 17 + i * 0.9)); v.set('spine', 0.5, 0, 0, bow); v.set('head', 0.3, 0, 0, bow); });
          } else if (t < 23) {                                                                                             // esposa e filha
            P(kmem, W(-4.1, 0, 26.6), -Math.PI / 2); kmem.mask.wear('up'); kmem.kneel(sseg(t, 18.6, 19.4)); kmem.face({ mouth: 0.4 });
            P(wife, W(-5.6, 0, 27.1), Math.PI / 2); wife.face({ mouth: 0.5 }); P(girl, W(-4.9, 0, 26.5), Math.PI / 2); girl.reach(sseg(t, 19.4, 20.2), 'R'); girl.reach(sseg(t, 19.4, 20.2), 'L');
            kmem.reach(sseg(t, 19.8, 20.6), 'L'); if (t > 20.6) kmem.set('armL', -1.3, 0, 0.1, 1);
          } else if (t < 26.4) {                                                                                           // os saqueadores
            bandits.forEach((b, i) => { const z = lerp(52 + i * 2, 24 + i * 1.5, seg(t, 23, 26.4)), x = [-1.2, 0.9, 2.2][i]; P(b, W(x, 0, z), Math.PI); b.walk(T * 2.4 + i, 1, 1); b.set('armR', -2.4, 0, -0.2, 1); torches[i].userData.f.userData.tick(T, 1); b.face({ brow: 1 }); });
            P(kmem, W(-4.1, 0, 25.6), Math.PI); kmem.guard(sseg(t, 24.6, 25.2)); kmem.mask.wear('face'); kmem.root.visible = t >= 24.6;
            P(wife, W(-5.6, 0, 27.4), 0.4); P(girl, W(-5.0, 0, 27.6), 0.4); wife.set('armR', -1.2, 0, 0, 1);
          } else if (t < 32.4) {                                                                                           // ele cai de joelhos
            P(wife, W(-5.4, 0, 26.2), Math.PI / 2); lying(wife); P(girl, W(-3.6, 0, 26.3), -Math.PI / 2); lying(girl);
            P(kmem, HOME, Math.PI); kmem.kneel(1); kmem.set('spine', 0.3 - 0.5 * sseg(t, 30.4, 31.6), 0, 0, 1); kmem.set('head', 0.4 - 0.7 * sseg(t, 30.4, 31.6), 0, 0, 1); kmem.katana.visible = false;
            kmem.mask.set({ crack: crackK }); kmem.mask.glow(0.1 + crackK * 1.6); kmem.mask.eyes(crackK * 1.4, 0xff2a10); if (t > 30.4) { kmem.set('armL', -0.4, 0, 0.6, 1); kmem.set('armR', -0.4, 0, -0.6, 1); }
            kmem.root.position.x += Math.sin(T * 36) * 0.004 * crackK;
          } else if (t < 39.4) {                                                                                           // vira o primeiro Devorado
            const m = sseg(t, 32.6, 34.2);
            P(kmem, HOME, Math.PI); kmem.kneel(1 - m); kmem.mask.set({ crack: 1 }); kmem.mask.glow(1.8); kmem.mask.eyes(1.6, 0xff2a10); kmem.dissolve(m); kmem.root.visible = m < 0.99;
            P(dev, HOME, Math.PI); dev.dissolve(1 - m); dev.root.visible = m > 0.01; dev.beast(1); const roar = pulse(t, 36.2, 38.4, 0.3); dev.set('head', -0.9, 0, 0, roar); dev.set('armL', -2.2, 0, 0.6, roar); dev.set('armR', -2.2, 0, -0.6, roar);
            dev.light.intensity = 1.2 + 2 * m + 2 * roar; red.set(V.copy(HOME).add(V2.set(0, 1.4, 0)), t - 32.6, [0.4, 0.8, 0.4]);
          } else {                                                                                                         // a máscara branca
            const w = sseg(t, 39.4, 42.4), back = sseg(t, 43.4, 44.8);
            P(white, W(lerp(-4.0, -4.4, w), 0, lerp(21.6, 26.3, w)), 0); if (w < 1) white.walk(T * 1.1, 1, 0); const touch = sseg(t, 42.0, 42.6) * (1 - sseg(t, 44.6, 45.4));
            white.reach(touch, 'R'); white.reach(touch, 'L'); white.set('spine', -0.1 + 0.25 * touch, 0, 0, 1); white.light.intensity = 1.2;
            P(dev, HOME, Math.PI); dev.beast(1); dev.kneel(sseg(t, 40.8, 41.8)); dev.set('head', 0.2, 0, 0, sseg(t, 40.8, 41.8)); dev.dissolve(back); dev.root.visible = back < 0.6; dev.mask.glow(1.4 * (1 - sseg(t, 42.6, 43.6)) + 0.3);
            if (t >= 43.4) { P(kmem, HOME, Math.PI); kmem.dissolve(1 - back); kmem.kneel(1); kmem.mask.set({ crack: 1 - sseg(t, 43.6, 45.2) * 0.7 }); kmem.mask.glow(0.6); kmem.mask.eyes(0); kmem.katana.visible = false; kmem.set('head', -0.2, 0, 0, 1); }
            if (t >= 42.4 && t < 45) { F.gold[0].u.uGain.value = 0.25; F.gold[0].u.uSpeed.value = 1.2; F.gold[0].set(V.copy(HOME).add(V2.set(0, 1.6, -0.6)), t - 42.4, [0.1, 0.1, 0.1]); }
          }
        }
        // =========== A CELA ===========
        if (inCell) {
          door.position.x = 1.25 * sseg(t, 64.2, 65.2);
          if (t < 5.3) { P(kaito, CL(-0.1, 0, -1.0), 0); kaito.look(0, 0.3, 1); kaito.face({ brow: 0.8, mouth: 0.4 }); }
          else if (t < 46.2) { P(kaito, CL(-0.6, 0, -2.6), 0.2); seiza(kaito, 1); kaito.look(0.5, -0.1, 1); }
          else if (t < 58) { const up = sseg(t, 46.2, 47.0); P(kaito, CL(lerp(-0.6, -0.4, up), 0, lerp(-2.6, -2.2, up)), lerp(0.2, 0.7, up)); seiza(kaito, 1 - up); kaito.look(0.3, 0.05, 1);
            if (t >= 52.4) { const h = sseg(t, 52.4, 53.2); kaito.reach(h * 0.7, 'R'); kaito.set('foreR', -1.2, 0, 0, h); kaito.mask.wear(h > 0.5 ? 'off' : 'side'); kaito.look(0, -0.25, 1);
              if (h > 0.5) { prop.group.visible = true; prop.group.position.copy(CL(-0.18, 1.18, -1.82)); prop.group.rotation.set(-0.15, 0.2, 0, 'YXZ'); prop.glow(0.4 + 0.5 * sseg(t, 55.4, 57)); prop.eyes(0); } } }
          else { const go = sseg(t, 62.8, 64.2), out = sseg(t, 65.6, 67.6);
            P(kaito, CL(lerp(-0.4, -0.05, go), 0, lerp(lerp(-2.2, -0.7, go), 1.4, out)), t < 62.6 ? 0.7 : out > 0 ? 0 : Math.PI * 0); if (go > 0 && go < 1 || out > 0 && out < 1) kaito.walk(T * 1.6, 1, 0); }
          if (t >= 5.3 && t < 58) { P(kage, CL(0.55, 0.12, -2.3), -1.0); kage.setGhost(0.65 * (t < 6.4 ? sseg(t, 8.6, 9.6) : 1) * (t >= 9 ? 1 : sseg(t, 8.6, 9.6)), T); }
          if (t >= 58 && t < 62.6) { const u = seg(t, 58, 59.4), fall = sseg(t, 60.9, 61.5); P(guard, CL(lerp(4.0, 2.4, u), 0, 1.6), -Math.PI / 2); if (u < 1) guard.walk(T * 1.4, 1, 0); guard.look(0.6, 0, 1 - fall);
            guard.kneel(fall); guard.set('spine', 0.9, 0, 0, fall); guard.root.rotation.z = -0.4 * fall;
            if (t >= 60.3) { const d = sseg(t, 60.3, 60.8); P(yume, CL(lerp(3.9, 2.9, d), lerp(1.2, 0, d), 1.9), -Math.PI / 2); yume.slash(seg(t, 60.6, 61.2)); } }
          if (t >= 62.6) { const w = sseg(t, 62.6, 63.6), out = sseg(t, 65.6, 67.6); P(yume, CL(lerp(2.0, 0.35, w) - out * 1.6, 0, lerp(1.6, 0.85, w) + out * 0.6), out > 0 ? -Math.PI / 2 : Math.PI); if (w > 0 && w < 1) yume.walk(T * 1.6, 1, 0);
            if (t >= 64.0 && t < 65.2) yume.reach(pulse(t, 64.0, 65.2, 0.2), 'R'); if (t >= 67.6) yume.point(sseg(t, 67.6, 68), 'R', 0);
            P(guard, CL(2.6, 0, 1.6), -Math.PI / 2); guard.kneel(1); guard.set('spine', 0.9, 0, 0, 1); guard.root.rotation.z = -0.4; }
        }
        // =========== O CORREDOR ===========
        if (corr) { const z = lerp(-33, -9, seg(t, 68, 74)); P(kaito, I(-0.4, 0, z), 0); P(yume, I(0.5, 0, z - 1.1), 0); kaito.walk(T * 2.6, 1, 1); yume.walk(T * 2.6 + 0.5, 1, 1); kaito.mask.wear('face'); }
        // =========== O TOPO DA TORRE ===========
        if (roof) {
          const arrive = sseg(t, 74.4, 77.2), kp = V.copy(hatchPos).lerp(V2.copy(EDGE).addScaledVector(SIDE, -0.55), arrive), yp = new THREE.Vector3().copy(hatchPos).lerp(new THREE.Vector3().copy(EDGE).addScaledVector(SIDE, 0.6).addScaledVector(DIR, -0.3), sseg(t, 74.8, 77.6));
          P(kaito, kp, RY); P(yume, yp, RY); if (arrive < 1) kaito.walk(T * 1.4, 1, 0); if (t < 77.6) yume.walk(T * 1.4 + 0.5, 1, 0);
          kaito.mask.wear(t >= 85.2 ? 'face' : 'side'); kaito.look(t >= 78 && t < 84.6 ? -0.5 : 0, 0.15, 1);
          if (t >= 85.2) { kaito.mask.glow(0.4 + 1.6 * sseg(t, 85.4, 86.2)); kaito.mask.eyes(1.2 * sseg(t, 85.4, 86.2), 0x9ad8ff); }
          if (t >= 77.4) { const g = sseg(t, 77.4, 78.2); P(kage, new THREE.Vector3().copy(EDGE).addScaledVector(SIDE, -1.15).addScaledVector(DIR, -1.0).add(V2.set(0, 0.1, 0)), RY + 0.5); kage.setGhost(0.7 * g * (1 - sseg(t, 86.4, 87.4)), T); }
        }
        // ---- bocas
        for (const [a, b] of [[1.9, 3.2], [47, 48.2], [65.4, 67.2], [85.2, 87.4]]) if (T >= a && T <= b) kaito.talk(T, 1);
        for (const [a, b] of [[62.4, 64.6], [67.6, 70.4]]) if (T >= a && T <= b) yume.talk(T, 0.8);
        for (const [a, b] of [[10, 13.4], [48.8, 51.4], [52.4, 54.2], [77.6, 80.4], [81, 84.2]]) if (T >= a && T <= b) kage.talk(T, 0.5);
        if (T >= 58.6 && T <= 60.0) guard.talk(T, 0.6);
        if (T >= 19.4 && T <= 21.6) kmem.talk(T, 0.5);
        // ---- câmera
        const C = (p, l, fov, shake = 0) => { cam.p.copy(p); cam.l.copy(l); cam.fov = fov; cam.shake = shake; };
        const KP = kaito.root.position;
        if (t < 1.9) C(W(-4.4, 1.7, 25.6 - t * 0.2), W(-4.4, 1.62, 27.4), 34, 0.15);
        else if (t < 3.4) C(CL(0.15, 1.5, 1.6), CL(-0.1, 1.5, -1.0), 40);
        else if (t < 5.3) C(W(-3.6, 0.6, 22.6), W(-4.4, 2.0, 27.4), 54, 0.6);
        else if (t < 9.6) { const u = seg(t, 5.3, 9.6); C(CL(0.15, 1.5 - u * 0.2, 2.2 - u * 1.0), CL(0.15, 0.85, -2.45), 52); }
        else if (t < 14) C(CL(0.0, 1.2, -0.3), CL(0.0, 0.9, -2.45), 58);
        else if (t < 18.4) { const z = lerp(40, 33.2, seg(t, 14, 18.4)); C(W(0.5, 1.6, z - 4.4), W(0, 1.4, z + 1), 48); }
        else if (t < 23) C(W(-4.85, 1.35, 22.4), W(-4.85, 0.95, 26.8), 50);
        else if (t < 26.4) C(W(1.8, 1.8, 21.6), W(-0.6, 1.5, 31), 56, 0.15);
        else if (t < 30.4) C(W(-4.4, 2.2, 23.2), W(-4.4, 0.6, 26.8), 54);
        else if (t < 32.4) { const u = easeInOut(seg(t, 30.4, 32.4)); C(W(-4.4, 1.3, 25.4 + u * 0.6), W(-4.4, 1.45, 27.4), 40 - u * 10, u * 0.3); }
        else if (t < 36.2) C(W(-4.0, 1.7, 22.6), W(-4.4, 1.6, 27.4), 52, 0.4);
        else if (t < 39.4) C(W(-3.5, 0.55, 23.4), W(-4.4, 2.1, 27.4), 56, 0.5);
        else if (t < 42) C(W(-2.7, 2.4, 17.8), W(-4.2, 1.3, 25.6), 44);
        else if (t < 46) C(W(-0.4, 1.7, 26.7), W(-4.4, 1.6, 26.9), 56, t < 43.4 ? 0 : 0.1);
        else if (t < 48.8) C(CL(0.5, 1.5, -0.4), CL(-0.4, 1.4, -2.2), 44);
        else if (t < 52.4) C(CL(-1.5, 1.55, -0.9), CL(0.3, 1.3, -2.3), 50);
        else if (t < 58) { const u = easeInOut(seg(t, 52.4, 57.8)); C(CL(-0.05, 1.12, -0.35 - u * 0.25), CL(-0.18, 1.04, -1.82), 40 - u * 8); }
        else if (t < 62.6) C(CL(-3.6, 1.6, 2.2), CL(2.4, 1.2, 1.6), 46, t > 60.8 && t < 61.4 ? 0.5 : 0);
        else if (t < 65.4) C(CL(1.7, 1.55, 3.0), CL(-0.2, 1.3, -0.6), 48);
        else if (t < 68) C(CL(-2.6, 1.6, 2.4), CL(0.2, 1.3, 0.5), 50);
        else if (t < 74) C(I(0.3, 1.5, KP.z - HQIN.z + 4.4), I(0, 1.3, KP.z - HQIN.z), 52, 0.2);
        else if (t < 77.6) { const u = seg(t, 74, 77.6); C(V.copy(EDGE).addScaledVector(DIR, -11.2 + u * 1.2).addScaledVector(SIDE, 0.8).add(V2.set(0, 2.2, 0)), new THREE.Vector3().copy(SIL).add(V2.set(0, 130, 0)), 60); }
        else if (t < 84.6) C(new THREE.Vector3().copy(EDGE).addScaledVector(DIR, 3.4).addScaledVector(SIDE, -0.2).add(V2.set(0, 1.5, 0)), new THREE.Vector3().copy(EDGE).addScaledVector(SIDE, -0.2).add(V2.set(0, 1.3, 0)), 48);
        else if (t < 87.4) C(new THREE.Vector3().copy(KP).addScaledVector(DIR, 1.1).add(V2.set(0, 1.55, 0)), new THREE.Vector3().copy(KP).add(V2.set(0, 1.5, 0)), 38);
        else { const u = easeInOut(seg(t, 87.4, 90)); C(new THREE.Vector3().copy(EDGE).addScaledVector(DIR, -6 - u * 8).add(V2.set(0, 2 + u * 6, 0)), new THREE.Vector3().copy(SIL).add(V2.set(0, 140, 0)), 50); }
        // ---- tela
        if (memA) { F.stage.fx.uSat.value = t < 23 && t >= 14 ? 0.5 : 0.8; F.stage.fx.uVignette.value = 1.4; }
        const rf = pulse(t, 3.4, 3.8, 0.05) * 0.3 + pulse(t, 32.6, 33.2, 0.05) * 0.35;
        if (rf > 0.001) F.stage.flash(1, 0.3, 0.1, rf); else F.stage.flash(1, 0.95, 0.85, pulse(t, 13.8, 14.4, 0.1) * 0.7 + pulse(t, 45.7, 46.3, 0.1) * 0.7);
        if (t >= 32.6 && t < 33.2) F.stage.fx.uFreeze.value = 0.3;
        if (t >= 88.8) F.stage.flash(0, 0, 0, sseg(t, 88.8, 89.3));
        F.end(T);
      },
    };
  },
};
