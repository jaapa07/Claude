import * as THREE from 'three';
import { seg, sseg, lerp, pulse, clamp, easeInOut } from '../timeline/util.js';
import { NeonCity } from '../environments/neon_city.js';
import { LowerCity, LOW } from '../environments/lower_city.js';
import { Rain } from '../particles/particles.js';
import { makeKaitoM, makeYume, makeGuard, makeKagetsu, makeCivilian } from '../characters/mascara_cast.js';
import { makeMaskProp, wantedTex } from '../characters/masks.js';
import { seiza, lying } from '../characters/people.js';
import { makeKatana } from '../characters/cast.js';
import { makeSlashArc } from '../shaders/energy.js';
import { composeFrom } from '../audio/score.js';

// MÁSCARA EM BRANCO · EP. 3 — "A Garota da Máscara de Raposa"
// 0–5.3 gancho (a lâmina no pescoço) · 5.3–14 a Cidade Baixa · 14–30 Yume e o cartaz · 30–36 a menina rachada
// 36–56.6 a batida da Guarda e a segunda marca · 56.6–74.4 o esconderijo sob o viaduto · 74.4–90 a Torre do Silêncio.
const V = new THREE.Vector3(), V2 = new THREE.Vector3();
const L = (x, y, z, out = new THREE.Vector3()) => out.set(LOW.x + x, LOW.y + y, LOW.z + z);

export const score = {
  compose(S) {
    composeFrom(S, { root: 104, bpm: 90, theme: [[0, 0, 1], [1, 3, 0.5], [1.5, 7, 1.5], [3, 5, 0.5], [3.5, 3, 1], [4.5, 2, 0.5], [5, 0, 2]], themes: [[45, 0.16, 0], [67, 0.13, 0]],
      sections: [
        { t0: 0, t1: 5.3, chord: [0, 3, 7, 10], strings: 1.2, choir: 0.8, taiko: 'X...x.X.', e: 1.0 },
        { t0: 5.3, t1: 14, chord: [5, 8, 12, 15], koto: true, pattern: [0, 2, 1, 3, 2, 1], strings: 0.6, e: 0.5 },
        { t0: 14, t1: 30, chord: [3, 7, 10, 14], koto: true, pattern: [0, 1, 2, 3], strings: 0.7, e: 0.5 },
        { t0: 30, t1: 36.4, chord: [8, 12, 15, 19], harp: true, strings: 0.7, e: 0.45 },
        { t0: 36.4, t1: 44.2, chord: [0, 3, 6, 10], strings: 1.4, choir: 0.8, taiko: 'X.xxX.xX', e: 1.1 },
        { t0: 44.2, t1: 52.8, chord: [3, 7, 10, 15], harp: true, strings: 1.5, choir: 1.4, e: 1.0 },
        { t0: 52.8, t1: 60, chord: [0, 3, 7, 12], koto: true, fast: true, strings: 1.2, taiko: 'X.xxX.xX', e: 1.0 },
        { t0: 60, t1: 74.4, chord: [5, 9, 12, 16], harp: true, pattern: [0, 1, 2, 3], strings: 0.8, e: 0.5 },
        { t0: 74.4, t1: 90, chord: [0, 1, 5, 8], strings: 1.3, choir: 1.2, taiko: 'X.......', e: 0.85 },
      ] });
  },
  cues: [
    [0, 'clash', 0.5], [0.05, 'bed', 5, 0.06, 'lowpass', 600, 0.7, 0], [0.1, 'boom', 0.6, 50, 1.6], [2.5, 'heart', 0.35], [3.6, 'heart', 0.38], [5.1, 'whoosh', 0.5, 0.3, 3000, 400, 0],
    [5.3, 'bed', 30, 0.07, 'highpass', 3000, 0.5, 0], [5.4, 'rumble', 4, 0.25], [9.0, 'bell', 220, 0.1, 2],
    [36.4, 'riser', 0.6, 0.3], ...[...Array(10)].map((_, i) => [36.5 + i * 0.5, 'bell', i % 2 ? 660 : 880, 0.08, 0.4]), ...[...Array(10)].map((_, i) => [37.1 + i * 0.24, 'step', 0.12, 200]),
    [41.0, 'whoosh', 0.4, 0.4, 600, 3200, 0.3], [41.3, 'clash', 0.7], [42.6, 'whoosh', 0.4, 0.4, 600, 3200, -0.3], [42.8, 'clash', 0.6], [43.0, 'boom', 0.4, 60, 1],
    [43.6, 'whoosh', 0.4, 0.4, 300, 2500, 0], [44.2, 'clash', 1], [44.2, 'freeze', 0.6], [44.25, 'boom', 1, 34, 3], [44.9, 'bell', 523, 0.3, 4], [44.9, 'shimmer', 2.4, 0.22, 1200, 26],
    [48.4, 'boom', 1, 30, 3], [48.4, 'whoosh', 1, 0.5, 2000, 200, 0], [49.0, 'boom', 0.5, 60, 1.2], [51, 'clash', 0.5],
    ...[...Array(14)].map((_, i) => [53.5 + i * 0.25, 'step', 0.1, 200]), ...[...Array(12)].map((_, i) => [57.0 + i * 0.25, 'step', 0.12, 220]),
    [60, 'bed', 14, 0.05, 'lowpass', 500, 0.7, 0], [70, 'shimmer', 2, 0.14, 1300, 18], [70.2, 'bell', 523, 0.16, 3],
    [74.4, 'bed', 15, 0.05, 'bandpass', 400, 0.6, 0], ...[...Array(12)].map((_, i) => [74.6 + i * 0.45, 'step', 0.09, 200]), [77.6, 'rumble', 6, 0.3], [83, 'boom', 1, 30, 3.4], [83.1, 'whale', 60, 2.4, 0.3], [87, 'riser', 2.4, 0.3],
  ],
};

export default {
  build(F) {
    const cam = F.cam;
    const city = new NeonCity(); F.addSet(city.group);
    const low = new LowerCity(); F.addSet(low.group); low.poster.material.map = wantedTex(); low.poster.material.emissive = new THREE.Color(0x401010);
    const rain = new Rain(2500, 31); F.addSet(rain.mesh);
    const siren = new THREE.PointLight(0x3a7aff, 0, 22, 1.4); F.addSet(siren);
    const sirenR = new THREE.PointLight(0xff2a2a, 0, 22, 1.4); F.addSet(sirenR);
    const arc = makeSlashArc(0xff7a5a, 0.3, 1.0, 2.2); F.addSet(arc);
    const held = makeMaskProp({ kind: 'blank', seed: 5, marks: ['gold', 'fox'] }); F.addSet(held.group);
    const wave = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.75, 48), new THREE.MeshBasicMaterial({ color: 0x8ad8ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); F.addSet(wave);

    const kaito = F.addActor(makeKaitoM(['gold'])), yume = F.addActor(makeYume()), kage = F.addActor(makeKagetsu());
    const kid = F.addActor(makeCivilian(1)), adults = [0, 2, 3].map((i) => F.addActor(makeCivilian(i)));
    const guards = [0, 1, 2].map((i) => F.addActor(makeGuard(i + 4)));
    const tanto = makeKatana({ dark: true, rune: 0xff5a3a }); tanto.scale.setScalar(0.5); tanto.rotation.x = Math.PI / 2; yume.j.handR.add(tanto);
    kid.mask.set({ crack: 0.5 }); adults.forEach((a, i) => a.mask.set({ crack: 0.55 + i * 0.1 }));
    const P = (x, y, z) => L(x, y, z, new THREE.Vector3());

    return {
      update(T) {
        const t = T; F.begin(T);
        F.atmo.apply('neon', 'storm', 0.2, T, L(0, 0, 0, V));
        city.group.visible = low.group.visible = true; city.update(T, 1); low.update(T);
        rain.u.uBox.value.set(16, 14, 16); rain.update(T, T, F.ahead(6), t < 56.6 ? 0.45 : 0.3, 0);
        F.fill.intensity = 2.4;
        const raid = t >= 36.4 && t < 56;
        siren.position.copy(L(0, 3.5, 22)); sirenR.position.copy(L(0, 3.5, 24));
        siren.intensity = raid ? (Math.floor(t * 4) % 2 ? 40 : 4) : 0; sirenR.intensity = raid ? (Math.floor(t * 4) % 2 ? 4 : 40) : 0;
        // ---- Kaito
        F.show(kaito); kaito.idle(T); kaito.fireEyes(0); kaito.wind = 0.4;
        const fox = t >= 44.9; kaito.mask.set({ marks: fox ? ['gold', 'fox'] : ['gold'] });
        kaito.mask.wear(t >= 43.6 && t < 52 ? 'face' : 'side'); kaito.mask.glow(0.3 + pulse(t, 44.2, 47.5, 0.3) * 1.6 + pulse(t, 48.2, 49.4, 0.2) * 1.2);
        held.group.visible = false;
        if (t < 14) { kaito.place(...L(-3.1, 0, 4, V).toArray(), Math.PI / 2); kaito.set('armL', -0.3, 0, 1.0, 1); kaito.set('armR', -0.3, 0, -1.0, 1); kaito.look(0, -0.25, 1); kaito.face({ brow: 1, mouth: 0.3 }); kaito.set('spine', -0.15, 0, 0, 1); }
        else if (t < 43.6) { kaito.place(...L(1.8, 0, 2.6, V).toArray(), t < 16.2 ? Math.PI / 2 : -2.2); kaito.look(t < 16.2 ? -0.2 : 0, 0.05, 1); kaito.face({ brow: 0.6, smile: t > 26.6 && t < 30 ? 0.4 : 0 }); if (t >= 37) kaito.face({ brow: 1 }); }
        else if (t < 56.6) { const dash = sseg(t, 43.6, 44.1); kaito.place(...L(lerp(1.8, 0.6, dash), 0, lerp(2.6, 5.9, dash), V).toArray(), 0); if (t < 44.2) kaito.walk(T * 2.2, 1, 1);
          kaito.set('armL', -1.4, 0, 0.6, pulse(t, 44.1, 47.8, 0.3)); kaito.set('armR', -1.4, 0, -0.6, pulse(t, 44.1, 47.8, 0.3)); kaito.reach(pulse(t, 48.0, 49.6, 0.15), 'R'); kaito.set('spine', -0.2, 0, 0, pulse(t, 44.15, 44.8, 0.1)); }
        else if (t < 60) { const k = seg(t, 56.8, 59.8); kaito.place(...L(lerp(0.9, 1.9, k), 0, lerp(5.4, -1.6, k), V).toArray(), Math.PI); kaito.walk(T * 2.1, 1, 1); kaito.set('armR', -0.8, 0, 0.2, 1); }
        else if (t < 74.4) { kaito.place(...L(1.9, 0, -1.6, V).toArray(), -Math.PI / 2 - 0.5); seiza(kaito, 1); kaito.look(-0.3, 0.1, 1); kaito.face({ smile: t > 67 ? 0.5 : 0.1 });
          if (t >= 69.4) { kaito.mask.wear('off'); held.group.visible = true; held.set({ marks: ['gold', 'fox'] }).glow(0.4 + pulse(t, 70, 73, 0.6) * 1.0).eyes(0); held.group.position.copy(L(1.55, 0.62, -1.79, V)); held.group.rotation.set(0.15, -2.07, 0, 'YXZ');
            kaito.set('armL', -1.0, 0, -0.3, 1); kaito.set('armR', -1.0, 0, 0.3, 1); kaito.set('foreL', -0.8, 0, -0.3, 1); kaito.set('foreR', -0.8, 0, 0.3, 1); kaito.look(0, 0.45, 1); } }
        else { const k = easeInOut(seg(t, 74.4, 80)); kaito.place(...L(lerp(1.9, 0.75, k), 0, lerp(-1.6, -24, k), V).toArray(), Math.PI); if (t < 80) kaito.walk(T * 1.1, 1, 0); kaito.look(0, t > 81 ? 0.35 : 0, 1); kaito.face({ brow: 0.8 }); }
        for (const [a, b] of [[2.7, 4.6], [16.4, 18], [26.6, 27.8], [63.4, 65.6], [81.4, 82.6]]) if (T >= a && T <= b) kaito.talk(T, 1);
        // ---- Yume
        F.show(yume); yume.idle(T); tanto.visible = t < 14 || (t >= 36.4 && t < 56.6); yume.mask.wear(t >= 66 && t < 90 ? 'up' : 'face'); yume.mask.glow(0.3 + pulse(t, 40.6, 43.4, 0.2) * 0.8);
        if (t < 14) { const rel = sseg(t, 12.6, 13.6); yume.place(...L(-2.45 + rel * 1.2, 0, 4.05, V).toArray(), -Math.PI / 2); yume.set('armR', -1.55 * (1 - rel), 0.3, 0, 1); yume.set('foreR', -0.3, 0, 0, 1); yume.set('armL', -1.0, 0, 0.6, 1 - rel); yume.look(0, 0.25, 1); }
        else if (t < 36.4) { yume.place(...L(0.2, 0, 3.8, V).toArray(), t < 30 ? 1.0 : 0.4); yume.look(0, 0, 1); if (t >= 22.4 && t < 26.5) { yume.set('armL', -1.2, 0, -0.2, sseg(t, 22.4, 23)); yume.set('foreL', -1.4, 0, 0, sseg(t, 22.4, 23)); } if (t >= 31.8) yume.kneel(sseg(t, 31.8, 32.5)); }
        else if (t < 56.6) { const d1 = sseg(t, 40.4, 41.1), d2 = sseg(t, 41.8, 42.4); yume.place(...L(lerp(lerp(0.2, 1.0, d1), -1.0, d2), 0, lerp(lerp(3.8, 8.4, d1), 9.2, d2), V).toArray(), 0); if (t >= 40.4 && t < 42.4) yume.walk(T * 2.4, 1, 1);
          if (t >= 40.9 && t < 41.8) yume.slash(seg(t, 40.9, 41.6)); else if (t >= 42.3 && t < 43.2) yume.slash(seg(t, 42.3, 43.0)); else yume.guard(1); yume.face({ brow: 1 }); }
        else if (t < 60) { const k = seg(t, 56.8, 59.8); yume.place(...L(lerp(-0.3, 0.6, k), 0, lerp(6.4, -1.0, k), V).toArray(), Math.PI); yume.walk(T * 2.1, 1, 1); yume.set('armL', -0.8, 0, -0.2, 1); }
        else if (t < 74.4) { yume.place(...L(0.4, 0, -1.2, V).toArray(), Math.PI / 2 + 0.3); seiza(yume, 1); yume.look(0.2, 0.05, 1); yume.face({ smile: t > 66.6 ? 0.6 : 0 }); }
        else { const k = easeInOut(seg(t, 74.4, 80)); yume.place(...L(lerp(0.4, -0.75, k), 0, lerp(-1.2, -23.6, k), V).toArray(), t < 80 ? Math.PI : Math.PI + 0.6); if (t < 80) yume.walk(T * 1.1, 1, 0); yume.look(0, t > 81 ? 0.35 : 0, 1); if (t >= 82.4) yume.look(-0.5, 0.1, 1); }
        for (const [a, b] of [[0.2, 2.4], [14, 16], [18.6, 21.8], [22.4, 26.2], [33.4, 35.6], [41, 41.8], [56.6, 57.6], [61, 63], [67, 68.4], [75.2, 77], [77.4, 80.6]]) if (T >= a && T <= b) yume.talk(T, 0.8);
        // ---- Kagetsu
        F.show(kage); kage.idle(T); kage.setGhost(0, T);
        if (t >= 28 && t < 30.4) { kage.place(...L(2.6, 0.15, 1.8, V).toArray(), -2.2); kage.setGhost(pulse(t, 28, 30.4, 0.4) * 0.7, T); if (T >= 28.4 && T <= 29.8) kage.talk(T, 0.5); }
        else if (t >= 45.6 && t < 49.6) { kage.place(...L(0.6, 0.2, 4.9, V).toArray(), 0); kage.setGhost(pulse(t, 45.6, 49.6, 0.5) * 0.85, T); kage.set('armR', -1.4, 0, -0.3, sseg(t, 48, 48.4)); if (T >= 46.4 && T <= 48.6) kage.talk(T, 0.5); }
        else if (t >= 82.8) { kage.place(...L(1.6, 0.2, -22.4, V).toArray(), Math.PI); kage.setGhost(sseg(t, 82.8, 83.6) * 0.75, T); if (T >= 83.2 && T <= 85.6) kage.talk(T, 0.5); }
        else kage.root.visible = false;
        // ---- a menina e os rachados
        F.show(kid); kid.idle(T); kid.mask.wear('face'); kid.mask.glow(0.25);
        if (t < 30) kid.place(...L(2.6, 0, 9.6, V).toArray(), -2.4), kid.kneel(1);
        else if (t < 56.6) { const k = sseg(t, 30, 31.2); kid.place(...L(lerp(2.6, 0.6, k), 0, lerp(9.6, 5.0, k), V).toArray(), Math.PI); if (t < 31.2) kid.walk(T * 1.4, 1, 0); if (t >= 36.4) { kid.kneel(sseg(t, 37, 37.6)); kid.set('armL', -2.2, 0, 0.4, sseg(t, 43.4, 43.8)); kid.set('armR', -2.2, 0, -0.4, sseg(t, 43.4, 43.8)); kid.root.rotation.y = 0; } if (T >= 31.4 && T <= 32.8) kid.talk(T, 0.6); }
        else if (t < 74.4) { kid.place(...L(-0.2, 0, -2.8, V).toArray(), 0.6); seiza(kid, 1); }
        else kid.root.visible = false;
        adults.forEach((a, i) => { F.show(a); a.idle(T); a.mask.wear('face'); a.mask.glow(0.2); const [x, z, ry] = [[2.6, 7.4, -2.0], [1.3, 10.4, -2.6], [-2.5, 14.4, 2.2]][i];
          a.place(...L(x, 0, z, V).toArray(), ry); seiza(a, 1); if (t >= 36.4 && t < 56) { a.set('spine', 0.8, 0, 0, 1); a.set('armL', -2.4, 0, 0.3, 1); a.set('armR', -2.4, 0, -0.3, 1); } if (t >= 74.4) a.root.visible = false; });
        // ---- Guarda
        guards.forEach((g, i) => { F.show(g); g.idle(T); g.spear.visible = true; g.spear.rotation.set(0.1, 0, 0); g.mask.glow(1.2);
          if (t < 36.4 || t >= 58) return (g.root.visible = false);
          const [tx, tz] = [[-0.2, 8.0], [1.4, 9.6], [-1.8, 10.2]][i]; const run = sseg(t, 36.8 + i * 0.2, 39.4 + i * 0.2);
          let x = tx, z = lerp(30, tz, run), ry = Math.PI, down = 0;
          if (t < 39.6 + i * 0.2) g.walk(T * 2.2, 1, 1); else { g.set('armR', -0.9, 0, 0.1, 1); g.set('foreR', -0.6, 0, 0, 1); g.spear.rotation.x = 1.1; }
          if (i === 0) { const adv = sseg(t, 42.6, 43.4); z -= adv * 1.6; x += adv * 0.8; const strike = seg(t, 43.4, 44.3); if (t >= 43.4 && t < 45) { g.slash(strike); g.spear.rotation.x = 0.4; }
            const fly = sseg(t, 48.4, 49.0); z += fly * 3.2; down = sseg(t, 48.8, 49.4) * (1 - sseg(t, 52.6, 53.3)); }
          if (i === 1) { const fly = sseg(t, 41.2, 41.7); z += fly * 1.6; x += fly * 0.6; down = sseg(t, 41.5, 42.0) * (1 - sseg(t, 52.8, 53.5)); }
          if (i === 2) { const fly = sseg(t, 42.7, 43.2); z += fly * 1.6; x -= fly * 0.6; down = sseg(t, 43.0, 43.5) * (1 - sseg(t, 53.0, 53.7)); }
          const flee = sseg(t, 53.4 + i * 0.15, 57.4); if (flee > 0) { z += flee * 22; ry = 0; if (flee < 1) g.walk(T * 2.2, 1, 1); }
          g.place(...L(x, 0, z, V).toArray(), ry); if (down > 0) { lying(g, down); g.root.position.y += 0.12 * down; }
          if (i === 0 && ((T >= 37 && T <= 39.6) || (T >= 52.8 && T <= 54.4))) g.talk(T, 0.6);
        });
        // ---- efeitos
        if (t >= 40.9 && t < 41.6) { arc.position.copy(L(0.6, 1.2, 8.6, V)); arc.rotation.set(0, Math.PI / 2, 0.4); arc.userData.set(seg(t, 40.9, 41.6), T); }
        else if (t >= 42.3 && t < 43.0) { arc.position.copy(L(-1.2, 1.2, 9.6, V)); arc.rotation.set(0, Math.PI / 2, -0.6); arc.userData.set(seg(t, 42.3, 43.0), T); } else arc.userData.set(0, T);
        if (t >= 44.2 && t < 46.5) { F.gold[0].u.uSpeed.value = 0.8; F.gold[0].u.uGain.value = 0.7; F.blue[0].u.uSpeed.value = 1.6; F.blue[0].u.uGain.value = 0.7; F.gold[0].set(L(0.6, 1.55, 6.1, V), t - 44.2, [0.15, 0.15, 0.15]); }
        wave.visible = t >= 48.4 && t < 49.6; if (wave.visible) { const a = seg(t, 48.4, 49.6); wave.position.copy(L(0.6, 1.2, 6.4, V)); wave.rotation.set(0, 0, 0); wave.scale.setScalar(1 + a * 10); wave.material.opacity = (1 - a) * 0.9; F.wave(1, wave.position, (t - 48.4) * 6, 0.04 * (1 - a)); }
        // ---- câmera
        const C = (p, l, fov, shake = 0) => { cam.p.copy(p); cam.l.copy(l); cam.fov = fov; cam.shake = shake; };
        if (t < 2.6) C(P(-3.08, 1.78, 3.15), P(-2.45, 1.55, 4.05), 40 - t * 2);                                        // máscara de raposa
        else if (t < 5.3) C(P(-2.2, 1.55, 5.0), P(-3.1, 1.45, 4.0), 36);                                                  // Kaito contra a parede
        else if (t < 10.2) { const u = easeInOut(seg(t, 5.3, 10.2)); C(P(0.5, 10 - u * 6, 3 - u * 1), P(0, 1.5, 14), 56); }  // grua pelo beco
        else if (t < 14) C(P(2.0, 1.0, 6.1), P(2.6, 0.95, 7.4), 34);                                                      // máscaras rachadas
        else if (t < 16.4) C(P(2.4, 1.85, 2.2), P(3.48, 1.85, 2.8), 40);                                                  // o cartaz
        else if (t < 22.4) C(P(0.9, 1.55, -0.4), P(1.2, 1.4, 3.4), 54);
        else if (t < 26.6) C(P(0.95, 1.6, 5.0), P(0.2, 1.5, 3.8), 34);                                                    // Yume
        else if (t < 30.4) C(P(0.6, 1.6, 1.0), P(1.8, 1.45, 2.6), 38);                                                    // Kaito
        else if (t < 36.4) C(P(-1.2, 1.0, 2.6), P(0.4, 0.9, 5.0), 46);                                                    // a menina
        else if (t < 40.2) C(P(0.4, 1.2, 1.2), P(0, 1.6, 14), 54, 0.2);                                                   // a Guarda chega
        else if (t < 43.6) C(P(2.6, 1.8, 5.6), P(0, 1.1, 9.0), 52, 0.3);
        else if (t < 46.4) C(P(2.4, 1.6, 8.4), P(0.6, 1.45, 5.9), 40, t < 44.6 ? 0.6 : 0);                                 // a marca nasce
        else if (t < 48.2) C(P(-1.6, 1.6, 6.5), P(0.6, 1.5, 5.85), 40);
        else if (t < 52.8) C(P(-1.4, 1.4, 3.4), P(0.6, 1.2, 8.0), 50, t < 49.4 ? 0.7 : 0);
        else if (t < 56.6) C(P(0.2, 1.0, 13.0), P(0.0, 1.0, 20), 50);
        else if (t < 60) { const k = seg(t, 56.8, 59.8); C(P(1.0, 1.6, lerp(-2.8, -6.2, k)), P(0.8, 1.2, lerp(5.4, -1, k)), 50, 0.3); }
        else if (t < 66) C(P(1.2, 1.0, -4.6), P(1.1, 0.8, -1.4), 44);
        else if (t < 69.4) C(P(1.25, 1.05, -2.8), P(0.4, 1.0, -1.2), 34);                                                 // Yume sem máscara
        else if (t < 74.4) C(P(0.25, 0.72, -2.55), P(1.6, 0.78, -1.72), 44);                                                // a marca de raposa
        else if (t < 80) { const k = easeInOut(seg(t, 74.4, 80)); const z = lerp(-1.4, -23.8, k); C(P(0.3, 1.5, z - 3.2), P(0, 1.3, z), 46); }
        else if (t < 83) C(P(0.2, 1.4, -26.4), P(0, 1.45, -23.8), 42);
        else { const u = easeInOut(seg(t, 83, 90)); C(P(0.4, 1.2 + u * 0.8, -18 - u * 1.5), P(0, 40 + u * 40, -300), 52 - u * 6); }
        // ---- tela
        if (t >= 44.2 && t < 44.8) F.stage.fx.uFreeze.value = 0.35;
        F.stage.flash(0.85, 0.95, 1, pulse(t, 44.2, 44.5, 0.05) * 0.15 + pulse(t, 48.4, 48.7, 0.05) * 0.4 + pulse(t, 5.2, 5.4, 0.04) * 0.4);
        F.stage.fx.uVignette.value = t < 5.3 ? 1.5 : 1.15;
        F.end(T);
      },
    };
  },
};
