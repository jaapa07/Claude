import * as THREE from 'three';
import { seg, sseg, lerp, pulse, easeInOut } from '../timeline/util.js';
import { NeonCity, TEMPLE } from '../environments/neon_city.js';
import { SilenceTower, STIN, WALK } from '../environments/silence_tower.js';
import { makeKaitoM, makeYume, makeKagetsu, makeGoda, makeSora, makeDevorado, makeCivilian } from '../characters/mascara_cast.js';
import { makeKatana } from '../characters/cast.js';
import { composeFrom } from '../audio/score.js';

// MÁSCARA EM BRANCO · EP. 9 — "O Festival das Máscaras"
// 0–5.3 gancho (Sora segura a lança) · 5.3–18 Gōda foge para o Festival · 18–30 a praça e o céu que se abre
// 30–46 o discurso e a fusão de Gōda · 46–60 sincronia total · 60–78 a luta · 78–90 o gigante agarra Sora
const V = new THREE.Vector3(), V2 = new THREE.Vector3(), V3 = new THREE.Vector3();
const S = (x, y, z) => new THREE.Vector3(STIN.x + x, STIN.y + y, STIN.z + z);
const PL = (x, z, y = 0) => new THREE.Vector3(TEMPLE.x + x, TEMPLE.y + 0.3 + y, TEMPLE.z + z);
const R = (th, r, y = WALK) => S(Math.sin(th) * r, y, Math.cos(th) * r);
const look = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const KB = S(-3.3, 0, 2.7), SB = S(-2.55, 0, 2.05), GB = S(-4.5, 0, 4.1);
const GIANT = PL(0, 5.2), G_SC = 2.4;

export const score = {
  compose(S2) {
    composeFrom(S2, { root: 92, bpm: 88, theme: [[0, 0, 1], [1, 3, 0.5], [1.5, 7, 1.5], [3, 5, 0.5], [3.5, 3, 1], [4.5, 2, 0.5], [5, 0, 2]], themes: [[54, 0.18, 0], [70.4, 0.2, 0]],
      sections: [
        { t0: 0, t1: 5.3, chord: [0, 3, 7, 10], strings: 1.5, choir: 1.4, taiko: 'X...X.x.', e: 1.15 },
        { t0: 5.3, t1: 18, chord: [0, 1, 5, 8], strings: 1.0, taiko: 'X.x.X.x.', e: 0.85 },
        { t0: 18, t1: 23.6, chord: [3, 7, 10, 14], koto: true, harp: true, pattern: [0, 2, 1, 3, 2, 1], strings: 0.6, e: 0.6 },
        { t0: 23.6, t1: 39, chord: [0, 1, 5, 8], strings: 1.3, choir: 1.1, taiko: 'X.xxX.xX', e: 1.05 },
        { t0: 39, t1: 46, chord: [0, 1, 6, 9], strings: 1.6, choir: 1.6, taiko: 'XxX.XxX.', e: 1.25 },
        { t0: 46, t1: 53.4, chord: [0, 3, 7, 10], strings: 0.6, choir: 0.5, e: 0.45 },
        { t0: 53.4, t1: 78, chord: [5, 9, 12, 16], koto: true, fast: true, strings: 1.5, choir: 1.4, taiko: 'X.xxX.xX', e: 1.25 },
        { t0: 78, t1: 90, chord: [0, 1, 5, 8], strings: 1.4, choir: 1.4, taiko: 'X...X...', e: 1.1 },
      ] });
  },
  cues: [
    [0, 'boom', 1, 30, 3], [0.3, 'clash', 0.9], [0.4, 'shimmer', 1.2, 0.14, 900, 16], [2.6, 'whoosh', 0.4, 0.3, 300, 1800, 0], [4.4, 'riser', 0.9, 0.3],
    [6.0, 'boom', 0.6, 36, 2], [8.6, 'rumble', 3, 0.4], ...[...Array(10)].map((_, i) => [8.8 + i * 0.3, 'bell', 220 + i * 20, 0.05, 0.4]), [9.6, 'whoosh', 0.8, 0.4, 200, 2600, 0],
    [18, 'bed', 5.6, 0.05, 'highpass', 2000, 0.5, 0], ...[...Array(5)].map((_, i) => [18.6 + i * 1.1, 'boom', 0.3, 70, 1.2]), ...[...Array(5)].map((_, i) => [18.7 + i * 1.1, 'shimmer', 0.8, 0.12, 1400, 16]),
    [23.6, 'shatter', 1.2, 0.35, 30], [23.7, 'boom', 1, 26, 3.4], [24.2, 'whale', 54, 2, 0.45], ...[0, 1, 2].map((i) => [25.4 + i * 0.6, 'boom', 0.7, 40, 1.6]), ...[...Array(10)].map((_, i) => [25.6 + i * 0.25, 'step', 0.16, 180]),
    [39, 'heart', 0.45], [40, 'heart', 0.5], [41, 'shatter', 1, 0.3, 26], [41.2, 'rumble', 4, 0.6], [42.6, 'whale', 40, 3.2, 0.6], [43.4, 'boom', 1, 22, 4], [45.4, 'whoosh', 0.5, 0.5, 300, 2400, 0], [45.6, 'boom', 0.8, 40, 2],
    [46, 'bed', 7.4, 0.05, 'lowpass', 300, 0.8, 0], [53.4, 'shimmer', 3, 0.3, 700, 40], [53.6, 'bell', 523, 0.2, 4], [54, 'boom', 1, 30, 3],
    ...[60.6, 63.2, 68.4, 72.6].flatMap((t) => [[t, 'whoosh', 0.35, 0.5, 600, 3400, 0], [t + 0.25, 'clash', 0.7], [t + 0.25, 'boom', 0.5, 44, 1.4]]), [74, 'boom', 0.8, 32, 2.4], [76, 'whale', 46, 2, 0.5],
    [78, 'bed', 12, 0.06, 'lowpass', 300, 0.8, 0], [80.4, 'heart', 0.45], [81.6, 'heart', 0.5], [82.8, 'heart', 0.55], [84.6, 'riser', 1.2, 0.4], [86, 'boom', 1, 26, 3.6], [86, 'shimmer', 2, 0.2, 500, 20],
  ],
};

export default {
  build(F) {
    const cam = F.cam;
    const st = new SilenceTower(); F.addSet(st.group);
    const city = new NeonCity(); F.addSet(city.group);
    const ringM = new THREE.MeshBasicMaterial({ color: 0x6ac8ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
    const rings = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.46, 36), ringM.clone()); F.addSet(m); return m; });
    const aura = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: 0x4ab0ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); F.addSet(aura);
    const kaito = F.addActor(makeKaitoM(['gold', 'fox', 'tiger'])), yume = F.addActor(makeYume()), kage = F.addActor(makeKagetsu()), goda = F.addActor(makeGoda()), sora = F.addActor(makeSora());
    const giant = F.addActor(makeDevorado('hollow', 33)); giant.crackMat.emissive.setHex(0xffb020);
    const devs = [0, 1, 2].map((i) => F.addActor(makeDevorado(i === 1 ? 'tiger' : 'hollow', 40 + i)));
    const crowd = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => F.addActor(makeCivilian(i + 2)));
    const spear = new THREE.Group(); spear.add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.2, 6), new THREE.MeshStandardMaterial({ color: 0x2a2a30, metalness: 0.7, roughness: 0.4 })));
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.34, 6), new THREE.MeshStandardMaterial({ color: 0xffd070, emissive: 0xffa020, emissiveIntensity: 1.4 })); tip.position.y = 1.27; spear.add(tip); goda.j.handR.add(spear);
    const blade = makeKatana({ rune: 0x6ac8ff }); blade.rotation.x = Math.PI / 2; kaito.j.handR.add(blade);
    const giantL = new THREE.PointLight(0xffa020, 0, 30, 1.4); F.addSet(giantL);
    sora.mask.set({ crack: 0.8 });

    return {
      update(T) {
        const t = T; F.begin(T);
        const tower = t < 18;
        // ---- cenário
        if (tower) { F.atmo.apply('neon', null, 0, T, S(0, 6, 0)); F.atmo.scene.fog.density = 0.004; st.update(T, { eyes: t < 8.6 ? 0.3 : 0.3 + 0.7 * sseg(t, 8.6, 11), beam: 0.6, alarm: 1 }); }
        else { F.atmo.apply('neon', 'storm', t >= 23.6 ? 0.5 : 0, T, PL(0, 0)); city.update(T, 1); }
        st.group.visible = tower; city.group.visible = !tower;
        F.fill.intensity = tower ? 2.6 : 3.0;
        // ---- elenco
        const all = [kaito, yume, kage, goda, sora, giant, ...devs, ...crowd];
        F.show(...all); for (const a of all) { a.idle(T); a.root.visible = false; }
        const P = (a, p, ry) => { a.root.visible = true; a.place(p.x, p.y, p.z, ry); };
        kaito.fireEyes(0); kaito.mask.wear('face'); kaito.mask.glow(0.4); kaito.mask.eyes(0); kaito.mask.set({ crack: 0.45 }); kage.setGhost(0, T);
        yume.mask.wear('face'); yume.mask.glow(0.3); goda.mask.wear('face'); goda.mask.glow(0.7); goda.mask.set({ crack: 0 }); spear.visible = false; blade.visible = false;
        sora.mask.wear('face'); sora.mask.glow(0.6); giantL.intensity = 0; aura.visible = false;
        // =========== TORRE ===========
        if (tower) {
          const kp = KB.clone(); P(kaito, kp, look(KB, SB));
          if (t < 3.0) { kaito.reach(1, 'L'); kaito.reach(1, 'R'); kaito.set('head', 0.2, 0, 0, 1); }
          else { const turn = sseg(t, 3.0, 3.8); kaito.root.rotation.y = lerp(look(KB, SB), look(KB, GB), turn); kaito.guard(turn); }
          if (t >= 13.6) { kaito.guard(0); kaito.root.rotation.y = look(KB, SB); kaito.reach(sseg(t, 14, 14.6) * 0.6, 'R'); }
          const sp = SB.clone(); P(sora, sp, look(SB, GB)); sora.dissolve(1 - sseg(t, 0, 0.5));
          if (t < 6) { const grab = sseg(t, 0.2, 0.5); sora.reach(grab, 'R'); sora.set('armR', -1.4, 0.4, 0, grab); sora.face({ brow: 1 }); }
          if (t >= 6 && t < 13) sora.guard(1);
          if (t >= 13) { sora.kneel(sseg(t, 13, 13.8)); sora.root.rotation.y = look(SB, KB); }
          sora.mask.glow(0.6 + 0.6 * Math.sin(T * 3) * 0.3);
          // Gōda: segura a lança, recua e sobe
          if (t < 10.4) { const back = sseg(t, 4.0, 5.2), gp = GB.clone().lerp(S(-1.0, 0, 6.6), back); P(goda, gp, look(gp, KB)); spear.visible = t < 4.4; spear.rotation.x = Math.PI / 2 - 0.9;
            goda.set('armR', -1.6, 0, 0.1, t < 4.2 ? 1 : 0); if (t >= 8.6) goda.set('armR', -2.8, 0, 0.1, sseg(t, 8.6, 9.0)); if (t >= 9.6) { const up = sseg(t, 9.6, 10.4); goda.root.position.y += up * 14; goda.dissolve(up); } }
          if (t >= 9.6 && t < 12) F.gold[0].set(S(-1.0, 1.5, 6.6), t - 9.6, [0.4, 0.6, 0.4]);
          // Yume desce
          if (t >= 10.0) { const j = sseg(t, 10.0, 10.9), from = R(-1.12, 11.05), to = S(-4.6, 0, 3.6); const yp = from.clone().lerp(to, j); yp.y = lerp(WALK, 0, j) + 1.5 * Math.sin(Math.PI * j); P(yume, yp, look(yp, KB)); if (j >= 1) yume.point(pulse(t, 10.8, 12.6, 0.3), 'R', 0.2); }
          rings.forEach((m) => (m.visible = false));
        }
        // =========== FESTIVAL ===========
        else {
          // multidão
          crowd.forEach((c, i) => { const a = i * 0.8 + 0.4, r0 = 3.2 + (i % 3) * 1.6, home = PL(Math.sin(a) * r0, -1 + Math.cos(a) * r0 * 0.7); let p = home.clone(), ry = look(home, PL(0, 9));
            const flee = sseg(t, 24.4 + i * 0.12, 30 + i * 0.12); if (flee > 0) { const away = V.copy(home).sub(PL(0, 4)).setY(0).normalize(); p.addScaledVector(away, flee * 14); ry = Math.atan2(away.x, away.z); if (flee < 1) c.walk(T * 2.6 + i, 1, 1); }
            if (t < 24.4 && i % 2) c.set('armR', -2.6, 0, 0.2, pulse(t, 18.6 + i * 0.4, 21.6, 0.4));
            if (t < 46 || flee < 1) P(c, p, ry); c.mask.wear(i % 3 ? 'side' : 'face'); });
          // fogos e o céu que se abre
          if (t < 23.6) { for (let k = 0; k < 2; k++) { const ph = (t - 18 + k * 0.8) % 1.6; F.gold[k + 1].u.uSpeed.value = 7; F.gold[k + 1].u.uGain.value = 2.2; F.gold[k + 1].set(PL(k ? 9 : -8, 30 + k * 4, 26 + k * 6), ph, [0.3, 0.3, 0.3]); } }
          // Devorados que caem
          devs.forEach((d, i) => { const at = 24.0 + i * 0.6; if (t < at || t >= 46) return; const land = PL([-6, 2.5, 7][i], [-3, 1.5, -6][i]), u = sseg(t, at, at + 1.4), p = land.clone(); p.y += (1 - u) * 26;
            P(d, p, look(land, PL(0, -6))); d.beast(1); d.mask.eyes(1.6); d.light.intensity = 1.6; if (u >= 1 && t < 30) d.set('head', -0.8, 0, 0, pulse(t, at + 1.5, at + 3, 0.3)); if (t >= 30) d.walk(T * 0.6 + i, 0.4, 0); });
          // Gōda no palco e a fusão
          const fuse = sseg(t, 41.0, 43.4);
          if (t >= 26 && t < 43.6) { P(goda, PL(0, 9, 0.8), Math.PI); goda.mask.set({ crack: sseg(t, 39.2, 41.4) }); goda.mask.glow(0.7 + 2 * sseg(t, 39.2, 41.4)); goda.mask.eyes(sseg(t, 40, 41), 0xffa020);
            if (t >= 30.4 && t < 34) goda.set('armL', -2.2, 0, 0.5, pulse(t, 30.4, 34, 0.4)); if (t >= 39) { goda.set('armL', -1.8, 0, 0.3, 1); goda.set('armR', -1.8, 0, -0.3, 1); goda.set('head', -0.3, 0, 0, 1); }
            goda.dissolve(fuse); goda.root.position.x += Math.sin(T * 40) * 0.01 * sseg(t, 39.2, 41); }
          if (t >= 41.6) { const g = sseg(t, 41.6, 43.4); P(giant, GIANT, Math.PI); giant.root.scale.setScalar(G_SC * (0.5 + 0.5 * g)); giant.dissolve(1 - g); giant.beast(0.3); giant.mask.eyes(2, 0xffa020); giant.mask.glow(1.8); giant.crackMat.emissiveIntensity = 2.4;
            giantL.position.copy(GIANT).add(V.set(0, 4, -1)); giantL.intensity = 40 * g;
            if (t < 46) giant.set('head', -0.8, 0, 0, pulse(t, 42.6, 45, 0.3)); if (t >= 44.8 && t < 46.4) giant.sweep ? giant.sweep(seg(t, 44.8, 45.8)) : giant.slash(seg(t, 44.8, 45.8));
            const hit = sseg(t, 61, 61.4) * (1 - sseg(t, 62, 63)) + sseg(t, 68.6, 69) * (1 - sseg(t, 69.6, 71));
            giant.set('spine', -0.3 * hit, 0, 0, 1); if (t >= 74 && t < 76) giant.slash(seg(t, 74, 74.8));
            if (t >= 76) { const k = sseg(t, 76, 77.2); giant.set('armR', -2.4, 0, -0.3, k); giant.set('foreR', -0.6, 0, 0, k); } }
          // Kaito
          let kp = PL(0, -4), kr = 0;
          if (t < 30) { const u = sseg(t, 26, 29.4); kp = PL(lerp(-3, 0, u), lerp(-16, -4, u)); if (u > 0 && u < 1) kaito.walk(T * 2.6, 1, 1); }
          if (t >= 30 && t < 45.6) { kaito.guard(t >= 41 ? 1 : 0); if (t >= 35 && t < 37.4) kaito.point(pulse(t, 35, 37.4, 0.3), 'R', 0.3); }
          if (t >= 45.6 && t < 53.4) { const fly = sseg(t, 45.6, 46.6); kp = PL(0, lerp(-4, -12, fly), 1.6 * Math.sin(Math.PI * fly)); kaito.guard(0); if (fly >= 1) { kaito.kneel(1); kaito.set('spine', 0.5, 0, 0, 1 - sseg(t, 51, 52.4)); } }
          if (t >= 53.4) {
            kp = PL(0, -12); blade.visible = t >= 54;
            const dashes = [[60.2, PL(-2.4, -2)], [62.8, PL(2.2, 1)], [66.0, PL(-1.2, 3, 7.2)], [72.2, PL(0.8, 3.6, 10.5)], [74.8, PL(0, -6)]];
            for (let i = 0; i < dashes.length; i++) if (t >= dashes[i][0] - 0.4) { const prev = i ? dashes[i - 1][1] : PL(0, -12), u = sseg(t, dashes[i][0] - 0.4, dashes[i][0]); kp = prev.clone().lerp(dashes[i][1], u); if (u < 1) kp.y += Math.sin(Math.PI * u) * 1.2; }
            if (t >= 74.4 && t < 75.4) { const f = sseg(t, 74.4, 75.4); kp = PL(0.8, 3.6, 10.5).lerp(PL(0, -6), f); kp.y += 2.5 * Math.sin(Math.PI * f); }
            kr = t >= 75.4 ? 0 : look(kp, GIANT);
            kaito.guard(t < 60 ? sseg(t, 54, 54.6) : 1); for (const at of [60.6, 63.2, 68.4, 72.6]) if (t >= at && t < at + 0.7) kaito.slash(seg(t, at, at + 0.5));
            if (t >= 66 && t < 72) { kaito.set('legL', -1.0, 0, 0, 0.8); kaito.set('legR', 0.4, 0, 0, 0.8); }
            if (t >= 75.4 && t < 78) { kaito.kneel(1 - sseg(t, 76.6, 77.4)); }
            if (t >= 78) { const step = sseg(t, 79, 79.6) * (1 - sseg(t, 80.2, 80.8)); kp = PL(0, lerp(-6, -5.4, step)); kaito.guard(1 - sseg(t, 80.8, 81.6)); if (t >= 84.6) { kaito.reach(sseg(t, 84.6, 85.2), 'R'); kaito.set('spine', -0.2, 0, 0, 1); } }
            const sync = sseg(t, 53.4, 54.4); kaito.mask.glow(0.4 + 2.4 * sync); kaito.mask.eyes(1.6 * sync, 0x6ac8ff); aura.visible = sync > 0.01; aura.position.copy(kp).add(V.set(0, 1.0, 0)); aura.scale.set(0.9, 1.3, 0.9).multiplyScalar(1 + 0.05 * Math.sin(T * 9)); aura.material.opacity = 0.07 * sync;
            if (t >= 53.4 && t < 55) F.blue[0].u.uGain.value = 0.45; if (t >= 53.4 && t < 55) F.blue[0].set(V.copy(kp).add(V2.set(0, 1, 0)), t - 53.4, [0.4, 0.8, 0.4]);
          }
          P(kaito, kp, kr);
          // Kagetsu
          if (t >= 46.8 && t < 55) { const m = sseg(t, 53.4, 54.4), gp = PL(0.7, -12.4).lerp(PL(0, -12), m); P(kage, gp, -0.6); kage.setGhost(0.7 * sseg(t, 46.8, 47.6) * (1 - m), T); if (t < 53) kage.kneel(1); }
          // Yume e Sora
          if (t >= 60 && t < 78) { const yp = PL(-7, -8); P(yume, yp, look(yp, PL(-12, -14))); yume.point(pulse(t, 64.4, 67, 0.3), 'R', 0.2); crowd.slice(0, 3).forEach((c, i) => { if (t >= 64) { const p = PL(-8.5 - i * 1.2, -9.5 - i * 0.8); P(c, p, look(p, PL(-14, -16))); c.walk(T * 2.4 + i, 1, 1); } }); }
          if (t >= 72) { const run = sseg(t, 72, 76.2), sp = PL(-8, -14).lerp(PL(-1.8, -2.5), run); if (t < 76.6) { P(sora, sp, look(sp, GIANT)); if (run < 1) sora.walk(T * 2.4, 1, 1); }
            if (t >= 76.6) { giant.root.updateMatrixWorld(true); giant.j.handR.getWorldPosition(V3); const lift = sseg(t, 76.4, 77.4); P(sora, V3.clone().add(V.set(0, -1.1, 0)), Math.PI); sora.root.position.lerp(V.copy(sp), 1 - lift); sora.set('armL', -0.6, 0, 0.8, 1); sora.set('armR', -0.6, 0, -0.8, 1); sora.set('legL', 0.4, 0, 0.1, 1); sora.set('legR', -0.3, 0, -0.1, 1); sora.mask.glow(1.4); sora.face({ brow: 1, mouth: 0.6 }); } }
          // anéis
          rings.forEach((m, k) => { const ts = [59.8, 62.4, 65.6, 71.8][k], a = seg(t, ts, ts + 0.8); m.visible = a > 0 && a < 1; if (!m.visible) return; m.position.copy(kaito.root.position).add(V.set(0, 0.1, 0)); m.rotation.x = -Math.PI / 2; m.scale.setScalar(1 + a * 2); m.material.opacity = (1 - a) * 0.9; });
          if (t >= 60.6 && t < 74) for (const at of [60.85, 63.45, 68.65, 72.85]) if (t >= at && t < at + 1.2) F.blue[1].set(V.copy(kaito.root.position).add(V2.set(0, 1.4, 0)).lerp(V3.copy(GIANT).add(V2.set(0, 4, 0)), 0.5), t - at, [0.4, 0.4, 0.4]);
        }
        // ---- bocas
        for (const [a, b] of [[2.6, 4.0], [35, 37.2], [51, 52], [70.4, 71.8], [84.6, 85.6]]) if (T >= a && T <= b) kaito.talk(T, 1);
        for (const [a, b] of [[0.3, 2.2], [13.6, 15.6]]) if (T >= a && T <= b) sora.talk(T, 0.9);
        for (const [a, b] of [[6.4, 8.6], [30.4, 34.2], [39, 41.2]]) if (T >= a && T <= b) goda.talk(T, 0.7);
        for (const [a, b] of [[10.6, 12.6], [64.6, 66.2]]) if (T >= a && T <= b) yume.talk(T, 0.8);
        for (const [a, b] of [[47, 50.4], [53.4, 55]]) if (T >= a && T <= b) kage.talk(T, 0.5);
        if ((T >= 79.4 && T <= 82.2) && giant.root.visible) giant.talk(T, 0.8);
        // ---- câmera
        const C = (p, l, fov, shake = 0) => { cam.p.copy(p); cam.l.copy(l); cam.fov = fov; cam.shake = shake; };
        const KP = kaito.root.position, GH = V3.copy(GIANT).add(V2.set(0, 4.6, 0)).clone();
        if (t < 2.6) C(S(1.1, 1.6, 7.6), S(-3.3, 1.3, 3.0), 48, 0.4);
        else if (t < 4.0) C(V.copy(KB).add(V2.set(1.4, 1.5, 0.6)), new THREE.Vector3().copy(KB).add(new THREE.Vector3(0, 1.45, 0)), 40);
        else if (t < 10.4) C(S(-6.6, 1.6, -0.4), S(-2.6, 1.6, 4.2), 52, t > 8.6 ? 0.3 : 0);
        else if (t < 13.6) C(S(-2.0, 1.6, 0.4), S(-5.2, lerp(5, 1.3, sseg(t, 10.4, 11.2)), 4.0), 52);
        else if (t < 18) C(V.copy(SB).add(V2.set(-1.1, 1.2, -1.4)), new THREE.Vector3().copy(SB).lerp(KB, 0.5).add(new THREE.Vector3(0, 1.1, 0)), 44);
        else if (t < 23.6) { const u = seg(t, 18, 23.6); C(PL(0.6, -24 + u * 4, 2.2), PL(0, 6, 3 + u * 6), 56); }
        else if (t < 26) C(PL(-1.2, -10, 1.2), PL(0, 0, 9), 62, 0.4);
        else if (t < 30.4) C(PL(3.4, -1.5, 1.6), PL(-1.2, -9, 1.2), 54, 0.2);
        else if (t < 35) C(PL(0.5, 3.6, 1.6), PL(0, 9, 2.6), 46);
        else if (t < 39) C(PL(1.2, -6.8, 1.6), V.copy(KP).add(V2.set(0, 1.45, 0)), 42);
        else if (t < 41.6) { const u = seg(t, 39, 41.6); C(PL(0.3, 6.6 - u * 0.4, 2.6), PL(0, 9, 2.7), 36 - u * 6); }
        else if (t < 45.4) C(PL(1.6, -8, 1.2), PL(0, 5, 5), 64, 0.5);
        else if (t < 47) C(PL(5, -5, 2), PL(0, -9, 1.8), 60, 0.6);
        else if (t < 53.4) C(PL(1.6, -14.4, 1.2), PL(0.3, -12.2, 0.8), 44);
        else if (t < 56) C(PL(0.8, -14.6, 1.6), V.copy(KP).add(V2.set(0, 1.4, 0)), 46, 0.2);
        else if (t < 60) C(PL(-0.6, -16.5, 0.8), PL(0, 2, 4.5), 58);
        else if (t < 66) C(V.copy(KP).add(V2.set(-3.4, 1.4, -4.6)), new THREE.Vector3().copy(KP).lerp(GH, 0.4), 60, 0.3);
        else if (t < 70.4) C(PL(-4.2, -2, 6), new THREE.Vector3().copy(GH), 60, 0.3);
        else if (t < 72.2) C(V.copy(KP).add(V2.set(1.2, 0.4, -1.6)), new THREE.Vector3().copy(KP).add(new THREE.Vector3(0, 1.4, 0)), 44);
        else if (t < 76.4) C(PL(-6, -9, 2.4), PL(0, 2, 4), 60, 0.4);
        else if (t < 80.4) C(PL(1.6, -9.5, 1.0), PL(0, 5.2, 7.6), 58);
        else if (t < 84.6) C(PL(-1.2, -1.2, 5.4), PL(0.2, 4.6, 7.6), 52);
        else { const u = easeInOut(seg(t, 84.6, 88)); C(PL(0.4, -8.6 - u * 2, 1.2 + u), PL(0, 2, 4 + u), 56); }
        // ---- tela
        if (t < 5.3) F.stage.fx.uVignette.value = 1.4;
        const wf = pulse(t, 53.4, 54.4, 0.2) * 0.1, rf = pulse(t, 23.6, 24.2, 0.05) * 0.4 + pulse(t, 41.2, 42, 0.1) * 0.5;
        if (rf > 0.001) F.stage.flash(1, 0.45, 0.1, rf); else F.stage.flash(0.8, 0.9, 1, wf);
        if (t >= 86 && t < 88.8) F.stage.fx.uFreeze.value = 0.35;
        if (t >= 88.8) F.stage.flash(0, 0, 0, sseg(t, 88.8, 89.3));
        F.end(T);
      },
    };
  },
};
