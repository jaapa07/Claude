import * as THREE from 'three';
import { seg, sseg, lerp, pulse, easeIn, easeInOut } from '../timeline/util.js';
import { NeonCity, TEMPLE } from '../environments/neon_city.js';
import { LowerCity, LOW } from '../environments/lower_city.js';
import { Rain } from '../particles/particles.js';
import { makeKaitoM, makeYume, makeKagetsu, makeGoda, makeSora, makeDevorado, makeCivilian, makeWhiteMask } from '../characters/mascara_cast.js';
import { makeKatana } from '../characters/cast.js';
import { makeMaskProp } from '../characters/masks.js';
import { seiza } from '../characters/people.js';
import { composeFrom } from '../audio/score.js';

// MÁSCARA EM BRANCO · EP. 10 — "O Último Rosto" (final da temporada)
// 0–5.3 gancho (a cidade ou o irmão) · 5.3–21 Sora e Kagetsu: não odeie · 21–38 a máscara em branco e a onda de luz
// 38–54 o gigante cai, Sora é salvo, Gōda de joelhos · 54–66 Kagetsu encontra paz · 66–80 amanhecer no telhado
// 80–90 epílogo: outra máscara em branco desperta no beco
const V = new THREE.Vector3(), V2 = new THREE.Vector3(), V3 = new THREE.Vector3();
const PL = (x, z, y = 0) => new THREE.Vector3(TEMPLE.x + x, TEMPLE.y + 0.3 + y, TEMPLE.z + z);
const L = (x, y, z) => new THREE.Vector3(LOW.x + x, LOW.y + y, LOW.z + z);
const look = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const GIANT = PL(0, 5.2), G_SC = 2.4, KP0 = PL(0, -5.4), CATCH = PL(0, 2.2), WAVE = 28.4, WSPD = 16;
const DEVP = [PL(-6, -3), PL(6.5, -1), PL(4, -9.5)];
const MARKS = ['gold', 'fox', 'tiger'];

export const score = {
  compose(S2) {
    composeFrom(S2, { root: 92, bpm: 84, theme: [[0, 0, 1], [1, 3, 0.5], [1.5, 7, 1.5], [3, 5, 0.5], [3.5, 3, 1], [4.5, 2, 0.5], [5, 0, 2]], themes: [[28.4, 0.22, 0], [66, 0.2, 7], [76, 0.16, 0]],
      sections: [
        { t0: 0, t1: 5.3, chord: [0, 1, 5, 8], strings: 1.5, choir: 1.4, taiko: 'X...X.x.', e: 1.15 },
        { t0: 5.3, t1: 21, chord: [0, 3, 7, 10], strings: 0.7, choir: 0.5, e: 0.5 },
        { t0: 21, t1: 28.4, chord: [3, 7, 10, 14], strings: 1.0, choir: 1.0, harp: true, pattern: [0, 2, 1, 3], e: 0.8 },
        { t0: 28.4, t1: 38, chord: [5, 9, 12, 16], strings: 1.6, choir: 1.6, koto: true, fast: true, e: 1.3 },
        { t0: 38, t1: 45, chord: [0, 1, 5, 8], strings: 1.3, choir: 1.2, taiko: 'X.x.X...', e: 1.05 },
        { t0: 45, t1: 54, chord: [0, 3, 7, 10], strings: 0.6, e: 0.45 },
        { t0: 54, t1: 66, chord: [3, 7, 10, 14], strings: 0.9, choir: 0.8, harp: true, pattern: [0, 1, 2, 3, 2, 1], e: 0.7 },
        { t0: 66, t1: 80, chord: [5, 9, 12, 16], koto: true, harp: true, pattern: [0, 2, 1, 3, 2, 1], strings: 0.8, e: 0.65 },
        { t0: 80, t1: 90, chord: [0, 1, 6, 9], strings: 0.9, choir: 0.6, e: 0.6 },
      ] });
  },
  cues: [
    [0, 'boom', 1, 30, 3], [0.2, 'rumble', 3, 0.5], [3.2, 'shimmer', 1, 0.15, 900, 16], [4.6, 'riser', 0.7, 0.3],
    [13.4, 'bed', 7, 0.04, 'lowpass', 400, 0.8, 0], [20.6, 'clash', 0.3],
    [22, 'riser', 6.4, 0.4], [26, 'shimmer', 2.4, 0.2, 700, 30], [28.4, 'boom', 1, 24, 4], [28.4, 'shimmer', 3, 0.35, 500, 50], [28.6, 'bell', 523, 0.25, 5], [29, 'whoosh', 1.4, 0.6, 200, 3000, 0],
    ...[0, 1, 2].map((i) => [30.2 + i * 0.6, 'bell', 660 + i * 110, 0.12, 2.4]), [29.4, 'whale', 46, 2.4, 0.5],
    [39.6, 'rumble', 4, 0.6], [40.6, 'shatter', 1.4, 0.4, 40], [41, 'whale', 40, 2.6, 0.5], [41.2, 'whoosh', 1, 0.5, 2400, 200, 0], [42.2, 'boom', 0.6, 50, 1.4], [44.6, 'shatter', 0.4, 0.2, 10],
    [59.6, 'shimmer', 3.4, 0.25, 600, 40], ...[...Array(8)].map((_, i) => [60 + i * 0.35, 'bell', 880 + (i % 4) * 110, 0.05, 1.6]), [63.4, 'bell', 523, 0.12, 3],
    [80, 'bed', 10, 0.06, 'highpass', 1200, 0.6, 0], [81.2, 'heart', 0.4], [81.2, 'shimmer', 1.2, 0.1, 300, 10], [85.6, 'heart', 0.45], [87.4, 'boom', 0.8, 30, 3], [87.4, 'riser', 1.2, 0.3],
  ],
};

export default {
  build(F) {
    const cam = F.cam;
    const city = new NeonCity(); F.addSet(city.group);
    const low = new LowerCity(); F.addSet(low.group);
    const rain = new Rain(3000, 47); F.addSet(rain.mesh);
    const RF = city.roofs['0,1'], RFy = RF.y, RFz = RF.z + RF.d / 2, RX = RF.x;
    const waveM = new THREE.MeshBasicMaterial({ color: 0xeaf6ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
    const waves = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 96), waveM.clone()); m.rotation.x = -Math.PI / 2; F.addSet(m); return m; });
    const aura = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: 0x4ab0ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); F.addSet(aura);
    const kaito = F.addActor(makeKaitoM(MARKS)), yume = F.addActor(makeYume()), kage = F.addActor(makeKagetsu()), goda = F.addActor(makeGoda()), sora = F.addActor(makeSora()), white = F.addActor(makeWhiteMask());
    const giant = F.addActor(makeDevorado('hollow', 33)); giant.crackMat.emissive.setHex(0xffb020);
    const devs = DEVP.map((_, i) => F.addActor(makeDevorado(i === 1 ? 'tiger' : 'hollow', 40 + i)));
    const humans = DEVP.map((_, i) => F.addActor(makeCivilian(i + 11)));
    const crowd = [0, 1, 2, 3, 4, 5].map((i) => F.addActor(makeCivilian(i + 2)));
    const blade = makeKatana({ rune: 0x6ac8ff }); blade.rotation.x = Math.PI / 2; kaito.j.handR.add(blade);
    const giantL = new THREE.PointLight(0xffa020, 0, 30, 1.4); F.addSet(giantL);
    const dawnL = new THREE.PointLight(0xffc890, 0, 40, 1.2); F.addSet(dawnL);
    const godaMask = makeMaskProp({ kind: 'goda', seed: 81, crack: 1 }); F.addSet(godaMask.group);
    const omen = makeMaskProp({ kind: 'blank', seed: 77 }); F.addSet(omen.group);
    omen.group.children[1].material.color.setHex(0xff2a1a);
    const gold = new THREE.Color(0xffb020), pale = new THREE.Color(0xdff0ff);

    return {
      update(T) {
        const t = T; F.begin(T);
        const plaza = t < 66, roof = t >= 66 && t < 80, alley = t >= 80;
        // ---- cenário
        if (plaza) { F.atmo.apply('neon', t < 54 ? 'storm' : 'morning', t < 54 ? 0.5 * (1 - sseg(t, 30, 40)) : sseg(t, 54, 66) * 0.85, T, PL(0, 0)); city.update(T, 1); }
        else if (roof) { F.atmo.apply('morning', null, 0, T, V.set(RX, RFy, RFz)); city.update(T, 0.3); }
        else { F.atmo.apply('neon', null, 0, T, L(0, 2, 6)); F.atmo.scene.fog.density = 0.02; low.update(T); }
        city.group.visible = !alley; low.group.visible = alley;
        rain.u.uBox.value.set(18, 14, 18); rain.update(T, T, F.ahead(6), alley ? 0.9 : 0, 0); rain.mesh.visible = alley;
        F.fill.intensity = alley ? 2.4 : 3.0;
        dawnL.intensity = plaza ? 30 * sseg(t, 54, 66) : 0; dawnL.position.copy(PL(-6, 14, 10));
        // ---- elenco
        const all = [kaito, yume, kage, goda, sora, white, giant, ...devs, ...humans, ...crowd];
        F.show(...all); for (const a of all) { a.idle(T); a.root.visible = false; }
        const P = (a, p, ry) => { a.root.visible = true; a.place(p.x, p.y, p.z, ry); };
        kaito.fireEyes(0); kage.setGhost(0, T); blade.visible = false; aura.visible = false; giantL.intensity = 0;
        kaito.mask.wear('face'); kaito.mask.eyes(0); kaito.mask.set({ marks: t >= 63.4 ? [...MARKS, 'wave'] : MARKS, crack: 0.45 * (1 - sseg(t, WAVE - 1, WAVE + 0.6)) });
        sora.mask.wear('face'); sora.mask.glow(0.6); sora.mask.set({ crack: 0.8 }); yume.mask.wear('face'); yume.mask.glow(0.3); goda.mask.wear('off');
        godaMask.group.visible = false; omen.group.visible = false; waves.forEach((w) => (w.visible = false));
        const wr = (t - WAVE) * WSPD; // raio da onda
        if (plaza) {
          // ---- gigante e Sora na mão
          const gone = sseg(t, 40.4, 43);
          let sp = null;
          if (t < 43) {
            P(giant, GIANT, Math.PI); giant.root.scale.setScalar(G_SC); giant.beast(0.3); giant.dissolve(gone); giant.mask.eyes(2 * (1 - gone), 0xffa020); giant.mask.glow(1.8);
            const hit = sseg(t, WAVE + 10.6 / WSPD, WAVE + 1.4);
            giant.crackMat.emissive.copy(gold).lerp(pale, hit); giant.crackMat.emissiveIntensity = 2.4 + 2 * pulse(t, 29, 31, 0.4);
            giant.set('armR', -2.4, 0, -0.3, 1 - sseg(t, 40.4, 41.2) * 0.4); giant.set('foreR', -0.6, 0, 0, 1);
            if (t >= 29) { const w = Math.sin(T * 5) * 0.2 * hit; giant.set('spine', -0.25 * hit + w, 0, w, 1); giant.set('head', 0.5 * hit, 0, 0, 1); }
            giantL.position.copy(GIANT).add(V.set(0, 4, -1)); giantL.intensity = 40 * (1 - gone);
            if (t < 41.2) { giant.root.updateMatrixWorld(true); giant.j.handR.getWorldPosition(V3); sp = V3.clone().add(V.set(0, -1.1, 0)); }
            if (t >= 40.4 && t < 43) F.gold[0].set(V.copy(GIANT).add(V2.set(0, 3.5, 0)), t - 40.4, [2.4, 3.2, 2.4]);
          }
          // Sora: preso → cai → aparado → sentado ao lado do irmão
          if (sp) { P(sora, sp, Math.PI); sora.set('armL', -0.6, 0, 0.8, 1); sora.set('armR', -0.6, 0, -0.8, 1); sora.set('legL', 0.4, 0, 0.1, 1); sora.set('legR', -0.3, 0, -0.1, 1); sora.face({ brow: 0.6 }); }
          else if (t < 42.2) { const u = easeIn(seg(t, 41.2, 42.2)), top = PL(0.4, 3.6, 7.4), p = top.clone().lerp(V.copy(CATCH).add(V2.set(0, 0.4, 0.35)), u); P(sora, p, Math.PI); sora.set('armL', -2.6, 0, 0.4, 1); sora.set('armR', -2.6, 0, -0.4, 1); }
          else if (t < 54) { P(sora, V.copy(CATCH).add(V2.set(0, 0, 0.35)), Math.PI); sora.hug(1 - sseg(t, 47, 48)); sora.mask.wear(t >= 46 ? 'side' : 'face'); }
          else { const p = PL(-0.9, 2.0); P(sora, p, look(p, PL(0, 3.4))); seiza(sora, 1); sora.mask.wear('side'); }
          // ---- Kaito
          let kp = KP0.clone(), kr = 0;
          if (t < 21) { blade.visible = true; kaito.guard(1 - sseg(t, 18, 20.6)); if (t >= 18) kaito.set('armR', 0.2, 0, 0, sseg(t, 18, 20.6)); aura.visible = true; }
          if (t >= 20.6) blade.visible = t < 21.2;
          if (t >= 21 && t < 40.4) { kaito.set('armL', -0.4, 0, 0.5, sseg(t, 22, 24)); kaito.set('armR', -0.4, 0, -0.5, sseg(t, 22, 24)); kaito.set('head', -0.25, 0, 0, sseg(t, 26, 28.2)); }
          if (t >= 40.4) { const u = sseg(t, 40.4, 41.6); kp = KP0.clone().lerp(CATCH, u); if (u > 0 && u < 1) kaito.walk(T * 3, 1, 1); if (t >= 42 && t < 54) kaito.hug(1 - sseg(t, 47, 48)); }
          if (t >= 54) { kp = CATCH.clone(); if (t >= 61.6) kaito.reach(sseg(t, 61.6, 62.4) * (1 - sseg(t, 64.6, 65.6)), 'R'), kaito.set('head', 0.35, 0, 0, sseg(t, 60, 61)); }
          kaito.mask.wear(t >= 47 ? 'side' : 'face');
          const shine = sseg(t, 22, 28.2) * (1 - sseg(t, 31, 36)); kaito.mask.glow(0.4 + 4 * shine + 1.4 * pulse(t, 63.2, 65.4, 0.4)); kaito.mask.eyes(1.6 * (t < 21 ? 1 : shine), t < 21 ? 0x6ac8ff : 0xffffff);
          P(kaito, kp, kr);
          if (aura.visible || shine > 0.01) { aura.visible = true; aura.position.copy(kp).add(V.set(0, 1.0, 0)); aura.scale.set(0.9, 1.3, 0.9).multiplyScalar(1 + 0.05 * Math.sin(T * 9) + shine * 0.5); aura.material.opacity = 0.06 + 0.08 * shine; aura.material.color.setHex(shine > 0.3 ? 0xdff0ff : 0x4ab0ff); }
          // ---- onda de luz
          if (t >= WAVE && t < WAVE + 4.4) waves.forEach((w, i) => { const r = Math.max(0.1, wr - i * 3); w.visible = true; w.position.copy(KP0).add(V.set(0, 0.08 + i * 0.6, 0)); w.scale.setScalar(r); w.material.opacity = (1 - seg(t, WAVE, WAVE + 4.4)) * (i ? 0.5 : 1); });
          // ---- Devorados → pessoas
          devs.forEach((d, i) => { if (t < 22 || t >= 46) return; const reach = WAVE + DEVP[i].distanceTo(KP0) / WSPD, k = sseg(t, reach, reach + 1.8), p = DEVP[i]; const ry = look(p, KP0);
            if (k < 1) { P(d, p, ry); d.beast(1); d.dissolve(k); d.mask.eyes(1.6 * (1 - k)); d.light.intensity = 1.6 * (1 - k); d.crackMat.emissive.copy(new THREE.Color(0xff2a10)).lerp(pale, k); }
            if (k > 0) { const h = humans[i]; P(h, p, ry); seiza(h, 1); h.dissolve(1 - k); h.mask.wear('off'); if (t >= reach + 2.4) h.set('head', 0.3, 0, 0, 1); }
            if (k > 0 && k < 1) F.blue[i % 2].set(V.copy(p).add(V2.set(0, 1, 0)), t - reach, [0.4, 0.8, 0.4]); });
          // ---- Gōda humano de joelhos
          if (t >= 42.6 && t < 54) { const gp = PL(0, 5.0); P(goda, gp, Math.PI); goda.kneel(1); goda.dissolve(1 - sseg(t, 42.6, 43.6)); goda.set('head', 0.45, 0, 0, sseg(t, 47.4, 49)); goda.mask.wear(t < 44.6 ? 'face' : 'off'); goda.mask.set({ crack: 1 }); goda.mask.glow(0.2);
            if (t >= 44.6) { godaMask.group.visible = true; const u = easeIn(seg(t, 44.6, 45.2)); godaMask.group.position.copy(gp).add(V.set(0.1, lerp(1.0, 0.06, u), lerp(-0.25, -0.7, u))); godaMask.group.rotation.set(-Math.PI / 2 * u, 0.4 * u, 0); } }
          // ---- Yume
          if (t >= 30 && t < 54) { let yp = PL(-7, -8), yr = look(yp, DEVP[0]); if (t >= 48) { const u = sseg(t, 48, 50.4); yp = yp.lerp(PL(-0.8, 4.4), u); yr = look(yp, PL(0, 5)); if (u < 1) yume.walk(T * 2.4, 1, 0); else yume.reach(sseg(t, 51.4, 52.2) * 0.7, 'L'); } P(yume, yp, yr); }
          if (t >= 54) { const yp = PL(0.9, 2.0); P(yume, yp, look(yp, PL(0, 3.4))); seiza(yume, 1); }
          // ---- multidão volta
          crowd.forEach((c, i) => { if (t < 44) return; const a = -0.9 + i * 0.36, p = PL(Math.sin(a) * 9, 5 - Math.cos(a) * 9 * -1 - 9); const w = sseg(t, 44 + i * 0.3, 47 + i * 0.3); const from = p.clone().add(V.set(Math.sin(a) * 6, 0, -6)); const q = from.lerp(p, w); P(c, q, look(q, PL(0, 4))); if (w < 1) c.walk(T * 2 + i, 1, 0); c.mask.wear('side'); });
          // ---- Kagetsu
          if (t >= 13 && t < 21) { const gp = V.copy(KP0).add(V2.set(0.95, 0, -0.4)); P(kage, gp, 0.2); kage.setGhost(0.75 * pulse(t, 13, 21, 0.6), T); kage.look(-0.5, 0, 1); }
          if (t >= 54.4 && t < 63) { const gp = PL(0, 3.5), fade = 1 - sseg(t, 59.8, 62.6); P(kage, gp, Math.PI); kage.setGhost(0.85 * sseg(t, 54.4, 55.4) * fade, T); kage.set('head', -0.2, 0, 0, 1);
            if (t >= 59.4) kage.set('armR', -1.2, 0, 0, pulse(t, 59.4, 61.6, 0.4));
            if (t >= 59.8) for (let k = 0; k < 2; k++) { F.blue[k].u.uGain.value = 0.9; F.blue[k].set(V.copy(gp).add(V2.set(0, 1 + k * 0.6 + (t - 59.8) * 1.2, 0)), (t - 59.8 - k * 0.3 + 3) % 3, [0.5, 1.6, 0.5]); } }
        }
        // =========== TELHADO AO AMANHECER ===========
        if (roof) {
          const R = (dx) => new THREE.Vector3(RX + dx, RFy, RFz - 0.45);
          P(sora, R(-0.85), 0); seiza(sora, 1); sora.mask.wear('side'); sora.mask.set({ crack: 0.8 });
          P(kaito, R(0), 0); seiza(kaito, 1); kaito.mask.wear('side'); kaito.mask.glow(0.6);
          P(yume, R(0.85), 0); seiza(yume, 1); yume.mask.wear('side');
          if (t >= 69 && t < 71) sora.look(0.6, 0, 1); if (t >= 71.4 && t < 75) kaito.look(-0.5, 0, sseg(t, 71.2, 71.8));
          if (t >= 75.5) { sora.set('armR', -0.5, 0, -0.9, sseg(t, 75.5, 76.4)); kaito.set('armL', -0.5, 0, 0.9, sseg(t, 75.5, 76.4)); }
          sora.face({ mouth: t >= 74.6 ? 0.3 : 0 }); kaito.face({ mouth: t >= 75 ? 0.3 : 0 });
        }
        // =========== BECO: EPÍLOGO ===========
        if (alley) {
          omen.group.visible = true; const mp = L(0.2, 0.03, 5.4);
          omen.eyes(sseg(t, 81.2, 82)); omen.glow((0.3 + 0.6 * sseg(t, 81.2, 82)) * (1 - 0.8 * sseg(t, 85.6, 86.2)));
          const wk = sseg(t, 82, 84.6), wp = L(0.2, 0, 9.5).lerp(L(0.2, 0, 6.0), wk); P(white, wp, Math.PI); if (wk > 0 && wk < 1) white.walk(T * 1.8, 1, 0);
          white.mask.wear('face'); white.mask.glow(0.5 + 0.7 * sseg(t, 87.2, 87.8)); white.light.intensity = 0.25;
          if (t >= 84.6) white.kneel(sseg(t, 84.6, 85.4) * (1 - sseg(t, 86.2, 87.2)));
          if (t >= 85.2) white.reach(sseg(t, 85.2, 85.8), 'R');
          if (t >= 86.2) white.set('armR', -1.9, 0, -0.1, sseg(t, 86.2, 87.2));
          if (t >= 85.8) { white.root.updateMatrixWorld(true); white.j.handR.getWorldPosition(V3); const u = sseg(t, 85.8, 86.2); omen.group.position.copy(mp).lerp(V3, u); omen.group.rotation.set(-Math.PI / 2 * (1 - u), Math.PI * u, 0); }
          else { omen.group.position.copy(mp); omen.group.rotation.set(-Math.PI / 2, 0, 0); }
        }
        // ---- bocas
        for (const [a, b] of [[3.2, 4.6], [22.2, 24.6], [26, 27.6], [61.8, 62.8], [71.4, 74.2]]) if (T >= a && T <= b) kaito.talk(T, 1);
        for (const [a, b] of [[6.6, 8.4], [9.8, 11.6], [69, 70.4]]) if (T >= a && T <= b) sora.talk(T, 0.9);
        for (const [a, b] of [[39.6, 41.0], [45.8, 49.4]]) if (T >= a && T <= b) goda.talk(T, 0.7);
        if (T >= 0.3 && T <= 2.8 && giant.root.visible) giant.talk(T, 0.8);
        for (const [a, b] of [[33.2, 35.6], [50.8, 52.2]]) if (T >= a && T <= b) yume.talk(T, 0.8);
        for (const [a, b] of [[13.4, 16.6], [17.4, 19.2], [55.4, 58.4], [59.4, 60.4]]) if (T >= a && T <= b) kage.talk(T, 0.5);
        if (T >= 82.4 && T <= 85) white.talk(T, 0.4);
        // ---- câmera
        const C = (p, l, fov, shake = 0) => { cam.p.copy(p); cam.l.copy(l); cam.fov = fov; cam.shake = shake; };
        const KH = V2.copy(kaito.root.position).add(new THREE.Vector3(0, 1.45, 0)).clone();
        const SH = sora.root.position.clone().add(new THREE.Vector3(0, 1.7, 0));
        if (t < 3.2) C(PL(2.6, -13, 1.4), PL(0, 4.4, 5.6), 60, 0.3);
        else if (t < 5.3) C(V.copy(KH).add(V3.set(0.7, 0.05, 1.6)), KH, 40);
        else if (t < 13.4) C(V.copy(SH).add(V3.set(1.0, 0.1, -2.6)), SH, 40, 0.1);
        else if (t < 21) C(V.copy(KP0).add(V3.set(0.4, 1.5, 3.4)), V3.copy(KP0).add(new THREE.Vector3(0.45, 1.4, 0)).clone(), 46);
        else if (t < 28.4) { const u = seg(t, 21, 28.4); C(V.copy(KH).add(V3.set(0.1, 0.05, 2.0 - u * 0.8)), KH, 38); }
        else if (t < 33) C(PL(-13, -19, 9), PL(0, -3, 0), 62, 0.3);
        else if (t < 36) C(PL(-3.9, -6.2, 1.3), PL(-6, -3, 0.7), 44);
        else if (t < 38.4) C(PL(-6.2, -5.8, 1.5), PL(-7, -8, 1.45), 40);
        else if (t < 42.2) C(PL(1.6, -9.5, 1.0), PL(0, 4.5, 5.6), 58, t > 40.4 ? 0.4 : 0.1);
        else if (t < 45.6) C(PL(2.2, 0.2, 1.4), PL(0, 2.4, 1.2), 42);
        else if (t < 50.8) C(PL(1.0, 2.2, 1.2), PL(0, 5.0, 1.1), 46);
        else if (t < 54) C(PL(-2.4, 2.2, 1.6), PL(-0.4, 5.0, 1.0), 46);
        else if (t < 59.8) C(PL(2.8, 2.9, 1.5), PL(0, 2.9, 1.5), 44);
        else if (t < 62.4) { const u = seg(t, 59.8, 62.4); C(PL(3.6, 0.6, 1.6 + u * 1.6), PL(0, 3.2, 2 + u * 2.6), 50); }
        else if (t < 66) C(V.copy(KH).add(V3.set(0.6, -0.1, 1.5)), V3.copy(KH).add(new THREE.Vector3(0, 0.3, 0)).clone(), 40);
        else if (t < 69) C(new THREE.Vector3(RX, RFy + 1.4, RFz - 4.4), new THREE.Vector3(RX, RFy + 0.4, RFz + 8), 54);
        else if (t < 71.4) C(new THREE.Vector3(RX - 0.4, RFy + 1.05, RFz + 1.8), new THREE.Vector3(RX - 0.8, RFy + 0.95, RFz - 0.45), 42);
        else if (t < 76) C(new THREE.Vector3(RX + 0.4, RFy + 1.05, RFz + 1.8), new THREE.Vector3(RX, RFy + 0.95, RFz - 0.45), 42);
        else if (t < 80) { const u = easeInOut(seg(t, 76, 80)); C(new THREE.Vector3(RX, RFy + 1.0 + u, RFz + 3.4 + u * 3), new THREE.Vector3(RX, RFy + 0.6, RFz - 0.4), 50); }
        else if (t < 83) C(L(0.9, 0.4, 6.4), L(0.2, 0.05, 5.4), 40);
        else if (t < 86) C(L(1.4, 0.8, 3.4), L(0.2, 0.7, 6.4), 44);
        else C(L(0.5, 1.5, 3.2), L(0.2, 1.45, 6.0), 40);
        // ---- tela
        if (t < 5.3) F.stage.fx.uVignette.value = 1.4;
        const wf = pulse(t, WAVE - 0.1, WAVE + 1.2, 0.15) * 0.15 + pulse(t, 40.6, 41.6, 0.2) * 0.15;
        if (alley) F.stage.fx.uSat.value = 0.7;
        if (t >= 88.8) F.stage.flash(0, 0, 0, sseg(t, 88.8, 89.3)); else if (t >= 79.2 && t < 80.4) F.stage.flash(0, 0, 0, pulse(t, 79.2, 80.4, 0.5)); else F.stage.flash(1, 1, 1, wf);
        F.end(T);
      },
    };
  },
};
