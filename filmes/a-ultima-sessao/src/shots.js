// The shots of "A Última Sessão". Each: build(E) → { S, update(t), post(t), grade(t) }, t in film seconds.
import * as THREE from 'three';
import { aim } from './stage.js';
import { ss, seg, clamp, lerp, eo, eio, track, TAU } from './lib.js';
import { fachada, chase, sala, cabine, lata, SCR, BF, G0, MQ } from './mundo.js';

const WARM = [.014, .007, .002], COOL = [.0, .004, .016];
const flick = t => 1 + .05 * Math.sin(7.3 * t) * Math.sin(3.1 * t);
const film = t => .93 + .07 * Math.sin(t * 47) * Math.sin(t * 13.7) + .03 * Math.sin(t * 91);   // projector flicker
const POST = (focus, aper = 7, bloom = .4) => ({ focus, aper, maxCoc: 10, bloom: { strength: bloom, radius: .55, threshold: 1.1 } });
const F = (S, z) => S.cam.position.z - z;
const H0 = .034, hand = (px, py, a, k = 1, dir = 1) => [px + dir * Math.sin(a) * H0 * .33 * k, py + (H0 * .79 - Math.cos(a) * H0 * .33) * k];
const grow = (m, s) => { m.visible = s > .001; m.scale.x = Math.max(.001, s); m.material.map.repeat.x = Math.max(.001, s); };
const lookScr = (S, p, t, o) => aim(S.cam, [...p, SCR.x, SCR.y - .005, SCR.z], t, o);

// S0: the cover — the Cine Estrela at night, the title on the marquee; bulbs chasing from the first frame
export function s0(E) {
  const A = fachada('cover'), { S } = A;
  return { S, update(t) { aim(S.cam, [0, .02, lerp(.31, .285, eo(seg(t, 0, 1.6))), 0, .02, -.1], t); chase(A.bulbs, t); },
    post() { return POST(F(S, -.085), 4, .45); }, grade() { return { vig: .4 }; } };
}

// the hall, shared by S1 (the beam lights one seat), S6 (the last session) and S7 (the town arrives)
function hall(E, mode) {
  const M = sala(), { S } = M, H = E.H;
  M.crowd.forEach(h => { h.m.visible = false; });
  return { M, S, H, beamK(t) {
      if (mode !== 'first') return 1;
      const on = seg(t, H.beam, H.beam + .12); if (on <= 0) return 0;
      const sputter = t < H.beam + .55 ? (Math.sin(t * 90) > -.2 ? 1 : .25) : 1;   // the lamp catches: two stutters, then steady
      return on * sputter; } };
}
// S1: the dark hall — the beam ignites over a single occupied seat
export function s1(E) {
  const { M, S, H, beamK } = hall(E, 'first');
  const P = track([[E.T0, [0, -.004, .25]], [H.beam + .6, [0, -.005, .235]], [E.T1 + .5, [.0, -.01, .16]]]);
  return { S, update(t) { lookScr(S, P(t), t); const k = beamK(t), f = film(t);
      M.beam.material.uniforms.k.value = 1.15 * k * f; M.beam.material.uniforms.time.value = t; M.setScreen(k, 0, f);
      M.sconces.forEach(g => g.userData.set(.08)); },
    post() { return POST(F(S, -.072), 6, .45); }, grade() { return { vig: .5, lift: COOL }; } };
}
// S6: the last session — close behind her; the old reel: the young Celeste laughing on the square
export function s6(E) {
  const { M, S, H } = hall(E, 'last');
  const P = track([[E.T0, [-.05, -.012, .13]], [H.oldFilm, [-.045, -.014, .11]], [E.T1 + .5, [-.035, -.015, .09]]]);
  const gx = SCR.x + .035, gy = SCR.y - .012;
  return { S, update(t) { aim(S.cam, [...P(t), SCR.x, SCR.y - .016, SCR.z], t); const f = film(t), o = ss(seg(t, H.oldFilm, H.oldFilm + 1.4));
      M.beam.material.uniforms.k.value = 1.1 * f; M.beam.material.uniforms.time.value = t; M.setScreen(1, o, f);
      M.girl.position.set(gx, gy, SCR.z - .0012);
      M.arm.position.set(gx + .0055, gy + .0118, SCR.z - .001); M.arm.rotation.z = 3.35 + .06 * Math.sin(t * 2.1);
      M.sconces.forEach(g => g.userData.set(.06)); },
    post() { return POST(F(S, -.075), 6, .45); }, grade() { return { vig: .5, lift: COOL }; } };
}
// S7: the turn — seats fill one by one behind her; on screen the girl waves; in the hall she waves back
export function s7(E) {
  const { M, S, H } = hall(E, 'last');
  const P = track([[E.T0 - .5, [.0, -.008, .14]], [H.fill[1], [.0, .004, .27]], [H.wave[0] + 1, [.0, .0, .23]], [H.wave[1] + 2, [.0, -.024, .14]], [E.T1, [.0, -.012, .2]]]);
  const gx = SCR.x + .035, gy = SCR.y - .012, N = M.crowd.length, C = M.cel.m.position;
  return { S, update(t) { lookScr(S, P(t), t); const f = film(t);
      M.beam.material.uniforms.k.value = 1.1 * f * (1 + .25 * ss(seg(t, H.wave[1], H.wave[1] + 1.5))); M.beam.material.uniforms.time.value = t; M.setScreen(1, 1, f);
      M.crowd.forEach(h => { const ti = H.fill[0] + (H.fill[1] - H.fill[0]) * Math.pow(h.i / N, .85), u = seg(t, ti, ti + .35); h.m.visible = u > 0;
        if (u > 0) { const s = h.m.userData.s0 || (h.m.userData.s0 = h.m.scale.x); h.m.scale.setScalar(s * lerp(.7, 1, eo(u))); h.m.userData.y0 ??= h.m.position.y; h.m.position.y = h.m.userData.y0 - .006 * (1 - eo(u)); } });
      // the girl on screen: laughing, then she turns to the camera and waves
      M.girl.position.set(gx, gy, SCR.z - .0012);
      const up = ss(seg(t, H.wave[0], H.wave[0] + .6)), wv = up * .32 * Math.sin((t - H.wave[0]) * 6.5);
      M.arm.position.set(gx + .0055, gy + .0118, SCR.z - .001); M.arm.rotation.z = lerp(3.35, 5.75, up) + wv;
      // and Dona Celeste, in the beam, raises her hand
      const cu = ss(seg(t, H.wave[1], H.wave[1] + .7)), cw = cu * .3 * Math.sin((t - H.wave[1]) * 5.5);
      M.halo.userData.set(.5 * cu * film(t)); M.hand.visible = cu > .02; M.hand.position.set(C.x + .0085, C.y + .002, C.z + .0006); M.hand.rotation.z = lerp(-2.6, -.35, cu) + cw;
      M.sconces.forEach(g => g.userData.set(.06 + .1 * ss(seg(t, H.fill[1], H.fill[1] + 3)))); },
    post(t) { return POST(F(S, -.075), lerp(6, 2.5, ss(seg(t, H.wave[0] - 3, H.wave[0]))), .45); },
    grade(t) { return { vig: .5, lift: COOL, fade: 1 - ss(seg(t, H.end, 90)) }; } };
}

// the booth, shared by S2 (Tião runs the film for her; the photo of Osvaldo) and S4 (the eve: the forgotten can)
function booth(E) { const B = cabine(), FY = BF - .014; return { B, S: B.S, H: E.H, FY }; }
function spinBooth(B, t, run = 1) { B.reels[0].rotation.z = -t * 2.2 * run; B.reels[1].rotation.z = -t * 3.1 * run; B.lbeam.material.uniforms.k.value = 1.1 * run * film(t); B.lbeam.material.uniforms.time.value = t; B.lensG.userData.set(.9 * run * film(t)); B.vents.userData.set(run ? 1 : .2); B.bulb.userData.set(.55 * flick(t)); }
export function s2(E) {
  const { B, S, H, FY } = booth(E);
  const P = track([[E.T0 - .5, [-.06, -.025, .34, -.06, -.03, -.1]], [H.photo[0], [-.02, -.02, .3, -.02, -.025, -.1]], [H.photo[1], [.15, .045, .2, .16, .045, -.12]], [E.T1 + .5, [.16, .05, .17, .17, .052, -.12]]]);
  return { S, update(t) { aim(S.cam, P(t), t); spinBooth(B, t);
      const peek = ss(seg(t, 12.0, 13.0)) * (1 - ss(seg(t, 16.0, 17.0)));
      B.tiao.pose(lerp(.06, .045, peek), FY, { dir: -1, armF: lerp(1.25, .6, peek), armB: .2, lean: .12 * peek }); B.glint.userData.set(0); },
    post(t) { return POST(F(S, lerp(-.095, -.12, ss(seg(t, E.H.photo[0], E.H.photo[1])))), 6, .4); }, grade() { return { vig: .45, lift: WARM }; } };
}
export function s4(E) {
  const { B, S, H, FY } = booth(E), K = B.tiao.k, C0 = B.can.position.clone();
  const P = track([[E.T0 - .5, [.11, -.03, .3, .12, -.05, -.1]], [E.T1 + .5, [.19, -.055, .22, .2, -.065, -.11]]]);
  return { S, update(t) { aim(S.cam, P(t), t); spinBooth(B, t, 0); B.lbeam.material.uniforms.k.value = 0; B.lensG.userData.set(0);
      const nx = lerp(.08, .2, eo(seg(t, E.T0, H.reach - .6))), walking = t < H.reach - .7;
      const bend = ss(seg(t, H.reach - .6, H.reach)) * (1 - ss(seg(t, H.take + .3, H.take + 1.1)));
      const aF = bend * .85 + ss(seg(t, H.take + .3, H.take + 1.1)) * 1.2;
      B.tiao.pose(nx, FY, { dir: 1, amp: walking ? 1 : 0, ph: nx / .014 * Math.PI / 2, armF: aF, armB: .2 * bend, lean: -.35 * bend });
      const got = t >= H.take, [hx, hy] = hand(nx, FY, aF, K, 1);
      if (got) { const k = ss(seg(t, H.take, H.take + .3)); B.can.position.set(lerp(C0.x, hx + .004, k), lerp(C0.y, hy, k), -.076); } else B.can.position.copy(C0);
      B.glint.position.set(B.can.position.x, B.can.position.y, B.can.position.z + .002); B.glint.userData.set(.9 * ss(seg(t, H.reach - 1.2, H.reach - .6)) * (got ? .3 : 1) * (.75 + .25 * Math.sin(t * 6))); },
    post() { return POST(F(S, -.1), 6, .42); }, grade() { return { vig: .45, lift: WARM }; } };
}

// S3: the façade — the cinema is sold; Tião, up the ladder, sets the letters: ÚLTIMA SESSÃO
export function s3(E) {
  const A = fachada('placa'), { S } = A, H = E.H, T = A.tiao, K = T.k;
  const P = track([[E.T0 - .5, [-.02, .0, .36, -.02, .0, -.1]], [H.letters[0], [.02, -.008, .3, .02, -.01, -.1]], [E.T1 + .5, [.01, .0, .33, .01, -.002, -.1]]]);
  A.ladder.position.set(.112, G0 + .045, -.075);
  return { S, update(t) { aim(S.cam, P(t), t); chase(A.bulbs, t, .8);
      const sp = eo(seg(t, H.sold, H.sold + .35)); A.sold.visible = sp > 0; A.sold.scale.setScalar(lerp(1.6, 1, sp)); A.sold.material.opacity = 1;
      // he climbs, then reaches left to the board, letter by letter
      const climb = ss(seg(t, H.letters[0] - 2.6, H.letters[0] - .4)), fy = lerp(G0 - .012, G0 + .03, climb);
      const n1 = seg(t, H.letters[0], H.letters[1]), n2 = seg(t, H.letters[1], H.letters[2]);
      const working = t > H.letters[0] - .2 && t < H.letters[2] + .3, tap = working ? Math.abs(Math.sin((t - H.letters[0]) * Math.PI / ((H.letters[1] - H.letters[0]) / 6))) : 0;
      T.pose(lerp(.16, .108, ss(seg(t, H.letters[0] - 3.4, H.letters[0] - 2.4))), fy, { dir: -1, amp: t < H.letters[0] - 2.4 && t > H.letters[0] - 3.4 ? 1 : 0, ph: t * 9, armF: working ? 1.55 + .25 * tap : .2, armB: climb * .9, legF: climb ? .25 * Math.sin(t * 6) * (1 - ss(seg(t, H.letters[0] - .6, H.letters[0]))) : undefined });
      grow(A.strips[0], Math.floor(n1 * 6 + .001) / 6); grow(A.strips[1], Math.floor(n2 * 6 + .001) / 6); },
    post() { return POST(F(S, -.085), 5, .45); }, grade() { return { vig: .42 }; } };
}

// S5: the forgotten can, from above: on the tape, in Osvaldo's hand, a name
export function s5(E) {
  const C = lata(), { S } = C, H = E.H;
  const P = track([[E.T0 - .5, [.0, -.004, .46, .0, -.004, -.11]], [E.T1 + .5, [.0, .0, .33, .0, .0, -.11]]]);
  return { S, update(t) { aim(S.cam, P(t), t, { roll: -.04 }); grow(C.strips[0], eo(seg(t, H.label, H.label + 1.5))); grow(C.strips[1], eo(seg(t, H.label + 1.9, H.label + 2.4))); },
    post() { return POST(F(S, -.106), 4, .35); }, grade() { return { vig: .5, lift: WARM }; } };
}
