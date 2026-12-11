// "Do Outro Lado da Água": one world split by the waterline (y = 0).
// Above: Brazil by day (warm, loud colours). Below: Japan at night, mirrored (built y-up inside a group with scale.y = -1).
import * as THREE from 'three';
import { stage } from './stage.js';
import { sheet, skyPanel, moon, text } from './paper.js';
import { PAPER, tint, cut, glow, winLight, person } from './kit.js';
import { mulberry, TAU } from './lib.js';

const R0 = mulberry(21);
const japanU = U => ({   // the night side gets its own backlight (the moon), same uniform shape as the stage's
  uLight: { value: new THREE.Vector3(.05, .17, -.2) }, uLightR: { value: .16 }, uLightCol: { value: new THREE.Color('#9fb8ff') }, uLit: { value: 1 },
  uFloor: { value: .3 }, uBeamO: { value: new THREE.Vector3(0, 0, 0) }, uBeamD: { value: new THREE.Vector3(0, .05, .3) }, uBeamCol: { value: new THREE.Color('#ffcf86') },
});

function houses(U) {   // a row of colourful Brazilian houses
  const cols = ['#e7897f', '#f3c24f', '#4db3a6', '#6f97e0', '#f0a35e', '#b98ad8', '#7cc27a'];
  return sheet({ U, w: .5, h: .1, z: -.11, y: .05, trans: .1, finish: { rim: .25 }, draw: x => {
    let px = -.25; let i = 0;
    while (px < .25) {
      const w = .045 + R0() * .03, h = .03 + R0() * .025, c = cols[i++ % cols.length];
      x.fillStyle = c; x.fillRect(px, -.05, w, h + .05);
      x.fillStyle = '#c4553f'; x.beginPath(); x.moveTo(px - .003, h - .05); x.lineTo(px + w / 2, h - .05 + .016); x.lineTo(px + w + .003, h - .05); x.closePath(); x.fill();   // tiled roof
      x.fillStyle = 'rgba(30,25,40,.85)';
      x.fillRect(px + w * .14, -.05 + h * .42, w * .22, h * .28); x.fillRect(px + w * .62, -.05 + h * .42, w * .22, h * .28);   // windows
      x.fillStyle = 'rgba(60,35,25,.9)'; x.fillRect(px + w * .4, -.05, w * .2, h * .38);   // door
      px += w + .004;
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

// —— Kinkaku-ji–like golden pavilion (three tiers, flared roofs, a bird on top) ——
function pavilion(U, px, z) {
  const gold = '#d9a636', wood = '#8a6a48', roof = '#3a3024';
  const eave = (x, cx, y, w) => { x.fillStyle = roof; x.beginPath(); x.moveTo(cx - w / 2 - .006, y); x.quadraticCurveTo(cx - w * .3, y + .002, cx - w * .32, y + .007); x.lineTo(cx + w * .32, y + .007); x.quadraticCurveTo(cx + w * .3, y + .002, cx + w / 2 + .006, y); x.closePath(); x.fill(); };
  const draw = (x, glowMode) => {
    const tiers = [[.054, .0, .015, wood], [.048, .022, .013, gold], [.03, .042, .012, gold]];
    for (const [w, y0, h, c] of tiers) {
      if (!glowMode) { x.fillStyle = c; x.fillRect(-w / 2, y0, w, h);
        cut(x, () => { for (let k = 0; k < 5; k++) x.fillRect(-w / 2 + w * (.08 + k * .19), y0 + h * .2, w * .1, h * .55); }); eave(x, 0, y0 + h, w); }
      else { x.fillStyle = c === gold ? '#ffd27a' : '#ffb35a'; for (let k = 0; k < 5; k++) x.fillRect(-w / 2 + w * (.08 + k * .19), y0 + h * .2, w * .1, h * .55); }
    }
    if (!glowMode) { x.fillStyle = gold; x.beginPath(); x.moveTo(-.006, .061); x.lineTo(.006, .061); x.lineTo(0, .068); x.closePath(); x.fill();
      x.beginPath(); x.ellipse(0, .071, .004, .0025, .3, 0, TAU); x.fill(); x.fillRect(-.0005, .066, .001, .004); }
  };
  const m = sheet({ U, w: .08, h: .08, x: px, y: .036, z, ay: -.036, ppm: 9000, trans: .2, glow: 2.2, glowCol: '#ffd590', draw: x => { x.translate(0, -.036); draw(x, false); }, glowDraw: x => { x.translate(0, -.036); draw(x, true); } });
  m.material.emissiveIntensity = 2.2; return m;
}
function fuji(U) {   // solid blue-violet cone (lit left face, shaded right face), crisp snow cap with drips, a few ridge lines
  return sheet({ U, w: .6, h: .2, z: -.17, y: .07, trans: .04, finish: { rim: .35 }, draw: x => {
    const body = () => { x.beginPath(); x.moveTo(-.3, -.1); x.quadraticCurveTo(-.12, -.02, -.026, .072); x.lineTo(.026, .072); x.quadraticCurveTo(.12, -.02, .3, -.1); x.closePath(); };
    x.fillStyle = '#34307a'; body(); x.fill();
    x.save(); body(); x.clip(); x.fillStyle = '#4e4aa0'; x.beginPath(); x.moveTo(-.3, -.1); x.lineTo(-.026, .072); x.lineTo(.004, .072); x.quadraticCurveTo(-.02, -.01, .05, -.1); x.closePath(); x.fill(); x.restore();
    x.strokeStyle = 'rgba(20,18,60,.6)'; x.lineWidth = .0018; for (const k of [-.55, -.25, .1, .4, .7]) { x.beginPath(); x.moveTo(k * .035, .066); x.quadraticCurveTo(k * .11, .0, k * .24, -.095); x.stroke(); }
    x.strokeStyle = '#8f8ae0'; x.lineWidth = .0022; x.beginPath(); x.moveTo(-.3, -.1); x.quadraticCurveTo(-.12, -.02, -.026, .072); x.stroke();   // moonlit edge
    x.fillStyle = '#f6f8ff'; x.beginPath(); x.moveTo(-.026, .072); x.lineTo(.026, .072); x.quadraticCurveTo(.05, .05, .07, .033);
    const pts = [[.06, .02], [.05, .031], [.04, .012], [.029, .029], [.017, .015], [.005, .033], [-.008, .009], [-.02, .027], [-.032, .013], [-.044, .031], [-.056, .02], [-.07, .033]];
    for (const [px, py] of pts) x.lineTo(px, py); x.quadraticCurveTo(-.05, .05, -.026, .072); x.closePath(); x.fill();
    x.fillStyle = '#c9cdf0'; x.beginPath(); x.moveTo(.004, .072); x.lineTo(.026, .072); x.quadraticCurveTo(.05, .05, .07, .033); x.lineTo(.06, .02); x.lineTo(.05, .031); x.lineTo(.04, .012); x.lineTo(.029, .029); x.lineTo(.017, .015); x.lineTo(.005, .033); x.quadraticCurveTo(.0, .05, .004, .072); x.closePath(); x.fill();   // shaded snow
  } });
}
function clouds(U, z, y, seed) {   // soft cloud bank: overlapping ellipses with feathered undersides
  const R = mulberry(seed);
  return sheet({ U, w: .5, h: .06, z, y, trans: .55, finish: { rim: .45, under: .15 }, draw: x => {
    x.fillStyle = PAPER;
    for (let k = 0; k < 9; k++) { const cx = -.23 + k * .057 + R() * .02, rx = .03 + R() * .02, ry = .009 + R() * .007; x.beginPath(); x.ellipse(cx, R() * .006, rx, ry, 0, 0, TAU); x.fill(); }
  } });
}
function pines(U, z, y, col, seed, n = 9, s = 1) {
  const R = mulberry(seed);
  return sheet({ U, w: .5, h: .07, z, y, trans: .06, draw: x => {
    x.fillStyle = PAPER; x.fillRect(-.25, -.035, .5, .012);
    for (let k = 0; k < n; k++) { let cx = -.24 + R() * .48; if (cx > -.07 && cx < .12) cx = cx < .025 ? cx - .1 : cx + .1; const h = (.02 + R() * .02) * s;
      for (let t = 0; t < 3; t++) { const w = (.016 - t * .004) * s, yy = -.026 + t * h * .3; x.beginPath(); x.moveTo(cx - w, yy); x.quadraticCurveTo(cx, yy + h * .18, cx + w, yy); x.lineTo(cx + w * .4, yy + h * .35); x.lineTo(cx - w * .4, yy + h * .35); x.closePath(); x.fill(); }
      x.fillRect(cx - .0012, -.03, .0024, .01); }
  } });
}
function toro(S, px, z) {   // stone lantern with a warm light
  const m = sheet({ U: S.U, w: .016, h: .028, x: px, y: .014, z, draw: x => { x.fillStyle = PAPER; x.translate(0, -.014);
    x.fillRect(-.002, 0, .004, .012); x.fillRect(-.005, .011, .01, .002); x.fillRect(-.004, .013, .008, .006);
    x.beginPath(); x.moveTo(-.007, .019); x.lineTo(.007, .019); x.lineTo(0, .025); x.closePath(); x.fill();
    cut(x, () => x.fillRect(-.0022, .014, .0044, .004)); } });
  tint(m, '#2b3150'); S.scene.add(m);
  const l = winLight(S, px, .0305, z - .001, .005, .0045, '#ffc070', 3); l.userData.set(1);
  const g = glow(S, .012, '#ffc070'); g.position.set(px, .0305, z + .002); g.userData.set(.9);
  return { m, l, g };
}

export function mundo() {
  const S = stage({ bg: '#000', fov: 38, light: [-.05, .22, -.2], lightR: .3, lightCol: '#fff2d0', floor: .55, key: 2.6, amb: 1.1, ambCol: '#fff0dc', keyPos: [0, .4, .35], keyTarget: [0, .05, -.1] });
  const U = S.U, A = {};
  // —————— ABOVE: Brazil by day ——————
  S.add(skyPanel({ w: 1.2, h: .5, z: -.21, y: .25, stops: [[0, '#5ec4f0'], [.55, '#9fdcf2'], [.85, '#ffe7b0'], [1, '#ffd08a']], gain: 1.05 }));
  A.sun = moon({ r: .016, x: -.07, y: .2, z: -.2, core: '#fffbe8', mid: '#fff1b8', edge: '#ffd870', gain: 2.6, halo: 6, haloGain: .5, haloCol: '#ffe6a0' }); S.scene.add(A.sun);
  const hills = sheet({ U, w: .9, h: .08, z: -.15, y: .04, trans: .15, draw: x => { x.fillStyle = PAPER; x.beginPath(); x.moveTo(-.45, -.04); for (let k = 0; k <= 30; k++) x.lineTo(-.45 + k * .03, .005 + .012 * Math.sin(k * .9) + .006 * Math.sin(k * 2.3)); x.lineTo(.45, -.04); x.closePath(); x.fill(); } });
  tint(hills, '#7fb069'); S.add(hills);
  S.add(houses(U));
  for (const [px, z, k] of [[-.13, -.08, 1.2], [.14, -.075, 1], [.33, -.09, 1.1], [-.34, -.085, 1]]) S.add(palm(U, px, z, k));
  const street = sheet({ U, w: 1, h: .02, z: -.05, y: .006, trans: .05, draw: x => { x.fillStyle = '#b9a58c'; x.fillRect(-.5, -.01, 1, .02); x.fillStyle = '#d8c7ad'; for (let k = 0; k < 40; k++) x.fillRect(-.5 + k * .025, .004, .02, .004); } });
  S.add(street);
  A.tomi = person(S, 'tomi', -.03, '#1c2540'); A.jun = person(S, 'juninho', -.035, '#3a2416');
  A.ball = sheet({ U, w: .01, h: .01, z: -.032, draw: x => { x.fillStyle = '#f4f1ea'; x.beginPath(); x.arc(0, 0, .0045, 0, TAU); x.fill(); x.fillStyle = '#222'; x.beginPath(); x.arc(0, 0, .0015, 0, TAU); x.fill(); for (let k = 0; k < 5; k++) { const a = k * TAU / 5; x.beginPath(); x.arc(Math.cos(a) * .0038, Math.sin(a) * .0038, .0011, 0, TAU); x.fill(); } } });
  S.add(A.ball);
  // —————— BELOW: Japan at night, mirrored ——————
  const G = new THREE.Group(); G.scale.y = -1; S.scene.add(G);
  const U2 = japanU(U), J = { U: U2, scene: G };
  const nsky = skyPanel({ w: 1.2, h: .5, z: -.21, y: .25, stops: [[0, '#050a24'], [.5, '#14245f'], [.8, '#3d54a6'], [.93, '#8ea4ea'], [1, '#c3cff5']], stars: 260, seed: 9, starMinY: -.18, gain: 1 });
  G.add(nsky);
  A.moon = moon({ r: .012, x: .1, y: .2, z: -.2, gain: 2.2 }); G.add(A.moon);
  A.fuji = fuji(U2); A.fuji.position.y = .06; G.add(A.fuji);
  A.cloudsA = clouds(U2, -.16, .095, 4); A.cloudsB = clouds(U2, -.155, .082, 8); tint(A.cloudsA, '#aab9e6', .8); tint(A.cloudsB, '#8796c8', .8); G.add(A.cloudsA, A.cloudsB);
  const p1 = pines(U2, -.13, .035, null, 3, 12, 1.2); tint(p1, '#1d2a55'); G.add(p1);
  A.pav = pavilion(U2, .045, -.1); G.add(A.pav);
  A.pavGlow = glow(J, .07, '#ffc76a'); A.pavGlow.position.set(.045, .03, -.098); A.pavGlow.userData.set(.35);
  const p2 = pines(U2, -.07, .03, null, 7, 6, 1.5); tint(p2, '#121b3e'); G.add(p2);
  A.toro = [toro(J, -.06, -.06), toro(J, .1, -.06)];
  const ground = sheet({ U: U2, w: 1, h: .02, z: -.05, y: .006, trans: .05, draw: x => { x.fillStyle = PAPER; x.fillRect(-.5, -.01, 1, .02); } }); tint(ground, '#1a2244'); G.add(ground);
  A.tomo = person(J, 'tomo', -.03, '#0b1230'); A.haru = person(J, 'haru', -.035, '#0b1230');
  // —————— the water surface ——————
  const surf = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .004), new THREE.MeshBasicMaterial({ color: new THREE.Color('#dff4ff').multiplyScalar(1.6), transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending }));
  surf.position.set(0, 0, -.02); S.scene.add(surf);
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .5), new THREE.MeshBasicMaterial({ color: '#0a2a50', transparent: true, opacity: .22, depthWrite: false }));
  veil.position.set(0, -.25, -.021); S.scene.add(veil);
  A.ripples = [];
  for (let k = 0; k < 3; k++) { const r = new THREE.Mesh(new THREE.RingGeometry(.98, 1, 64), new THREE.MeshBasicMaterial({ color: '#e8f7ff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); r.scale.set(.01, .002, 1); r.position.set(-.02, 0, -.019); S.scene.add(r); A.ripples.push(r); }
  A.U2 = U2; A.S = S; A.G = G;
  return A;
}
// ripples spreading from x at time t (s since the drop)
export function ripple(A, x0, t, k = 1) { A.ripples.forEach((r, i) => { const u = (t - i * .45) / 2.2; if (u < 0 || u > 1) { r.material.opacity = 0; return; } r.position.x = x0; r.scale.set(.006 + .05 * u, (.006 + .05 * u) * .14, 1); r.material.opacity = .7 * (1 - u) * k; }); }
