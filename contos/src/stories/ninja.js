import * as THREE from 'three';
import { shot, newTimeline, seek, pathFn } from '../camera/director.js';
import { seg, sseg, lerp, pulse, clamp, TAU, easeOut } from '../timeline/util.js';
import { Village } from '../environments/village.js';
import { Forest, FOREST, BIGTREE, makeScroll } from '../environments/ninja_sets.js';
import { FoxSpirit } from '../creatures/fox.js';
import { makeKaito, makeHiro, makeGensai, makeVillager, seiza, lying } from '../characters/people.js';
import { makeChild, makeKatana } from '../characters/cast.js';
import { makePortal, makeSlashArc } from '../shaders/energy.js';
import { composeFrom } from '../audio/score.js';

// O GAROTO DA RAPOSA DE FOGO — 90 s, parte única.
// 0–5.3 gancho (o garoto no alto do torii; a raposa de fogo surge atrás dele) · 5.3–16.4 a raposa e o selo
// 16.4–35.4 a vila que o ignora e o exame reprovado · 35.4–48.6 Gensai e o pergaminho · 48.6–54.2 Hiro o protege
// 54.2–68 o despertar e a luta · 68–79 a formatura · 79–90 o nascer do sol no torii.
const V = new THREE.Vector3(), V2 = new THREE.Vector3(), A = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
const TOP = new THREE.Vector3(0, 5.47, 12.5);                                  // topo do torii
const f = (x, y, z) => [FOREST.x + x, FOREST.y + y, FOREST.z + z];
const FV = (x, y, z, out = new THREE.Vector3()) => out.set(FOREST.x + x, FOREST.y + y, FOREST.z + z);
const KH = 1.5;                                                                // altura do rosto de Kaito em pé
const run = pathFn([[39.6, -6, 0, -70], [40.6, -3, 0, -60], [41.6, 4, 0, -50], [42.6, 1, 0, -40], [43.6, -2, 0, -30]].map(([t, x, y, z]) => [t, FOREST.x + x, y, FOREST.z + z]));
const bigFox = pathFn([[5.3, -30, 0, -70], [8, -12, 0, -40], [11.4, 0, 0, -18], [16, 0, 0, -18]]);

export const score = {
  compose(S) {
    composeFrom(S, { root: 110, bpm: 84, theme: [[0, 7, 1], [1, 10, 0.5], [1.5, 12, 1.5], [3, 10, 0.5], [3.5, 7, 1], [4.5, 5, 0.5], [5, 7, 2]], themes: [[17.2, 0.12], [71, 0.15], [81.5, 0.2, 0]],
      sections: [
        { t0: 0, t1: 5.3, chord: [0, 3, 7, 10], strings: 1.5, choir: 1.2, taiko: 'X..X.xX.', e: 1.15 },
        { t0: 5.3, t1: 16.4, chord: [0, 3, 7, 8], strings: 1.3, choir: 1.2, taiko: 'X...X...', e: 1.0 },
        { t0: 16.4, t1: 27.2, chord: [3, 7, 10, 14], koto: true, pattern: [0, 2, 1, 3, 2, 1], strings: 0.6, e: 0.55 },
        { t0: 27.2, t1: 35.4, chord: [5, 8, 12, 15], harp: true, pattern: [0, 1, 2, 1], strings: 0.8, e: 0.5 },
        { t0: 35.4, t1: 43.4, chord: [0, 3, 6, 10], strings: 1.0, choir: 0.6, taiko: 'X.....x.', e: 0.7 },
        { t0: 43.4, t1: 54.2, chord: [8, 12, 15, 19], strings: 1.3, choir: 1.2, e: 0.85 },
        { t0: 54.2, t1: 68, chord: [0, 3, 7, 12], koto: true, fast: true, strings: 1.5, choir: 1.4, taiko: 'X.xxX.xX', e: 1.15 },
        { t0: 68, t1: 79, chord: [5, 9, 12, 16], harp: true, pattern: [0, 1, 2, 3], strings: 1, e: 0.6 },
        { t0: 79, t1: 90, chord: [3, 7, 10, 15], harp: true, strings: 1.3, choir: 1.3, e: 0.85 },
      ] });
  },
  cues: [
    [0, 'boom', 0.8, 42, 2.2], [0.05, 'bed', 5.2, 0.1, 'bandpass', 700, 0.6, 0.3], [2.4, 'whoosh', 0.8, 0.3, 300, 2000, 0.3], [3.5, 'riser', 0.6, 0.3], [3.6, 'shimmer', 0.6, 0.18, 900, 12],
    [4.05, 'boom', 1, 30, 3.4], [4.05, 'rumble', 2, 0.55], [4.1, 'whale', 72, 2.2, 0.45], [4.1, 'whoosh', 1.2, 0.45, 3000, 200, 0],
    [5.3, 'whoosh', 0.5, 0.35, 400, 3000, 0], [5.4, 'rumble', 10.5, 0.35], ...[6.2, 7.4, 8.6, 9.8, 11.0].map((t) => [t, 'boom', 0.55, 40, 1.6]), [8.4, 'whale', 64, 2.6, 0.4], [9, 'shimmer', 3, 0.12, 700, 30],
    [12.4, 'riser', 2, 0.3], [12.6, 'whale', 90, 2, 0.35], [14.4, 'boom', 1, 34, 3], [14.45, 'shimmer', 2.4, 0.2, 1100, 30], [15.3, 'bell', 392, 0.3, 3.5],
    [16.4, 'bed', 11, 0.05, 'bandpass', 900, 0.6, 0.2], ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => [16.6 + i * 0.42, 'step', 0.1, 220]),
    [21.6, 'whoosh', 0.5, 0.2, 500, 2000, 0], [24.4, 'whoosh', 0.4, 0.2, 400, 2500, 0],
    [28.6, 'shimmer', 0.5, 0.1, 1500, 6], [29.1, 'whoosh', 0.7, 0.22, 3000, 500, 0], [29.2, 'tick', 0.15, 1800], [31.2, 'bell', 220, 0.14, 3],
    [35.4, 'bed', 8, 0.06, 'lowpass', 400, 0.7, 0.3], [36.2, 'heart', 0.3], [37.4, 'heart', 0.3],
    [39.6, 'whoosh', 0.6, 0.3, 300, 2500, 0], ...[...Array(15)].map((_, i) => [39.7 + i * 0.25, 'step', 0.12, 200]), [41.2, 'whoosh', 0.5, 0.25, 500, 2500, 0.6], [42.4, 'whoosh', 0.5, 0.25, 500, 2500, -0.6],
    [43.4, 'bed', 25, 0.06, 'lowpass', 300, 0.8, 0.4], [45.8, 'riser', 2.6, 0.25], [46.6, 'heart', 0.4], [47.6, 'heart', 0.42],
    [48.6, 'whoosh', 0.7, 0.5, 300, 3500, 0], [49.3, 'clash', 0.8], [49.32, 'boom', 0.9, 40, 2.2], [49.4, 'freeze', 0.5], [50.4, 'heart', 0.35], [51.6, 'heart', 0.35],
    [54.3, 'riser', 1.0, 0.35], [55.1, 'boom', 1, 30, 3.6], [55.15, 'rumble', 3, 0.5], [55.2, 'whale', 80, 2.5, 0.4], [55.2, 'shimmer', 2, 0.2, 900, 30],
    [59, 'whoosh', 1.4, 0.5, 300, 3200, 0], [60.5, 'boom', 1, 36, 3], [60.55, 'shatter', 0.8, 0.4, 20], [61.8, 'whale', 92, 2, 0.45], [62.6, 'clash', 0.7], [63, 'whoosh', 1, 0.45, 2000, 300, 0.4],
    [64, 'riser', 1.4, 0.4], [65.4, 'boom', 1, 28, 4], [65.45, 'shatter', 1.6, 0.5, 40], [65.5, 'rumble', 2.5, 0.6], [65.5, 'whoosh', 1.6, 0.5, 4000, 200, 0],
    ...[68.5, 70.8, 74, 76.5, 78.2].map((t, i) => [t, 'chirp', 0.1, (i % 3 - 1) * 0.6]), [72.6, 'bell', 523, 0.2, 3], [72.6, 'shimmer', 1.4, 0.16, 1500, 16],
    [79, 'whoosh', 1.6, 0.25, 300, 1800, 0.4], [82.6, 'shimmer', 2, 0.14, 1200, 20], [87.6, 'bell', 392, 0.25, 3.5], [87.6, 'shimmer', 1.8, 0.18, 1500, 22],
  ],
};

export default {
  build(F) {
    const tl = newTimeline(), cam = F.cam;
    const village = new Village(); F.addSet(village.group);
    const forest = new Forest(); F.addSet(forest.group);
    const fox = new FoxSpirit(); F.addSet(fox.group);
    const portal = makePortal(2.4); portal.material.uniforms.uColA.value.setHex(0x3a0804); portal.material.uniforms.uColB.value.setHex(0xb84a14); F.addSet(portal);
    const slashArc = makeSlashArc(0xff3a3a, 0.5, 2.2, 2.6); F.addSet(slashArc);
    const groundScroll = makeScroll(); F.addSet(groundScroll);
    const bundle = new THREE.Group(); F.addSet(bundle);
    bundle.add(new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.9 }))); bundle.children[0].scale.set(1.3, 0.85, 0.9);
    const bundleGlow = new THREE.PointLight(0xffb050, 0, 5, 2); bundle.add(bundleGlow);
    const kaito = F.addActor(makeKaito()), hiro = F.addActor(makeHiro()), gensai = F.addActor(makeGensai());
    const vil = [0, 1, 2, 3, 4, 5].map((i) => F.addActor(makeVillager(i))), kids = [0, 1, 2].map((i) => F.addActor(makeChild(i)));
    const scroll = makeScroll(); scroll.position.set(0, 0.22, -0.2); scroll.rotation.set(0, 0, 0.75); kaito.j.chest.add(scroll);
    const katana = makeKatana({ dark: true, rune: 0xff3030 }); katana.rotation.x = Math.PI / 2; gensai.j.handR.add(katana);

    // ---- câmeras fixas (o resto é dinâmico, no update)
    shot(tl, cam, 0, 2.5, { p: [1.6, 1.3, 27], l: [0, 6.2, 12.5], fov: 40 }, { p: [1.1, 1.5, 22.5], l: [0, 6.4, 12.5], fov: 36 }, 'sine.inOut');
    shot(tl, cam, 2.5, 4.0, { p: [0.35, 7.25, 14.9], l: [0, 7.2, 12.5], fov: 30 }, { p: [0.25, 7.22, 14.4], l: [0, 7.2, 12.5], fov: 24 }, 'none');
    shot(tl, cam, 4.0, 5.3, { p: [2.4, 1.0, 26], l: [0, 9.5, 2], fov: 54 }, { p: [2.0, 1.1, 24.5], l: [0, 10.5, 2], fov: 56 }, 'sine.out');
    shot(tl, cam, 5.3, 11.4, { p: [46, 14, 62], l: [-16, 14, -44], fov: 50 }, { p: [36, 10, 52], l: [0, 15, -20], fov: 50 }, 'sine.inOut');
    shot(tl, cam, 11.4, 14.6, { p: [3.4, 1.3, 9.5], l: [0, 10, -10], fov: 60 }, { p: [2.8, 1.2, 8.2], l: [0, 9, -10], fov: 58 }, 'sine.inOut');
    shot(tl, cam, 14.6, 16.4, { p: [0.9, 1.6, 2.4], l: [0, 1.4, 0.4], fov: 36 }, { p: [0.7, 1.55, 2.2], l: [0, 1.38, 0.4], fov: 33 }, 'sine.inOut');
    shot(tl, cam, 21.6, 24.4, { p: [6.5, 2.2, 21], l: [0, 6.2, 12.5], fov: 44 }, { p: [4.5, 2.6, 20], l: [0, 6.4, 12.5], fov: 42 }, 'sine.inOut');
    shot(tl, cam, 24.4, 27.2, { p: [0.7, 7.15, 15.4], l: [0, 7.0, 12.5], fov: 36 }, { p: [0.5, 7.15, 14.9], l: [0, 7.05, 12.5], fov: 32 }, 'sine.inOut');
    shot(tl, cam, 27.2, 31.2, { p: [1.0, 1.95, 6.0], l: [0, 1.0, 0], fov: 40 }, { p: [0.75, 1.75, 5.0], l: [0, 1.0, 0], fov: 36 }, 'sine.inOut');
    shot(tl, cam, 31.2, 33.4, { p: [0.45, 1.68, 1.3], l: [0, 1.66, 3.2], fov: 34 }, { p: [0.4, 1.68, 1.5], l: [0, 1.66, 3.2], fov: 31 }, 'none');
    shot(tl, cam, 33.4, 35.4, { p: [0.3, 1.3, 1.25], l: [0, 1.3, 0], fov: 34 }, { p: [0.25, 1.3, 1.05], l: [0, 1.3, 0], fov: 32 }, 'none');
    shot(tl, cam, 35.4, 39.6, { p: [2.8, 1.25, 11.8], l: [0.4, 0.9, 8.6], fov: 40 }, { p: [2.3, 1.15, 11.0], l: [0.4, 1.0, 8.6], fov: 36 }, 'sine.inOut');
    shot(tl, cam, 43.6, 46.2, { p: f(-1.7, 1.45, 4.6), l: f(0.3, 1.5, -5), fov: 40 }, { p: f(-1.4, 1.4, 4.0), l: f(0.3, 1.6, -5), fov: 36 }, 'sine.inOut');
    shot(tl, cam, 46.2, 48.6, { p: f(0.25, KH - 0.05, -0.4), l: f(0, KH - 0.08, 1), fov: 34 }, { p: f(0.2, KH - 0.05, -0.2), l: f(0, KH - 0.08, 1), fov: 30 }, 'none');
    shot(tl, cam, 48.6, 50.4, { p: f(5.5, 1.6, -1.2), l: f(0, 1.1, -1.6), fov: 48 }, { p: f(5.0, 1.4, -0.8), l: f(0, 1.0, -0.6), fov: 46 }, 'sine.out');
    shot(tl, cam, 50.4, 54.2, { p: f(0.85, 1.12, 1.75), l: f(0, 1.08, 0.15), fov: 34 }, { p: f(0.75, 1.12, 1.6), l: f(0, 1.08, 0.15), fov: 31 }, 'none');
    shot(tl, cam, 54.2, 59, { p: f(0.6, 0.7, -2.2), l: f(0, 1.5, 0.8), fov: 44 }, { p: f(0.4, 0.8, -1.8), l: f(0, 1.6, 0.8), fov: 36 }, 'sine.inOut');
    shot(tl, cam, 59, 60.5, { p: f(4.6, 1.4, -0.6), l: f(0, 1.1, -1.4), fov: 50 }, { p: f(4.6, 1.4, -2.2), l: f(0, 1.1, -3.0), fov: 50 }, 'none');
    shot(tl, cam, 60.5, 61.8, { p: f(3.6, 1.2, -4.0), l: f(0, 1.6, -6), fov: 52 }, { p: f(4.2, 1.6, -5.5), l: f(0, 1.0, -8.5), fov: 54 }, 'sine.out');
    shot(tl, cam, 61.8, 64, { p: f(2.6, 2.6, 5.2), l: f(0, 2.4, -6), fov: 54 }, { p: f(2.2, 2.2, 4.4), l: f(0, 2.2, -6), fov: 52 }, 'sine.inOut');
    shot(tl, cam, 64, 66.5, { p: f(6.5, 1.7, -3.0), l: f(0, 1.5, -8.0), fov: 50 }, { p: f(7.5, 2.2, -2.4), l: f(0, 1.4, -8.0), fov: 52 }, 'sine.out');
    shot(tl, cam, 66.5, 68, { p: f(1.6, 1.3, -5.6), l: f(0, 0.6, -9.8), fov: 46 }, { p: f(1.3, 1.4, -5.2), l: f(0, 0.6, -9.8), fov: 44 }, 'none');
    const BT = (x, y, z) => [BIGTREE.x + x, y, BIGTREE.z + z];
    shot(tl, cam, 68, 71.4, { p: BT(4.4, 1.4, 3.6), l: BT(1.2, 0.9, 1.6), fov: 44 }, { p: BT(3.9, 1.35, 3.3), l: BT(1.2, 0.9, 1.6), fov: 42 }, 'sine.inOut');
    shot(tl, cam, 71.4, 74, { p: BT(2.75, 1.1, 3.1), l: BT(1.0, 0.75, 1.7), fov: 38 }, { p: BT(2.6, 1.05, 2.9), l: BT(1.0, 0.75, 1.7), fov: 34 }, 'none');
    shot(tl, cam, 74, 79, { p: BT(3.1, 1.2, 2.4), l: BT(0.85, 0.95, 1.4), fov: 38 }, { p: BT(2.8, 1.15, 2.3), l: BT(0.85, 0.95, 1.4), fov: 35 }, 'sine.inOut');
    shot(tl, cam, 79, 84, { p: [2.4, 6.6, 15.4], l: [0, 6.7, 12.5], fov: 42 }, { p: [4.0, 7.4, 18.2], l: [0, 6.6, 12.5], fov: 44 }, 'sine.inOut');
    shot(tl, cam, 84, 90, { p: [7, 9.5, 28], l: [0, 6.2, 8], fov: 50 }, { p: [10, 15, 42], l: [0, 6.0, 0], fov: 52 }, 'sine.inOut');

    return {
      update(T) {
        const t = T; F.begin(T); seek(tl, t);
        const inForest = t >= 39.6 && t < 79;
        // ---------------- câmera dinâmica: caminhada na rua e corrida na floresta
        if (t >= 16.4 && t < 21.6) { const z = lerp(52, 37, seg(t, 16.4, 21.6)); cam.p.set(0.9, 1.45, z - 3.6); cam.l.set(0, 1.0, z); cam.fov = 44; }
        if (t >= 39.6 && t < 43.6) { run(t, A); run(t + 0.2, V); V2.subVectors(V, A).normalize(); cam.p.copy(A).addScaledVector(V2, -3.4).add(V.set(V2.z * 1.4, 1.5, -V2.x * 1.4)); cam.l.copy(A).addScaledVector(V2, 3).addScaledVector(UP, 0.9); cam.fov = 54; cam.shake = 0.4; }
        // ---------------- atmosfera
        if (t < 5.3) F.atmo.apply('vnight', null, 0, T, TOP);
        else if (t < 16.4) F.atmo.apply('inferno', null, 0, T, V.set(0, 0, 0));
        else if (t < 35.4) F.atmo.apply('morning', null, 0, T, V.set(0, 0, 10));
        else if (t < 39.6) F.atmo.apply('vdusk', null, 0, T, V.set(0, 0, 8));
        else if (t < 68) F.atmo.apply('vnight', null, 0, T, FV(0, 0, 0));
        else if (t < 79) F.atmo.apply('vnight', 'vdawn', sseg(t, 68, 72), T, FV(0, 0, 0));
        else F.atmo.apply('vdawn', 'morning', sseg(t, 84, 90), T, TOP);
        // ---------------- cenários
        if (!inForest) { village.group.visible = true; village.update(T, F.atmo.scene.fog.color, 0); }
        else forest.group.visible = true;
        // ---------------- raposa de fogo
        if (t >= 3.6 && t < 5.3) { const k = sseg(t, 3.6, 4.1); fox.update(T, V.set(0, 0, -6), 0, k, 6.8, { roar: pulse(t, 4.0, 5.3, 0.3), hot: 0.6, light: 0.6 }); }
        else if (t >= 5.3 && t < 14.6) { bigFox(t, A); bigFox(t + 0.3, V); const yaw = Math.atan2(V.x - A.x, V.z - A.z) || 0; const shrink = sseg(t, 12.4, 14.4);
          A.lerp(V2.set(0, 10 - 1.2 * 14 * (1 - shrink), -10), shrink); fox.update(T, A, t < 11.4 ? yaw : 0, 1 - sseg(t, 14.0, 14.5), 14 * (1 - shrink * 0.97), { run: t < 11.4 ? 1 : 0, roar: pulse(t, 8.2, 10, 0.4) + pulse(t, 12.4, 13.4, 0.3), hot: 0.5, light: 0.4 }); }
        else if (t >= 54.6 && t < 59) fox.update(T, FV(0, 0, 2.6), Math.PI, sseg(t, 54.6, 55.6) * 0.85, 1.6, { hot: 0.5, roar: pulse(t, 55.1, 57, 0.3), light: 0.8 });
        else if (t >= 59 && t < 67.5) { const k = 1 - sseg(t, 65.0, 65.6); const leap = sseg(t, 61.8, 62.6), charge = sseg(t, 64, 65.2);
          A.copy(FV(0, 0, 2.6)).lerp(FV(1.4, 0, -2.2), leap).lerp(FV(0.8, 0, -7.2), charge); A.y += Math.sin(leap * Math.PI) * 2.2;
          fox.update(T, A, Math.PI, 0.85 * k, 2.6, { run: charge > 0 && charge < 1 ? 1 : 0, roar: pulse(t, 61.8, 63.6, 0.3) + pulse(t, 64.6, 66, 0.3), hot: 0.7, light: 0.9 }); }
        else if (t >= 79) fox.update(T, V.set(0.28, TOP.y + 1.12, TOP.z), 0.6, 0.9, 0.1, { hot: 0.6, light: 0.2 });
        // selo: portal
        portal.position.set(0, 10, -10); portal.lookAt(V.set(3, 1.2, 9)); portal.userData.set(t >= 11.4 && t < 16.4 ? sseg(t, 11.6, 12.6) * (1 - sseg(t, 14.4, 15.4)) : 0, T);
        // ---------------- Kaito
        F.show(kaito); kaito.idle(T); kaito.fireEyes(0); kaito.amulet.visible = t >= 72.6; scroll.visible = t >= 39.6 && t < 48.6; groundScroll.visible = false;
        if ((t >= 5.3 && t < 16.4)) kaito.root.visible = false;
        else if (t < 5.3 || (t >= 21.6 && t < 27.2) || t >= 79) {                         // no alto do torii
          kaito.place(TOP.x, TOP.y, TOP.z, 0); kaito.capeWind = 1; kaito.wind = 0.6;
          if (t < 5.3) { kaito.face({ brow: 0.7, mouth: 0.05 }); kaito.look(0, 0.15, 1); kaito.set('armL', 0, 0, 0.35, 1); kaito.set('armR', 0, 0, -0.35, 1); kaito.fireEyes(sseg(t, 3.5, 3.9)); }
          else if (t < 27.2) { const sh = sseg(t, 21.8, 22.3); kaito.set('armL', -0.3, 0, 2.5, sh); kaito.set('armR', -0.3, 0, -2.5, sh); kaito.set('legL', -0.2, 0, 0.25, 1); kaito.set('legR', 0.1, 0, -0.25, 1); kaito.face({ brow: -0.6, mouth: 0.6, smile: 0.5 }); kaito.look(0, -0.25, 1); if (T >= 21.6 && T <= 25.5) kaito.talk(T, 1); }
          else { kaito.set('armL', 0, 0, 0.25, 1); kaito.set('armR', -0.6, 0, -0.2, 1); kaito.set('foreR', -1.6, 0, 0, 1); kaito.face({ smile: 1, mouth: 0.15, brow: 0.2 }); kaito.look(0, -0.1, 1); }
        } else if (t < 21.6) {                                                             // andando pela rua, ignorado
          const z = lerp(52, 37, seg(t, 16.4, 21.6)); kaito.place(0.15, 0, z, Math.PI); kaito.walk(t * 0.95, 1); kaito.look(0.25 * Math.sin(t * 0.8), 0.3, 1); kaito.face({ brow: 0.5, mouth: 0 });
        } else if (t < 35.4) {                                                             // exame
          kaito.place(0, 0, 0, 0); const sign = sseg(t, 27.6, 28.2) * (1 - sseg(t, 29.6, 30.2));
          kaito.set('armL', -1.0, 0, -0.5, sign); kaito.set('foreL', -1.4, 0, -0.4, sign); kaito.set('armR', -1.0, 0, 0.5, sign); kaito.set('foreR', -1.4, 0, 0.4, sign);
          kaito.face({ brow: t < 29.2 ? -0.6 : 0.8, blink: t < 29.2 ? 0.7 : 0, mouth: t > 29.3 && t < 31 ? 0.35 : 0 }); kaito.look(0, t > 31.2 ? 0.45 * sseg(t, 31.4, 32.4) : 0, 1);
        } else if (t < 39.6) {                                                             // sentado sozinho ao entardecer
          kaito.place(0, 0, 8.6, 0.2); seiza(kaito, 1); kaito.set('armL', -0.5, 0, 0.1, 1); kaito.set('armR', -0.5, 0, -0.1, 1); kaito.look(t > 36 ? 0.5 * sseg(t, 36, 36.8) : 0, 0.4 - 0.4 * sseg(t, 36, 36.8), 1); kaito.face({ brow: 0.6, mouth: 0 });
        } else if (t < 43.6) {                                                             // corre pela floresta
          run(t, A); run(t + 0.1, V); kaito.root.position.copy(A); kaito.root.rotation.set(0, Math.atan2(V.x - A.x, V.z - A.z), 0); kaito.walk(t * 1.9, 1, 1); kaito.face({ brow: -0.4, mouth: 0.2 }); kaito.wind = 1;
        } else if (t < 54.2) {                                                             // na clareira
          if (t < 48.9) { kaito.place(FOREST.x, 0, FOREST.z + 1, Math.PI); kaito.face({ brow: t < 46 ? -0.2 : 0.9, mouth: t > 46 ? 0.4 : 0.1 }); kaito.look(0, t > 46.2 ? -0.05 : 0, 1); }
          else { kaito.place(FOREST.x, 0, FOREST.z + 0.95, Math.PI); seiza(kaito, sseg(t, 48.9, 49.4)); kaito.set('armL', -1.6, 0, 0.2, 1); kaito.set('armR', -1.6, 0, -0.2, 1); kaito.face({ brow: 0.9, mouth: 0.5, blink: t < 50 ? 1 : 0 }); kaito.look(0, -0.3, 1); }
          groundScroll.visible = t >= 48.6; groundScroll.position.set(FOREST.x + 0.8, 0.13, FOREST.z + 2.0); groundScroll.rotation.set(0, 0.4, 0);
        } else if (t < 68) {                                                               // desperta e luta
          const up = sseg(t, 54.2, 55.4); let z = 0.95 - up * 0.5; if (t >= 59) z = lerp(0.45, -2.6, easeOut(seg(t, 59, 60.5))); if (t >= 64) z = lerp(-2.6, -7.6, easeOut(seg(t, 64, 65.3)));
          kaito.place(FOREST.x, 0, FOREST.z + z, Math.PI); seiza(kaito, 1 - up); kaito.fireEyes(sseg(t, 54.3, 54.8) * (1 - sseg(t, 66.5, 67.8)));
          kaito.face({ brow: -1, mouth: T >= 55.2 && T <= 58.8 ? 0.3 : 0.15 }); if (T >= 55.2 && T <= 58.8) kaito.talk(T, 1);
          if (t < 59) { kaito.set('armL', -0.2, 0, 0.5, up); kaito.set('armR', -0.2, 0, -0.5, up); kaito.set('foreL', -0.4, 0, 0, up); kaito.set('foreR', -0.4, 0, 0, up); }
          else if (t < 60.5 || (t >= 64 && t < 65.4)) kaito.walk(t * 2.2, 1, 1);
          else if (t < 61.8 || (t >= 65.4 && t < 66.5)) { kaito.set('armR', -1.55, 0, 0, 1); kaito.set('foreR', 0, 0, 0, 1); kaito.set('spine', 0.3, -0.3, 0, 1); kaito.set('legL', -0.6, 0, 0, 1); kaito.set('legR', 0.5, 0, 0, 1); }
          else { kaito.set('armL', -0.4, 0, 0.6, 1); kaito.set('armR', -0.4, 0, -0.6, 1); kaito.set('spine', 0.25, 0, 0, 1); kaito.set('legL', -0.3, 0, 0.2, 1); kaito.set('legR', 0.2, 0, -0.2, 1); }
          kaito.wind = 1;
          // aura de fogo
          F.gold[0].u.uStagger.value = 4; F.gold[0].u.uSpeed.value = 1.4; F.gold[0].u.uDirBias.value.set(0, 1.4, 0); F.gold[0].u.uLife.value = 1.2; F.gold[0].u.uGain.value = 1.6 * (1 - sseg(t, 66.5, 67.8));
          F.gold[0].set(V.set(FOREST.x, 0.8, FOREST.z + z), t - 54.4, [0.35, 0.7, 0.35]);
        } else if (t < 79) {                                                               // formatura
          kaito.place(BIGTREE.x + 1.45, 0, BIGTREE.z + 2.35, -2.5); const hug = sseg(t, 74.2, 75.2);
          kaito.kneel(Math.max(sseg(t, 71.2, 71.8), hug)); kaito.reach(sseg(t, 71.6, 72.2) * (1 - hug), 'L');
          kaito.hug(hug); kaito.face({ blink: t < 70.8 ? 1 : 0, brow: t < 73 ? 0.8 : 0.4, mouth: t > 73 ? 0.45 : 0.05, smile: sseg(t, 73, 74) }); kaito.look(0, 0.3 - 0.4 * sseg(t, 70.8, 71.4), 1);
          if (hug > 0) kaito.root.position.lerp(V.set(BIGTREE.x + 1.15, 0, BIGTREE.z + 1.95), hug);
        }
        // ---------------- Hiro
        F.show(hiro); hiro.idle(T); hiro.amulet.visible = t < 72.6;
        if (t >= 27.2 && t < 35.4) { hiro.place(0, 0, 3.2, Math.PI); hiro.face({ brow: t > 30 ? 0.7 : 0.1, mouth: 0.05 }); if (T >= 31.2 && T <= 33.4) hiro.talk(T, 0.8); hiro.look(0, 0.15, 1); }
        else if (t >= 43.6 && t < 68) {
          if (t < 48.6) { hiro.place(FOREST.x + 1.3, 0, FOREST.z + 1.7, Math.PI + 0.2); hiro.face({ brow: 0.6 }); }
          else if (t < 54.2) { const k = sseg(t, 48.6, 49.25); hiro.root.position.copy(FV(1.3, 0, 1.7)).lerp(FV(0, 0, 0.15), k); hiro.root.rotation.set(0, lerp(Math.PI + 0.2, 0, k), 0); hiro.hug(sseg(t, 49.0, 49.4)); hiro.kneel(sseg(t, 49.3, 49.8));
            hiro.face({ blink: t > 49.3 && t < 50.2 ? 1 : 0, brow: 0.9, smile: t > 51 ? 0.6 : 0, mouth: 0.1 }); if (T >= 50.4 && T <= 53.6) hiro.talk(T, 0.7); }
          else { hiro.place(FOREST.x - 1.3, 0, FOREST.z + 0.6, -2.4); hiro.kneel(1); hiro.face({ blink: 0.5, brow: 0.8 }); }
        } else if (t >= 68 && t < 79) {
          hiro.place(BIGTREE.x + 0.75, 0, BIGTREE.z + 1.25, 0.66); seiza(hiro, 1); hiro.set('spine', -0.15, 0, 0, 1);
          hiro.reach(sseg(t, 71.4, 72.2) * (1 - sseg(t, 73.6, 74.2)), 'L'); hiro.hug(sseg(t, 74.4, 75.4)); hiro.face({ smile: 0.8, mouth: 0.1, blink: t < 69 ? 0.5 : 0 }); if (T >= 70 && T <= 72.4) hiro.talk(T, 0.8); hiro.look(0, 0.25, 1);
        } else hiro.root.visible = false;
        // ---------------- Gensai
        F.show(gensai); gensai.idle(T); katana.userData.setGlow(0.3);
        if (t >= 35.4 && t < 39.6) { const k = sseg(t, 35.4, 36.4); gensai.place(lerp(2.5, 0.85, k), 0, lerp(6.5, 8.1, k), -2.0); gensai.set('spine', 0.4 * k, 0, 0, 1); gensai.look(-0.2, 0.3, 1); gensai.face({ smile: 0.6, brow: -0.4 }); if (T >= 35.6 && T <= 39.2) gensai.talk(T, 0.7); katana.visible = false; }
        else if (t >= 43.6 && t < 68) {
          katana.visible = true; katana.userData.setGlow(t > 48 ? 1 : 0.5);
          if (t < 48.6) { gensai.place(FOREST.x, 0, FOREST.z - 5, 0); gensai.guard(sseg(t, 45, 46)); gensai.face({ smile: t > 45 ? 0.7 : 0.2, brow: -0.6, mouth: 0.1 }); if (T >= 43.4 && T <= 47.0) gensai.talk(T, 0.8); }
          else if (t < 54.2) { const d = easeOut(seg(t, 48.6, 49.25)); const back = sseg(t, 50, 52); gensai.place(FOREST.x, 0, FOREST.z + lerp(-5, -1.3, d) - back * 2, 0); gensai.slash(seg(t, 48.8, 49.5)); gensai.face({ brow: -0.8, smile: 0.4 }); }
          else if (t < 60.5) { gensai.place(FOREST.x, 0, FOREST.z - 3.3, 0); gensai.guard(1); gensai.face({ brow: t > 55 ? 0.8 : -0.6, mouth: t > 55 ? 0.4 : 0 }); }
          else if (t < 61.8) { const k = seg(t, 60.5, 61.6); gensai.place(FOREST.x, Math.max(0, Math.sin(k * Math.PI) * 1.6), FOREST.z - lerp(3.3, 8.6, easeOut(k)), 0); gensai.root.rotation.x = -k * 1.2; gensai.face({ blink: 1, mouth: 0.6 }); }
          else if (t < 65.4) { gensai.place(FOREST.x, 0, FOREST.z - 8.6, 0); gensai.kneel(1 - sseg(t, 62, 62.6)); gensai.slash(seg(t, 62.4, 63)); gensai.face({ brow: -0.9, mouth: 0.4 }); }
          else { const k = sseg(t, 65.4, 66.2); gensai.place(FOREST.x, 0, FOREST.z - lerp(8.6, 10.2, k), 0); lying(gensai, k); gensai.face({ blink: 1 }); katana.visible = false; }
        } else gensai.root.visible = false;
        // corte vermelho
        if (t >= 49.0 && t < 49.8) { slashArc.position.copy(FV(0.2, 1.2, -0.6)); slashArc.rotation.set(0, Math.PI / 2, 2.2); slashArc.userData.set(seg(t, 49.0, 49.8), T); }
        else if (t >= 62.6 && t < 63.4) { slashArc.position.copy(FV(0, 1.6, -7.2)); slashArc.rotation.set(0, Math.PI / 2, 2.4); slashArc.userData.set(seg(t, 62.6, 63.4), T); }
        else slashArc.userData.set(0, T);
        // ---------------- aldeões e crianças
        for (const v of vil) { F.show(v); v.idle(T); }
        const hide = (...a) => { for (const x of a) x.root.visible = false; };
        if (t < 5.3) { vil.forEach((v, i) => { if (i > 3) return hide(v); v.place([-2.2, 1.0, 2.6, -0.6][i], 0, [18.5, 20, 19, 21.5][i], Math.PI + [0.3, 0, -0.3, 0.1][i]); v.look(0, -0.45, 1); }); }
        else if (t >= 11.4 && t < 16.4) { vil.forEach((v, i) => { if (i !== 5) return hide(v); v.place(0, 0, 0.2, 0); const up = sseg(t, 11.6, 12.4) * (1 - sseg(t, 14.4, 14.9)); v.set('armL', -0.3, 0, 2.6, up); v.set('armR', -0.3, 0, -2.6, up); const hold = sseg(t, 14.5, 15.0); v.set('armL', -0.9, 0, -0.3, hold); v.set('armR', -0.9, 0, 0.3, hold); v.set('foreL', -1.2, 0, -0.5, hold); v.set('foreR', -1.2, 0, 0.5, hold); v.look(0, -0.4 * up + 0.4 * hold, 1); v.face({ blink: hold * 0.6, smile: hold * 0.4 }); });
          bundle.visible = t >= 14.5; bundle.position.set(0, 1.12, 0.55); bundleGlow.intensity = 2 * pulse(t, 14.5, 16.4, 0.6);
          if (t >= 14.2 && t < 15.2) { F.gold[1].u.uDirBias.value.set(0, -2.5, 0); F.gold[1].set(V.set(0, lerp(10, 1.3, seg(t, 14.2, 14.9)), lerp(-10, 0.5, seg(t, 14.2, 14.9))), 0.3, [0.2, 0.2, 0.2]); } }
        else if (t >= 16.4 && t < 21.6) { vil.forEach((v, i) => { if (i > 4) return hide(v); const z = [48, 45, 42.5, 40, 38][i], sx = i % 2 ? 1 : -1; const turn = sseg(t, 16.4 + (52 - z) / 3.4 - 0.5, 16.4 + (52 - z) / 3.4 + 0.3); v.place(2.6 * sx, 0, z, lerp(-sx * Math.PI / 2, sx * Math.PI / 2 + (i % 2 ? 0.3 : -0.3), turn)); v.face({ brow: 0.5 * (1 - turn), mouth: 0 }); }); }
        else if (t >= 21.6 && t < 27.2) { vil.forEach((v, i) => { if (i > 3) return hide(v); v.place([-2.2, 1.0, 2.6, -0.6][i], 0, [17.5, 19, 18, 20][i], Math.PI + [0.3, 0, -0.3, 0.1][i]); v.look(0, -0.45, 1); if (i === 1) { v.set('armR', -0.4, 0, -2.6, 0.5 + 0.5 * Math.sin(T * 9)); } }); }
        else if (t >= 27.2 && t < 35.4) { vil.forEach((v, i) => { if (i !== 4) return hide(v); v.place(1.5, 0, 3.4, Math.PI - 0.3); v.face({ brow: 0.4 }); }); }
        else hide(...vil);
        if (!(t < 5.3 || (t >= 11.4 && t < 35.4))) hide(...vil);
        for (const [i, k] of kids.entries()) { F.show(k); k.idle(T);
          if (t >= 27.2 && t < 31.2) { k.place(-2.4 + i * 0.9, 0, -1.2 - (i % 2) * 0.5, 0.5); k.face({ smile: t > 29.3 ? 1 : 0.2, mouth: t > 29.3 ? 0.5 + 0.3 * Math.sin(T * 14 + i) : 0 }); if (t > 29.3) k.set('spine', 0.25 + 0.06 * Math.sin(T * 14 + i), 0, 0, 1); }
          else k.root.visible = false; }
        // ---------------- efeitos
        // exame: faísca que falha
        if (t >= 28.4 && t < 30.5) { const b = F.gold[2]; b.u.uSpeed.value = 0.6; b.u.uLife.value = 1.2; b.u.uGain.value = 0.9; b.set(V.set(0, 1.05, 0.45), t - 28.6, [0.05, 0.05, 0.05]); }
        // gancho: onda de choque e brasas
        if (t >= 4.0 && t < 5.3) { F.rings[0].position.set(0, 9, -6); F.rings[0].lookAt(V.set(2.2, 1, 25)); F.rings[0].scale.setScalar(4 + (t - 4) * 18); F.rings[0].userData.set(seg(t, 4.0, 5.3), T);
          F.gold[1].u.uSpeed.value = 9; F.gold[1].u.uLife.value = 2; F.gold[1].set(V.set(0, 9, -6), t - 4.0, [3, 4, 2]); }
        if (t >= 5.3 && t < 11.4) { F.gold[2].u.uStagger.value = 5; F.gold[2].u.uSpeed.value = 6; F.gold[2].u.uDirBias.value.set(0, 1.2, 0); F.gold[2].u.uLife.value = 2.2; bigFox(t, A); F.gold[2].set(A.add(V.set(0, 12, 0)), t - 5.3, [12, 10, 12]);
          F.motes.u.uBox.value.set(80, 40, 80); F.motes.u.uSize.value = 0.12; F.motes.update(T, F.ahead(40), 1); }
        // golpes
        if (t >= 60.5 && t < 62) { const k = seg(t, 60.5, 61.6); F.rings[1].position.copy(FV(0, 1.2, -3.0)); F.rings[1].lookAt(cam.p); F.rings[1].scale.setScalar(1 + k * 7); F.rings[1].userData.set(k, T); F.gold[1].u.uSpeed.value = 7; F.gold[1].set(FV(0, 1.2, -3.0), t - 60.5, [0.3, 0.3, 0.3]); }
        if (t >= 65.4 && t < 67.4) { const k = seg(t, 65.4, 67); F.rings[0].position.copy(FV(0.4, 1.2, -8.4)); F.rings[0].lookAt(cam.p); F.rings[0].scale.setScalar(2 + k * 14); F.rings[0].userData.set(k, T);
          F.gold[2].u.uSpeed.value = 10; F.gold[2].u.uLife.value = 2; F.gold[2].u.uGain.value = 0.8; F.gold[2].set(FV(0.4, 1.2, -8.4), t - 65.4, [1, 1, 1]); F.wave(1, FV(0.4, 1.2, -8.4), (t - 65.4) * 0.5, 0.05 * (1 - k)); }
        if (inForest) { F.motes.u.uBox.value.set(16, 6, 16); F.motes.u.uSize.value = 0.03; F.motes.update(T, F.ahead(6), t < 68 ? 0.5 : 1); }
        // ---------------- tela
        let shake = 0;
        if (t >= 4.0 && t < 5.3) shake = 1.4 * (1 - seg(t, 4.0, 5.3));
        if (t >= 5.3 && t < 11.4) shake = 0.25 + 0.5 * Math.max(...[6.2, 7.4, 8.6, 9.8, 11.0].map((x) => pulse(t, x, x + 0.5, 0.05)));
        if (t >= 12.4 && t < 14.8) shake = 0.6;
        if (t >= 49.25 && t < 49.9) shake = 1.2;
        if (t >= 54.8 && t < 59) shake = 0.5 * pulse(t, 55.1, 58.5, 0.5);
        if ((t >= 60.5 && t < 61.4) || (t >= 65.4 && t < 66.6)) shake = 1.6;
        cam.shake = Math.max(cam.shake, shake);
        const redF = pulse(t, 49.25, 49.55, 0.03) * 0.22;
        if (redF > 0) F.stage.flash(1, 0.15, 0.1, redF);
        else F.stage.flash(1, 0.7, 0.35, pulse(t, 3.95, 4.4, 0.05) * 0.5 + pulse(t, 14.3, 14.9, 0.08) * 0.5 + pulse(t, 60.45, 60.8, 0.04) * 0.4 + pulse(t, 65.35, 65.75, 0.04) * 0.28 + pulse(t, 5.25, 5.45, 0.05) * 0.5);
        if (t >= 5.3 && t < 16.4) { F.stage.fx.uSat.value = 0.72; F.stage.fx.uVignette.value = 1.5; }
        if (t >= 49.3 && t < 50.4) { F.stage.fx.uFreeze.value = 0.3; F.stage.fx.uVignette.value = 1.4; }
        if (t >= 68) F.rays(0.25 + 0.3 * sseg(t, 72, 79));
        if (t >= 79) F.rays(0.5);
        F.end(T);
      },
    };
  },
};
