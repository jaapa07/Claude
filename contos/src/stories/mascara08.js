import * as THREE from 'three';
import { seg, sseg, lerp, pulse, easeInOut } from '../timeline/util.js';
import { LowerCity, LOW } from '../environments/lower_city.js';
import { SilenceTower, STIN, WALK } from '../environments/silence_tower.js';
import { makeKaitoM, makeYume, makeKagetsu, makeGoda, makeGuard, makeDevorado, makeHaru } from '../characters/mascara_cast.js';
import { makeChild } from '../characters/cast.js';
import { lying } from '../characters/people.js';
import { Rain } from '../particles/particles.js';
import { composeFrom } from '../audio/score.js';

// MÁSCARA EM BRANCO · EP. 8 — "Dentro da Máscara do Tigre"
// 0–5.3 gancho (Kaito segura as garras do irmão) · 5.3–20 ele não revida · 20–28 máscara contra máscara
// 28–70 a memória da chuva (a mãe, Gōda no viaduto, Sora criança) · 70–90 lá fora, o corpo indefeso e a lança de Gōda
const V = new THREE.Vector3(), V2 = new THREE.Vector3();
const S = (x, y, z) => new THREE.Vector3(STIN.x + x, STIN.y + y, STIN.z + z);
const L = (x, y, z) => new THREE.Vector3(LOW.x + x, LOW.y + y, LOW.z + z);
const R = (th, r, y = WALK) => S(Math.sin(th) * r, y, Math.cos(th) * r);
const faceC = (p) => Math.atan2(STIN.x - p.x, STIN.z - p.z);
const look = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const HP = Math.PI / 2;
const KB = S(-3.3, 0, 2.7), SB = S(-2.55, 0, 2.05);                            // corpos encostados, máscara com máscara

export const score = {
  compose(S2) {
    composeFrom(S2, { root: 88, bpm: 84, theme: [[0, 0, 1], [1, 3, 0.5], [1.5, 7, 1.5], [3, 5, 0.5], [3.5, 3, 1], [4.5, 2, 0.5], [5, 0, 2]], themes: [[56.4, 0.14, 0], [63, 0.18, 0]],
      sections: [
        { t0: 0, t1: 5.3, chord: [0, 1, 5, 8], strings: 1.5, choir: 1.3, taiko: 'XxX.XxX.', e: 1.2 },
        { t0: 5.3, t1: 20, chord: [0, 3, 7, 10], koto: true, fast: true, strings: 1.2, taiko: 'X.xxX.xX', e: 1.05 },
        { t0: 20, t1: 28, chord: [0, 3, 7, 12], strings: 1.4, choir: 1.4, taiko: 'X...X...', e: 1.0 },
        { t0: 28, t1: 44, chord: [3, 7, 10, 14], harp: true, pattern: [0, 2, 1, 3, 2, 1], strings: 0.6, e: 0.4 },
        { t0: 44, t1: 52, chord: [0, 1, 5, 8], strings: 0.8, choir: 0.6, e: 0.5 },
        { t0: 52, t1: 70, chord: [5, 9, 12, 16], harp: true, pattern: [0, 1, 2, 3], strings: 1.2, choir: 1.2, e: 0.75 },
        { t0: 70, t1: 90, chord: [0, 1, 6, 9], strings: 1.6, choir: 1.5, taiko: 'X..X.xX.', e: 1.2 },
      ] });
  },
  cues: [
    [0, 'boom', 1, 28, 3.2], [0.05, 'clash', 0.8], [0.4, 'rumble', 1.2, 0.3], [1.0, 'whoosh', 0.5, 0.3, 300, 2000, 0], [3.0, 'clash', 0.6], [3.4, 'whale', 54, 1.6, 0.4], [4.6, 'riser', 0.7, 0.3],
    ...[5.6, 8.4, 12.2, 16.2].flatMap((t) => [[t, 'whoosh', 0.35, 0.45, 500, 3200, 0], [t + 0.3, 'clash', 0.5], [t + 0.15, 'shimmer', 0.6, 0.1, 900, 10]]), [17.4, 'boom', 0.5, 40, 1.6],
    [20, 'bed', 8, 0.06, 'lowpass', 400, 0.8, 0], [22.4, 'heart', 0.4], [23.4, 'heart', 0.45], [24.2, 'clash', 0.8], [24.2, 'boom', 0.8, 36, 2], [26.4, 'riser', 1, 0.4], [27.2, 'shimmer', 3, 0.3, 600, 40], [27.3, 'bell', 523, 0.2, 4],
    [28, 'bed', 42, 0.1, 'bandpass', 1800, 0.5, 0], [28.6, 'rumble', 3, 0.1], [34.4, 'step', 0.2, 100], [35, 'step', 0.2, 100], [35.6, 'step', 0.2, 100], [44.2, 'boom', 0.5, 36, 2.4],
    [52, 'heart', 0.3], [53.2, 'heart', 0.32], [62.6, 'shimmer', 4, 0.14, 700, 30], [66.6, 'bell', 659, 0.16, 3], [68.6, 'shimmer', 2, 0.2, 1100, 30], [69.6, 'whoosh', 0.8, 0.3, 2400, 300, 0],
    [70, 'boom', 0.8, 30, 3], [70, 'bed', 20, 0.06, 'lowpass', 300, 0.8, 0], [70.6, 'whoosh', 0.6, 0.3, 300, 1800, 0], [71.2, 'boom', 0.6, 50, 1.4], ...[...Array(8)].map((_, i) => [72.2 + i * 0.6, 'step', 0.2, 110]),
    [75.2, 'clash', 0.6], [76.4, 'clash', 0.5], [80.4, 'heart', 0.45], [81.4, 'heart', 0.5], [82.4, 'heart', 0.55], [83.4, 'riser', 3.4, 0.4], [86.6, 'whoosh', 0.6, 0.5, 500, 3000, 0], [87.2, 'boom', 1, 26, 3.6], [87.2, 'shimmer', 1.6, 0.2, 500, 20],
  ],
};

export default {
  build(F) {
    const cam = F.cam;
    const st = new SilenceTower(); F.addSet(st.group);
    const low = new LowerCity(); F.addSet(low.group);
    const rain = new Rain(3000, 23); F.addSet(rain.mesh);
    const ringM = new THREE.MeshBasicMaterial({ color: 0x6ac8ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
    const rings = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.46, 36).rotateX(-Math.PI / 2), ringM.clone()); F.addSet(m); return m; });
    const kaito = F.addActor(makeKaitoM(['gold', 'fox', 'tiger'])), yume = F.addActor(makeYume()), kage = F.addActor(makeKagetsu()), goda = F.addActor(makeGoda());
    const sora = F.addActor(makeDevorado('tiger', 9)), haru = F.addActor(makeHaru()), kid = F.addActor(makeChild(0)), memDev = F.addActor(makeDevorado('hollow', 21)), mgoda = F.addActor(makeGoda());
    kid.mats.under.color.setHex(0xdfe6f0);
    const guards = [0, 1].map((i) => F.addActor(makeGuard(i + 3)));
    // a lança de Gōda
    const spear = new THREE.Group(); spear.add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.2, 6), new THREE.MeshStandardMaterial({ color: 0x2a2a30, metalness: 0.7, roughness: 0.4 })));
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.34, 6), new THREE.MeshStandardMaterial({ color: 0xffd070, emissive: 0xffa020, emissiveIntensity: 1.4 })); tip.position.y = 1.27; spear.add(tip);
    goda.j.handR.add(spear); spear.rotation.x = Math.PI / 2;
    kaito.mask.set({ crack: 0.45 });

    return {
      update(T) {
        const t = T; F.begin(T);
        const mem = t >= 28 && t < 70;
        // ---- cenário
        if (mem) { F.atmo.apply('neon', null, 0, T, L(0, 2, 6)); F.atmo.scene.fog.density = 0.02; }
        else { F.atmo.apply('neon', null, 0, T, S(0, 6, 0)); F.atmo.scene.fog.density = 0.004; }
        st.group.visible = !mem; low.group.visible = mem;
        if (!mem) st.update(T, { eyes: 1, beam: 0.6, alarm: 1 }); else low.update(T);
        const rk = mem ? 1 - 0.85 * sseg(t, 64, 69) : 0; rain.u.uBox.value.set(18, 14, 18); rain.update(T, T, F.ahead(6), rk * 0.9, 0);
        F.fill.intensity = mem ? 1.8 : 2.6;
        // ---- elenco
        const all = [kaito, yume, kage, goda, sora, haru, kid, memDev, mgoda, ...guards];
        F.show(...all); for (const a of all) { a.idle(T); a.root.visible = false; }
        const P = (a, p, ry) => { a.root.visible = true; a.place(p.x, p.y, p.z, ry); };
        kaito.fireEyes(0); kaito.mask.wear('face'); kaito.mask.glow(0.4); kaito.mask.eyes(0); kage.setGhost(0, T);
        yume.mask.wear('face'); yume.mask.glow(0.3); goda.mask.wear('face'); goda.mask.glow(0.7); mgoda.mask.wear('face'); mgoda.mask.glow(0.9);
        spear.visible = false;
        for (const g of guards) { g.mask.glow(1.2); g.spear.visible = true; g.spear.rotation.set(0.1, 0, 0); }
        sora.mask.eyes(2); sora.mask.glow(1.6); sora.light.intensity = 2.4;
        // =========== A TORRE ===========
        if (!mem) {
          let kp = S(-4.4, 0, 3.2), sp = S(-3.2, 0, 2.2);
          const spots = [[0, S(-4.4, 0, 3.2)], [8.6, S(-5.8, 0, 0.6)], [12.4, S(-2.6, 0, 4.8)], [16.4, S(-4.8, 0, 2.6)]];
          if (t < 20) {
            for (let i = 0; i < spots.length; i++) if (t >= spots[i][0]) { const nx = spots[i + 1]; const from = spots[i][1]; kp = nx ? from.clone().lerp(nx[1], sseg(t, nx[0] - 0.4, nx[0])) : from.clone(); }
            const lag = Math.max(0, t - 1.4); for (let i = 0; i < spots.length; i++) if (lag >= spots[i][0]) { const nx = spots[i + 1]; sp = spots[i][1].clone().add(V.set(1.1, 0, -0.7)).lerp(nx ? nx[1].clone().add(V.set(1.1, 0, -0.7)) : spots[i][1].clone().add(V.set(1.1, 0, -0.7)), nx ? sseg(lag, nx[0] - 0.6, nx[0]) : 0); }
            if (t < 0.4) sp = kp.clone().add(V.set(1.2, 1.4 * (1 - t / 0.4), -0.8));
          } else if (t < 28) { const run = sseg(t, 21.6, 23.6); kp = S(-4.8, 0, 2.6).lerp(KB, run); sp = S(-3.7, 0, 1.9).lerp(SB, sseg(t, 22, 23.6)); if (run > 0 && run < 1) kaito.walk(T * 2.6, 1, 1); }
          else { kp = KB.clone(); sp = SB.clone(); }
          P(kaito, kp, look(kp, sp)); P(sora, sp, look(sp, kp));
          sora.beast(t < 20 ? 0.7 : 1);
          if (t < 20) {
            kaito.guard(1);
            if (t < 3.6) { kaito.set('armL', -1.9, 0, -0.5, 1); kaito.set('armR', -1.9, 0, 0.5, 1); kaito.set('spine', -0.2, 0, 0, 1); kaito.root.position.x += Math.sin(T * 50) * 0.006; sora.set('armR', -2.2, 0, -0.3, 1); sora.set('armL', -2.0, 0, 0.3, 1); sora.beast(0.4); }
            for (const at of [5.6, 8.4, 12.2, 16.2]) if (t >= at && t < at + 0.8) sora.slash(seg(t, at, at + 0.6));
            if (t >= 17.4) { kaito.guard(1 - sseg(t, 17.6, 18.2)); kaito.set('armL', -0.3, 0, 0.5, sseg(t, 17.6, 18.2)); kaito.set('armR', -0.3, 0, -0.5, sseg(t, 17.6, 18.2)); }
          } else if (t < 28) {
            if (t >= 24.0 && t < 25) { kaito.set('spine', 0.3, 0, 0.2, pulse(t, 24, 25, 0.2)); sora.slash(seg(t, 23.9, 24.4)); }
            const grab = sseg(t, 25.0, 25.8); kaito.reach(grab, 'L'); kaito.reach(grab, 'R'); kaito.set('head', -0.25 * grab, 0, 0, 1); sora.kneel(grab); sora.body.position.y -= 0.22 * grab; sora.set('spine', 0.55 * grab, 0, 0, 1); sora.set('head', 0.45 * grab, 0, 0, 1);
            kaito.mask.glow(0.4 + 2.2 * sseg(t, 26.2, 27.4)); kaito.mask.eyes(1.6 * sseg(t, 26.2, 27.2), 0x9ad8ff);
          } else {
            kaito.reach(1, 'L'); kaito.reach(1, 'R'); kaito.set('head', -0.25, 0, 0, 1); sora.kneel(1); sora.body.position.y -= 0.22; sora.set('spine', 0.55, 0, 0, 1); sora.set('head', 0.45, 0, 0, 1);
            kaito.mask.glow(2.2 + 0.3 * Math.sin(T * 4)); kaito.mask.eyes(1.4, 0x9ad8ff); sora.mask.glow(1.6 - 0.8 * sseg(t, 72, 80)); sora.mask.eyes(2 - 1.2 * sseg(t, 72, 80)); kaito.root.position.x += Math.sin(T * 30) * 0.003;
          }
          // anéis do passo fantasma nas esquivas
          rings.forEach((m, k) => { const ts = [8.2, 12.0, 16.0, 21.8][k], a = seg(t, ts, ts + 0.9); m.visible = a > 0 && a < 1; if (!m.visible) return; m.position.copy(spots[Math.min(k, 3)][1]).add(V.set(0, 0.05, 0)); m.scale.setScalar(1 + a * 2); m.material.opacity = (1 - a) * 0.9; });
          // Yume e os guardas na passarela; Gōda
          const yp = R(-1.12, 11.05); P(yume, yp, faceC(yp));
          if (t >= 14 && t < 20) yume.reach(pulse(t, 14.2, 16.4, 0.3), 'R');
          guards.forEach((g, i) => { const a0 = -1.12 + (i ? -0.55 : 0.5), a1 = -1.12 + (i ? -0.13 : 0.14), u = sseg(t, 13 + i, 19 + i); const gp = R(lerp(a0, a1, u), 11.6); P(g, gp, look(gp, yp)); if (u > 0 && u < 1) g.walk(T * 1.6, 1, 0);
            const down = sseg(t, 75.4 + i * 1.2, 76 + i * 1.2); if (t >= 70) { g.set('armR', -0.9, 0, 0.1, 1); g.spear.rotation.x = 1.1; g.kneel(down); g.set('spine', 0.8, 0, 0, down); } });
          if (t >= 74.8 && t < 77.4) yume.slash(seg(t, 75.0, 75.6) + seg(t, 76.2, 76.8) * 0);
          if (t >= 76.2 && t < 77) yume.slash(seg(t, 76.2, 76.8));
          if (t >= 70 && t < 74.6) yume.guard(1);
          if (t < 70.4) { const gp = R(HP - 0.32, 11.1); P(goda, gp, faceC(gp)); goda.look(0, -0.45, 1); if (t >= 17.4 && t < 18.6) goda.set('head', 0.15, 0.3, 0, 1); }
          else {
            const jump = sseg(t, 70.4, 71.2), from = R(HP - 0.32, 11.1), land = S(1.0, 0, 4.4), back = V2.copy(KB).add(V.set(-1.2, 0, 1.4));
            let gp = from.clone().lerp(land, jump); gp.y = lerp(WALK, 0, jump) + 1.2 * Math.sin(Math.PI * jump);
            if (t >= 71.6) { const w = sseg(t, 71.8, 77.6); gp = land.clone().lerp(back, w); if (w > 0 && w < 1) goda.walk(T * 0.9, 1, 0); }
            P(goda, gp, look(gp, KB)); spear.visible = t >= 72;
            const raise = sseg(t, 80, 81.4), thrust = sseg(t, 86.4, 87.1);
            goda.set('armR', lerp(-0.4, -2.9, raise) + thrust * 1.6, 0, 0.1, 1); goda.set('foreR', -0.3, 0, 0, 1); spear.rotation.x = Math.PI / 2 - raise * 2.2 + thrust * 1.2;
            if (T >= 71.4 && T <= 73.2 || T >= 77.8 && T <= 80.4) goda.talk(T, 0.7);
          }
          if (t >= 82 && t < 86) { P(kage, V.copy(KB).add(V2.set(-0.5, 0.1, 0.4)), look(KB, SB) + 0.8); kage.setGhost(0.7 * pulse(t, 82, 86, 0.3), T); }
        }
        // =========== A MEMÓRIA ===========
        if (mem) {
          kaito.mask.wear(t < 52 ? 'face' : 'side'); kaito.mask.glow(0.5);
          const kw = sseg(t, 33.6, 38.6), kp = L(0.1, 0, lerp(16, 8.6, kw)); let kr = Math.PI;
          if (t < 33.6) { P(kaito, L(0.2, 0, 16.6), Math.PI); kaito.kneel(1 - sseg(t, 30.4, 31.6)); kaito.look(0, 0.2, 1); }
          else if (t < 44) { P(kaito, kp, Math.PI); if (kw > 0 && kw < 1) kaito.walk(T * 1.2, 1, 0); }
          else if (t < 52) { const p2 = L(0.1, 0, 8.6); P(kaito, p2, Math.PI); kaito.look(0.3, 0.55, 1); kaito.root.rotation.y = Math.PI - 0.25; }
          else { const n = sseg(t, 52, 54), p3 = L(0.1, 0, 8.6).lerp(L(-0.15, 0, 6.3), n); P(kaito, p3, Math.PI); if (n > 0 && n < 1) kaito.walk(T * 1.1, 1, 0);
            kaito.kneel(sseg(t, 54, 55)); if (t >= 62.6) { const h = sseg(t, 62.6, 63.6); kaito.hug ? kaito.hug(h) : (kaito.reach(h, 'L'), kaito.reach(h, 'R')); } }
          // Haru e Sora criança
          P(haru, L(0.6, 0, 4.8), HP); lying(haru);
          const kidp = L(-0.25, 0, 5.4); P(kid, kidp, t < 46 ? HP + 0.4 : 0); kid.kneel(1); kid.look(0, t >= 66 ? 0.4 : -0.3, 1);
          if (t < 44) { kid.set('spine', 0.4, 0, 0, 1); kid.root.position.y += Math.abs(Math.sin(T * 7)) * 0.01; }
          if (t >= 46 && t < 52) kid.point(sseg(t, 47.6, 48.2), 'R', 0.9);
          if (t >= 62.6) { const h = sseg(t, 62.6, 63.6); kid.reach(h, 'L'); kid.reach(h, 'R'); }
          // o Devorado que foge e Gōda no viaduto
          if (t < 40) { const u = seg(t, 33.0, 40); P(memDev, L(lerp(-0.2, -0.6, u), 0, lerp(1.6, -14, u)), Math.PI); memDev.beast(1); memDev.walk(T * 1.4, 1, 0); memDev.root.visible = t < 40; }
          const gview = t >= 42 && t < 52; if (gview) { P(mgoda, L(1.2, 9.2, 1.75), 0); mgoda.look(0, -0.6, 1); if (t >= 49.6) mgoda.root.rotation.y = lerp(0, Math.PI, sseg(t, 49.6, 50.8)); }
        }
        // ---- bocas
        for (const [a, b] of [[1.7, 2.9], [10, 12.6], [25, 26.4], [44.2, 45.8], [56.4, 58.2], [59.2, 60.6], [62.6, 66]]) if (T >= a && T <= b) kaito.talk(T, 1);
        for (const [a, b] of [[35.6, 37.6], [47.6, 50], [52.4, 55.4], [67.4, 69]]) if (T >= a && T <= b) kid.talk(T, 0.8);
        for (const [a, b] of [[14.2, 15.8], [74.6, 75.8]]) if (T >= a && T <= b) yume.talk(T, 0.8);
        if (T >= 17.4 && T <= 18.2) goda.talk(T, 0.7);
        // ---- câmera
        const C = (p, l, fov, shake = 0) => { cam.p.copy(p); cam.l.copy(l); cam.fov = fov; cam.shake = shake; };
        const KP = kaito.root.position, SO = sora.root.position, mid = V.copy(KP).lerp(SO, 0.5);
        if (t < 3.6) C(V2.copy(KP).add(new THREE.Vector3(-1.1, 1.3, 1.9)), new THREE.Vector3().copy(KP).lerp(SO, 0.45).add(new THREE.Vector3(0, 1.6, 0)), 46, 0.7);
        else if (t < 5.3) C(V2.copy(KP).add(new THREE.Vector3(1.2, 1.45, 1.3)), new THREE.Vector3().copy(KP).add(new THREE.Vector3(0, 1.45, 0)), 40, 0.2);
        else if (t < 17.4) { const side = new THREE.Vector3(SO.z - KP.z, 0, KP.x - SO.x).normalize(); C(V2.copy(mid).addScaledVector(side, 6.4).add(new THREE.Vector3(0, 1.8, 0)), new THREE.Vector3().copy(mid).add(new THREE.Vector3(0, 1.2, 0)), 60, t % 4 < 0.6 ? 0.4 : 0.1); }
        else if (t < 20) C(R(HP - 0.32, 9.6, WALK + 2.2), R(HP - 0.32, 11.1, WALK + 1.9), 40);
        else if (t < 24) C(V2.copy(KP).add(new THREE.Vector3(-1.8, 1.4, 1.8)), new THREE.Vector3().copy(SO).add(new THREE.Vector3(0, 1.6, 0)), 46);
        else if (t < 28) { const u = easeInOut(seg(t, 25, 28)); C(V2.copy(KB).lerp(SB, 0.5).add(new THREE.Vector3(-0.65 * (4.6 - u), 1.9, -0.75 * (4.6 - u))), new THREE.Vector3().copy(KB).lerp(SB, 0.5).add(new THREE.Vector3(0, 1.55, 0)), 46 - u * 8, t < 25 ? 0.5 : 0); }
        else if (t < 33.6) C(L(1.2, 0.8, 20.6), L(0.1, 0.8, 15.6), 46);
        else if (t < 39.6) C(L(-1.0, 1.1, 3.0), L(0.2, 0.6, 5.4), 46);
        else if (t < 44) C(L(1.1, 1.3, 11.6), L(0.0, 0.8, 5.2), 44);
        else if (t < 47.6) C(L(0.4, 1.4, 14), L(1.2, 10.2, 1.9), 28);
        else if (t < 50.8) C(L(0.9, 0.9, 7.6), L(-0.25, 0.7, 5.4), 44);
        else if (t < 52.4) C(L(0.4, 1.4, 14), L(1.2, 10.2, 1.9), 36);
        else if (t < 56.4) C(L(1.8, 1.0, 5.9), L(-0.2, 0.8, 5.85), 44);
        else if (t < 62.6) C(L(-1.9, 1.0, 5.6), L(-0.2, 0.85, 5.9), 42);
        else if (t < 70) { const u = easeInOut(seg(t, 62.6, 70)); C(L(1.6 + u * 0.4, 1.0 + u * 1.6, 6.8 + u * 1.4), L(-0.2, 0.8, 5.8), 44 - u * 4); }
        else if (t < 71.6) C(S(-1.0, 1.0, 7.4), R(HP - 0.32, 9.0, 6.0), 58, 0.2);
        else if (t < 74.6) C(S(-0.6, 1.6, 5.6), V2.copy(KB).add(new THREE.Vector3(0.3, 1.3, 0)), 50);
        else if (t < 77.8) C(R(-1.12, 9.4, WALK + 1.8), R(-1.12, 11.05, WALK + 1.1), 52, 0.2);
        else if (t < 82.4) C(V2.copy(KB).add(new THREE.Vector3(1.6, 0.9, 2.2)), new THREE.Vector3().copy(goda.root.position).add(new THREE.Vector3(0, 1.9, 0)), 46);
        else if (t < 86.4) C(V2.copy(KB).add(new THREE.Vector3(-1.8, 1.5, 0.4)), new THREE.Vector3().copy(KB).add(new THREE.Vector3(0, 1.4, 0)), 46);
        else C(V2.copy(KB).add(new THREE.Vector3(3.6, 1.4, 3.8)), new THREE.Vector3().copy(KB).add(new THREE.Vector3(-0.5, 1.6, 0.3)), 56, 0.4);
        // ---- tela
        if (mem) { F.stage.fx.uSat.value = 0.4 + 0.5 * sseg(t, 64, 69); F.stage.fx.uVignette.value = 1.3; }
        if (t >= 87.2 && t < 88.8) F.stage.fx.uFreeze.value = 0.4;
        const wf = pulse(t, 27.2, 28.8, 0.4) + pulse(t, 69.4, 70.4, 0.3) * 0.8, rf = pulse(t, 24.1, 24.6, 0.05) * 0.35;
        if (rf > 0.001) F.stage.flash(1, 0.2, 0.1, rf); else F.stage.flash(1, 0.97, 0.9, wf);
        if (t >= 88.8) F.stage.flash(0, 0, 0, sseg(t, 88.8, 89.3));
        F.end(T);
      },
    };
  },
};
