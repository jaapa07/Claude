// Ep. 5 — O Sapato na Porta. Tomi takes his shoes off at the bakery; at school the whole class (and Dona Cida) follows.
import { aim } from './stage.js';
import { ss, seg, lerp, track, clamp } from './lib.js';
import { mundo, ripple } from './mundo.js';
import { padariaW, salaW, K, KA, FY } from './cenas.js';

const POST = (focus, aper = 4, bloom = .4) => ({ focus, aper, maxCoc: 7, bloom: { strength: bloom, radius: .55, threshold: 1.05 } });
const F = (S, z) => S.cam.position.z - z;
const GR = { vig: .28, contrast: .08, lift: [.004, .006, .02] };
const pop = (t, a, b) => ss(seg(t, a, a + .18)) * (1 - ss(seg(t, b - .2, b))) * (1 + .25 * Math.sin(clamp((t - a) / .3) * Math.PI));
const talk = (t, a, b, f = 9) => (t > a && t < b ? .25 * Math.abs(Math.sin(t * f)) : 0);

// Japan side: Tomo (advice face) and Haru, both in socks, as everyone over there
function japan(A, t, o = {}) {
  A.tomo.pose(o.ox ?? -.02, FY, { dir: o.odir ?? -1, k: K, lean: o.oLean ?? .05, armF: o.oArm ?? (1.1 + .2 * Math.sin(t * 3)), armB: o.oArmB ?? -.1 });
  A.haru.pose(o.hx ?? .075, FY, { dir: -1, k: K * .95, armF: o.hArm ?? .4, lean: o.hLean ?? 0 });
  A.pavGlow.userData.set(.35 + .05 * Math.sin(t * 2));
}
// —— bakery shots ——
function bakery(A, t, H, o = {}) {
  const turn = t > H.scratch;
  A.tomi.pose(o.tx ?? -.02, FY, { dir: 1, k: K, lean: o.tLean ?? (turn ? .05 : -.1), armF: o.tArm ?? .2, legF: o.tLeg });
  A.cust.forEach((p, i) => { const jolt = turn ? Math.max(0, 1 - (t - H.scratch) * 4) : 0;
    p.pose(p.x0, FY + jolt * .004, { dir: turn ? -1 : 1, k: i === 2 ? K * .9 : KA, lean: turn ? .12 : 0, armF: turn ? 1.9 + i * .2 : .3, armB: turn ? .4 : 0 }); });
  A.jun.g.visible = false; A.ball.visible = false;
  A.myShoes.forEach(m => m.visible = t > H.shoe);
}
export function s0(E) {   // cover: everyone already staring at the boy in socks
  const A = padariaW(), { S } = A, H = { ...E.H, scratch: -1, shoe: -1 };
  return { S, update(t) { aim(S.cam, [.03, .07, lerp(.36, .34, seg(t, 0, 1.3)), .03, .07, -.06], t); bakery(A, t, H); japan(A, t, { oArm: 2.6 }); ripple(A, -.02, t + 1);
      A.bub.forEach(b => b.userData.show(0, 0, 0)); },
    post() { return POST(F(S, -.035), 3); }, grade() { return GR; }, ov(t) { return { title: 1 - ss(seg(t, 1.0, 1.4)) }; } };
}
export function s1(E) {   // 1.3 — the shoes come off, the record scratches, the bakery freezes
  const A = padariaW(), { S } = A, H = E.H;
  const P = track([[1.3, [.0, .03, .3, .0, .03, -.06]], [H.scratch, [.0, .03, .27, .0, .03, -.06]], [H.scratch + .25, [.03, .035, .34, .03, .035, -.06]], [12.6, [.02, .025, .31, .02, .025, -.06]]]);
  return { S, update(t) { aim(S.cam, P(t), t, { roll: t > H.scratch && t < H.scratch + .4 ? .03 * Math.sin((t - H.scratch) * 40) : 0 });
      const off = seg(t, 1.5, H.shoe); bakery(A, t, H, { tLeg: off > 0 && off < 1 ? -.9 * Math.sin(off * Math.PI) : undefined, tLean: off > 0 && off < 1 ? -.35 : undefined, tArm: off > 0 && off < 1 ? -.6 : .2 });
      japan(A, t, { oArm: t > H.tomoNod ? 2.5 + .3 * Math.sin(t * 6) : .8 });
      A.bub.forEach((b, i) => b.userData.show(A.cust[i].x0 - .004, .072 - i * .006, pop(t, H.scratch + .1 + i * .12, 11.8))); },
    post() { return POST(F(S, -.035), 4); }, grade() { return GR; } };
}
export function s2(E) {   // close split: Tomi up, Tomo down — "Sapato fica na porta. Meia é sagrada."
  const A = padariaW(), { S } = A, H = E.H;
  const P = track([[E.T0, [-.02, -.026, .3, -.02, -.026, -.05]], [E.T1, [-.02, -.03, .28, -.02, -.03, -.05]]]);
  return { S, update(t) { aim(S.cam, P(t), t); bakery(A, t, { scratch: -1, shoe: -1 }, { tLean: t > H.L5 ? .0 : -.15, tArm: t > H.L5 ? -.3 : .2 });
      A.bub.forEach(b => b.userData.show(0, 0, 0));
      japan(A, t, { oArm: t < H.L4 ? 2.4 + .25 * Math.sin(t * 8) : (t > H.L5 ? 2.9 : .9), oLean: talk(t, H.L3, H.L4) ? -.05 : .05, oArmB: t > H.L5 ? 2.6 : -.1 });
      ripple(A, -.02, (t - E.T0) % 4); },
    post() { return POST(F(S, -.03), 5); }, grade() { return GR; },
    ov(t) { const k = ss(seg(t, H.L4 + .3, H.L4 + .6)) * (1 - ss(seg(t, H.L5 - .2, H.L5)));
      return { tags: [{ name: 'Tomo', desc: 'o reflexo · conselhos ruins', p: [-.02, -.068, -.03], side: 'down', k }] }; } };
}
// —— classroom shots ——
function sala(A, t, H, o = {}) {
  const bare = o.bare ?? 0;   // how many kids already barefoot / celebrating (0..1)
  A.tomi.pose(o.tx ?? -.045, FY, { dir: 1, k: K, armF: o.tArm ?? .2, lean: o.tLean ?? 0, amp: o.tAmp ?? 0, ph: t * 9 });
  A.jun.pose(o.jx ?? .085, FY, { dir: o.jDir ?? -1, k: K, armF: o.jArm ?? .4, armB: o.jArmB ?? 0, legF: o.jLeg, lean: o.jLean ?? 0 }); A.ball.visible = false;
  A.kids.forEach((p, i) => { const hop = o.party ? Math.abs(Math.sin(t * 7 + i)) * .006 : 0; p.pose(p.x0 + (o.party ? .004 * Math.sin(t * 3 + i) : 0), FY + hop, { dir: p.x0 < .09 ? 1 : -1, k: K * .92, armF: o.party ? 2.6 : .3, armB: o.party ? 2.4 : 0 }); });
  A.cida.pose(o.cx ?? -.122, FY, { dir: 1, k: KA, lean: o.cLean ?? 0, armF: o.cArm ?? .3, armB: o.cArmB ?? 0, legF: o.cLeg });
  A.shoes.forEach((m, i) => m.visible = i < 8 ? true : (i - 8) < bare * 8);
  A.board.visible = !o.board2; A.board2.visible = !!o.board2;
}
export function s3(E) {   // the shoe at the door; Dona Cida almost faints; Juninho
  const A = salaW(), { S } = A, H = E.H;
  const P = track([[E.T0, [-.06, .03, .3, -.06, .03, -.06]], [H.L7 - .3, [-.075, .03, .32, -.075, .03, -.06]], [H.L8, [-.04, .03, .36, -.04, .03, -.06]], [H.L9, [.025, .03, .36, .025, .03, -.06]], [E.T1, [.03, .03, .34, .03, .03, -.06]]]);
  return { S, update(t) { aim(S.cam, P(t), t);
      const faint = seg(t, H.L7 + 1.2, H.L7 + 2), think = t > H.L8 && t < H.L9;
      sala(A, t, H, { cLean: t > H.L7 ? (think ? .1 : .35 * Math.sin(faint * Math.PI)) : 0, cArm: t > H.L7 ? (think ? 2.2 : 1.6 + .5 * Math.sin(t * 9)) : .3, cArmB: think ? .2 : 0,
        jArm: t > H.L9 ? 2.6 + .2 * Math.sin(t * 10) : .4, jLeg: t > H.L9 + 1.6 ? -.9 : undefined });
      A.shoes.forEach((m, i) => { if (i < 8) m.visible = false; });   // only Tomi's pair at the door for now
      A.bub[0].userData.show(-.11, .088, pop(t, H.L7 + .1, H.L7 + 2.5));
      japan(A, t, { oArm: t > H.L8 && t < H.L9 ? 2.4 : 1, odir: 1 }); A.jbub.userData.show(0, 0, 0); },
    post() { return POST(F(S, -.04), 3.5); }, grade() { return GR; } };
}
export function s4(E) {   // the pile of shoes grows; "SEMANA DO PÉ LIVRE"; Dona Cida's shoe flies (boing)
  const A = salaW(), { S } = A, H = E.H;
  const P = track([[E.T0, [-.06, .035, .38, -.06, .035, -.06]], [H.L12, [.0, .04, .4, .0, .04, -.06]], [H.cidaShoe - 1.2, [-.07, .035, .3, -.07, .035, -.06]], [E.T1, [-.06, .035, .32, -.06, .035, -.06]]]);
  return { S, update(t) { aim(S.cam, P(t), t);
      const bare = ss(seg(t, H.L10 + .8, H.L11 + .5)), lift = seg(t, H.cidaShoe - .6, H.cidaShoe);
      sala(A, t, H, { bare, board2: t > H.L12 + 1.2, party: t > H.L11 + 2.2 && t < H.L12, jArm: 2.4, jArmB: 2.2,
        cArm: t < H.L11 + 2 ? 1.2 + .4 * Math.sin(t * 6) : .3, cLean: lift > 0 ? -.25 * Math.sin(lift * Math.PI) : 0, cLeg: lift > 0 && lift < 1 ? -1.1 * Math.sin(lift * Math.PI) : undefined });
      const f = seg(t, H.cidaShoe, H.cidaShoe + 1.1); A.cidaShoe.visible = f > 0 && f < 1;
      if (A.cidaShoe.visible) A.cidaShoe.position.set(lerp(-.115, -.03, f), .02 + .07 * Math.sin(f * Math.PI), -.025), A.cidaShoe.rotation.z = f * 14;
      A.bub[1].userData.show(.05, .09, pop(t, H.L11 + 2.2, H.L12 - .2)); A.bub[2].userData.show(.13, .095, pop(t, H.L11 + 2.5, H.L12 - .1));
      japan(A, t, { odir: 1, oArm: 2.3 + .3 * Math.sin(t * 7) }); A.jbub.userData.show(0, 0, 0); },
    post() { return POST(F(S, -.04), 3); }, grade() { return GR; } };
}
export function s5(E) {   // Tomo bows ("pode me agradecer"); then the barefoot party, both sides of the water
  const A = salaW(), { S } = A, H = E.H;
  const P = track([[E.T0, [-.02, -.03, .3, -.02, -.03, -.06]], [H.L14 - .3, [-.01, -.028, .31, -.01, -.028, -.06]], [H.L14 + .6, [.03, .0, .44, .03, .0, -.06]], [E.T1, [.03, .005, .4, .03, .005, -.06]]]);
  return { S, update(t) { aim(S.cam, P(t), t);
      const bow = Math.sin(clamp(seg(t, H.L13 + .2, H.L13 + 1.8)) * Math.PI), party = t > H.L14 + 3;
      sala(A, t, H, { bare: 1, board2: true, party, tAmp: party ? .6 : 0, jArm: party ? 2.6 : .4, jArmB: party ? 2.4 : 0, cArm: party ? 2.5 + .3 * Math.sin(t * 5) : .4, cArmB: party ? 2.3 : 0 });
      japan(A, t, { odir: 1, oLean: -.9 * bow, oArm: bow > .1 ? -.2 : (party ? 2.6 + .3 * Math.sin(t * 6) : 1), hLean: party ? -.6 * Math.max(0, Math.sin(t * 2)) : 0, hArm: party ? 2.4 : .4 });
      A.jbub.userData.show(0, 0, 0);
      ripple(A, .03, (t - H.L14) % 3.5); },
    post() { return POST(F(S, -.04), 3.5, .45); }, grade() { return GR; } };
}
export function s6(E) {   // motto
  const A = mundo(), { S } = A;
  return { S, update(t) { aim(S.cam, [0, -.005, .44, 0, -.005, -.08], t);
      A.tomi.pose(-.02, FY, { dir: 1, k: K, armF: .2 }); A.tomo.pose(-.02, FY, { dir: -1, k: K, armF: 2.7 + .35 * Math.sin(t * 7) });
      A.jun.pose(.06, FY, { dir: -1, k: K, armF: .5 }); A.haru.pose(.075, FY, { dir: -1, k: K * .95, armF: 1.2 }); A.ball.visible = false;
      const u = ss(seg(t, E.T0, E.T0 + 2)); A.cloudsA.position.x = -.16 * u; A.cloudsB.position.x = .17 * u; A.pavGlow.userData.set(.4); },
    post() { return POST(F(S, -.1), 2.5, .45); }, grade() { return GR; }, ov(t) { return { motto: ss(seg(t, E.T0 + .2, E.T0 + .7)) }; } };
}
