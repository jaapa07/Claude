// Papermorph character rig: every body part is its own paper sheet hung on a joint (hip → knee, shoulder → elbow, neck → head).
// Face: eyes (sclera + pupil, blink by lid scale), brows, mouth (open shape driven by lip-sync, smile/frown curve), blush.
// Automatic life layer (deterministic in time): breathing, blinking, eye saccades, lip-sync and talking gestures from the
// episode timeline (globalThis.__TL / __T), weight shifts. Shots only call pose(x, y, {…}) once per frame.
import * as THREE from 'three';
import { sheet, text } from '../core/paper.js';
import { TAU, clamp, lerp, hash, vnoise } from '../core/lib.js';
import { CAST } from './cast.js';
import { EXPR } from './expressions.js';

const part = (U, b, draw, o = {}) => {   // b = [x0, x1, y0, y1] bounds around the joint (metres); the sheet pivots at the joint
  const [x0, x1, y0, y1] = b, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const m = sheet({ U, w: x1 - x0, h: y1 - y0, ax: -cx, ay: -cy, ppm: o.ppm ?? 16000, trans: o.trans ?? .04, finish: { rimPx: 2, underPx: 2, rim: .22, under: .22, ...(o.finish || {}) },
    shadow: o.shadow ?? true, draw: x => { x.translate(-cx, -cy); draw(x); } });
  m.position.set(0, 0, o.z || 0); return m;
};
const rr = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
const ell = (x, cx, cy, rx, ry, rot = 0) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, TAU); x.fill(); };
const poly = (x, pts) => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill(); };

let SEED = 0;
// 0…1 voice envelope of this character at time T (lip-sync data written by scripts/timeline.py from each voice file, 30 values/s)
function voice(who, T) {
  const L = globalThis.__TL?.L; if (!L || !who) return { on: 0, open: 0, wide: 0 };
  for (const q of Object.values(L)) {
    if (q.who !== who || T < q.at - .08 || T > q.end + .12) continue;
    const env = q.env || [], i = (T - q.at) * 30, i0 = Math.floor(i), f = i - i0;
    const a = env[Math.max(0, Math.min(env.length - 1, i0))] ?? 0, b = env[Math.max(0, Math.min(env.length - 1, i0 + 1))] ?? 0;
    const w = q.wide || [], wa = w[Math.max(0, Math.min(w.length - 1, i0))] ?? .5;
    const on = clamp(Math.min(T - q.at + .08, q.end + .12 - T) / .2);
    return { on, open: lerp(a, b, f) * on, wide: wa };
  }
  return { on: 0, open: 0, wide: .5 };
}

export function character(S, kind, z = -.03, opts = {}) {
  const C = { ...CAST[kind] || CAST.npc, ...opts }, U = S.U, k = C.scale ?? 1;
  const H = .044 * k, HIP = H * C.hip, SH = H * C.sh, NECK = H * C.neck, hr = H * C.head;   // head radius
  const g = new THREE.Group(), hips = new THREE.Group(), torso = new THREE.Group(), head = new THREE.Group();
  g.add(hips); hips.position.y = HIP; hips.add(torso);
  const legW = H * C.legW, thighL = HIP * .5, shinL = HIP * .5, armW = H * C.armW, upL = H * C.arm * .52, foreL = H * C.arm * .5;
  // —— legs: thigh (hip pivot) → shin + shoe (knee pivot) ——
  const leg = (side) => {
    const dz = side < 0 ? -.0012 : .0012, dim = side < 0 ? .78 : 1;
    const th = part(U, [-legW, legW, -thighL - legW * .4, legW * .6], x => { x.fillStyle = C.skinLeg ?? C.skin; rr(x, -legW * .42, -thighL - legW * .3, legW * .84, thighL + legW * .6, legW * .4);
      x.fillStyle = C.shorts; const sl = Math.min(1, C.shortsLen); rr(x, -legW * .62, -thighL * sl - (sl >= 1 ? legW * .3 : 0), legW * 1.24, thighL * sl + legW * .8 + (sl >= 1 ? legW * .3 : 0), legW * .5); }, { z: dz });
    const sh = part(U, [-legW * 1.2, legW * 2.2, -shinL - legW * 1.2, legW * .5], x => {
      x.fillStyle = C.skinLeg ?? C.skin; rr(x, -legW * .42, -shinL, legW * .84, shinL + legW * .4, legW * .4);
      x.fillStyle = C.socks; rr(x, -legW * .44, -shinL, legW * .88, shinL * .32, legW * .2);
      x.fillStyle = C.shoes; x.beginPath(); x.moveTo(-legW * .6, -shinL - legW * .9); x.lineTo(legW * 1.9, -shinL - legW * .9); x.quadraticCurveTo(legW * 2.0, -shinL - legW * .1, legW * .9, -shinL + legW * .1); x.lineTo(-legW * .55, -shinL + legW * .15); x.closePath(); x.fill();
      x.fillStyle = C.sole ?? 'rgba(255,255,255,.9)'; x.fillRect(-legW * .6, -shinL - legW * .9, legW * 2.5, legW * .22); }, { z: .0002, finish: { rim: 0 } });
    const knee = new THREE.Group(); knee.position.y = -thighL; knee.add(sh);
    const hip = new THREE.Group(); hip.position.z = dz; hip.add(th, knee); hips.add(hip);
    for (const m of [th, sh]) m.material.color.multiplyScalar(dim);
    return { hip, knee, th, sh };
  };
  const LB = leg(-1), LF = leg(1);
  // —— torso (pivots at the hip) ——
  const tw = H * C.torsoW, body = part(U, [-tw * 1.6, tw * 1.6, -H * .05, SH - HIP + H * .06], x => {
    const top = SH - HIP;
    if (C.dress) { x.fillStyle = C.blouse ?? C.shirt; rr(x, -tw * .85, top * .55, tw * 1.7, top * .5, tw * .4); x.fillStyle = C.dress; poly(x, [[-tw * .8, top * 1.0], [tw * .8, top * 1.0], [tw * 1.25, -H * .04], [-tw * 1.25, -H * .04]]); }
    else {
      x.fillStyle = C.shorts; rr(x, -tw * .95, -H * .035, tw * 1.9, H * .09, tw * .25);
      x.fillStyle = C.shirt; x.beginPath(); x.moveTo(-tw * .9, top); x.quadraticCurveTo(0, top + H * .02, tw * .9, top); x.lineTo(tw * (C.belly ? 1.25 : 1.0), H * .04); x.quadraticCurveTo(0, H * .015, -tw * (C.belly ? 1.1 : .98), H * .04); x.closePath(); x.fill();
      if (C.collar) { x.fillStyle = C.collar; poly(x, [[-tw * .45, top + H * .01], [0, top - H * .05], [tw * .45, top + H * .01], [tw * .2, top + H * .015], [0, top - H * .025], [-tw * .2, top + H * .015]]); }
      if (C.stripe) { x.fillStyle = C.stripe; x.fillRect(-tw * .95, top * .45, tw * 1.95, H * .025); }
      if (C.buttons) { x.fillStyle = C.buttons; for (let i = 0; i < 3; i++) ell(x, tw * .1, top * (.75 - i * .22), H * .006, H * .006); }
      if (C.apron) { x.fillStyle = C.apron; rr(x, -tw * .7, -H * .03, tw * 1.4, top * .75, tw * .15); }
    }
    if (C.straps) { x.fillStyle = C.straps; x.fillRect(-tw * .15, H * .04, tw * .22, top - H * .04); }
  }, { z: 0 });
  torso.add(body);
  if (C.number) {   // a printed number must read the same whichever way the character faces: keep a pre-mirrored copy of the texture
    const num = (mir) => part(U, [-tw, tw, (SH - HIP) * .2, (SH - HIP) * .85], x => { if (mir) x.scale(-1, 1); text(x, C.number, 0, (SH - HIP) * .5, H * .1, '"Nunito"', { weight: 900, fill: C.numberCol }); }, { z: .0003, shadow: false });
    const nA = num(false), nB = num(true); torso.add(nA); torso.userData.num = [nA.material.map, nB.material.map]; torso.userData.numMesh = nA;
  }
  if (C.pack) {   // randoseru / bag behind the back
    const bp = part(U, [-tw * 2.1, -tw * .3, H * .03, SH - HIP + H * .02], x => { x.fillStyle = C.pack; rr(x, -tw * 2.0, H * .05, tw * 1.5, (SH - HIP) * .9, tw * .35);
      x.fillStyle = 'rgba(0,0,0,.18)'; rr(x, -tw * 2.0, H * .05 + (SH - HIP) * .45, tw * 1.5, H * .012, 0); x.fillStyle = C.packClasp ?? '#e8c25a'; rr(x, -tw * 1.35, H * .05 + (SH - HIP) * .35, tw * .3, H * .02, H * .004); }, { z: -.0016 });
    torso.add(bp);
  }
  // —— arms: upper (shoulder) → fore + hand (elbow) ——
  const arm = (side) => {
    const dz = side < 0 ? -.002 : .002, dim = side < 0 ? .8 : 1;
    const up = part(U, [-armW, armW, -upL - armW * .5, armW], x => { x.fillStyle = C.sleeve ?? C.shirt; rr(x, -armW * .62, -upL * (C.sleeveLen ?? .7), armW * 1.24, upL * (C.sleeveLen ?? .7) + armW * .8, armW * .55);
      x.fillStyle = C.skin; rr(x, -armW * .4, -upL - armW * .3, armW * .8, upL * (1 - (C.sleeveLen ?? .7)) + armW * .4, armW * .4); }, { z: dz });
    const fo = part(U, [-armW * 1.4, armW * 1.4, -foreL - armW * 1.6, armW * .6], x => { x.fillStyle = C.longSleeve ? (C.sleeve ?? C.shirt) : C.skin; rr(x, -armW * .4, -foreL, armW * .8, foreL + armW * .4, armW * .4);
      x.fillStyle = C.skin; ell(x, armW * .1, -foreL - armW * .45, armW * .75, armW * .85); ell(x, armW * .7, -foreL - armW * .1, armW * .32, armW * .22, .6); }, { z: .0002, finish: { rim: 0 } });
    const el = new THREE.Group(); el.position.y = -upL; el.add(fo);
    const hand = new THREE.Group(); hand.position.set(armW * .1, -foreL - armW * .45, .0006); el.add(hand);   // props held in this hand hang here
    const shd = new THREE.Group(); shd.position.set(side < 0 ? -tw * .3 : tw * .15, SH - HIP - armW * .5, dz * (side < 0 ? 1 : 1.6)); shd.add(up, el); torso.add(shd);
    for (const m of [up, fo]) m.material.color.multiplyScalar(dim);
    return { sh: shd, el, up, fo, hand };
  };
  const AB = arm(-1), AF = arm(1);
  // —— head: pivots at the neck ——
  head.position.set(tw * .1, NECK - HIP, .001); torso.add(head);
  const hy = hr * 1.05;   // head centre above the neck pivot
  const neck = part(U, [-hr * .3, hr * .3, -hr * .2, hr * .5], x => { x.fillStyle = C.skin; rr(x, -hr * .22, -hr * .2, hr * .44, hr * .7, hr * .1); }, { z: -.0004 });
  const hairB = part(U, [-hr * 1.6, hr * 1.4, hy - hr * 1.6, hy + hr * 1.5], x => { x.fillStyle = C.hair; C.hairBack(x, hr, hy); }, { z: -.0006 });
  const skull = part(U, [-hr * 1.25, hr * 1.25, hy - hr * 1.2, hy + hr * 1.2], x => {
    x.fillStyle = C.skin; x.beginPath(); x.moveTo(-hr, hy); x.bezierCurveTo(-hr, hy + hr * 1.1, hr * 1.05, hy + hr * 1.1, hr * 1.0, hy + hr * .05);
    x.bezierCurveTo(hr * 1.02, hy - hr * .7, hr * .45, hy - hr * 1.05, -hr * .05, hy - hr * .98); x.bezierCurveTo(-hr * .7, hy - hr * .9, -hr, hy - hr * .5, -hr, hy); x.fill();
    ell(x, -hr * .55, hy - hr * .05, hr * .22, hr * .28);   // ear
    x.fillStyle = 'rgba(150,80,60,.25)'; ell(x, -hr * .55, hy - hr * .05, hr * .1, hr * .15);
  }, { z: 0 });
  const nose = part(U, [hr * .6, hr * 1.3, hy - hr * .5, hy + hr * .1], x => { x.fillStyle = C.noseCol ?? C.skin; x.beginPath(); x.moveTo(hr * .9, hy - hr * .05); x.quadraticCurveTo(hr * 1.18, hy - hr * .28, hr * .92, hy - hr * .32); x.closePath(); x.fill(); }, { z: .0007, shadow: false });
  head.add(neck, hairB, skull, nose);
  // eyes (near and far), each: sclera+pupil group whose scale.y is the lid
  const eye = (ex, s) => {
    const eg = new THREE.Group(); eg.position.set(ex, hy + hr * .12, .0009);
    const sc = part(U, [-hr * .3 * s, hr * .3 * s, -hr * .32 * s, hr * .32 * s], x => { x.fillStyle = C.eyeLine ?? '#2a1d1d'; ell(x, 0, 0, hr * .215 * s, hr * .275 * s); x.fillStyle = '#fbf7ee'; ell(x, 0, 0, hr * .185 * s, hr * .25 * s); }, { shadow: false, finish: { rim: 0, under: 0 } });
    const pu = part(U, [-hr * .15 * s, hr * .15 * s, -hr * .15 * s, hr * .15 * s], x => { x.fillStyle = C.iris ?? '#3b2a20'; ell(x, 0, 0, hr * .135 * s, hr * .165 * s); x.fillStyle = '#120b0a'; ell(x, 0, 0, hr * .075 * s, hr * .095 * s); x.fillStyle = '#fff'; ell(x, hr * .05 * s, hr * .065 * s, hr * .04 * s, hr * .04 * s); }, { z: .0001, shadow: false, finish: { rim: 0, under: 0 } });
    eg.add(sc, pu); head.add(eg); return { g: eg, pu, s };
  };
  const EN = eye(hr * .56, 1), EF = eye(hr * .0, .84);
  const brow = (ex, s) => { const b = part(U, [-hr * .3 * s, hr * .3 * s, -hr * .08, hr * .08], x => { x.fillStyle = C.brow ?? C.hair; rr(x, -hr * .22 * s, -hr * .055, hr * .44 * s, hr * .11, hr * .055); }, { shadow: false, z: .001 }); b.position.set(ex, hy + hr * .48, .001); head.add(b); return b; };
  const BN = brow(hr * .56, 1), BF = brow(hr * .0, .84);
  // mouth: inner (open shape) + curve line (closed smile / frown)
  const mouth = new THREE.Group(); mouth.position.set(hr * .48, hy - hr * .42, .001); head.add(mouth);
  const inner = part(U, [-hr * .3, hr * .3, -hr * .3, hr * .3], x => { x.fillStyle = '#5a1f22'; ell(x, 0, 0, hr * .24, hr * .24); x.fillStyle = '#d0656b'; ell(x, 0, -hr * .12, hr * .15, hr * .09); x.fillStyle = '#fff'; x.fillRect(-hr * .15, hr * .13, hr * .3, hr * .07); }, { shadow: false, finish: { rim: 0, under: 0 } });
  const curve = part(U, [-hr * .3, hr * .3, -hr * .2, hr * .2], x => { x.strokeStyle = C.lip ?? '#5a2a26'; x.lineWidth = hr * .08; x.lineCap = 'round'; x.beginPath(); x.moveTo(-hr * .24, hr * .07); x.quadraticCurveTo(0, -hr * .14, hr * .24, hr * .07); x.stroke(); }, { shadow: false, finish: { rim: 0, under: 0 } });
  mouth.add(inner, curve);
  const blush = part(U, [-hr * .3, hr * .3, -hr * .2, hr * .2], x => { x.fillStyle = C.blushCol ?? 'rgba(240,110,110,.75)'; ell(x, 0, 0, hr * .2, hr * .11); }, { shadow: false, finish: { rim: 0, under: 0 } });
  blush.position.set(hr * .2, hy - hr * .3, .0008); head.add(blush);
  if (C.mustache) { const mu = part(U, [-hr * .4, hr * .4, -hr * .15, hr * .15], x => { x.fillStyle = C.mustache; x.beginPath(); x.ellipse(0, 0, hr * .3, hr * .09, 0, 0, Math.PI); x.fill(); }, { shadow: false, z: .0012 }); mu.position.set(hr * .62, hy - hr * .3, .0012); head.add(mu); }
  const hairF = part(U, [-hr * 1.4, hr * 1.5, hy - hr * .4, hy + hr * 1.6], x => { x.fillStyle = C.hair; C.hairFront(x, hr, hy); if (C.hat) C.hat(x, hr, hy); }, { z: .0014 });
  head.add(hairF);
  if (C.accessory) { const ac = part(U, [-hr * 1.4, hr * 1.4, hy - hr * 1.4, hy + hr * 1.6], x => C.accessory(x, hr, hy), { z: .0016, shadow: false }); head.add(ac); }
  g.position.z = z; (S.scene || S).add(g);
  const all = []; g.traverse(o => { if (o.isMesh) all.push(o); });
  const seed = (SEED++ * 7.31 + (C.seed ?? 0)) % 100;
  const P = {
    g, hips, torso, head, H, kind, C, who: C.voice ?? kind, k: 1, seed, meshes: all,
    // attach a prop to a hand (front = near arm); it then follows every pose. Returns the prop.
    hold(m, front = true, at = [0, 0, 0], rot = 0) { (front ? AF : AB).hand.add(m); m.position.set(...at); m.rotation.z = rot; return m; },
    handWorld(front = true, v = new THREE.Vector3()) { g.updateMatrixWorld(true); return (front ? AF : AB).hand.getWorldPosition(v); },
    eyes: [EN, EF], mouth: { inner, curve }, brows: [BN, BF], blush, legs: [LB, LF], arms: [AB, AF],
    // tint every part (for night / silhouettes / fading): mul is a colour multiplier
    shade(col, amt = 1) { const c = new THREE.Color(col); for (const m of all) { m.userData.base ??= m.material.color.clone(); m.material.color.copy(m.userData.base).lerp(c.clone().multiply(m.userData.base), amt); } },
    fade(a) { for (const m of all) { m.material.transparent = a < .999; m.material.opacity = a; m.material.alphaTest = a < .999 ? .02 : .5; m.material.depthWrite = a > .5; } },
    pose(px, py, o = {}) {
      const T = globalThis.__T ?? 0, s = seed, dir = o.dir ?? 1, amp = clamp(o.amp ?? 0), ph = o.ph ?? 0, sc = (o.k ?? P.k);
      const vis = o.vis ?? true; g.visible = vis; if (!vis) return;
      // —— expression + automatic life ——
      const E = { ...EXPR[o.expr || C.expr || 'neutral'] };
      if (o.face) Object.assign(E, o.face);
      const V = o.mute ? { on: 0, open: 0, wide: .5 } : voice(P.who, T), talk = Math.max(V.on, o.talk ?? 0);
      const idle = 1 - amp;
      // weight / walk: hips bob at the passing position, knees bend in the swing phase
      const crouch = o.crouch ?? 0, bowA = o.bow ?? 0;
      const bob = amp * H * .018 * (Math.cos(ph * 2)) + idle * H * .004 * Math.sin(T * 1.9 + s) * (o.still ? 0 : 1);
      g.position.set(px, py + (o.hop ?? 0), g.position.z); g.scale.set(dir * sc, sc, 1);
      hips.position.y = HIP * (1 - crouch * .28) + bob;
      const legA = (p) => ({ hip: amp * .5 * Math.sin(p), knee: -amp * (.75 * Math.max(0, Math.sin(p + 1.9)) + .1) });
      const la = legA(ph), lb = legA(ph + Math.PI);
      LF.hip.rotation.z = (o.hipF ?? la.hip) + crouch * .55 + (o.kick ?? 0); LF.knee.rotation.z = (o.kneeF ?? la.knee) - crouch * 1.1;
      LB.hip.rotation.z = (o.hipB ?? lb.hip) + crouch * .4; LB.knee.rotation.z = (o.kneeB ?? lb.knee) - crouch * 1.0;
      // torso: lean into the walk, bow from the hips, breathing sway, gestures while talking
      torso.rotation.z = -(o.lean ?? 0) - amp * .07 - bowA * 1.15 - crouch * .15 + idle * .018 * Math.sin(T * 1.7 + s) * (o.still ? 0 : 1) + talk * .035 * Math.sin(T * 9.5 + s);
      // arms: counter-swing to the legs, elbows lag; talking adds a gesture on the near arm unless the shot drives it
      const swing = amp * .55 * Math.sin(ph + Math.PI);
      const gest = (o.shF === undefined && o.armF === undefined) ? talk * (.5 + .35 * Math.sin(T * 4.7 + s) + .15 * Math.sin(T * 8.3 + s * 2)) : talk * .1 * Math.sin(T * 7 + s);
      AF.sh.rotation.z = (o.shF ?? o.armF ?? .08) + swing + gest + idle * .04 * Math.sin(T * 1.9 + s + .3);
      AF.el.rotation.z = (o.elF ?? .25) + amp * (.35 + .25 * Math.sin(ph + .6)) + gest * .9;
      AB.sh.rotation.z = (o.shB ?? o.armB ?? -.05) - swing + idle * .04 * Math.sin(T * 1.9 + s + 1.1);
      AB.el.rotation.z = (o.elB ?? .2) + amp * (.35 + .25 * Math.sin(ph + Math.PI + .6));
      // head: nod while talking, tilt, look
      head.rotation.z = (o.nod ?? 0) + E.tilt + talk * (.05 * Math.sin(T * 6.1 + s) + .03 * Math.sin(T * 11 + s)) + idle * .02 * Math.sin(T * .9 + s) + bowA * .3;
      // eyes: blink (deterministic schedule), saccades, look target
      const bp = (T + s * 1.7) % (2.6 + 2.2 * hash(Math.floor((T + s * 1.7) / 4.8) + s)), blink = bp < .13 ? Math.sin(bp / .13 * Math.PI) : 0;
      const lid = clamp((o.eyes ?? E.eyes) * (1 - blink * (o.noBlink ? 0 : 1)), .06, 1.25);
      const lk = o.look || [E.lookX ?? 0, E.lookY ?? 0];
      const sx = lk[0] + (vnoise(T * .7 + s) - .5) * .5, sy = lk[1] + (vnoise(T * .6 + s + 9) - .5) * .4;
      // profile face: one eye only (the far eye and brow stay hidden), pupil always looking forward
      EF.g.visible = false; BF.visible = false;
      EN.g.scale.set(1, lid, 1); EN.pu.position.set(hr * .07, 0, .0001); EN.pu.scale.setScalar(E.pupil ?? 1);
      // brows
      BN.position.y = hy + hr * (.48 + E.browY * .18); BN.rotation.z = E.browA; BF.position.y = hy + hr * (.48 + E.browY * .18); BF.rotation.z = -E.browA * .7;
      // mouth: lip-sync opens the inner shape; the curve line holds the smile / frown when closed
      const open = clamp(Math.max(V.open * 1.35, o.open ?? E.open ?? 0));
      inner.visible = open > .06; inner.scale.set(.55 + .55 * (V.on ? V.wide : .5) + E.smile * .2, Math.max(.05, open) * (1 + E.smile * .1), 1);
      curve.visible = open < .35; curve.scale.set(1 + Math.abs(E.smile) * .25, E.smile >= 0 ? .35 + E.smile : -(.35 - E.smile) * .8, 1);
      blush.visible = (E.blush ?? 0) > .1 || (o.blush ?? 0) > .1; blush.scale.setScalar(Math.max(.01, Math.max(E.blush ?? 0, o.blush ?? 0)));
      if (torso.userData.num) torso.userData.numMesh.material.map = torso.userData.num[dir < 0 ? 1 : 0];
    },
  };
  return P;
}
