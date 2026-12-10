// The paper worlds of "O Farol que Apagava às Seis": the bay at dusk (village, island with the lighthouse, the far city),
// the tower in cutaway (the spiral stairs), and the lamp room looking across the bay.
import * as THREE from 'three';
import { sheet, skyPanel, text } from './paper.js';
import { stage } from './stage.js';
import { mulberry, TAU, lerp, clamp } from './lib.js';
import { PAPER, tint, cut, winLight, glow, person } from './kit.js';

const band = (x, x0, x1, f, bottom = -.3) => { x.beginPath(); x.moveTo(x0, bottom); for (let u = x0; u <= x1 + .001; u += .002) x.lineTo(u, f(u)); x.lineTo(x1, bottom); x.closePath(); x.fill(); };
const roof = (x, x0, x1, y, h, over = .004) => { x.beginPath(); x.moveTo(x0 - over, y); x.lineTo((x0 + x1) / 2, y + h); x.lineTo(x1 + over, y); x.closePath(); x.fill(); };

// a sweeping lighthouse beam: an additive cone from the lamp; k = brightness, set(phi) turns it (cos φ shortens it as it swings toward/away from us)
export function beam(S, len, wid, col = '#ffe2a0') {
  const geo = new THREE.PlaneGeometry(len, wid); geo.translate(len / 2, 0, 0);
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { col: { value: new THREE.Color(col) }, k: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 vUv; uniform vec3 col; uniform float k; void main(){ float u = vUv.x; float v = abs(vUv.y - .5) * 2.; float w = .1 + .9 * u; float a = smoothstep(1., .25, v / w) * pow(1. - u, 1.6) * smoothstep(0., .03, u); gl_FragColor = vec4(col * a * k, 1.); }' }));
  m.renderOrder = 11; S.scene.add(m);
  return m;
}
// two opposite beams + the flare when one faces us
export function lighthouseLight(S, x, y, z, len = .5, wid = .05) {
  const b1 = beam(S, len, wid), b2 = beam(S, len, wid), fl = glow(S, .05, '#ffe6b0'), core = glow(S, .016, '#fff2d0');
  for (const m of [b1, b2, fl, core]) m.position.set(x, y, z);
  core.position.z += .001;
  return { b1, b2, fl, core, set(phi, k) {
    const c = Math.cos(phi), s = Math.sin(phi);
    b1.scale.x = Math.max(.02, Math.abs(c)); b1.rotation.z = c >= 0 ? 0 : Math.PI; b1.material.uniforms.k.value = k * (.55 + .45 * Math.abs(c)) * (s > 0 ? 1 : .75);
    b2.scale.x = b1.scale.x; b2.rotation.z = b1.rotation.z + Math.PI; b2.material.uniforms.k.value = k * (.55 + .45 * Math.abs(c)) * (s > 0 ? .75 : 1);
    const face = Math.pow(Math.max(0, Math.abs(s)), 12);
    fl.userData.set(k * (.35 + 1.4 * face)); core.userData.set(k * 1.6);
  } };
}

// ———————————————— A. the bay at dusk ————————————————
export const ISL = { x: .1, g: -.036 }, LH = { x: ISL.x, base: ISL.g, h: .1, lamp: ISL.g + .088 };
export const VILLAGE = { pier: -.16, pierY: -.062 };
export const FAR = { x: .3, y: -.0065 };   // the daughter's window across the bay (seen from the village side, far right)
const SKY_DUSK = [[0, '#0b1438'], [.32, '#1d2c64'], [.5, '#4a4f88'], [.565, '#c47a6e'], [.6, '#efa66e'], [.64, '#f5c48a'], [1, '#f5c48a']];
export function baia() {
  const S = stage({ light: [.05, .02, -.13], lightR: .35, lightCol: '#ffc89a', key: .9, keyCol: '#ffe0c8', amb: .3, ambCol: '#7a7cb8', floor: .4, keyPos: [-.1, .32, .32], keyTarget: [0, -.04, -.09], keyAngle: 1.2 });
  const { U } = S, W = 1.3;
  const sky = S.add(skyPanel({ w: 1.7, h: .7, y: .05, z: -.145, stops: SKY_DUSK, stars: 260, starMinY: .14, seed: 9, gain: 1 }));
  const hills = tint(S.add(sheet({ U, w: W + .4, h: .3, z: -.136, trans: .8, ppm: 1600, draw: x => { x.fillStyle = PAPER; band(x, -.85, .85, u => -.005 + .012 * Math.sin(u * 5 + 1) + .005 * Math.sin(u * 13), -.15); } })), '#6a6aa8');
  // the far city across the bay: low skyline, a church, lit windows (the daughter's is its own light)
  const R0 = mulberry(31), BLD = []; for (let u = -.62; u < .62; u += .014 + R0() * .016) BLD.push([u, .008 + R0() * .012, .01 + R0() * .016]);
  const city = tint(S.add(sheet({ U, w: W + .2, h: .3, z: -.13, trans: .55, ppm: 3000, glow: 1.6, glowCol: '#ffc070', draw: x => { x.fillStyle = PAPER; band(x, -.75, .75, u => -.012 + .0015 * Math.sin(u * 40), -.15);
      for (const [u, w, h] of BLD) x.fillRect(u, -.013, w, h);
      x.fillRect(-.21, -.013, .012, .03); roof(x, -.212, -.197, .017, .012, .001);   // church tower
      x.fillRect(FAR.x - .009, -.013, .018, .016); roof(x, FAR.x - .009, FAR.x + .009, .003, .006, .002);
      cut(x, () => x.fillRect(FAR.x - .0022, FAR.y - .0022, .0044, .0044)); },
    glowDraw: g => { g.fillStyle = '#000'; g.fillRect(-1, -1, 2, 2); g.fillStyle = '#fff'; const r = mulberry(77); for (const [u, w, h] of BLD) if (r() < .55 && Math.abs(u - FAR.x) > .02) g.fillRect(u + w * (.2 + r() * .5), -.013 + h * (.3 + r() * .4), .0018, .0022); } })), '#3a4680');
  const farWin = winLight(S, FAR.x, FAR.y, -.1305, .006, .006, '#ffd27a', 4, new THREE.Color('#141a38'));
  const farGlow = glow(S, .016, '#ffcf80'); farGlow.position.set(FAR.x, FAR.y, -.128);
  // water: four wave sheets from far (light) to near (dark)
  const ws = waves(S, U, W, [[-.016, -.124, '#7a6a98', .0015, 110], [-.032, -.112, '#4a5590', .0025, 80], [-.06, -.088, '#2c3a74', .0035, 55], [-.09, -.066, '#1b2756', .0045, 40]]);
  // the island and the lighthouse (striped tower, gallery, lamp room window, dome)
  const isl = tint(S.add(sheet({ U, w: .3, h: .3, x: ISL.x, z: -.1, trans: .2, ppm: 5200, draw: x => { x.fillStyle = PAPER;
      x.beginPath(); x.moveTo(-.11, -.06); for (let u = -.11; u <= .11; u += .002) x.lineTo(u, Math.min(ISL.g + .002, -.054 + .03 * Math.exp(-u * u / .0025) + .002 * Math.sin(u * 90))); x.lineTo(.11, -.06); x.closePath(); x.fill();
      x.fillRect(.02, ISL.g - .004, .018, .01); roof(x, .02, .038, ISL.g + .006, .006, .002);   // keeper's house
    } })), '#2a2c52');
  const tower = S.add(sheet({ U, w: .06, h: .14, x: LH.x, y: 0, z: -.099, trans: .35, ppm: 9000, finish: { rim: .3, under: .2 }, draw: x => {
      const b = LH.base, h = LH.h, w0 = .0125, w1 = .008, X = (y, s) => s * lerp(w0, w1, (y - b) / (.074));
      const body = () => { x.beginPath(); x.moveTo(-w0, b); x.lineTo(-w1, b + .074); x.lineTo(w1, b + .074); x.lineTo(w0, b); x.closePath(); };
      x.fillStyle = '#e9e1d2'; body(); x.fill();
      x.save(); body(); x.clip(); x.fillStyle = '#b8322a'; for (let k = 0; k < 4; k++) x.fillRect(-.02, b + .006 + k * .018, .04, .009); x.restore();
      x.fillStyle = '#20233e'; x.fillRect(-.0115, b + .074, .023, .003); x.fillRect(-.012, b + .0775, .0015, .007); x.fillRect(.0105, b + .0775, .0015, .007); x.fillRect(-.012, b + .0835, .024, .0012);   // gallery rail
      x.fillRect(-.0068, b + .077, .0136, .013); x.beginPath(); x.arc(0, b + .09, .0072, 0, Math.PI); x.fill(); x.fillRect(-.0006, b + .096, .0012, .005);   // lamp room, dome, vane
      cut(x, () => { x.fillRect(-.005, b + .0785, .01, .0095); x.fillRect(-.0014, b + .03, .0028, .006); });
    } }));
  const lampWin = winLight(S, LH.x, LH.base + .083, -.1005, .011, .01, '#ffe6a8', 3.2, new THREE.Color('#1a1830'));
  const LL = lighthouseLight(S, LH.x, LH.lamp - .005 + .0005, -.097, .55, .05);
  // the village on the near shore (left): houses with lit windows, a pier, boats pulled up
  const HS = []; { const r = mulberry(3); for (let u = -.62; u < -.2; u += .05 + r() * .025) HS.push([u, .032 + r() * .012, .026 + r() * .01]); }
  const vil = tint(S.add(sheet({ U, w: .9, h: .3, x: -.3, z: -.06, trans: .12, ppm: 4200, glow: 2.2, glowCol: '#ffb460', draw: x => { x.fillStyle = PAPER; x.translate(.3, 0);
      band(x, -.75, -.12, u => VILLAGE.pierY - .002 + .02 / (1 + Math.exp((u + .19) * 60)) + .002 * Math.sin(u * 50), -.2);
      for (const [u, w, h] of HS) { x.fillRect(u, -.052, w, h); roof(x, u, u + w, -.052 + h, .014, .003); cut(x, () => { x.fillRect(u + w * .18, -.052 + h * .4, .008, .009); x.fillRect(u + w * .6, -.052, .008, h * .6); }); }
      x.fillRect(-.2, VILLAGE.pierY, .1, .0028); for (const u of [-.19, -.16, -.13, -.105]) x.fillRect(u, -.1, .0022, .04);   // the pier
      x.beginPath(); x.moveTo(-.33, -.05); x.quadraticCurveTo(-.31, -.058, -.28, -.05); x.closePath(); x.fill();                 // a boat on the sand
      x.fillRect(-.255, -.046, .0015, .03); x.beginPath(); x.moveTo(-.2535, -.018); x.lineTo(-.235, -.042); x.lineTo(-.2535, -.042); x.closePath(); x.fill();   // a mast and furled sail
    },
    glowDraw: g => { g.translate(.3, 0); g.fillStyle = '#000'; g.fillRect(-1, -1, 2, 2); g.fillStyle = '#fff'; for (const [u, w, h] of HS) { g.fillRect(u + w * .18, -.052 + h * .4, .008, .009); g.fillRect(u + w * .6, -.052, .008, h * .6); } } })), '#1e2448');
  const lia = person(S, 'helper', -.058, '#0f1430'); lia.k = .78;
  const ze = person(S, 'driver', -.059, '#0f1430'); ze.k = 1.05;
  // Lia's rowing boat and oar (between the 2nd and 3rd wave sheets)
  const boat = tint(S.add(sheet({ U, w: .06, h: .02, z: -.1, trans: .08, ppm: 12000, draw: x => { x.fillStyle = PAPER; x.beginPath(); x.moveTo(-.026, .004); x.quadraticCurveTo(-.02, -.007, 0, -.007); x.quadraticCurveTo(.02, -.007, .028, .005); x.quadraticCurveTo(.01, .0005, -.026, .004); x.closePath(); x.fill(); } })), '#121834');
  const oar = tint(S.add(sheet({ U, w: .008, h: .05, ay: .016, z: -.0995, trans: .08, ppm: 12000, shadow: false, draw: x => { x.fillStyle = PAPER; x.fillRect(-.0005, -.016, .001, .038); x.beginPath(); x.ellipse(0, -.019, .0025, .006, 0, 0, TAU); x.fill(); } })), '#121834');
  const rower = person(S, 'helper', -.0998, '#121834'); rower.k = .55;
  // near water/grass strip in front of everything
  const front = tint(S.add(sheet({ U, w: W + .4, h: .3, z: -.03, trans: .04, ppm: 2600, shadow: false, draw: x => { x.fillStyle = PAPER; const r = mulberry(12);
      band(x, -.85, .85, u => -.122 + .0015 * Math.sin(u * 70), -.2);
      for (let i = 0; i < 90; i++) { const u = -.85 + r() * .75, h = .006 + r() * .02; x.beginPath(); x.moveTo(u - .0012, -.122); x.quadraticCurveTo(u + .003, -.122 + h * .6, u + .006 * (r() - .4), -.122 + h); x.lineTo(u + .0012, -.122); x.fill(); } } })), '#0a0e22');
  // the title: a paper label on the sky (cover), lifted away by the wind
  const title = S.add(sheet({ U, w: .2, h: .07, z: -.07, trans: .6, shadow: true, ppm: 9000, finish: { rim: .35, under: .2 }, draw: x => {
      x.fillStyle = '#efe4cc'; x.beginPath(); x.roundRect(-.096, -.032, .192, .064, .003); x.fill();
      x.strokeStyle = '#2a2c52'; x.lineWidth = .0006; x.strokeRect(-.091, -.027, .182, .054);
      text(x, 'O Farol que', 0, .009, .021, '"Cormorant"', { weight: 700, fill: '#1c2050' });
      text(x, 'Apagava às Seis', 0, -.013, .021, '"Cormorant"', { weight: 700, fill: '#b8322a' }); } }));
  return { S, U, sky, ws, farWin, farGlow, lampWin, LL, lia, ze, boat, oar, rower, title, vil, city };
}
function waves(S, U, W, levels) {
  return levels.map(([y, z, col, amp, k], i) => { const m = tint(S.add(sheet({ U, w: W + .2, h: .3, z, trans: .5 - i * .1, ppm: 2400, shadow: i > 0, draw: x => { x.fillStyle = PAPER;
      x.beginPath(); x.moveTo(-W, -.15); x.lineTo(-W, .1); for (let u = -W; u <= W; u += .0015) x.lineTo(u, .1 + amp * (Math.abs(Math.sin(u * k * Math.PI)) - .5)); x.lineTo(W, -.15); x.closePath(); x.fill();
      cut(x, () => { x.lineWidth = .0006; const r = mulberry(40 + i); for (let j = 0; j < 70; j++) { const u = (r() - .5) * W * 1.6, v = .1 - .01 - r() * .1; x.beginPath(); x.moveTo(u, v); x.quadraticCurveTo(u + .008, v + .002, u + .016, v); x.stroke(); } }); } })), col);
    m.userData.y0 = y - .1; m.userData.i = i; return m; });
}
export function moveWaves(ws, t, x0 = 0) { ws.forEach(m => { const i = m.userData.i; m.position.x = x0 + .01 * Math.sin(t * (.45 + i * .13) + i * 1.7); m.position.y = m.userData.y0 + .001 * Math.sin(t * .9 + i); }); }

// ———————————————— B. the tower in cutaway: the spiral stairs ————————————————
export const STEP = { r: .05, dth: .5, rise: .0085, y0: -.1, n: 58 };
export const stepPos = s => [STEP.r * Math.sin(s * STEP.dth), STEP.y0 + s * STEP.rise];   // s = step index (fractional ok)
export const TOP = STEP.y0 + STEP.n * STEP.rise;  // the lamp room floor
export function torre() {
  const S = stage({ light: [0, .2, -.13], lightR: .5, lightCol: '#ffcf8a', key: 1.0, keyCol: '#ffe6c8', amb: .3, ambCol: '#906850', floor: .5, keyPos: [-.05, .7, .3], keyTarget: [0, .15, -.1], keyAngle: 1.3 });
  const { U } = S;
  // the inner wall: warm stone courses, small windows onto the dusk
  const WN = [[-.04, .0], [.045, .14], [-.042, .29]];
  S.add(tint(sheet({ U, w: .5, h: 1.0, y: .2, z: -.125, trans: .8, ppm: 2600, draw: x => { x.fillStyle = PAPER; x.fillRect(-.25, -.5, .5, 1.0);
      x.save(); x.strokeStyle = 'rgba(40,20,10,.55)'; x.lineWidth = .0005; for (let k = 0; k < 120; k++) { const y = -.5 + k * .0085; x.beginPath(); x.moveTo(-.25, y); x.lineTo(.25, y); x.stroke(); for (let u = -.25 + (k % 2) * .009; u < .25; u += .018) { x.beginPath(); x.moveTo(u, y); x.lineTo(u, y + .0085); x.stroke(); } } x.restore();
      cut(x, () => { for (const [wx, wy] of WN) { x.beginPath(); x.roundRect(wx - .007, wy - .2 - .012, .014, .024, [.007, .007, 0, 0]); x.fill(); } });
    } }), '#c79a6c'));
  const wins = WN.map(([wx, wy]) => { const m = winLight(S, wx, wy - .0, -.128, .014, .024, '#7a86c8', 1.2, new THREE.Color('#2a3366')); m.userData.set(1); return m; });
  // the central column and the steps (a helix seen in section)
  S.add(tint(sheet({ U, w: .2, h: 1.0, y: .2, z: -.105, trans: .1, ppm: 5200, draw: x => { x.fillStyle = PAPER; x.translate(0, -.2);
      x.fillRect(-.0035, -.5, .007, TOP + .5);
      for (let i = 0; i <= STEP.n; i++) { const [sx, sy] = stepPos(i), back = Math.cos(i * STEP.dth) < 0; x.globalAlpha = 1; x.fillRect(sx - .011, sy - .0028, .022, .0028); x.fillRect(Math.min(0, sx), sy - .0016, Math.abs(sx), .0012); x.beginPath(); x.moveTo(sx, sy - .0028); x.lineTo(sx * .55, sy - .009); x.lineTo(sx * .5, sy - .0028); x.fill(); }
      x.fillRect(-.075, -.5, .004, TOP + .5); x.fillRect(.071, -.5, .004, TOP + .5);                         // the handrail posts at the wall
      x.fillRect(-.12, TOP, .24, .006); cut(x, () => x.fillRect(-.04, TOP - .001, .03, .01));                // the lamp-room floor, with its hatch
    } }), '#3a2418'));
  const sconces = [[.07, .07], [-.07, .22]].map(([sx, sy]) => { const g = glow(S, .05, '#ffb460'); g.position.set(sx, sy, -.11); return g; });
  const lia = person(S, 'helper', -.1, '#160c08'); lia.k = .78;
  // the lamp room above: the big lens, a wall clock, the keeper
  S.add(tint(sheet({ U, w: .3, h: .2, y: TOP + .1, z: -.112, trans: .6, ppm: 4200, draw: x => { x.fillStyle = PAPER; x.fillRect(-.15, -.1, .3, .2); cut(x, () => { for (let k = -2; k <= 2; k++) x.fillRect(k * .045 - .017, -.08, .034, .07); }); } }), '#6a4a3a'));
  const glass = winLight(S, 0, TOP + .055, -.114, .24, .075, '#3c4c8c', 1.1, new THREE.Color('#1a2050')); glass.userData.set(1);
  const lens = S.add(sheet({ U, w: .04, h: .06, x: .07, y: TOP + .03, z: -.108, trans: .9, ppm: 9000, glow: 2.4, glowCol: '#ffe2a0', draw: x => { x.fillStyle = '#d8c090'; x.beginPath(); x.ellipse(0, 0, .014, .022, 0, 0, TAU); x.fill(); x.fillStyle = '#5a4a2a'; x.fillRect(-.012, -.028, .024, .006); cut(x, () => { x.lineWidth = .0006; for (let k = -4; k <= 4; k++) { x.beginPath(); x.moveTo(-.013, k * .0045); x.lineTo(.013, k * .0045); x.stroke(); } }); },
    glowDraw: g => { g.fillStyle = '#000'; g.fillRect(-1, -1, 2, 2); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, .012, .02, 0, 0, TAU); g.fill(); } }));
  const lensGlow = glow(S, .09, '#ffd890'); lensGlow.position.set(.07, TOP + .03, -.104);
  const clock = clockFace(S, U, -.075, TOP + .065, -.11, .011);
  const dam = person(S, 'driver', -.1, '#160c08'); dam.k = 1.15;
  return { S, U, lia, dam, lens, lensGlow, clock, sconces };
}
function clockFace(S, U, cx, cy, z, r) {
  const face = S.add(sheet({ U, w: r * 2.4, h: r * 2.4, x: cx, y: cy, z, trans: .5, ppm: 16000, draw: x => { x.fillStyle = '#2a1a10'; x.beginPath(); x.arc(0, 0, r * 1.12, 0, TAU); x.fill(); x.fillStyle = '#efe2c4'; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); x.fillStyle = '#2a1a10'; for (let k = 0; k < 12; k++) { const a = k * TAU / 12; x.fillRect(Math.sin(a) * r * .82 - r * .03, Math.cos(a) * r * .82 - r * .03, r * .06, r * .06); } } }));
  const hand = (len, w) => S.add(tint(sheet({ U, w: r * .3, h: len * 2.2, ax: 0, ay: 0, x: cx, y: cy, z: z + .0008, trans: .1, shadow: false, ppm: 16000, draw: x => { x.fillStyle = PAPER; x.fillRect(-w / 2, -len * .15, w, len * 1.15); } }), '#1a0e08'));
  const hh = hand(r * .5, r * .12), mh = hand(r * .78, r * .08); mh.position.z += .0004;
  return { face, hh, mh, set(hours) { mh.rotation.z = -(hours % 1) * TAU; hh.rotation.z = -(hours / 12) * TAU; } };
}

// ———————————————— C. the lamp room, looking across the bay ————————————————
export const FL = -.074;                         // floor line (top of the parapet floor)
export const FWIN = { x: .135, y: -.031 };       // the daughter's window, far across, inside the glass
export function galeria() {
  const S = stage({ light: [.0, .0, -.13], lightR: .4, lightCol: '#9aa8e0', key: .7, keyCol: '#ffe0c0', amb: .28, ambCol: '#6a70a8', floor: .45, keyPos: [-.2, .2, .25], keyTarget: [.0, -.04, -.08], keyAngle: 1.2 });
  const { U } = S;
  const sky = S.add(skyPanel({ w: .8, h: .45, y: .02, z: -.145, stops: [[0, '#070c26'], [.3, '#121c4a'], [.5, '#2a3068'], [.56, '#5a4870'], [.6, '#9a6a66'], [.63, '#c08068'], [1, '#c08068']], stars: 420, starMinY: -.02, seed: 17, gain: 1 }));
  const city = tint(S.add(sheet({ U, w: .8, h: .3, z: -.132, trans: .5, ppm: 4200, glow: 1.4, glowCol: '#ffc070', draw: x => { x.fillStyle = PAPER; const r = mulberry(5);
      band(x, -.4, .4, u => -.036 + .001 * Math.sin(u * 60), -.15);
      for (let u = -.4; u < .4; u += .009 + r() * .012) { if (Math.abs(u - FWIN.x) < .012) continue; x.fillRect(u, -.037, .007 + r() * .008, .004 + r() * .007); }
      x.fillRect(FWIN.x - .006, -.037, .012, .009); roof(x, FWIN.x - .006, FWIN.x + .006, -.028, .004, .001);
      cut(x, () => x.fillRect(FWIN.x - .0016, FWIN.y - .0016, .0032, .0032)); },
    glowDraw: g => { g.fillStyle = '#000'; g.fillRect(-1, -1, 2, 2); g.fillStyle = '#fff'; const r = mulberry(55); for (let u = -.4; u < .4; u += .01 + r() * .02) if (Math.abs(u - FWIN.x) > .015) g.fillRect(u, -.034 + r() * .004, .0012, .0014); } })), '#2a3164');
  const farWin = winLight(S, FWIN.x, FWIN.y, -.1325, .004, .004, '#ffd27a', 5, new THREE.Color('#10142e'));
  const farGlow = glow(S, .014, '#ffcf80'); farGlow.position.set(FWIN.x, FWIN.y, -.13);
  const ws = waves(S, U, .5, [[-.042, -.128, '#2c3870', .001, 160], [-.056, -.12, '#202a5c', .0015, 110], [-.075, -.112, '#161e48', .002, 80]]);
  const reflect = glow(S, .03, '#ffcf80'); reflect.position.set(FWIN.x, -.06, -.116); reflect.scale.set(.25, 1.2, 1);
  const outBeam = beam(S, .5, .06); outBeam.position.set(-.3, .02, -.118);
  // the lamp room: glass panes in a dark iron frame; a low wall and floor in front; a nail with a cap
  const frame = tint(S.add(sheet({ U, w: .7, h: .4, z: -.06, trans: .15, ppm: 4200, draw: x => { x.fillStyle = PAPER; x.fillRect(-.35, -.2, .7, .4);
      cut(x, () => { for (let k = -3; k <= 3; k++) x.fillRect(k * .07 - .032, FL + .012, .064, .11); });
      x.fillRect(-.35, .12, .7, .006); } })), '#22264a');
  const interior = tint(S.add(sheet({ U, w: .7, h: .2, z: -.04, trans: .05, ppm: 3000, shadow: false, draw: x => { x.fillStyle = PAPER; x.fillRect(-.35, -.1, .7, .1 + FL); x.fillRect(-.35, FL - .002, .7, .003); } })), '#181a34');
  const lens = S.add(sheet({ U, w: .08, h: .13, x: -.2, y: FL + .045, z: -.055, trans: .9, ppm: 7000, glow: 2.6, glowCol: '#ffe2a0', draw: x => { x.fillStyle = '#d8c090'; x.beginPath(); x.ellipse(0, .005, .026, .042, 0, 0, TAU); x.fill(); x.fillStyle = '#2a2440'; x.fillRect(-.02, -.06, .04, .02);
      cut(x, () => { x.lineWidth = .0008; for (let k = -8; k <= 8; k++) { x.beginPath(); x.moveTo(-.026, .005 + k * .0048); x.lineTo(.026, .005 + k * .0048); x.stroke(); } }); },
    glowDraw: g => { g.fillStyle = '#000'; g.fillRect(-1, -1, 2, 2); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, .005, .024, .04, 0, 0, TAU); g.fill(); } }));
  const lensGlow = glow(S, .2, '#ffd890'); lensGlow.position.set(-.2, FL + .05, -.05);
  const warm = glow(S, .45, '#ff9a50'); warm.position.set(-.15, FL + .03, -.062);
  const clock = clockFace(S, U, -.105, .095, -.058, .011);
  const cap = tint(S.add(sheet({ U, w: .03, h: .02, x: -.105, y: .066, z: -.058, trans: .1, ppm: 12000, draw: x => { x.fillStyle = PAPER; x.fillRect(-.009, -.002, .018, .005); x.fillRect(-.003, -.003, .014, .003); x.fillRect(-.0004, .003, .0008, .004); } })), '#14183a');
  // the lamp switch: a small iron box on a post, within his reach
  tint(S.add(sheet({ U, w: .02, h: .06, x: -.012, y: FL + .02, z: -.048, trans: .1, ppm: 9000, draw: x => { x.fillStyle = PAPER; x.fillRect(-.0012, -.03, .0024, .03); x.fillRect(-.005, -.002, .01, .012); x.fillRect(-.0008, .01, .0016, .006); x.beginPath(); x.arc(0, .016, .0016, 0, TAU); x.fill(); } })), '#05071a');
  const dam = person(S, 'driver', -.045, '#05071a'); dam.k = 1.75;
  const lia = person(S, 'helper', -.046, '#05071a'); lia.k = 1.05;
  const liaG = person(S, 'helper', -.045, '#05071a'); liaG.k = 1.65;     // Lia, grown up
  const hand = glow(S, .05, '#ffcf80');                                  // her lantern
  const floorFront = tint(S.add(sheet({ U, w: .7, h: .2, y: 0, z: -.038, trans: .05, ppm: 3000, shadow: false, draw: x => { x.fillStyle = PAPER; x.fillRect(-.35, -.1, .7, .1 + FL - .004); } })), '#10122a');
  return { S, U, sky, city, farWin, farGlow, reflect, outBeam, ws, lens, lensGlow, warm, clock, cap, dam, lia, liaG, hand };
}
