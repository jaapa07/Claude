import * as THREE from 'three';
import { shot, newTimeline, seek, pathFn } from '../camera/director.js';
import { seg, sseg, lerp, pulse, clamp, TAU, easeOut, easeInOut } from '../timeline/util.js';
import { Lighthouse, Storm, LightShip, toyBoat, handLantern, GALLERY } from '../environments/farol_sets.js';
import { Astra } from '../creatures/astra.js';
import { Rain } from '../particles/particles.js';
import { makeTakeshi, makeRen } from '../characters/people.js';
import { makePortal } from '../shaders/energy.js';
import { composeFrom } from '../audio/score.js';

// O FAROL NO FIM DO MUNDO — 90 s, parte única.
// 0–5.3 gancho (olhos gigantes se abrem na tempestade) · 5.3–18 o entardecer e a lâmpada · 18–36 a tempestade e o monstro
// 36–50 o lampião contra a tempestade · 50–64 a tempestade se abre e desce o navio de luz · 64–78 Ren e a revelação · 78–90 a partida.
const V = new THREE.Vector3(), V2 = new THREE.Vector3(), A = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
const G = GALLERY, PORTAL = new THREE.Vector3(0, 165, -140);
const lightning = (t) => Math.max(pulse(t, 0.0, 0.22, 0.03), pulse(t, 1.35, 1.55, 0.03), pulse(t, 3.05, 3.3, 0.03), pulse(t, 19.6, 19.85, 0.03), pulse(t, 23.4, 23.6, 0.03), pulse(t, 26.8, 27.05, 0.03), pulse(t, 31.15, 31.6, 0.04), pulse(t, 35.2, 35.45, 0.03), pulse(t, 38.5, 38.7, 0.03), pulse(t, 42.2, 42.5, 0.03), pulse(t, 45.6, 45.85, 0.03));
// o monstro: no gancho espreita atrás do farol; depois circula; na investida para a 10 m de Takeshi
function whale(t, pos, look) {
  if (t < 5.4) { pos.set(-10, 44, -205); look.set(0, 40, 200); return; }
  if (t < 44) { const a = (t - 18) * 0.16 + 1.2, r = 210; pos.set(Math.sin(a) * r, 52 + Math.sin(t * 0.4) * 6, Math.cos(a) * r); look.set(Math.sin(a + 0.5) * r, 50, Math.cos(a + 0.5) * r); return; }
  const k = easeOut(seg(t, 44, 48.2)); pos.set(lerp(30, 4, k), lerp(70, G + 14, k), lerp(330, 144, k)); look.set(0, G - 2, 0);
  if (t > 50) { const u = sseg(t, 56, 62); pos.lerp(V2.set(-40, 70, -40), u); look.lerp(V2.set(-60, 140, -200), u); }
  if (t > 78) { const u = sseg(t, 78, 90); pos.lerp(V2.set(-30, 160, -160), u); look.set(-20, 300, -400); }
}
const shipPath = pathFn([[52, 0, 175, -150], [54, 0, 160, -130], [57.5, 10, 70, -50], [60.5, 7.5, G, 2.2], [79, 7.5, G, 2.2], [82, 6, 40, -40], [86, -10, 120, -140], [90, -20, 200, -240], [91, -22, 215, -255]]);

export const score = {
  compose(S) {
    composeFrom(S, { root: 98, bpm: 66, theme: [[0, 7, 1.5], [1.5, 5, 0.5], [2, 3, 1], [3, 2, 1.5], [4.5, 0, 0.5], [5, 2, 3]], themes: [[6.0, 0.14], [14.0, 0.12], [64.2, 0.18], [81.0, 0.2, 0]],
      sections: [
        { t0: 0, t1: 5.3, chord: [0, 3, 7, 10], strings: 1.5, choir: 1.3, taiko: 'X..X..X.', e: 1.15 },
        { t0: 5.3, t1: 18, chord: [3, 7, 10, 14], harp: true, pattern: [0, 1, 2, 3, 2, 1], strings: 0.7, e: 0.55 },
        { t0: 18, t1: 31, chord: [0, 3, 7, 8], strings: 1.2, choir: 0.8, taiko: 'X...X.x.', e: 0.9 },
        { t0: 31, t1: 36, chord: [1, 4, 8, 13], strings: 1.4, e: 0.9 },
        { t0: 36, t1: 50, chord: [0, 3, 7, 12], strings: 1.5, choir: 1.2, taiko: 'X.xxX.x.', e: 1.05 },
        { t0: 50, t1: 64, chord: [5, 9, 12, 17], harp: true, strings: 1.2, choir: 1.4, e: 0.85 },
        { t0: 64, t1: 78, chord: [3, 7, 10, 15], harp: true, pattern: [0, 2, 1, 3], strings: 1, choir: 0.8, e: 0.7 },
        { t0: 78, t1: 90, chord: [8, 12, 15, 20], harp: true, strings: 1.3, choir: 1.3, e: 0.85 },
      ] });
  },
  cues: [
    [0, 'boom', 1, 32, 3.4], [0, 'shatter', 0.5, 0.25, 12], [0.05, 'bed', 5.2, 0.16, 'highpass', 3000, 0.5, 0], [0.1, 'whoosh', 1.4, 0.4, 200, 1800, 0.7], [1.35, 'boom', 0.7, 40, 2], [2.7, 'riser', 0.6, 0.22],
    [3.05, 'boom', 1, 30, 3.2], [3.1, 'whale', 55, 2.6, 0.5], [3.15, 'rumble', 2, 0.5], [5.2, 'whoosh', 0.35, 0.35, 5000, 400, 0],
    [5.4, 'bed', 12.6, 0.05, 'bandpass', 500, 0.6, 0.15], ...[6.0, 6.6, 7.2, 7.8, 8.4, 9.0].map((t) => [t, 'step', 0.12, 220]), [11.3, 'boom', 0.4, 70, 0.8], [11.35, 'shimmer', 1, 0.16, 1300, 16], [11.4, 'bell', 392, 0.14, 2.5],
    [18, 'riser', 3, 0.1], [18.5, 'bed', 17.5, 0.12, 'highpass', 3200, 0.5, 0], [18.5, 'bed', 32, 0.1, 'lowpass', 220, 0.8, 0.3], [19.6, 'boom', 0.8, 38, 2.4], [22, 'whale', 62, 3.4, 0.4], [23.4, 'boom', 0.7, 42, 2], [26.8, 'boom', 0.8, 36, 2.4],
    [27.2, 'whoosh', 1.5, 0.45, 300, 1200, -0.5], [29.0, 'whoosh', 1.5, 0.45, 300, 1200, 0.5], [31.15, 'boom', 1, 30, 3], [31.2, 'shatter', 1.2, 0.45, 30], [32.5, 'tick', 0.12, 3000], [33.3, 'tick', 0.12, 2800], [34.3, 'thaw', 0.5], [35.2, 'boom', 0.6, 44, 2],
    [36.5, 'bed', 13.5, 0.12, 'highpass', 3200, 0.5, 0], [37.1, 'shimmer', 0.6, 0.12, 900, 6], [37.2, 'bell', 523, 0.08, 1.2], [38.5, 'boom', 0.6, 40, 2], [42.2, 'boom', 0.8, 34, 2.4],
    [44, 'whale', 48, 4, 0.55], [44.2, 'riser', 3.6, 0.3], [45.6, 'boom', 0.7, 36, 2], [47.9, 'boom', 1, 30, 3], [48.0, 'whoosh', 1.0, 0.5, 2000, 200, 0], [48.6, 'heart', 0.4], [49.5, 'heart', 0.4],
    [50.5, 'shimmer', 3, 0.16, 900, 30], [51, 'whoosh', 3, 0.3, 200, 1500, 0.6], [52, 'bell', 147, 0.35, 5], [54.6, 'shimmer', 4, 0.18, 1300, 40], [56.5, 'whale', 110, 3.2, 0.3], [60.5, 'boom', 0.5, 60, 1.6], [60.6, 'bell', 294, 0.2, 3],
    [64.2, 'step', 0.15, 260], [64.6, 'step', 0.15, 260], [67.2, 'shimmer', 2.4, 0.14, 1600, 22], [73.2, 'shimmer', 3, 0.16, 1100, 28], [78.4, 'whoosh', 2.4, 0.3, 300, 2000, 0.5],
    [81.3, 'bell', 196, 0.35, 4.5], [81.35, 'shimmer', 2, 0.16, 1200, 20], [86, 'whale', 98, 3, 0.25], [86.4, 'riser', 1.4, 0.12], [88.2, 'bell', 392, 0.25, 3], [88.2, 'shimmer', 1.6, 0.18, 1500, 22],
  ],
};

export default {
  build(F) {
    const tl = newTimeline(), cam = F.cam;
    const lh = new Lighthouse(); F.addSet(lh.group);
    const storm = new Storm(); F.addSet(storm.group);
    const levi = new Astra(); F.addSet(levi.group); F.addSet(levi.wake.points); for (const e of levi.eyes) e.scale.setScalar(2.6);
    const ship = new LightShip(); F.addSet(ship.group); F.addSet(ship.wake.points);
    const rain = new Rain(2600, 11); F.addSet(rain.mesh);
    const portal = makePortal(1); portal.material.uniforms.uColA.value.setHex(0x8a5a10); portal.material.uniforms.uColB.value.setHex(0xffe0a0); F.addSet(portal);
    const takeshi = F.addActor(makeTakeshi()), ren = F.addActor(makeRen());
    const boat = toyBoat(); takeshi.j.handR.add(boat); boat.position.set(0, -0.08, 0.06);
    const lantern = handLantern(); takeshi.j.handR.add(lantern); lantern.position.set(0, -0.2, 0);
    const lantern2 = handLantern(); ren.j.handL.add(lantern2); lantern2.position.set(0, -0.2, 0);
    for (const m of Object.values(takeshi.mats)) { m.transparent = true; }                       // o fantasma do faroleiro
    const ghost = (k) => { for (const [n, m] of Object.entries(takeshi.mats)) { if (n === 'hl') continue; m.opacity = 1 - 0.45 * k; m.emissive.setHex(0xffc870); m.emissiveIntensity = k * 0.55; } };

    shot(tl, cam, 5.3, 9.6, { p: [34, 12, 46], l: [-2, 8, 0], fov: 44 }, { p: [26, 9, 34], l: [-2, 7, 0], fov: 42 }, 'sine.inOut');
    shot(tl, cam, 9.6, 13.6, { p: [3.3, G + 1.55, 3.3], l: [0.5, G + 1.35, 1.2], fov: 40 }, { p: [2.9, G + 1.5, 3.0], l: [0.5, G + 1.4, 1.2], fov: 36 }, 'sine.inOut');
    shot(tl, cam, 13.6, 18, { p: [0.5, G + 1.45, 5.0], l: [0.15, G + 1.35, 2.0], fov: 34 }, { p: [0.45, G + 1.45, 4.5], l: [0.15, G + 1.38, 2.0], fov: 31 }, 'none');
    shot(tl, cam, 18, 21, { p: [70, 26, 110], l: [0, 22, -30], fov: 46 }, { p: [62, 22, 96], l: [0, 24, -30], fov: 46 }, 'none');
        shot(tl, cam, 27, 31, { p: [2.9, G + 1.2, 4.2], l: [0.4, G + 1.2, 1.7], fov: 40 }, { p: [3.2, G + 1.3, 3.6], l: [0.4, G + 1.25, 1.7], fov: 38 }, 'sine.inOut');
    shot(tl, cam, 31, 36, { p: [9, G + 4, 15], l: [0, G + 1.5, 0], fov: 44 }, { p: [7, G + 3, 12], l: [0, G + 1.2, 0], fov: 42 }, 'sine.out');
    shot(tl, cam, 36, 39, { p: [0.8, G + 1.5, 3.9], l: [0.22, G + 1.45, 2.0], fov: 38 }, { p: [0.75, G + 1.5, 3.6], l: [0.22, G + 1.47, 2.0], fov: 35 }, 'none');
    shot(tl, cam, 39, 44, { p: [1.0, G + 0.55, 0.62], l: [0.25, G + 2.5, 3.6], fov: 68 }, { p: [1.05, G + 0.5, 0.66], l: [0.25, G + 2.7, 3.6], fov: 68 }, 'none');
        shot(tl, cam, 50, 54, { p: [14, G + 2, 30], l: [0, 70, -80], fov: 56 }, { p: [10, G + 1, 24], l: [0, 120, -120], fov: 56 }, 'sine.inOut');
    shot(tl, cam, 60.4, 64, { p: [3.2, G + 1.3, 7.4], l: [7.5, G + 0.9, 5.4], fov: 42 }, { p: [3.4, G + 1.3, 7.0], l: [7.5, G + 1.0, 5.6], fov: 38 }, 'sine.inOut');
    shot(tl, cam, 64, 67, { p: [0.6, G + 1.6, 3.2], l: [2.6, G + 1.65, 1.6], fov: 32 }, { p: [0.65, G + 1.6, 3.0], l: [2.6, G + 1.65, 1.6], fov: 30 }, 'none');
    shot(tl, cam, 67, 70, { p: [0.55, G + 1.55, 3.8], l: [0.25, G + 1.4, 2.0], fov: 40 }, { p: [0.5, G + 1.6, 3.6], l: [0.22, G + 1.55, 2.0], fov: 36 }, 'sine.inOut');
    shot(tl, cam, 70, 73, { p: [0.6, G + 1.6, 3.2], l: [2.3, G + 1.65, 1.7], fov: 32 }, { p: [0.65, G + 1.6, 3.0], l: [2.3, G + 1.65, 1.7], fov: 30 }, 'none');
    shot(tl, cam, 73, 78, { p: [4.2, G + 2.0, 5.2], l: [1.2, G + 1.3, 1.7], fov: 42 }, { p: [3.6, G + 1.8, 4.6], l: [1.2, G + 1.35, 1.7], fov: 40 }, 'sine.inOut');
    shot(tl, cam, 81, 86, { p: [46, 30, 70], l: [0, 14, 0], fov: 46 }, { p: [38, 24, 58], l: [0, 16, 0], fov: 46 }, 'sine.inOut');
    shot(tl, cam, 86, 90, { p: [30, 22, 60], l: [-6, 60, -60], fov: 54 }, { p: [26, 20, 54], l: [-12, 110, -160], fov: 56 }, 'sine.inOut');

    return {
      update(T) {
        const t = T; F.begin(T); seek(tl, t);
        // ---------------- clima
        const st = t < 5.4 ? 1 : t < 18 ? 0 : t < 50 ? sseg(t, 18, 21.5) : t < 64 ? 1 - sseg(t, 50, 56) : 0, fl = t < 64 ? lightning(t) : 0, part = sseg(t, 50, 55.5);
        if (t < 5.4) F.atmo.apply('storm', null, 0, T, V.set(0, 10, 0));
        else if (t < 18) F.atmo.apply('sunset', null, 0, T, V.set(0, 10, 0));
        else if (t < 50) F.atmo.apply('sunset', 'storm', sseg(t, 18, 21.5), T, V.set(0, 10, 0));
        else if (t < 81) F.atmo.apply('storm', 'starry', sseg(t, 50, 56), T, V.set(0, 10, 0));
        else F.atmo.apply('starry', 'vdawn', sseg(t, 81, 87), T, V.set(0, 10, 0));
        lh.group.visible = storm.group.visible = true; storm.update(T, F.atmo, st, fl, part);
        F.atmo.hemi.intensity += fl * 0.6;
        // ---------------- farol
        const lampOn = t < 5.4 ? 1 : t < 11.3 ? 0 : t < 34.3 ? sseg(t, 11.3, 12.0) : t < 81.2 ? 0 : sseg(t, 81.2, 82.2);
        const flick = t >= 31.2 && t < 34.3 ? 0.4 + 0.6 * pulse(t, 32, 34.3, 0.5) : (t >= 27 && t < 31 ? 0.15 : 0);
        lh.update(T, lampOn, (t < 5.4 ? -0.35 + t * 1.0 : T * 0.9), sseg(t, 31.2, 31.8) * (t < 81 ? 1 : 0), flick);
        // ---------------- chuva
        rain.u.uBox.value.set(22, 18, 22); rain.u.uVel.value.set(6, -22, 3); rain.update(T, T, F.ahead(6), st * 0.95, 0);
        // ---------------- o monstro
        whale(t, A, V);
        levi.group.position.copy(A); levi.group.lookAt(V); levi.group.rotateZ(Math.sin(T * 0.5) * 0.06);
        const reveal = sseg(t, 50, 56), dark = 1 - reveal, eyeOpen = t < 5.4 ? sseg(t, 2.85, 3.6) : 1;
        levi.update(T, { glow: lerp(0.2, 1.8, reveal), dark, fins: lerp(0.5, 1.6, reveal), fog: F.scene.fog, fogK: t < 21 ? 0.35 : 0.2, speed: 0.7, alpha: t < 5.4 ? 0.95 : 1 });
        levi.eyeMat.color.setRGB(lerp(0.05, lerp(2.4, 2.6, reveal), eyeOpen), lerp(0.05, lerp(2.6, 2.0, reveal), eyeOpen), lerp(0.05, lerp(3.0, 1.1, reveal), eyeOpen));
        for (const e of levi.eyes) { const sc = t < 5.4 ? 7 : 2.6; e.scale.set(sc, sc * lerp(0.08, 1, eyeOpen), sc); }
        levi.group.visible = t < 5.4 || (t >= 18.6 && t < 90);
        // ---------------- navio de luz e portal
        portal.position.copy(PORTAL); portal.scale.setScalar(130); portal.lookAt(V.set(0, G, 30)); portal.userData.set(sseg(t, 51, 54) * (1 - sseg(t, 62, 66)), T);
        if (t >= 52) { shipPath(t, V); ship.group.position.copy(V); shipPath(t + 0.25, V2); if (V2.distanceToSquared(V) > 1e-6) ship.group.lookAt(V2); else ship.group.rotation.set(0, Math.PI, 0);
          if (t >= 60.5 && t < 79) ship.group.rotation.set(0, Math.PI, 0); ship.update(T, shipPath, sseg(t, 52, 53.5)); } else ship.update(T, shipPath, 0);
        // ---------------- Takeshi
        F.show(takeshi); takeshi.idle(T); ghost(sseg(t, 67.3, 69.5)); takeshi.hat.rotation.x = -0.15;
        for (const m of Object.values(ren.mats)) if (m.emissive) { m.emissive.setHex(0xffd890); m.emissiveIntensity = 0.12; }
        lantern.userData.set(t >= 37.1 && t < 78 ? sseg(t, 37.1, 37.6) : 0); lantern.visible = t >= 36 && t < 78; boat.visible = t >= 13.6 && t < 18;
        if (t < 5.4) takeshi.root.visible = false;
        else if (t < 9.6) { const k = seg(t, 5.3, 9.4); takeshi.place(lerp(-5.6, -0.2, k), 0, lerp(4.2, 2.6, k), lerp(1.4, 0.4, k)); takeshi.walk(t * 1.4, 1 - sseg(k, 0.92, 1)); takeshi.look(0.2, -0.2, 1); }
        else if (t < 21) {
          const atRail = t >= 13.6; takeshi.place(atRail ? 0.15 : 0.9, G, atRail ? 2.0 : 1.55, atRail ? 0 : -0.7);
          if (!atRail) { const reach = sseg(t, 10.4, 11.2) * (1 - sseg(t, 12.2, 12.8)); takeshi.reach(reach, 'R'); takeshi.look(0, -0.2, 1); takeshi.face({ brow: -0.4, mouth: 0.1 }); }
          else { const hold = sseg(t, 13.8, 14.4); takeshi.set('armR', -1.1, 0, 0.2, hold); takeshi.set('foreR', -1.2, 0, 0.3, hold); takeshi.set('armL', -0.2, 0, 0.3, 1); takeshi.look(0, -0.25 + 0.3 * sseg(t, 15.8, 16.8), 1); takeshi.face({ brow: -0.85, mouth: 0.1, blink: pulse(t, 16.2, 16.6, 0.1) }); if (T >= 14.6 && T <= 16.1) takeshi.talk(T, 0.6); }
        } else if (t < 36) {
          takeshi.place(0.2, G, 2.05, 0); takeshi.set('armL', -1.1, 0, -0.1, 1); takeshi.set('armR', -1.1, 0, 0.1, 1); takeshi.set('foreL', -0.4, 0, 0, 1); takeshi.set('foreR', -0.4, 0, 0, 1);
          takeshi.set('spine', 0.18, 0, 0, 1); takeshi.look(Math.sin(T * 0.6) * 0.5, -0.2 - 0.25 * sseg(t, 21, 23) * (1 - sseg(t, 27, 28)), 1); takeshi.face({ brow: 0.6 + 0.3 * pulse(t, 31.2, 34.4, 0.3), mouth: 0.25 + 0.4 * pulse(t, 31.2, 32.6, 0.2) });
          takeshi.hat.rotation.x = -0.15 + Math.sin(T * 7) * 0.05;
        } else if (t < 50) {
          takeshi.place(0.25, G, 2.0, 0); const lit = sseg(t, 36.6, 37.3), raise = sseg(t, 39.2, 40.2);
          takeshi.set('armR', -1.3, 0, 0.3, lit * (1 - raise)); takeshi.set('foreR', -1.0, 0, 0.4, lit * (1 - raise)); takeshi.set('armL', -1.1, 0, -0.3, lit * (1 - raise)); takeshi.set('foreL', -1.2, 0, -0.5, lit * (1 - raise));
          takeshi.set('armR', -2.95, 0, -0.1, raise); takeshi.set('foreR', -0.2, 0, 0, raise); takeshi.set('spine', -0.12, 0, 0, raise); takeshi.set('legL', -0.4, 0, 0.1, raise); takeshi.set('shinL', 0.4, 0, 0, raise);
          takeshi.look(0, raise > 0 ? -0.35 : 0.2, 1); takeshi.face({ brow: 0.9, mouth: 0.2 + 0.5 * pulse(t, 41.0, 43.6, 0.2) }); if (T >= 41.0 && T <= 43.5) takeshi.talk(T, 1);
        } else if (t < 78) {
          const turn = sseg(t, 61.5, 62.6), lower = sseg(t, 50.5, 52);
          takeshi.place(0.25, G, 2.0, lerp(0, 1.15, turn)); takeshi.set('armR', -2.95, 0, -0.1, 1 - lower); takeshi.set('armR', -0.9, 0, 0.2, lower); takeshi.set('foreR', -0.9, 0, 0.3, lower);
          takeshi.look(0, -0.5 * (1 - turn) * sseg(t, 51, 53), 1);
          const hands = pulse(t, 67.2, 69.8, 0.5); takeshi.set('armL', -1.2, 0, -0.3, hands); takeshi.set('foreL', -1.5, 0, -0.6, hands); takeshi.set('head', 0.5, 0, 0, hands * 0.8);
          const hug = sseg(t, 73.4, 74.4); takeshi.hug(hug);
          takeshi.face({ brow: t < 64 ? 0.3 : -0.7, mouth: t >= 64 && t < 67 ? 0.4 : 0.1, smile: sseg(t, 71.5, 73) * 0.8, blink: hug * 0.9 });
        } else takeshi.root.visible = false;
        // ---------------- Ren
        if (t >= 58 && t < 78) {
          F.show(ren); ren.idle(T); lantern2.userData.set(1);
          const step = sseg(t, 63.6, 65.0), toFather = sseg(t, 72.6, 73.6), hug = sseg(t, 73.4, 74.4);
          if (t < 63.6) { shipPath(t, V); ren.place(V.x, V.y + 0.1, V.z + 3.6, Math.PI); }
          else ren.place(lerp(7.5, lerp(2.4, 1.05, toFather), step), G, lerp(5.8, lerp(1.5, 1.95, toFather), step), lerp(Math.PI, -1.9, step));
          if (step > 0 && step < 1) ren.walk(t * 1.6, 1); if (toFather > 0 && toFather < 1) ren.walk(t * 1.6, 1);
          ren.set('armL', -0.9, 0, 0.2, 1 - hug); ren.set('foreL', -0.9, 0, 0, 1 - hug); ren.hug(hug);
          ren.face({ smile: 0.6, brow: -0.4, mouth: 0.1, blink: hug * 0.9 }); ren.look(0, -0.05, 1);
          if ((T >= 65 && T <= 67.1) || (T >= 70 && T <= 72.3)) ren.talk(T, 0.8);
        }
        // a bordo, subindo
        if (t >= 78 && t < 90) { shipPath(t, V); F.show(ren, takeshi); ren.place(V.x + 0.5, V.y + 0.1, V.z, -2.6); takeshi.place(V.x - 0.5, V.y + 0.1, V.z + 0.6, -2.6); takeshi.idle(T); ren.idle(T); ghost(1); takeshi.face({ smile: 1 }); ren.face({ smile: 0.8 }); lantern2.userData.set(1); }
        // ---------------- câmeras dinâmicas
        if (t < 2.6) { const k = easeOut(seg(t, 0, 2.6)); cam.p.set(lerp(14, 34, k), lerp(G + 4, 28, k), lerp(26, 100, k)); cam.l.set(0, lerp(G + 1, 24, k), lerp(0, -40, k)); cam.fov = lerp(46, 48, k); cam.shake = 0.6; }
        else if (t < 5.4) { const k = sseg(t, 2.6, 5.3); cam.p.set(lerp(34, 18, k), lerp(28, 30, k), lerp(100, 70, k)); cam.l.set(-4, lerp(24, 36, k), lerp(-40, -140, k)); cam.fov = lerp(48, 38, k); cam.shake = 0.4 + pulse(t, 3.05, 4.4, 0.3) * 1.2; }
        else if (t >= 44 && t < 48.2) { whale(t, A, V); const k = sseg(t, 44, 48.2); cam.p.set(lerp(70, 40, k), lerp(G + 16, G + 6, k), lerp(70, 40, k)); cam.l.copy(A).lerp(V2.set(0, G + 2, 0), 0.45); cam.fov = 50; }
        else if (t >= 48.2 && t < 50) { levi.group.updateMatrixWorld(); levi.eyes[0].getWorldPosition(cam.l); levi.group.localToWorld(cam.p.set(34 * 0.37 + 26, 2, 260 * 0.31 + 6)); cam.fov = 30; cam.shake = 0.2; }
        else if (t >= 21 && t < 27) { whale(t, A, V); const k = sseg(t, 21, 27); cam.p.set(lerp(2.6, 1.4, k), G + 1.4, lerp(2.4, 3.0, k)); cam.l.copy(A).lerp(V2.set(0, G + 1.4, 0), 0.05); cam.fov = 56; }
        else if (t >= 54 && t < 60.4) { shipPath(t, A); cam.p.copy(A).add(V2.set(20, -14, 22)); cam.l.copy(A); cam.fov = 46; }
        else if (t >= 78 && t < 81) { shipPath(t, A); cam.p.copy(A).add(V2.set(9, 3, 11)); cam.l.copy(A).add(V2.set(0, 1.5, 0)); cam.fov = 44; }
        if (t >= 21 && t < 50) cam.shake = Math.max(cam.shake, 0.35 + fl * 1.2 + pulse(t, 31.1, 32.4, 0.2) * 1.0);
        // ---------------- efeitos de tela
        F.stage.flash(0.85, 0.9, 1, fl * 0.16 + (t >= 5.1 && t < 5.4 ? sseg(t, 5.1, 5.38) : 0) + (t >= 5.4 && t < 6.0 ? 1 - sseg(t, 5.4, 5.95) : 0));
        if (t < 5.4) F.rays(0.4 * lampOn, lh.lampPos, [1, 0.9, 0.7]);
        else if (t >= 11.3 && t < 34.3) F.rays(0.25 * lampOn, lh.lampPos, [1, 0.9, 0.7]);
        else if (t >= 50 && t < 64) F.rays(0.5 * sseg(t, 51, 54), PORTAL, [1, 0.88, 0.6]);
        else if (t >= 81) F.rays(0.35, undefined);
        if (t >= 64 && t < 78) { F.gold[0].u.uStagger.value = 2; F.gold[0].set(V.set(1.2, G + 1.3, 1.8), t - 67.2, [0.5, 0.8, 0.5]); }
        F.stage.fx.uWarp.value = pulse(t, 50, 56, 1) * 0.15;
        F.fill.intensity = t >= 36 && t < 50 ? 0.12 : 0.45;
        F.end(T);
      },
    };
  },
};
