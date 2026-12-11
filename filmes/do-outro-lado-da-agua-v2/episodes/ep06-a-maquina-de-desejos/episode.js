// Ep. 6 — A Máquina de Desejos. A vending machine nobody looks at sells memories. The five-yen coin goes in, the reflection
// picks the shiniest button, and out comes a small paper lantern: grandma's, from the summer festival where little Tomi got
// lost. A memory plays under the water. Then the lantern slips out of his hand and flies off towards the festival.
import * as THREE from 'three';
import { mk, FY, titleOv, mottoOv } from '/engine/animation/shot.js';
import { cam, kick } from '/engine/cameras/camera.js';
import { hold, antic, walk, wob, arc } from '/engine/animation/beats.js';
import { particles } from '/engine/environments/particles.js';
import { extra } from '/engine/characters/cast.js';
import { seg, ss, lerp, clamp } from '/engine/core/lib.js';
import { lantern, coin } from './props.js';

const MX = .05;                                   // the machine (above) and its twin, the jihanki (below)
const TI = .03, JU = .079;                        // where Tomi / Juninho stand in front of it
const DUSK = { sky: 'tarde', above: ['rua', 'maquina'], below: ['templo', 'jihanki'] };
const at = (E, id) => E.TL.L[id].at, end = (E, id) => E.TL.L[id].end;
const talking = (E, t, ids) => ids.some(id => t > at(E, id) && t < end(E, id));
// the machine's "voice": panel flickers and buttons ripple while it talks; shake() wobbles the body
function machine(W, E) {
  const M = W.machine, parts = [M.body, M.panel, M.halo, ...M.btns], base = parts.map(p => p.position.clone());
  return { M, set(t, k = 1, pick = -1) {
      const v = talking(E, t, ['L1', 'L4', 'L10']) ? .85 + .25 * Math.abs(Math.sin(t * 17)) * Math.abs(Math.sin(t * 5.3)) : 1;
      M.set(.42 * k * v, t, pick); },
    shake(dx, dy = 0) { parts.forEach((p, i) => p.position.set(base[i].x + dx, base[i].y + dy, base[i].z)); } };
}
const LIFT = { shF: 1.5, elF: .5 };              // arm held up showing the lantern
const th = o => o.shF + o.elF;

// S0 — cover + L1: dusk; the forgotten machine flickers awake. "Bem-vindo. Esta máquina vende lembranças."
export const s0 = E => mk(E, DUSK, W => {
  const tomi = W.up('tomi', -.03), tomo = W.down('tomo', -.03), jun = W.up('juninho', -.034), H = E.H, M = machine(W, E);
  const C = cam([[0, { p: [MX - .004, .03, .28], at: [MX - .002, .02, -.05] }], [E.T1, { p: [MX - .004, .03, .17], at: [MX, .028, -.05] }]]);
  return { cam: C,
    act(t) { const fl = t < H.wake ? .35 : t < H.wake + .6 ? (Math.sin(t * 40) > 0 ? 1 : .2) : 1; M.set(t, fl); W.jmachine.set(fl * .35, t);
      const o = { expr: t < H.wake ? 'curious' : 'surprised', look: [1, .5] };
      tomi.pose(TI - .015, FY, o); tomo.pose(TI - .015, FY, { ...o, mute: true });
      jun.pose(JU + .01, FY, { dir: -1, expr: t < H.wake ? 'curious' : 'shock', look: [-1, .5], hop: .003 * Math.sin(Math.PI * seg(t, H.wake + .1, H.wake + .4)) }); },
    ov: t => ({ title: titleOv(t, 2.9) }), post: () => ({ bloom: { strength: .45 } }) };
});
// S1 — L2: the machine "was always there"; people stream past without looking. Lateral dolly along the street.
export const s1 = E => mk(E, DUSK, W => {
  const tomi = W.up('tomi', -.03), tomo = W.down('tomo', -.03), jun = W.up('juninho', -.034), M = machine(W, E);
  const ppl = [0, 1, 2, 3, 4].map(i => ({ p: W.up('npc', i % 2 ? -.022 : -.04, extra(40 + i, i === 3)), dir: i % 2 ? 1 : -1, x0: i % 2 ? -.2 - i * .04 : .26 + i * .05, sp: .016 + .003 * i }));
  const C = cam([[E.T0, { p: [-.02, .03, .26], at: [-.02, .024, -.05] }], [E.T1, { p: [.05, .03, .24], at: [.05, .024, -.05] }]]);
  return { cam: C,
    act(t) { M.set(t, 1);
      for (const q of ppl) { const x = q.x0 + q.dir * q.sp * (t - E.T0 + 2); q.p.pose(x, FY, { dir: q.dir, amp: 1, ph: x / .012 * Math.PI, expr: 'neutral', look: [0, -.5] }); }   // eyes down: nobody looks
      tomi.pose(TI, FY, { expr: 'curious', look: [1, .5] }); tomo.pose(TI, FY, { expr: 'curious', look: [1, .5], mute: true });
      jun.pose(JU, FY, { dir: -1, expr: 'curious', look: [-1, .5] }); },
    grade: () => ({ sat: .9 }) };
});
// S2 — L3–L4: Juninho presses his face to the glass ("tem de chocolate?"); the machine answers; Tomi holds up the coin.
export const s2 = E => mk(E, DUSK, W => {
  const tomi = W.up('tomi', -.03), tomo = W.down('tomo', -.03), jun = W.up('juninho', -.034), H = E.H, M = machine(W, E), L4 = at(E, 'L4');
  const cn = coin(W.U); tomi.hold(cn, true, [0, -.001, .0008]);
  const C = cam([[E.T0, { p: [MX + .01, .03, .16], at: [MX + .01, .028, -.05] }], [L4, { p: [MX + .006, .03, .15], at: [MX + .004, .028, -.05] }], [E.T1, { p: [MX, .028, .15], at: [MX, .026, -.05] }]]);
  return { cam: C,
    act(t) { M.set(t, 1, t > L4 ? Math.floor(t * 3) % 4 : -1);
      const pr = hold(t, H.press - .3, L4 - .2, .35, .3), knock = pr * Math.max(0, Math.sin((t - H.press) * 14));
      jun.pose(lerp(JU, MX + .022, pr), FY, { dir: -1, expr: t < L4 ? 'laugh' : 'surprised', lean: .25 * pr, shF: lerp(.1, 1.9, pr) + .25 * knock, elF: lerp(.25, 1.4, pr), look: [-1, .6], hop: t > L4 ? .003 * Math.sin(Math.PI * seg(t, L4, L4 + .35)) : 0 });
      const show = ss(seg(t, end(E, 'L4') - .4, end(E, 'L4') + .4)); cn.visible = show > .01; cn.userData.spin(.3 * Math.sin(t * 2));
      const o = { expr: show > .5 ? 'determined' : 'curious', look: [1, .5], shF: lerp(.1, 1.6, show), elF: lerp(.25, .4, show) };
      tomi.pose(TI - .01, FY, o); tomo.pose(TI - .01, FY, { ...o, mute: true }); },
    post: () => ({ aper: 3.5, bloom: { strength: .45 } }) };
});
// S3 — L5: insert on the coin slot. The coin travels from Tomi's fingers into the slot — clink — the slot glows.
export const s3 = E => mk(E, DUSK, W => {
  const tomi = W.up('tomi', -.03), tomo = W.down('tomo', -.03), H = E.H, M = machine(W, E);
  const cn = coin(W.U); W.S.scene.add(cn); const slot = [MX + .0093, .0245], hand = new THREE.Vector3();
  const sg = particles(W.S, { kind: 'dot', n: 30, box: [slot[0] - .004, slot[0] + .004, slot[1] - .003, slot[1] + .003, -.05, -.048], vel: [0, .002], size: 30, col: '#ffd27a', gain: 1.2, seed: 3 });
  const C = cam([[E.T0, { p: [MX - .002, .026, .03], at: [MX + .004, .025, -.05] }], [E.T1, { p: [MX + .004, .025, .02], at: [MX + .008, .025, -.05] }]]);
  return { cam: C,
    act(t) { M.set(t, 1);
      const r = ss(seg(t, E.T0, H.coin - .2));
      const o = { expr: 'determined', look: [1, .2], shF: lerp(1.2, 1.75, r), elF: lerp(.6, .2, r), lean: .1 * r };
      tomi.pose(MX - .02, FY, o); tomo.pose(MX - .02, FY, { ...o, mute: true });
      tomi.handWorld(true, hand); const u = seg(t, H.coin - .2, H.clink), p = arc([hand.x + .001, hand.y], slot, .004, ss(u));
      cn.position.set(p[0], p[1], -.046); cn.userData.spin(u < 1 ? 1.4 * u : 1.5708); cn.visible = t < H.clink;
      sg.userData.set(t - H.clink, ss(seg(t, H.clink, H.clink + .2)) * (1 - seg(t, H.clink + 1, H.clink + 2.5))); },
    post: () => ({ aper: 5, bloom: { strength: .5 } }) };
});
// S4 — L6: the other side (flipped): Tomo cracks his knuckles in front of the jihanki. "Deixa que eu escolho."
export const s4 = E => mk(E, DUSK, W => {
  const tomi = W.up('tomi', -.03), tomo = W.down('tomo', -.03), L6 = at(E, 'L6');
  const C = cam([[E.T0, { p: [MX - .006, -.032, .15], at: [MX - .002, -.03, -.05] }], [E.T1, { p: [MX - .004, -.03, .13], at: [MX, -.03, -.05] }]]);
  return { cam: C, flip: true,
    act(t) { W.jmachine.set(.45, t, -1); W.machine.set(.42, t);
      const cr = hold(t, L6 - .3, L6 + 1.2, .3, .3), sq = Math.sin(t * 16) * cr;
      tomo.pose(TI - .006, FY, { expr: cr > .5 ? 'determined' : 'smug', look: [1, .4], shF: lerp(.1, 1.3, cr) + .05 * sq, shB: lerp(-.05, 1.3, cr) - .05 * sq, elF: lerp(.25, 1.2, cr), elB: lerp(.2, 1.2, cr), nod: t > L6 + 1.2 ? .05 * Math.sin(t * 4) : 0 });
      tomi.pose(TI - .006, FY, { expr: 'curious', look: [1, -1] }); },
    grade: () => ({ lift: [0, .006, .03], gain: [.98, 1, 1.05] }), post: () => ({ aper: 4, bloom: { strength: .45 } }) };
});
// S5 — L7–L8: both machines, both sides. Tomo presses the shiniest button (and Tomi's machine lights the same one). Deadpan.
export const s5 = E => mk(E, DUSK, W => {
  const tomi = W.up('tomi', -.03), tomo = W.down('tomo', -.03), jun = W.up('juninho', -.034), H = E.H, M = machine(W, E), L7 = at(E, 'L7'), L8 = at(E, 'L8');
  const C = cam([[E.T0, { p: [MX - .002, .004, .17], at: [MX - .002, .002, -.05] }], [E.T1, { p: [MX, .002, .155], at: [MX, 0, -.05] }]]);
  return { cam: C,
    camExtra: t => ({ shake: kick(t, H.push, .0008, .25) }),
    act(t) { const pk = t > H.pick ? 2 : -1; M.set(t, 1, pk); W.jmachine.set(.4, t, pk);
      const push = antic(t, H.push - .4, H.push, 0, 1) * (1 - ss(seg(t, H.push + .3, H.push + .8)));
      tomo.pose(TI + .002, FY, { expr: t < L8 ? 'happy' : 'smug', look: [1, .3], shF: lerp(.3, 1.75, push), elF: lerp(.3, .05, push), nod: t > L8 ? .06 * Math.sin(t * 7) : 0 });
      tomi.pose(TI - .004, FY, { expr: t < L7 ? 'curious' : 'neutral', face: t > L7 ? { eyes: .55 } : undefined, look: t < L7 ? [1, .3] : [0, -1] });
      jun.pose(JU, FY, { dir: -1, expr: 'curious', look: [-1, .3] }); },
    post: () => ({ aper: 3.5, bloom: { strength: .45 } }) };
});
// S6 — L9: the machine shudders, beeps, flashes — and drops a small paper lantern into the tray. Tomi crouches and takes it.
export const s6 = E => mk(E, DUSK, W => {
  const tomi = W.up('tomi', -.03), tomo = W.down('tomo', -.03), jun = W.up('juninho', -.034), H = E.H, M = machine(W, E);
  const ln = lantern(W.U), lj = lantern(W.J.U); W.S.scene.add(ln.g); tomo.hold(lj.g, true, [0, 0, .0008]); lj.g.visible = false;
  const C = cam([[E.T0, { p: [MX, .03, .17], at: [MX, .026, -.05] }], [H.drop, { p: [MX - .004, .02, .14], at: [MX - .002, .014, -.05] }], [E.T1, { p: [MX - .006, .016, .13], at: [MX - .004, .01, -.05] }]]);
  const hand = new THREE.Vector3();
  return { cam: C,
    camExtra: t => ({ shake: (t > H.shake && t < H.drop ? .0007 * Math.sin(t * 60) : 0) + kick(t, H.drop, .001, .3) }),
    act(t) { const sh = t > H.shake && t < H.drop ? 1 : 0;
      M.shake(sh * .0009 * Math.sin(t * 55), sh * .0004 * Math.sin(t * 37)); M.set(t, sh ? (Math.sin(t * 25) > 0 ? 1.5 : .5) : 1, sh ? Math.floor(t * 8) % 4 : -1); W.jmachine.set(.4, t, -1);
      const cr = ss(seg(t, H.drop - .2, H.grab)), up = ss(seg(t, H.grab + .2, H.grab + 1));
      const o = { expr: t < H.shake ? 'curious' : t < H.drop ? 'shock' : 'awe', look: [1, t < H.drop ? .4 : -.4], crouch: .65 * cr * (1 - up), shF: lerp(.1, 1.3, cr), elF: lerp(.25, .4, cr), lean: t > H.shake && t < H.drop ? -.15 : 0 };
      tomi.pose(TI + .004, FY, o); tomo.pose(TI + .004, FY, { ...o, mute: true });
      jun.pose(JU, FY, { dir: -1, expr: t < H.shake ? 'curious' : 'shock', look: [-1, .2], hop: .004 * Math.abs(Math.sin(Math.PI * seg(t, H.shake, H.shake + .5))), shF: t > H.shake && t < H.drop + .8 ? 2.4 : .1, shB: t > H.shake && t < H.drop + .8 ? 2.2 : -.05 });
      // the lantern: falls into the tray, then follows the hand
      if (t < H.grab) { const f = ss(seg(t, H.drop - .3, H.drop)); ln.g.position.set(MX, lerp(.022, .0115, f), -.049); ln.g.visible = t > H.drop - .3; ln.set(0, 0, wob(t, H.drop, .3, 12, 4)); }
      else { tomi.handWorld(true, hand); ln.g.position.set(hand.x, hand.y, -.028); ln.g.visible = true; ln.set(0, 0, .1 * Math.sin(t * 3) * Math.exp(-(t - H.grab))); } },
    post: () => ({ aper: 3.5, bloom: { strength: .5 } }) };
});
// S7 — L10–L11: "Lembrança número um. O primeiro verão." Tomi holds it up; it lights; warm light on his face. Push in.
export const s7 = E => mk(E, DUSK, W => {
  const tomi = W.up('tomi', -.03), tomo = W.down('tomo', -.03), H = E.H, M = machine(W, E);
  const ln = lantern(W.U), lj = lantern(W.J.U); tomi.hold(ln.g, true, [0, 0, .0008]); tomo.hold(lj.g, true, [0, 0, .0008]);
  const sp = particles(W.S, { kind: 'dot', n: 60, box: [TI - .01, TI + .03, .01, .05, -.035, -.02], vel: [0, .003], size: 35, col: '#ffd27a', gain: 1, seed: 5 });
  const C = cam([[E.T0, { p: [TI + .01, .028, .13], at: [TI + .01, .026, -.04] }], [H.light, { p: [TI + .008, .03, .1], at: [TI + .008, .03, -.04] }], [E.T1, { p: [TI + .006, .032, .085], at: [TI + .006, .032, -.04] }]]);
  return { cam: C,
    act(t) { M.set(t, 1);
      const k = ss(seg(t, H.light, H.light + 1.2)), sw = .08 * Math.sin(t * 2.1);
      ln.set(k * (1 + .06 * Math.sin(t * 9)), th(LIFT), sw); lj.set(k * (1 + .06 * Math.sin(t * 9)), th(LIFT), sw);
      sp.userData.set(t, k);
      const o = { ...LIFT, expr: k > .5 ? 'awe' : 'curious', look: [1, .6], noBlink: k > .5 };
      tomi.pose(TI, FY, o); tomo.pose(TI, FY, { ...o, mute: true }); },
    grade: t => { const k = ss(seg(t, H.light, H.light + 1.2)); return { gain: [1 + .05 * k, 1, 1 - .05 * k] }; },
    post: t => ({ aper: 4, bloom: { strength: .45 + .15 * ss(seg(t, H.light, H.light + 1.2)) } }) };
});
// S8 — L11 end–L12: a memory, under the water (flipped, warm, faded): the festival; grandma crouches and gives little Tomi the lantern.
export const s8 = E => mk(E, { sky: 'tarde', above: ['rua'], below: ['matsuri'] }, W => {
  const vo = W.down('vo', -.032), kid = W.down('tomi', -.028, { scale: .78 }), H = E.H, L12 = at(E, 'L12');
  const ln = lantern(W.J.U), hand = new THREE.Vector3(); W.G.add(ln.g);
  const sky = particles(W.S, { parent: W.G, kind: 'lantern', n: 24, box: [-.15, .15, .06, .16, -.12, -.09], vel: [0, .002], size: 90, col: '#ffb060', gain: 1, seed: 6 });
  const C = cam([[E.T0, { p: [-.012, -.04, .15], at: [-.012, -.036, -.05] }], [H.give, { p: [-.008, -.034, .12], at: [-.008, -.03, -.05] }], [E.T1, { p: [-.006, -.03, .105], at: [-.006, -.028, -.05] }]]);
  return { cam: C, flip: true,
    act(t) { sky.userData.set(t);
      const w = walk(t, E.T0 - .5, H.give - 1, -.06, -.02, { stride: .012 }), cr = ss(seg(t, H.give - 1, H.give - .2));
      vo.pose(w.x, FY, { amp: w.amp, ph: w.ph, crouch: .55 * cr, expr: 'tender', look: [1, -.5], shF: lerp(.2, 1.35, cr), elF: lerp(.3, .2, cr) });
      kid.pose(w.x + .013, FY, { dir: -1, amp: w.amp, ph: w.ph + 1, expr: t < H.give ? 'sad' : 'awe', look: [-1, .7], shF: lerp(.1, 1.2, ss(seg(t, H.give, H.give + .6))), elF: .4, noBlink: t > H.give });
      // the lantern moves from her hand to his
      const tk = ss(seg(t, H.give, H.give + .6)); vo.handWorld(true, hand); const a = W.G.worldToLocal(hand.clone()); kid.handWorld(true, hand); const b = W.G.worldToLocal(hand.clone());
      ln.g.position.set(lerp(a.x, b.x, tk), lerp(a.y, b.y, tk), -.025); ln.set(1 + .08 * Math.sin(t * 7), 0, .06 * Math.sin(t * 2)); },
    grade: () => ({ sat: .55, gain: [1.08, 1, .86], lift: [.03, .02, .0], vig: .55, contrast: .02 }),
    post: () => ({ aper: 2.5, bloom: { strength: .55 } }) };
});
// S9 — L13–L14: back on the street. "Eu tinha esquecido a voz dela." — "Eu não. Eu guardo tudo o que você esquece."
export const s9 = E => mk(E, DUSK, W => {
  const tomi = W.up('tomi', -.03), tomo = W.down('tomo', -.03), H = E.H, M = machine(W, E), L14 = at(E, 'L14');
  const ln = lantern(W.U), lj = lantern(W.J.U); tomi.hold(ln.g, true, [0, 0, .0008]); tomo.hold(lj.g, true, [0, 0, .0008]);
  const C = cam([[E.T0, { p: [TI + .006, .012, .14], at: [TI + .006, .01, -.04] }], [L14 - .3, { p: [TI + .006, .004, .135], at: [TI + .006, .002, -.04] }], [E.T1, { p: [TI + .006, -.002, .125], at: [TI + .006, -.004, -.04] }]]);
  return { cam: C,
    act(t) { M.set(t, 1); const sw = .06 * Math.sin(t * 1.9), A = { shF: 1.1, elF: .7 };
      ln.set(1 + .06 * Math.sin(t * 9), th(A), sw); lj.set(1 + .06 * Math.sin(t * 9), th(A), sw);
      tomi.pose(TI, FY, { ...A, expr: 'sad', face: { eyes: .75 }, look: [1, -.2], nod: -.08 });
      tomo.pose(TI, FY, { ...A, expr: t < L14 ? 'sad' : 'tender', look: t < L14 ? [1, -.2] : [0, 1] }); },
    grade: () => ({ gain: [1.04, 1, .95] }), post: () => ({ aper: 4, bloom: { strength: .5 } }) };
});
// S10 — L15 → end: the lantern slips out of his hand and floats up, off towards the festival; far lanterns in the dusk sky.
export const s10 = E => mk(E, DUSK, W => {
  const tomi = W.up('tomi', -.03), tomo = W.down('tomo', -.03), jun = W.up('juninho', -.034), H = E.H, DUR = E.TL.DUR, M = machine(W, E);
  const ln = lantern(W.U), lj = lantern(W.J.U); W.S.scene.add(ln.g); W.G.add(lj.g);
  const far = particles(W.S, { kind: 'lantern', n: 30, box: [-.25, .25, .08, .26, -.18, -.15], vel: [.001, .004], size: 170, col: '#ffb060', gain: 1, seed: 8 });
  const hand = new THREE.Vector3();
  const C = cam([[E.T0, { p: [TI + .01, .02, .15], at: [TI + .01, .02, -.04] }], [H.fly + 1, { p: [TI + .012, .028, .15], at: [TI + .014, .04, -.04] }], [H.fly + 8, { p: [TI + .02, .06, .17], at: [TI + .026, .1, -.05] }], [DUR, { p: [TI + .024, .07, .18], at: [TI + .03, .13, -.06] }]]);
  return { cam: C,
    act(t) { M.set(t, 1); far.userData.set(t, ss(seg(t, H.fly, H.fly + 4)));
      const A = { shF: 1.1, elF: .7 }, reach = hold(t, H.fly + .1, H.fly + 3.5, .4, 1);
      const o = { shF: lerp(A.shF, 2.6, reach), elF: lerp(A.elF, .1, reach), expr: t < H.fly ? 'tender' : 'surprised', look: [.5, 1], noBlink: t > H.fly };
      tomi.pose(TI, FY, o); tomo.pose(TI, FY, { ...o, mute: true });
      jun.pose(JU, FY, { dir: -1, expr: t < H.fly + .5 ? 'happy' : 'awe', look: [-.3, 1] });
      tomi.handWorld(true, hand); const u = seg(t, H.fly, H.fly + 14), e = u * u * (3 - 2 * u) * .35 + u * .65;
      const p = [lerp(hand.x, TI + .035, e) + .004 * Math.sin(t * 1.3) * e, lerp(hand.y, .2, e)];
      ln.g.position.set(p[0], p[1], lerp(-.028, -.05, e)); ln.set(1 + .06 * Math.sin(t * 9), 0, .1 * Math.sin(t * 1.7) * Math.min(1, (t - H.fly) * 2));
      lj.g.position.set(p[0], p[1], lerp(-.028, -.05, e)); lj.set(1 + .06 * Math.sin(t * 9), 0, .1 * Math.sin(t * 1.7) * Math.min(1, (t - H.fly) * 2)); },
    ov: t => { const m = mottoOv(t, DUR); return { motto: m, subs: 1 - m }; },
    grade: t => ({ expo: 1 - .1 * ss(seg(t, DUR - 6, DUR)) }), post: () => ({ aper: 3, bloom: { strength: .5 } }) };
});
