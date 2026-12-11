import * as THREE from 'three';
import { seg, sseg, lerp, pulse, easeInOut } from '../timeline/util.js';
import { std, sbox } from '../environments/neon_city.js';
import { LowerCity, LOW, TOWER } from '../environments/lower_city.js';
import { SilenceTower, STIN, WALK } from '../environments/silence_tower.js';
import { makeKaitoM, makeYume, makeKagetsu, makeGoda, makeGuard, makeDevorado } from '../characters/mascara_cast.js';
import { composeFrom } from '../audio/score.js';

// MÁSCARA EM BRANCO · EP. 7 — "A Torre do Silêncio"
// 0–5.3 gancho (o exército abre os olhos) · 5.3–16 o fim do beco e a base da torre · 16–30 a passarela e o Jin
// 30–44 o plano de Gōda · 44–62 Sora e a 3ª marca · 62–74 Gōda volta · 74–90 as correntes quebram e Sora salta
const V = new THREE.Vector3(), V2 = new THREE.Vector3();
const S = (x, y, z) => new THREE.Vector3(STIN.x + x, STIN.y + y, STIN.z + z);
const L = (x, y, z) => new THREE.Vector3(LOW.x + x, LOW.y + y, LOW.z + z);
const TW = (x, y, z) => new THREE.Vector3(TOWER.x + x, TOWER.y + y, TOWER.z + z);
const R = (th, r, y = WALK) => S(Math.sin(th) * r, y, Math.cos(th) * r);
const faceC = (p) => Math.atan2(STIN.x - p.x, STIN.z - p.z);                       // olhar para o centro do poço
const HP = Math.PI / 2;

export const score = {
  compose(S2) {
    composeFrom(S2, { root: 90, bpm: 80, theme: [[0, 0, 1], [1, 3, 0.5], [1.5, 7, 1.5], [3, 5, 0.5], [3.5, 3, 1], [4.5, 2, 0.5], [5, 0, 2]], themes: [[47, 0.12, 0], [54.4, 0.16, 0]],
      sections: [
        { t0: 0, t1: 5.3, chord: [0, 1, 5, 8], strings: 1.5, choir: 1.4, taiko: 'X...X.x.', e: 1.15 },
        { t0: 5.3, t1: 16, chord: [0, 3, 7, 10], strings: 0.8, choir: 0.6, taiko: 'X.......', e: 0.6 },
        { t0: 16, t1: 30, chord: [0, 3, 6, 9], strings: 0.5, e: 0.35 },
        { t0: 30, t1: 44, chord: [0, 1, 5, 8], strings: 0.9, choir: 0.6, e: 0.55 },
        { t0: 44, t1: 53.6, chord: [3, 7, 10, 14], harp: true, pattern: [0, 2, 1, 3], strings: 0.8, e: 0.5 },
        { t0: 53.6, t1: 62, chord: [5, 9, 12, 16], harp: true, pattern: [0, 1, 2, 3], strings: 1.2, choir: 1.2, e: 0.8 },
        { t0: 62, t1: 74, chord: [0, 1, 5, 8], strings: 1.0, taiko: 'X...X...', e: 0.8 },
        { t0: 74, t1: 90, chord: [0, 1, 6, 9], strings: 1.6, choir: 1.6, taiko: 'XxX.XxXx', e: 1.25 },
      ] });
  },
  cues: [
    [0, 'boom', 1, 30, 3.6], [0.05, 'bed', 5.2, 0.06, 'lowpass', 300, 0.8, 0], ...[...Array(10)].map((_, i) => [0.4 + i * 0.38, 'bell', 220 + i * 18, 0.05, 0.4]), [3.8, 'whale', 50, 2, 0.5], [3.9, 'boom', 0.8, 34, 2.2],
    [5.3, 'bed', 10.7, 0.05, 'lowpass', 500, 0.6, 0], [10.6, 'rumble', 3, 0.25], ...[...Array(6)].map((_, i) => [14 + i * 0.35, 'step', 0.12, 130]), [15.8, 'whoosh', 0.4, 0.2, 200, 900, 0],
    [16, 'bed', 28, 0.06, 'lowpass', 260, 0.8, 0], ...[...Array(8)].map((_, i) => [16.2 + i * 0.5, 'step', 0.08, 160]), [19.6, 'whale', 46, 2.2, 0.25], [24.6, 'heart', 0.3], [25.8, 'heart', 0.32],
    ...[...Array(5)].map((_, i) => [42.8 + i * 0.4, 'step', 0.14, 120]), [44.2, 'whoosh', 0.6, 0.3, 400, 2600, 0], [44.6, 'shimmer', 1, 0.12, 900, 14], [45.6, 'boom', 0.5, 60, 1], [45.6, 'step', 0.3, 90],
    [48.4, 'whale', 44, 1.6, 0.35], [53.4, 'shimmer', 2.4, 0.2, 800, 26], [54.4, 'bell', 523, 0.2, 3], [54.4, 'boom', 0.6, 40, 2.4],
    [62.2, 'boom', 0.7, 32, 2.6], ...[...Array(6)].map((_, i) => [62.4 + i * 0.5, 'step', 0.14, 120]), [69.4, 'riser', 4.6, 0.3],
    [74.4, 'boom', 0.8, 30, 3], [75.4, 'rumble', 1.2, 0.4], [75.8, 'shatter', 1.4, 0.4, 30], [75.8, 'clash', 0.7], [76.2, 'whale', 56, 2.6, 0.55], [76.3, 'boom', 1, 24, 4],
    ...[...Array(10)].map((_, i) => [78 + i * 0.8, 'bell', 196 + i * 14, 0.06, 0.4]), [83.6, 'heart', 0.45], [84.6, 'heart', 0.5], [85.6, 'riser', 0.8, 0.4], [86.4, 'whoosh', 0.6, 0.5, 300, 2400, 0], [87.2, 'boom', 1, 28, 3.6], [87.2, 'shimmer', 1.6, 0.2, 500, 20],
  ],
};

export default {
  build(F) {
    const cam = F.cam;
    const low = new LowerCity(); F.addSet(low.group);
    const st = new SilenceTower(); F.addSet(st.group);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 160).rotateX(-Math.PI / 2), std(0x0e0e12, { roughness: 0.3, metalness: 0.4 })); ground.position.copy(TOWER).add(V.set(0, 0.01, 40)); F.addSet(ground);
    const base = new THREE.Group(); base.position.copy(TOWER); F.addSet(base);
    const red = std(0x000000, { emissive: 0xff2a1a, emissiveIntensity: 2.6 });
    sbox(base, std(0x050506), 1.4, 2.6, 0.1, 0, 1.3, 11.02, false); sbox(base, red, 1.6, 0.08, 0.12, 0, 2.66, 11.04, false); sbox(base, red, 0.08, 2.6, 0.12, -0.78, 1.3, 11.04, false); sbox(base, red, 0.08, 2.6, 0.12, 0.78, 1.3, 11.04, false);
    for (const [x, z, s] of [[-6, 16, 1.2], [5, 19, 0.8], [8, 14, 1.4], [-9, 22, 1], [3, 26, 0.7]]) sbox(base, std(0x18171c, { roughness: 0.9 }), s * 1.6, s, s * 1.2, x, s / 2, z);
    for (const y of [6, 14, 22]) sbox(base, red, 22.4, 0.35, 22.4, 0, y, 0, false);
    const doorL = new THREE.PointLight(0xff3a1a, 14, 16, 1.4); doorL.position.set(0, 2, 12.2); base.add(doorL);
    // correntes do tigre
    const chainM = new THREE.MeshBasicMaterial({ color: 0xffc860, toneMapped: false });
    const chains = [...Array(6)].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 6).translate(0, 0.5, 0), chainM); F.addSet(m); return m; });
    const ringM = new THREE.MeshBasicMaterial({ color: 0x6ac8ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
    const rings = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.46, 36).rotateX(-Math.PI / 2), ringM.clone()); F.addSet(m); return m; });
    const kaito = F.addActor(makeKaitoM(['gold', 'fox'])), yume = F.addActor(makeYume()), kage = F.addActor(makeKagetsu()), goda = F.addActor(makeGoda());
    const sora = F.addActor(makeDevorado('tiger', 9)), jin = F.addActor(makeDevorado('hollow', 14)), dv2 = F.addActor(makeDevorado('hollow', 15));
    const guards = [0, 1].map((i) => F.addActor(makeGuard(i + 3)));
    const JIN = R(-0.98, 14.0), DV2 = R(-HP + 0.3, 14.0);
    const SP = S(0, 0.6, 0);

    return {
      update(T) {
        const t = T; F.begin(T);
        const outside = t >= 5.3 && t < 16, alley = t < 10.6;
        // ---- cenário e atmosfera
        if (outside) { F.atmo.apply('neon', null, 0, T, alley ? L(0, 2, -27) : TW(0, 2, 14)); F.atmo.scene.fog.density = alley ? 0.0021 : 0.0035; }
        else { F.atmo.apply('neon', null, 0, T, S(0, 6, 0)); F.atmo.scene.fog.density = 0.004; }
        low.group.visible = outside; ground.visible = base.visible = outside && !alley; if (outside) low.update(T);
        st.group.visible = !outside;
        const wake = t < 5.3 ? sseg(t, 0.3, 4.2) : t >= 76 ? 0.15 + 0.85 * sseg(t, 76, 86) : 0.04;
        if (!outside) st.update(T, { eyes: wake, beam: t >= 75.8 && t < 76.6 ? 2.5 : 1, alarm: t >= 62 ? sseg(t, 62, 63) : 0 });
        F.fill.intensity = outside ? 2.2 : 2.6;
        // ---- elenco: esconde tudo
        const all = [kaito, yume, kage, goda, sora, jin, dv2, ...guards];
        F.show(...all); for (const a of all) { a.idle(T); a.root.visible = false; }
        const P = (a, p, ry) => { a.root.visible = true; a.place(p.x, p.y, p.z, ry); };
        kaito.fireEyes(0); kaito.mask.wear('face'); kaito.mask.glow(0.35); kaito.mask.eyes(0);
        kaito.mask.set({ marks: t >= 54.4 ? ['gold', 'fox', 'tiger'] : ['gold', 'fox'], crack: 0.45 });
        yume.mask.wear('face'); yume.mask.glow(0.3); kage.setGhost(0, T);
        goda.mask.wear('face'); goda.mask.glow(0.7);
        for (const g of guards) { g.mask.glow(1.2); g.spear.visible = true; g.spear.rotation.set(0.1, 0, 0); }
        // ---- os Devorados acorrentados da passarela
        if (!outside) for (const [d, p, k] of [[jin, JIN, 0], [dv2, DV2, 1]]) { P(d, p, faceC(p)); d.beast(1); d.kneel(0.6); d.set('armL', -2.4, 0, 0.9, 1); d.set('armR', -2.4, 0, -0.9, 1); d.mask.eyes(t >= 76 ? 1.6 : 0.25); d.mask.glow(t >= 76 ? 1.4 : 0.4); d.light.intensity = t >= 76 ? 1.2 : 0.3; }
        // ---- Sora no pedestal
        const broke = t >= 75.8;
        if (!outside) {
          let sp = SP.clone(), sry = 0;                                                            // olha para +z por padrão
          const kp0 = S(-1.7, 0.6, 1.05); if (t >= 46) sry = Math.atan2(kp0.x - sp.x, kp0.z - sp.z);
          sora.root.visible = true; sora.beast(1);
          sora.mask.eyes(t < 5.3 ? 0.4 + 1.6 * sseg(t, 4.0, 4.4) : t >= 75.4 ? 2 : 0.5); sora.mask.glow(t >= 75.4 ? 1.6 : 0.6); sora.light.intensity = t >= 75.4 ? 2.4 : 0.6;
          if (t < 5.3) { const roar = pulse(t, 4.2, 5.3, 0.2); sora.set('head', -0.9, 0, 0, roar); }
          if (t >= 46 && t < 75.4) { sora.kneel(0.5); const paw = sseg(t, 53.0, 54.0) * (1 - sseg(t, 57.6, 58.6)); sora.reach(paw * 0.8, 'R'); sora.set('head', 0.15 * paw, 0, 0, 1); if (t >= 47.6 && t < 52) sora.set('head', -0.3, 0, 0, pulse(t, 48.2, 49.6, 0.3)); }
          if (t >= 75.8) { const up = sseg(t, 75.8, 76.6), roar = pulse(t, 76.2, 78.6, 0.3); sora.beast(1 - 0.5 * up); sora.set('head', -0.9, 0, 0, roar); sora.set('armL', -2.4, 0, 0.7, roar); sora.set('armR', -2.4, 0, -0.7, roar);
            const adv = sseg(t, 78.8, 86.0); sp.lerp(S(-1.15, 0.6, 0.7), adv); if (adv > 0 && adv < 1) sora.walk(T * 1.0, 1, 0);
            if (t >= 86.4) { const j = sseg(t, 86.4, 87.2); sp.lerp(S(-3.6, 0, 2.3), j).add(V.set(0, 2.2 * Math.sin(Math.PI * Math.min(j, 0.92)), 0)); sora.beast(0.2); sora.set('armL', -2.8, 0, 0.5, 1); sora.set('armR', -2.8, 0, -0.5, 1); sora.set('legL', -0.9, 0, 0, j); sora.set('legR', 0.4, 0, 0, j); } }
          P(sora, sp, sry);
          if (t >= 75.8 && t < 77.4) F.blue[0].set(S(0, 1.6, 0), t - 75.8, [0.6, 0.6, 0.6]);
        }
        chains.forEach((c, k) => { c.visible = !outside && !broke; if (!c.visible) return; const a = k / 6 * Math.PI * 2 + 0.3, b = S(Math.cos(a) * 2.25, 0.6, Math.sin(a) * 2.25), tip = V2.copy(sora.root.position).add(V.set(0, 1.1, 0));
          c.position.copy(b); const d = tip.clone().sub(b); c.scale.set(1, d.length(), 1); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); });
        chainM.color.setHex(t >= 74.8 ? 0xff3a1a : 0xffc860);
        // ---- fora: o beco e a base da torre
        if (outside) {
          if (alley) { P(kaito, L(0.5, 0, -27.2), Math.PI); P(yume, L(-0.6, 0, -27.6), Math.PI); kaito.look(0, 0.5, 1); yume.look(0, 0.45, 1); if (t >= 9.6) { kaito.root.rotation.y = Math.PI - 0.6 * sseg(t, 9.6, 10.0); } }
          else { const go = sseg(t, 14.0, 15.9); P(kaito, TW(0.45, 0, lerp(15.0, 11.2, go)), Math.PI); P(yume, TW(-0.55, 0, lerp(15.6, 11.3, go)), Math.PI); kaito.look(0, 0.6 * (1 - go), 1); yume.look(0, 0.5 * (1 - go), 1); if (go > 0 && go < 1) { kaito.walk(T * 1.5, 1, 0); yume.walk(T * 1.5 + 0.5, 1, 0); }
            kaito.root.visible = yume.root.visible = go < 0.96; }
        }
        // ---- a passarela
        if (!outside && t >= 16 && t < 44.4) {
          let kp, yp, kr, yr;
          if (t < 21.4) { const u = sseg(t, 16, 20.6); kp = R(lerp(-HP, -1.08, u), lerp(14.2, 12.2, u)); yp = R(lerp(-HP - 0.08, -0.95, sseg(t, 16.3, 21.0)), lerp(14.4, 12.6, u)); kr = Math.atan2(V.copy(R(-1.08 + 0.2, 12.2)).x - kp.x, V.z - kp.z); yr = kr; if (u < 1) { kaito.walk(T * 1.2, 1, 0); yume.walk(T * 1.2 + 0.5, 1, 0); } }
          else if (t < 30) { kp = R(-1.08, 12.2); yp = R(-0.95, 12.6); kr = Math.atan2(JIN.x - kp.x, JIN.z - kp.z); yr = Math.atan2(JIN.x - yp.x, JIN.z - yp.z); if (t >= 21.6 && t < 24) yume.point(sseg(t, 21.6, 22.0) * (1 - sseg(t, 23.4, 24)), 'R', 0.2); if (t >= 24.6) yume.set('head', 0.3, 0, 0, sseg(t, 24.6, 25.2)); }
          else { const u = sseg(t, 30, 31); kp = R(-1.0, lerp(12.2, 11.05, u)); yp = R(-1.12, lerp(12.6, 11.05, u)); kr = faceC(kp); yr = faceC(yp); kaito.kneel(u); yume.kneel(u); kaito.look(0, -0.5, 1); yume.look(0, -0.5, 1); }
          P(kaito, kp, kr); P(yume, yp, yr);
          if (t >= 17.2 && t < 21) { P(kage, R(-1.12, 13.1).add(V.set(0, 0.1, 0)), faceC(R(-1.12, 13.1)) + 0.6); kage.setGhost(0.6 * pulse(t, 17.2, 21, 0.4), T); }
        }
        // ---- o salto e o tigre
        if (!outside && t >= 44.4 && t < 74.4) {
          const kp0 = R(-1.0, 11.05), land = S(-3.4, 0, 2.1), j = sseg(t, 44.4, 45.6);
          let kp = kp0.clone().lerp(land, j); kp.y += 1.8 * Math.sin(Math.PI * j); if (j < 1) kp.y = lerp(WALK, 0, j) + 1.8 * Math.sin(Math.PI * j);
          let kr = Math.atan2(SP.x - kp.x, SP.z - kp.z);
          if (t >= 46) { const w = sseg(t, 47.2, 49.6), up = sseg(t, 50.6, 51.6); kp = land.clone().lerp(S(-2.9, 0, 1.75), w).lerp(S(-1.7, 0.6, 1.05), up); if ((w > 0 && w < 1) || (up > 0 && up < 1)) kaito.walk(T * 1.2, 1, 0); }
          if (t >= 62.6) { const back = sseg(t, 70.2, 71.4); kp = S(-1.7, 0.6, 1.05).lerp(S(-3.6, 0, 2.3), back); }
          P(kaito, kp, kr); if (j < 1 && j > 0) { kaito.set('legL', -1.0, 0, 0, 1); kaito.set('legR', 0.5, 0, 0, 1); kaito.set('armL', -1.6, 0, 0.6, 1); kaito.set('armR', -1.6, 0, -0.6, 1); }
          if (t >= 51.8 && t < 62.6) { kaito.kneel(sseg(t, 51.8, 52.4)); kaito.look(0, 0.25, 1); }
          if (t >= 54.4 && t < 58) kaito.mask.glow(0.35 + 1.6 * pulse(t, 54.4, 58, 0.4));
          if (t >= 54.4 && t < 57) (F.gold[0].u.uGain.value = 0.5), F.gold[0].set(V.copy(kp).add(V2.set(0, 1.4, 0)), t - 54.4, [0.2, 0.2, 0.2]);
          if (t >= 55.4 && t < 59.4) { P(kage, S(-2.6, 0.12, 1.9), Math.atan2(SP.x - S(-2.6, 0, 1.9).x, SP.z - S(-2.6, 0, 1.9).z)); kage.setGhost(0.6 * pulse(t, 55.4, 59.4, 0.4), T); }
          // Yume continua na passarela
          const yp = R(-1.12, 11.05); P(yume, yp, faceC(yp)); yume.kneel(t < 62 ? 1 : 1 - sseg(t, 62, 62.6)); if (t >= 69.4 && t < 71.6) yume.reach(pulse(t, 69.4, 71.6, 0.3), 'R');
          rings.forEach((m, k) => { const ts = 44.6 + k * 0.4, a = seg(t, ts, ts + 0.8); m.visible = a > 0 && a < 1; if (!m.visible) return; m.position.copy(kp0).lerp(land, 0.3 + k * 0.3); m.position.y = lerp(WALK, 0, 0.3 + k * 0.3) + 1.2; m.scale.setScalar(1 + a * 1.5); m.material.opacity = (1 - a) * 0.9; });
        } else rings.forEach((m) => (m.visible = false));
        if (!outside && t >= 74.4) {
          const kp = S(-3.6, 0, 2.3); P(kaito, kp, Math.atan2(sora.root.position.x - kp.x, sora.root.position.z - kp.z)); kaito.guard(t < 80 ? 1 : 1 - sseg(t, 80, 80.6));
          if (t >= 80) { kaito.set('armL', -0.9, 0, 0.9, sseg(t, 80, 80.6)); kaito.set('armR', -0.9, 0, -0.9, sseg(t, 80, 80.6)); }
          if (t >= 86.4) { kaito.guard(sseg(t, 86.4, 86.8)); kaito.set('spine', -0.2, 0, 0, 1); }
          const yp = R(-1.12, 11.05); P(yume, yp, faceC(yp)); yume.reach(0.8, 'R');
          if (t >= 83.6) { const gp = S(-4.5, 0.12, 3.0); P(kage, gp, Math.atan2(SP.x - gp.x, SP.z - gp.z)); kage.setGhost(0.65 * sseg(t, 83.6, 84.2) * (1 - sseg(t, 86.0, 86.4)), T); }
        }
        // ---- Gōda e a Guarda
        if (!outside && t >= 29 && t < 44.6) {
          const out = sseg(t, 42.8, 44.6), gp = S(3.4, 0, 1.2).lerp(S(14.2, 0, 0.2), out); P(goda, gp, out > 0 ? HP : Math.atan2(-3.4, -1.2)); if (out > 0) goda.walk(T * 1.1, 1, 0);
          if (t >= 35.2 && t < 37.4) goda.point(pulse(t, 35.2, 37.4, 0.3), 'R', 0.5);
          guards.forEach((g, i) => { const p = (i ? S(4.9, 0, -0.6) : S(5.1, 0, 2.7)).lerp(S(14.2, 0, i ? -0.4 : 0.8), sseg(t, 43.0, 44.6)); P(g, p, out > 0 ? HP : Math.atan2(gp.x - p.x, gp.z - p.z)); if (out > 0) g.walk(T * 1.2, 1, 0); });
        }
        if (!outside && t >= 62) {
          const gp = R(HP - 0.32, 11.1); P(goda, gp, faceC(gp)); goda.look(0, -0.45, 1);
          if (t >= 74.4) goda.set('armR', -2.4, 0, 0.1, sseg(t, 74.4, 75.0) * (1 - sseg(t, 79, 80)));
          guards.forEach((g, i) => { const p = R(HP - 0.32 + (i ? 0.14 : -0.14), 11.6); P(g, p, faceC(p)); });
        }
        // ---- bocas
        for (const [a, b] of [[9.6, 11.8], [27.2, 29.2], [46.6, 48.4], [50.0, 52.4], [59.6, 61], [80.2, 82.2]]) if (T >= a && T <= b) kaito.talk(T, 1);
        for (const [a, b] of [[6.0, 8.8], [12.8, 14.2], [21.4, 23.8], [24.6, 26.0], [69.6, 70.8]]) if (T >= a && T <= b) yume.talk(T, 0.8);
        for (const [a, b] of [[17.4, 19.8], [56, 58.6], [83.8, 86.0]]) if (T >= a && T <= b) kage.talk(T, 0.5);
        for (const [a, b] of [[30.6, 34.6], [35.4, 36.8], [38.0, 41.6], [62.4, 63.4], [64.4, 68.0], [74.4, 75.8]]) if (T >= a && T <= b) goda.talk(T, 0.7);
        if (T >= 42.6 && T <= 43.4) guards[0].talk(T, 0.6);
        // ---- câmera
        const C = (p, l, fov, shake = 0) => { cam.p.copy(p); cam.l.copy(l); cam.fov = fov; cam.shake = shake; };
        const KP = kaito.root.position, SO = sora.root.position;
        if (t < 3.8) { const u = easeInOut(seg(t, 0, 3.8)); C(S(-4.5, 3 + u * 5, 6.5), S(-12, 15 + u * 8, -3), 56); }
        else if (t < 5.3) C(S(0.3, 2.1, 5.2), S(0, 2.1, 0), 44, t > 4.2 ? 0.5 : 0);
        else if (t < 10.6) { const u = seg(t, 5.3, 10.6); C(L(0.9, 1.0, -22.2 + u * 0.6), TW(0, 55 + u * 10, 0), 60); }
        else if (t < 14) C(TW(1.2, 0.5, 21.5), TW(0, 6.5, 12), 58, 0.1);
        else if (t < 16) C(TW(0.4, 1.6, 19.0), TW(0, 1.3, 11.4), 46);
        else if (t < 21.4) C(R(-0.7, 12.9, WALK + 1.7), V.copy(KP).add(V2.set(0, 1.4, 0)), 50);
        else if (t < 24.6) C(R(-1.0, 10.6, WALK + 1.5), V.copy(JIN).lerp(R(-0.95, 12.6), 0.5).add(V2.set(0, 1.3, 0)), 52);
        else if (t < 27.2) C(R(-0.86, 13.4, WALK + 1.55), yume.root.position.clone().add(V2.set(0, 1.5, 0)), 40);
        else if (t < 30.4) C(R(-0.9, 11.6, WALK + 1.6), V.copy(KP).add(V2.set(0, 1.45, 0)), 42);
        else if (t < 35.2) C(S(0.9, 1.6, 0.0), S(3.4, 1.95, 1.2), 44);
        else if (t < 38) C(R(-1.2, 12.9, WALK + 2.4), S(3.4, 0.6, 1.2), 36);
        else if (t < 42.6) { const u = seg(t, 38, 42.6); C(S(1.9 - u * 0.3, 1.75, 0.5), S(3.4, 1.95, 1.2), 42 - u * 8); }
        else if (t < 44.4) C(R(-1.2, 12.9, WALK + 2.4), S(6.0, 0.6, 0.6), 50);
        else if (t < 46) C(V.copy(KP).add(V2.set(-1.6, 0, 3.4)).setY(Math.max(STIN.y + 0.8, KP.y + 0.6)), V2.copy(KP).add(new THREE.Vector3(0, 1.0, 0)), 56, t > 45.5 ? 0.4 : 0);
        else if (t < 50) C(S(-5.4, 1.6, 4.2), S(-0.6, 1.4, 0.2), 48);
        else if (t < 53) C(S(-3.8, 1.3, -1.6), S(-1.3, 1.4, 0.8), 46);
        else if (t < 58) { const u = easeInOut(seg(t, 53, 58)); C(S(-1.2, 1.5, -2.6 + u * 0.3), S(-1.7, 1.1, 1.05), 40 - u * 6); }
        else if (t < 62.4) C(S(-4.6, 1.5, 4.2), S(-1.6, 1.4, 1.0), 44);
        else if (t < 66) C(S(-0.4, 1.4, 3.4), R(HP - 0.32, 11.1, WALK + 1.6), 24);
        else if (t < 69.6) C(R(HP - 0.32, 9.2, WALK + 2.3), V.copy(KP).add(V2.set(0, 0.8, 0)), 32);
        else if (t < 74.4) C(R(-1.12, 9.6, WALK + 1.4), V.copy(yume.root.position).add(V2.set(0, 1.0, 0)), 46);
        else if (t < 76) C(R(HP - 0.32, 10.0, WALK + 2.0), R(HP - 0.32, 11.1, WALK + 1.9), 44);
        else if (t < 80.2) C(S(-4.6, 1.0, 4.4), S(0, 2.0, 0), 56, t < 78.6 ? 0.6 : 0.15);
        else if (t < 83.8) C(S(-1.4, 1.6, 1.0), V.copy(KP).add(V2.set(0, 1.5, 0)), 44);
        else if (t < 86.4) { const u = seg(t, 83.8, 86.4); C(S(-5.4 - u * 0.8, 1.7, 4.6 + u * 0.6), S(-1.6, 1.4, 1.0), 50); }
        else C(S(-7.4, 1.0, 6.8), S(-2.6, 1.6, 1.6), 50, 0.5);
        // ---- tela
        if (t < 5.3) F.stage.fx.uVignette.value = 1.5;
        if (t >= 87.2 && t < 88.8) F.stage.fx.uFreeze.value = 0.4;
        if (t >= 54.4 && t < 55) F.stage.flash(1, 0.9, 0.6, pulse(t, 54.4, 55, 0.1) * 0.25);
        if (t >= 75.8 && t < 76.4) F.stage.flash(1, 0.3, 0.1, pulse(t, 75.8, 76.4, 0.05) * 0.35);
        if (t >= 88.8) F.stage.flash(0, 0, 0, sseg(t, 88.8, 89.3));
        F.end(T);
      },
    };
  },
};
