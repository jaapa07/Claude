import * as THREE from 'three';
import { shot, newTimeline, seek, pathFn } from '../camera/director.js';
import { seg, sseg, lerp, pulse, clamp, TAU, easeOut, easeInOut } from '../timeline/util.js';
import { NeonCity, ROOF, NEXT, TEMPLE, HQ } from '../environments/neon_city.js';
import { Rain, Burst } from '../particles/particles.js';
import { makeKaitoM, makeSora, makeGoda, makeCivilian, makeKagetsu, makeDevorado } from '../characters/mascara_cast.js';
import { makeMaskProp } from '../characters/masks.js';
import { seiza } from '../characters/people.js';
import { makeSlashArc } from '../shaders/energy.js';
import { composeFrom } from '../audio/score.js';

// MÁSCARA EM BRANCO · EP. 1 — "O Dia em que Meu Irmão Perdeu o Rosto"
// 0–5.3 gancho (o Devorado-tigre no telhado; Kaito grita) · 5.3–20 a Cerimônia do Despertar · 20–35 Kagetsu desperta
// 35–50 Sora descobre a verdade de Gōda · 50–61 a Fusão · 61–80 telhado: primeira marca · 80–90 a perseguição começa.
const V = new THREE.Vector3(), V2 = new THREE.Vector3(), A = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
const T = TEMPLE, R = ROOF.y, N = NEXT.y;
const STAGE = T.y + 1.1, KS = new THREE.Vector3(0, STAGE, T.z + 8.4);
const SORA_HQ = new THREE.Vector3(HQ.x, 0, HQ.z + 15.8), GODA_HQ = new THREE.Vector3(HQ.x, 0, HQ.z + 13), KAI_HQ = new THREE.Vector3(HQ.x - 6.5, 0, HQ.z + 19.5);
const DEV_ROOF = new THREE.Vector3(0, N, NEXT.z + 8.6), KAI_ROOF = new THREE.Vector3(-2.2, R, -7.2), RUNZ = -3.6;
const climb = pathFn([[57.6, HQ.x, 0, HQ.z + 13.7], [58.6, HQ.x - 1, 4, HQ.z + 12], [60, HQ.x - 2, 18, HQ.z + 9.6], [61.2, HQ.x - 4, 34, HQ.z + 9.4]]);
const flee = pathFn([[80.2, 0, N, NEXT.z + 8.6], [81.2, -6, N + 7, NEXT.z + 2], [82.6, -20, N + 12, NEXT.z - 14], [84.5, -40, N + 4, NEXT.z - 40]]);

export const score = {
  compose(S) {
    composeFrom(S, { root: 110, bpm: 88, theme: [[0, 0, 1], [1, 3, 0.5], [1.5, 7, 1.5], [3, 5, 0.5], [3.5, 3, 1], [4.5, 2, 0.5], [5, 0, 2]], themes: [[6, 0.11], [21, 0.12, 0], [81.2, 0.2, 0]],
      sections: [
        { t0: 0, t1: 5.3, chord: [0, 3, 7, 10], strings: 1.6, choir: 1.3, taiko: 'X.xX.xX.', e: 1.2 },
        { t0: 5.3, t1: 20, chord: [5, 9, 12, 16], koto: true, pattern: [0, 2, 1, 3, 2, 1], strings: 0.6, e: 0.55 },
        { t0: 20, t1: 35, chord: [3, 7, 10, 14], harp: true, pattern: [0, 1, 2, 3], strings: 0.8, choir: 0.5, e: 0.6 },
        { t0: 35, t1: 47.5, chord: [0, 3, 6, 10], strings: 1.0, choir: 0.6, taiko: 'X.....x.', e: 0.7 },
        { t0: 47.5, t1: 61, chord: [0, 1, 5, 8], strings: 1.6, choir: 1.4, taiko: 'X.xxX.xX', e: 1.15 },
        { t0: 61, t1: 70, chord: [8, 12, 15, 19], strings: 1.1, choir: 0.8, e: 0.75 },
        { t0: 70, t1: 80, chord: [3, 7, 10, 15], harp: true, strings: 1.3, choir: 1.2, e: 0.85 },
        { t0: 80, t1: 90, chord: [0, 3, 7, 12], koto: true, fast: true, strings: 1.5, choir: 1.3, taiko: 'X.xxX.xX', e: 1.15 },
      ] });
  },
  cues: [
    [0, 'boom', 1, 36, 3], [0, 'whale', 74, 2.2, 0.45], [0.02, 'bed', 5.3, 0.14, 'highpass', 3000, 0.5, 0], [0.05, 'rumble', 2.5, 0.45], [2.0, 'boom', 0.6, 44, 2], [3.6, 'riser', 1.4, 0.3], [5.0, 'boom', 1, 30, 3.2], [5.05, 'whoosh', 0.4, 0.4, 4000, 300, 0],
    [5.4, 'bed', 14.6, 0.04, 'bandpass', 800, 0.6, 0.2], [9.6, 'shimmer', 1.8, 0.16, 1300, 20], [9.7, 'bell', 523, 0.18, 2.5], [12.7, 'shimmer', 0.6, 0.06, 900, 5], [13.4, 'bell', 196, 0.12, 2],
    [20, 'bed', 15, 0.05, 'lowpass', 500, 0.7, 0.2], [23.4, 'shimmer', 2.4, 0.16, 700, 26], [23.5, 'freeze', 0.4], [28.6, 'whoosh', 0.4, 0.3, 500, 2500, 0], [28.7, 'boom', 0.4, 60, 0.8], [30.5, 'bell', 147, 0.25, 4],
    [35, 'bed', 55, 0.07, 'highpass', 3000, 0.5, 0], [35, 'rumble', 3, 0.25], [44.2, 'heart', 0.35], [45.3, 'heart', 0.38], [46.4, 'heart', 0.42], [47.5, 'riser', 1, 0.3],
    [48.4, 'whoosh', 0.5, 0.5, 300, 3200, 0], [49.0, 'boom', 0.9, 40, 2], [49.05, 'clash', 0.6], [51.2, 'freeze', 0.6], [52.4, 'riser', 2.6, 0.4], [55.0, 'boom', 1, 28, 4], [55.0, 'shatter', 1.4, 0.45, 40], [55.1, 'rumble', 3, 0.6], [56.4, 'whale', 70, 2.6, 0.5],
    [57.8, 'whoosh', 1.6, 0.45, 200, 2400, 0.3], [59, 'boom', 0.6, 50, 1.4], [60.4, 'boom', 0.6, 50, 1.4], ...[...Array(14)].map((_, i) => [61.2 + i * 0.27, 'step', 0.13, 200]),
    [65, 'heart', 0.4], [66.2, 'heart', 0.4], [67.4, 'heart', 0.42], [68.6, 'whoosh', 0.3, 0.2, 800, 2000, 0], [70.2, 'bell', 392, 0.3, 4], [70.2, 'shimmer', 2, 0.22, 1500, 26], [70.3, 'boom', 0.5, 60, 2],
    [75.8, 'whale', 96, 1.8, 0.3], [80.2, 'whale', 70, 2.2, 0.45], [80.3, 'whoosh', 1.4, 0.5, 2500, 200, 0], [80.6, 'bed', 9.4, 0.06, 'bandpass', 1400, 4, 3],
    ...[...Array(16)].map((_, i) => [82.2 + i * 0.26, 'step', 0.13, 220]), [86.5, 'whoosh', 1.8, 0.5, 300, 3500, 0], [86.5, 'shimmer', 1.6, 0.18, 1400, 20],
  ],
};

export default {
  build(F) {
    const tl = newTimeline(), cam = F.cam;
    const city = new NeonCity(); F.addSet(city.group);
    const rain = new Rain(3000, 17); F.addSet(rain.mesh);
    const red = new Burst(1000, { color: 0xff3a1a, color2: 0xffb080, speed: 4, life: 1.6, size: 0.035, gravity: 0, drag: 2 }, 71); F.addSet(red.points);
    const arc = makeSlashArc(0xff5a3a, 0.3, 1.2, 2.4); F.addSet(arc);
    const held = makeMaskProp({ kind: 'blank', seed: 5 }); F.addSet(held.group);
    const kaito = F.addActor(makeKaitoM()), sora = F.addActor(makeSora()), goda = F.addActor(makeGoda()), kage = F.addActor(makeKagetsu()), dev = F.addActor(makeDevorado('tiger', 9));
    const fill = new THREE.PointLight(0xb8c4ff, 0, 16, 1.2); F.addSet(fill);
    const crowd = [...Array(14)].map((_, i) => F.addActor(makeCivilian(i)));
    sora.dis.uDisColor.value.setHex(0xff3a1a); sora.dis.uDisScale.value = 9; dev.dis.uDisColor.value.setHex(0xff3a1a); dev.dis.uDisScale.value = 6;

    // ---- câmeras
    shot(tl, cam, 0, 2.0, { p: [2.2, N - 0.6, NEXT.z + 16.5], l: [0, N + 1.8, NEXT.z + 8.6], fov: 44 }, { p: [1.7, N - 0.3, NEXT.z + 14.5], l: [0, N + 2.0, NEXT.z + 8.6], fov: 40 }, 'sine.out');
    shot(tl, cam, 2.0, 3.6, { p: [-2.0, R + 1.2, -3.3], l: [-1.3, R + 4.2, -15], fov: 52 }, { p: [-2.05, R + 1.2, -3.8], l: [-1.3, R + 4.4, -15], fov: 48 }, 'none');
    shot(tl, cam, 3.6, 5.3, { p: [0.4, N + 2.25, NEXT.z + 12.2], l: [0, N + 2.05, NEXT.z + 8.6], fov: 32 }, { p: [0.3, N + 2.15, NEXT.z + 11.2], l: [0, N + 2.05, NEXT.z + 8.6], fov: 26 }, 'sine.in');
    shot(tl, cam, 5.3, 9.2, { p: [16, 10, T.z - 26], l: [0, 3, T.z + 4], fov: 50 }, { p: [11, 6, T.z - 18], l: [0, 2.5, T.z + 6], fov: 48 }, 'sine.inOut');
    shot(tl, cam, 9.2, 12.6, { p: [2.4, STAGE + 1.4, T.z + 5.6], l: [0, STAGE + 1.2, T.z + 9.2], fov: 40 }, { p: [2.0, STAGE + 1.35, T.z + 6.2], l: [0, STAGE + 1.25, T.z + 9.2], fov: 36 }, 'sine.inOut');
    shot(tl, cam, 12.6, 14.4, { p: [0.3, STAGE + 1.5, T.z + 6.4], l: [0, STAGE + 1.5, T.z + 8.4], fov: 32 }, { p: [0.25, STAGE + 1.5, T.z + 6.8], l: [0, STAGE + 1.5, T.z + 8.4], fov: 28 }, 'none');
    shot(tl, cam, 14.4, 16.2, { p: [0.9, STAGE + 1.9, T.z + 10.2], l: [0, 1.4, T.z + 2], fov: 50 }, { p: [1.1, STAGE + 1.8, T.z + 10.0], l: [0, 1.3, T.z + 2], fov: 50 }, 'none');
    shot(tl, cam, 16.2, 20, { p: [3.5, 1.7, T.z + 2.0], l: [3.85, 1.5, T.z + 6.4], fov: 42 }, { p: [3.5, 1.68, T.z + 2.4], l: [3.85, 1.5, T.z + 6.4], fov: 40 }, 'sine.inOut');
    shot(tl, cam, 20, 23.6, { p: [5.0, R + 2.0, 11.4], l: [1.5, R + 0.8, 6.4], fov: 46 }, { p: [4.2, R + 1.7, 10.2], l: [1.5, R + 0.75, 6.4], fov: 44 }, 'sine.inOut');
    shot(tl, cam, 23.6, 28.4, { p: [2.3, R + 1.5, 5.45], l: [1.5, R + 0.7, 6.65], fov: 36 }, { p: [2.2, R + 1.45, 5.6], l: [1.5, R + 0.7, 6.65], fov: 32 }, 'none');
    shot(tl, cam, 28.4, 30.4, { p: [1.7, R + 1.05, 8.0], l: [1.5, R + 0.95, 6.2], fov: 38 }, { p: [1.7, R + 1.05, 7.8], l: [1.5, R + 0.95, 6.2], fov: 36 }, 'none');
    shot(tl, cam, 30.4, 35, { p: [4.8, R + 1.6, 11.8], l: [0.6, R + 0.9, 6.9], fov: 46 }, { p: [4.3, R + 1.5, 11.0], l: [0.6, R + 1.0, 6.9], fov: 44 }, 'sine.inOut');
    shot(tl, cam, 35, 37, { p: [HQ.x - 22, 2, HQ.z + 44], l: [HQ.x, 50, HQ.z], fov: 54 }, { p: [HQ.x - 20, 1.6, HQ.z + 40], l: [HQ.x, 60, HQ.z], fov: 54 }, 'sine.inOut');
    shot(tl, cam, 37, 40.8, { p: [HQ.x + 0.6, 2.1, HQ.z + 11.6], l: [HQ.x, 1.7, HQ.z + 15.8], fov: 36 }, { p: [HQ.x + 0.5, 2.05, HQ.z + 12.0], l: [HQ.x, 1.7, HQ.z + 15.8], fov: 33 }, 'none');
    shot(tl, cam, 40.8, 44.5, { p: [HQ.x - 0.5, 2.05, HQ.z + 17.4], l: [HQ.x, 2.0, HQ.z + 13], fov: 34 }, { p: [HQ.x - 0.45, 2.05, HQ.z + 16.9], l: [HQ.x, 2.0, HQ.z + 13], fov: 31 }, 'none');
    shot(tl, cam, 44.5, 46.6, { p: [HQ.x + 0.35, 1.78, HQ.z + 14.6], l: [HQ.x, 1.74, HQ.z + 15.8], fov: 30 }, { p: [HQ.x + 0.3, 1.76, HQ.z + 14.9], l: [HQ.x, 1.74, HQ.z + 15.8], fov: 27 }, 'none');
    shot(tl, cam, 46.6, 48.2, { p: [KAI_HQ.x + 1.0, 1.5, KAI_HQ.z - 0.9], l: [KAI_HQ.x, 1.45, KAI_HQ.z], fov: 34 }, { p: [KAI_HQ.x + 0.9, 1.5, KAI_HQ.z - 0.8], l: [KAI_HQ.x, 1.45, KAI_HQ.z], fov: 32 }, 'none');
    shot(tl, cam, 48.2, 50.8, { p: [HQ.x + 5.2, 1.8, HQ.z + 17.5], l: [HQ.x, 1.3, HQ.z + 14.2], fov: 46 }, { p: [HQ.x + 5.0, 1.7, HQ.z + 16.8], l: [HQ.x, 1.2, HQ.z + 14.0], fov: 44 }, 'sine.out');
    shot(tl, cam, 50.8, 52.6, { p: [KAI_HQ.x + 1.0, 1.5, KAI_HQ.z - 0.9], l: [KAI_HQ.x, 1.45, KAI_HQ.z], fov: 30 }, { p: [KAI_HQ.x + 0.8, 1.5, KAI_HQ.z - 0.7], l: [KAI_HQ.x, 1.45, KAI_HQ.z], fov: 26 }, 'sine.in');
    shot(tl, cam, 52.6, 57.6, { p: [HQ.x + 4.2, 2.2, HQ.z + 20.5], l: [HQ.x, 1.8, HQ.z + 14.0], fov: 46 }, { p: [HQ.x + 3.4, 1.6, HQ.z + 19.0], l: [HQ.x, 2.6, HQ.z + 14.0], fov: 50 }, 'sine.inOut');
    if (0) shot(tl, cam, 57.6, 61.2, { p: [HQ.x - 6, 0.7, HQ.z + 24], l: [HQ.x - 1, 12, HQ.z + 11], fov: 62 }, { p: [HQ.x - 6.5, 0.6, HQ.z + 25], l: [HQ.x - 3, 26, HQ.z + 9.5], fov: 64 }, 'sine.inOut');
    shot(tl, cam, 65, 68.4, { p: [-1.7, R + 1.3, -3.0], l: [-1.2, R + 4.4, -15], fov: 54 }, { p: [-1.8, R + 1.25, -3.6], l: [-1.2, R + 4.6, -15], fov: 50 }, 'sine.inOut');
    shot(tl, cam, 68.4, 70.2, { p: [-1.85, R + 1.55, -9.1], l: [-2.2, R + 1.5, -7.2], fov: 34 }, { p: [-1.9, R + 1.55, -8.9], l: [-2.2, R + 1.5, -7.2], fov: 32 }, 'none');
    shot(tl, cam, 70.2, 74.6, { p: [-1.9, R + 1.55, -8.6], l: [-2.2, R + 1.52, -7.2], fov: 26 }, { p: [-1.2, R + 1.75, -9.6], l: [-1.8, R + 1.6, -6.6], fov: 44 }, 'sine.inOut');
    shot(tl, cam, 74.6, 80.2, { p: [-1.2, R + 2.2, -1.8], l: [-1.0, R + 4.6, -14], fov: 56 }, { p: [-1.4, R + 2.1, -2.4], l: [-1.0, R + 4.8, -14], fov: 54 }, 'sine.inOut');

    return {
      update(T0) {
        const t = T0, TT = T0; F.begin(TT); seek(tl, t);
        // ---- câmeras dinâmicas
        if (t >= 61.2 && t < 65) { const k = seg(t, 61.2, 65), x = lerp(HQ.x - 18, 20, k); cam.p.set(x - 3.2, 1.7, -11.5); cam.l.set(x + 0.8, 1.0, -14.2); cam.fov = 54; cam.shake = 0.4; }
        if (t >= 80.2) { const k = seg(t, 81.8, 86.5), j = seg(t, 86.5, 90); const kx = lerp(KAI_ROOF.x, 8.6, easeInOut(k)) + j * 14; cam.p.set(kx - 2.5, R + 1.6 + j * 1.2, RUNZ - 3.4); cam.l.set(kx + 0.6, R + 1.0 + j * 0.8, RUNZ); cam.fov = 54; if (t < 81.8) { cam.p.set(-1.6, R + 1.3, -3.6); cam.l.set(-3.2, N + 3.5, -24); cam.fov = 56; } }
        if (t >= 57.6 && t < 61.2) { climb(t, A); cam.p.set(HQ.x - 3.5, 1.2 + seg(t, 57.6, 61.2) * 8, HQ.z + 18); cam.l.set(A.x, A.y + 1.2, A.z); cam.fov = 58; }
        // ---- atmosfera
        const day = t >= 5.3 && t < 20, dusk = t >= 20 && t < 35;
        if (day) F.atmo.apply('morning', null, 0, TT, V.set(0, 0, T.z)); else if (dusk) F.atmo.apply('sunset', null, 0, TT, V.set(0, R, 0)); else F.atmo.apply('neon', 'storm', t > 44 ? 0.35 : 0.15, TT, V.set(0, R, -10));
        city.group.visible = true; city.update(TT, day ? 0 : dusk ? 0.45 : 1);
        const rainK = (t < 5.3 || t >= 44) ? 1 : 0; rain.u.uBox.value.set(26, 18, 26); rain.update(TT, TT, F.ahead(8), rainK * 0.9, 0);
        // ---- Kaito
        F.show(kaito); kaito.idle(TT); kaito.mask.wear('side'); kaito.mask.set({ marks: t >= 70.2 ? ['gold'] : [] }); kaito.mask.glow(t >= 70.2 ? 0.35 + 1.2 * pulse(t, 70.2, 72.5, 0.3) : 0.05); kaito.fireEyes(0);
        held.group.visible = false;
        if (t < 5.3 || (t >= 65 && t < 80.2)) {                                            // telhado, encarando o Devorado
          kaito.place(KAI_ROOF.x, R, KAI_ROOF.z, Math.PI); kaito.look(0, -0.35, 1); kaito.face({ brow: 0.9, mouth: 0.4 }); kaito.wind = 0.8;
          if (t < 5.3) { kaito.set('armL', -0.3, 0, 0.5, 1); kaito.set('armR', -0.3, 0, -0.5, 1); kaito.mask.wear('face'); kaito.mask.set({ marks: ['gold'] }); kaito.mask.glow(0.4); if (TT < 1.0) kaito.talk(TT, 1); }
          else { const on = sseg(t, 68.4, 69.4); kaito.set('armL', -2.2, 0, -0.4, pulse(t, 68.4, 69.6, 0.4)); kaito.set('armR', -2.2, 0, 0.4, pulse(t, 68.4, 69.6, 0.4)); if (on > 0.5) kaito.mask.wear('face');
            if (t < 70.2) { kaito.set('spine', 0.2, 0, 0, 1); kaito.root.position.x += Math.sin(TT * 40) * 0.006; } else { kaito.set('legL', -0.3, 0, 0.2, 1); kaito.set('legR', 0.2, 0, -0.2, 1); kaito.set('armL', -0.3, 0, 0.5, 1); kaito.set('armR', -0.3, 0, -0.5, 1); } }
        } else if (t < 9.2) kaito.root.visible = false;
        else if (t < 16.2) {                                                                 // a cerimônia
          if (t < 12.6) { kaito.place(-1.4, T.y + 0.3, T.z + 4.5, 0); kaito.look(0, -0.15, 1); }
          else { kaito.place(KS.x, STAGE, KS.z, Math.PI); kaito.mask.wear('face'); kaito.mask.glow(0.05); kaito.set('armL', -0.2, 0, 0.3, 1); kaito.set('armR', -0.2, 0, -0.3, 1); kaito.look(0, t < 14.4 ? 0.0 : 0.3, 1); }
        } else if (t < 20) { kaito.place(3.2, T.y + 0.3, T.z + 6.2, 1.2); kaito.face({ brow: 0.7, mouth: 0, smile: sseg(t, 18.4, 19.4) * 0.7 }); kaito.look(0, 0.25 - 0.3 * sseg(t, 17.6, 18.4), 1); kaito.mask.wear('up'); }
        else if (t < 35) {                                                                   // pôr do sol no telhado
          kaito.place(1.5, R, 6.2, 0); seiza(kaito, 1); const lean = sseg(t, 28.4, 28.9);
          kaito.set('armL', -1.0, 0, -0.35, 1 - lean); kaito.set('armR', -1.0, 0, 0.35, 1 - lean); kaito.set('foreL', -0.9, 0, -0.3, 1 - lean); kaito.set('foreR', -0.9, 0, 0.3, 1 - lean);
          kaito.set('spine', -0.45, 0, 0, lean); kaito.set('armL', 0.6, 0, 0.6, lean); kaito.set('armR', 0.6, 0, -0.6, lean); kaito.look(t > 28.4 ? -0.9 * lean : 0, t > 28.4 ? 0 : 0.45, 1);
          kaito.face({ brow: t > 28.4 ? 1 : 0.5, mouth: t > 28.4 ? 0.6 : 0, blink: 0 }); if (TT >= 28.8 && TT <= 29.8) kaito.talk(TT, 1); kaito.mask.wear('off');
          held.group.visible = t < 28.6 || t > 30.4; held.set({ marks: [] }).glow(0.3).eyes(sseg(t, 23.2, 24.2) * 0.9);
          if (t < 28.6) { held.group.position.set(1.5, R + 0.72, 6.62); held.group.rotation.set(-0.35, Math.PI, 0); }
          else { held.group.position.set(2.1, R + 0.06, 6.9); held.group.rotation.set(-Math.PI / 2 + 0.2, 0, 0.4); }
        } else if (t < 61.2) {                                                               // escondido perto do quartel
          kaito.place(KAI_HQ.x, 0, KAI_HQ.z, 2.24); kaito.mask.wear('side'); kaito.face({ brow: t > 44 ? 0.9 : 0.4, mouth: t > 50.8 ? 0.7 : 0.1 }); kaito.look(0, 0, 1);
          if (TT >= 51 && TT <= 52.2) { kaito.talk(TT, 1); kaito.reach(1, 'R'); }
          if (t < 46.6 && t >= 35 && cam.p.distanceTo(V.copy(KAI_HQ)) > 30) {}
        } else if (t < 65) { const k = seg(t, 61.2, 65); kaito.place(lerp(HQ.x - 18, 20, k), 0, -14.2, Math.PI / 2 * -1 + 0.0); kaito.root.rotation.y = -Math.PI / 2; kaito.walk(TT * 1.9, 1, 1); kaito.wind = 1; }
        else {                                                                               // a perseguição
          const k = seg(t, 81.8, 86.5), j = seg(t, 86.5, 90); kaito.mask.wear('face');
          if (t < 81.8) { kaito.place(KAI_ROOF.x, R, KAI_ROOF.z, Math.PI); kaito.look(-0.4, -0.5, 1); kaito.face({ brow: 1, mouth: 0.4 }); if (TT >= 81 && TT <= 83.4) kaito.talk(TT, 0.8); }
          else { kaito.place(lerp(KAI_ROOF.x, 8.6, easeInOut(k)) + j * 14, R + Math.max(0, Math.sin(j * Math.PI * 0.62) * 2.4 - j * j * 0.5), RUNZ, Math.PI / 2); if (j > 0) { kaito.set('legL', -1.2, 0, 0, 1); kaito.set('shinL', 1.4, 0, 0, 1); kaito.set('legR', 0.6, 0, 0, 1); kaito.set('armL', 0.8, 0, 0.6, 1); kaito.set('armR', -2.4, 0, -0.3, 1); } else kaito.walk(TT * 2.1, 1, 1); kaito.wind = 1; }
          kaito.mask.glow(0.4 + 0.3 * j);
        }
        // ---- Kagetsu
        F.show(kage); kage.idle(TT); kage.setGhost(0, TT);
        if (t >= 23.6 && t < 35) { const k = sseg(t, 23.6, 25.0); kage.place(-0.3, R + 0.15 + Math.sin(TT * 1.2) * 0.05, 7.6, 2.2); kage.setGhost(k * 0.95, TT); kage.set('armL', -0.3, 0, 0.3, 1); kage.look(0.2, 0.25, 1);
          if ((TT >= 23.8 && TT <= 28.2) || (TT >= 30.6 && TT <= 33.6)) kage.talk(TT, 0.6); F.blue[0].set(V.set(-0.3, R + 1, 7.6), t - 23.6, [0.4, 0.9, 0.4]); }
        else if (t >= 70.2 && t < 80.2) { kage.place(KAI_ROOF.x + 0.75, R + 0.1 + Math.sin(TT * 1.2) * 0.04, KAI_ROOF.z + 0.9, Math.PI + 0.2); kage.setGhost(sseg(t, 70.4, 71.6) * 0.8, TT); kage.set('armR', -0.5, 0, -0.2, 1); kage.look(0, -0.3, 1); if (TT >= 70.8 && TT <= 75.6) kage.talk(TT, 0.5); }
        else kage.root.visible = false;
        // ---- Sora
        F.show(sora); sora.idle(TT); sora.dissolve(0); sora.mask.wear('side'); sora.mask.set({ crack: 0.6, paintOver: true }); sora.mask.glow(0);
        if (t >= 9.2 && t < 20) { sora.place(4.4, T.y + 0.3, T.z + 6.6, -1.9); sora.look(0, 0.2, 1); sora.face({ smile: 0.6 });
          if (t >= 16.2) { const pat = sseg(t, 17.4, 18.0) * (1 - sseg(t, 19.4, 19.9)); sora.set('armR', -2.0, 0, 0.2, pat); sora.set('foreR', -0.7, 0, 0, pat); if (TT >= 16.6 && TT <= 19) sora.talk(TT, 0.7); } }
        else if (t >= 35 && t < 56.4) {
          const att = seg(t, 48.2, 49.1); sora.place(SORA_HQ.x, 0, lerp(SORA_HQ.z, HQ.z + 13.9, easeOut(att)), Math.PI); sora.mask.wear(t < 44 ? 'side' : 'face');
          const cr = sseg(t, 44.2, 47.6); sora.mask.set({ crack: 0.6 + cr * 0.4, paintOver: cr < 0.5 }); sora.mask.glow(cr * 1.6 + pulse(t, 52.4, 56.4, 0.5) * 1.5); sora.mask.eyes(sseg(t, 46.5, 47.6) * 1.2);
          sora.face({ brow: t < 40.8 ? 0.6 : -0.9, mouth: 0.1 }); if (TT >= 37 && TT <= 40.4) sora.talk(TT, 0.8); if (TT >= 47.8 && TT <= 48.6) sora.talk(TT, 1);
          if (t < 48.2) { sora.set('armL', 0, 0, 0.25, 1); sora.set('armR', 0, 0, -0.25, 1); sora.set('foreL', -0.3, 0, 0, 1); }
          else if (t < 52.4) { sora.set('armR', -1.55, 0, 0, sseg(t, 48.6, 49.0)); sora.set('spine', 0.3, -0.2, 0, 1); sora.set('legL', -0.6, 0, 0.1, 1); sora.set('legR', 0.5, 0, -0.1, 1); }
          else { const w = sseg(t, 52.4, 54); sora.set('spine', 0.6, 0, 0, w); sora.set('armL', -0.4, 0, 0.9, w); sora.set('armR', -0.4, 0, -0.9, w); sora.set('head', -0.6, 0, 0, w); sora.root.position.x += Math.sin(TT * 33) * 0.02 * w; }
          sora.dissolve(sseg(t, 54.6, 56.2));
        } else sora.root.visible = false;
        // ---- Gōda
        F.show(goda); goda.idle(TT);
        if (t >= 35 && t < 61.2) { const hit = sseg(t, 49.0, 49.6); goda.place(GODA_HQ.x, 0, GODA_HQ.z - hit * 1.4, 0); goda.mask.wear(t < 40.8 ? 'face' : 'up'); goda.face({ smile: t > 42 && t < 49 ? 0.7 : 0, brow: -0.3 }); if ((TT >= 40.9 && TT <= 42.8) || (TT >= 43.4 && TT <= 46.2)) goda.talk(TT, 0.8);
          if (hit > 0) { goda.kneel(hit); goda.set('armL', -1.2, 0, -0.6, hit); goda.set('foreL', -1.4, 0, 0, hit); goda.face({ brow: 0.8, mouth: 0.5, smile: 0 }); goda.look(0, 0.4, 1); } }
        else goda.root.visible = false;
        // ---- Devorado
        F.show(dev); dev.idle(TT); dev.dissolve(0); dev.mask.glow(1.2 + 0.4 * Math.sin(TT * 6)); dev.crackMat.emissiveIntensity = 1.2 + 0.5 * Math.sin(TT * 5); dev.beast(1); dev.light.intensity = 1.2; dev.light.distance = 6; dev.light.intensity = 1.2; dev.light.distance = 6;
        if (t < 5.3 || (t >= 65 && t < 80.2)) { dev.place(DEV_ROOF.x, N, DEV_ROOF.z, 0); const roar = pulse(t, 0, 2.2, 0.3) + pulse(t, 4.6, 5.3, 0.2);
          dev.set('head', -0.5 - roar * 0.5, 0, 0, 1); dev.set('armL', -0.8, 0, 1.0, roar); dev.set('armR', -0.8, 0, -1.0, roar); dev.set('spine', 0.1, 0, 0, roar);
          if (t >= 74.6) { const tilt = sseg(t, 75.4, 76.4) * (1 - sseg(t, 78.6, 79.4)); dev.set('head', -0.4, 0, 0.45, tilt); dev.mask.glow(1.2 - tilt * 0.6); } }
        else if (t >= 54.6 && t < 61.2) { const app = sseg(t, 54.8, 56.4); dev.dissolve(1 - app); dev.root.scale.setScalar(lerp(0.65, 1, app)); if (t < 57.6) dev.place(HQ.x, 0, HQ.z + 13.9, 0); else { climb(t, A); climb(t + 0.15, V); dev.root.position.copy(A); dev.root.rotation.set(-0.5, Math.PI - 0.5, 0); dev.light.intensity = 4; dev.light.distance = 10; dev.walk(TT * 2.4, 1, 1); }
          dev.set('head', -0.5 - pulse(t, 56.2, 57.6, 0.3) * 0.6, 0, 0, 1); }
        else if (t >= 80.2 && t < 84.5) { flee(t, A); flee(t + 0.1, V); dev.root.position.copy(A); dev.root.rotation.set(0, Math.atan2(V.x - A.x, V.z - A.z), 0); dev.walk(TT * 2, 1, 1); }
        else dev.root.visible = false;
        // ---- multidão da cerimônia
        crowd.forEach((c, i) => { F.show(c); c.idle(TT);
          if (!day) return (c.root.visible = false);
          const young = i % 4 === 1, row = Math.floor(i / 5), col = i % 5; c.place((col - 2) * 1.5 + (row % 2) * 0.6, T.y + 0.3, T.z + 2.5 - row * 2.2, 0);
          if (young) { c.mask.wear('face'); c.mask.glow(0.2); }
          if (i === 1) { if (t >= 9.2 && t < 12.6) { c.place(0, STAGE, KS.z, 0); c.mask.wear('face'); c.mask.glow(0.3 + 1.4 * pulse(t, 9.6, 12.6, 0.5)); c.set('armL', -0.3, 0, 2.4, sseg(t, 10.4, 11)); c.set('armR', -0.3, 0, -2.4, sseg(t, 10.4, 11)); } }
          if (i === 4) { c.place(0, STAGE, KS.z + 1.9, Math.PI); c.mask.wear('side'); c.set('armL', -1.2, 0, -0.3, 1); c.set('armR', -1.2, 0, 0.3, 1); c.set('foreL', -0.5, 0, 0, 1); c.set('foreR', -0.5, 0, 0, 1); }
          const laugh = t >= 13.6 && t < 16.2 && i !== 4; if (laugh) { c.set('spine', 0.2 + 0.08 * Math.sin(TT * 14 + i), 0, 0, 1); c.face({ smile: 1, mouth: 0.5 + 0.3 * Math.sin(TT * 14 + i) }); if (i % 3 === 0) c.set('armR', -1.2, 0, 0.2, 1); }
        });
        // ---- efeitos
        if (t >= 48.9 && t < 49.6) { arc.position.set(HQ.x, 1.5, HQ.z + 13.8); arc.rotation.set(0, 0, 1.8); arc.userData.set(seg(t, 48.9, 49.6), TT); } else arc.userData.set(0, TT);
        if (t >= 52.4 && t < 58) { red.u.uStagger.value = 2.2; red.u.uDirBias.value.set(0, 0.6, 0); red.set(V.set(HQ.x, 1.4, HQ.z + 13.9), t - 52.4, [0.3, 0.8, 0.3]); }
        if (t >= 54.8 && t < 57) { const k = seg(t, 54.8, 57); F.rings[0].position.set(HQ.x, 1.4, HQ.z + 13.9); F.rings[0].lookAt(cam.p); F.rings[0].scale.setScalar(1 + k * 9); F.rings[0].userData.set(k, TT); F.wave(1, V.set(HQ.x, 1.4, HQ.z + 13.9), (t - 54.8) * 0.5, 0.05 * (1 - k)); }
        if (t >= 70.2 && t < 72.5) { F.gold[0].u.uSpeed.value = 1.2; F.gold[0].set(V.set(KAI_ROOF.x, R + 1.55, KAI_ROOF.z - 0.1), t - 70.2, [0.15, 0.15, 0.1]); }
        if (t >= 86.5) { F.blue[1].u.uStagger.value = 3; F.blue[1].u.uSpeed.value = 1.5; F.blue[1].set(V.set(kaito.root.position.x, kaito.root.position.y + 1, RUNZ), t - 86.5, [0.3, 0.6, 0.3]); }
        // ---- tela
        let shake = 0; if (t < 2.2) shake = 0.8; if (t >= 4.9 && t < 5.3) shake = 1.4; if (t >= 48.9 && t < 49.6) shake = 1.2; if (t >= 54.8 && t < 57.6) shake = 1.0; if (t >= 57.6 && t < 61.2) shake = 0.6; if (t >= 80.2 && t < 81.8) shake = 0.7;
        cam.shake = Math.max(cam.shake, shake);
        const lightning = Math.max(pulse(t, 0.0, 0.18, 0.03), pulse(t, 2.0, 2.15, 0.03), pulse(t, 46.8, 47.0, 0.03), pulse(t, 66.6, 66.8, 0.03));
        const redF = pulse(t, 54.9, 55.5, 0.05) * 0.35;
        if (redF > 0.001) F.stage.flash(1, 0.2, 0.1, redF); else F.stage.flash(0.85, 0.9, 1, lightning * 0.45 + pulse(t, 5.2, 5.45, 0.04) * 0.9 + pulse(t, 70.2, 70.6, 0.05) * 0.25);
        if (t >= 51.2 && t < 52.4) { F.stage.fx.uFreeze.value = 0.35; F.stage.fx.uVignette.value = 1.5; }
        if (t < 5.3) F.stage.fx.uVignette.value = 1.3;
        if (day) F.rays(0.35);
        const night = !day && !dusk; fill.intensity = night ? 9 : dusk ? 3 : 0; F.ahead(4, V2); fill.position.set(V2.x + 1, V2.y + 2.5, V2.z) ; fill.position.lerp(cam.p, 0.35);
        F.end(TT);
      },
    };
  },
};
