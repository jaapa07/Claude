// The shots of "O Farol que Apagava às Seis". Each: build(E) → { S, update(t), post(t), grade(t) }, t in film seconds.
import { aim } from './stage.js';
import { ss, seg, clamp, lerp, eio, eo, track, TAU } from './lib.js';
import { baia, torre, galeria, moveWaves, ISL, LH, VILLAGE, FAR, stepPos, STEP, TOP, FL, FWIN } from './mundo.js';

const WARM = [.014, .007, .002];
const flick = t => 1 + .05 * Math.sin(7.3 * t) * Math.sin(3.1 * t);
const POST = (focus, aper = 6, bloom = .4) => ({ focus, aper, maxCoc: 10, bloom: { strength: bloom, radius: .55, threshold: 1.05 } });
const F = (S, z) => S.cam.position.z - z;
const on = (t, a, b) => (t >= a && t < b) ? 1 : 0;
// three blinks starting at the given times (each ~.45 s)
const blinks = (t, ts, d = .42) => ts.reduce((k, a) => Math.max(k, ss(seg(t, a, a + .06)) * (1 - ss(seg(t, a + d - .08, a + d)))), 0);
// the lighthouse state over time: k = brightness, phi = rotation (the beam freezes when it stops)
function lhState(H, t, offs) {
  let k = 1, stopAt = null;
  for (const [stop, off, back] of offs) {
    if (t >= stop && t < back) { stopAt = stop; k = t < off ? 1 : 1 - ss(seg(t, off, off + .25)); }
    if (t >= back) k = Math.min(k, ss(seg(t, back, back + .35)) * (1 + .6 * Math.exp(-(t - back) * 4)));
  }
  const phi = (stopAt ?? t) * 1.15 + .9;
  return { k, phi };
}
function vilLights(B, k) { B.vil.material.emissiveIntensity = 2.2 * k; B.city.material.emissiveIntensity = 1.6 * k; }

// S0 0–8: the cover: the lighthouse at dusk, its beam turning; the title lifts away; the beam stops; the light goes OUT; it comes back
export function s0(E) {
  const B = baia(), { S } = B, H = E.H;
  B.lia.g.visible = B.ze.g.visible = B.boat.visible = B.oar.visible = B.rower.g.visible = false;
  B.title.position.set(-.035, .055, -.07);
  const P = track([[0, [.04, .004, .44, .05, .0, -.1]], [4, [.07, .008, .38, .075, .006, -.1]], [8.2, [.08, .01, .34, .085, .008, -.1]]]);
  return { S, update(t) { aim(S.cam, P(t), t); moveWaves(B.ws, t);
      const L = lhState(H, t, [[H.stop, H.off, H.on]]); B.LL.set(L.phi, L.k); B.lampWin.userData.set(L.k);
      const u = ss(seg(t, H.lift, H.lift + 1.1)); B.title.position.set(-.035 - .02 * u, .055 + .11 * u, -.07 + .02 * u); B.title.rotation.z = .18 * u; B.title.visible = u < .99;
      B.farWin.userData.set(0); B.farGlow.userData.set(0); vilLights(B, 1); },
    post() { return POST(F(S, -.1), 5, .45); }, grade(t) { return { vig: .42, expo: lerp(1, .9, ss(seg(t, H.off, H.off + .5)) * (1 - ss(seg(t, H.on, H.on + .5)))) }; } };
}

// S1 8–19.5: the village: everyone has a theory; Lia on the pier, staring at the island
export function s1(E) {
  const B = baia(), { S } = B, H = E.H;
  B.title.visible = false; B.boat.visible = B.oar.visible = false; B.rower.g.visible = false;
  const P = track([[7.6, [-.36, -.036, .27, -.36, -.032, -.06]], [13, [-.28, -.036, .28, -.28, -.032, -.06]], [19.8, [-.13, -.034, .36, -.12, -.03, -.06]]]);
  return { S, update(t) { aim(S.cam, P(t), t); moveWaves(B.ws, t);
      const L = lhState(H, t, []); B.LL.set(L.phi, L.k); B.lampWin.userData.set(1); B.farWin.userData.set(0); B.farGlow.userData.set(0); vilLights(B, 1);
      // Seu Zé mends a net by his door; Lia walks out to the end of the pier and stops
      const mend = Math.sin(t * 2.2); B.ze.pose(-.385, -.052, { dir: 1, lean: .25, armF: .9 + .25 * mend, armB: .7 - .2 * mend });
      const lx = lerp(-.25, -.112, eo(seg(t, 12.4, 16.4))), walking = t > 12.4 && t < 16.2;
      B.lia.pose(lx, VILLAGE.pierY + .0028, { dir: 1, amp: walking ? 1 : 0, ph: lx / .01 * Math.PI / 2, armF: t > 16.8 ? .3 * ss(seg(t, 16.8, 17.4)) : 0 }); },
    post() { return POST(F(S, -.06), 6, .42); }, grade() { return { vig: .42 }; } };
}

// S2 19.5–28.5: she takes her father's little boat and rows to the island
export function s2(E) {
  const B = baia(), { S } = B, H = E.H;
  B.title.visible = false; B.lia.g.visible = B.ze.g.visible = false;
  return { S, update(t) { moveWaves(B.ws, t);
      const u = seg(t, 19.2, 28.8), bx = lerp(-.1, .055, u), by = -.056 + .0012 * Math.sin(t * 1.6);
      aim(S.cam, [bx + .03, -.026, lerp(.3, .27, u), bx + .035, -.03, -.1], t);
      const L = lhState(H, t, []); B.LL.set(L.phi, L.k); B.lampWin.userData.set(1); B.farWin.userData.set(0); B.farGlow.userData.set(0); vilLights(B, 1);
      const pull = Math.sin((t - 19.2) / 1.9 * TAU);
      B.boat.position.set(bx, by, -.1); B.boat.rotation.z = .02 * Math.sin(t * 1.6 + 1);
      B.rower.pose(bx - .004, by + .001 - .0105, { dir: 1, legB: 1.45, legF: 1.38, lean: -.06 - .14 * pull, armF: .95 + .35 * pull, armB: .85 + .35 * pull });
      B.oar.position.set(bx + .004 + .004 * pull, by + .012, -.0995); B.oar.rotation.z = .25 - .5 * pull; },
    post() { return POST(F(S, -.1), 7, .45); }, grade() { return { vig: .45 }; } };
}

// S3 28.5–40.5: a hundred and twelve steps, in cutaway; at the top, Seu Damião and his clock
export function s3(E) {
  const T = torre(), { S } = T, H = E.H;
  return { S, update(t) {
      const s = (STEP.n - 2) * eio(seg(t, 28.3, H.top)), [lx, ly] = stepPos(s), dirx = Math.cos(s * STEP.dth) >= 0 ? 1 : -1, climbing = t < H.top - .1;
      T.lia.pose(lx, ly, { dir: dirx, amp: climbing ? 1 : 0, ph: s * Math.PI * .9 });
      const top = ss(seg(t, H.top - 2.2, H.top + 1.2)), cy = lerp(ly + .03, TOP + .035, top);
      aim(S.cam, [lerp(0, -.01, top), cy, lerp(.26, .3, top), lerp(0, -.01, top), cy - .004, -.1], t);
      // the keeper by the lens, watch in hand, looking at the clock
      T.dam.pose(.035, TOP + .006, { dir: -1, armF: 1.05, armB: 0, lean: .05 }); T.lia.g.visible = true;
      T.clock.set(5 + 58 / 60 + (t - 28) / 3600 * 60); T.lens.material.emissiveIntensity = 2.4 * flick(t); T.lensGlow.userData.set(.5 * flick(t));
      T.sconces.forEach((g, i) => g.userData.set(.55 * flick(t + i * 3))); },
    post() { return POST(F(S, -.1), 6, .45); }, grade() { return { vig: .45, lift: WARM }; } };
}

// S4 40.5–64.5: six o'clock: he switches the lamp off and looks across the bay; far away, a little light blinks three times
export function s4(E) {
  const G = galeria(), { S } = G, H = E.H;
  G.liaG.g.visible = false; G.cap.visible = false; G.hand.userData.set(0);
  const P = track([[40.3, [-.1, .085, .1, -.105, .093, -.06]], [43.2, [-.08, .06, .16, -.08, .064, -.06]], [47.5, [-.01, -.014, .33, -.01, -.02, -.08]], [64.8, [.025, -.02, .28, .03, -.025, -.08]]]);
  return { S, update(t) { aim(S.cam, P(t), t); moveWaves(G.ws, t);
      G.clock.set(5 + 59.5 / 60 + clamp((t - 40.5) / 2, 0, 1) * .5 / 60);
      const k = (1 - ss(seg(t, H.off2, H.off2 + .3))) + ss(seg(t, H.on2, H.on2 + .4)) * (1 + .5 * Math.exp(-(t - H.on2) * 3) * on(t, H.on2, 99));
      G.lens.material.emissiveIntensity = 2.6 * k * flick(t); G.lensGlow.userData.set(.85 * k * flick(t)); G.warm.userData.set(.22 * k);
      G.outBeam.material.uniforms.k.value = .55 * k; G.outBeam.rotation.z = -.02; G.outBeam.scale.x = .6 + .4 * Math.abs(Math.cos(t * 1.15));
      G.city.material.emissiveIntensity = 1.4 * lerp(.6, 1, 1 - Math.min(1, k));
      const b = blinks(t, H.blink, .3); G.farWin.userData.set(b); G.farGlow.userData.set(1.1 * b); G.reflect.userData.set(.35 * b);
      // Damião: hand on the switch, then still at the glass; turns his head a little toward Lia when he speaks
      const reach = ss(seg(t, H.off2 - .7, H.off2 - .1)) * (1 - ss(seg(t, H.off2 + .4, H.off2 + 1.1))) + ss(seg(t, H.on2 - .7, H.on2 - .1)) * (1 - ss(seg(t, H.on2 + .4, H.on2 + 1.2)));
      const facing = t > H.talk && t < H.on2 - .9 ? -1 : 1, dx = lerp(.06, -.13, reach * 0);
      G.dam.pose(.035 - .02 * reach, FL, { dir: reach > .2 ? -1 : facing, armF: 1.35 * reach, armB: 0, lean: .02 });
      // Lia peeks over the hatch at the left
      const peek = ss(seg(t, 44.2, 45.6)); G.lia.pose(-.07, FL - .03 + .024 * peek, { dir: 1, armF: .9 * peek, armB: 0 }); },
    post() { return POST(F(S, -.045), 5, .5); }, grade(t) { const k = (1 - ss(seg(t, H.off2, H.off2 + .3))) + ss(seg(t, H.on2, H.on2 + .4)); return { vig: .45, expo: lerp(.92, 1.05, Math.min(1, k)) }; } };
}

// S5 64.5–74.5: the lighthouse turning again over the bay; years go by; at six, it still goes out
export function s5(E) {
  const B = baia(), { S } = B, H = E.H;
  B.title.visible = false; B.lia.g.visible = B.ze.g.visible = B.boat.visible = B.oar.visible = B.rower.g.visible = false;
  const P = track([[64.2, [.0, .0, .52, .02, -.004, -.1]], [75, [.07, .006, .38, .08, .004, -.1]]]);
  return { S, update(t) { aim(S.cam, P(t), t); moveWaves(B.ws, t);
      const L = lhState(H, t, [[H.stop3, H.off3, 999]]); B.LL.set(L.phi, L.k); B.lampWin.userData.set(L.k);
      B.farWin.userData.set(0); B.farGlow.userData.set(0); vilLights(B, 1);
      B.sky.material.color.setScalar(lerp(1, .55, ss(seg(t, 66, 70))) * (1 - .25 * ss(seg(t, 70, 74)))); },
    post() { return POST(F(S, -.1), 5, .45); }, grade(t) { return { vig: .45, expo: lerp(1, .9, ss(seg(t, H.off3, H.off3 + .5))) }; } };
}

// S6 74.5–90: now it is Lia who switches it off; the little light still blinks; she answers, three times; the lighthouse turns again
export function s6(E) {
  const G = galeria(), { S } = G, H = E.H;
  G.dam.g.visible = false; G.lia.g.visible = false;
  const P = track([[74.2, [.02, -.012, .42, .03, -.018, -.08]], [84, [.06, -.016, .3, .07, -.022, -.08]], [90, [.02, -.006, .44, .02, -.012, -.08]]]);
  return { S, update(t) { aim(S.cam, P(t), t); moveWaves(G.ws, t);
      G.clock.set(6 + (t - 74.5) / 3600); 
      const k = ss(seg(t, H.on4, H.on4 + .4)) * (1 + .5 * Math.exp(-(t - H.on4) * 3) * on(t, H.on4, 99));
      G.lens.material.emissiveIntensity = 2.6 * k * flick(t); G.lensGlow.userData.set(.85 * k * flick(t)); G.warm.userData.set(.22 * k);
      G.outBeam.material.uniforms.k.value = .55 * k; G.outBeam.rotation.z = -.02; G.outBeam.scale.x = .6 + .4 * Math.abs(Math.cos(t * 1.15));
      G.city.material.emissiveIntensity = 1.4 * lerp(.6, 1, 1 - Math.min(1, k));
      const b = blinks(t, H.blink2); G.farWin.userData.set(b); G.farGlow.userData.set(1.1 * b); G.reflect.userData.set(.35 * b);
      // her answer: the lantern raised to the glass, three blinks
      const raise = ss(seg(t, H.answer[0] - 1.3, H.answer[0] - .5)) * (1 - ss(seg(t, H.answer[2] + .8, H.answer[2] + 1.6)));
      const a = blinks(t, H.answer, .45); G.liaG.pose(.06, FL, { dir: 1, armF: 1.35 * raise, armB: 0 });
      const hx = .06 + Math.sin(1.35 * raise) * .034 * .33 * 1.65, hy = FL + (.034 * .79 - Math.cos(1.35 * raise) * .034 * .33) * 1.65;
      G.hand.position.set(hx + .002, hy, -.043); G.hand.userData.set(raise > .05 ? .25 * raise + .9 * a : 0); },
    post() { return POST(F(S, -.045), 5, .5); }, grade(t) { const k = ss(seg(t, H.on4, H.on4 + .4)); return { vig: .45, expo: lerp(.92, 1.05, k), fade: 1 - ss(seg(t, H.end, 90)) }; } };
}
