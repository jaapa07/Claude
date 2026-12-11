import * as THREE from 'three';
import { seg, sseg, lerp, pulse, clamp, easeInOut, rng } from '../timeline/util.js';
import { NeonCity, TEMPLE } from '../environments/neon_city.js';
import { Rain, Burst } from '../particles/particles.js';
import { makeKaitoM, makeYume, makeKagetsu, makeCivilian, makeDevorado } from '../characters/mascara_cast.js';
import { makeMaskProp } from '../characters/masks.js';
import { seiza, lying } from '../characters/people.js';
import { makeSlashArc } from '../shaders/energy.js';
import { composeFrom } from '../audio/score.js';

// MÁSCARA EM BRANCO · EP. 4 — "A Primeira Rachadura"
// 0–5.3 gancho (a máscara racha) · 5.3–16.4 o telhado: a Torre além do mercado · 16.4–26.2 um Devorado no mercado
// 26.2–37.4 forte demais · 37.4–46 Kagetsu assume · 46–58.6 a raiva e a rachadura · 58.6–75 o medo nos olhos deles · 75–90 "até você".
const V = new THREE.Vector3(), V2 = new THREE.Vector3(), A = new THREE.Vector3();
const PL = (x, z, y = 0, out = new THREE.Vector3()) => out.set(TEMPLE.x + x, TEMPLE.y + 0.3 + y, TEMPLE.z + z);

/** barraca de feira que pode ser destruída: peças voam a partir de tBreak (pura em t) */
function makeStall(seed, color) {
  const g = new THREE.Group(), r = rng(seed), wood = new THREE.MeshStandardMaterial({ color: 0x5a4030, roughness: 0.9 }), cloth = new THREE.MeshStandardMaterial({ color, roughness: 0.9, side: THREE.DoubleSide });
  const parts = [], P = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; g.add(m); parts.push({ m, p0: m.position.clone(), r0: m.rotation.clone(), v: new THREE.Vector3((r() - 0.5) * 6, 3 + r() * 4, (r() - 0.5) * 6), w: new THREE.Vector3(r() * 8, r() * 8, r() * 8) }); return m; };
  P(new THREE.BoxGeometry(2.2, 0.9, 1.0), wood, 0, 0.45, 0); P(new THREE.BoxGeometry(2.6, 0.06, 1.7), cloth, 0, 2.3, 0.1);
  for (const s of [-1, 1]) P(new THREE.BoxGeometry(0.08, 2.3, 0.08), wood, s * 1.1, 1.15, -0.4);
  for (let k = 0; k < 4; k++) P(new THREE.BoxGeometry(0.35, 0.3, 0.3), new THREE.MeshStandardMaterial({ color: [0xd8a040, 0xb04030, 0x50a050, 0xe0d0a0][k], roughness: 0.7 }), -0.75 + k * 0.5, 1.05, 0);
  const lan = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), new THREE.MeshStandardMaterial({ color: 0x2a0a08, emissive: 0xff6a2a, emissiveIntensity: 2.4 })); lan.position.set(0.9, 1.95, 0.6); g.add(lan);
  parts.push({ m: lan, p0: lan.position.clone(), r0: lan.rotation.clone(), v: new THREE.Vector3(2, 4, 2), w: new THREE.Vector3(3, 3, 3) });
  g.userData.update = (t, tBreak, dir = 1) => { for (const q of parts) { const a = tBreak == null ? -1 : t - tBreak; if (a <= 0) { q.m.position.copy(q.p0); q.m.rotation.copy(q.r0); continue; }
    const tau = Math.min(a, 1.6); q.m.position.set(q.p0.x + q.v.x * dir * tau, Math.max(0.1, q.p0.y + q.v.y * tau - 4.9 * tau * tau), q.p0.z + q.v.z * tau); q.m.rotation.set(q.r0.x + q.w.x * tau, q.r0.y + q.w.y * tau, q.r0.z + q.w.z * tau); } };
  return g;
}

export const score = {
  compose(S) {
    composeFrom(S, { root: 98, bpm: 92, theme: [[0, 0, 1], [1, 3, 0.5], [1.5, 7, 1.5], [3, 5, 0.5], [3.5, 3, 1], [4.5, 2, 0.5], [5, 0, 2]], themes: [[6, 0.1], [77, 0.12, 0]],
      sections: [
        { t0: 0, t1: 5.3, chord: [0, 1, 5, 8], strings: 1.6, choir: 1.4, taiko: 'X.xxX.xX', e: 1.2 },
        { t0: 5.3, t1: 16.4, chord: [5, 9, 12, 16], koto: true, pattern: [0, 2, 1, 3], strings: 0.6, e: 0.5 },
        { t0: 16.4, t1: 26.2, chord: [0, 3, 6, 10], strings: 1.3, choir: 0.8, taiko: 'X.xxX.xX', e: 1.05 },
        { t0: 26.2, t1: 37.4, chord: [0, 3, 7, 10], koto: true, fast: true, strings: 1.4, taiko: 'X.xxX.xX', e: 1.1 },
        { t0: 37.4, t1: 46, chord: [3, 7, 10, 14], strings: 1.5, choir: 1.4, taiko: 'X...X.x.', e: 1.1 },
        { t0: 46, t1: 58.6, chord: [0, 1, 5, 8], strings: 1.7, choir: 1.5, taiko: 'X.xxX.xX', e: 1.25 },
        { t0: 58.6, t1: 75, chord: [8, 12, 15, 19], strings: 0.8, choir: 0.5, e: 0.5 },
        { t0: 75, t1: 90, chord: [0, 3, 7, 10], harp: true, pattern: [0, 1, 2, 3], strings: 1.0, choir: 0.9, e: 0.7 },
      ] });
  },
  cues: [
    [0, 'boom', 1, 32, 3], [0.1, 'shatter', 1.2, 0.3, 16], [0.2, 'rumble', 5, 0.4], [1.6, 'heart', 0.45], [2.6, 'heart', 0.5], [3.6, 'heart', 0.55], [4.4, 'riser', 0.9, 0.35], [5.25, 'boom', 1, 28, 3.4],
    [5.4, 'bed', 11, 0.05, 'highpass', 3000, 0.5, 0], [15.2, 'whale', 72, 2.2, 0.45], [16.4, 'boom', 1, 34, 3], [16.5, 'shatter', 1.2, 0.4, 30], [17.2, 'boom', 0.6, 48, 1.4],
    ...[...Array(14)].map((_, i) => [17.6 + i * 0.22, 'step', 0.09, 200]), [20.4, 'whale', 66, 2, 0.4],
    [24.8, 'whoosh', 1.4, 0.45, 3000, 300, 0], [26.2, 'boom', 0.8, 44, 2], [26.4, 'bell', 523, 0.16, 1.4], [27.2, 'whoosh', 0.3, 0.3, 600, 2800, 0], [27.6, 'clash', 0.5],
    [29.3, 'whoosh', 0.5, 0.45, 300, 2400, 0], [29.5, 'boom', 0.8, 40, 2], [30.2, 'shatter', 1, 0.45, 30], [30.3, 'boom', 0.6, 50, 1.4], [32.6, 'whale', 70, 2, 0.4],
    [37.4, 'riser', 2, 0.35], [39.4, 'bell', 392, 0.25, 3], [39.4, 'shimmer', 2, 0.18, 900, 24], [40.4, 'whoosh', 0.4, 0.35, 600, 3000, 0],
    ...[41.6, 43.0, 44.4].map((t) => [t, 'whoosh', 0.35, 0.45, 600, 3400, 0]), ...[41.75, 43.15, 44.55].map((t) => [t, 'clash', 0.8]), [44.6, 'boom', 0.8, 40, 2], [45.2, 'boom', 0.6, 52, 1.4],
    [46.2, 'heart', 0.35], [47.4, 'heart', 0.35], [50.6, 'whale', 64, 2.2, 0.5], [51.4, 'whoosh', 1, 0.4, 300, 2000, 0],
    [52.6, 'riser', 1.4, 0.4], [53.4, 'shatter', 1.2, 0.35, 20], [53.4, 'boom', 1, 30, 3], [54.0, 'boom', 1, 26, 4], [54.0, 'whoosh', 0.8, 0.5, 2000, 200, 0], [54.8, 'shatter', 1, 0.45, 30], [55.0, 'rumble', 2.5, 0.5],
    [56.4, 'whale', 60, 2.2, 0.4], [57.2, 'whoosh', 1.2, 0.35, 300, 2000, 0], [58.6, 'heart', 0.4], [59.8, 'heart', 0.42], [61, 'heart', 0.44],
    [62, 'bed', 13, 0.04, 'lowpass', 400, 0.7, 0], [75, 'bed', 15, 0.05, 'highpass', 3000, 0.5, 0], [84.6, 'shatter', 0.6, 0.15, 8], [84.8, 'boom', 0.8, 34, 3], [86.5, 'riser', 2.5, 0.25],
  ],
};

export default {
  build(F) {
    const cam = F.cam;
    const city = new NeonCity(); F.addSet(city.group);
    const RF = city.roofs['0,1'], RFy = RF.y, RFz = RF.z + RF.d / 2;                                 // borda do telhado voltada para a praça
    const rain = new Rain(2500, 41); F.addSet(rain.mesh);
    const stalls = [[-9, -6, 0xb03030], [-11, -13, 0x3070b0], [10, -8, 0xb0a030], [11, 2, 0x803090], [-10, 4, 0x30a070], [9, -16, 0xd06030]].map(([x, z, c], i) => { const s = makeStall(70 + i, c); s.position.copy(PL(x, z)); s.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; F.addSet(s); return s; });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 4.6, 8).rotateZ(Math.PI / 2 - 0.15), new THREE.MeshStandardMaterial({ color: 0x3a2a20, roughness: 0.8 })); pole.position.copy(PL(4.2, -1.2, 0.5)); pole.rotation.y = 0.5; F.addSet(pole);
    const red = new Burst(900, { color: 0xff3a1a, color2: 0xffa080, speed: 3, life: 1.4, size: 0.03, gravity: 0, drag: 2 }, 47); F.addSet(red.points);
    const arcs = [0, 1, 2].map(() => { const a = makeSlashArc(0x8ad8ff, 0.5, 1.6, 2.6); F.addSet(a); return a; });
    const ringR = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.8, 48), new THREE.MeshBasicMaterial({ color: 0xff4a2a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); F.addSet(ringR);
    const held = makeMaskProp({ kind: 'blank', seed: 5, marks: ['gold', 'fox'], crack: 0.3 }); F.addSet(held.group);
    const kaito = F.addActor(makeKaitoM(['gold', 'fox'])), yume = F.addActor(makeYume()), kage = F.addActor(makeKagetsu()), dev = F.addActor(makeDevorado('hollow', 4));
    const mom = F.addActor(makeCivilian(2)), kid = F.addActor(makeCivilian(5)), crowd = [0, 3, 6, 7, 8, 10].map((i) => F.addActor(makeCivilian(i)));
    dev.dis.uDisColor.value.setHex(0xff3a1a);
    const P = (x, y, z) => PL(x, z, y, new THREE.Vector3());

    return {
      update(T) {
        const t = T; F.begin(T);
        const roof = (t >= 5.3 && t < 16.4) || t >= 75;
        F.atmo.apply('neon', 'storm', 0.2, T, roof ? V.set(0, RFy, RFz) : PL(0, -6, 0, V));
        city.group.visible = true; city.update(T, 1);
        rain.u.uBox.value.set(20, 14, 20); rain.update(T, T, F.ahead(6), roof ? 0.25 : 0.35, 0);
        F.fill.intensity = 2.6;
        stalls.forEach((s, i) => { s.visible = !roof || i > 3; s.userData.update(t, i === 0 ? (t >= 54.6 ? 54.6 : 17.0) : i === 1 ? 30.2 : null, i === 0 ? 1 : -1); });
        pole.visible = true;
        // ---- Kaito
        F.show(kaito); kaito.idle(T); kaito.fireEyes(0); kaito.wind = 0.6; held.group.visible = false;
        const crack = t < 5.3 ? sseg(t, 0.6, 4.6) * 0.3 : t >= 53.2 ? sseg(t, 53.2, 54.2) * 0.3 : 0; kaito.mask.set({ marks: ['gold', 'fox'], crack });
        const possessed = t >= 39.4 && t < 46.4, rage = (t < 5.3) || (t >= 52.4 && t < 58.6);
        kaito.mask.wear(t >= 24.8 && t < 62 || t < 5.3 ? 'face' : 'side'); kaito.mask.glow(0.35 + (rage ? 1.6 + 0.4 * Math.sin(T * 9) : 0) + (possessed ? 0.8 : 0));
        kaito.mask.eyes(possessed ? 1.4 : rage ? 1.6 : 0, possessed ? 0x5ab8ff : 0xff2a1a);
        if (t < 5.3) { kaito.place(...PL(-1, -5, 0, V).toArray(), -0.4); kaito.kneel(1); kaito.set('armL', -2.0, 0, 0.6, 1); kaito.set('armR', -2.0, 0, -0.6, 1); kaito.set('foreL', -1.8, 0, 0, 1); kaito.set('foreR', -1.8, 0, 0, 1); kaito.set('spine', 0.3 + Math.sin(T * 30) * 0.02, 0, 0, 1); kaito.look(0, -0.4, 1); }
        else if (t < 16.4) { kaito.place(0.6, RFy, RFz - 0.9, 0); kaito.look(0, 0.15, 1); kaito.face({ brow: 0.6 }); if (t > 15.2) { kaito.face({ brow: 1, mouth: 0.4 }); kaito.look(0, 0.4, 1); } }
        else if (t < 24.8) { kaito.place(0.6, RFy, RFz - 0.6, 0); kaito.look(0, 0.45, 1); kaito.face({ brow: 1 }); }
        else if (t < 26.2) { const u = seg(t, 24.8, 26.2); kaito.place(...PL(lerp(-6, 1, u), -12, (1 - u) * 14 + Math.sin(u * Math.PI) * 2, V).toArray(), 0); kaito.set('legL', -1.0, 0, 0.1, 1); kaito.set('shinL', 1.4, 0, 0, 1); kaito.set('armL', -0.6, 0, 1.0, 1); kaito.set('armR', -0.6, 0, -1.0, 1); }
        else if (t < 29.6) { const d = sseg(t, 26.8, 27.4); kaito.place(...PL(lerp(1, -2.8, d), lerp(-12, -6.6, d), 0, V).toArray(), -0.6); kaito.guard(1); kaito.reach(pulse(t, 27.4, 28.2, 0.15), 'R'); kaito.face({ brow: 1 }); }
        else if (t < 35.6) { const f = sseg(t, 29.5, 30.2); kaito.place(...PL(lerp(-2.8, -10.2, f), lerp(-6.6, -12.4, f), Math.sin(f * Math.PI) * 1.2, V).toArray(), -0.6); if (f >= 1) { lying(kaito, 1 - sseg(t, 34.4, 35.4)); kaito.root.position.y += 0.15; } if (t >= 34.4) kaito.kneel(sseg(t, 34.4, 35.4)); }
        else if (t < 39.6) { kaito.place(...PL(-10.2, -12.4, 0, V).toArray(), 0.9); kaito.kneel(1 - sseg(t, 37.6, 38.6)); kaito.reach(pulse(t, 35.6, 37, 0.2), 'R'); kaito.face({ brow: 1, mouth: 0.4 }); }
        else if (t < 46.4) { const d = sseg(t, 39.8, 40.5); kaito.place(...PL(lerp(-10.2, 2.8, d), lerp(-12.4, -2.9, d), 0, V).toArray(), lerp(0.9, -Math.PI / 2, d));
          const sl = [41.4, 42.8, 44.2].find((s) => t >= s && t < s + 0.9); if (sl != null) kaito.slash(seg(t, sl, sl + 0.7)); else kaito.guard(1); }
        else if (t < 52.4) { kaito.place(...PL(2.8, -2.9, 0, V).toArray(), -Math.PI / 2); kaito.kneel(sseg(t, 46.4, 47)); kaito.set('spine', 0.5, 0, 0, 1); kaito.root.position.y += Math.sin(T * 6) * 0.01; }
        else if (t < 58.6) { const pu = pulse(t, 53.8, 54.6, 0.1); kaito.place(...PL(2.8, -2.9, 0, V).toArray(), -Math.PI / 2); kaito.kneel(1 - sseg(t, 52.4, 53.2)); kaito.set('spine', -0.3, 0, 0, sseg(t, 52.6, 53.2) * (1 - pu)); kaito.set('armL', -0.4, 0, 0.6, 1); kaito.set('armR', -0.4, 0, -0.6, 1); kaito.reach(pu, 'R'); kaito.root.position.x += Math.sin(T * 40) * 0.01 * (1 - pu); kaito.face({ brow: 1, mouth: 0.6 }); }
        else if (t < 75) { kaito.place(...PL(2.8, -2.9, 0, V).toArray(), t < 62 ? -Math.PI / 2 : -2.4); kaito.look(t >= 62 && t < 71 ? -0.5 : 0, t >= 71 ? 0.6 : 0, 1); kaito.face({ brow: 0.9, mouth: 0.1 });
          if (t >= 70.6) { kaito.set('armL', -1.3, 0, -0.3, 1); kaito.set('armR', -1.3, 0, 0.3, 1); kaito.set('foreL', -1.2, 0, 0, 1); kaito.set('foreR', -1.2, 0, 0, 1); kaito.set('handL', Math.sin(T * 30) * 0.05, 0, 0, 1); } }
        else { kaito.place(0.6, RFy, RFz - 0.7, 0); seiza(kaito, 1); kaito.mask.wear('off'); held.group.visible = true; held.set({ marks: ['gold', 'fox'], crack: 0.3 }).glow(0.5 + 0.9 * (0.5 + 0.5 * Math.sin(T * 3)) * sseg(t, 84.6, 85.4)).eyes(0);
          held.group.position.set(0.6, RFy + 0.72, RFz - 0.28); held.group.rotation.set(-0.5, Math.PI, 0); kaito.set('armL', -1.0, 0, -0.35, 1); kaito.set('armR', -1.0, 0, 0.35, 1); kaito.set('foreL', -0.9, 0, -0.3, 1); kaito.set('foreR', -0.9, 0, 0.3, 1); kaito.look(0, 0.5, 1); }
        for (const [a, b] of [[2.3, 3.6], [13, 14.8], [23.8, 24.8], [35.6, 37], [52.4, 53.8], [80.4, 81.6]]) if (T >= a && T <= b) kaito.talk(T, 1);
        // ---- Kagetsu
        F.show(kage); kage.idle(T); kage.setGhost(0, T);
        if (t < 5.3) { kage.place(...PL(-1.6, -5.9, 0.1, V).toArray(), -0.4); kage.setGhost(0.6, T); kage.reach(0.8, 'R'); if (T >= 0.2 && T <= 2) kage.talk(T, 0.6); }
        else if (possessed) { kage.root.position.copy(kaito.root.position); kage.root.rotation.copy(kaito.root.rotation); kage.setGhost(0.55 * pulse(t, 39.4, 46.4, 0.4), T);
          const sl = [41.4, 42.8, 44.2].find((s) => t >= s && t < s + 0.9); if (sl != null) kage.slash(seg(t, sl, sl + 0.7)); else kage.guard(1); if (T >= 41 && T <= 43) kage.talk(T, 0.5); }
        else if (t >= 46.4 && t < 50) { kage.place(...PL(1.6, -2.4, 0.2, V).toArray(), Math.PI / 2); kage.setGhost(0.7 * (1 - sseg(t, 49, 50)), T); if (T >= 48.2 && T <= 50) kage.talk(T, 0.5); }
        else if (t >= 32.8 && t < 39.4) { kage.place(...PL(-9.4, -11.6, 0.2, V).toArray(), 0.9); kage.setGhost(0.7 * sseg(t, 32.8, 33.6), T); if ((T >= 33.2 && T <= 35) || (T >= 37.4 && T <= 39.3)) kage.talk(T, 0.5); }
        else if (t >= 75.6) { kage.place(-0.5, RFy + 0.15, RFz - 1.0, 0.3); kage.setGhost(0.8 * sseg(t, 75.6, 76.4), T); kage.look(0.8, 0, 1); if ((T >= 76 && T <= 79) || (T >= 82.2 && T <= 87)) kage.talk(T, 0.5); }
        else kage.root.visible = false;
        // ---- Yume
        F.show(yume); yume.idle(T); yume.mask.wear('face'); yume.mask.glow(0.3);
        if (t >= 5.3 && t < 24.8) { yume.place(-0.6, RFy, RFz - 1.0, 0.2); yume.look(0.3, 0.15, 1); if (t >= 16.4) yume.point(sseg(t, 16.4, 17), 'L', -0.4); }
        else if (t >= 62.8 && t < 75) { const u = sseg(t, 62.8, 66); yume.place(...PL(lerp(-2, 1.2, u), lerp(-20, -6.4, u), 0, V).toArray(), 0.3); if (u < 1) yume.walk(T * 2, 1, 1); yume.mask.wear(t > 66.6 ? 'side' : 'face'); yume.face({ brow: 0.8, mouth: 0.3 }); }
        else yume.root.visible = false;
        for (const [a, b] of [[9.4, 12.6], [16.4, 18], [21.4, 23.2], [67.6, 69.2]]) if (T >= a && T <= b) yume.talk(T, 0.8);
        // ---- Devorado
        F.show(dev); dev.idle(T); dev.dissolve(0); dev.beast(1); dev.light.intensity = 1.8; dev.light.distance = 8; dev.mask.glow(1.3); dev.mask.eyes(1.6);
        let dx = -6, dz = -6, dy = 0, dry = Math.PI / 2;
        if (t < 5.3) { dx = -6; dz = -6.4; dry = 1.2; }
        else if (t < 16.4) dev.root.visible = false;
        else if (t < 17.0) { dy = (1 - seg(t, 16.4, 17.0)) * 12; }
        else if (t < 26.2) { dx = -6 + Math.sin(t * 0.7) * 1.2; dz = -6 + Math.cos(t * 0.5); dry = Math.PI / 2 + Math.sin(t * 0.9) * 1.2; }
        else if (t < 31) { dx = -4.2; dz = -6.0; dry = -2.2 + 0.8; }
        else if (t < 41.4) { const u = sseg(t, 31, 37); dx = lerp(-4.2, 1.2, u); dz = lerp(-6.0, -3.4, u); dry = Math.atan2(4.2 - dx, -2 - dz); }
        else if (t < 46) { const kb = sseg(t, 41.6, 42.1) + sseg(t, 43.0, 43.5) + sseg(t, 44.4, 45.1) * 1.4; dx = 1.2 - kb * 1.6; dz = -3.4 - kb * 0.3; dry = Math.PI / 2; }
        else if (t < 54) { const ch = sseg(t, 51.4, 52.8); dx = lerp(-4.8, -0.6, ch); dz = lerp(-4.2, -3.4, ch); dry = Math.PI / 2; }
        else if (t < 57.2) { const fl = sseg(t, 54.0, 54.8); dx = lerp(-0.6, -9.0, fl); dz = lerp(-3.4, -6, fl); dy = Math.sin(fl * Math.PI) * 1.4; dry = Math.PI / 2; }
        else if (t < 59) { const u = seg(t, 57.2, 59); dx = lerp(-9, -30, u); dz = lerp(-6, 12, u); dy = Math.sin(u * Math.PI) * 9; dry = -0.8; }
        else dev.root.visible = false;
        dev.place(...PL(dx, dz, dy, V).toArray(), dry);
        if ((t >= 17 && t < 26.2) || (t >= 31 && t < 37) || (t >= 51.4 && t < 52.8) || (t >= 57.2 && t < 59)) dev.walk(T * 1.8, 1, 1);
        const roar = Math.max(pulse(t, 17.2, 18.6, 0.3), pulse(t, 20.3, 21.6, 0.3), pulse(t, 50.4, 51.4, 0.2), pulse(t, 56.2, 57.2, 0.2), t < 5.3 ? 0.6 : 0); dev.set('head', -1.0, 0, 0, roar); dev.set('armL', -0.8, 0, 1.0, roar); dev.set('armR', -0.8, 0, -1.0, roar);
        if (t >= 28.8 && t < 30) dev.sweep(seg(t, 28.8, 29.8));
        if (t >= 45 && t < 50.4) { const dn = sseg(t, 45, 45.6) * (1 - sseg(t, 49.4, 50.4)); lying(dev, dn * 0.9); dev.root.position.y += 0.3 * dn; dev.place(...PL(-4.8, -4.2, 0.3 * dn, V).toArray(), Math.PI / 2); lying(dev, dn * 0.9); }
        if (t >= 54.8 && t < 57.2) { dev.kneel(1 - sseg(t, 55.6, 56.4)); }
        // ---- mãe e filha presas
        F.show(mom, kid); mom.idle(T); kid.idle(T); mom.mask.wear('side'); kid.mask.wear('face'); kid.mask.glow(0.2);
        if (roof) { mom.root.visible = kid.root.visible = false; }
        else { kid.place(...PL(4.4, -1.8, 0, V).toArray(), -2.4); kid.kneel(1); kid.set('armL', -2.2, 0, 0.4, 1); kid.set('armR', -2.2, 0, -0.4, 1);
          mom.place(...PL(5.4, -1.0, 0, V).toArray(), -2.2); mom.kneel(0.6); mom.reach(0.8, 'R'); mom.reach(0.8, 'L'); mom.face({ brow: 1, mouth: 0.5 });
          if (t >= 60) { kid.place(...PL(5.6, -0.4, 0, V).toArray(), -2.0); kid.kneel(0); mom.place(...PL(5.2, -1.2, 0, V).toArray(), -2.1); mom.kneel(0); mom.hug(0.6); kid.set('armL', -1.2, 0, -0.2, 1); }
          if (T >= 18.8 && T <= 20.6) mom.talk(T, 0.8); if (T >= 64 && T <= 66) kid.talk(T, 0.6); }
        // ---- multidão fugindo / olhando com medo
        crowd.forEach((c, i) => { F.show(c); c.idle(T); c.mask.wear(i % 2 ? 'face' : 'side'); if (roof) return (c.root.visible = false);
          const a0 = (i / crowd.length) * Math.PI * 2, run = sseg(t, 16.8 + i * 0.2, 22 + i * 0.2);
          if (t < 26) { const r0 = 5 + i, r1 = 26 + i * 2; c.place(...PL(Math.cos(a0) * lerp(r0, r1, run), -6 + Math.sin(a0) * lerp(r0, r1, run), 0, V).toArray(), Math.atan2(Math.cos(a0), Math.sin(a0))); if (run > 0 && run < 1) c.walk(T * 2.2, 1, 1); if (run >= 1) c.root.visible = false; }
          else if (t >= 59) { const x = 9.6 + (i % 3) * 1.3, z = -6 + Math.floor(i / 3) * 2.2 + (i % 2); c.place(...PL(x, z, 0, V).toArray(), -2.0 + i * 0.1); c.set('spine', -0.15, 0, 0, 1); c.face({ brow: 1, mouth: 0.3 }); c.set('armL', -0.5, 0, -0.2, i % 2); }
          else c.root.visible = false; });
        // ---- efeitos
        arcs.forEach((a, k) => { const s = [41.4, 42.8, 44.2][k]; if (t >= s + 0.2 && t < s + 0.9) { a.position.copy(PL(1.8, -2.9, 1.2, V)); a.rotation.set(0, Math.PI / 2, [0.5, -0.7, 0][k]); a.userData.set(seg(t, s + 0.2, s + 0.9), T); a.visible = true; } else a.userData.set(0, T); });
        if (t < 5.3 || (t >= 53.2 && t < 58)) { red.u.uStagger.value = 2; red.u.uDirBias.value.set(0, 0.8, 0); red.set(t < 5.3 ? PL(-1, -5, 1.0, V) : PL(2.8, -2.9, 1.1, V), t < 5.3 ? t : t - 53.2, [0.4, 0.7, 0.4]); }
        ringR.visible = t >= 54 && t < 55.2; if (ringR.visible) { const a = seg(t, 54, 55.2); ringR.position.copy(PL(2.0, -2.9, 1.2, V)); ringR.lookAt(cam.p); ringR.scale.setScalar(1 + a * 8); ringR.material.opacity = 1 - a; F.wave(1, ringR.position, (t - 54) * 6, 0.05 * (1 - a)); }
        if (t >= 39.4 && t < 41) { F.blue[0].set(PL(-10.2, -12.4, 1.2, V), t - 39.4, [0.3, 0.6, 0.3]); }
        // ---- câmera
        const C = (p, l, fov, shake = 0) => { cam.p.copy(p); cam.l.copy(l); cam.fov = fov; cam.shake = shake; };
        const KP = kaito.root.position, DP = dev.root.position, R = (x, y, z) => new THREE.Vector3(x, y, z);
        if (t < 2.6) C(P(-1.35, 1.1, -4.15), P(-1.0, 1.02, -5), 30 + t, 0.4);                 // máscara rachando
        else if (t < 5.3) C(P(-4.4, 2.2, -1.2), P(-1.3, 1.0, -5.0), 50, 0.6);
        else if (t < 9.4) { const u = easeInOut(seg(t, 5.3, 9.4)); C(R(3.5, RFy + 3 - u, RFz - 6 + u * 2), R(0, RFy + 0.5, RFz + 40), 54); }
        else if (t < 13) C(R(-1.8, RFy + 1.6, RFz + 0.6), R(-0.6, RFy + 1.45, RFz - 1.0), 40);
        else if (t < 16.4) C(R(1.9, RFy + 1.6, RFz + 0.9), R(0.6, RFy + 1.45, RFz - 0.9), 40);
        else if (t < 20.4) C(P(-12, 3.4, -20), P(-6, 1.0, -6), 50, t < 17.6 ? 0.8 : 0.2);
        else if (t < 22.6) C(P(3.0, 1.2, -4.2), P(4.6, 0.8, -1.6), 46);                                                    // mãe e filha
        else if (t < 24.8) C(R(1.6, RFy + 1.5, RFz + 0.8), R(0.6, RFy + 1.45, RFz - 0.6), 40);
        else if (t < 29.4) C(P(3, 1.8, -15), R(DP.x, DP.y + 1.4, DP.z), 52, 0.3);
        else if (t < 31) C(P(-5, 2.2, -16.5), R(KP.x, KP.y + 0.8, KP.z), 56, t > 30 ? 0.8 : 0.3);
        else if (t < 35.6) C(P(-6.6, 1.0, -14.6), R(DP.x, 1.6, DP.z), 46);
        else if (t < 39.4) C(P(-8.4, 1.0, -13.8), P(-10.2, 1.0, -12.4), 42);
        else if (t < 41.2) C(P(-6.2, 1.6, -9.2), R(KP.x, KP.y + 1.2, KP.z), 54, 0.3);
        else if (t < 46.4) C(P(2.0, 1.7, 2.6), P(0.4, 1.4, -3.2), 52, [41.7, 43.1, 44.5].some((s) => t >= s && t < s + 0.3) ? 0.8 : 0.2);
        else if (t < 50.4) C(P(1.2, 1.0, -2.3), P(2.8, 0.95, -2.9), 40);
        else if (t < 52.4) C(P(-0.4, 0.8, -1.8), R(DP.x, DP.y + 1.8, DP.z), 50, 0.3);
        else if (t < 54) C(P(1.95, 1.62, -2.75), P(2.8, 1.5, -2.9), 30, 0.5);                                               // rachadura
        else if (t < 58.6) C(P(4.6, 1.4, 1.2), P(-3, 1.2, -4.4), 58, t < 55.4 ? 1.0 : 0.3);
        else if (t < 62) C(P(1.8, 1.55, -3.3), P(2.8, 1.5, -2.9), 34);
        else if (t < 67.6) C(P(2.4, 1.3, -4.6), P(5.6, 0.9, -0.9), 50);                                                     // os civis com medo
        else if (t < 71) C(P(2.0, 1.6, -0.6), P(1.4, 1.4, -6.0), 46);
        else if (t < 75) C(P(1.6, 1.05, -4.0), P(2.8, 1.2, -2.9), 42);
        else if (t < 84.6) { const u = easeInOut(seg(t, 75, 84.6)); C(R(2.4 - u * 0.6, RFy + 1.4, RFz + 2.4 - u * 0.5), R(0, RFy + 0.9, RFz - 0.6), 46); }
        else C(R(0.6, RFy + 0.66, RFz + 0.5), R(0.6, RFy + 0.5, RFz - 0.28), 34 + seg(t, 84.6, 90) * 4);
        // ---- tela
        if (t < 5.3) { F.stage.fx.uSat.value = 0.7; F.stage.fx.uVignette.value = 1.6; }
        if ((t >= 30.2 && t < 30.5) || (t >= 53.4 && t < 54)) F.stage.fx.uFreeze.value = 0.3;
        if (possessed) F.stage.fx.uSat.value = 0.8;
        const rf = Math.max(pulse(t, 0.1, 0.4, 0.05), pulse(t, 2.4, 2.7, 0.05), pulse(t, 4.0, 4.3, 0.05), pulse(t, 53.4, 53.8, 0.05), pulse(t, 54, 54.4, 0.05)) * 0.3 * (t > 50 ? 0.5 : 1);
        if (rf > 0.001) F.stage.flash(1, 0.15, 0.08, rf); else F.stage.flash(0.8, 0.9, 1, pulse(t, 16.4, 16.7, 0.05) * 0.3 + pulse(t, 39.4, 39.8, 0.05) * 0.3 + [41.7, 43.1, 44.5].reduce((m, s) => Math.max(m, pulse(t, s, s + 0.2, 0.04)), 0) * 0.2);
        F.end(T);
      },
    };
  },
};
