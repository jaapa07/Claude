import * as THREE from 'three';
import { seg, sseg, lerp, pulse, clamp, TAU, easeOut, easeInOut } from '../timeline/util.js';
import { NeonCity, HQ } from '../environments/neon_city.js';
import { Rain } from '../particles/particles.js';
import { makeKaitoM, makeGoda, makeGuard, makeKagetsu, makeDevorado } from '../characters/mascara_cast.js';
import { lying } from '../characters/people.js';
import { makeSlashArc } from '../shaders/energy.js';
import { wantedTex } from '../characters/masks.js';
import { composeFrom } from '../audio/score.js';

// MÁSCARA EM BRANCO · EP. 2 — "A Voz na Máscara"
// 0–5.3 gancho (o salto curto demais) · 5.3–16.3 Passo Fantasma · 16.3–30.4 perseguição pelos telhados
// 30.4–46 a Guarda cerca o Devorado · 46–57.4 Kaito luta pelo irmão · 57.4–62 a lança e a garra
// 62–74 "Kai...to" · 74–82.4 Gōda declara Kaito cúmplice · 82.4–90 holofotes: procurado.
const V = new THREE.Vector3(), V2 = new THREE.Vector3(), A = new THREE.Vector3(), K = new THREE.Vector3(), D = new THREE.Vector3();
const Z = -2, ZD = -1;

/** trajetória por trechos: [t0, t1, x0, y0, z0, x1, y1, z1, alturaDoArco] → posição (pura em t) */
function track(segs) {
  return (t, out) => {
    let s = segs[0]; for (const q of segs) { s = q; if (t <= q[1]) break; }
    const u = clamp((t - s[0]) / (s[1] - s[0] || 1)), h = s[8] || 0;
    out.set(lerp(s[2], s[5], u), lerp(s[3], s[6], u) + 4 * h * u * (1 - u), lerp(s[4], s[7], u));
    return h > 0 && u > 0 && u < 1 ? u : -1;                                     // u do salto (ou -1 no chão)
  };
}
export const score = {
  compose(S) {
    composeFrom(S, { root: 110, bpm: 96, theme: [[0, 0, 1], [1, 3, 0.5], [1.5, 7, 1.5], [3, 5, 0.5], [3.5, 3, 1], [4.5, 2, 0.5], [5, 0, 2]], themes: [[12.9, 0.14, 0], [62.4, 0.12, 0]],
      sections: [
        { t0: 0, t1: 5.3, chord: [0, 3, 7, 10], strings: 1.5, choir: 1.0, taiko: 'X.xX.xX.', e: 1.2 },
        { t0: 5.3, t1: 12.9, chord: [3, 7, 10, 14], harp: true, pattern: [0, 1, 2, 3], strings: 0.9, choir: 0.9, e: 0.6 },
        { t0: 12.9, t1: 16.3, chord: [5, 9, 12, 16], harp: true, strings: 1.0, e: 0.7 },
        { t0: 16.3, t1: 30.4, chord: [0, 3, 7, 12], koto: true, fast: true, strings: 1.3, taiko: 'X.xxX.xX', e: 1.05 },
        { t0: 30.4, t1: 46, chord: [0, 3, 6, 10], strings: 1.1, choir: 0.7, taiko: 'X.....x.', e: 0.8 },
        { t0: 46, t1: 57.4, chord: [0, 3, 7, 10], koto: true, fast: true, strings: 1.5, choir: 1.0, taiko: 'X.xxX.xX', e: 1.2 },
        { t0: 57.4, t1: 62, chord: [8, 12, 15, 19], strings: 1.3, choir: 1.2, e: 0.9 },
        { t0: 62, t1: 74, chord: [3, 7, 10, 14], harp: true, pattern: [0, 2, 1, 3], strings: 0.9, choir: 0.6, e: 0.55 },
        { t0: 74, t1: 82.4, chord: [0, 1, 5, 8], strings: 1.2, choir: 1.0, taiko: 'X...X...', e: 0.85 },
        { t0: 82.4, t1: 90, chord: [0, 3, 7, 10], strings: 1.5, choir: 1.3, taiko: 'X.xxX.xX', e: 1.15 },
      ] });
  },
  cues: [
    [0, 'boom', 0.8, 40, 2.4], [0.02, 'bed', 5.2, 0.12, 'highpass', 3000, 0.5, 0], ...[...Array(9)].map((_, i) => [0.1 + i * 0.26, 'step', 0.13, 220]),
    [2.4, 'whoosh', 1.4, 0.45, 300, 2600, 0], [3.9, 'riser', 1.3, 0.35], [5.25, 'freeze', 0.6], [5.3, 'boom', 1, 30, 3.4],
    [5.4, 'bed', 7.5, 0.05, 'lowpass', 500, 0.7, 0], [6.0, 'shimmer', 2.6, 0.12, 700, 24], [9.3, 'riser', 0.8, 0.25],
    ...[10.1, 10.8, 11.5, 12.2].map((t, i) => [t, 'bell', [392, 494, 587, 784][i], 0.2, 1.6]), ...[10.1, 10.8, 11.5, 12.2].map((t) => [t, 'whoosh', 0.3, 0.2, 800, 2600, 0]), [12.9, 'boom', 0.5, 60, 1.2],
    [16.3, 'bed', 14, 0.08, 'highpass', 3000, 0.5, 0], ...[...Array(12)].map((_, i) => [16.4 + i * 0.27, 'step', 0.12, 220]), [19.6, 'whoosh', 1.4, 0.4, 300, 2400, 0], [20.3, 'bell', 587, 0.16, 1.4],
    [18.4, 'rumble', 4, 0.35], ...[...Array(14)].map((_, i) => [21.1 + i * 0.27, 'step', 0.12, 220]), [22.6, 'whale', 70, 1.8, 0.35], [24.0, 'boom', 0.6, 50, 1.4],
    [26, 'heart', 0.3], [27.2, 'heart', 0.32], [28.4, 'heart', 0.34], [30.4, 'whoosh', 0.8, 0.3, 3000, 300, 0], ...[31.1, 31.2, 31.3, 31.4].map((t) => [t, 'boom', 0.3, 70, 0.8]),
    [36.0, 'whoosh', 1.4, 0.45, 300, 3000, 0], [36.7, 'bell', 523, 0.18, 1.6], [37.4, 'boom', 0.7, 44, 1.8],
    [43.8, 'riser', 1.6, 0.3], [44.4, 'shimmer', 1.2, 0.16, 1500, 16], [44.4, 'bell', 392, 0.2, 2],
    [47.0, 'whoosh', 0.4, 0.35, 600, 3000, 0.3], [47.4, 'freeze', 0.4], [49.9, 'whoosh', 0.4, 0.35, 3000, 600, -0.3], [50.0, 'freeze', 0.4],
    [51.6, 'whoosh', 0.5, 0.5, 300, 3200, 0], [51.8, 'clash', 0.7], [52.0, 'clash', 0.6], [52.4, 'boom', 0.5, 60, 1.2], [53.6, 'bell', 659, 0.18, 1.2], [53.7, 'whoosh', 0.4, 0.3, 2000, 500, 0],
    [54.6, 'boom', 0.6, 50, 1.4], [55.2, 'boom', 0.4, 70, 1], [56.2, 'clash', 0.5], [56.3, 'boom', 0.6, 48, 1.4], [57.0, 'boom', 0.4, 70, 1],
    [59.4, 'whoosh', 0.7, 0.45, 500, 3500, 0], [60.1, 'clash', 0.9], [60.1, 'freeze', 0.5], [60.2, 'boom', 0.8, 40, 2], [61.2, 'shatter', 0.5, 0.25, 10],
    [62.4, 'bed', 11, 0.05, 'lowpass', 500, 0.7, 0], [64.6, 'heart', 0.35], [65.8, 'heart', 0.38], [66.4, 'shimmer', 2, 0.14, 700, 20], [69.2, 'whale', 74, 2, 0.5], [69.8, 'boom', 0.8, 36, 2.6], [69.9, 'whoosh', 1.4, 0.5, 300, 2400, 0],
    [74.4, 'bed', 8, 0.06, 'bandpass', 400, 0.6, 0], [74.4, 'boom', 1, 32, 3], [76.8, 'boom', 0.6, 46, 1.6], [76.8, 'shimmer', 0.8, 0.1, 400, 10],
    [82.4, 'boom', 1, 30, 3], ...[...Array(10)].map((_, i) => [82.6 + i * 0.7, 'tick', 0.2, 900]), [83, 'riser', 3, 0.25], [86.5, 'whoosh', 2, 0.4, 2000, 300, 0], [87.6, 'boom', 1, 32, 3],
  ],
};

export default {
  build(F) {
    const cam = F.cam;
    const city = new NeonCity({ heights: { '2,0': 14, '3,0': 12, '4,0': 13 } }); F.addSet(city.group);
    const RA = city.roofs['1,0'], RB = city.roofs['2,0'], RC = city.roofs['3,0'], RD = city.roofs['4,0'];
    const eA = RA.x + RA.w / 2, sB = RB.x - RB.w / 2, eB = RB.x + RB.w / 2, sC = RC.x - RC.w / 2, eC = RC.x + RC.w / 2, sD = RD.x - RD.w / 2;
    const gAB = sB - eA, Ay = RA.y, By = RB.y, Cy = RC.y, Dy = RD.y;
    const rain = new Rain(3000, 23); F.addSet(rain.mesh);
    const arc = makeSlashArc(0x7fd4ff, 0.4, 1.3, 2.6); F.addSet(arc);
    // anéis do Passo Fantasma
    const ringM = new THREE.MeshBasicMaterial({ color: 0x6ac8ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
    const rings = [...Array(6)].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.5, 40).rotateX(-Math.PI / 2), ringM.clone()); F.addSet(m); return m; });
    // lança arremessada
    const thrown = new THREE.Group(); thrown.add(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.9, 6).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x1a1a1e })));
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.3, 4).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x5ab8ff, toneMapped: false })); tip.position.x = -1.05; thrown.add(tip); F.addSet(thrown);
    // cartaz de procurado na torre da Guarda
    const wanted = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 12.6), new THREE.MeshBasicMaterial({ map: wantedTex(), toneMapped: false, transparent: true })); wanted.position.set(HQ.x, 34, HQ.z + 9.3); F.addSet(wanted);
    // holofotes
    const beamM = new THREE.MeshBasicMaterial({ color: 0xd8e8ff, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const beams = [0, 1, 2].map((i) => { const g = new THREE.Group(); const cone = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1, 24, 1, true).translate(0, -0.5, 0).rotateX(-Math.PI / 2), beamM); g.add(cone);
      const sp = new THREE.SpotLight(0xe8f0ff, 0, 160, 0.07, 0.5, 1); g.add(sp); g.add(sp.target); sp.target.position.set(0, 0, 1); F.addSet(g); return { g, cone, sp, src: new THREE.Vector3(HQ.x - 6 + i * 6, 70 + i * 8, HQ.z + 6) }; });

    const hqL = new THREE.PointLight(0xffb060, 60, 30, 1.6); hqL.position.set(HQ.x, 6, HQ.z + 16); F.addSet(hqL);
    const kaito = F.addActor(makeKaitoM(['gold'])), kage = F.addActor(makeKagetsu()), dev = F.addActor(makeDevorado('tiger', 9)), goda = F.addActor(makeGoda());
    const guards = [0, 1, 2, 3].map((i) => F.addActor(makeGuard(i)));

    // ---- trajetórias
    const kTrack = track([
      [0, 2.4, eA - 11, Ay, Z, eA - 0.3, Ay, Z, 0],
      [2.4, 5.3, eA - 0.3, Ay, Z, eA + gAB * 0.66, Ay - 1.0, Z, 2.2],
      [5.3, 10.1, eA + gAB * 0.66, Ay - 1.0, Z, eA + gAB * 0.7, Ay - 1.6, Z, 0],
      [10.1, 10.8, eA + gAB * 0.7, Ay - 1.6, Z, eA + gAB * 0.78, By - 2.0, Z, 0.5],
      [10.8, 11.5, eA + gAB * 0.78, By - 2.0, Z, eA + gAB * 0.88, By - 0.6, Z, 0.5],
      [11.5, 12.2, eA + gAB * 0.88, By - 0.6, Z, sB - 0.2, By + 0.9, Z, 0.5],
      [12.2, 12.9, sB - 0.2, By + 0.9, Z, sB + 1.8, By, Z, 0.6],
      [12.9, 16.3, sB + 1.8, By, Z, sB + 1.8, By, Z, 0],
      [16.3, 19.6, sB + 1.8, By, Z, eB - 0.3, By, Z, 0],
      [19.6, 21.0, eB - 0.3, By, Z, sC + 1.2, Cy, Z, 2.5],
      [21.0, 25.0, sC + 1.2, Cy, Z, eC - 0.8, Cy, Z, 0],
      [25.0, 36.0, eC - 0.8, Cy, Z, eC - 0.8, Cy, Z, 0],
      [36.0, 37.4, eC - 0.8, Cy, Z, sD + 6.5, Dy, Z, 3.5],
      [37.4, 47.4, sD + 6.5, Dy, Z, sD + 6.5, Dy, Z, 0],
      [47.4, 47.9, sD + 6.5, Dy, Z, sD + 6.4, Dy, Z + 0.8, 0],
      [47.9, 49.4, sD + 6.4, Dy, Z + 0.8, sD + 6.6, Dy, Z, 0],
      [49.4, 51.2, sD + 6.6, Dy, Z, sD + 6.6, Dy, Z, 0],
      [51.2, 51.8, sD + 6.6, Dy, Z, sD + 7.6, Dy, Z, 0],
      [51.8, 53.6, sD + 7.6, Dy, Z, sD + 7.6, Dy, Z, 0],
      [53.6, 54.2, sD + 7.6, Dy, Z, sD + 12.4, Dy, Z + 2.0, 0.8],
      [54.2, 55.4, sD + 12.4, Dy, Z + 2.0, sD + 12.4, Dy, Z + 2.0, 0],
      [55.4, 56.0, sD + 12.4, Dy, Z + 2.0, sD + 10.6, Dy, Z - 0.5, 0.5],
      [56.0, 57.2, sD + 10.6, Dy, Z - 0.5, sD + 10.6, Dy, Z - 0.5, 0],
      [57.2, 59.0, sD + 10.6, Dy, Z - 0.5, sD + 6.2, Dy, Z, 0],
      [59.0, 90, sD + 6.2, Dy, Z, sD + 6.2, Dy, Z, 0],
    ]);
    const dTrack = track([
      [0, 2.6, sB + 1.5, By, ZD, sB + 10, By, ZD, 0],
      [2.6, 13.6, sB + 10, By, ZD, eB - 1.5, By, ZD, 0],
      [13.6, 15.2, eB - 1.5, By, ZD, sC + 2, Cy, ZD, 3],
      [15.2, 22.6, sC + 2, Cy, ZD, eC - 0.5, Cy, ZD, 0],
      [22.6, 24.0, eC - 0.5, Cy, ZD, sD + 4, Dy, ZD, 2.5],
      [24.0, 59.5, sD + 4, Dy, ZD, sD + 4, Dy, ZD, 0],
      [59.5, 60.1, sD + 4, Dy, ZD, sD + 7.4, Dy, Z + 0.4, 1.2],
      [60.1, 69.8, sD + 7.4, Dy, Z + 0.4, sD + 7.4, Dy, Z + 0.4, 0],
      [69.8, 71.6, sD + 7.4, Dy, Z + 0.4, sD + 9, Dy + 1, Z - 24, 7],
    ]);
    const G = [[sD + 10.0, Z - 2.4], [sD + 10.0, Z + 2.2], [sD + 11.2, Z + 3.2], [sD + 12.0, Z - 0.4]];
    const steps = [[10.1, 0], [10.8, 1], [11.5, 2], [12.2, 3], [20.3, 4], [36.7, 5]];        // (tempo, anel)
    const stepPos = steps.map(([ts]) => { const p = new THREE.Vector3(); kTrack(ts, p); return p; });
    const H = (a, h = 1.45) => V.copy(a.root.position).add(V2.set(0, h, 0));

    return {
      update(T) {
        const t = T; F.begin(T);
        const ku = kTrack(t, K), du = dTrack(t, D);
        const hq = t >= 74.4 && t < 82.4;
        // ---- atmosfera e cenário
        F.atmo.apply('neon', 'storm', hq ? 0.1 : 0.25, T, hq ? V.set(HQ.x, 0, HQ.z) : K);
        city.group.visible = true; city.update(T, 1);
        rain.u.uBox.value.set(26, 18, 26); rain.update(T, T, F.ahead(8), hq ? 0.15 : t < 30.4 ? 0.7 : 0.45, 0);
        F.fill.intensity = 3.4; hqL.visible = hq;
        // ---- Kaito
        F.show(kaito); kaito.idle(T); kaito.fireEyes(0); kaito.wind = 1; kaito.mask.set({ marks: ['gold'] });
        const masked = t >= 44.0 && t < 62.6; kaito.mask.wear(masked ? 'face' : t >= 62.6 && t < 74.4 ? 'up' : 'side');
        const stepGlow = Math.max(...steps.map(([ts]) => pulse(t, ts - 0.05, ts + 0.6, 0.15)));
        kaito.mask.glow(0.3 + stepGlow * 1.2 + (masked ? 0.4 + pulse(t, 44.2, 46, 0.3) * 1.2 : 0));
        let ry = Math.PI / 2;
        if (t >= 57.2 && t < 59) ry = -Math.PI / 2; else if (t >= 59 && t < 61.2) ry = lerp(-Math.PI / 2, Math.PI / 2, sseg(t, 60.2, 61.2)) ; else if (t >= 70 && t < 82.4) ry = lerp(Math.PI / 2, Math.PI * 0.95, sseg(t, 70, 70.8));
        else if (t >= 82.4) ry = Math.PI / 2 + Math.sin(t * 0.9) * 0.6;
        kaito.place(K.x, K.y, K.z, ry);
        if (hq) kaito.root.visible = false;
        const running = (t < 2.4) || (t >= 16.3 && t < 19.6) || (t >= 21 && t < 25) || (t >= 57.2 && t < 59);
        if (running) kaito.walk(T * (t >= 57.2 ? 1.2 : 2.1), 1, t >= 57.2 ? 0 : 1);
        if (ku >= 0) {                                                                  // no ar: pernas recolhidas
          const tuck = Math.sin(ku * Math.PI); kaito.set('legL', -1.3 * tuck, 0, 0.1, 1); kaito.set('shinL', 1.6 * tuck, 0, 0, 1); kaito.set('legR', -0.6 * tuck, 0, -0.1, 1); kaito.set('shinR', 1.2 * tuck, 0, 0, 1);
          kaito.set('armL', -0.6, 0, 0.9, 1); kaito.set('armR', -0.6, 0, -0.9, 1);
        }
        if (t >= 5.3 && t < 10.1) { const fl = sseg(t, 5.3, 6.4); kaito.set('armL', -0.4, 0, 1.6, fl); kaito.set('armR', -0.4, 0, -1.6, fl); kaito.set('legL', 0.3, 0, 0.2, fl); kaito.set('legR', -0.4, 0, -0.2, fl); kaito.root.rotation.z = Math.sin(t * 0.8) * 0.1 * fl; kaito.face({ brow: 0.9, mouth: 0.3, blink: t > 8.4 ? 1 : 0 }); }
        if (t >= 25 && t < 36) { kaito.kneel(0.8); kaito.look(0, 0.1, 1); kaito.face({ brow: 0.8 }); }
        if (t >= 37.4 && t < 47.4) { kaito.guard ? kaito.guard(sseg(t, 43.8, 44.4)) : 0; kaito.set('legL', -0.4, 0, 0.25, 1); kaito.set('legR', 0.3, 0, -0.25, 1); kaito.face({ brow: 1 }); }
        if (t >= 47.4 && t < 49.4) { const d = pulse(t, 47.3, 48.4, 0.15); kaito.set('spine', 0, 0, 0.5, d); kaito.set('head', 0, 0, 0.3, d); }
        if (t >= 49.4 && t < 51.2) kaito.kneel(pulse(t, 49.8, 50.7, 0.15));
        if (t >= 51.2 && t < 53.6) kaito.sweep(seg(t, 51.2, 52.3));
        if (t >= 54.2 && t < 55.4) kaito.reach(pulse(t, 54.3, 55.2, 0.15), 'R');
        if (t >= 55.4 && t < 57.2) { const kk = pulse(t, 55.9, 56.8, 0.15); kaito.set('legR', -1.6, 0, 0, kk); kaito.set('spine', -0.3, 0, 0, kk); kaito.set('armL', -0.4, 0, 1.0, kk); }
        if (t >= 61.2 && t < 70) { kaito.look(0, -0.4, 1); kaito.face({ brow: 0.4, mouth: 0.1 }); kaito.set('armR', -0.9, 0, 0.1, sseg(t, 66.8, 67.8)); kaito.set('foreR', -0.4, 0, 0, sseg(t, 66.8, 67.8)); }
        if (t >= 70 && t < 74.4) { kaito.reach(sseg(t, 71.2, 71.8) * (1 - sseg(t, 73.2, 74.2)), 'R'); kaito.look(0, -0.5, 1); kaito.face({ brow: 1, mouth: 0.5 }); }
        if (t >= 82.4) { kaito.face({ brow: 0.9 }); kaito.look(Math.sin(t * 1.3) * 0.4, -0.2, 1); kaito.set('armL', -0.2, 0, 0.4, 1); kaito.set('armR', -0.2, 0, -0.4, 1); }
        for (const [a, b] of [[0.15, 1.1], [3.3, 4.2], [13.3, 14.6], [38.0, 39.6], [43.8, 44.8], [63.2, 64.6], [71.4, 72.2]]) if (T >= a && T <= b) kaito.talk(T, 1);
        // ---- Kagetsu
        F.show(kage); kage.idle(T); kage.setGhost(0, T);
        const kg = (k, x, y, z, ry2) => { kage.place(x, y + Math.sin(T * 1.2) * 0.05, z, ry2); kage.setGhost(k, T); };
        if (t >= 5.5 && t < 12.9) kg(sseg(t, 5.5, 6.6) * 0.9, K.x - 0.9, K.y + 0.3, K.z - 0.8, Math.PI / 2 + 0.4);
        else if (t >= 14.6 && t < 16.3) kg(sseg(t, 14.6, 15.2) * (1 - sseg(t, 15.9, 16.3)) * 0.8, K.x - 0.4, K.y + 0.1, K.z - 1.0, Math.PI / 2 + 0.6);
        else if (t >= 26 && t < 30.4) kg(sseg(t, 26, 26.8) * (1 - sseg(t, 29.6, 30.4)) * 0.8, K.x - 0.2, K.y + 0.1, K.z - 1.1, Math.PI / 2);
        else if (t >= 46 && t < 57.4) kg(0.35 + 0.35 * Math.max(pulse(t, 46.2, 47.6, 0.2), pulse(t, 49, 50.4, 0.2)), K.x - 0.7, K.y + 0.15, K.z - 0.5, Math.PI / 2);
        else if (t >= 57.4 && t < 58.8) kg(0.7 * pulse(t, 57.4, 58.8, 0.3), K.x + 0.6, K.y + 0.1, K.z + 0.8, -Math.PI / 2);
        else if (t >= 82.8) kg(sseg(t, 82.8, 83.6) * 0.85, K.x - 0.4, K.y + 0.15, K.z - 0.9, Math.PI / 2 + 0.3);
        else kage.root.visible = false;
        if ((T >= 1.3 && T <= 2.6) || (T >= 5.8 && T <= 10.6) || (T >= 14.9 && T <= 16) || (T >= 26.4 && T <= 29) || (T >= 46.4 && T <= 47) || (T >= 49.2 && T <= 49.8) || (T >= 57.4 && T <= 58.6) || (T >= 83.4 && T <= 86.2)) kage.talk(T, 0.6);
        // ---- Devorado
        F.show(dev); dev.idle(T); dev.dissolve(0); dev.beast(1); dev.light.intensity = 1.6; dev.light.distance = 7;
        const calm = sseg(t, 66.2, 67.4) * (1 - sseg(t, 68.6, 69.3));
        dev.mask.glow(1.2 + 0.4 * Math.sin(T * 6) - calm * 0.8); dev.crackMat.emissiveIntensity = (1.2 + 0.5 * Math.sin(T * 5)) * (1 - calm * 0.75);
        dev.mask.eyes(1.6, calm > 0.5 ? 0x5ab8ff : 0xff3a1a);
        let dry = Math.PI / 2; if (t >= 60.1) dry = -Math.PI / 2; if (t >= 69.8) dry = Math.PI;
        dev.place(D.x, D.y, D.z, dry);
        if (du >= 0 || (t < 2.6) || (t >= 15.2 && t < 22.6)) dev.walk(T * (t < 2.6 ? 2.2 : 1.6), 1, 1);
        if (t >= 2.6 && t < 13.6) { dev.set('head', -0.3, -0.8, 0, pulse(t, 2.8, 4.8, 0.4)); }
        if (t >= 24 && t < 59.5) { const br = 0.5 + 0.5 * Math.sin(T * 3); dev.kneel(0.8); dev.set('armL', -0.3, 0, 0.5, 1); dev.set('spine', 0.6 + br * 0.08, 0, 0, 1); dev.set('head', -0.2 - pulse(t, 32.4, 34, 0.3) * 0.6, 0, 0, 1); dev.light.intensity = 1.0 + br * 0.4; }
        if (t >= 59.5 && t < 61.2) { dev.set('armR', -2.0, 0, -0.3, 1); dev.set('foreR', -0.4, 0, 0, 1); }
        if (t >= 61.2 && t < 69.8) { const raise = sseg(t, 61.4, 62.4) * (1 - sseg(t, 66.6, 67.6)); dev.set('armR', -2.6, 0, -0.4, raise); dev.set('foreR', -0.6, 0, 0, raise); dev.set('spine', 0.25, 0, 0, 1); dev.set('head', -0.3 + calm * 0.3, 0, calm * 0.3, 1);
          const roar = pulse(t, 69, 69.9, 0.2); dev.set('head', -1.0, 0, 0, roar); dev.set('armL', -0.8, 0, 1.0, roar); dev.set('armR', -0.8, 0, -1.0, roar); }
        if (T >= 66.2 && T <= 67.8) dev.talk(T, 1);
        if (t >= 71.6 || hq) dev.root.visible = false;
        // ---- Guarda no telhado (ou em formação no quartel)
        guards.forEach((g, i) => { F.show(g); g.idle(T); g.spear.visible = true; g.spear.rotation.set(0.1, 0, 0); g.mask.glow(1.2);
          if (hq) { const gx = HQ.x + [-2.4, 2.4, -4.6, 4.6][i], gz = HQ.z + [10.6, 10.6, 10.0, 10.0][i]; g.place(gx, 0, gz, 0); g.set('armR', -0.2, 0, -0.1, 1); return; }
          if (t < 30.6 || t >= 74.4) return (g.root.visible = false);
          const [gx0, gz0] = G[i]; const adv = (i < 2) ? sseg(t, 37.6, 46) * 1.6 : sseg(t, 37.6, 46) * 0.6;
          let x = gx0 - adv, z = gz0, y = Dy + Math.max(0, 1 - seg(t, 30.6 + i * 0.1, 31.1 + i * 0.1)) ** 2 * 9, ryg = -Math.PI / 2;
          g.set('armR', -0.9, 0, 0.1, 1); g.set('foreR', -0.6, 0, 0, 1); g.spear.rotation.x = 1.1;                    // lança em guarda
          if (t < 32) g.kneel(pulse(t, 31.0 + i * 0.1, 32, 0.2));
          let down = 0, fly = 0;
          if (i === 0) { const th = pulse(t, 46.9, 47.9, 0.15); g.reach(th, 'R'); g.spear.rotation.x = 1.1 + th * 0.4; x -= th * 0.6; fly = sseg(t, 51.8, 52.4); down = sseg(t, 52.2, 52.8); }
          if (i === 1) { const sw = pulse(t, 49.6, 50.6, 0.15); g.sweep(sw > 0 ? seg(t, 49.6, 50.6) : 0, sw); fly = sseg(t, 51.9, 52.5); down = sseg(t, 52.3, 52.9); }
          if (i === 2) { fly = sseg(t, 54.5, 55.1); down = sseg(t, 54.9, 55.5); }
          if (i === 3) { fly = sseg(t, 56.2, 56.7); down = sseg(t, 56.5, 57.1) * (1 - sseg(t, 58.4, 59.0)); }
          if (fly > 0) { const dir = i === 2 ? [1.6, 1.4] : i === 3 ? [2.0, -0.2] : [1.8, i ? 0.6 : -0.6]; x += dir[0] * fly; z += dir[1] * fly; y += Math.sin(fly * Math.PI) * 0.6; }
          g.place(x, y, z, ryg); if (down > 0) { lying(g, down); g.root.position.y += 0.15 * down; g.spear.visible = i !== 3; }
          if (i === 3 && t >= 58.4) { g.kneel(sseg(t, 58.4, 59)); const thr = seg(t, 59.0, 59.5); g.set('armR', lerp(-2.6, -1.2, thr), 0, -0.2, 1); g.spear.visible = t < 59.4; g.face({ brow: -0.8 }); }
          if ((i === 3) && ((T >= 32.6 && T <= 35.6) || (T >= 40.6 && T <= 43.2))) g.talk(T, 0.6);
        });
        // lança no ar → presa na garra do Devorado
        thrown.visible = t >= 59.4 && t < 61.2;
        if (thrown.visible) { const u = seg(t, 59.4, 60.1); const from = V.set(G[3][0] + 2.0, Dy + 1.4, G[3][1] - 0.2), to = V2.set(sD + 6.9, Dy + 1.6, Z + 0.2); thrown.position.copy(from).lerp(to, u); thrown.rotation.set(0, Math.atan2(-(to.z - from.z), -(to.x - from.x)) * 0 + 0.05, 0);
          if (t >= 61.0) thrown.rotation.z = 0.6; }
        // ---- Gōda no quartel
        F.show(goda); goda.idle(T); goda.root.visible = hq;
        if (hq) { goda.place(HQ.x, 0, HQ.z + 12.2, 0); goda.mask.wear('face'); goda.mask.glow(0.5); goda.set('armR', -0.5, 0, -0.5, sseg(t, 79.6, 80.4)); goda.look(0, 0.1, 1); if ((T >= 74.6 && T <= 76.4) || (T >= 76.8 && T <= 79.4) || (T >= 79.8 && T <= 82)) goda.talk(T, 0.7); }
        wanted.visible = t >= 76.6; wanted.material.opacity = t < 77.6 ? (Math.floor(t * 18) % 3 ? 1 : 0.2) : 1;
        // ---- anéis do Passo Fantasma
        steps.forEach(([ts, ri], k) => { const m = rings[ri], a = seg(t, ts - 0.05, ts + 0.9); m.visible = a > 0 && a < 1; if (!m.visible) return; m.position.copy(stepPos[k]); m.position.y += 0.02; m.scale.setScalar(1 + a * 1.6); m.material.opacity = (1 - a) * 0.9; });
        if (t >= 53.6 && t < 54.4) { const a = seg(t, 53.6, 54.4); rings[0].visible = true; rings[0].position.set(K.x, Dy + 0.03, K.z); rings[0].scale.setScalar(1 + a * 2); rings[0].material.opacity = (1 - a) * 0.9; }
        if (t >= 51.5 && t < 52.4) { arc.position.set(K.x + 0.6, Dy + 1.1, K.z); arc.rotation.set(Math.PI / 2, 0, 0); arc.userData.set(seg(t, 51.5, 52.4), T); } else arc.userData.set(0, T);
        // ---- holofotes
        beams.forEach((b, i) => { b.g.visible = t >= 82.4; if (!b.g.visible) return;
          const lock = sseg(t, 84.2 + i * 0.3, 85.4 + i * 0.3); const sweep = V.set(K.x + Math.sin(t * 1.1 + i * 2) * 14, Dy, K.z + Math.cos(t * 0.8 + i) * 12).lerp(V2.set(K.x, Dy + 0.8, K.z), lock);
          b.g.position.copy(b.src); b.g.lookAt(sweep); const len = b.src.distanceTo(sweep); b.cone.scale.set(1, 1, len); b.cone.position.set(0, 0, 0); b.sp.intensity = 6000 * (0.4 + 0.6 * lock); b.sp.distance = len * 1.6; });
        // ---- câmera
        const C = (p, l, fov, shake = 0) => { cam.p.copy(p); cam.l.copy(l); cam.fov = fov; cam.shake = shake; };
        const P = (x, y, z) => new THREE.Vector3(x, y, z);
        const kh = P(K.x, K.y + 1.4, K.z), dh = P(D.x, D.y + 1.6, D.z);
        if (t < 1.3) C(P(K.x + 4.6 - t * 1.2, K.y + 0.9, K.z + 1.4), P(K.x, K.y + 1.2, K.z), 50, 0.5);
        else if (t < 2.4) C(P(K.x - 2.2, K.y + 1.7, K.z + 0.7), P(D.x, D.y + 1.2, D.z), 50, 0.6);
        else if (t < 5.3) C(P(K.x - 1.2, K.y - 1.2, K.z + 4.6), P(K.x + 0.6, K.y + 0.8, K.z), 54 - seg(t, 2.4, 5.3) * 8, 0.3);
        else if (t < 10.1) { const a = lerp(-0.6, 0.9, seg(t, 5.3, 10.1)); C(P(K.x + Math.sin(a) * 3.2, K.y + 1.1, K.z + Math.cos(a) * 3.2), P(K.x - 0.2, K.y + 1.0, K.z - 0.2), 46); }
        else if (t < 12.9) C(P(K.x - 0.4, K.y + 0.9, K.z + 6.8), P(K.x + 0.9, K.y + 0.8, K.z), 48);
        else if (t < 16.3) C(P(K.x + 2.0, K.y + 1.55, K.z + 0.6), P(K.x, K.y + 1.45, K.z), 40);
        else if (t < 19.6) C(P(K.x - 3.4, K.y + 2.0, K.z + 2.4), P(K.x + 2.4, K.y + 1.0, K.z), 52, 0.4);
        else if (t < 21) C(P(K.x - 2.0, K.y - 0.8, K.z + 5.2), P(K.x + 0.6, K.y + 0.8, K.z), 56, 0.3);
        else if (t < 25) C(P(K.x + 4.6, K.y + 1.2, K.z + 1.4), P(K.x, K.y + 1.2, K.z), 50, 0.4);
        else if (t < 30.4) C(P(K.x - 1.9, K.y + 1.5, K.z + 1.3), P(D.x, D.y + 0.8, D.z), 44);
        else if (t < 33.6) C(P(sD + 5, Dy + 2.0, Z + 6.5), P(sD + 10.4, Dy + 1.4, Z), 54, t < 31.6 ? 0.5 : 0);
        else if (t < 36) C(P(G[3][0] - 2.4, Dy + 1.65, G[3][1] + 0.6), P(G[3][0], Dy + 1.55, G[3][1]), 38);
        else if (t < 37.4) C(P(K.x + 1.5, K.y - 0.8, K.z + 5), P(K.x, K.y + 0.8, K.z), 56);
        else if (t < 40.4) C(P(K.x + 2.4, K.y + 1.5, K.z + 0.7), P(K.x - 0.4, K.y + 1.4, K.z), 44);
        else if (t < 43.6) C(P(G[3][0] - 2.6, Dy + 1.65, G[3][1] + 0.7), P(G[3][0] - 0.6, Dy + 1.55, G[3][1]), 40);
        else if (t < 46.2) C(P(K.x + 1.6, K.y + 0.7, K.z + 1.8), P(K.x, K.y + 1.5, K.z), 46);
        else if (t < 57.2) { const mx = (K.x + sD + 10.5) / 2, a = (t - 46.2) * 0.04; C(P(mx - 1 + Math.sin(a) * 2, Dy + 2.3, Z + 7.2), P(mx, Dy + 1.0, Z + 0.4), 54, 0.2); }
        else if (t < 59.4) C(P(K.x - 2.4, K.y + 1.5, K.z + 0.8), P(K.x, K.y + 1.4, K.z), 44);
        else if (t < 61.2) C(P(sD + 8, Dy + 1.6, Z + 6.4), P(sD + 8.4, Dy + 1.2, Z), 52);
        else if (t < 66) C(P(sD + 6.8, Dy + 1.8, Z + 3.6), P(sD + 6.8, Dy + 1.75, Z + 0.1), 44);
        else if (t < 69) C(P(D.x - 2.9, D.y + 2.5, D.z + 0.9), P(D.x, D.y + 2.55, D.z), 40);
        else if (t < 71.4) C(P(sD + 4.6, Dy + 0.5, Z + 4.4), P(D.x, D.y + 2, D.z), 62, 0.5);
        else if (t < 74.4) C(P(K.x + 0.5, K.y + 1.5, K.z - 2.2), P(K.x, K.y + 1.45, K.z), 40);
        else if (t < 76.8) C(P(HQ.x - 2.5, 1.0, HQ.z + 21.5), P(HQ.x, 5, HQ.z + 9), 60);
        else if (t < 79.8) C(P(HQ.x + 0.3, 2.3, HQ.z + 14.6), P(HQ.x, 2.2, HQ.z + 12.2), 34);
        else if (t < 82.4) C(P(HQ.x - 1, 20, HQ.z + 22), P(HQ.x, 32, HQ.z + 9), 58);
        else if (t < 86.5) C(P(K.x + 2.6, K.y + 1.8, K.z + 2.2), P(K.x, K.y + 1.3, K.z), 46);
        else { const u = easeInOut(seg(t, 86.5, 90)); C(P(K.x + 2.6 + u * 6, K.y + 1.8 + u * 12, K.z + 2.2 + u * 10), P(K.x, K.y + 1.0, K.z), 46 + u * 8); }
        // ---- tela
        if (t >= 5.0 && t < 10.1) { F.stage.fx.uFreeze.value = 0.35 * sseg(t, 5.0, 5.4); F.stage.fx.uSat.value = 0.6; }
        if ((t >= 47.4 && t < 48.0) || (t >= 50.0 && t < 50.5) || (t >= 60.1 && t < 60.7)) F.stage.fx.uFreeze.value = 0.3;
        const fl = Math.max(pulse(t, 0, 0.15, 0.03), pulse(t, 30.4, 30.55, 0.03), pulse(t, 37.4, 37.6, 0.04) * 0.5);
        if (t >= 82.4) F.stage.flash(1, 0.1, 0.08, 0.12 + 0.1 * Math.sin(t * 7)); else if (t >= 74.4 && t < 74.7) F.stage.flash(1, 0.2, 0.1, 0.3); else F.stage.flash(0.85, 0.9, 1, fl * 0.5 + pulse(t, 12.85, 13.1, 0.04) * 0.4 + pulse(t, 44.2, 44.6, 0.05) * 0.3);
        F.stage.fx.uVignette.value = 1.2;
        F.end(T);
      },
    };
  },
};
