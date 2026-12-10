// O Sino Debaixo d'Água — one paper world: the reservoir at night, the church tower, Santa Rita drowned under the water.
// The water level WL moves the surface strips, the underwater tint and the reflections; the camera can go below it.
import * as THREE from 'three';
import { sheet, skyPanel, moon, setMoon, text, cv, tex } from './paper.js';
import { stage } from './stage.js';
import { mulberry, TAU, lerp, clamp } from './lib.js';
import { PAPER, tint, cut, winLight, glow, person } from './kit.js';

const band = (x, x0, x1, f, bottom = -.4) => { x.beginPath(); x.moveTo(x0, bottom); for (let u = x0; u <= x1 + .001; u += .002) x.lineTo(u, f(u)); x.lineTo(x1, bottom); x.closePath(); x.fill(); };
const roof = (x, x0, x1, y, h, over = .003) => { x.beginPath(); x.moveTo(x0 - over, y); x.lineTo((x0 + x1) / 2, y + h); x.lineTo(x1 + over, y); x.closePath(); x.fill(); };
export const TW = { x: 0, z: -.092, w: .05, top: .055, archY: .03, archW: .024, archH: .032 };   // the tower
export const GROUND = -.17;                                                                      // the drowned town's ground
export const LEVEL = { cheia: .065, seca: -.03, festa: .0 };

function lanternShape(x, r) { x.beginPath(); x.moveTo(0, r * 1.25); x.bezierCurveTo(r * 1.15, r * 1.1, r * 1.15, -r * .5, r * .42, -r * 1.05); x.lineTo(-r * .42, -r * 1.05); x.bezierCurveTo(-r * 1.15, -r * .5, -r * 1.15, r * 1.1, 0, r * 1.25); x.closePath(); x.fill(); x.fillRect(-r * .34, -r * 1.3, r * .68, r * .22); }
export function lantern(S, r, z, col = '#d8402a') {
  const m = S.add(sheet({ U: S.U, w: r * 3, h: r * 3.4, z, trans: .9, shadow: false, recv: false, ppm: 12000, glow: 0, glowCol: '#ffb060', finish: { rim: .3, under: .15 },
    draw: x => { x.fillStyle = col; lanternShape(x, r); cut(x, () => { x.lineWidth = r * .07; for (const k of [-.5, 0, .5]) { x.beginPath(); x.moveTo(k * r * .5, r * 1.1); x.quadraticCurveTo(k * r * 1.5, 0, k * r * .5, -r); x.stroke(); } }); },
    glowDraw: g => { g.fillStyle = '#000'; g.fillRect(-r * 2, -r * 2, r * 4, r * 4); g.fillStyle = '#fff'; lanternShape(g, r * .92); } }));
  const gl = glow(S, r * 5, '#ffb45a');
  return { m, gl, set(px, py, k, fl = 1) { m.position.set(px, py, z); gl.position.set(px, py, z + .002); m.material.emissiveIntensity = 2.6 * k * fl; gl.userData.set(.55 * k * fl); } };
}
const canoePath = (x, L = .062, pole = true) => { if (pole) x.fillRect(.0475, 0, .0012, .032); canoePath0(x, L); };
const canoePath0 = (x, L = .062) => { x.beginPath(); x.moveTo(-L, .008); x.quadraticCurveTo(-L * .8, -.012, 0, -.012); x.quadraticCurveTo(L * .8, -.012, L * 1.06, .01); x.quadraticCurveTo(L * .5, .002, -L, .008); x.closePath(); x.fill(); };
export function canoe(S, z, col = '#0b1430', k = 1) {
  return tint(S.add(sheet({ U: S.U, w: .15 * k, h: .08 * k, z, trans: .08, ppm: 9000, draw: x => { x.fillStyle = PAPER; x.scale(k, k); canoePath(x); cut(x, () => { x.lineWidth = .0006; x.beginPath(); x.moveTo(-.05, .001); x.quadraticCurveTo(0, -.006, .055, .003); x.stroke(); }); } })), col);
}
// a crowd canoe: hull + one or two seated people drawn on one sheet, a paper lantern on a pole at the prow
function crowdCanoe(S, z, seed, col) {
  const r = mulberry(seed), two = r() < .6, k = .8 + r() * .35;
  const m = tint(S.add(sheet({ U: S.U, w: .16 * k, h: .07 * k, z, trans: .08, ppm: 7000, draw: x => { x.fillStyle = PAPER; x.scale(k, k); canoePath(x, .062, false);
      const fig = (px, s) => { x.beginPath(); x.arc(px, .03 * s, .0042 * s, 0, TAU); x.fill(); x.beginPath(); x.moveTo(px - .006 * s, .002); x.lineTo(px - .004 * s, .024 * s); x.lineTo(px + .004 * s, .024 * s); x.lineTo(px + .007 * s, .002); x.closePath(); x.fill(); };
      fig(-.018, 1); if (two) fig(.012, .82); x.fillRect(.05, .0, .0012, .04); x.fillRect(.044, .04, .012, .001); } })), col);
  const lan = lantern(S, .0042 * k, z + .001, ['#d8402a', '#e8a030', '#c83a6a', '#3a8ad0', '#e06a2a'][seed % 5]);
  return { m, lan, k };
}

export function represa(o = {}) {
  const dusk = o.dusk;
  const S = stage({ light: [0, .1, -.13], lightR: .35, lightCol: dusk ? '#ffc79a' : '#a9b8ea', key: .85, keyCol: '#c8d4ff', amb: .24, ambCol: '#5a6ca8', floor: .34, keyPos: [-.06, .32, .32], keyTarget: [0, -.05, -.09], keyAngle: 1.15 });
  const { U } = S, W = 1.6, R = mulberry(3);
  // sky (above the water) and the deep (below it): two backdrops
  const sky = S.add(skyPanel({ w: 1.4, h: .5, y: .2, z: -.142, stops: dusk ? [[0, '#1a1840'], [.45, '#4a3466'], [.75, '#b0607a'], [.92, '#e89a78'], [1, '#f2c08a']] : [[0, '#040818'], [.5, '#0a1434'], [.85, '#16244e'], [1, '#22346a']], stars: dusk ? 60 : 700, seed: 4, gain: dusk ? 1.1 : 1 }));
  const deep = S.add(skyPanel({ w: 1.4, h: .5, y: -.25, z: -.1415, stops: [[0, '#1f6a7a'], [.3, '#0f4252'], [1, '#03141c']], ppm: 600 }));
  const mn = S.add(moon({ x: .1, y: .15, z: -.139, r: .014, gain: dusk ? .9 : 1.6, halo: 5, haloGain: .18 })); setMoon(mn, 1);
  // the far shore with the new town (its windows lit) sits on the water line
  const farShore = tint(S.add(sheet({ U, w: W, h: .2, z: -.128, trans: .6, ppm: 1800, glow: 1.6, glowCol: '#ffb060',
    draw: x => { x.fillStyle = PAPER; band(x, -.8, .8, u => .028 + .012 * Math.sin(u * 7 + 1) + .005 * Math.sin(u * 23), 0); const r = mulberry(9); for (let u = -.75; u < .75; u += .025 + r() * .03) { const w = .01 + r() * .008, h = .006 + r() * .006, b = .024 + .012 * Math.sin(u * 7 + 1); x.fillRect(u, b, w, h); roof(x, u, u + w, b + h, .004); } },
    glowDraw: g => { g.fillStyle = '#000'; g.fillRect(-1, -1, 2, 2); g.fillStyle = '#fff'; const r = mulberry(9); for (let u = -.75; u < .75; u += .025 + r() * .03) { const w = .01 + r() * .008, h = .006 + r() * .006, b = .024 + .012 * Math.sin(u * 7 + 1); if (r() < .7) g.fillRect(u + w * .3, b + h * .25, .0025, .003); } } })), dusk ? '#4a3a62' : '#33508c');
  // ——— Santa Rita, drowned: three rows of houses; every window is a hole with a light plane behind it (dark until lit) ———
  const wins = [];
  const row = (z, y0, seed, col, s, x0, x1, skip) => {
    const r = mulberry(seed), H = [];
    for (let u = x0; u < x1; u += (.045 + r() * .03) * s) { if (skip && Math.abs(u) < skip) continue; const w = (.03 + r() * .02) * s, h = (.022 + r() * .018) * s; H.push([u, w, h, r() < .5]); }
    const m = tint(S.add(sheet({ U, w: W, h: .3, y: -.15, z, trans: .55, ppm: 2600, draw: x => { x.fillStyle = PAPER; x.translate(0, .15);
        band(x, -.8, .8, u => y0 + .002 * Math.sin(u * 30), -.5);
        for (const [u, w, h, tall] of H) { x.fillRect(u, y0 - .002, w, h); roof(x, u, u + w, y0 - .002 + h, h * .45, .003 * s);
          cut(x, () => { x.fillRect(u + w * .2, y0 + h * .35, w * .22, h * .3); x.fillRect(u + w * .58, y0 + h * .35, w * .22, h * .3); x.fillRect(u + w * .42, y0 - .002, w * .16, h * .34); }); }
        if (o.trees !== false) for (let u = x0 + .03; u < x1; u += .13 * s) { x.fillRect(u - .001, y0, .002, .016 * s); x.beginPath(); x.ellipse(u, y0 + .02 * s, .009 * s, .011 * s, 0, 0, TAU); x.fill(); } } })), col);
    for (const [u, w, h] of H) for (const [fx, fw] of [[.2, .22], [.58, .22]]) { const L = winLight(S, u + w * (fx + fw / 2), y0 + h * .5, z - .0015, w * fw + .001, h * .3 + .001, '#ffb45a', 2.2, new THREE.Color('#04121a')); wins.push(L); }
    return m;
  };
  const rows = [row(-.126, GROUND + .03, 11, '#4fa6ae', .7, -.7, .7, 0), row(-.112, GROUND + .012, 12, '#3a8a96', .85, -.7, .7, .12), row(-.078, GROUND - .004, 13, '#24687a', 1.05, -.7, .7, .2)];
  // the church: nave, the tower with its belfry arch (a hole: a light plane behind; the bell hangs in it)
  const T = TW;
  const church = tint(S.add(sheet({ U, w: .5, h: .5, y: -.06, z: T.z, trans: .25, ppm: 4200, draw: x => { x.fillStyle = PAPER; x.translate(0, .06);
      x.fillRect(T.x + .02, GROUND, .13, .07); roof(x, T.x + .02, T.x + .15, GROUND + .07, .03, .004);
      cut(x, () => { for (const u of [.045, .075, .105]) { x.beginPath(); x.moveTo(u, GROUND + .03); x.lineTo(u, GROUND + .05); x.arc(u + .006, GROUND + .05, .006, Math.PI, 0, true); x.lineTo(u + .012, GROUND + .03); x.fill(); } });
      x.fillRect(T.x - T.w / 2, GROUND, T.w, T.top - GROUND);                                                     // tower
      x.fillRect(T.x - T.w / 2 - .003, T.top - .003, T.w + .006, .004); x.fillRect(T.x - T.w / 2 - .003, T.archY - T.archH / 2 - .004, T.w + .006, .003);   // cornices
      roof(x, T.x - T.w / 2 - .002, T.x + T.w / 2 + .002, T.top, .032, 0);                                        // spire
      x.fillRect(T.x - .0012, T.top + .03, .0024, .02); x.fillRect(T.x - .007, T.top + .042, .014, .0024);        // cross
      cut(x, () => { const a = T.archW / 2, y0 = T.archY - T.archH / 2; x.beginPath(); x.moveTo(T.x - a, y0); x.lineTo(T.x - a, T.archY + T.archH / 2 - a); x.arc(T.x, T.archY + T.archH / 2 - a, a, Math.PI, 0, true); x.lineTo(T.x + a, y0); x.closePath(); x.fill();
        x.beginPath(); x.arc(T.x, T.archY - .042, .007, 0, TAU); x.fill();                                         // the clock's round window
        x.beginPath(); x.moveTo(-.008, GROUND); x.lineTo(-.008, GROUND + .03); x.arc(0, GROUND + .03, .008, Math.PI, 0, true); x.lineTo(.008, GROUND); x.fill(); });
    } })), '#1e5f70');
  const belfry = winLight(S, T.x, T.archY, T.z - .004, T.archW + .002, T.archH + .002, '#ffb45a', 2.4, new THREE.Color('#06131e'));
  const clockL = winLight(S, T.x, T.archY - .042, T.z - .004, .016, .016, '#ffcf8a', 2, new THREE.Color('#06131e'));
  const bell = tint(S.add(sheet({ U, w: .02, h: .022, ay: .009, z: T.z - .002, trans: .1, ppm: 12000, draw: x => { x.fillStyle = PAPER; x.translate(0, .009);
      x.beginPath(); x.moveTo(-.003, -.001); x.quadraticCurveTo(-.004, -.012, -.008, -.016); x.lineTo(.008, -.016); x.quadraticCurveTo(.004, -.012, .003, -.001); x.closePath(); x.fill(); x.fillRect(-.001, -.002, .002, .003); x.beginPath(); x.arc(0, -.017, .0018, 0, TAU); x.fill(); } })), '#1a1408');
  bell.position.set(T.x, T.archY + .009, T.z - .002);
  const abilio = person(S, 'driver', T.z - .003, '#0a0806'); abilio.k = .78; abilio.g.visible = false;
  const lampA = glow(S, .03, '#ffc070'); lampA.position.set(T.x - .006, T.archY - .006, T.z - .001);
  // fish, the lake bed (stones, weeds) in front
  const fish = [0, 1, 2, 3].map(i => tint(S.add(sheet({ U, w: .02, h: .01, z: -.07 + i * .004, trans: .3, ppm: 9000, shadow: false, draw: x => { x.fillStyle = PAPER; x.beginPath(); x.ellipse(0, 0, .006, .0022, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-.005, 0); x.lineTo(-.0095, .003); x.lineTo(-.0095, -.003); x.closePath(); x.fill(); } })), '#0c3440')); fish.forEach(f => { f.visible = false; });
  const bed = tint(S.add(sheet({ U, w: W, h: .2, y: -.25, z: -.064, trans: .1, ppm: 2600, draw: x => { x.fillStyle = PAPER; x.translate(0, .25); const r = mulberry(31);
      band(x, -.8, .8, u => GROUND - .018 + .004 * Math.sin(u * 13) + .002 * Math.sin(u * 47), -.4);
      for (let i = 0; i < 120; i++) { const u = (r() - .5) * 1.5, h = .006 + r() * .022; x.beginPath(); x.moveTo(u - .001, GROUND - .02); x.quadraticCurveTo(u + .004 * (r() - .5), GROUND - .02 + h * .6, u + .006 * (r() - .5), GROUND - .02 + h); x.lineTo(u + .001, GROUND - .02); x.fill(); } } })), '#0a2a32');
  // the water: an underwater tint (in front of all that is drowned) and surface strips at the level
  const tintM = new THREE.Mesh(new THREE.PlaneGeometry(W, .6), new THREE.MeshBasicMaterial({ color: '#05303e', transparent: true, opacity: .2, depthWrite: false }));
  tintM.position.z = -.058; S.scene.add(tintM);
  const strips = [[-.118, '#2a4a86', .0016, 90], [-.1, '#22407a', .002, 70], [-.08, '#1b366c', .0026, 52], [-.06, '#152c5c', .003, 40], [-.04, '#0f2250', .0034, 32]].map(([z, col, amp, k], i) =>
    { const m = tint(S.add(sheet({ U, w: W + .2, h: .02, ay: .006, z, trans: .5 - i * .08, ppm: 2600, shadow: false, draw: x => { x.fillStyle = PAPER; x.beginPath(); x.moveTo(-W, -.01); for (let u = -W; u <= W; u += .0015) x.lineTo(u, .006 + amp * (Math.abs(Math.sin(u * k * Math.PI)) - .5)); x.lineTo(W, -.01); x.closePath(); x.fill(); } })), col); m.userData.i = i; return m; });
  // fog: soft translucent bands
  const fogC = cv(1024, 128), fx = fogC.getContext('2d'), fr = mulberry(5);
  for (let i = 0; i < 70; i++) { const px = fr() * 1024, py = 40 + fr() * 50, rr = 30 + fr() * 70, g = fx.createRadialGradient(px, py, 0, px, py, rr); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); fx.fillStyle = g; fx.fillRect(px - rr, py - rr, rr * 2, rr * 2); }
  const fogT = tex(fogC); fogT.wrapS = THREE.RepeatWrapping;
  const fogs = [-.11, -.085, -.05, -.03].map((z, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(W, .09), new THREE.MeshBasicMaterial({ map: fogT, color: new THREE.Color(dusk ? '#f0c8b0' : '#9fb4e0'), transparent: true, opacity: 0, depthWrite: false })); m.position.z = z; m.userData.i = i; S.scene.add(m); return m; });
  // ripple rings (the bell's sound on the water) and reflection streaks
  const ringC = cv(256, 256), rx = ringC.getContext('2d'); rx.strokeStyle = '#fff'; rx.lineWidth = 6; rx.filter = 'blur(3px)'; rx.beginPath(); rx.arc(128, 128, 110, 0, TAU); rx.stroke();
  const ringT = new THREE.CanvasTexture(ringC);
  const rings = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: ringT, color: new THREE.Color('#bcd2ff'), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.z = T.z + .006; S.scene.add(m); return m; });
  // light from above, under the surface: soft vertical shafts (additive), moved with the level
  const shC = cv(512, 512), sx = shC.getContext('2d'), sr = mulberry(8); sx.filter = 'blur(9px)';
  for (let i = 0; i < 14; i++) { const px = sr() * 512, w = 10 + sr() * 30, g = sx.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); sx.fillStyle = g; sx.beginPath(); sx.moveTo(px - w / 2, 0); sx.lineTo(px + w / 2, 0); sx.lineTo(px + w * 1.6 + 40, 512); sx.lineTo(px - w * .4 + 40, 512); sx.closePath(); sx.fill(); }
  const shafts = new THREE.Mesh(new THREE.PlaneGeometry(W, .22), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shC), color: new THREE.Color('#5fb8c4').multiplyScalar(.2), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  shafts.position.z = -.057; shafts.renderOrder = 11; S.scene.add(shafts);
  // sound rings under water too: a soft pulse around the bell
  const pulse = glow(S, .09, '#7fd8e0'); pulse.position.set(T.x, T.archY, T.z + .003);
  const title = o.title ? S.add(sheet({ U, w: .3, h: .09, x: -.12, y: .13, z: -.07, trans: .9, shadow: false, ppm: 6000, glow: .55, glowCol: '#ffe2b0', finish: { rim: .3, under: .2 },
    draw: x => { text(x, 'O Sino', 0, .016, .032, '"Cormorant"', { weight: 700, fill: '#f3e3c2' }); text(x, "Debaixo d'Água", 0, -.016, .026, '"Cormorant"', { weight: 600, fill: '#f3e3c2' }); text(x, 'um conto de papel e luz', 0, -.04, .0085, '"Cormorant"', { weight: 600, fill: '#d8c8a8' }); },
    glowDraw: g => { g.fillStyle = '#000'; g.fillRect(-.2, -.1, .4, .2); text(g, 'O Sino', 0, .016, .032, '"Cormorant"', { weight: 700, fill: '#fff' }); text(g, "Debaixo d'Água", 0, -.016, .026, '"Cormorant"', { weight: 600, fill: '#fff' }); } })) : null;
  const W_ = {
    S, U, sky, deep, mn, wins, shafts, church, belfry, clockL, bell, abilio, lampA, fish, strips, tintM, fogs, rings, pulse, title, farShore, rows, WL: 0,
    setLevel(L, t) { W_.WL = L; strips.forEach(m => { const i = m.userData.i; m.position.set(.01 * Math.sin(t * (.5 + i * .13) + i * 1.7), L + .0008 * Math.sin(t * .9 + i), m.position.z); });
      tintM.position.y = L - .3 - .002; shafts.position.y = L - .11 - .003; farShore.position.y = L; deep.position.y = L - .25; },
    fog(k, t) { fogs.forEach(m => { const i = m.userData.i; m.material.opacity = k * (.5 - i * .06); m.position.y = W_.WL + .018 + i * .004; m.material.map.offset.x = (t * (.006 + i * .003) + i * .3) % 1; }); },
    ring(t, hits) { rings.forEach((m, j) => { let a = 0, s = .001; for (const h of hits) { const u = t - h - j * .35; if (u > 0 && u < 3.2) { s = .02 + u * .09; a = (1 - u / 3.2) * .5; } } m.visible = a > 0; m.material.opacity = a; m.scale.set(s, s * .14, 1); m.position.set(T.x, W_.WL + .002, m.position.z); }); },
    ring2(t, hits) { let a = 0; for (const h of hits) { const u = t - h; if (u > 0 && u < 2.5) a = Math.max(a, Math.exp(-u * 1.4) * (1 - Math.exp(-u * 30))); } pulse.userData.set(.5 * a); return a; },
    swing(t, hits) { let a = 0; for (const h of hits) { const u = t - h + .25; if (u > 0) a += .5 * Math.exp(-u * .9) * Math.sin(u * 4.2); } bell.rotation.z = clamp(a, -.6, .6); return a; },
    canoe: (z, col, k) => canoe(S, z, col, k), crowd: (z, seed, col) => crowdCanoe(S, z, seed, col), lantern: (r, z, col) => lantern(S, r, z, col), person: (kind, z, col) => person(S, kind, z, col),
  };
  return W_;
}
// the near shore for the drought shot: cracked mud, a beached canoe, dry stumps
export function margemSeca(W_) {
  const { S, U } = W_;
  return tint(S.add(sheet({ U, w: 1.2, h: .3, z: -.035, trans: .05, ppm: 3600, draw: x => { x.fillStyle = PAPER; const r = mulberry(44);
      band(x, -.6, .6, u => -.045 + .03 / (1 + Math.exp((u + .02) * 30)) + .002 * Math.sin(u * 50), -.3);
      for (const u of [-.25, -.21, -.07]) { x.fillRect(u, -.05, .004, .03 + r() * .02); x.fillRect(u - .006, -.03 + r() * .01, .012, .002); }
      cut(x, () => { x.lineWidth = .0007; for (let i = 0; i < 40; i++) { let px = -.3 + r() * .28, py = -.06 - r() * .1; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += (r() - .5) * .02; py += (r() - .5) * .012; x.lineTo(px, py); } x.stroke(); } }); } })), '#1c1420');
}
