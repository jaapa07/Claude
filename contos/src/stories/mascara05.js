import * as THREE from 'three';
import { seg, sseg, lerp, pulse, easeInOut } from '../timeline/util.js';
import { NeonCity, HQ, facade } from '../environments/neon_city.js';
import { HQInside, HQIN, ROOM } from '../environments/hq_inside.js';
import { makeKaitoM, makeYume, makeKagetsu, makeGoda, makeGuard } from '../characters/mascara_cast.js';
import { composeFrom } from '../audio/score.js';

// MÁSCARA EM BRANCO · EP. 5 — "O Capitão Sem Rachaduras"
// 0–5.3 gancho (Gōda sai da escuridão) · 5.3–18 subindo a torre da Guarda · 18–32 o corredor · 32–52 a Sala dos Selos e a verdade
// 52–62 a raiva e a mão da Yume · 62–72 o alarme · 72–90 "Seu irmão foi minha melhor arma."
const V = new THREE.Vector3(), V2 = new THREE.Vector3();
const I = (x, y, z, out = new THREE.Vector3()) => out.set(HQIN.x + x, HQIN.y + y, HQIN.z + z);
const WZ = HQ.z + 9.05;                                                         // face da torre

export const score = {
  compose(S) {
    composeFrom(S, { root: 96, bpm: 84, theme: [[0, 0, 1], [1, 3, 0.5], [1.5, 7, 1.5], [3, 5, 0.5], [3.5, 3, 1], [4.5, 2, 0.5], [5, 0, 2]], themes: [[58, 0.1, 0]],
      sections: [
        { t0: 0, t1: 5.3, chord: [0, 1, 5, 8], strings: 1.4, choir: 1.3, taiko: 'X...X...', e: 1.1 },
        { t0: 5.3, t1: 18, chord: [0, 3, 7, 10], koto: true, fast: true, strings: 1.0, taiko: 'X.x.X.x.', e: 0.85 },
        { t0: 18, t1: 32, chord: [0, 3, 6, 9], strings: 0.6, e: 0.4 },
        { t0: 32, t1: 52, chord: [3, 6, 10, 13], harp: true, pattern: [0, 2, 1, 3], strings: 0.9, choir: 0.8, e: 0.6 },
        { t0: 52, t1: 62, chord: [0, 1, 5, 8], strings: 1.2, choir: 1.0, e: 0.8 },
        { t0: 62, t1: 72, chord: [0, 3, 7, 10], koto: true, fast: true, strings: 1.4, taiko: 'X.xxX.xX', e: 1.15 },
        { t0: 72, t1: 90, chord: [0, 1, 5, 8], strings: 1.6, choir: 1.5, taiko: 'X...X.x.', e: 1.2 },
      ] });
  },
  cues: [
    [0, 'boom', 1, 30, 3.4], [0.05, 'bed', 5.2, 0.05, 'lowpass', 400, 0.7, 0], ...[...Array(6)].map((_, i) => [0.4 + i * 0.8, 'step', 0.2, 120]), [2.8, 'boom', 0.6, 44, 1.6], [4.4, 'riser', 0.9, 0.3],
    [5.3, 'whoosh', 0.6, 0.35, 300, 2400, 0], ...[...Array(9)].map((_, i) => [6.2 + i * 1.15, 'bell', [392, 440, 494, 523, 587, 659, 698, 784, 880][i], 0.12, 1.0]), [5.4, 'bed', 12.6, 0.07, 'highpass', 3000, 0.5, 0], [17.2, 'clash', 0.3],
    [18, 'bed', 14, 0.05, 'lowpass', 300, 0.8, 0], ...[...Array(10)].map((_, i) => [18.3 + i * 0.4, 'step', 0.06, 200]), ...[...Array(8)].map((_, i) => [22.8 + i * 0.5, 'step', 0.16, 150]), [23.4, 'heart', 0.35], [24.6, 'heart', 0.38], [25.8, 'heart', 0.4],
    [29, 'whoosh', 1.4, 0.2, 200, 800, 0], [29.1, 'rumble', 1.4, 0.2], [32, 'bed', 20, 0.05, 'bandpass', 600, 0.6, 0], [40.2, 'shimmer', 1.6, 0.14, 900, 20], [40.2, 'bell', 330, 0.16, 2.5],
    [43.6, 'riser', 4, 0.25], [47.4, 'boom', 0.6, 40, 2], [52, 'heart', 0.4], [53.2, 'heart', 0.44], [54.4, 'heart', 0.48], [55.4, 'shatter', 0.6, 0.15, 8], [59.6, 'shimmer', 1.6, 0.1, 700, 14],
    [62, 'boom', 1, 34, 2.4], ...[...Array(20)].map((_, i) => [62.2 + i * 0.5, 'bell', i % 2 ? 620 : 830, 0.09, 0.35]), ...[...Array(12)].map((_, i) => [63 + i * 0.22, 'step', 0.12, 200]),
    [66.2, 'boom', 0.9, 40, 2], [66.2, 'clash', 0.6], [67.5, 'clash', 0.7], [67.6, 'boom', 0.5, 56, 1.2], [68.4, 'whoosh', 0.35, 0.4, 600, 3200, 0], [68.6, 'clash', 0.6], ...[...Array(5)].map((_, i) => [70 + i * 0.4, 'step', 0.22, 110]),
    [72, 'boom', 1, 26, 4], [72.05, 'shimmer', 2.4, 0.22, 600, 30], [72.1, 'rumble', 4, 0.5], [75.4, 'bed', 9, 0.06, 'lowpass', 300, 0.7, 0], [80.4, 'heart', 0.45], [81.6, 'heart', 0.5], [82.8, 'heart', 0.55],
    [84.6, 'riser', 1.2, 0.4], [85.8, 'shatter', 1.2, 0.35, 24], [86, 'boom', 1, 28, 3.6], [86.6, 'whale', 60, 2.4, 0.4],
  ],
};

export default {
  build(F) {
    const cam = F.cam;
    const city = new NeonCity(); F.addSet(city.group);
    const hq = new HQInside(); F.addSet(hq.group);
    const hatch = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, 0.2), new THREE.MeshStandardMaterial({ color: 0x0a0c10, emissive: 0x3ac8ff, emissiveIntensity: 0.4 })); hatch.position.set(HQ.x + 2, 30.6, WZ); F.addSet(hatch);
    const fc = facade(77, '#1a1c24'); fc.map.repeat.set(2.2, 4); fc.emissiveMap.repeat.set(2.2, 4);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(18, 64), new THREE.MeshStandardMaterial({ map: fc.map, emissiveMap: fc.emissiveMap, emissive: 0xffffff, emissiveIntensity: 0.9, roughness: 0.5 })); face.position.set(HQ.x, 32, HQ.z + 9.02); F.addSet(face);
    const ringM = new THREE.MeshBasicMaterial({ color: 0x6ac8ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
    const rings = [...Array(4)].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.46, 36), ringM.clone()); F.addSet(m); return m; });
    const chainM = new THREE.MeshBasicMaterial({ color: 0xffc860, toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const chains = [...Array(8)].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 6).translate(0, 0.5, 0), chainM); F.addSet(m); return m; });
    const kaito = F.addActor(makeKaitoM(['gold', 'fox'])), yume = F.addActor(makeYume()), kage = F.addActor(makeKagetsu()), goda = F.addActor(makeGoda());
    const guards = [0, 1, 2, 3].map((i) => F.addActor(makeGuard(i + 8)));
    kaito.mask.set({ crack: 0.3 });
    const P = (x, y, z) => I(x, y, z, new THREE.Vector3());

    return {
      update(T) {
        const t = T; F.begin(T);
        const outside = t >= 5.3 && t < 18;
        F.atmo.apply('neon', null, 0, T, outside ? V.set(HQ.x, 20, WZ) : I(0, 2, 0, V));
        city.group.visible = outside; hatch.visible = outside; face.visible = outside; if (outside) city.update(T, 1);
        hq.group.visible = !outside;
        const alarm = t < 5.3 ? 1 : t >= 62 && t < 72 ? 1 : t >= 72 ? 0.5 : 0;
        hq.update(T, { holo: t < 5.3 ? 0 : sseg(t, 40.2, 41.2), transfer: sseg(t, 43.8, 47.4), alarm, doors: t >= 66 && t < 70 ? 1 : t >= 72 ? 1 : 0, seal: t >= 72 ? 0.9 + 0.1 * Math.sin(T * 6) : t < 5.3 ? 0.8 : 0.25 });
        F.fill.intensity = outside ? 3 : 2.2;
        // ---- Kaito e Yume
        F.show(kaito, yume); kaito.idle(T); yume.idle(T); kaito.fireEyes(0); yume.mask.wear('face'); yume.mask.glow(0.3);
        const rage = (t >= 52 && t < 59.6) || t >= 84.6;
        kaito.mask.set({ crack: 0.3 + (t >= 84.6 ? sseg(t, 85.4, 86.4) * 0.15 : 0) }); kaito.mask.wear(t >= 62 || t < 5.3 ? 'face' : 'side'); kaito.mask.glow(0.35 + (rage ? 1.4 + 0.4 * Math.sin(T * 9) : 0)); kaito.mask.eyes(rage ? 1.4 : 0);
        const wall = (a, x, y, phase) => { a.root.position.set(x, y, WZ + 0.02); a.root.rotation.set(Math.PI / 2, Math.PI, 0); a.walk(phase, 1, 1); };
        if (t < 5.3) { kaito.place(...I(0, 0, 1.4, V).toArray(), 0); kaito.guard(1); kaito.face({ brow: 1 }); yume.place(...I(-1.2, 0, 1.0, V).toArray(), 0.2); yume.guard(1); }
        else if (outside) { const u = seg(t, 6.0, 16.6); const ky = lerp(0, 30.4, easeInOut(u)), yy = lerp(0, 30.4, easeInOut(seg(t, 6.4, 17.0)));
          if (t < 6.0) { kaito.place(HQ.x + 1.2, 0, WZ + 2.4, Math.PI); yume.place(HQ.x + 2.8, 0, WZ + 2.6, Math.PI); kaito.look(0, 0.6, 1); yume.look(0, 0.6, 1); }
          else { wall(kaito, HQ.x + 1.6, ky, T * 2.1); wall(yume, HQ.x + 2.8, yy, T * 2.1 + 1); }
          if (t >= 16.6) { kaito.place(HQ.x + 1.6, 30.4, WZ + 0.6, Math.PI); kaito.root.position.y = 30.0; kaito.set('armL', -2.6, 0, 0.3, 1); kaito.set('armR', -2.6, 0, -0.3, 1); }
          if (t >= 17.0) { yume.place(HQ.x + 2.8, 30.0, WZ + 0.6, Math.PI); yume.set('armL', -2.6, 0, 0.3, 1); yume.set('armR', -2.6, 0, -0.3, 1); } }
        else if (t < 32) {
          let kz = lerp(-33, -24, sseg(t, 18, 22.2)), kx = 0, yz = kz - 1.2, yx = -0.5;
          if (t >= 22.2 && t < 27.2) { const h = sseg(t, 22.2, 22.8) * (1 - sseg(t, 26.6, 27.2)); kx = lerp(0, 2.3, h); kz = lerp(-24, -21.4, h); yx = lerp(-0.5, 2.5, h); yz = lerp(-25.2, -20.6, h); }
          if (t >= 27.2) { const u = sseg(t, 27.6, 32); kz = lerp(-24, -2, u); yz = kz - 0.6; yx = -0.6; }
          kaito.place(...I(kx, 0, kz, V).toArray(), t >= 22.2 && t < 26.8 ? -Math.PI / 2 : 0); yume.place(...I(yx, 0, yz, V).toArray(), t >= 22.2 && t < 26.8 ? -Math.PI / 2 : 0);
          if ((t < 22.2) || (t >= 27.6)) { kaito.walk(T * 1.5, 1, 0); yume.walk(T * 1.5 + 0.5, 1, 0); }
          if (t >= 22.6 && t < 26.6) { kaito.set('spine', -0.1, 0, 0, 1); kaito.face({ brow: 0.6, mouth: 0 }); yume.set('armL', -1.6, 0, -0.1, sseg(t, 24.2, 24.6) * (1 - sseg(t, 25.4, 25.8))); }
          if (t >= 27 && t < 27.6) yume.point(1, 'L', 0);
        } else if (t < 62) {
          const kin = sseg(t, 32, 36), adv = sseg(t, 38.6, 40.2);
          kaito.place(...I(lerp(-0.6, -1.1, kin), 0, lerp(-2, 2.6, kin) + adv * 3, V).toArray(), 0); yume.place(...I(lerp(0, 0.5, kin), 0, lerp(-2.6, 2.2, kin) + adv * 4.1, V).toArray(), 0);
          if (t < 36 || (t >= 38.6 && t < 40.2)) { kaito.walk(T * 1.3, 1, 0); yume.walk(T * 1.3 + 0.5, 1, 0); }
          kaito.look(t < 40 ? Math.sin(t * 0.6) * 0.8 : 0, t < 40 ? 0.25 : 0.2, 1); yume.look(t < 40 ? -Math.sin(t * 0.5) * 0.7 : 0, 0.2, 1);
          if (t >= 40.2 && t < 43.6) yume.reach(sseg(t, 39.8, 40.3) * (1 - sseg(t, 42.6, 43.2)), 'R');
          if (t >= 52 && t < 59.6) { kaito.set('armL', -0.4, 0, 0.6, 1); kaito.set('armR', -0.4, 0, -0.6, 1); kaito.set('spine', 0.25, 0, 0, 1); kaito.root.position.x += Math.sin(T * 40) * 0.008; kaito.face({ brow: 1, mouth: 0.5 }); }
          if (t >= 55.6 && t < 62) { const k = sseg(t, 55.6, 56.2); yume.root.rotation.y = lerp(0, -1.4, k); yume.reach(k, 'R'); yume.reach(k * 0.6, 'L'); kaito.root.rotation.y = lerp(0, 1.2, sseg(t, 58.4, 59.2)); }
        } else if (t < 72) {
          const back = sseg(t, 62.4, 63.4); kaito.place(...I(lerp(-1.1, -0.9, back), 0, lerp(5.6, 2.2, back), V).toArray(), Math.PI); yume.place(...I(lerp(0.5, 0.9, back), 0, lerp(6.3, 2.6, back), V).toArray(), Math.PI);
          if (t < 63.4) { kaito.walk(T * 2, 1, 1); yume.walk(T * 2, 1, 1); } else { kaito.guard(1); yume.guard(1); }
          if (t >= 67.2 && t < 68.2) kaito.reach(pulse(t, 67.2, 68.2, 0.15), 'R'); if (t >= 68.3 && t < 69.2) yume.slash(seg(t, 68.3, 69));
        } else {
          kaito.place(...I(-0.9, 0, 2.2, V).toArray(), Math.PI); yume.place(...I(0.9, 0, 2.6, V).toArray(), Math.PI);
          const pin = sseg(t, 72.1, 72.8); kaito.kneel(pin); yume.kneel(pin); kaito.set('armL', 0.3, 0, 0.5, pin); kaito.set('armR', 0.3, 0, -0.5, pin); yume.set('armL', 0.3, 0, 0.5, pin); yume.set('armR', 0.3, 0, -0.5, pin);
          kaito.look(0, -0.3, 1); yume.look(0, -0.3, 1); kaito.root.position.x += Math.sin(T * 30) * 0.005;
          if (t >= 84.6) { kaito.set('spine', -0.35, 0, 0, 1); kaito.look(0, -0.5, 1); kaito.face({ brow: 1, mouth: 0.8 }); }
        }
        for (const [a, b] of [[2.8, 3.6], [12.2, 14.6], [33.6, 35.6], [47.6, 50.4], [59.6, 60.8], [84.6, 86.8]]) if (T >= a && T <= b) kaito.talk(T, 1);
        for (const [a, b] of [[8.8, 11.8], [27, 28.6], [36.4, 38], [40.2, 43.2], [43.6, 47.2], [56.2, 59]]) if (T >= a && T <= b) yume.talk(T, 0.8);
        // ---- Kagetsu
        F.show(kage); kage.idle(T); kage.setGhost(0, T);
        if (outside && t >= 14.6) { kage.root.position.set(HQ.x + 0.6, kaito.root.position.y - 0.6, WZ + 0.9); kage.root.rotation.set(Math.PI / 2, Math.PI, 0); kage.setGhost(0.7 * sseg(t, 14.6, 15.2) * (1 - sseg(t, 17.6, 18)), T); if (T >= 15.4 && T <= 18) kage.talk(T, 0.5); }
        else if (t >= 23.6 && t < 26.6) { kage.place(...I(1.7, 0.1, -22.2, V).toArray(), -Math.PI / 2); kage.setGhost(0.6 * pulse(t, 23.6, 26.6, 0.4), T); if (T >= 24.2 && T <= 25.8) kage.talk(T, 0.5); }
        else if (t >= 50.8 && t < 55) { kage.place(...I(-2.0, 0.15, 4.8, V).toArray(), 0.6); kage.setGhost(0.7 * pulse(t, 50.8, 55, 0.5), T); if (T >= 51.6 && T <= 54.4) kage.talk(T, 0.5); }
        else kage.root.visible = false;
        // ---- Gōda
        F.show(goda); goda.idle(T); goda.mask.wear('face'); goda.mask.glow(0.7);
        if (t < 5.3) { goda.place(...I(0, 0, lerp(13, 6.2, seg(t, 0, 4.6)), V).toArray(), Math.PI); if (t < 4.6) goda.walk(T * 0.9, 1, 0); if (T >= 0.3 && T <= 2.6) goda.talk(T, 0.7); }
        else if (t >= 69.6) { const u = sseg(t, 69.6, 72); goda.place(...I(0, 0, lerp(-7, -0.6, u), V).toArray(), 0); if (u < 1) goda.walk(T * 0.9, 1, 0); goda.set('armR', -1.4, 0, 0.2, sseg(t, 71.6, 72.1) * (1 - sseg(t, 74.4, 75.2))); goda.look(0, -0.15, 1);
          if ((T >= 72 && T <= 73.2) || (T >= 75.4 && T <= 79) || (T >= 80.6 && T <= 83)) goda.talk(T, 0.7); }
        else goda.root.visible = false;
        // ---- Guarda
        guards.forEach((g, i) => { F.show(g); g.idle(T); g.mask.glow(1.2); g.spear.visible = true; g.spear.rotation.set(0.1, 0, 0);
          if (t >= 22.8 && t < 27.2 && i === 0) { const u = seg(t, 22.8, 27.0); g.place(...I(-0.4, 0, lerp(-8, -34, u), V).toArray(), Math.PI); g.walk(T * 1.1, 1, 0); return; }
          if (t < 62.6 || (t >= 72 && i > 1 && false)) return (g.root.visible = false);
          const ang = [-0.9, -0.3, 0.3, 0.9][i], rr = 3.6, ent = sseg(t, 62.6 + i * 0.25, 65.4 + i * 0.25);
          const ex = Math.sin(ang) * rr - 0.0, ez = 2.4 - Math.cos(ang) * rr;
          let x = lerp(ang * 0.6, ex, ent), z = lerp(-12, ez, ent), down = 0;
          if (i === 1) down = sseg(t, 67.6, 68.2); if (i === 2) down = sseg(t, 68.7, 69.3);
          if (t >= 72) { x = ex * 1.15; z = ez - 0.6; down = 0; }
          g.place(...I(x, 0, z, V).toArray(), Math.atan2(-x, 2.4 - z)); if (ent < 1) g.walk(T * 2, 1, 1); else { g.set('armR', -0.9, 0, 0.1, 1); g.set('foreR', -0.6, 0, 0, 1); g.spear.rotation.x = 1.1; }
          if (down > 0) { g.kneel(down); g.set('spine', 0.6, 0, 0, down); }
          if (i === 0 && T >= 63.4 && T <= 65.4) g.talk(T, 0.6);
        });
        // ---- correntes do selo
        chains.forEach((c, k) => { const who = k < 4 ? kaito : yume, a = (k % 4) / 4 * Math.PI * 2 + 0.4, on = sseg(t, 72.0, 72.6); c.visible = t >= 72 && on > 0.01;
          if (!c.visible) return; const base = V.copy(who.root.position).add(V2.set(Math.cos(a) * 1.3, 0.02, Math.sin(a) * 1.3)), tip = V2.copy(who.root.position).add(new THREE.Vector3(0, 0.9, 0));
          c.position.copy(base); const d = tip.clone().sub(base); c.scale.set(1, d.length() * on, 1); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); });
        if (t >= 72 && t < 74) { F.gold[0].set(I(0, 0.3, 2.4, V), t - 72, [3, 0.2, 3]); }
        // ---- anéis do passo fantasma na parede
        rings.forEach((m, k) => { const ts = 6.6 + k * 2.6, a = seg(t, ts, ts + 1.0); m.visible = outside && a > 0 && a < 1; if (!m.visible) return; m.position.set(HQ.x + 1.6, lerp(0, 30.4, easeInOut(seg(ts, 6.0, 16.6))), WZ + 0.06); m.scale.setScalar(1 + a * 1.5); m.material.opacity = (1 - a) * 0.9; });
        // ---- câmera
        const C = (p, l, fov, shake = 0) => { cam.p.copy(p); cam.l.copy(l); cam.fov = fov; cam.shake = shake; };
        const KP = kaito.root.position, R3 = (x, y, z) => new THREE.Vector3(x, y, z);
        if (t < 2.6) C(P(0.3, 1.75, 3.6), P(0, 1.95, lerp(13, 6.2, seg(t, 0, 4.6))), 34 - t * 2, 0.2);
        else if (t < 5.3) C(P(-0.6, 1.55, 7.0), P(-0.4, 1.4, 1.4), 40, 0.3);
        else if (t < 8.6) C(R3(HQ.x + 6, 1.2, WZ + 7.5), R3(HQ.x + 2, KP.y + 2.5, WZ), 60);
        else if (t < 13.4) { const y = KP.y; C(R3(HQ.x + 11, y + 0.5, WZ + 4.5), R3(HQ.x + 2.2, y + 1.2, WZ + 0.6), 46, 0.2); }
        else if (t < 16.6) { const y = KP.y; C(R3(HQ.x + 2.2, y + 6.5, WZ + 3.4), R3(HQ.x + 2, y, WZ + 0.6), 56); }
        else if (t < 18) C(R3(HQ.x - 3, 26, WZ + 9), R3(HQ.x + 2, 30.6, WZ), 50);
        else if (t < 22.6) { const z = KP.z; C(R3(KP.x + 0.4, 1.5, z + 3.2), R3(KP.x, 1.4, z), 50); }
        else if (t < 27.2) C(P(-1.4, 1.5, -21.0), P(2.4, 1.2, -21.0), 54);
        else if (t < 32) C(P(0.3, 1.5, -6.6), R3(KP.x, 1.5, KP.z), 48);
        else if (t < 40.2) { const u = seg(t, 32, 40.2); C(P(2.6 - u * 1.2, 2.2, 10.5), P(-0.4, 1.6 + u * 0.6, 1.5 + u * 2), 58); }
        else if (t < 43.6) C(P(1.4, 1.7, 3.4), P(0.2, 1.6, 6.6), 46);
        else if (t < 47.6) C(P(0, 2.4, 4.0), P(0, 2.7, 8), 46);                                                         // o holograma
        else if (t < 51.6) C(P(-0.2, 1.55, 7.6), R3(KP.x, 1.5, KP.z), 36);
        else if (t < 55.6) C(P(-2.6, 1.6, 7.8), R3(KP.x, 1.5, KP.z), 44);
        else if (t < 62) C(P(-3.6, 1.6, 7.4), P(-0.3, 1.45, 6.0), 50);
        else if (t < 66.2) C(P(0.4, 1.6, 7.0), P(0, 1.4, -4), 54, 0.2);
        else if (t < 69.6) C(P(3.2, 2.0, 5.4), P(0, 1.1, 1.0), 56, 0.4);
        else if (t < 72) C(P(0.2, 1.0, 4.6), P(0, 1.6, -4), 50);
        else if (t < 75.4) C(P(0, 6, 7.5), P(0, 0.4, 1.6), 58, t < 72.8 ? 0.8 : 0.1);
        else if (t < 80.4) C(P(0.6, 1.2, 1.4), P(0, 2.0, -0.6), 42);
        else if (t < 84.6) { const u = easeInOut(seg(t, 80.4, 84.6)); C(P(0.25, 2.0, 0.9 - u * 0.4), P(0, 1.95, -0.6), 34 - u * 8); }
        else C(P(-0.9, 1.0, 0.8), P(-0.9, 1.05, 2.2), 36, 0.6);
        // ---- tela
        if (t < 5.3) F.stage.fx.uVignette.value = 1.6;
        if (t >= 72 && t < 72.6) F.stage.fx.uFreeze.value = 0.3;
        F.stage.flash(1, 0.85, 0.5, pulse(t, 72, 72.4, 0.05) * 0.4);
        if (t >= 88.8) F.stage.flash(0, 0, 0, sseg(t, 88.8, 89.3));
        F.end(T);
      },
    };
  },
};
