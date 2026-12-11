// Ep. 3 — O Último Trem. At dusk the platform under the water empties out until only Tomi, Tomo and the station chief are left.
// The last train comes in; Tomo bought one ticket ("valid for both of us, more or less"); the door opens on the wrong side — the water
// side — and a shaft of light comes up through the puddle. Juninho sees a train "coming from the ground". Tomo pushes the wet ticket
// up through the surface: it carries Tomi's name, return trip, destination… the Restaurant of Silence. The puddle becomes a station.
import * as THREE from 'three';
import { mk, FY, titleOv, mottoOv } from '/engine/animation/shot.js';
import { cam, kick } from '/engine/cameras/camera.js';
import { hold, antic, walk, wob } from '/engine/animation/beats.js';
import { particles } from '/engine/environments/particles.js';
import { glow } from '/engine/core/kit.js';
import { seg, ss, lerp, clamp, eo } from '/engine/core/lib.js';
import { ticket, beam } from './props.js';

const DUSK = { sky: 'tarde', above: ['rua'], below: ['templo', 'estacao'] };
const at = (E, id) => E.TL.L[id].at, end = (E, id) => E.TL.L[id].end;
const X = -.02, CX = .05, TX = -.084, DOOR = X;   // Tomi/Tomo, the chief, the train when stopped (carriage 3's door lines up with Tomo)
const NIGHT = () => ({ lift: [0, .006, .03], gain: [.98, 1, 1.06] });
const trainIn = (t, H) => lerp(-.75, TX, eo(seg(t, H.arrive - 3.2, H.arrive)));
// reading pose: ticket held up in front of the face. The ticket is counter-rotated so it stays level.
const READ = { shF: 1.25, elF: 1.05, shB: -.05, elB: .3 };

// S0 — cover + L1: dusk. Tomi alone at the puddle; under the water a lit train glides past and is gone.
export const s0 = E => mk(E, DUSK, W => {
  const tomi = W.up('tomi', -.03), tomo = W.down('tomo', -.03), H = E.H;
  const C = cam([[0, { p: [0, .03, .36], at: [0, .03, -.03] }], [E.T1, { p: [-.01, -.004, .2], at: [-.01, -.006, -.04] }]]);
  return { cam: C,
    act(t) { W.train.set(lerp(-.7, .8, seg(t, H.pass, H.pass + 5)), 1.3);
      const o = { expr: t < 1.2 ? 'neutral' : 'awe', look: [.4, -1], noBlink: t > 1.5 };
      tomi.pose(X, FY, o); tomo.pose(X, FY, { ...o, mute: true }); },
    ov: t => ({ title: titleOv(t, 2.7) }), grade: () => ({ sat: .95 }) };
});
// S1 — L2 (other side, flipped): the platform. Tomo, very official, shows off the "9番線" sign and the clock; passengers wait.
export const s1 = E => mk(E, DUSK, W => {
  const tomo = W.down('tomo', -.03), H = E.H, L2 = at(E, 'L2');
  const pax = [W.down('npc', -.036, { seed: 21 }), W.down('npc', -.038, { seed: 22, shirt: '#3a4a6a' }), W.down('npcKid', -.034, { seed: 23 })];
  const C = cam([[E.T0, { p: [X + .01, -.045, .16], at: [X + .01, -.043, -.06] }], [E.T1, { p: [X + .004, -.04, .13], at: [X + .004, -.038, -.06] }]]);
  return { cam: C, flip: true,
    act(t) { const pt = hold(t, L2 - .2, L2 + 1.4, .35, .3), cl = hold(t, L2 + 1.5, E.T1 + 1, .35);
      tomo.pose(X, FY, { dir: 1, expr: 'smug', shF: pt > .1 ? lerp(.1, 2.5, pt) : lerp(.1, 1.5, cl), elF: pt > .1 ? .05 : .05, shB: -.3, elB: 1.6, look: pt > .1 ? [1, 1] : [-1, .6], nod: .03 * Math.sin(t * 3) });
      pax[0].pose(.055, FY, { dir: -1, expr: 'neutral', look: [-1, 0] }); pax[1].pose(.085, FY, { dir: -1, expr: 'sleepy' }); pax[2].pose(-.07, FY, { dir: 1, expr: 'curious' }); },
    grade: NIGHT, post: () => ({ aper: 2.8, bloom: { strength: .45 } }) };
});
// S2 — L3: both worlds, wide. One by one everybody leaves — the people at the street above and the passengers below — until the
// platform is empty except for the station chief, who steps out of his booth.
export const s2 = E => mk(E, DUSK, W => {
  const tomi = W.up('tomi', -.03), tomo = W.down('tomo', -.03), H = E.H, Lv = H.leave;
  const up = [W.up('npc', -.036, { seed: 31 }), W.up('npc', -.04, { seed: 32, shirt: '#e0574a' })];
  const dn = [W.down('npc', -.036, { seed: 21 }), W.down('npc', -.038, { seed: 22, shirt: '#3a4a6a' }), W.down('npcKid', -.034, { seed: 23 })];
  const chefe = W.down('chefe', -.036);
  const C = cam([[E.T0, { p: [0, .004, .34], at: [0, .002, -.05] }], [E.T1, { p: [.004, -.004, .28], at: [.004, -.006, -.05] }]]);
  return { cam: C,
    act(t) {
      [[up[0], .05, .2, Lv + .2], [up[1], -.09, -.26, Lv + 1.4]].forEach(([p, x0, x1, t0]) => { const w = walk(t, t0, t0 + 3.2, x0, x1, { stride: .014 }); p.pose(w.x, FY, { dir: w.dir, amp: w.amp, ph: w.ph, expr: 'neutral' }); });
      [[dn[0], .055, .24, Lv + .7], [dn[1], .085, .27, Lv + 2.2], [dn[2], -.07, -.25, Lv + 3.1]].forEach(([p, x0, x1, t0]) => { const w = walk(t, t0, t0 + 2.8, x0, x1, { stride: .013 }); p.pose(w.x, FY, { dir: w.dir, amp: w.amp, ph: w.ph, expr: 'neutral' }); });
      const cw = walk(t, Lv + 3.6, Lv + 5.2, .16, CX, { stride: .014 });
      chefe.pose(cw.x, FY, { dir: -1, amp: cw.amp, ph: cw.ph, expr: 'neutral', shB: -.3, elB: 1.5 });
      const lonely = seg(t, Lv + 2, Lv + 4), o = { expr: lonely > .5 ? 'worried' : 'curious', look: [lonely > .5 ? -1 : 1, -1] };
      tomi.pose(X, FY, o); tomo.pose(X, FY, { ...o, look: [1, 1], expr: 'neutral' }); },
    grade: () => ({ sat: .9, expo: .97 }) };
});
// S3 — L4 (flipped): the chief, hand cupped to his mouth: "last call!" The last train slides in behind him and stops.
export const s3 = E => mk(E, DUSK, W => {
  const chefe = W.down('chefe', -.036), tomo = W.down('tomo', -.03), H = E.H, L4 = at(E, 'L4');
  const C = cam([[E.T0, { p: [CX - .006, -.05, .13], at: [CX - .01, -.052, -.06] }], [H.arrive + .2, { p: [CX - .01, -.052, .14], at: [CX - .014, -.05, -.06] }], [E.T1, { p: [CX - .02, -.05, .2], at: [CX - .025, -.045, -.06] }]]);
  return { cam: C, flip: true,
    camExtra: t => ({ shake: kick(t, H.arrive, .0008, .5) }),
    act(t) { W.train.set(trainIn(t, H) + wob(t, H.arrive, .004, 10, 5), 1.3);
      const call = hold(t, L4 - .3, end(E, 'L4') + .2, .3, .3);
      chefe.pose(CX, FY, { dir: -1, expr: call > .3 ? 'determined' : 'neutral', shF: lerp(.1, 2.0, call), elF: lerp(.25, 2.1, call), shB: -.3, elB: 1.5, look: [-1, .3], nod: .05 * call });
      tomo.pose(X, FY, { dir: 1, expr: 'happy', look: [1, 0] }); },
    grade: NIGHT, post: () => ({ aper: 3, bloom: { strength: .5 } }) };
});
// S4 — L5–L6: Tomi above, worried ("do I need a ticket?"); Tomo below whips out a ticket and holds it up to the surface.
export const s4 = E => mk(E, DUSK, W => {
  const tomi = W.up('tomi', -.03), tomo = W.down('tomo', -.03), H = E.H, L6 = at(E, 'L6');
  const tk = ticket(W.J, { ppm: 40000 }); tomo.hold(tk.g, true, [.002, -.003, .001]);
  const C = cam([[E.T0, { p: [X, .016, .12], at: [X, .016, -.03] }], [L6 - .4, { p: [X, .0, .14], at: [X, -.002, -.03] }], [E.T1, { p: [X, -.006, .13], at: [X, -.008, -.03] }]]);
  return { cam: C,
    act(t) { W.train.set(TX, 1.3);
      const up = antic(t, H.ticket - .3, H.ticket + .3, 0, 1), sh = lerp(.1, 2.3, up), el = lerp(.25, .2, up);
      tk.g.visible = t > H.ticket - .1; tk.g.rotation.z = -(sh + el) + Math.PI / 2 * 0;
      tomi.pose(X, FY, { expr: t < L6 ? 'worried' : 'surprised', look: [0, -1], shF: -.3, elF: 1.4, shB: -.3, elB: 1.4 });
      tomo.pose(X, FY, { expr: t < H.ticket ? 'smug' : 'happy', shF: sh, elF: el, look: [0, 1] }); },
    post: () => ({ aper: 3.2 }) };
});
// S5 — L7–L8: "One? Only one?" — Tomi leans down to the water; Tomo shrugs, hand wobbling: "more or less".
export const s5 = E => mk(E, DUSK, W => {
  const tomi = W.up('tomi', -.03), tomo = W.down('tomo', -.03), H = E.H, L7 = at(E, 'L7'), L8 = at(E, 'L8');
  const tk = ticket(W.J, { ppm: 40000 }); tomo.hold(tk.g, false, [.002, -.003, -.001]);
  const C = cam([[E.T0, { p: [X - .006, .026, .085], at: [X - .002, .026, -.03] }], [L8 - .3, { p: [X - .004, -.026, .11], at: [X, -.03, -.03] }], [E.T1, { p: [X, -.03, .11], at: [X, -.032, -.03] }]]);
  return { cam: C,
    act(t) { W.train.set(TX, 1.3);
      const lean = ss(seg(t, L7 - .2, L7 + .5));
      tomi.pose(X, FY, { expr: t < L8 ? 'shock' : 'worried', bow: .2 * lean, shF: lerp(.1, 1.3, hold(t, L7, end(E, 'L7') + .3, .2, .3)), elF: .1, look: [0, -1] });
      const shrug = hold(t, H.shrug - .2, H.shrug + 1.4, .25, .3), wobble = .25 * Math.sin(t * 10) * hold(t, H.shrug + .6, end(E, 'L8') + .4, .2, .2);
      tk.g.rotation.z = -(lerp(-.05, .9, shrug) + lerp(.2, 1.3, shrug));
      tomo.pose(X, FY, { expr: t < L8 ? 'happy' : 'smug', shB: lerp(-.05, .9, shrug), elB: lerp(.2, 1.3, shrug), shF: lerp(.1, 1.0, shrug) + wobble, elF: lerp(.25, 1.4, shrug), nod: .1 * shrug + .05 * wobble, look: [0, 1] }); },
    post: () => ({ aper: 3.2 }) };
});
// S6 — L9 (flipped): the train's door on the near side — the water side — lights up and opens; a shaft of light pours down through
// the surface into the street above.
export const s6 = E => mk(E, DUSK, W => {
  const tomo = W.down('tomo', -.03), chefe = W.down('chefe', -.036), H = E.H;
  const B = beam(W.S, DOOR, -.016, .05, -.04, .016, '#d9ecff'), G1 = glow(W.J, .03, '#e6f2ff'); G1.position.set(DOOR, .015, -.055);
  const G2 = glow(W.S, .05, '#cfe4ff'); G2.position.set(DOOR, 0, -.02);
  const C = cam([[E.T0, { p: [DOOR + .03, -.04, .2], at: [DOOR + .02, -.035, -.06] }], [H.door + .5, { p: [DOOR + .01, -.03, .19], at: [DOOR, -.02, -.06] }], [E.T1, { p: [DOOR, -.02, .2], at: [DOOR, -.01, -.06] }]]);
  return { cam: C, flip: true,
    act(t) { W.train.set(TX, 1.3); const k = ss(seg(t, H.door, H.door + 1.2));
      B.userData.set(.55 * k); G1.userData.set(1.2 * k); G2.userData.set(.6 * k);
      tomo.pose(X, FY, { dir: 1, expr: k > .3 ? 'awe' : 'happy', look: [0, -1], shF: .6 * k, elF: .1 });
      chefe.pose(CX, FY, { dir: -1, expr: k > .3 ? 'surprised' : 'neutral', look: [-1, -.5], shB: -.3, elB: 1.5 }); },
    grade: NIGHT, post: () => ({ aper: 2.6, bloom: { strength: .55 } }) };
});
// S7 — L10–L11: our side. Tomi stands in the light coming up from the puddle; the chief (upside down below) points at the gap.
// Juninho runs in, skids to a stop and stares at the ground: "a train… from the ground?"
export const s7 = E => mk(E, DUSK, W => {
  const tomi = W.up('tomi', -.03), tomo = W.down('tomo', -.03), chefe = W.down('chefe', -.036), jun = W.up('juninho', -.034), H = E.H, L10 = at(E, 'L10'), L11 = at(E, 'L11');
  const B = beam(W.S, DOOR, -.016, .05, -.04, .016, '#d9ecff'), G2 = glow(W.S, .05, '#cfe4ff'); G2.position.set(DOOR, 0, -.02);
  const C = cam([[E.T0, { p: [X + .03, .0, .2], at: [X + .03, -.002, -.04] }], [L11 - .6, { p: [X + .035, .008, .22], at: [X + .035, .006, -.04] }], [E.T1, { p: [X + .04, .014, .2], at: [X + .04, .012, -.04] }]]);
  return { cam: C,
    act(t) { W.train.set(TX, 1.3); B.userData.set(.5 + .05 * Math.sin(t * 3)); G2.userData.set(.6);
      const pt = hold(t, L10 + .3, end(E, 'L10') + .3, .3, .3);
      chefe.pose(CX, FY, { dir: -1, expr: 'determined', shF: lerp(.1, 1.0, pt), elF: .05, shB: -.3, elB: 1.5, look: [-1, 1] });
      const w = walk(t, H.jun, L11 + .2, .17, .055, { stride: .017 }), brake = wob(t, L11 + .2, .14, 16, 5), stare = t > L11 + 1.2;
      jun.pose(w.x, FY, { dir: -1, amp: w.amp, ph: w.ph, expr: stare ? 'shock' : 'worried', lean: brake + (stare ? .15 : 0), shF: t > L11 && !stare ? 2.2 : .1, elF: .2, look: stare ? [-1, -1] : [-1, 0], noBlink: stare });
      const o = { expr: 'awe', look: [0, -1], noBlink: true, shF: .3, elF: .2, shB: .3, elB: .2 };
      tomi.pose(X, FY, o); tomo.pose(X, FY, { ...o, look: [0, 1], expr: 'happy', mute: true }); },
    grade: () => ({ sat: .95 }), post: () => ({ aper: 3, bloom: { strength: .45 } }) };
});
// S8 — L12–L13: Tomo pushes the ticket up through the surface; Tomi crouches and takes it, dripping. Push in to read it.
export const s8 = E => mk(E, DUSK, W => {
  const tomi = W.up('tomi', -.03), tomo = W.down('tomo', -.03), H = E.H, L13 = at(E, 'L13');
  const tkJ = ticket(W.J, { ppm: 40000 }); tomo.hold(tkJ.g, true, [.002, -.003, .001]);
  const tk = ticket(W.S); tomi.hold(tk.g, true, [.002, .003, .001]); tk.wet(1); tk.dest(0);
  const drops = particles(W.S, { kind: 'dot', n: 40, box: [-.006, .006, -.02, .0, -.03, -.025], vel: [0, -.03], size: 30, col: '#cfe6ff', gain: .9, seed: 31 });
  W.water.drop(X + .006, H.push + .4, .8);
  // where the reading hand ends up (for the push-in)
  tomi.pose(X, FY, { ...READ }); const hw = tomi.handWorld(true);
  const C = cam([[E.T0, { p: [X, .006, .12], at: [X, .0, -.03] }], [H.grab + .5, { p: [X + .004, .01, .11], at: [X + .004, .006, -.03] }], [L13 - .4, { p: [hw.x, hw.y + .001, .07], at: [hw.x, hw.y + .001, hw.z], focus: hw.z }], [E.T1, { p: [hw.x, hw.y + .001, .062], at: [hw.x, hw.y + .001, hw.z], focus: hw.z }]]);
  return { cam: C,
    act(t) { W.train.set(TX, 1.3);
      const c = ss(seg(t, E.T0 + .2, H.push)) * (1 - ss(seg(t, H.grab + .4, H.grab + 1.4))), reach = antic(t, H.push - .6, H.push + .4, 0, 1);
      const has = t > H.grab, rd = ss(seg(t, H.grab + .6, L13 - .5));
      const sh = has ? lerp(.55, READ.shF, rd) : lerp(.1, .55, reach), el = has ? lerp(-.05, READ.elF, rd) : lerp(.25, -.05, reach);
      tomi.pose(X, FY, { crouch: .75 * c, shF: sh, elF: el, look: rd > .5 ? [.6, .4] : [1, -1], expr: has ? 'curious' : 'awe' });
      tk.g.visible = has; tk.g.rotation.z = -(sh + el); tk.wet(1 - .6 * seg(t, H.grab, L13));
      drops.userData.set(t, has ? 1 - seg(t, H.grab + .8, H.grab + 2.4) : 0); const p = tomi.handWorld(true); drops.position.set(p.x, p.y, 0);
      const up = antic(t, H.push - .5, H.push + .2, 0, 1);
      tkJ.g.visible = t < H.grab; tkJ.g.rotation.z = -(lerp(.1, .55, up) + lerp(.25, -.05, up));
      tomo.pose(X, FY, { crouch: .75 * c, shF: lerp(.1, .55, up), elF: lerp(.25, -.05, up), look: [1, 1], expr: has ? 'happy' : 'determined' }); },
    post: t => ({ aper: t > L13 - .6 ? 1.6 : 3 }) };
});
// S9 — L14 (flipped): Tomo, hopping with impatience: "read it! read!"
export const s9 = E => mk(E, DUSK, W => {
  const tomo = W.down('tomo', -.03);
  const C = cam([[E.T0, { p: [X + .002, -.032, .09], at: [X + .004, -.032, -.03] }], [E.T1, { p: [X + .002, -.03, .08], at: [X + .004, -.03, -.03] }]]);
  return { cam: C, flip: true,
    act(t) { W.train.set(TX, 1.3); const h = Math.abs(Math.sin(t * 11));
      tomo.pose(X, FY, { dir: 1, expr: 'determined', hop: .002 * h, shF: 1.9 + .4 * Math.sin(t * 11), elF: .3, shB: 1.7 - .4 * Math.sin(t * 11), elB: .3, look: [0, 1], nod: .06 * Math.sin(t * 11) }); },
    grade: NIGHT, post: () => ({ aper: 4 }) };
});
// S10 — L15: insert — the ticket in Tomi's hand. The water stain drains away and the destination surfaces: Restaurante do Silêncio.
export const s10 = E => mk(E, DUSK, W => {
  const tomi = W.up('tomi', -.03), H = E.H;
  const tk = ticket(W.S); tomi.hold(tk.g, true, [.002, .003, .001]); tk.wet(.4);
  tomi.pose(X, FY, { ...READ }); const hw = tomi.handWorld(true);
  const C = cam([[E.T0, { p: [hw.x + .002, hw.y + .002, .058], at: [hw.x + .001, hw.y + .001, hw.z], focus: hw.z }], [E.T1, { p: [hw.x + .003, hw.y + .001, .046], at: [hw.x + .001, hw.y + .001, hw.z], focus: hw.z }]]);
  return { cam: C,
    act(t) { W.train.set(TX, 1.3); const r = ss(seg(t, H.reveal, H.reveal + 1.1));
      tk.dest(r); tk.wet(.4 * (1 - r));
      tomi.pose(X, FY, { ...READ, still: true, expr: r > .5 ? 'surprised' : 'curious', look: [.6, .4] }); tk.g.rotation.z = -(READ.shF + READ.elF); },
    post: () => ({ aper: 1.4 }) };
});
// S11 — L16 (flipped): Tomo rubs his belly: "great, I'm starving". He steps into the lit door and waves Tomi in.
export const s11 = E => mk(E, DUSK, W => {
  const tomo = W.down('tomo', -.03), chefe = W.down('chefe', -.036), L16 = at(E, 'L16');
  const G1 = glow(W.J, .03, '#e6f2ff'); G1.position.set(DOOR, .015, -.055); G1.userData.set(1.1);
  const C = cam([[E.T0, { p: [X + .006, -.034, .12], at: [X + .008, -.032, -.05] }], [E.T1, { p: [X + .01, -.04, .17], at: [X + .01, -.036, -.05] }]]);
  return { cam: C, flip: true,
    act(t) { W.train.set(TX, 1.3);
      const rub = hold(t, L16 - .2, end(E, 'L16') + .3, .25, .3), wave = seg(t, end(E, 'L16') + .4, E.T1 + 1);
      tomo.pose(X, FY, { dir: 1, expr: rub > .3 ? 'laugh' : 'happy', shF: wave > 0 ? 2.3 + .35 * Math.sin(t * 9) : lerp(.1, .5, rub) + .15 * rub * Math.sin(t * 12), elF: wave > 0 ? .3 : lerp(.25, 1.6, rub), shB: lerp(-.05, .3, rub), elB: lerp(.2, 1.4, rub), look: wave > 0 ? [0, -1] : [1, .3] });
      chefe.pose(CX, FY, { dir: -1, expr: 'happy', shB: -.3, elB: 1.5, look: [-1, 0] }); },
    grade: NIGHT, post: () => ({ aper: 3, bloom: { strength: .55 } }) };
});
// S12 — L17 → end: the whistle. Under the street the puddle lights up like a platform — a row of lamps along the waterline — while
// Tomi (ticket in hand) and Juninho stare. Slow crane up into the dusk. Motto + next episode.
export const s12 = E => mk(E, DUSK, W => {
  const tomi = W.up('tomi', -.03), tomo = W.down('tomo', -.03), jun = W.up('juninho', -.034), H = E.H, DUR = E.TL.DUR;
  const tk = ticket(W.S, { ppm: 30000 }); tomi.hold(tk.g, true, [.002, .003, .001]); tk.dest(1);
  const lamps = [...Array(9)].map((_, k) => { const g = glow(W.S, .02, '#ffe2a8'); g.position.set(-.16 + k * .04, -.003, -.02); return g; });
  const F = particles(W.S, { kind: 'dot', n: 90, box: [-.15, .15, -.03, .03, -.05, 0], vel: [0, .004], size: 55, col: '#ffe9b8', gain: 1.1, seed: 12 });
  const C = cam([[E.T0, { p: [X + .02, .004, .16], at: [X + .02, .002, -.04] }], [H.lights + 3, { p: [X + .02, .02, .26], at: [X + .02, .02, -.05] }], [DUR, { p: [X + .02, .075, .34], at: [X + .02, .1, -.08] }]]);
  return { cam: C,
    camExtra: t => ({ shake: kick(t, H.whistle, .0006, .6) }),
    act(t) { W.train.set(TX + .6 * ss(seg(t, H.whistle + 1, DUR)), 1.3);
      lamps.forEach((g, k) => g.userData.set(.8 * ss(seg(t, H.lights + Math.abs(k - 4) * .25, H.lights + Math.abs(k - 4) * .25 + .5)) * (1 + .08 * Math.sin(t * 4 + k))));
      F.userData.set(t, ss(seg(t, H.lights, H.lights + 2)));
      tk.g.rotation.z = -(.3 + .3);
      const o = { expr: t > H.lights ? 'awe' : 'happy', look: [0, -1], shF: .3, elF: .3, noBlink: t > H.lights };
      tomi.pose(X, FY, o); tomo.pose(X, FY, { ...o, look: [0, 1], mute: true });
      jun.pose(X + .032, FY, { dir: -1, expr: t > H.lights ? 'awe' : 'surprised', look: [-.4, -1] }); },
    ov: t => { const m = mottoOv(t, DUR); return { motto: m, subs: 1 - m }; },
    grade: t => ({ expo: 1 - .1 * ss(seg(t, DUR - 6, DUR)) }), post: () => ({ aper: 2.6, bloom: { strength: .5 } }) };
});
