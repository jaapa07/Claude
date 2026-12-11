// The paper worlds of "O Homem que Roubou a Lua": the village under a moonless sky (and the cover), the boy's notebook of
// proofs, Seu Bento's backyard behind the wall, and the old road of the truck driver's promise.
import * as THREE from 'three';
import { sheet, skyPanel, moon, setMoon, text } from './paper.js';
import { stage } from './stage.js';
import { mulberry, TAU, lerp } from './lib.js';
import { PAPER, tint, cut, winLight, glow, person } from './kit.js';

const band = (x, x0, x1, f, bottom = -.3) => { x.beginPath(); x.moveTo(x0, bottom); for (let u = x0; u <= x1 + .001; u += .002) x.lineTo(u, f(u)); x.lineTo(x1, bottom); x.closePath(); x.fill(); };
const roof = (x, x0, x1, y, h, over = .004) => { x.beginPath(); x.moveTo(x0 - over, y); x.lineTo(x0 + (x1 - x0) * .18, y + h); x.lineTo(x1 - (x1 - x0) * .18, y + h); x.lineTo(x1 + over, y); x.closePath(); x.fill(); };
const NIGHT = { light: [.05, .05, -.13], lightR: .3, lightCol: '#a9b8ea', key: .85, keyCol: '#c8d4ff', amb: .24, ambCol: '#5a6ca8', floor: .34, keyPos: [-.06, .32, .32], keyTarget: [0, -.03, -.09], keyAngle: 1.1 };
const SKY = [[0, '#040818'], [.5, '#0a1434'], [.85, '#16244e'], [1, '#1e2e60']];

// The paper moon: a big round lantern of cream paper with thin ribs, lit from inside. From far away it reads as the moon.
export function luaPapel(S, r, z) {
  const ribs = (x, rr) => { x.lineWidth = rr * .035; for (const k of [-.6, -.3, 0, .3, .6]) { x.beginPath(); x.ellipse(0, k * rr, Math.sqrt(1 - k * k) * rr * .98, rr * .09, 0, 0, TAU); x.stroke(); } };
  const m = S.add(sheet({ U: S.U, w: r * 2.4, h: r * 2.7, z, trans: .9, shadow: false, recv: false, ppm: Math.min(9000, 260 / r), glow: 0, glowCol: '#fff0c8', finish: { rim: .25, under: .12 },
    draw: x => { x.fillStyle = '#f4e4bc'; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); x.fillRect(-r * .28, r * .92, r * .56, r * .16); x.fillRect(-r * .28, -r * 1.08, r * .56, r * .16);
      x.strokeStyle = 'rgba(120,90,50,.55)'; ribs(x, r); x.fillStyle = 'rgba(160,120,70,.12)'; for (const [px, py, rr] of [[-.3, .25, .3], [.25, -.15, .28], [.1, .4, .18]]) { x.beginPath(); x.arc(px * r, py * r, rr * r, 0, TAU); x.fill(); } },
    glowDraw: g => { g.fillStyle = '#000'; g.fillRect(-r * 2, -r * 2, r * 4, r * 4); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, r * .97, 0, TAU); g.fill(); g.strokeStyle = '#8a8070'; ribs(g, r); } }));
  const gl = glow(S, r * 4.2, '#ffe7b0');
  return { m, gl, r, set(px, py, k = 1, fl = 1, rot = 0) { m.position.set(px, py, z); m.rotation.z = rot; gl.position.set(px, py, z + .002); m.material.emissiveIntensity = 1.9 * k * fl; gl.userData.set(.5 * k * fl); } };
}
// a straight rope between two points (a thin dark plane, re-laid every frame)
export function rope(S, z, col = '#0a0f22', w = .0007) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: col })); m.position.z = z; S.scene.add(m);
  return { m, set(x0, y0, x1, y1) { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, z); m.scale.set(w, Math.max(l, 1e-4), 1); m.rotation.z = Math.atan2(dy, dx) - Math.PI / 2; } };
}
// a cream paper strip with a line of text (the title on the cover, labels in the notebook)
function strip(S, s, w, x0, y, z, size, o = {}) {
  const h = size * 1.7;
  return S.add(sheet({ U: S.U, w, h, ax: -w / 2, x: x0, y, z, trans: o.trans ?? .6, shadow: o.shadow ?? true, recv: false, ppm: 9000, glow: o.glow ?? 0, glowCol: '#fff0d0', finish: { rim: .3, under: .22 },
    draw: x => { x.fillStyle = o.bg || '#f8ecd0'; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, .0015); x.fill(); text(x, s, -w / 2 + .006, -size * .04, size, '"Cormorant"', { fill: o.fill || '#2a160c', weight: 700, align: 'left' }); },
    glowDraw: o.glow ? (g => { g.fillStyle = '#fff'; g.fillRect(-w, -h, w * 2, h * 2); text(g, s, -w / 2 + .006, -size * .04, size, '"Cormorant"', { fill: '#000', weight: 700, align: 'left' }); }) : undefined, glowRes: 1 }));
}

// ———————————————— A. the village, a night with no moon (and the cover) ————————————————
export const BENTO = { x0: -.005, x1: .105, g: -.07, h: .05 }, MAST = { x: .1, top: .05 }, MOONV = { x: .124, y: .03, r: .017 };
export function vila(cover = false) {
  const S = stage(NIGHT), { U } = S, W = 1.0;
  S.add(skyPanel({ w: 1.0, h: .5, z: -.145, stops: SKY, stars: 620, seed: 31 }));
  tint(S.add(sheet({ U, w: W, h: .4, z: -.136, trans: .85, ppm: 1800, draw: x => { x.fillStyle = PAPER; band(x, -.5, .5, u => -.025 + .016 * Math.sin(u * 7 + 1) + .006 * Math.sin(u * 19), -.2); } })), '#5f7ab8');
  // the far row of houses, windows lit
  const R = mulberry(7), far = []; for (let u = -.46; u < .44; u += .045 + R() * .03) far.push([u, .02 + R() * .016, .012 + R() * .012]);
  tint(S.add(sheet({ U, w: W, h: .4, z: -.12, trans: .5, ppm: 2600, glow: 2.0, glowCol: '#ffb060',
    draw: x => { x.fillStyle = PAPER; band(x, -.5, .5, u => -.06 + .002 * Math.sin(u * 30), -.2); for (const [u, w, h] of far) { x.fillRect(u, -.062, w, h); roof(x, u, u + w, -.062 + h, .006, .002); } },
    glowDraw: g => { g.fillStyle = '#000'; g.fillRect(-1, -1, 2, 2); g.fillStyle = '#fff'; const r = mulberry(9); for (const [u, w, h] of far) if (r() < .7) g.fillRect(u + w * .35, -.06 + h * .3, .0045, .0055); } })), '#3d5590');
  // Seu Bento's house, his yard wall and the bamboo mast
  const { x0, x1, g, h } = BENTO;
  const house = tint(S.add(sheet({ U, w: W, h: .4, z: -.085, trans: .1, ppm: 4200, draw: x => { x.fillStyle = PAPER;
      band(x, -.5, .5, u => g + .0015 * Math.sin(u * 40), -.2);
      x.fillRect(x0, g - .002, x1 - x0, h); roof(x, x0, x1, g - .002 + h, .02, .007);
      cut(x, () => { x.fillRect(x0 + .018, g + .018, .022, .022); x.fillRect(x0 + .066, g - .002, .018, .034); });
      x.fillRect(x1, g - .002, .11, .022); for (let u = x1; u < x1 + .11; u += .012) x.fillRect(u, g + .02, .006, .004);   // yard wall
      // other houses on the street
      for (const [u, w, hh] of [[-.33, .1, .045], [-.2, .085, .05], [-.1, .07, .04], [.27, .09, .046], [.38, .1, .05]]) { x.fillRect(u, g - .002, w, hh); roof(x, u, u + w, g - .002 + hh, .016, .005); cut(x, () => x.fillRect(u + w * .35, g + hh * .4, .016, .016)); }
    } })), '#243c74');
  const win = winLight(S, x0 + .029, g + .029, -.0865, .024, .024, '#ffb45a', 1.6); win.userData.set(.8);
  const others = [[-.33, .1, .045], [-.2, .085, .05], [-.1, .07, .04], [.27, .09, .046], [.38, .1, .05]].map(([u, w, hh], i) => { const m = winLight(S, u + w * .35 + .008, g + hh * .4 + .008, -.0865, .018, .018, '#ffb45a', 1.5); m.userData.set(i % 2 ? .75 : .5); return m; });
  const mast = tint(S.add(sheet({ U, w: .02, h: .2, x: MAST.x, y: (g + MAST.top) / 2, z: -.088, trans: .1, ppm: 9000, shadow: false, draw: x => { x.fillStyle = PAPER; const hh = MAST.top - g; x.fillRect(-.0011, -hh / 2, .0022, hh); for (let k = 0; k < 8; k++) x.fillRect(-.0017, -hh / 2 + hh * k / 8, .0034, .0008); x.fillRect(-.012, hh / 2 - .002, .013, .0016); } })), '#1a2a58');
  const lua = luaPapel(S, MOONV.r, -.087), cord = rope(S, -.0875, '#1a2a58', .0005);
  // the street in front: ground, two neighbours looking up
  tint(S.add(sheet({ U, w: W, h: .3, z: -.05, trans: .06, ppm: 3600, draw: x => { x.fillStyle = PAPER; band(x, -.5, .5, u => -.094 + .002 * Math.sin(u * 50), -.2);
      for (const u of [-.3, -.05, .22]) { x.fillRect(u, -.094, .002, .05); x.beginPath(); x.arc(u + .001, -.044, .004, 0, TAU); x.fill(); } } })), '#1d2d62');   // street lamps (off)
  const viz = [person(S, 'helper', -.048, '#0a1028'), person(S, 'driver', -.0478, '#0a1028'), person(S, 'helper', -.0476, '#0a1028')];
  tint(S.add(sheet({ U, w: W, h: .3, z: -.028, trans: .04, ppm: 3600, shadow: false, draw: x => { x.fillStyle = PAPER; const r = mulberry(12); band(x, -.5, .5, u => -.118 + .0015 * Math.sin(u * 90), -.2);
      for (let i = 0; i < 90; i++) { const u = -.5 + r() * 1, hh = .006 + r() * .016; x.beginPath(); x.moveTo(u - .0012, -.118); x.quadraticCurveTo(u + .003, -.118 + hh * .6, u + .006 * (r() - .4), -.118 + hh); x.lineTo(u + .0012, -.118); x.fill(); } } })), '#060a1c');
  const out = { S, U, lua, cord, win, viz, mast, title: [] };
  if (cover) {
    out.title.push(strip(S, 'O Homem que', .185, -.1, .056, -.06, .028, { glow: .55 }));
    out.title.push(strip(S, 'Roubou a Lua', .215, -.085, .014, -.06, .032, { glow: .55 }));
    out.title.push(strip(S, 'um conto de papel e luz', .1, -.13, -.019, -.06, .0095, { fill: '#7a4a2a', glow: .55 }));
  }
  return out;
}

// ———————————————— B. the boy's notebook of proofs (warm, top-down) ————————————————
export function caderno() {
  const S = stage({ light: [.02, .02, -.13], lightR: .22, lightCol: '#ffd9a0', key: 1.25, keyCol: '#fff0d8', amb: .3, ambCol: '#b08060', floor: .4, keyPos: [-.08, .28, .34], keyTarget: [0, -.01, -.1], keyAngle: 1.0 });
  const { U } = S, R = mulberry(5);
  tint(S.add(sheet({ U, w: .8, h: .46, z: -.14, trans: .25, ppm: 2400, draw: x => { x.fillStyle = PAPER; x.fillRect(-.4, -.23, .8, .46);
    cut(x, () => { x.lineWidth = .0006; for (let i = 0; i < 9; i++) { const y = -.2 + i * .05; x.beginPath(); x.moveTo(-.4, y); for (let u = -.4; u <= .4; u += .02) x.lineTo(u, y + .003 * Math.sin(u * 30 + i)); x.stroke(); } }); } })), '#4a2412');
  const PW = .3, PH = .2;
  S.add(sheet({ U, w: PW, h: PH, z: -.11, trans: .55, ppm: 5200, finish: { rim: .3, under: .25 }, draw: x => { x.fillStyle = '#f1ead6'; x.fillRect(-PW / 2, -PH / 2, PW, PH);
    x.strokeStyle = 'rgba(70,110,170,.35)'; x.lineWidth = .0005; for (let y = -PH / 2 + .012; y < PH / 2 - .02; y += .011) { x.beginPath(); x.moveTo(-PW / 2, y); x.lineTo(PW / 2, y); x.stroke(); }
    x.strokeStyle = 'rgba(200,60,50,.5)'; x.lineWidth = .0007; x.beginPath(); x.moveTo(-PW / 2 + .03, -PH / 2); x.lineTo(-PW / 2 + .03, PH / 2); x.stroke();
    x.fillStyle = 'rgba(120,80,40,.08)'; for (let i = 0; i < 20; i++) { x.beginPath(); x.arc((R() - .5) * PW, (R() - .5) * PH, .003 + R() * .01, 0, TAU); x.fill(); }
    x.fillStyle = '#3a3026'; for (let k = 0; k < 9; k++) { x.beginPath(); x.arc(-PW / 2 + .012, -PH / 2 + .015 + k * .021, .0028, 0, TAU); x.fill(); } } }));
  // pencil drawings that draw themselves (each a strip revealed from the left)
  const pen = '#2c2a3a', out = { S, U, draws: [] };
  const drawing = (w, h, x0, y, fn) => { const m = S.add(sheet({ U, w, h, ax: -w / 2, z: -.1085, trans: .2, shadow: false, recv: false, ppm: 9000, finish: { rim: 0, under: 0, grain: false }, draw: x => { x.strokeStyle = pen; x.fillStyle = pen; x.lineWidth = .0009; x.lineCap = x.lineJoin = 'round'; fn(x, w, h); } }));
    m.position.set(x0, y, -.1085); out.draws.push(m); return m; };
  drawing(.12, .03, -.1, .074, (x, w) => { text(x, 'PROVAS', -w / 2 + .004, 0, .022, '"Cormorant"', { fill: pen, weight: 700, align: 'left' }); x.beginPath(); x.moveTo(-w / 2 + .004, -.012); x.lineTo(-w / 2 + .09, -.013); x.stroke(); });
  drawing(.13, .1, -.105, -.005, (x, w, h) => {   // proof 1: a house, the moon stuck right above the roof, an arrow
    text(x, 'nº 1', -w / 2 + .012, h / 2 - .012, .014, '"Cormorant"', { fill: pen, weight: 700 });
    x.strokeRect(-.03, -.04, .05, .03); x.beginPath(); x.moveTo(-.035, -.01); x.lineTo(-.005, .012); x.lineTo(.025, -.01); x.stroke();
    x.beginPath(); x.arc(-.005, .03, .011, 0, TAU); x.stroke(); for (let k = 0; k < 6; k++) { x.beginPath(); x.moveTo(-.013 + k * .003, .022); x.lineTo(-.009 + k * .003, .038); x.stroke(); }
    x.beginPath(); x.moveTo(.03, .03); x.quadraticCurveTo(.045, .045, .04, .02); x.stroke(); text(x, 'não anda!', .042, .008, .009, '"Cormorant"', { fill: pen, weight: 600 }); });
  drawing(.15, .1, .03, -.005, (x, w, h) => {   // proof 2: the moon swinging in the wind
    text(x, 'nº 2', -w / 2 + .012, h / 2 - .012, .014, '"Cormorant"', { fill: pen, weight: 700 });
    for (const [a, al] of [[-.35, .35], [0, 1], [.35, .35]]) { x.globalAlpha = al; x.save(); x.translate(0, .04); x.rotate(a); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -.035); x.stroke(); x.beginPath(); x.arc(0, -.046, .011, 0, TAU); x.stroke(); x.restore(); }
    x.globalAlpha = 1; for (const yy of [-.025, -.033]) { x.beginPath(); x.moveTo(-.05, yy); x.bezierCurveTo(-.035, yy + .006, -.02, yy - .006, -.005, yy); x.stroke(); }
    text(x, 'balança!', -.026, -.044, .009, '"Cormorant"', { fill: pen, weight: 600 }); });
  return out;
}

// ———————————————— C. Seu Bento's backyard, seen over the wall ————————————————
export const YARD = { g: -.062 }, QMAST = { x: .06, top: .095 }, QWIN = { x: -.105, y: -.03, w: .032, h: .034 };
export function quintal() {
  const S = stage({ ...NIGHT, light: [.06, .06, -.13] }), { U } = S, W = .9;
  S.add(skyPanel({ w: .9, h: .5, z: -.145, stops: SKY, stars: 560, seed: 44 }));
  const real = S.add(moon({ x: .17, y: -.05, z: -.139, r: .016, gain: 1.7, halo: 5, haloGain: .2 })); setMoon(real, 1);
  tint(S.add(sheet({ U, w: W, h: .4, z: -.134, trans: .85, ppm: 2000, draw: x => { x.fillStyle = PAPER; band(x, -.45, .45, u => -.03 + .014 * Math.sin(u * 8 + 2) + .006 * Math.sin(u * 23), -.2); } })), '#5f7ab8');
  const R = mulberry(3);
  tint(S.add(sheet({ U, w: W, h: .4, z: -.118, trans: .5, ppm: 3000, draw: x => { x.fillStyle = PAPER; band(x, -.45, .45, u => -.05 + .002 * Math.sin(u * 25), -.2);
    for (let u = -.44; u < .44; u += .02 + R() * .03) { const hh = .006 + R() * .01; x.beginPath(); x.ellipse(u, -.05 + hh, .006 + R() * .005, hh, 0, 0, TAU); x.fill(); } } })), '#34508c');   // trees beyond
  // the house: back wall with the kitchen window; the yard
  const { g } = YARD;
  tint(S.add(sheet({ U, w: W, h: .4, z: -.09, trans: .1, ppm: 4200, draw: x => { x.fillStyle = PAPER; band(x, -.45, .45, u => g + .001 * Math.sin(u * 50), -.2);
    x.fillRect(-.24, g - .002, .2, .075); roof(x, -.24, -.04, g + .073, .024, .008);
    cut(x, () => { x.fillRect(QWIN.x - QWIN.w / 2, QWIN.y - QWIN.h / 2, QWIN.w, QWIN.h); x.fillRect(-.07, g - .002, .018, .04); });
    x.fillRect(QWIN.x - QWIN.w / 2 - .003, QWIN.y - QWIN.h / 2 - .003, QWIN.w + .006, .003);
    x.fillRect(.17, g - .002, .07, .006); for (const u of [.18, .2, .22]) x.fillRect(u, g, .002, .03);   // a clothes line
  } })), '#243c74');
  const winQ = winLight(S, QWIN.x, QWIN.y, -.0935, QWIN.w + .004, QWIN.h + .004, '#ffb45a', 1.3, new THREE.Color('#080d22')); winQ.userData.set(.5);
  const lurdes = person(S, 'helper', -.0915, '#1a0c08'); lurdes.k = 1.1;
  // a hen house and a plant pot, for scale
  tint(S.add(sheet({ U, w: W, h: .3, z: -.08, trans: .1, ppm: 4200, draw: x => { x.fillStyle = PAPER; x.fillRect(.19, g - .004, .04, .022); roof(x, .19, .23, g + .018, .01, .003);
    } })), '#1c2e60');
  // the bamboo mast with its pulley, the paper moon, the rope
  const mast = tint(S.add(sheet({ U, w: .03, h: .2, x: QMAST.x, y: (g + QMAST.top) / 2, z: -.074, trans: .1, ppm: 9000, draw: x => { x.fillStyle = PAPER; const hh = QMAST.top - g;
    x.fillRect(-.0018, -hh / 2, .0036, hh); for (let k = 1; k < 10; k++) x.fillRect(-.0026, -hh / 2 + hh * k / 10, .0052, .001);
    x.fillRect(-.016, hh / 2 - .003, .018, .0022); x.beginPath(); x.arc(-.014, hh / 2 - .002, .0028, 0, TAU); x.fill(); } })), '#14204a');
  const lua = luaPapel(S, .024, -.073), cord = rope(S, -.0735, '#c8b890', .0006), pull = rope(S, -.0712, '#c8b890', .0006);
  const avo = person(S, 'driver', -.071, '#070b1c'); avo.k = 1.2;
  const neto2 = person(S, 'neto', -.0705, '#070b1c'); neto2.k = .95;   // the boy inside the yard, at the end
  // the front wall the boy climbs (brick lines cut through), and the boy himself
  const wall = tint(S.add(sheet({ U, w: W, h: .3, z: -.036, trans: .05, ppm: 4200, draw: x => { x.fillStyle = PAPER; x.fillRect(-.45, -.2, .9, .2 - .046);
    cut(x, () => { x.lineWidth = .0005; for (let r = 0; r < 12; r++) { const y = -.046 - r * .009; x.beginPath(); x.moveTo(-.45, y); x.lineTo(.45, y); x.stroke(); for (let u = -.45 + (r % 2) * .009; u < .45; u += .018) { x.beginPath(); x.moveTo(u, y); x.lineTo(u, y - .009); x.stroke(); } } }); } })), '#1a2a5a');
  const neto = person(S, 'neto', -.033, '#04060f'); neto.k = 1.25;
  const real2 = real;
  return { S, U, real: real2, lua, cord, pull, avo, neto, neto2, lurdes, winQ, wall, mast };
}

// ———————————————— D. the old road: the truck driver and the moon ————————————————
export const ROADY = -.06;
export function estrada() {
  const S = stage({ ...NIGHT, lightCol: '#b8b4e0', ambCol: '#6a6aa8' }), { U } = S, W = 1.6;
  const sky = S.add(skyPanel({ w: .7, h: .45, z: -.145, stops: [[0, '#050818'], [.5, '#0c1438'], [.85, '#1c2652'], [1, '#283464']], stars: 480, seed: 52 }));
  const mn = S.add(moon({ x: 0, y: .06, z: -.139, r: .02, gain: 1.8, halo: 6, haloGain: .24 })); setMoon(mn, 1);
  const hills = tint(S.add(sheet({ U, w: W * 1.2, h: .4, z: -.13, trans: .85, ppm: 1600, draw: x => { x.fillStyle = PAPER; band(x, -W * .6, W * .6, u => -.02 + .02 * Math.sin(u * 5 + 1) + .008 * Math.sin(u * 14), -.2); } })), '#5c6cb0');
  const R = mulberry(17);
  tint(S.add(sheet({ U, w: W, h: .4, x: .6, z: -.11, trans: .5, ppm: 2200, draw: x => { x.fillStyle = PAPER; band(x, -W / 2, W / 2, u => -.045 + .006 * Math.sin(u * 9), -.2);
    for (let u = -W / 2; u < W / 2; u += .03 + R() * .05) { const hh = .01 + R() * .02; x.fillRect(u - .0008, -.045, .0016, hh * .6); x.beginPath(); x.ellipse(u, -.045 + hh * .75, .007 + R() * .006, hh * .4, 0, 0, TAU); x.fill(); } } })), '#34468a');
  // the road, posts, and at the far end, a little house with a lit window and a woman at the door
  const HX = 1.22;
  tint(S.add(sheet({ U, w: W, h: .3, x: .6, z: -.08, trans: .1, ppm: 3200, draw: x => { x.fillStyle = PAPER; band(x, -W / 2, W / 2, () => ROADY, -.2);
    for (let u = -W / 2; u < W / 2; u += .09) { x.fillRect(u, ROADY, .0018, .03); x.fillRect(u - .006, ROADY + .026, .014, .0012); }
    const h0 = HX - .6; x.fillRect(h0 - .03, ROADY, .06, .04); roof(x, h0 - .03, h0 + .03, ROADY + .04, .016, .005); cut(x, () => { x.fillRect(h0 - .02, ROADY + .014, .014, .014); x.fillRect(h0 + .006, ROADY, .014, .028); }); } })), '#1e3068');
  const hwin = winLight(S, HX - .013, ROADY + .021, -.0815, .016, .016, '#ffb45a', 2.2); hwin.userData.set(.9);
  const hdoor = winLight(S, HX + .013, ROADY + .014, -.0815, .016, .03, '#ffc070', 2.0); hdoor.userData.set(.8);
  const moca = person(S, 'helper', -.0812, '#1a0c08'); moca.k = .8;
  // the truck
  const truck = new THREE.Group(), TR = .0062;
  const body = tint(sheet({ U, w: .12, h: .05, trans: .06, ppm: 9000, draw: x => { x.fillStyle = PAPER;
    x.fillRect(-.055, -.006, .07, .032); x.beginPath(); x.moveTo(.018, -.006); x.lineTo(.018, .022); x.lineTo(.036, .022); x.lineTo(.046, .008); x.lineTo(.05, -.006); x.closePath(); x.fill();
    x.fillRect(-.058, -.012, .11, .007);
    cut(x, () => { x.beginPath(); x.moveTo(.022, .009); x.lineTo(.022, .019); x.lineTo(.034, .019); x.lineTo(.041, .009); x.closePath(); x.fill();
      x.beginPath(); x.arc(-.038, -.012, TR * 1.25, 0, Math.PI); x.fill(); x.beginPath(); x.arc(.032, -.012, TR * 1.25, 0, Math.PI); x.fill(); x.lineWidth = .0005; for (let k = 1; k < 6; k++) { x.beginPath(); x.moveTo(-.055 + k * .0115, -.004); x.lineTo(-.055 + k * .0115, .024); x.stroke(); } }); } }), '#0e1530');
  const cab = new THREE.Mesh(new THREE.PlaneGeometry(.02, .011), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd79a').multiplyScalar(.9) })); cab.position.set(.031, .014, -.0012);
  const wheel = () => tint(sheet({ U, w: TR * 2.2, h: TR * 2.2, trans: .05, ppm: 12000, draw: x => { x.fillStyle = PAPER; x.beginPath(); x.arc(0, 0, TR, 0, TAU); x.fill(); cut(x, () => { for (let k = 0; k < 5; k++) { const a = k * TAU / 5; x.beginPath(); x.arc(Math.cos(a) * TR * .5, Math.sin(a) * TR * .5, TR * .17, 0, TAU); x.fill(); } }); } }), '#0e1530', .8);
  const wb = wheel(), wf = wheel(); wb.position.set(-.038, -.012, .0005); wf.position.set(.032, -.012, .0005);
  const head = glow(S, .03, '#ffe2a8'); S.scene.remove(head); head.position.set(.052, -.004, .002);
  const beam = glow(S, .07, '#ffe2a8'); S.scene.remove(beam); beam.scale.set(1, .25, 1); beam.position.set(.1, -.006, .0015);
  const drv = person(S, 'driver', 0, '#0a0f22'); S.scene.remove(drv.g); drv.k = .62; drv.pose(.029, .0, { dir: 1, armF: 1.3 }); drv.g.position.z = -.0008;
  truck.add(cab, drv.g, body, wb, wf, head, beam); S.scene.add(truck);
  const tz = -.064;
  return { S, U, sky, mn, hills, moca, HX, truck: { g: truck, set(px, dist, k = 1) { truck.position.set(px, ROADY + .012 + TR * .2, tz); wb.rotation.z = wf.rotation.z = -dist / TR; head.userData.set(1.4 * k); beam.userData.set(.35 * k); } } };
}
