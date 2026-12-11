// One world split by the waterline (y = 0). ABOVE: the Brazilian neighbourhood (day / rain / dusk / drought).
// BELOW: Japan at night, mirrored (built y-up inside a group with scale.y = -1, lit by its own moon backlight).
// world({ above, below, sky, ... }) builds a set; episodes add characters with W.up(kind) / W.down(kind).
import * as THREE from 'three';
import { stage } from '../core/stage.js';
import { sheet, skyPanel, moon, text } from '../core/paper.js';
import { PAPER, tint, cut, glow, winLight, rr, ell, poly } from '../core/kit.js';
import { mulberry, TAU, clamp, lerp, vnoise } from '../core/lib.js';
import { character } from '../characters/rig.js';
import { water } from '../water/water.js';
import { LIGHT } from '../lighting/presets.js';

const nightU = (o = {}) => ({   // backlight uniforms for the night side (same shape as the stage's)
  uLight: { value: new THREE.Vector3(.05, .17, -.2) }, uLightR: { value: .16 }, uLightCol: { value: new THREE.Color(o.col || '#9fb8ff') }, uLit: { value: 1 },
  uFloor: { value: .3 }, uBeamO: { value: new THREE.Vector3(0, 0, 0) }, uBeamD: { value: new THREE.Vector3(0, .05, .3) }, uBeamCol: { value: new THREE.Color('#ffcf86') },
});

// ———————————————————— ABOVE (Brazil) props ————————————————————
function houses(U, seed = 21, y = .05, z = -.11, w = .6) {
  const R = mulberry(seed), cols = ['#e7897f', '#f3c24f', '#4db3a6', '#6f97e0', '#f0a35e', '#b98ad8', '#7cc27a'];
  return sheet({ U, w, h: .1, z, y, trans: .1, finish: { rim: .25 }, draw: x => {
    let px = -w / 2, i = 0;
    while (px < w / 2) {
      const hw = .045 + R() * .03, h = .03 + R() * .025, c = cols[i++ % cols.length];
      x.fillStyle = c; x.fillRect(px, -.05, hw, h + .05);
      x.fillStyle = '#c4553f'; poly(x, [[px - .003, h - .05], [px + hw / 2, h - .05 + .016], [px + hw + .003, h - .05]]);
      x.fillStyle = 'rgba(30,25,40,.85)'; x.fillRect(px + hw * .14, -.05 + h * .42, hw * .22, h * .28); x.fillRect(px + hw * .62, -.05 + h * .42, hw * .22, h * .28);
      x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(px + hw * .14, -.05 + h * .42 + h * .13, hw * .22, h * .02); x.fillRect(px + hw * .62, -.05 + h * .42 + h * .13, hw * .22, h * .02);
      x.fillStyle = 'rgba(60,35,25,.9)'; x.fillRect(px + hw * .4, -.05, hw * .2, h * .38);
      px += hw + .004;
    }
  } });
}
function palm(U, px, z, k = 1) {
  return sheet({ U, w: .06 * k, h: .09 * k, x: px, y: .045 * k, z, trans: .08, draw: x => {
    x.fillStyle = '#5a7a3a'; x.strokeStyle = '#7a5a3a'; x.lineWidth = .003 * k; x.lineCap = 'round';
    x.beginPath(); x.moveTo(0, -.045 * k); x.quadraticCurveTo(.006 * k, -.005 * k, -.002 * k, .03 * k); x.stroke();
    for (let a = 0; a < 7; a++) { const an = -Math.PI * .1 + a * Math.PI * .2, l = .026 * k;
      x.beginPath(); x.moveTo(-.002 * k, .03 * k); x.quadraticCurveTo(Math.cos(an) * l * .6, .03 * k + Math.sin(an) * l * .7 + .006 * k, Math.cos(an) * l, .03 * k + Math.sin(an) * l * .5 - .006 * k);
      x.quadraticCurveTo(Math.cos(an) * l * .5, .03 * k + Math.sin(an) * l * .4, -.002 * k, .03 * k); x.fill(); }
  } });
}
const hills = (U, col = '#7fb069') => tint(sheet({ U, w: .9, h: .08, z: -.15, y: .04, trans: .15, draw: x => { x.fillStyle = PAPER; x.beginPath(); x.moveTo(-.45, -.04); for (let k = 0; k <= 30; k++) x.lineTo(-.45 + k * .03, .005 + .012 * Math.sin(k * .9) + .006 * Math.sin(k * 2.3)); x.lineTo(.45, -.04); x.closePath(); x.fill(); } }), col);
const street = (U, col = '#b9a58c') => sheet({ U, w: 1, h: .02, z: -.05, y: .01, trans: .05, shadow: false, finish: { rim: .1, under: 0 }, draw: x => { x.fillStyle = col; x.fillRect(-.5, -.01, 1, .02); x.fillStyle = 'rgba(255,255,255,.25)'; for (let k = 0; k < 40; k++) x.fillRect(-.5 + k * .025, .004, .02, .003); } });
function lamppost(U, px, z, col = '#3a4250') {
  return tint(sheet({ U, w: .02, h: .07, x: px, y: .035, z, draw: x => { x.fillStyle = PAPER; x.fillRect(-.0009, -.035, .0018, .062); x.beginPath(); x.moveTo(0, .027); x.quadraticCurveTo(.002, .033, .007, .032); x.lineTo(.007, .03); x.quadraticCurveTo(.003, .031, .0009, .026); x.fill(); rr(x, .0045, .028, .006, .0025, .001); } }), col);
}
function busStop(U, px, z) {   // shelter: roof, two posts, bench, sign with "PONTO"
  return sheet({ U, w: .07, h: .05, x: px, y: .025, z, ppm: 9000, draw: x => { x.translate(0, -.025);
    x.fillStyle = '#2f6f8f'; rr(x, -.03, .036, .06, .004, .001); x.fillRect(-.027, 0, .0018, .037); x.fillRect(.025, 0, .0018, .037);
    x.fillStyle = 'rgba(180,220,235,.35)'; x.fillRect(-.025, .008, .05, .027);
    x.fillStyle = '#8a5a3a'; x.fillRect(-.018, .009, .036, .0025); x.fillRect(-.016, .004, .0015, .005); x.fillRect(.0145, .004, .0015, .005);
    x.fillStyle = '#f2c230'; rr(x, .028, .028, .011, .011, .002); x.fillStyle = '#2f6f8f'; x.fillRect(.0325, 0, .0015, .028);
    text(x, 'PONTO', .0335, .0335, .0032, '"Nunito"', { weight: 900, fill: '#2a2a2a' }); } });
}
function fountain(U, px, z) {   // the square's fountain (chafariz): basin + column + bowl
  return sheet({ U, w: .08, h: .05, x: px, y: .02, z, ppm: 9000, draw: x => { x.translate(0, -.02);
    x.fillStyle = '#c9b89a'; rr(x, -.035, 0, .07, .009, .002); x.fillStyle = '#b3a283'; x.fillRect(-.035, .007, .07, .002);
    x.fillStyle = '#c9b89a'; x.fillRect(-.003, .009, .006, .018); poly(x, [[-.014, .027], [.014, .027], [.009, .033], [-.009, .033]]); ell(x, 0, .035, .003, .003); } });
}
function bunting(U, y, z, cols = ['#e5484d', '#f2c230', '#3fa34d', '#3f73d6', '#f08a3c', '#b65fd6']) {   // festa junina flags
  return sheet({ U, w: .5, h: .03, y, z, trans: .3, ppm: 7000, draw: x => {
    for (let r = 0; r < 2; r++) { x.strokeStyle = 'rgba(60,40,30,.8)'; x.lineWidth = .0005; x.beginPath(); for (let k = 0; k <= 50; k++) { const px = -.25 + k * .01; x.lineTo(px, .01 - r * .012 - .004 * Math.sin(k / 50 * TAU * 2) ** 2); } x.stroke();
      for (let k = 0; k < 50; k++) { const px = -.25 + k * .01 + .002, py = .01 - r * .012 - .004 * Math.sin((k + .5) / 50 * TAU * 2) ** 2; x.fillStyle = cols[(k + r * 3) % cols.length]; poly(x, [[px, py], [px + .006, py], [px + .006, py - .007], [px + .003, py - .005], [px, py - .007]]); } } } });
}
function bonfire(S, px, z) {   // fogueira: logs + flame sheet (flicker via glow)
  const logs = sheet({ U: S.U, w: .03, h: .03, x: px, y: .012, z, draw: x => { x.translate(0, -.012); x.fillStyle = '#6b4226'; x.save(); x.rotate(.4); rr(x, -.012, 0, .024, .003, .001); x.restore(); x.save(); x.rotate(-.4); rr(x, -.012, 0, .024, .003, .001); x.restore();
    x.fillStyle = '#ffb020'; x.beginPath(); x.moveTo(-.008, .004); x.quadraticCurveTo(-.006, .016, 0, .024); x.quadraticCurveTo(.004, .014, .008, .004); x.fill(); x.fillStyle = '#ffe070'; x.beginPath(); x.moveTo(-.004, .004); x.quadraticCurveTo(-.002, .012, 0, .016); x.quadraticCurveTo(.003, .01, .004, .004); x.fill(); },
    glowDraw: x => { x.translate(0, -.012); x.fillStyle = '#ffb020'; x.beginPath(); x.moveTo(-.008, .004); x.quadraticCurveTo(-.006, .016, 0, .024); x.quadraticCurveTo(.004, .014, .008, .004); x.fill(); }, glow: 2 });
  S.add(logs); const gl = glow(S, .05, '#ff9a3c'); gl.position.set(px, .018, z + .002);
  return { logs, gl, set(t) { gl.userData.set(1.1 + .25 * Math.sin(t * 13) + .15 * Math.sin(t * 7.3)); logs.scale.y = 1 + .04 * Math.sin(t * 11); } };
}
function vending(S, px, z, jp = false) {   // the wish machine: body + lit panel + coin slot + glowing buttons
  const W = .034, Hh = .06;
  const body = sheet({ U: S.U, w: W, h: Hh, x: px, y: Hh / 2, z, ppm: 12000, draw: x => {
    x.fillStyle = jp ? '#d8dfe8' : '#c0463c'; rr(x, -W / 2, -Hh / 2, W, Hh, .002);
    cut(x, () => { x.fillRect(-W * .4, Hh * .02, W * .8, Hh * .4); });
    x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(-W * .4, -Hh * .42, W * .8, Hh * .1);
    x.fillStyle = '#222'; x.fillRect(W * .25, -Hh * .1, W * .05, Hh * .08);
    text(x, jp ? 'おもいで' : 'LEMBRANÇAS', 0, Hh * .46, Hh * .055, '"Nunito"', { weight: 900, fill: jp ? '#3a4a6a' : '#fff3d0' }); } });
  const panel = winLight(S, px, Hh * .72, z - .001, W * .8, Hh * .4, jp ? '#bfe8ff' : '#ffe1a0', 2.2);
  const btns = []; for (let k = 0; k < 4; k++) { const b = glow(S, .004, ['#ff7a7a', '#ffe07a', '#7affb0', '#7ac8ff'][k]); b.position.set(px - W * .3 + k * W * .2, Hh * .42, z + .001); btns.push(b); }
  S.add(body); const halo = glow(S, .06, jp ? '#9fd6ff' : '#ffcf86'); halo.position.set(px, Hh * .6, z - .002);
  return { body, panel, btns, halo, W, Hh, set(k, t = 0, pick = -1) { panel.userData.set(k, 1 + .05 * Math.sin(t * 31)); halo.userData.set(k * .5); btns.forEach((b, i) => b.userData.set(k * (i === pick ? 1.6 + .6 * Math.sin(t * 8) : .5 + .2 * Math.sin(t * 3 + i)))); } };
}
function table(U, px, z, col = '#8a5a3a', cloth = '#f3ead8') {
  return sheet({ U, w: .05, h: .025, x: px, y: .0125, z, draw: x => { x.translate(0, -.0125); x.fillStyle = col; x.fillRect(-.002, 0, .004, .016); x.fillRect(-.012, 0, .024, .002); x.fillStyle = cloth; rr(x, -.022, .015, .044, .004, .001); poly(x, [[-.022, .019], [.022, .019], [.024, .011], [-.024, .011]]); } });
}
function pendant(S, px, y, z, col = '#ffcf86') {   // hanging lamp (restaurant)
  const m = tint(sheet({ U: S.U, w: .02, h: .08, x: px, y: y + .03, z, draw: x => { x.fillStyle = PAPER; x.fillRect(-.0003, -.03, .0006, .07); poly(x, [[-.007, -.034], [.007, -.034], [.003, -.027], [-.003, -.027]]); } }), '#3a3030');
  S.add(m); const g = glow(S, .035, col); g.position.set(px, y - .005, z + .002); g.userData.set(.9); return g;
}

// ———————————————————— BELOW (Japan at night) props ————————————————————
function pavilion(U, px, z) {
  const gold = '#d9a636', wood = '#8a6a48', roof = '#3a3024';
  const eave = (x, y, w) => { x.fillStyle = roof; x.beginPath(); x.moveTo(-w / 2 - .006, y); x.quadraticCurveTo(-w * .3, y + .002, -w * .32, y + .007); x.lineTo(w * .32, y + .007); x.quadraticCurveTo(w * .3, y + .002, w / 2 + .006, y); x.closePath(); x.fill(); };
  const draw = (x, gm) => {
    for (const [w, y0, h, c] of [[.054, 0, .015, wood], [.048, .022, .013, gold], [.03, .042, .012, gold]]) {
      if (!gm) { x.fillStyle = c; x.fillRect(-w / 2, y0, w, h); cut(x, () => { for (let k = 0; k < 5; k++) x.fillRect(-w / 2 + w * (.08 + k * .19), y0 + h * .2, w * .1, h * .55); }); eave(x, y0 + h, w); }
      else { x.fillStyle = c === gold ? '#ffd27a' : '#ffb35a'; for (let k = 0; k < 5; k++) x.fillRect(-w / 2 + w * (.08 + k * .19), y0 + h * .2, w * .1, h * .55); }
    }
    if (!gm) { x.fillStyle = gold; poly(x, [[-.006, .061], [.006, .061], [0, .068]]); ell(x, 0, .071, .004, .0025, .3); }
  };
  const m = sheet({ U, w: .08, h: .08, x: px, y: .036, z, ay: -.036, ppm: 9000, trans: .2, glow: 2.2, glowCol: '#ffd590', draw: x => { x.translate(0, -.036); draw(x, false); }, glowDraw: x => { x.translate(0, -.036); draw(x, true); } });
  m.material.emissiveIntensity = 2.2; return m;
}
const fuji = U => sheet({ U, w: .42, h: .14, z: -.17, y: .085, trans: .22, draw: x => {
  x.fillStyle = '#4e66b4'; poly(x, [[-.21, -.07], [-.02, .05], [.02, .05], [.21, -.07]]);
  x.fillStyle = '#f4f7ff'; x.beginPath(); x.moveTo(-.02, .05); x.lineTo(.02, .05); x.lineTo(.052, .03); for (let k = 0; k < 7; k++) x.lineTo(.052 - k * .015, k % 2 ? .02 : .028); x.lineTo(-.052, .03); x.closePath(); x.fill(); } });
function clouds(U, z, y, seed) {
  const R = mulberry(seed);
  return sheet({ U, w: .5, h: .06, z, y, trans: .55, finish: { rim: .45, under: .15 }, draw: x => { x.fillStyle = PAPER; for (let k = 0; k < 9; k++) { const cx = -.23 + k * .057 + R() * .02; x.beginPath(); x.ellipse(cx, R() * .006, .03 + R() * .02, .009 + R() * .007, 0, 0, TAU); x.fill(); } } });
}
function pines(U, z, y, seed, n = 9, s = 1) {
  const R = mulberry(seed);
  return sheet({ U, w: .5, h: .07, z, y, trans: .06, draw: x => {
    x.fillStyle = PAPER; x.fillRect(-.25, -.035, .5, .012);
    for (let k = 0; k < n; k++) { let cx = -.24 + R() * .48; if (cx > -.07 && cx < .12) cx = cx < .025 ? cx - .1 : cx + .1; const h = (.02 + R() * .02) * s;
      for (let t = 0; t < 3; t++) { const w = (.016 - t * .004) * s, yy = -.026 + t * h * .3; x.beginPath(); x.moveTo(cx - w, yy); x.quadraticCurveTo(cx, yy + h * .18, cx + w, yy); x.lineTo(cx + w * .4, yy + h * .35); x.lineTo(cx - w * .4, yy + h * .35); x.closePath(); x.fill(); }
      x.fillRect(cx - .0012, -.03, .0024, .01); } } });
}
function toro(J, px, z) {   // stone lantern with a warm light
  const m = tint(sheet({ U: J.U, w: .016, h: .028, x: px, y: .014, z, draw: x => { x.fillStyle = PAPER; x.translate(0, -.014);
    x.fillRect(-.002, 0, .004, .012); x.fillRect(-.005, .011, .01, .002); x.fillRect(-.004, .013, .008, .006); poly(x, [[-.007, .019], [.007, .019], [0, .025]]);
    cut(x, () => x.fillRect(-.0022, .014, .0044, .004)); } }), '#2b3150'); J.scene.add(m);
  const l = winLight(J, px, .0305, z - .001, .005, .0045, '#ffc070', 3); l.userData.set(1);
  const g = glow(J, .012, '#ffc070'); g.position.set(px, .0305, z + .002); g.userData.set(.9);
  return { m, l, g };
}
function chochin(J, px, y, z, col = '#e0523a', r = .005) {   // red paper lantern (matsuri / izakaya)
  const m = sheet({ U: J.U, w: r * 2.4, h: r * 3, x: px, y, z, ppm: 14000, draw: x => { x.fillStyle = col; ell(x, 0, 0, r, r * 1.2); x.fillStyle = '#2a1a14'; x.fillRect(-r * .6, r * 1.1, r * 1.2, r * .25); x.fillRect(-r * .6, -r * 1.35, r * 1.2, r * .25);
    x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = r * .08; for (let k = -2; k <= 2; k++) { x.beginPath(); x.ellipse(0, k * r * .4, r * Math.sqrt(1 - (k * .4 / 1.2) ** 2), r * .08, 0, 0, TAU); x.stroke(); } },
    glowDraw: x => { x.fillStyle = col; ell(x, 0, 0, r, r * 1.2); }, glow: 2.4, glowCol: col });
  m.material.emissiveIntensity = 2.4; J.scene.add(m);
  const g = glow(J, r * 5, col); g.position.set(px, y, z + .002); g.userData.set(.5); return { m, g };
}
function station(J, z = -.07) {   // Japanese platform: roof on pillars, sign "9番線", bench, clock
  const m = sheet({ U: J.U, w: .3, h: .07, y: .035, z, ppm: 7000, draw: x => { x.translate(0, -.035);
    x.fillStyle = '#39405e'; x.fillRect(-.15, .052, .3, .005); for (let k = -3; k <= 3; k++) x.fillRect(k * .045 - .001, 0, .002, .053);
    x.fillStyle = '#f2f2ea'; rr(x, -.02, .036, .04, .011, .001); text(x, '9番線', 0, .0415, .0065, '"Nunito"', { weight: 900, fill: '#253060' });
    x.fillStyle = '#5a4a3a'; x.fillRect(.05, .006, .03, .0025); x.fillRect(.052, 0, .0015, .006); x.fillRect(.0765, 0, .0015, .006);
    x.fillStyle = '#f2f2ea'; ell(x, -.07, .044, .005, .005); x.strokeStyle = '#253060'; x.lineWidth = .0006; x.beginPath(); x.moveTo(-.07, .044); x.lineTo(-.07, .047); x.moveTo(-.07, .044); x.lineTo(-.068, .044); x.stroke(); } });
  tint(m, '#b9bfd8'); J.scene.add(m);
  const lamps = [-.09, 0, .09].map(px => { const g = glow(J, .03, '#ffe6b0'); g.position.set(px, .05, z + .003); g.userData.set(.6); return g; });
  return { m, lamps };
}
function train(J, z = -.04) {   // a long night train: carriages with lit windows
  const g = new THREE.Group(), L = .5, Hh = .03;
  const body = sheet({ U: J.U, w: L, h: Hh, y: Hh / 2 + .002, z: 0, ppm: 7000, draw: x => {
    x.fillStyle = '#e8ecf2'; for (let c = 0; c < 4; c++) { const x0 = -L / 2 + c * L / 4 + .002; rr(x, x0, -Hh / 2, L / 4 - .004, Hh, .003);
      cut(x, () => { for (let w = 0; w < 6; w++) x.fillRect(x0 + .008 + w * .019, Hh * .02, .012, Hh * .28); x.fillRect(x0 + L / 8 - .005, -Hh * .4, .01, Hh * .7); }); }
    x.fillStyle = '#3f73d6'; x.fillRect(-L / 2, -Hh * .18, L, Hh * .07); x.fillStyle = '#e0523a'; x.fillRect(-L / 2, -Hh * .3, L, Hh * .04); } });
  const inside = new THREE.Mesh(new THREE.PlaneGeometry(L, Hh * .8), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe2a8').multiplyScalar(1.9) }));
  inside.position.set(0, Hh / 2 + .002, -.001);
  const head = glow(J, .03, '#fff2c8'); J.scene.remove(head); head.position.set(L / 2, .01, .002);
  g.add(inside, body, head); g.position.z = z; J.scene.add(g);
  return { g, L, set(px, k = 1) { g.position.x = px; head.userData.set(k * 1.4); inside.material.color.set('#ffe2a8').multiplyScalar(1.35 * k); } };
}
function noren(J, px, z, col = '#2c3e7a') {   // shop curtain
  const m = sheet({ U: J.U, w: .05, h: .02, x: px, y: .042, z, draw: x => { x.fillStyle = col; for (let k = 0; k < 4; k++) rr(x, -.024 + k * .0122, -.01, .011, .02, .0008); text(x, '食', 0, -.001, .008, '"Nunito"', { weight: 900, fill: '#f2efe6' }); } });
  J.scene.add(m); return m;
}
function yatai(J, px, z, col = '#a8432f') {   // food stall
  const m = sheet({ U: J.U, w: .06, h: .045, x: px, y: .0225, z, draw: x => { x.translate(0, -.0225);
    x.fillStyle = '#6b4a30'; x.fillRect(-.026, 0, .052, .016); x.fillRect(-.026, 0, .002, .04); x.fillRect(.024, 0, .002, .04);
    x.fillStyle = col; poly(x, [[-.03, .038], [.03, .038], [.026, .045], [-.026, .045]]); for (let k = 0; k < 6; k++) { x.fillStyle = k % 2 ? '#f2efe6' : col; x.fillRect(-.03 + k * .01, .033, .01, .005); } } });
  J.scene.add(m); return m;
}

// ———————————————————— the world ————————————————————
// o: { sky: 'dia'|'chuva'|'tarde'|'seca'|'noite', above: [...props], below: [...props], fov, waterOpts }
export function world(o = {}) {
  const L = LIGHT[o.sky || 'dia'];
  const S = stage({ bg: '#000', fov: o.fov ?? 38, ...L.stage });
  const U = S.U, A = { S, U };
  const ab = new Set(o.above || ['rua']), be = new Set(o.below || ['templo']);
  // ABOVE — sky + far layers
  A.sky = S.add(skyPanel({ w: 1.4, h: .5, z: -.21, y: .25, stops: L.sky, gain: L.skyGain ?? 1.05 }));
  if (L.sun) { A.sun = moon({ r: .016, x: -.07, y: .2, z: -.2, core: '#fffbe8', mid: '#fff1b8', edge: L.sunEdge || '#ffd870', gain: L.sun, halo: 6, haloGain: .5, haloCol: L.sunHalo || '#ffe6a0' }); S.scene.add(A.sun); }
  if (L.clouds) { A.cloudUp = tint(clouds(U, -.19, .16, 3), L.clouds, 1); A.cloudUp2 = tint(clouds(U, -.185, .12, 12), L.clouds, .92); S.add(A.cloudUp, A.cloudUp2); }
  S.add(hills(U, L.hills || '#7fb069'));
  if (ab.has('rua') || ab.has('parada') || ab.has('maquina') || ab.has('festa') || ab.has('praca')) {
    A.houses = S.add(houses(U, 21)); if (L.houseTint) tint(A.houses, L.houseTint, 1);
    for (const [px, z, k] of [[-.13, -.08, 1.2], [.14, -.075, 1], [.33, -.09, 1.1], [-.34, -.085, 1]]) { const p = S.add(palm(U, px, z, k)); if (L.houseTint) tint(p, L.houseTint, .9); }
  }
  A.street = S.add(street(U, L.street));
  if (ab.has('rua') || ab.has('parada')) { A.lamp = S.add(lamppost(U, -.06, -.06)); A.lamp2 = S.add(lamppost(U, .12, -.06)); }
  if (ab.has('parada')) A.stop = S.add(busStop(U, .035, -.055));
  if (ab.has('praca')) A.fountain = S.add(fountain(U, 0, -.05));
  if (ab.has('maquina')) A.machine = vending(S, .05, -.052, false);
  if (ab.has('festa')) { A.bunt = S.add(bunting(U, .055, -.07)); A.bunt2 = S.add(bunting(U, .07, -.09)); A.fire = bonfire(S, -.06, -.06); }
  if (ab.has('restaurante')) {   // interior: wallpaper wall, tables, pendant lamps (replaces the street view)
    A.wall = S.add(sheet({ U, w: .8, h: .16, y: .08, z: -.09, draw: x => { x.fillStyle = '#d9c9a8'; x.fillRect(-.4, -.08, .8, .16); x.fillStyle = 'rgba(150,110,70,.18)'; for (let k = 0; k < 80; k++) x.fillRect(-.4 + k * .01, -.08, .004, .16);
      x.fillStyle = '#7a5038'; x.fillRect(-.4, -.08, .8, .022); x.fillStyle = '#5a3a28'; rr(x, -.03, -.02, .06, .04, .002); x.fillStyle = '#9fc3d8'; x.fillRect(-.027, -.017, .054, .034); x.fillStyle = '#5a3a28'; x.fillRect(-.0008, -.017, .0016, .034); } }));
    A.tables = [-.07, .035, .12].map(px => S.add(table(U, px, -.045)));
    A.pend = [-.07, .035, .12].map(px => pendant(S, px, .075, -.06));
  }
  // BELOW — Japan at night, mirrored
  const G = new THREE.Group(); G.scale.y = -1; S.scene.add(G);
  const U2 = nightU(), J = { U: U2, scene: G, add: (...ms) => { G.add(...ms); return ms[0]; } }; A.U2 = U2; A.G = G; A.J = J;
  A.nsky = skyPanel({ w: 1.4, h: .5, z: -.21, y: .25, stops: [[0, '#050a24'], [.5, '#14245f'], [.8, '#3d54a6'], [.93, '#8ea4ea'], [1, '#c3cff5']], stars: 300, seed: 9, starMinY: -.18, gain: 1 }); G.add(A.nsky);
  A.moon = moon({ r: .012, x: .1, y: .2, z: -.2, gain: 2.2 }); G.add(A.moon);
  A.fuji = fuji(U2); G.add(A.fuji);
  A.cloudsA = tint(clouds(U2, -.16, .095, 4), '#aab9e6', .8); A.cloudsB = tint(clouds(U2, -.155, .082, 8), '#8796c8', .8); G.add(A.cloudsA, A.cloudsB);
  G.add(tint(pines(U2, -.13, .035, 3, 12, 1.2), '#1d2a55'));
  if (be.has('templo')) { A.pav = pavilion(U2, .045, -.1); G.add(A.pav); A.pavGlow = glow(J, .07, '#ffc76a'); A.pavGlow.position.set(.045, .03, -.098); A.pavGlow.userData.set(.35); }
  if (be.has('estacao')) { A.station = station(J, -.08); A.train = train(J, -.06); A.train.set(-1, 0); }
  if (be.has('izakaya') || be.has('matsuri')) {
    A.lanterns = []; const n = be.has('matsuri') ? 14 : 7;
    for (let k = 0; k < n; k++) { const px = -.2 + k * (.4 / (n - 1)); A.lanterns.push(chochin(J, px, .052 + .004 * Math.sin(k * 1.3), -.06, k % 3 === 2 ? '#f2c230' : '#e0523a')); }
    A.stalls = be.has('matsuri') ? [yatai(J, -.12, -.07), yatai(J, .02, -.075, '#3f73d6'), yatai(J, .15, -.07)] : [noren(J, -.05, -.07), noren(J, .09, -.07, '#7a2430')];
  }
  if (be.has('jihanki')) A.jmachine = vending(J, .05, -.052, true);
  G.add(tint(pines(U2, -.07, .03, 7, 6, 1.5), '#121b3e'));
  if (be.has('templo')) A.toro = [toro(J, -.06, -.06), toro(J, .1, -.06)];
  A.ground = tint(sheet({ U: U2, w: 1, h: .02, z: -.05, y: .01, shadow: false, trans: .05, draw: x => { x.fillStyle = PAPER; x.fillRect(-.5, -.01, 1, .02); } }), '#1a2244'); G.add(A.ground);
  // the water between them
  A.water = water(S, o.water || {});
  // cast helpers: characters above (y up) and below (inside the mirrored group)
  A.up = (kind, z = -.03, opts) => character(S, kind, z, opts);
  A.down = (kind, z = -.03, opts) => { const p = character(J, kind, z, opts); return p; };
  // ambient life (call every frame): cloud drift, lantern sway, moon/sun breathing
  A.tick = t => {
    if (A.cloudUp) { A.cloudUp.position.x = (t * .0012) % .1; A.cloudUp2.position.x = -(t * .0008) % .1; }
    A.cloudsA.position.x = (t * .0006) % .1; A.cloudsB.position.x = -(t * .0004) % .1;
    if (A.pavGlow) A.pavGlow.userData.set(.35 + .05 * Math.sin(t * 2));
    if (A.lanterns) A.lanterns.forEach((l, i) => { l.m.rotation.z = .08 * Math.sin(t * 1.3 + i); l.g.userData.set(.45 + .08 * Math.sin(t * 5 + i * 2)); });
    if (A.fire) A.fire.set(t);
    if (A.toro) A.toro.forEach((l, i) => l.g.userData.set(.85 + .1 * vnoise(t * 3 + i * 7)));
    A.water.tick(t);
  };
  return A;
}
