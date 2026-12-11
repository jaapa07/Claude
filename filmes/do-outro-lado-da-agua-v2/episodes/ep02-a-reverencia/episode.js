// Ep. 2 — A Reverência. Tomo teaches Tomi to bow; Tomi's first try is a "sneeze". He practises at the bus stop (to a lamppost,
// to a stranger), Juninho thinks he's looking for coins, and the perfect bow lands on Seu Valdir, the bus driver, who has never been
// bowed to in thirty years and lets him ride free. Below, the reflection rolls with laughter. Through the bus window, in the water
// running beside it, the last train appears.
import * as THREE from 'three';
import { mk, FY, titleOv, mottoOv } from '/engine/animation/shot.js';
import { cam, kick } from '/engine/cameras/camera.js';
import { hold, antic, walk, wob } from '/engine/animation/beats.js';
import { particles } from '/engine/environments/particles.js';
import { seg, ss, lerp, clamp, eo, eio } from '/engine/core/lib.js';
import { bus, ball } from './props.js';

const DAY = { sky: 'dia', above: ['rua'], below: ['templo'] };
const STOP = { sky: 'dia', above: ['parada'], below: ['templo'] };
const at = (E, id) => E.TL.L[id].at, end = (E, id) => E.TL.L[id].end;
const BZ = -.045, BX = -.031;   // the bus plane and its x when stopped (door centre at x ≈ .03)
// a proper bow: straight back, eyes down, arms at the sides. k = 0…1
const bowPose = (k, o = {}) => ({ bow: .5 * k, shF: lerp(o.shF ?? .08, -.06, k), shB: lerp(o.shB ?? -.05, -.06, k), elF: lerp(o.elF ?? .25, .05, k), elB: lerp(o.elB ?? .2, .05, k), look: k > .3 ? [1, -1] : o.look, noBlink: k > .3 });
// the "sneeze": a snapped bow — down and back up in a third of a second, with a wobble
const snap = (t, t0) => { const u = seg(t, t0, t0 + .34); return Math.sin(Math.PI * u) ** .6 * (u > 0 && u < 1 ? 1 : 0); };
const busLive = (B, riders, t) => riders.forEach(([p, lx, kind, o]) => p.pose(lx, B.seatY(kind === 'adult'), { ...o, still: false }));

// S0 — cover + L1: the reflection gives the lesson. Wide cover, push in; on "assim" Tomo bows with perfect form; Tomi stares.
export const s0 = E => mk(E, DAY, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), H = E.H;
  const C = cam([[0, { p: [0, .03, .36], at: [0, .03, -.03] }], [E.T1, { p: [0, .0, .15], at: [0, .0, -.03] }]]);
  return { cam: C,
    act(t) { const b = hold(t, H.bow1, H.bow1 + 1.6, .7, .5);
      tomi.pose(0, FY, { expr: t < .6 ? 'neutral' : b > .2 ? 'awe' : 'curious', look: [0, -1] });
      const finger = t < H.bow1 - .3 ? 1 : 0;
      tomo.pose(0, FY, { expr: b > .2 ? 'tender' : 'smug', ...bowPose(b), shF: finger ? 2.6 : bowPose(b).shF, elF: finger ? -.2 : bowPose(b).elF, look: b > .3 ? [1, -1] : [0, 1] }); },
    ov: t => ({ title: titleOv(t, 2.7) }) };
});
// S1 — L2: side view. Tomi gets ready like an athlete (shirt straightened, shoulders back); Tomo, below, the strict teacher.
export const s1 = E => mk(E, DAY, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo');
  const C = cam([[E.T0, { p: [-.03, .012, .17], at: [-.01, .004, -.03] }], [E.T1, { p: [.012, .006, .14], at: [.004, .0, -.03] }]]);
  return { cam: C,
    act(t) { const u = t - E.T0, prep = seg(u, .4, 2.6);
      tomi.pose(0, FY, { expr: 'determined', shF: prep < .5 ? -.2 + .5 * Math.sin(u * 9) * (1 - prep) : .05, elF: prep < .5 ? 1.4 : .2, shB: -.1, lean: -.05 * ss(prep), look: [0, -1], hop: prep > .6 && prep < .8 ? .002 : 0 });
      tomo.pose(0, FY, { expr: 'smug', shF: -.3, shB: -.3, elF: 1.6, elB: 1.6, look: [0, 1], nod: .03 * Math.sin(u * 2.2) }); } };
});
// S2 — L3: the other side (flipped): close-up of Tomo demonstrating, slow and exact. On "Devagar!" he pops up and wags a finger.
export const s2 = E => mk(E, DAY, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), H = E.H, e3 = end(E, 'L3');
  const C = cam([[E.T0, { p: [.004, -.03, .1], at: [.004, -.031, -.03] }], [E.T1, { p: [.006, -.028, .085], at: [.006, -.029, -.03] }]]);
  return { cam: C, flip: true,
    act(t) { const b = ss(seg(t, H.slow, H.slow + 1.6)) * (1 - ss(seg(t, e3 - .9, e3 - .6)));
      const wag = t > e3 - .7 ? 1 : 0;
      tomi.pose(0, FY, { expr: 'curious', look: [0, -1] });
      tomo.pose(0, FY, { expr: wag ? 'determined' : 'neutral', ...bowPose(b), shF: wag ? 2.3 : bowPose(b).shF, elF: wag ? -.25 + .25 * Math.sin(t * 16) : bowPose(b).elF, look: wag ? [1, 1] : b > .3 ? [1, -1] : [1, 0] }); },
    grade: () => ({ lift: [0, .006, .03], gain: [.98, 1, 1.05] }), post: () => ({ aper: 4.5 }) };
});
// S3 — L4–L5: "Assim?" — the snap bow (a sneeze, with a wobble and a little hop). Tomo, hands on hips, shakes his head.
export const s3 = E => mk(E, DAY, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), H = E.H, L5 = at(E, 'L5');
  const C = cam([[E.T0, { p: [-.004, .012, .12], at: [-.004, .012, -.03] }], [H.snap + .6, { p: [-.004, .008, .13], at: [-.004, .006, -.03] }], [L5 - .2, { p: [0, -.026, .12], at: [0, -.027, -.03] }], [E.T1, { p: [0, -.028, .11], at: [0, -.029, -.03] }]]);
  return { cam: C,
    camExtra: t => ({ shake: kick(t, H.snap + .12, .0018, .35) }),
    act(t) { const s = snap(t, H.snap), w = wob(t, H.snap + .34, .12, 18, 6);
      tomi.pose(0, FY, { expr: t < H.snap ? 'determined' : t < H.snap + .5 ? 'shock' : t < L5 ? 'happy' : 'worried', bow: .95 * s, lean: w, hop: .003 * s, shF: -.1, shB: -.1, elF: .1, elB: .1, look: [1, -1], nod: -.2 * s });
      const shake = t > L5 ? .09 * Math.sin((t - L5) * 11) * (1 - seg(t, L5 + 1.4, L5 + 1.8)) : 0;
      tomo.pose(0, FY, { expr: t < H.snap + .3 ? 'neutral' : t < L5 ? 'surprised' : 'smug', shF: -.3, shB: -.3, elF: 1.6, elB: 1.6, look: [1, 1], nod: shake }); },
    post: () => ({ aper: 3.5 }) };
});
// S4 — L6: the bus stop. Practice montage on one wide pan: a bow to the lamppost, one to a waiting lady (who bows back, baffled),
// then a quick series to nobody at all. The reflection copies every one of them.
export const s4 = E => mk(E, STOP, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), lady = W.up('npc', -.034, { seed: 5, shirt: '#e88aa0', dress: '#5a6a9a', blouse: '#e88aa0' }), H = E.H, P = H.prac;
  const C = cam([[E.T0, { p: [-.045, .03, .24], at: [-.04, .02, -.04] }], [P + 2.2, { p: [-.01, .028, .24], at: [-.005, .02, -.04] }], [E.T1, { p: [.02, .03, .25], at: [.02, .02, -.04] }]]);
  return { cam: C,
    act(t) { const b1 = hold(t, P + .2, P + 1.6, .45, .4), w = walk(t, P + 1.7, P + 3.0, -.045, .022, { stride: .011 }),
        b2 = hold(t, P + 3.1, P + 4.3, .45, .35), u = seg(t, P + 4.4, E.T1 + .3), b3 = u > 0 && u < 1 ? Math.abs(Math.sin(u * Math.PI * 4)) : 0;
      const dir = t < P + 1.65 ? -1 : 1, k = Math.max(b1, b2, b3 * .8);
      const o = { dir, amp: w.amp, ph: w.ph, expr: k > .3 ? 'determined' : 'curious', ...bowPose(k) };
      tomi.pose(t < P + 1.7 ? -.045 : w.x, FY, o); tomo.pose(t < P + 1.7 ? -.045 : w.x, FY, { ...o, mute: true });
      const lb = hold(t, P + 3.6, P + 4.6, .4, .3);
      lady.pose(.05, FY, { dir: -1, expr: t < P + 3.2 ? 'neutral' : lb > .1 ? 'surprised' : 'worried', ...bowPose(lb * .7), look: [-1, 0], shF: t < P + 3.2 ? .1 : bowPose(lb).shF }); } };
});
// S5 — L7: Tomi frozen in a deep bow toward the street when Juninho arrives juggling a ball; he bends down too, looking for the coin.
export const s5 = E => mk(E, STOP, W => {
  const tomi = W.up('tomi'), tomo = W.down('tomo'), jun = W.up('juninho', -.035), H = E.H, L7 = at(E, 'L7'), e7 = end(E, 'L7');
  const B = ball(W.S, -.033);
  const C = cam([[E.T0, { p: [.03, .016, .19], at: [.03, .012, -.03] }], [L7, { p: [.022, .014, .16], at: [.022, .01, -.03] }], [E.T1, { p: [.016, .012, .15], at: [.016, .008, -.03] }]]);
  return { cam: C,
    act(t) { const w = walk(t, H.jun, L7 - .1, .15, .045, { stride: .016 });
      const look = ss(seg(t, L7 + .4, L7 + 1.1)) * (1 - ss(seg(t, e7 + .6, e7 + 1.1)));
      jun.pose(w.x, FY, { dir: -1, amp: w.amp, ph: w.ph, expr: t < L7 ? 'happy' : 'laugh', bow: .3 * look, look: [-1, -1], kick: t < L7 - .1 ? .35 * Math.max(0, Math.sin(t * 9)) : 0 });
      const juggle = t < L7 - .1, bx = w.x - .007, by = juggle ? FY + .008 + .012 * Math.abs(Math.sin(t * 4.5)) : FY + .006 + .0005 * Math.sin(t * 3);
      B.position.set(bx, by, -.033); B.rotation.z = -t * 6;
      const up = ss(seg(t, e7 + .2, e7 + .6)), k = .75 * (1 - up);
      const o = { dir: 1, expr: up > .5 ? 'shy' : 'determined', blush: up, ...bowPose(k), shF: up > .5 ? -.4 : bowPose(k).shF, elF: up > .5 ? 1.5 : bowPose(k).elF, look: up > .5 ? [1, 0] : [1, -1] };
      tomi.pose(0, FY, o); tomo.pose(0, FY, { ...o, mute: true }); },
    grade: () => ({ sat: 1.05 }) };
});
// S6 — L8: the bus pulls in (low angle, it fills the frame); Tomi makes the perfect bow. Seu Valdir, at the wheel, turns to look.
export const s6 = E => mk(E, STOP, W => {
  const tomi = W.up('tomi', -.028), tomo = W.down('tomo', -.028), H = E.H, B = bus(W.S, BZ);
  const drv = B.rider('valdir'), r1 = B.rider('npc', { seed: 2 }), r2 = B.rider('npcKid', { seed: 4 });
  const C = cam([[E.T0, { p: [-.05, .008, .3], at: [-.02, .03, -.04] }], [H.bus, { p: [-.02, .01, .28], at: [-.01, .03, -.04] }], [H.bow, { p: [-.008, .012, .2], at: [-.006, .022, -.035] }], [E.T1, { p: [-.006, .014, .18], at: [-.004, .022, -.035] }]]);
  return { cam: C,
    camExtra: t => ({ shake: kick(t, H.bus, .0012, .5) }),
    act(t) { const u = seg(t, H.bus - 3, H.bus), px = lerp(-.62, BX, eo(u)) + wob(t, H.bus, .0015, 12, 5);
      B.set(px, FY, px, 1);
      const turn = t > H.bow + .3;
      drv.pose(B.DRV[0] + B.DRV[1] / 2, B.seatY(true), { dir: turn ? -1 : 1, expr: turn ? 'surprised' : 'happy', look: turn ? [1, -1] : [1, 0] });
      r1.pose(-.04, B.seatY(true), { expr: 'neutral' }); r2.pose(-.068, B.seatY(false), { expr: 'happy', look: [1, 0] });
      const k = hold(t, H.bow, H.bow + 2.4, .9, .5), o = { dir: 1, expr: k > .3 ? 'tender' : 'determined', ...bowPose(k) };
      tomi.pose(-.01, FY, o); tomo.pose(-.01, FY, { ...o, mute: true }); },
    post: () => ({ aper: 3 }) };
});
// S7 — L9–L10: Seu Valdir leans out of the door, tips his cap, half-bows back… then holds out his hand: the card? Tomi pats his
// pockets, one, two, three times.
export const s7 = E => mk(E, STOP, W => {
  const tomi = W.up('tomi', -.028), tomo = W.down('tomo', -.028), val = W.up('valdir', -.04), H = E.H, B = bus(W.S, BZ), L9 = at(E, 'L9'), L10 = at(E, 'L10');
  const drvE = B.rider('npc', { seed: 2 });
  const C = cam([[E.T0, { p: [.012, .036, .19], at: [.012, .03, -.035] }], [L9 + 2, { p: [.012, .034, .18], at: [.012, .028, -.035] }], [L10 - .6, { p: [.004, .022, .14], at: [.0, .02, -.03] }], [E.T1, { p: [.004, .02, .13], at: [0, .018, -.03] }]]);
  return { cam: C,
    act(t) { B.set(BX, FY, BX, 1); drvE.pose(-.04, B.seatY(true), { expr: 'neutral', look: [1, 0] });
      const tip = hold(t, L9 + .1, L9 + 1.4, .3, .3), card = seg(t, L9 + 1.9, L9 + 2.3), mb = hold(t, L9 + .6, L9 + 1.6, .3, .3);
      val.pose(.034, FY + .004, { dir: -1, expr: t < L9 + 1.8 ? 'happy' : 'curious', bow: .2 * mb, shF: tip > .1 ? lerp(.1, 2.6, tip) : lerp(.1, 1.2, card), elF: tip > .1 ? 1.7 * tip : lerp(.25, .1, card), look: [-1, -.3] });
      const pat = seg(t, H.pockets, H.pockets + 1.8), pp = pat > 0 && pat < 1 ? Math.sin(pat * Math.PI * 6) : 0;
      const o = { dir: 1, expr: t < H.pockets ? 'happy' : t < L10 + .4 ? 'worried' : 'shy', blush: seg(t, L10, L10 + .6), shF: pat > 0 && pat < 1 ? -.35 + .15 * pp : -.1, elF: pat > 0 && pat < 1 ? 1.5 + .3 * pp : .3, shB: pat > 0 && pat < 1 ? -.35 - .15 * pp : -.1, elB: pat > 0 && pat < 1 ? 1.5 - .3 * pp : .3, look: t > L10 ? [0, -1] : [1, .3], nod: -.06 * pp };
      tomi.pose(-.012, FY, o); tomo.pose(-.012, FY, { ...o, mute: true }); },
    post: () => ({ aper: 3.2 }) };
});
// S8 — L11: Valdir, moved, hand on his chest ("thirty years"); he bows — a real one — and waves Tomi aboard. Tomi climbs in;
// the reflection stays behind on the water and starts to giggle.
export const s8 = E => mk(E, STOP, W => {
  const tomi = W.up('tomi', -.028), tomo = W.down('tomo', -.028), val = W.up('valdir', -.04), H = E.H, B = bus(W.S, BZ), L11 = at(E, 'L11');
  const drvE = B.rider('npc', { seed: 2 });
  const C = cam([[E.T0, { p: [.03, .04, .15], at: [.032, .036, -.035] }], [H.vbow - .4, { p: [.024, .036, .17], at: [.024, .032, -.035] }], [E.T1, { p: [.012, .024, .25], at: [.012, .02, -.04] }]]);
  return { cam: C,
    act(t) { B.set(BX, FY, BX, 1); drvE.pose(-.04, B.seatY(true), { expr: 'happy', look: [1, 0] });
      const vb = hold(t, H.vbow, H.vbow + 1.6, .7, .5), wave = seg(t, H.vbow + 1.5, H.board + .2), gone = t > H.board + 1.1;
      val.pose(.034, FY + .004, { dir: -1, vis: !gone, expr: t < H.vbow ? 'tender' : 'happy', ...bowPose(vb), shF: t < H.vbow - .2 ? .9 : wave > 0 && wave < 1 ? 2.2 + .3 * Math.sin(t * 9) : bowPose(vb).shF, elF: t < H.vbow - .2 ? 2.2 : wave > 0 && wave < 1 ? .4 : bowPose(vb).elF, look: [-1, -.2] });
      const tb = hold(t, H.vbow + .15, H.vbow + 1.5, .6, .5), w = walk(t, H.board, H.board + 1.0, -.012, .03, { stride: .01 }), inBus = t > H.board + .95;
      tomi.pose(w.x, FY + .004 * seg(t, H.board + .6, H.board + .9), { dir: 1, vis: !inBus, amp: w.amp, ph: w.ph, expr: 'happy', ...bowPose(tb) });
      const gig = seg(t, H.board + 1.2, E.T1);
      tomo.pose(t < H.board ? -.012 : -.012, FY, gig > 0 ? { dir: 1, expr: 'laugh', shF: -.2, elF: 1.8, nod: .06 * Math.sin(t * 13), hop: .0015 * Math.abs(Math.sin(t * 13)) } : { dir: 1, expr: 'happy', ...bowPose(tb), amp: 0, mute: true }); },
    post: () => ({ aper: 3.2 }) };
});
// S9 — L12–L13 (the other side, flipped): Tomo falls over laughing, rolls on his back kicking, then sits up pointing at the bus
// hanging above him, where Tomi's face is in a window.
export const s9 = E => mk(E, { ...STOP, below: ['templo'] }, W => {
  const tomo = W.down('tomo', -.028), H = E.H, B = bus(W.S, BZ), L13 = at(E, 'L13');
  const me = B.rider('tomi'), drv = B.rider('valdir');
  const C = cam([[E.T0, { p: [-.004, -.016, .19], at: [-.004, -.018, -.03] }], [L13, { p: [0, -.014, .17], at: [0, -.014, -.03] }], [E.T1, { p: [.004, -.008, .2], at: [.004, -.006, -.03] }]]);
  return { cam: C, flip: true,
    act(t) { B.set(BX, FY, BX, 1);
      me.pose(B.WIN[4][0] + B.WIN[4][1] / 2, B.seatY(false), { dir: 1, expr: t < L13 ? 'happy' : 'shy', blush: seg(t, L13, L13 + 1), look: [0, -1] });
      drv.pose(B.DRV[0] + B.DRV[1] / 2, B.seatY(true), { dir: 1, expr: 'happy' });
      const fall = ss(seg(t, H.laugh + .2, H.laugh + .8)) * (1 - ss(seg(t, L13 - .6, L13 + .1))), k = Math.sin(t * 14);
      tomo.pose(-.004, FY, { dir: 1, expr: 'laugh', crouch: .5 * fall, shF: t > L13 ? .95 + .12 * Math.sin(t * 9) : -.2 + .4 * fall, elF: t > L13 ? 0 : 1.8 - fall, kick: fall * .5 * Math.max(0, k), hipB: fall ? .4 * fall * Math.max(0, -k) : undefined, nod: .08 * Math.sin(t * 12), look: t > L13 ? [1, 1] : [0, 0], hop: (1 - fall) * .0015 * Math.abs(k) });
      tomo.g.rotation.z = .95 * fall + .08 * fall * Math.sin(t * 5); },
    grade: () => ({ lift: [0, .006, .03], gain: [.98, 1, 1.05] }), post: () => ({ aper: 3 }) };
});
// S10 — L14–L15: Tomi in the bus window ("but he liked it!"); the camera drifts to the door, where Valdir now bows to the next
// passenger — a gentleman who bows back, startled. A new custom is born.
export const s10 = E => mk(E, STOP, W => {
  const val = W.up('valdir', -.04), pas = W.up('npc', -.034, { seed: 11, shirt: '#f0a35e' }), tomo = W.down('tomo', -.028), H = E.H, B = bus(W.S, BZ), L15 = at(E, 'L15');
  const me = B.rider('tomi'), r1 = B.rider('npc', { seed: 2 }), r2 = B.rider('npcKid', { seed: 4 });
  const wx = BX + B.WIN[4][0] + B.WIN[4][1] / 2;
  const C = cam([[E.T0, { p: [wx, .05, .12], at: [wx, .05, -.04] }], [L15 - .2, { p: [wx + .006, .046, .13], at: [wx + .006, .046, -.04] }], [H.next - .4, { p: [.05, .036, .21], at: [.05, .032, -.04] }], [E.T1, { p: [.05, .034, .23], at: [.05, .03, -.04] }]]);
  return { cam: C,
    act(t) { B.set(BX, FY, BX, 1);
      me.pose(B.WIN[4][0] + B.WIN[4][1] / 2, B.seatY(false), { dir: 1, expr: t < L15 ? 'determined' : t > H.next ? 'laugh' : 'happy', look: t < L15 ? [0, -1] : [1, 0], nod: -.05 });
      r1.pose(-.04, B.seatY(true), { expr: 'neutral' }); r2.pose(-.068, B.seatY(false), { expr: 'happy' });
      tomo.pose(wx, FY, { dir: 1, expr: 'laugh', look: [0, 1] });
      const w = walk(t, L15 - .8, H.next - .2, .14, .086, { stride: .012 }), vb = hold(t, H.next, H.next + 1.5, .6, .4), pb = hold(t, H.next + .5, H.next + 1.9, .3, .4);
      val.pose(.034, FY + .004, { dir: 1, expr: vb > .2 ? 'tender' : 'happy', ...bowPose(vb), look: [1, 0] });
      pas.pose(w.x, FY, { dir: -1, amp: w.amp, ph: w.ph, expr: t < H.next + .3 ? 'neutral' : 'surprised', ...bowPose(pb * .8), look: [-1, 0] }); } };
});
// S11 — L16: the bus drives off; tracking with it. In the water running beside the road, upside down, a long lit train glides in
// and matches its speed — and in one of its windows, the reflection waves up.
export const s11 = E => mk(E, { sky: 'dia', above: ['rua'], below: ['templo', 'estacao'] }, W => {
  const H = E.H, B = bus(W.S, BZ);
  const me = B.rider('tomi'), drv = B.rider('valdir'), r1 = B.rider('npc', { seed: 2 }), r2 = B.rider('npc', { seed: 11, shirt: '#f0a35e' });
  W.train.g.children[0].position.z = -.0095;   // lit interior further back so a rider fits between it and the body
  const tomo = W.down('tomo', 0); W.train.g.add(tomo.g); tomo.g.position.z = -.006;
  const V = .028, px = t => -.16 + V * (t - E.T0), fx = t => px(t) + .045;
  const C = cam([[E.T0, { p: [fx(E.T0), .035, .26], at: [fx(E.T0), .032, -.04] }], [H.train - .3, { p: [fx(H.train - .3), .03, .26], at: [fx(H.train - .3), .028, -.04] }], [H.train + 2.4, { p: [fx(H.train + 2.4), -.01, .24], at: [fx(H.train + 2.4), -.012, -.04] }], [E.T1, { p: [fx(E.T1), -.014, .2], at: [fx(E.T1), -.016, -.04] }]]);
  return { cam: C,
    act(t) { const x = px(t); B.set(x, FY + .0006 * Math.sin(t * 17), x, 1);
      const see = t > H.train + 1.2;
      me.pose(B.WIN[4][0] + B.WIN[4][1] / 2, B.seatY(false), { dir: 1, expr: see ? 'awe' : 'happy', look: see ? [0, -1] : [1, 0], noBlink: see });
      drv.pose(B.DRV[0] + B.DRV[1] / 2, B.seatY(true), { dir: 1, expr: 'happy' }); r1.pose(-.04, B.seatY(true), { expr: 'neutral' }); r2.pose(-.01, B.seatY(true), { expr: 'sleepy' });
      const arrive = ss(seg(t, H.train - 1.5, H.train + 2.5)), tx = x - .009 - .4 * (1 - arrive);
      W.train.set(tx, 1.5);
      tomo.pose(.054, -.021, { dir: 1, expr: 'happy', shF: t > H.train + 2 ? 2.5 + .35 * Math.sin(t * 9) : .1, elF: .3, look: [0, 1] }); },
    grade: () => ({ sat: 1.02 }), post: () => ({ aper: 2.6, bloom: { strength: .45 } }) };
});
// S12 — L17 → end (the other side, flipped): platform 9 at night. The train waits, lit; Tomo on the platform: "it only passes once".
// He looks up at us; slow crane back. Motto + next episode.
export const s12 = E => mk(E, { sky: 'dia', above: ['rua'], below: ['templo', 'estacao'] }, W => {
  const tomo = W.down('tomo', -.03), H = E.H, DUR = E.TL.DUR, L17 = at(E, 'L17');
  const F = particles(W.S, { kind: 'dot', n: 80, box: [-.15, .15, -.12, -.01, -.09, -.02], vel: [0, .002], size: 70, col: '#ffe9a8', gain: 1.3, seed: 6 });
  const C = cam([[E.T0, { p: [-.012, -.038, .17], at: [-.012, -.036, -.05] }], [L17 + 3, { p: [-.008, -.045, .22], at: [-.006, -.042, -.06] }], [DUR, { p: [0, -.06, .32], at: [0, -.055, -.07] }]]);
  return { cam: C, flip: true,
    act(t) { F.userData.set(t); W.train.set(.02 + .002 * Math.sin(t * .7), 1);
      const pt = hold(t, L17 - .2, L17 + 2.6, .4, .4), up = ss(seg(t, end(E, 'L17') + .5, end(E, 'L17') + 1.5));
      tomo.pose(-.03, FY, { dir: 1, expr: up > .5 ? 'tender' : 'neutral', shF: lerp(.1, 1.4, pt), elF: .05, look: up > .5 ? [-1, 1] : [1, 0] }); },
    ov: t => { const m = mottoOv(t, DUR); return { motto: m, subs: 1 - m }; },
    grade: t => ({ lift: [0, .006, .03], gain: [.98, 1, 1.06], expo: 1 - .1 * ss(seg(t, DUR - 6, DUR)) }), post: () => ({ aper: 2.5, bloom: { strength: .5 } }) };
});
