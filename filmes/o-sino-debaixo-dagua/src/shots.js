// The shots. Each: build(E) → { S, update(t), post(t), grade(t) }, t in film seconds.
import * as THREE from 'three';
import { aim } from './stage.js';
import { ss, seg, clamp, lerp, eio, eo, track, TAU } from './lib.js';
import { represa, margemSeca, TW, GROUND, LEVEL } from './mundo.js';

const flick = t => 1 + .06 * Math.sin(7.3 * t) * Math.sin(3.1 * t);
const POST = (focus, aper = 6, bloom = .4) => ({ focus, aper, maxCoc: 10, bloom: { strength: bloom, radius: .55, threshold: 1.1 } });
const F = (S, z) => S.cam.position.z - z;
const UNDER = [.0, .012, .02];   // teal-blue blacks under the water
const offAll = W => W.wins.forEach(w => w.userData.set(0));

// S0 0–12: cover → the camera sinks through the surface: Santa Rita, drowned; the bell rings under the water
export function s0(E) {
  const W = represa({ title: true }), { S } = W, H = E.H;
  const P = track([[0, [-.05, .088, .33, -.04, .082, -.09]], [1.3, [-.05, .084, .325, -.04, .078, -.09]], [4.3, [-.04, -.105, .3, -.03, -.11, -.09]], [12.2, [.11, -.112, .27, .11, -.115, -.09]]]);
  offAll(W); W.abilio.g.visible = false; W.lampA.userData.set(0); W.clockL.userData.set(0);
  return { S,
    update(t) { aim(S.cam, P(t), t); W.setLevel(LEVEL.cheia, t); W.fog(.35 * (1 - ss(seg(t, 1.5, 3))), t);
      W.ring(t, [H.dong[0]]); const a = W.ring2(t, H.dong); W.swing(t, H.dong); W.belfry.userData.set(.08 * a);
      W.fish.forEach((f, i) => { f.visible = true; const u = (t * (.012 + i * .003) + i * .11) % .5; f.position.set(-.12 + u + i * .03, -.09 - i * .012 + .003 * Math.sin(t + i), f.position.z); });
      W.title.position.y = .13; W.title.material.emissiveIntensity = .55; },
    post(t) { return POST(F(S, -.09), lerp(4, 6, seg(t, 1, 4)), .42); },
    grade(t) { const u = ss(seg(t, 2.6, 3.6)); return { vig: .45, lift: [UNDER[0] * u, .005 + (UNDER[1] - .005) * u, .018 + (UNDER[2] - .018) * u] }; } };
}

// S1 12–19.5: the fishermen swore: on some nights the bell rang under the water
export function s1(E) {
  const W = represa(), { S } = W, H = E.H;
  offAll(W); W.abilio.g.visible = false; W.lampA.userData.set(0); W.clockL.userData.set(0);
  const boat = W.canoe(-.07, '#0b1430', .9), man = W.person('driver', -.0695, '#08101e'), lan = W.lantern(.0042, -.0685, '#e8a030'); man.k = .95;
  const P = track([[11.5, [.16, .09, .3, .14, .08, -.08]], [19.8, [.1, .085, .25, .1, .078, -.08]]]);
  return { S,
    update(t) { aim(S.cam, P(t), t); const L = LEVEL.cheia; W.setLevel(L, t); W.fog(.6, t);
      const bx = .13 + .004 * Math.sin(t * .3), by = L - .002 + .0015 * Math.sin(t * 1.6);
      boat.position.set(bx, by, -.07); boat.rotation.z = .015 * Math.sin(t * 1.6 + 1);
      const turn = t > H.dong1 + .3;
      man.pose(bx - .01, by - .012, { dir: turn ? -1 : 1, legB: 1.45, legF: 1.38, lean: turn ? .12 : -.05, armF: turn ? .2 : .9, armB: .7 });
      lan.set(bx + .0486 * .9, by + .032 * .9 + .006, 1, flick(t));
      W.ring(t, [H.dong1]); W.ring2(t, [H.dong1]); W.swing(t, [H.dong1]); },
    post() { return POST(F(S, -.07), 6, .45); }, grade() { return { vig: .45 }; } };
}

// S2 19.5–34: dusk, the dry year: the water goes down and the tower comes out; Davi and Nina on the cracked shore
export function s2(E) {
  const W = represa({ dusk: true }), { S } = W, H = E.H, mud = margemSeca(W);
  offAll(W); W.abilio.g.visible = false; W.lampA.userData.set(0); W.clockL.userData.set(0); W.belfry.userData.set(0);
  const davi = W.person('boy', -.033, '#120a14'), nina = W.person('helper', -.0328, '#120a14'); davi.k = .72; nina.k = .66;
  const boat = W.canoe(-.034, '#160e1a', .8); boat.position.set(-.035, -.036, -.034); boat.rotation.z = -.12;
  const P = track([[19, [-.08, .012, .34, -.05, .012, -.09]], [27, [-.06, .02, .32, -.03, .02, -.09]], [34.3, [-.035, .022, .26, -.015, .02, -.09]]]);
  return { S,
    update(t) { aim(S.cam, P(t), t); const L = lerp(LEVEL.cheia, LEVEL.seca, eio(seg(t, H.drop[0], H.drop[1]))); W.setLevel(L, t); W.fog(0, t);
      const point = ss(seg(t, H.drop[1] - 1, H.drop[1]));
      davi.pose(-.125, -.019, { dir: 1, armF: 1.3 * point, armB: .1 }); nina.pose(-.105, -.0175, { dir: 1, armF: .2, armB: .15, lean: -.05 * point }); },
    post() { return POST(F(S, -.09), 4, .35); }, grade() { return { vig: .4, lift: [.012, .006, .012] }; } };
}

// S3 34–50: the night of the patron saint's feast: rowing into the fog with a lantern; the bell rings right in front of them
export function s3(E) {
  const W = represa(), { S } = W, H = E.H, L = LEVEL.seca;
  offAll(W); W.clockL.userData.set(0);
  const boat = W.canoe(-.07, '#0b1430', .95), davi = W.person('boy', -.0695, '#08101e'), nina = W.person('helper', -.0693, '#08101e'), lan = W.lantern(.0045, -.0685, '#d8402a');
  const oar = boat.clone(); oar.visible = false;
  davi.k = .86; nina.k = .78;
  return { S,
    update(t) { const u = seg(t, H.row[0], H.row[1]), bx = lerp(-.36, -.09, u - .15 * u * u * u), by = L - .002 + .0015 * Math.sin(t * 1.7);
      const cx = lerp(bx + .06, -.05, ss(seg(t, H.dong2 - .4, H.dong2 + 2.6))), cy = lerp(-.005, .012, ss(seg(t, H.dong2, H.dong2 + 3)));
      aim(S.cam, [cx, cy, lerp(.26, .32, ss(seg(t, H.dong2, H.dong2 + 3))), cx, cy - .004, -.08], t);
      W.setLevel(L, t); W.fog(lerp(.95, .55, ss(seg(t, H.dong2 - 1, H.dong2 + 2))), t);
      boat.position.set(bx, by, -.07); boat.rotation.z = .015 * Math.sin(t * 1.7 + 1);
      const rowing = 1 - ss(seg(t, H.dong2, H.dong2 + .6)), ph = (t - H.row[0]) / 2.1 * TAU, pull = Math.sin(ph) * rowing;
      davi.pose(bx - .025, by - .011, { dir: 1, legB: 1.45, legF: 1.38, lean: -.06 - .12 * pull, armF: .95 + .35 * pull, armB: .85 + .35 * pull });
      nina.pose(bx + .02, by - .011, { dir: 1, legB: 1.45, legF: 1.38, armF: 1.15, armB: .3, lean: (1 - rowing) * .08 });
      lan.set(bx + .0486 * .95, by + .032 * .95 + .006, 1, flick(t));
      const on = ss(seg(t, H.dong2 - .2, H.dong2 + .4)); W.belfry.userData.set(.35 * on, flick(t + 3)); W.lampA.userData.set(.5 * on * flick(t + 3));
      W.abilio.g.visible = on > 0; W.abilio.pose(TW.x + .004, TW.archY - TW.archH / 2 + .0005, { dir: -1, armF: 1.1, armB: 0 });
      W.ring(t, [H.dong2]); W.ring2(t, [H.dong2]); W.swing(t, [H.dong2]); },
    post() { return POST(F(S, -.07), 6, .45); }, grade() { return { vig: .46 }; } };
}

// S4 50–66: up in the belfry: Seu Abílio, the old sacristan, with his lantern; the children below in the canoe
export function s4(E) {
  const W = represa(), { S } = W, H = E.H, L = LEVEL.seca;
  offAll(W); W.clockL.userData.set(.12);
  const boat = W.canoe(-.07, '#0b1430', .95), davi = W.person('boy', -.0695, '#08101e'), nina = W.person('helper', -.0693, '#08101e'), lan = W.lantern(.0045, -.0685, '#d8402a');
  davi.k = .86; nina.k = .78;
  const P = track([[49.5, [.05, -.012, .27, .03, .0, -.09]], [57, [.025, .015, .23, .012, .022, -.09]], [66.3, [.012, .028, .19, .004, .03, -.09]]]);
  return { S,
    update(t) { aim(S.cam, P(t), t); W.setLevel(L, t); W.fog(.4, t);
      const bx = .06, by = L - .002 + .0015 * Math.sin(t * 1.7); boat.position.set(bx, by, -.07); boat.rotation.z = .015 * Math.sin(t * 1.7 + 1);
      davi.pose(bx - .025, by - .011, { dir: -1, legB: 1.45, legF: 1.38, lean: .14, armF: .4, armB: .3 });
      nina.pose(bx + .016, by - .011, { dir: -1, legB: 1.45, legF: 1.38, armF: 1.15, armB: .3, lean: .12 }); lan.set(bx + .0486 * .95, by + .032 * .95 + .006, 1, flick(t));
      W.belfry.userData.set(.38, flick(t + 3)); W.lampA.userData.set(.5 * flick(t + 3));
      const wave = ss(seg(t, H.wave, H.wave + .5)) * (1 - ss(seg(t, H.wave + 2.4, H.wave + 3))), pullR = W.swing(t, H.dong3);
      W.abilio.g.visible = true; W.abilio.pose(TW.x + .004, TW.archY - TW.archH / 2 + .0005, { dir: -1, armF: 1.1 + 1.2 * wave + .25 * Math.sin(t * 9) * wave, armB: clamp(.6 + Math.abs(pullR) * 1.5, 0, 1.6), lean: .06 });
      W.ring(t, H.dong3); W.ring2(t, H.dong3); },
    post() { return POST(F(S, -.09), 5, .45); }, grade() { return { vig: .46 }; } };
}

// S5 66–90: the next year: the whole new town rows out with lanterns; the bell rings; the lights go down and Santa Rita lights its windows
export function s5(E) {
  const W = represa(), { S } = W, H = E.H, L = LEVEL.festa;
  offAll(W); W.clockL.userData.set(0);
  const R = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
  const boats = []; for (let i = 0; i < 16; i++) { const side = i % 2 ? 1 : -1, ring = .06 + R(i, 1) * .2, z = -.112 + R(i, 2) * .07; const b = W.crowd(z, i + 3, z > -.08 ? '#0a1228' : '#1a2c5c'); b.x1 = side * ring; b.x0 = side * (ring + .25 + R(i, 3) * .2); b.a = H.arrive[0] + R(i, 4) * 4; b.dir = -side; boats.push(b); }
  const kids = W.canoe(-.07, '#0a1228', .95); const lan = W.lantern(.0045, -.0685, '#d8402a');
  const drops = boats.map(b => { const g = new THREE.Mesh(new THREE.PlaneGeometry(.02, .02), W.lampA.material.clone()); g.material.uniforms = THREE.UniformsUtils.clone(W.lampA.material.uniforms); g.material.uniforms.col.value.set('#ffc070'); g.renderOrder = 12; S.scene.add(g); return g; });
  const targets = W.wins.map(w => w.position);
  const P = track([[65.5, [0, .032, .56, 0, .025, -.09]], [H.down[0], [0, .028, .5, 0, .02, -.09]], [H.down[1], [.0, -.085, .42, .0, -.09, -.09]], [90.2, [.0, -.088, .38, .0, -.092, -.09]]]);
  return { S,
    update(t) { aim(S.cam, P(t), t); W.setLevel(L, t); W.fog(.3 * (1 - ss(seg(t, H.down[0], H.down[0] + 2))), t);
      boats.forEach((b, i) => { const u = eo(seg(t, b.a, b.a + 5)), x = lerp(b.x0, b.x1, u), y = L - .002 + .0015 * Math.sin(t * 1.5 + i); b.m.position.set(x, y, b.m.position.z); b.m.scale.x = b.dir; b.lan.set(x + b.dir * .05 * b.k * 1.0, y + .043 * b.k, 1, flick(t + i));
        const d = drops[i], s = t - H.dong4[0] - .6 - i * .25, k = clamp(s / 3.2); d.visible = s > 0 && s < 4.2; const tg = targets[(i * 7) % targets.length];
        d.position.set(lerp(x, tg.x, eio(k)), lerp(y, tg.y, eio(k)), -.056); d.material.uniforms.k.value = .55 * Math.sin(Math.PI * clamp(s / 4.2)); });
      const kx = .062, ky = L - .002 + .0015 * Math.sin(t * 1.7); kids.position.set(kx, ky, -.07); lan.set(kx + .0486 * .95, ky + .032 * .95 + .006, 1, flick(t));
      W.belfry.userData.set(.38, flick(t + 3)); W.lampA.userData.set(.5 * flick(t + 3)); W.abilio.g.visible = true;
      const pullR = W.swing(t, H.dong4); W.abilio.pose(TW.x + .004, TW.archY - TW.archH / 2 + .0005, { dir: -1, armF: 1.1, armB: clamp(.6 + Math.abs(pullR) * 1.5, 0, 1.6) });
      W.ring(t, H.dong4); W.ring2(t, H.dong4);
      W.wins.forEach((w, j) => { const p = w.position, a = H.windows[0] + (H.windows[1] - H.windows[0]) * clamp(Math.abs(p.x - TW.x) / .5) + (j % 5) * .12; w.userData.set(.55 * ss(seg(t, a, a + .9)), flick(t + j)); }); },
    post(t) { return POST(F(S, -.09), lerp(4, 5, seg(t, H.down[0], H.down[1])), .5); },
    grade(t) { const u = ss(seg(t, H.down[0] + 1.5, H.down[0] + 3)); return { vig: .45, lift: [UNDER[0] * u, .005 + (UNDER[1] - .005) * u, .018 + (UNDER[2] - .018) * u], fade: 1 - ss(seg(t, H.end, 90)) }; } };
}
