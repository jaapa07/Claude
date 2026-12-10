import * as THREE from 'three';
import { shot, newTimeline, seek, pathFn } from '../camera/director.js';
import { seg, sseg, lerp, pulse, clamp, TAU, easeOut, easeInOut } from '../timeline/util.js';
import { SkyOcean, SPHERE, CITY } from '../environments/ocean.js';
import { DryLand, RainDrop, Splash, DROP_HIT } from '../environments/gota_sets.js';
import { Koi } from '../creatures/koi.js';
import { Rain } from '../particles/particles.js';
import { makeMei, makeYui, seiza } from '../characters/people.js';
import { composeFrom } from '../audio/score.js';

// O REINO DENTRO DA GOTA — 90 s, parte única.
// 0–5.4 gancho (a câmera mergulha na gota e encontra um reino; ele está caindo) · 5.4–20 o reino de Shizuku
// 20–40 a queda · 40–58 Mei vê quem espera lá fora · 58–74 o impacto vira primavera · 74–90 chuva, flores e o recomeço.
const V = new THREE.Vector3(), V2 = new THREE.Vector3(), A = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
const IN = new THREE.Vector3(0, 0, 5000);                                  // o reino fica longe do mundo de fora
const SC = SPHERE.c.clone().add(IN), CC = CITY.clone().add(IN);
const BAL = new THREE.Vector3(20, 70, 5560);                               // sacada do palácio
const WALL = new THREE.Vector3(268, 64, 5522);                             // borda interna da gota
const YUI = new THREE.Vector3(1.8, 0, 2.3), HIT_T = 58.4;
const dropY = (t) => 0.3 + Math.max(0, HIT_T - t) * 1.0;
const koiRide = pathFn([[23.6, 21, 70.6, 5561], [24.4, 26, 72, 5572], [26, 60, 64, 5600], [27.6, 110, 58, 5570], [29.2, 170, 70, 5540], [31, 230, 66, 5528], [33, 262, 64, 5522], [40, 262, 64, 5522], [70, 262, 64, 5522]]);
const koiFree = (t, out) => { const a = t * 0.6; return out.set(BAL.x + Math.cos(a) * 4, BAL.y + 2.5 + Math.sin(t * 1.3) * 0.6, BAL.z + Math.sin(a) * 4); };

export const score = {
  compose(S) {
    composeFrom(S, { root: 130.8, bpm: 76, theme: [[0, 0, 1], [1, 2, 1], [2, 4, 1.5], [3.5, 7, 0.5], [4, 9, 2], [6, 7, 2]], themes: [[6.4, 0.13], [44, 0.14], [64, 0.18, 0], [80, 0.16]],
      sections: [
        { t0: 0, t1: 5.4, chord: [0, 4, 7, 11], strings: 1.4, choir: 1.2, taiko: 'X..xX...', e: 1.1 },
        { t0: 5.4, t1: 20, chord: [5, 9, 12, 16], harp: true, pattern: [0, 2, 1, 3, 2, 1], strings: 0.6, e: 0.55 },
        { t0: 20, t1: 40, chord: [9, 12, 16, 19], koto: true, fast: true, strings: 1.1, taiko: 'X.x.X.x.', e: 0.85 },
        { t0: 40, t1: 58.4, chord: [5, 9, 12, 17], harp: true, strings: 1.2, choir: 1, e: 0.75 },
        { t0: 58.4, t1: 74, chord: [0, 4, 7, 12], harp: true, fast: true, strings: 1.4, choir: 1.4, e: 1.0 },
        { t0: 74, t1: 90, chord: [7, 11, 14, 19], koto: true, pattern: [0, 1, 2, 3], strings: 1, choir: 0.8, e: 0.65 },
      ] });
  },
  cues: [
    [0, 'boom', 0.9, 40, 2.4], [0, 'whoosh', 2.2, 0.45, 300, 2500, 0.5], [0.05, 'bed', 2.2, 0.12, 'highpass', 3000, 0.5, 0], [1.8, 'riser', 0.5, 0.25], [2.25, 'freeze', 0.6], [2.3, 'bed', 18, 0.09, 'lowpass', 320, 0.8, 0.2], [2.4, 'shimmer', 2, 0.14, 900, 22],
    [3.2, 'boom', 1, 32, 3], [3.25, 'rumble', 1.6, 0.4], [3.3, 'bell', 220, 0.3, 3], [3.6, 'bell', 233, 0.25, 3], ...[6, 8.2, 10.4, 12.6, 14.8, 17].map((t, i) => [t, 'bell', [784, 659, 880, 587, 784, 523][i], 0.05, 2]),
    [11.6, 'rumble', 2, 0.3], [12.2, 'bell', 196, 0.2, 3], [15.6, 'boom', 0.6, 44, 2], [20, 'whoosh', 3.6, 0.3, 200, 900, -0.6], [20, 'bed', 20, 0.07, 'bandpass', 700, 0.6, 0.2],
    [24, 'whoosh', 1.2, 0.35, 500, 3000, 0.5], [26.5, 'whoosh', 1.2, 0.35, 500, 3000, -0.5], [29, 'whoosh', 1.2, 0.35, 500, 3000, 0.5], [31.4, 'rumble', 3.4, 0.45], [32, 'shatter', 2.4, 0.2, 30], [35, 'whoosh', 4, 0.25, 200, 700, 0.3],
    [40, 'shimmer', 3, 0.1, 700, 20], [46, 'freeze', 0.5], [46.3, 'heart', 0.4], [47.6, 'heart', 0.4], [48.9, 'heart', 0.42], [53.6, 'shimmer', 2.4, 0.24, 1200, 40], [53.6, 'bell', 523, 0.2, 3], [55.8, 'riser', 2.6, 0.3],
    [HIT_T, 'boom', 1, 34, 3.6], [HIT_T, 'shatter', 1.4, 0.35, 40], [HIT_T + 0.05, 'whoosh', 2, 0.5, 4000, 200, 0], [59, 'bed', 4, 0.06, 'bandpass', 900, 0.6, 3], [61, 'shimmer', 3, 0.2, 900, 30], [64.2, 'shimmer', 4, 0.26, 1400, 60], [64.3, 'bell', 392, 0.3, 4],
    [66, 'bed', 24, 0.12, 'highpass', 3200, 0.5, 0], [66, 'boom', 0.5, 60, 2], ...[74.6, 75.8, 77.1, 79.6, 81.9, 84.4, 86.8].map((t, i) => [t, 'chirp', 0.1, (i % 3 - 1) * 0.6]), [75, 'step', 0.12, 300], [75.6, 'step', 0.12, 300],
    [79, 'shimmer', 1.2, 0.18, 1700, 14], [83, 'riser', 2, 0.08], [87.6, 'bell', 523, 0.25, 3], [87.6, 'shimmer', 1.8, 0.18, 1500, 22],
  ],
};

export default {
  build(F) {
    const tl = newTimeline(), cam = F.cam;
    const ocean = new SkyOcean(); ocean.group.position.copy(IN); ocean.surface.visible = false; ocean.sea.group.visible = false; F.addSet(ocean.group); F.addSet(ocean.fish);
    const land = new DryLand(); F.addSet(land.group);
    const drop = new RainDrop(0.3); F.addSet(drop.group);
    const splash = new Splash(90); F.addSet(splash.mesh);
    const koi = new Koi(); F.addSet(koi.group);
    const rain = new Rain(2800, 13); F.addSet(rain.mesh);
    const mei = F.addActor(makeMei()), yui = F.addActor(makeYui());
    // sacada do palácio (cristal) com grade
    const bal = new THREE.Group(); bal.position.copy(BAL); F.addSet(bal);
    const cryst = new THREE.MeshStandardMaterial({ color: 0xbff4ff, emissive: 0x3ac0e0, emissiveIntensity: 0.5, roughness: 0.2, metalness: 0.3, flatShading: true });
    bal.add(new THREE.Mesh(new THREE.CylinderGeometry(4.2, 3.0, 0.6, 12), cryst)); bal.children[0].position.y = -0.3;
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; if (Math.abs(Math.sin(a)) > 0.9 && Math.cos(a) > 0) continue; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.0, 5), cryst); p.position.set(Math.cos(a) * 4.0, 0.5, Math.sin(a) * 4.0); bal.add(p); }
    const spire = new THREE.Mesh(new THREE.ConeGeometry(2.4, 26, 8), cryst); spire.position.set(-3, -14, -3); bal.add(spire);
    const cityLights = [ocean.crystalMat];
    let FB = 0; land.bl.forEach((b, i) => { if (b[2] + b[0] * 0.3 - b[1] * 0.25 > land.bl[FB][2] + land.bl[FB][0] * 0.3 - land.bl[FB][1] * 0.25) FB = i; });   // a flor mais à frente

    shot(tl, cam, 2.3, 5.4, { p: [130, 150, 5360], l: [0, 45, 5600], fov: 52 }, { p: [110, 130, 5390], l: [0, 40, 5600], fov: 50 }, 'sine.inOut');
    shot(tl, cam, 5.4, 10, { p: [22.2, 71.5, 5563.0], l: [20, 71.5, 5560], fov: 38 }, { p: [22.6, 70.6, 5563.6], l: [18, 82, 5555], fov: 46 }, 'sine.inOut');
    shot(tl, cam, 10, 15.5, { p: [-90, 95, 5440], l: [0, 55, 5600], fov: 50 }, { p: [-70, 78, 5470], l: [0, 50, 5600], fov: 50 }, 'sine.inOut');
    shot(tl, cam, 15.5, 20, { p: [21.5, 71.35, 5561.8], l: [20, 71.35, 5560], fov: 34 }, { p: [21.35, 71.35, 5561.65], l: [20, 71.35, 5560], fov: 31 }, 'none');
    shot(tl, cam, 20, 24, { p: [26, 44, 48], l: [0.7, 30, 1.1], fov: 46 }, { p: [22, 38, 42], l: [0.7, 22, 1.1], fov: 50 }, 'sine.inOut');
    shot(tl, cam, 31, 35, { p: [-34, 30, 5570], l: [10, 90, 5610], fov: 58 }, { p: [-28, 34, 5576], l: [10, 100, 5610], fov: 58 }, 'sine.inOut');
    shot(tl, cam, 35, 40, { p: [4.5, 0.9, 6.5], l: [0.7, 20, 1.1], fov: 56 }, { p: [4.0, 1.0, 6.0], l: [0.7, 16, 1.1], fov: 56 }, 'sine.inOut');
    shot(tl, cam, 40, 46, { p: [256, 65.5, 5525], l: [272, 64.5, 5521], fov: 50 }, { p: [258.5, 65.3, 5523.5], l: [272, 64.5, 5521], fov: 46 }, 'sine.inOut');
    shot(tl, cam, 51, 53.3, { p: [263.0, 65.15, 5522.4], l: [266.6, 65.0, 5521.6], fov: 34 }, { p: [263.4, 65.15, 5522.3], l: [266.6, 65.05, 5521.6], fov: 32 }, 'none');
    shot(tl, cam, 53.3, 56, { p: [270.2, 65.3, 5521.0], l: [230, 62, 5540], fov: 54 }, { p: [271.5, 66.0, 5520.6], l: [200, 58, 5560], fov: 60 }, 'sine.inOut');
    shot(tl, cam, 56, HIT_T, { p: [3.0, 0.5, 0.5], l: [1.1, 1.4, 1.6], fov: 46 }, { p: [2.8, 0.45, 0.6], l: [1.0, 0.8, 1.4], fov: 44 }, 'none');
    shot(tl, cam, HIT_T, 61, { p: [-0.6, 0.45, 2.5], l: [0.7, 0.2, 1.1], fov: 42 }, { p: [-1.2, 0.8, 3.2], l: [0.6, 0.6, 1.0], fov: 46 }, 'sine.out');
    shot(tl, cam, 61, 65, { p: [9, 1.6, 9], l: [0, 2.6, 0], fov: 48 }, { p: [7.5, 2.2, 7.5], l: [0, 3.6, 0], fov: 48 }, 'sine.inOut');
    shot(tl, cam, 65, 69, { p: [9.5, 4.5, 4], l: [0, 4.6, 0], fov: 50 }, { p: [4, 5.5, -9], l: [0, 4.8, 0], fov: 50 }, 'sine.inOut');
    shot(tl, cam, 69, 74, { p: [24, 12, 34], l: [0, 2, 0], fov: 50 }, { p: [40, 22, 56], l: [0, 2, -10], fov: 52 }, 'sine.inOut');
    shot(tl, cam, 74, 79, { p: [3.6, 1.15, 5.0], l: [1.8, 0.9, 2.3], fov: 42 }, { p: [3.2, 1.1, 4.6], l: [1.8, 0.9, 2.3], fov: 40 }, 'sine.inOut');
    shot(tl, cam, 83, 90, { p: [10, 3, 14], l: [0, 5.5, 0], fov: 50 }, { p: [18, 6.5, 26], l: [0, 8, -10], fov: 54 }, 'sine.inOut');

    return {
      update(T) {
        const t = T; F.begin(T); seek(tl, t);
        // ---------------- câmeras dinâmicas
        if (t < 2.3) { const k = seg(t, 0, 2.3), push = sseg(t, 1.6, 2.3); A.set(0.7, dropY(t), 1.1); const a = 0.6 + k * 0.6; cam.p.set(A.x + Math.sin(a) * lerp(1.1, 0.05, push), A.y + 0.12 + lerp(0, 0, push), A.z + Math.cos(a) * lerp(1.1, 0.05, push)); cam.l.copy(A); cam.fov = lerp(40, 70, push); cam.shake = 0.25; }
        else if (t >= 24 && t < 31) { koiRide(t, A); koiRide(t + 0.3, V); V2.subVectors(V, A).normalize(); const sd = A.clone().cross(UP).set(V2.z, 0, -V2.x).normalize(); cam.p.copy(A).addScaledVector(V2, -3.2).addScaledVector(sd, 1.6).addScaledVector(UP, 2.0); cam.l.copy(A).addScaledVector(V2, 6).addScaledVector(UP, 0.6); cam.fov = 56; cam.shake = 0.3; }
        else if (t >= 46 && t < 51) { cam.p.set(0.7, dropY(t) - 0.4, 1.1); cam.l.set(YUI.x, 0.7, YUI.z); cam.fov = 40; F.stage.fx.uWarp.value = 0.7; F.stage.fx.uFreeze.value = 0.45; F.stage.fx.uVignette.value = 1.4; }
        else if (t >= 79 && t < 83) { const b = land.bl[FB]; A.set(b[0], b[1] + b[3] * 0.735, b[2]); V2.set(A.x, 0, A.z).normalize(); cam.p.copy(A).addScaledVector(V2, -1.1).addScaledVector(UP, 0.22); cam.l.copy(A).add(V.set(0, 0.07, 0)); cam.fov = 20; }
        const inside = (t >= 2.3 && t < 20) || (t >= 24 && t < 35) || (t >= 40 && t < 46) || (t >= 51 && t < 56);
        const hit = t - HIT_T, life = sseg(t, 61.5, 80), bloom = sseg(t, 63.8, 68.5), rainK = sseg(t, 65.5, 67.5);
        // ---------------- atmosfera
        if (t < 2.3) F.atmo.apply('storm', 'grey', 0.4, T, V.set(0.7, dropY(t), 1.1));
        else if (inside) F.atmo.apply('water', null, 0, T, BAL);
        else if (t < HIT_T) F.atmo.apply('drought', null, 0, T, V.set(0, 0, 0));
        else if (t < 66) F.atmo.apply('drought', 'grey', sseg(t, HIT_T, 65), T, V.set(0, 0, 0));
        else F.atmo.apply('grey', 'spring', sseg(t, 72, 86), T, V.set(0, 0, 0));
        // ---------------- reino (dentro)
        if (inside) {
          ocean.group.visible = ocean.fish.visible = bal.visible = true; ocean.update(T, F.atmo, V.set(0, 50, 600), 0, cam.p.clone().sub(IN));
          ocean.updateFish(T, V.copy(CC).add(V2.set(0, 20, -20)), 1);
          const flick = (t >= 10 && t < 20) ? 0.5 + 0.5 * Math.abs(Math.sin(T * 9) * Math.sin(T * 5.3)) : 1, bright = t >= 53.6 ? 1 + sseg(t, 53.6, 55) * 2.5 : 1;
          for (const m of cityLights) m.emissiveIntensity = (0.8 + 0.3 * Math.sin(T * 1.7)) * flick * bright; cryst.emissiveIntensity = 0.5 * flick * bright;
          if (t < 6) { cam.roll = pulse(t, 3.2, 5.2, 0.4) * 0.18; cam.shake = pulse(t, 3.2, 5.0, 0.3) * 1.6; }
          if (t >= 10 && t < 20) cam.shake = 0.5 + pulse(t, 11.6, 13.4, 0.3);
          if (t >= 31 && t < 35) cam.shake = 1.2;
          F.motes.u.uBox.value.set(40, 30, 40); F.motes.u.uSize.value = 0.06; F.motes.update(T, F.ahead(14), 1);
          F.rays(0.25, V.copy(SC).add(V2.set(0, 300, 0)), [0.5, 0.95, 1]);
        }
        // ---------------- terra seca (fora)
        if (!inside) {
          land.group.visible = true; land.update(T, F.atmo, { life, bloom, roots: seg(t, HIT_T + 0.1, 63.2), trunkGlow: pulse(t, 60.5, 66, 1), wet: rainK, clear: (t >= 79 && t < 83) ? { keep: FB, p: cam.p, r: 1.6 } : null });
          if (t < HIT_T + 0.05) { drop.group.position.set(0.7, dropY(t), 1.1); drop.update(T, 1, t > HIT_T - 0.12 ? seg(t, HIT_T - 0.12, HIT_T) : 0, (t >= 20 && t < 24) ? 4.5 : (t >= 35 && t < 40) ? 3 : (t >= 56 && t < HIT_T) ? 1.4 : 0); }
          splash.update(hit * 0.35, DROP_HIT);
          if (hit > 0 && hit < 2.5) { F.rings[1].position.copy(DROP_HIT); F.rings[1].rotation.set(-Math.PI / 2, 0, 0); F.rings[1].scale.setScalar(3 + hit * 6); F.rings[1].userData.set(clamp(hit / 2.5), T); F.wave(1, DROP_HIT, hit * 0.6, 0.05 * Math.max(0, 1 - hit / 1.8)); }
          rain.u.uBox.value.set(26, 18, 26); rain.u.uVel.value.set(0.6, -14, 0.3); rain.update(T, T, F.ahead(8), rainK * 0.85, 0);
          if (t >= 63.6 && t < 74) { F.gold[0].u.uStagger.value = 2.5; F.gold[0].u.uSpeed.value = 3; F.gold[0].set(V.set(0, 5.5, 0), t - 63.8, [3, 1.5, 3]); }
          F.rays(t < HIT_T ? 0.35 : 0.2 + sseg(t, 80, 86) * 0.5);
        }
        // ---------------- personagens
        F.show(mei); mei.idle(T); mei.glow.intensity = 0.12;
        if (t < 2.3 || (t >= 20 && t < 24) || (t >= 35 && t < 40) || (t >= 46 && t < 51) || (t >= 56 && t < 79) || t >= 83) mei.root.visible = false;
        else if (t < 24) {                                                               // sacada
          mei.place(BAL.x, BAL.y, BAL.z, 0.75); mei.look(0, t < 10 ? -0.55 * sseg(t, 6.5, 8.5) : -0.2, 1);
          const scare = sseg(t, 15.4, 16); mei.set('armL', -1.2, 0, -0.3, scare); mei.set('armR', -1.2, 0, 0.3, scare); mei.set('foreL', -1.6, 0, -0.6, scare); mei.set('foreR', -1.6, 0, 0.6, scare);
          mei.face({ brow: t < 10 ? -0.3 : 0.9, mouth: t >= 15.8 ? 0.6 : 0.05, smile: t < 10 ? 0.4 : 0 }); if (T >= 15.8 && T <= 17.0) mei.talk(T, 1);
        } else if (t < 35 || (t >= 40 && t < 46)) {                                     // montada na carpa
          koiRide(t, A); mei.root.position.copy(A).addScaledVector(UP, 0.55); koiRide(t + 0.1, V); M4.lookAt(V, A, UP); mei.root.quaternion.setFromRotationMatrix(M4);
          seiza(mei, 1); mei.set('armL', -0.6, 0, 0.4, 1); mei.set('armR', -0.6, 0, -0.4, 1); mei.capeWind = 1; mei.face({ brow: 0.8, mouth: 0.35 }); mei.look(0, 0.1, 1);
          if (T >= 25.8 && T <= 28.1) mei.talk(T, 0.9);
          if (t >= 40) { mei.root.rotation.set(0, Math.PI / 2, 0); mei.root.position.set(266.6, 64, 5521.6); seiza(mei, 0); mei.reach(sseg(t, 41.5, 42.6), 'L'); mei.reach(sseg(t, 42, 43), 'R'); mei.face({ brow: -0.4, mouth: 0.2 }); }
        } else if (t >= 51 && t < 56) {                                                  // vira-se para o reino
          const turn = sseg(t, 51.2, 52.4), raise = sseg(t, 53.3, 54.2); mei.place(266.6, 64, 5521.6, lerp(Math.PI / 2, -Math.PI / 2, turn));
          mei.set('armL', -0.2, 0, 2.3, raise); mei.set('armR', -0.2, 0, -2.3, raise); mei.face({ brow: 0.5, mouth: t >= 53.6 ? 0.7 : 0.1, smile: 0.4 }); if (T >= 53.6 && T <= 54.7) mei.talk(T, 1);
          if (T >= 47.4 && T <= 49.8) mei.talk(T, 0.7);
        }
        if (t >= 79 && t < 83) {                                                        // minúscula, numa flor da árvore
          const b = land.bl[FB]; mei.root.visible = true; mei.place(b[0], b[1] + b[3] * 0.735, b[2], Math.atan2(-b[0], -b[2])); mei.root.scale.setScalar(0.07); mei.glow.intensity = 0.02;
          mei.set('armR', -0.2, 0, -2.4, 0.5 + 0.5 * Math.sin(T * 6)); mei.face({ smile: 1, mouth: 0.3 }); if (T >= 78.8 && T <= 80.2) mei.talk(T, 0.8);
        }
        // carpa
        if (t >= 2.3 && t < 24 && inside) koi.update(T, koiFree, 2.2);
        else if ((t >= 24 && t < 35) || (t >= 40 && t < 56)) koi.update(T, (tt, o) => t >= 40 ? o.set(265.2 + Math.sin(tt * 0.9) * 0.3, 62.6, 5520.2 + Math.cos(tt * 0.9) * 0.3) : koiRide(tt, o), 3, t >= 40 ? 0.4 : 1);
        else if (t >= 79 && t < 83) { const b = land.bl[FB]; koi.update(T, (tt, o) => o.set(b[0] + Math.cos(tt * 2) * 0.2, b[1] + b[3] * 0.735 + 0.14 + Math.sin(tt * 3) * 0.02, b[2] + Math.sin(tt * 2) * 0.2), 0.06); }
        else koi.group.visible = false;
        // Yui
        F.show(yui); yui.idle(T);
        if (inside || t < 20) yui.root.visible = false;
        else if (t < 74) { yui.place(YUI.x, 0, YUI.z, -2.46); seiza(yui, 1); const pray = 1 - sseg(t, 61, 62.5); yui.set('armL', -1.5, 0, -0.35, pray); yui.set('armR', -1.5, 0, 0.35, pray); yui.set('foreL', -1.3, 0, -0.7, pray); yui.set('foreR', -1.3, 0, 0.7, pray);
          yui.look(0, 0.35 * pray - 0.5 * sseg(t, 63, 65), 1); yui.face({ blink: pray > 0.5 && t < HIT_T ? 1 : 0, brow: -0.5, mouth: t > 61 ? 0.6 : 0.05, smile: sseg(t, 64, 66) }); }
        else { const spin = (t - 74) * 2.2; yui.place(YUI.x, 0, YUI.z, 0.59 + Math.sin(spin) * 0.7); yui.walk(t * 1.2, 0.35); yui.set('armL', -0.2, 0, 2.4, 1); yui.set('armR', -0.2, 0, -2.4, 1); yui.look(0, -0.5, 1); yui.face({ smile: 1, mouth: 0.5 + 0.3 * Math.sin(T * 8), blink: 0.6 }); }
        // ---------------- tela
        F.stage.flash(1, 1, 1, pulse(t, 2.1, 2.45, 0.08) * 0.8 + pulse(t, HIT_T - 0.02, HIT_T + 0.35, 0.05) * 0.28 + pulse(t, 0, 0.12, 0.02) * 0.4);
        if (t < 2.3) F.stage.fx.uWarp.value = sseg(t, 1.6, 2.3) * 0.9;
        F.stage.fx.uSat.value = t > 66 ? 1.15 : 1.05;
        F.end(T);
      },
    };
  },
};
const M4 = new THREE.Matrix4();
