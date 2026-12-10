import * as THREE from 'three';
import { shot, newTimeline, seek, pathFn } from '../camera/director.js';
import { seg, sseg, lerp, pulse, clamp, TAU, easeOut, easeInOut } from '../timeline/util.js';
import { Village } from '../environments/village.js';
import { HanaHome, WishTemple } from '../environments/dragon_sets.js';
import { PaperDragon, CraneFlock } from '../creatures/dragon.js';
import { makeHana, makeGrandpa, seiza, lying } from '../characters/people.js';
import { composeFrom } from '../audio/score.js';

// O MILÉSIMO DRAGÃO — 90 s, parte única.
// 0–5.5 gancho (o dragão gigante irrompe das nuvens) · 5.5–17.5 a casa ao entardecer · 17.5–30 o dragão acorda e cresce
// 30–48 o voo · 48–62 o Templo dos Desejos e o preço · 62–74 as mil garças descem · 74–90 o amanhecer.
const V = new THREE.Vector3(), V2 = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), Q = new THREE.Quaternion(), M4 = new THREE.Matrix4();
const TEMPLE = new THREE.Vector3(0, 400, -900);
const MOON = new THREE.Vector3(-900, 1100, -2600);

// trajetórias (cabeça do dragão), em tempo absoluto
const hookPath = pathFn([[-1.5, -70, 10, -6], [0, -16, 15, 14], [1.5, 24, 22, 8], [3.0, 30, 52, -30], [3.9, 4, 44, -10], [4.8, -2, 32, 10], [5.8, -6, 26, 20]], false);
const flight = pathFn([[23.8, 0.1, 1.3, 0.9], [24.6, 0, 2.2, 3.6], [25.6, 0, 3.4, 8.5], [27.0, 0, 3.6, 6.4], [28.6, 0, 2.6, 4.6], [29.6, 0, 4.0, 2.0], [31.5, 0, 14, -18], [34, 8, 22, -60], [37, 60, 38, -120], [40, 70, 70, -260],
  [43, 40, 180, -520], [45.5, 12, 340, -790], [47.5, 5.5, 404, -894.5], [48, 5.4, 404, -894.4]]);
const TREE = new THREE.Vector3(5.5, 400, -901);
// no templo o dragão se enrola em espiral na árvore dos desejos (o corpo inteiro segue a espiral)
const spiral = (t, out) => { const a = Math.PI / 2 + 0.36 * (t - 47.5); return out.set(TREE.x + Math.cos(a) * 6.6, 404.2 - 0.14 * Math.max(0, 47.5 - t) + Math.sin(t * 0.8) * 0.3, TREE.z + Math.sin(a) * 6.6); };
const roomOrbit = (t, out) => { const k = seg(t, 19.6, 23.2), a = k * TAU * 1.6 + 1.4, r = lerp(0.2, 1.5, sseg(k, 0, 0.25)) * (1 - sseg(k, 0.82, 1) * 0.75);
  out.set(Math.sin(a) * r + 0.3, 1.3 + Math.sin(t * 2.2) * 0.1 + k * 0.35, Math.cos(a) * r * 0.7 + 0.3); return out.lerp(V2.set(0.78, 1.25, 0.95), sseg(k, 0.82, 1)); };
const tableSpot = new THREE.Vector3(1.3, 0.97, 0.86);
function dragonPath(t, out) {
  if (t < 5.6) return hookPath(t, out);
  if (dragonPath.now >= 48) return spiral(t, out);
  if (t < 19.6) return out.copy(tableSpot).add(V2.set(0, sseg(t, 19.0, 19.6) * 0.25, 0));
  if (t < 23.8) return roomOrbit(t, out);
  return flight(t, out);
}
const SIZE = (t) => t < 5.6 ? 3.2 : t < 24.8 ? lerp(0.06, 0.13, sseg(t, 19, 20)) : lerp(0.13, 3.0, easeInOut(seg(t, 24.8, 26.6)));

export const score = {
  compose(S) {
    composeFrom(S, { root: 110, bpm: 72, theme: [[0, 7, 1.5], [1.5, 10, 0.5], [2, 12, 1], [3, 15, 1.5], [4.5, 14, 0.5], [5, 12, 2.5]], themes: [[6.6, 0.13], [31.0, 0.2, 0], [78.4, 0.16], [84.2, 0.15, 0]],
      sections: [
        { t0: 0, t1: 5.5, chord: [0, 7, 15, 19], strings: 1.4, choir: 1.2, taiko: 'X.xxX.XX', e: 1.15, pad: true },
        { t0: 5.5, t1: 17.5, chord: [0, 3, 7, 10], koto: true, pattern: [0, 2, 1, 3, 2, 1], e: 0.55 },
        { t0: 17.5, t1: 24, chord: [-4, 3, 8, 12], harp: true, strings: 0.8, e: 0.6 },
        { t0: 24, t1: 30, chord: [-2, 5, 10, 14], koto: true, fast: true, strings: 1, taiko: 'X...x...', e: 0.85 },
        { t0: 30, t1: 48, chord: [3, 10, 15, 19], koto: true, strings: 1.3, choir: 0.8, taiko: 'X.x.X.xx', e: 1.0 },
        { t0: 48, t1: 57.5, chord: [-4, 3, 8, 15], harp: true, strings: 0.9, choir: 1, e: 0.7 },
        { t0: 57.5, t1: 74, chord: [0, 3, 7, 12], strings: 1.4, choir: 1.4, harp: true, e: 0.9 },
        { t0: 74, t1: 90, chord: [3, 7, 10, 15], koto: true, pattern: [0, 1, 2, 3], strings: 1, choir: 0.6, e: 0.6 },
      ] });
  },
  cues: [
    [0, 'boom', 1, 34, 3.2], [0, 'whoosh', 1.3, 0.5, 150, 2600, 0.8], [0, 'shimmer', 2.5, 0.16, 1200, 30], [1.1, 'whoosh', 1.0, 0.45, 300, 3000, -0.6], [2.7, 'whoosh', 0.9, 0.5, 400, 4200, 0.7],
    [3.5, 'riser', 1.0, 0.25], [4.45, 'boom', 1, 40, 2.4], [4.45, 'rumble', 1.2, 0.5], [5.15, 'whoosh', 0.45, 0.4, 5000, 400, 0], [5.4, 'shimmer', 0.6, 0.18, 1600, 12],
    [5.6, 'bed', 12, 0.05, 'bandpass', 600, 0.6, 0.2], ...[6.2, 8.9, 11.5, 14.2].map((t) => [t, 'tick', 0.06, 1800]), [16.7, 'bell', 660, 0.12, 2],
    [18.2, 'shimmer', 1.2, 0.2, 1500, 18], [18.3, 'bell', 1318, 0.1, 2], [19.4, 'whoosh', 0.6, 0.2, 800, 3500, 0.4], ...[20.2, 20.9, 21.7, 22.6].map((t, i) => [t, 'whoosh', 0.5, 0.15, 900, 3000, i % 2 ? 0.6 : -0.6]),
    [24.6, 'whoosh', 1.4, 0.4, 200, 2600, 0.5], [25.2, 'riser', 1.4, 0.2], [26.5, 'boom', 0.9, 38, 2.6], [26.55, 'shimmer', 1.4, 0.2, 900, 26], [26.8, 'rumble', 1.6, 0.35],
    [29.6, 'whoosh', 1.6, 0.45, 150, 2200, 0.6], [30.2, 'bed', 18, 0.08, 'bandpass', 500, 0.6, 0.4], [37.5, 'whoosh', 2.2, 0.3, 200, 1500, -0.6], [44.3, 'whoosh', 1.8, 0.5, 300, 3500, 0.6], [45.8, 'shimmer', 2, 0.16, 1100, 24],
    [50.1, 'bell', 98, 0.6, 6], [50.12, 'bell', 147, 0.3, 5], [54.0, 'shimmer', 2.5, 0.14, 900, 22], [54.0, 'sub', 3.5, 36, 0.3], [57.6, 'riser', 1.2, 0.18],
    [57.8, 'shimmer', 4, 0.2, 1500, 50], ...[58.5, 59.6, 60.7].map((t) => [t, 'whoosh', 0.8, 0.25, 800, 4000, 0.3]), [61.6, 'boom', 0.7, 50, 2.0],
    [62.5, 'whoosh', 2.4, 0.4, 3000, 300, -0.5], [66, 'whoosh', 2.6, 0.35, 2000, 300, 0.5], [70, 'shimmer', 3, 0.2, 1200, 36], [72.4, 'bell', 523, 0.18, 3], [73.4, 'shimmer', 0.7, 0.3, 1800, 16],
    [74.2, 'bed', 15.6, 0.05, 'bandpass', 900, 0.5, 0.2], ...[74.8, 76.1, 77.9, 80.6, 83.3, 86.2].map((t, i) => [t, 'chirp', 0.11, (i % 3 - 1) * 0.6]), ...[81.6, 81.85, 82.1].map((t) => [t, 'step', 0.12, 260]),
    [85.1, 'shimmer', 1, 0.2, 1700, 14], [85.15, 'bell', 1046, 0.12, 2], [87.6, 'riser', 1, 0.1], [88.3, 'bell', 220, 0.25, 3],
  ],
};

export default {
  build(F) {
    const tl = newTimeline(), cam = F.cam;
    const village = new Village(); F.addSet(village.group);
    const home = new HanaHome(); F.addSet(home.group);
    const temple = new WishTemple(); temple.group.position.copy(TEMPLE); F.addSet(temple.group);
    const dragon = new PaperDragon(46); F.addSet(dragon.group);
    const flock = new CraneFlock(700, undefined, 9); F.addSet(flock.mesh);
    const moon = new THREE.Mesh(new THREE.SphereGeometry(120, 32, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.1, 1.8), fog: false, toneMapped: false })); moon.position.copy(MOON); F.addSet(moon);
    const hana = F.addActor(makeHana()), vovo = F.addActor(makeGrandpa());
    const fold = new PaperDragon(18); F.addSet(fold.group); const foldSpot = new THREE.Vector3();              // o dragão que o avô dobra no fim

    // planos de câmera fixos (os demais são calculados a partir do dragão)
    shot(tl, cam, 5.5, 9.6, { p: [0.2, 2.3, 14], l: [0.3, 1.3, 0], fov: 44 }, { p: [0.5, 1.55, 5.6], l: [0.4, 1.1, -0.2], fov: 40 }, 'sine.inOut');
    shot(tl, cam, 9.6, 13.6, { p: [2.25, 1.45, 1.75], l: [0.95, 0.98, 0.55], fov: 36 }, { p: [1.95, 1.35, 1.55], l: [0.95, 0.98, 0.55], fov: 31 }, 'sine.inOut');
    shot(tl, cam, 13.6, 17.5, { p: [-0.3, 1.35, 0.9], l: [-1.6, 0.72, -1.35], fov: 36 }, { p: [1.3, 1.5, 2.4], l: [0.4, 0.95, 0.2], fov: 40 }, 'sine.inOut');
    shot(tl, cam, 17.5, 20, { p: [2.05, 1.12, 1.45], l: [1.3, 1.0, 0.86], fov: 30 }, { p: [1.9, 1.2, 1.55], l: [1.2, 1.15, 0.8], fov: 34 }, 'sine.out');
    shot(tl, cam, 20, 22.3, { p: [1.0, 1.75, 3.8], l: [0.3, 1.25, -0.1], fov: 46 }, { p: [0.9, 1.7, 3.4], l: [0.3, 1.3, -0.1], fov: 44 }, 'sine.inOut');
    shot(tl, cam, 22.3, 23.9, { p: [1.6, 1.36, 1.35], l: [0.88, 1.3, 0.2], fov: 36 }, { p: [1.5, 1.36, 1.25], l: [0.88, 1.3, 0.2], fov: 33 }, 'none');
    shot(tl, cam, 23.9, 26.6, { p: [0.4, 1.4, 16], l: [0, 2.0, 2], fov: 46 }, { p: [1.2, 2.2, 19], l: [0, 3.6, 5], fov: 54 }, 'sine.out');
    shot(tl, cam, 26.6, 29.6, { p: [2.2, 3.0, 21.5], l: [0.2, 2.4, 3.8], fov: 40 }, { p: [1.8, 2.7, 19.5], l: [0.2, 2.5, 3.8], fov: 38 }, 'sine.inOut');
        shot(tl, cam, 48, 50.4, { p: [16, 412, -870], l: [-3, 403, -895], fov: 48 }, { p: [11, 409, -880], l: [-3, 402.5, -896], fov: 46 }, 'sine.inOut');
    shot(tl, cam, 50.4, 53.6, { p: [-5.3, 401.4, -901.9], l: [-4.6, 401.12, -900.6], fov: 36 }, { p: [-5.2, 401.35, -901.75], l: [-4.6, 401.12, -900.6], fov: 33 }, 'none');
    shot(tl, cam, 53.6, 57.4, { p: [-11, 401.4, -889], l: [3.5, 405, -900], fov: 54 }, { p: [-10, 401.6, -890.5], l: [3.5, 405.5, -900], fov: 52 }, 'sine.inOut');
    shot(tl, cam, 57.4, 62, { p: [3.6, 402.6, -886.6], l: [-4, 403, -896], fov: 46 }, { p: [7, 404.5, -884], l: [-4, 404, -896], fov: 50 }, 'sine.out');
    shot(tl, cam, 62, 66, { p: [-20, 412, -870], l: [-6, 418, -897], fov: 54 }, { p: [-30, 370, -820], l: [0, 300, -700], fov: 56 }, 'sine.in');
        shot(tl, cam, 70, 74, { p: [0.4, 1.5, 1.4], l: [-1.6, 0.8, -1.2], fov: 42 }, { p: [-0.6, 1.25, 0.4], l: [-1.6, 0.72, -1.35], fov: 32 }, 'sine.inOut');
    shot(tl, cam, 74, 77.5, { p: [0.55, 1.15, 1.55], l: [-0.1, 0.98, 2.95], fov: 40 }, { p: [0.4, 1.2, 1.35], l: [-0.1, 1.05, 2.95], fov: 44 }, 'sine.inOut');
    shot(tl, cam, 77.5, 81.2, { p: [1.05, 1.45, 2.1], l: [0.45, 1.25, 0.15], fov: 38 }, { p: [0.95, 1.42, 1.9], l: [0.45, 1.25, 0.15], fov: 35 }, 'none');
    shot(tl, cam, 81.2, 84.2, { p: [2.4, 1.5, 3.2], l: [0.35, 0.95, 0.3], fov: 40 }, { p: [2.0, 1.4, 2.8], l: [0.35, 0.95, 0.3], fov: 38 }, 'sine.inOut');
    shot(tl, cam, 84.2, 86.6, { p: [1.95, 1.38, 0.35], l: [0.55, 1.0, 0.52], fov: 28 }, { p: [1.85, 1.35, 0.38], l: [0.55, 1.0, 0.52], fov: 25 }, 'none');
    shot(tl, cam, 86.6, 90, { p: [0, 1.7, 10.5], l: [0, 7, -60], fov: 52 }, { p: [0, 2.6, 15.5], l: [0, 16, -120], fov: 56 }, 'sine.inOut');

    const pos = new THREE.Vector3(), dir = new THREE.Vector3(), side = new THREE.Vector3();
    const rider = (t, out) => { dragon.point(4, out); dragon.point(2, A); dir.subVectors(A, out).normalize(); side.crossVectors(dir, UP).normalize(); return out.addScaledVector(UP, SIZE(t) * 0.42); };

    return {
      update(T) {
        const t = T; F.begin(T); seek(tl, t);
        const inTemple = t >= 46.2 && t < 63.6;
        // ---------------- atmosfera
        if (t < 5.6) F.atmo.apply('vnight', 'starry', 0.4, T, V.set(0, 0, 10));
        else if (t < 17.5) F.atmo.apply('vdusk', 'vnight', sseg(t, 8, 17.5), T, V.set(0, 0, 2));
        else if (t < 46.2) F.atmo.apply('vnight', 'starry', sseg(t, 36, 46), T, t < 30 ? V.set(0, 0, 2) : dragonPath(t, V));
        else if (t < 63.6) F.atmo.apply('starry', null, 0, T, TEMPLE);
        else if (t < 73.6) F.atmo.apply('vnight', null, 0, T, V.set(0, 0, 2));
        else F.atmo.apply('vdawn', null, 0, T, V.set(0, 0, 2));
        moon.visible = t < 73.6;
        // ---------------- cenários
        const atHome = !inTemple;
        if (atHome) { village.group.visible = true; village.setChasm(0); village.update(T, F.scene.fog.color, 0); home.group.visible = true; }
        if (t > 42.5 && t < 66) { temple.group.visible = true; temple.update(T, F.atmo, { wish: sseg(t, 53.8, 55.5) * (1 - sseg(t, 62, 63.5)), bell: pulse(t, 50.0, 54, 0.2) }); }
        home.update(T, pulse(t, 19.6, 24.2, 0.6) + pulse(t, 70, 74, 0.8), t < 5.6 ? 1 : t < 17.5 ? 0.8 + 0.2 * sseg(t, 8, 12) : t < 74 ? 0.9 : 0.35);
        // ---------------- dragão
        const size = SIZE(t), glow = t < 5.6 ? 0.8 + pulse(t, 3.9, 5.3, 0.4) * 0.5 : sseg(t, 18.0, 18.6) * (1 + 0.3 * Math.sin(T * 6)), dragonOn = t < 5.6 || (t >= 9.6 && t < 62);
        dragonPath.now = t;
        if (t < 74) {
          const coil = t < 5.6 ? 0 : 1 - sseg(t, 19.2, 20.4), unfold = sseg(t, 57.6, 61.6);
          const lookAt = t >= 21.8 && t < 23.9 ? V2.set(0.9, 1.15, 0.2) : t >= 26.6 && t < 29.6 ? V2.set(0, 1.5, 3.0) : t >= 55.8 && t < 59 ? V2.set(-4.6, 401.4, -900.6) : null;
          const vel = dragonPath(t, A).distanceTo(dragonPath(t - 0.08, B)) / 0.08, dt = clamp(0.55 * size / (vel + 1e-3), 0.018, 0.9);
          const coilG = t >= 25.4 && t < 30 ? sseg(t, 25.4, 26.2) * (1 - sseg(t, 29.3, 30)) : 0;
          dragon.update(T, dragonPath, size, { dt, coil: Math.max(coil, coilG), coilR: coilG > 0 ? 0.55 : 1, coilOff: coilG > 0 ? [0, -0.45, 1.3] : undefined, glow, open: t < 5.6 ? pulse(t, 3.9, 5.3, 0.3) : pulse(t, 26.4, 27.6, 0.3) * 0.8, unfold, wave: t >= 30 && t < 62 ? 0.25 : 0, maneSkip: t >= 29.6 && t < 48.6 ? [1, 8] : null, lookAt, nod: t >= 22.4 && t < 23.9 ? Math.sin((t - 22.4) * 3) * 0.25 : 0 });
          dragon.group.visible = dragonOn;
        }
        // ---------------- Hana e o avô
        F.show(hana); hana.idle(T);
        const atTable = t >= 5.5 && t < 23.9, flying = t >= 29.6 && t < 48.6;
        if (t < 5.6) hana.root.visible = false;
        else if (atTable) {
          hana.place(0.9, 0.55, 0.12, 0); seiza(hana, 1);
          const folding = t < 16.6 ? 1 : 0, sleep = sseg(t, 16.8, 17.6) * (1 - sseg(t, 21.0, 21.8));
          hana.set('armL', -1.0, 0.3, 0.25, folding); hana.set('armR', -1.0, -0.3, -0.25, folding); hana.set('foreL', -0.9 + Math.sin(T * 5) * 0.15, 0, -0.5, folding); hana.set('foreR', -0.9 + Math.cos(T * 4.6) * 0.15, 0, 0.5, folding);
          hana.look(t > 13.8 && t < 15.6 ? 0.85 : 0, 0.35 * folding, 1);
          hana.set('spine', 0.75, 0, 0, sleep); hana.set('head', 0.4, 0.3, 0, sleep); hana.set('armL', -1.3, 0, -0.6, sleep); hana.set('armR', -1.3, 0, 0.6, sleep); hana.set('foreL', -1.6, 0, -0.9, sleep); hana.set('foreR', -1.6, 0, 0.9, sleep);
          hana.face({ blink: sleep, brow: t < 21 ? -0.5 : -0.9, mouth: t >= 21.2 ? 0.5 : 0.05, smile: 0 });
          if (t >= 21.2) hana.look(Math.sin(T * 2) * 0.2, -0.15, 1);
          if (T >= 22.4 && T <= 23.84) hana.talk(T, 0.8);
        } else if (t < 29.6) {
          const walk = seg(t, 25.6, 27.0); hana.place(0.2, 0.55, lerp(0.9, 2.9, walk), 0); if (walk > 0 && walk < 1) hana.walk(walk * 3, 1); hana.look(0, -0.5 * sseg(t, 26.4, 27.2), 1);
          hana.reach(sseg(t, 27.8, 28.6), 'L'); hana.face({ brow: -0.8, mouth: 0.4, smile: sseg(t, 27, 28) * 0.6 });
        } else if (flying || (t >= 48.6 && t < 50.2)) {
          const onBack = flying; rider(t, pos);
          if (onBack) { M4.lookAt(pos, A, UP); hana.root.position.copy(pos); hana.root.quaternion.setFromRotationMatrix(M4); hana.root.rotateY(Math.PI); seiza(hana, 0.85); hana.set('armL', -0.8, 0, 0.4, 1); hana.set('armR', -0.8, 0, -0.4, 1); hana.set('spine', 0.25, 0, 0, 1); }
          else { hana.place(-3.6, 400.0, -896 - seg(t, 48.6, 50.2) * 4.6, Math.PI); hana.walk(t * 1.7, 1); }
          hana.face({ smile: 0.9, mouth: 0.35, brow: -0.3 }); hana.look(Math.sin(T * 0.8) * 0.5, -0.1, 1);
        } else if (inTemple) {
          const run = seg(t, 58.4, 60.0); hana.place(lerp(-4.6, -1.4, run), 400.0, lerp(-900.6, -899.2, run), lerp(-2.2, 1.15, sseg(t, 55.6, 56.4)));
          hana.set('armR', -2.6, 0, -0.2, pulse(t, 50.0, 51.4, 0.25)); hana.set('foreR', -0.3, 0, 0, pulse(t, 50.0, 51.4, 0.25));
          if (t >= 50.4 && t < 55.6) { hana.set('armL', -1.1, 0, -0.35, 1); hana.set('armR', -1.1, 0, 0.35, 1); hana.set('foreL', -1.6, 0, -0.6, 1); hana.set('foreR', -1.6, 0, 0.6, 1); hana.look(0, 0.15, 1); }   // mãos juntas
          if (run > 0 && run < 1) hana.walk(run * 4, 1, 1);
          hana.reach(sseg(t, 59.4, 60.2), 'R'); hana.look(0, -0.35 * sseg(t, 56, 57), 1);
          hana.face({ blink: t >= 51.6 && t < 53.4 ? 1 : 0, brow: t < 57 ? -0.4 : 0.9, mouth: t >= 58.6 ? 0.8 : 0.1 });
          if ((T >= 50.6 && T <= 52.6) || (T >= 58.6 && T <= 59.9)) hana.talk(T, 0.9);
        } else if (t < 63.6) hana.root.visible = false;
        else if (t < 74) hana.root.visible = false;
        else {
          const sit = sseg(t, 75.4, 76.6), run = seg(t, 81.0, 82.0), hugK = sseg(t, 81.9, 82.6);
          if (t < 81) { hana.place(-0.1, 0.55, 2.95, Math.PI); seiza(hana, 1); hana.set('spine', 0.75, 0, 0, 1 - sit); hana.set('head', 0.4, 0.3, 0, 1 - sit); hana.set('armL', -1.3, 0, -0.6, 1 - sit); hana.set('armR', -1.3, 0, 0.6, 1 - sit); hana.look(0, 0.1, 1); hana.face({ blink: 1 - sseg(t, 74.6, 75.2), brow: -0.6, mouth: 0.35 * sseg(t, 77.6, 78.2), smile: sseg(t, 79, 80.5) * 0.7 }); }
          else { hana.place(lerp(-0.1, 0.55, run), 0.55, lerp(2.4, 0.95, easeOut(run)), Math.PI); if (run < 1) hana.walk(run * 3, 1, 0.8); seiza(hana, hugK); hana.hug(hugK); hana.face({ blink: hugK * 0.9, smile: 1 }); }
          if (t >= 84.2) { hana.set('armL', -1.2, 0.2, -0.2, 1); hana.set('armR', -1.2, -0.2, 0.2, 1); hana.set('foreL', -1.0, 0, -0.5, 1); hana.set('foreR', -1.0, 0, 0.5, 1); hana.look(0, 0.45, 1); hana.face({ smile: 1, blink: 0, mouth: 0.3 }); }
        }
        F.show(vovo);
        if (t < 74) { vovo.place(-1.6, 0.84, 0.15, 0); lying(vovo, 1); vovo.hunch = 0; vovo.face({ blink: t >= 72.4 ? 1 - sseg(t, 72.4, 73.0) : 1, brow: -0.2 }); vovo.root.visible = t >= 5.5 && !(t >= 23.9 && t < 70) && t < 74; }
        else { vovo.hunch = 0.18; vovo.place(0.45, 0.55, 0.15, 0); seiza(vovo, 1); vovo.idle(T);
          vovo.set('armL', -1.0, 0.3, 0.2, 1); vovo.set('armR', -1.0, -0.3, -0.2, 1); vovo.set('foreL', -0.9 + Math.sin(T * 3) * 0.1, 0, -0.5, 1); vovo.set('foreR', -0.9, 0, 0.5, 1);
          vovo.look(t >= 77.5 ? -0.15 : 0, 0.3, 1); vovo.face({ smile: 0.8, brow: -0.2, blink: sseg(t, 82, 82.6) * 0.9 }); if (T >= 78.6 && T <= 81.4) vovo.talk(T, 0.7);
          const hugK = sseg(t, 81.9, 82.6); vovo.hug(hugK * (1 - sseg(t, 83.8, 84.3)));
          if (t >= 84.2) { vovo.set('armL', -1.3, 0.2, -0.1, 1); vovo.set('armR', -1.3, -0.2, 0.1, 1); vovo.set('foreL', -0.6, 0, -0.3, 1); vovo.set('foreR', -0.6, 0, 0.3, 1); } }
        // o pequeno dragão que o avô dobrou (fim): os olhos brilham por um instante
        if (t >= 77.5) { const sp = t < 84.2 ? V.set(0.45, 0.98, 0.62) : V.set(0.55, 1.0, 0.55); foldSpot.copy(sp); fold.update(T, (tt, o) => o.copy(foldSpot), 0.05, { coil: 1, glow: pulse(t, 85.0, 86.2, 0.25) * 1.3, nod: pulse(t, 85, 86.2, 0.3) * 0.25, dt: 0.04 }); }
        // ---------------- garças
        if (t < 5.6) flock.update(T, (i, s, out, tt) => { const a = s[0] * TAU + tt * (0.5 + s[1]), r = 14 + s[2] * 26; return hookPath(tt - s[3] * 0.8, out).add(V2.set(Math.cos(a) * r, Math.sin(a * 0.7) * 8 + s[4] * 10 - 3, Math.sin(a) * r)) && 0.9 + s[5] * 0.8; }, { glow: 0.25 });
        else if (t >= 24.6 && t < 48) flock.update(T, (i, s, out, tt) => { if (i > 420) return 0; const lift = sseg(tt, 25 + s[0] * 1.6, 26.6 + s[0] * 1.6), a = tt * (1.2 + s[1]) + s[2] * TAU, r = (2 + s[3] * 9) * (0.4 + lift);
          flight(tt - 0.4 - s[4] * 1.6, A); out.set(lerp(-2.5 + s[5] * 5, A.x + Math.cos(a) * r, lift), lerp(0.7 + s[1] * 0.3, A.y + Math.sin(a) * r * 0.6, lift), lerp(-1.6 + s[2] * 2.4, A.z + Math.sin(a) * r, lift)); return lerp(0.35, 1.2, lift); }, { glow: 0.15 });
        else if (t >= 57.6 && t < 74) flock.update(T, (i, s, out, tt) => {           // o dragão vira mil garças douradas
          const born = 57.7 + (1 - s[0]) * 3.8; if (tt < born) return 0; dragon.point(Math.floor(s[0] * 45), A); const age = tt - born;
          const a = age * (1.5 + s[1]) + s[2] * TAU, swirl = A.lerp(V.set(5.5 + TEMPLE.x, 412 + s[3] * 8 + TEMPLE.y - 400, -1 + TEMPLE.z), sseg(age, 0.3, 2.5));
          const down = sseg(tt, 62.4 + s[4] * 1.2, 69.5 + s[4] * 1.2), room = sseg(down, 0.75, 1); B.set(-1.6 + Math.cos(a) * (0.5 + s[3] * 1.4), 1.0 + s[5] * 1.2, -1.0 + Math.sin(a) * (0.6 + s[3]));
          out.copy(swirl).add(V2.set(Math.cos(a) * (3 + s[3] * 5), Math.sin(age * 2 + s[5] * 6) * 2, Math.sin(a) * (3 + s[3] * 5)));
          const mid = V2.set(lerp(TEMPLE.x, 0, down) + Math.sin(s[2] * 20 + tt) * 7 * (1 - Math.abs(down - 0.5) * 2), lerp(380, 40, down) + Math.cos(s[3] * 17 + tt) * 4, lerp(TEMPLE.z, 0, down) + Math.sin(s[1] * 13) * 6); out.lerp(mid, sseg(down, 0, 0.35)).lerp(B, sseg(down, 0.6, 1));
          return Math.max(0, (0.5 + s[5] * 0.6) * lerp(1 + 2 * sseg(down, 0.1, 0.4), 0.16, room) * (1 - sseg(tt, 73.2, 74))); }, { glow: 0.5, gold: 1 });
        else if (t >= 86.4) flock.update(T, (i, s, out, tt) => {                     // no céu do amanhecer, as garças desenham um dragão
          const u = i / 700, k = sseg(tt, 86.3, 90.2) * 1.1 - u * 0.35; out.set(lerp(-95, 95, k) + Math.sin(u * 20 + tt) * 5, 58 + Math.sin(k * 5 + u * 9) * 10 + (s[0] - 0.5) * (7 - u * 5), -170 + (s[1] - 0.5) * (7 - u * 5)); return 2.2 * (1 - u * 0.7); }, { glow: 0.8, gold: 0.7 });
        // ---------------- câmeras amarradas ao dragão
        if (t < 3.4) { const k = seg(t, 0, 3.4); cam.p.set(lerp(4, 9, k), lerp(9.5, 15, k), lerp(34, 40, k)); dragonPath(t - 0.25, cam.l); cam.fov = lerp(52, 60, k); cam.roll = Math.sin(t * 1.3) * 0.1; cam.shake = 0.9; }
        else if (t < 5.6) { dragon.head.updateMatrixWorld(); dragon.head.localToWorld(A.set(0.5, 0.35, 5.2)); cam.p.copy(A); dragon.head.localToWorld(cam.l.set(0, 0.1, 0.4)); cam.fov = lerp(40, 30, seg(t, 3.4, 5.6)); cam.shake = 0.4 + pulse(t, 4.4, 5.4, 0.2) * 1.4; }
        else if (t >= 29.6 && t < 35) { rider(t, pos); cam.p.copy(pos).addScaledVector(dir, -9).addScaledVector(UP, 3.2).addScaledVector(side, 2); cam.l.copy(pos).addScaledVector(dir, 10); cam.fov = 58; cam.shake = 0.3; }
        else if (t >= 35 && t < 40) { rider(t, pos); const k = seg(t, 35, 40); cam.p.copy(pos).addScaledVector(side, lerp(34, 24, k)).addScaledVector(UP, 6).addScaledVector(dir, lerp(-14, 4, k)); cam.l.copy(pos).addScaledVector(dir, 6); cam.fov = 48; cam.shake = 0.15; }
        else if (t >= 66 && t < 70) { const d = sseg(t, 63.0, 70.1), c = V.set(0, lerp(380, 40, d), lerp(-900, 0, d)).lerp(V2.set(-1.6, 1.6, -1.0), sseg(d, 0.6, 1)); cam.p.copy(c).add(V2.set(7, 3, 15 - 8 * d)); cam.l.copy(c).add(V2.set(0, -6, -10)); cam.fov = 52; }
        else if (t >= 40 && t < 44) { rider(t, pos); cam.p.copy(pos).addScaledVector(dir, 1.7).addScaledVector(side, 0.6).addScaledVector(UP, 0.35 + 0.95 * 0.74); cam.l.copy(pos).addScaledVector(UP, 0.95 * 0.74 * 0.9); cam.fov = 40; cam.shake = 0.25; }
        else if (t >= 44 && t < 48) { const k = sseg(t, 44, 48); rider(t, pos); cam.p.copy(pos).addScaledVector(dir, -14 + k * 4).addScaledVector(UP, lerp(-6, 8, k)).addScaledVector(side, 6); cam.l.copy(pos).lerp(V.set(TEMPLE.x, TEMPLE.y + 6, TEMPLE.z), k * 0.7); cam.fov = 56; cam.shake = 0.4 * (1 - k); }
        // ---------------- efeitos de tela
        if (t < 5.6) { F.rays(0.35, MOON, [0.85, 0.9, 1]); F.stage.flash(1, 0.95, 0.8, pulse(t, 0.0, 0.16, 0.02) * 0.45 + pulse(t, 4.42, 4.7, 0.05) * 0.12 + sseg(t, 5.3, 5.55)); F.stage.fx.uWarp.value = pulse(t, 4.4, 5.5, 0.3) * 0.35; F.wave(1, dragon.head.position, seg(t, 4.45, 5.4) * 1.2, 0.05 * (1 - seg(t, 4.45, 5.4))); }
        else if (t < 6.2) F.stage.flash(1, 0.95, 0.8, 1 - sseg(t, 5.55, 6.1));
        if (t >= 18 && t < 24) F.gold[0].set(tableSpot, t - 18.1, [0.05, 0.05, 0.05]);
        if (t >= 25.8 && t < 28.5) { F.gold[1].u.uSpeed.value = 6; F.gold[1].set(V.set(0, 3.4, 7.5), t - 25.9, [1, 1, 1]); F.stage.flash(1, 0.9, 0.7, pulse(t, 26.3, 26.9, 0.1) * 0.35); }
        if (inTemple) F.rays(0.25 + pulse(t, 53.8, 62, 1) * 0.4, temple.group.localToWorld(V.copy(temple.treePos).add(V2.set(0, 7, 0))), [1, 0.85, 0.6]);
        if (t >= 72.2 && t < 74.2) F.stage.flash(1, 0.92, 0.7, pulse(t, 72.9, 74.1, 0.6) * 0.5);
        if (t >= 74 && t < 75) F.stage.flash(1, 0.92, 0.7, 1 - sseg(t, 74, 75));
        if (t >= 86.6) F.rays(0.5, undefined);
        F.motes.u.uBox.value.set(24, 14, 24); F.motes.update(T, F.ahead(8), t >= 30 && t < 62 ? 1 : 0.5);
        F.fill.intensity = t >= 5.5 && t < 30 || t >= 70 ? 0.55 : 0.35;
        F.stage.fx.uSat.value = t >= 74 ? 1.15 : 1.08;
        F.end(T);
      },
    };
  },
};
