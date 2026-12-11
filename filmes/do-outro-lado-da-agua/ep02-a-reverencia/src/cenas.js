// Ep. 2 sets: the bus stop (on the split street) and the inside of Seu Valdir's bus
import * as THREE from 'three';
import { stage } from './stage.js';
import { sheet, skyPanel, text } from './paper.js';
import { PAPER, tint, cut, person, bus, glow } from './kit.js';
import { TAU, mulberry } from './lib.js';

export function ponto(A) {   // bus-stop sign + shelter, standing on the street
  const U = A.S.U;
  const m = sheet({ U, w: .05, h: .06, x: .05, y: .03, z: -.045, draw: x => {
    x.fillStyle = '#4a5560'; x.fillRect(-.022, -.03, .002, .05); x.fillRect(.02, -.03, .002, .05);   // posts
    x.fillStyle = '#2f7a5a'; x.beginPath(); x.moveTo(-.026, .02); x.lineTo(.026, .02); x.lineTo(.024, .026); x.lineTo(-.024, .026); x.closePath(); x.fill();   // roof
    x.fillStyle = '#7a5a3a'; x.fillRect(-.016, -.016, .032, .003);   // bench
    x.fillStyle = '#4a5560'; x.fillRect(-.032, -.03, .0015, .055);
    x.fillStyle = '#f3c24f'; x.beginPath(); x.roundRect(-.04, .022, .016, .012, .002); x.fill();
    text(x, 'PONTO', -.032, .028, .0035, '"Nunito"', { weight: 900, fill: '#1c2540' });
  } }); A.S.scene.add(m); return m;
}
// bus on the street (exterior), Brazilian colours
export function onibus(A, z = -.04) {
  const B = bus(A.S, z, '#2f6fb0'); B.g.scale.set(1.35, 1.35, 1); return B;
}
// inside the bus: side cut-away, seats, passengers, Valdir at the wheel (right), windows with the street sliding by
export function interior() {
  const S = stage({ bg: '#000', fov: 38, light: [0, .05, -.2], lightR: .3, lightCol: '#fff2d0', floor: .6, key: 2.4, amb: 1.2, ambCol: '#fff0dc', keyPos: [0, .3, .3], keyTarget: [0, 0, -.1] });
  const U = S.U, I = { S };
  I.out = skyPanel({ w: 1.6, h: .3, z: -.2, y: .03, stops: [[0, '#7fd0f0'], [.6, '#c8ecf5'], [1, '#ffe2a8']], gain: 1.05 }); S.add(I.out);
  const R = mulberry(4), cols = ['#e7897f', '#f3c24f', '#4db3a6', '#6f97e0', '#f0a35e', '#b98ad8'];
  I.street = sheet({ U, w: 1.6, h: .06, z: -.17, y: .0, trans: .1, draw: x => { let px = -.8, i = 0; while (px < .8) { const w = .04 + R() * .03, h = .02 + R() * .025; x.fillStyle = cols[i++ % 6]; x.fillRect(px, -.03, w, h + .02); x.fillStyle = '#c4553f'; x.beginPath(); x.moveTo(px, h - .01); x.lineTo(px + w / 2, h + .002); x.lineTo(px + w, h - .01); x.closePath(); x.fill(); px += w + .006; } } });
  S.add(I.street);
  I.wall = sheet({ U, w: .5, h: .2, z: -.1, draw: x => { x.fillStyle = '#e9e1cf'; x.fillRect(-.25, -.1, .5, .2);
    cut(x, () => { for (let k = 0; k < 7; k++) { x.beginPath(); x.roundRect(-.22 + k * .062, -.005, .05, .04, .006); x.fill(); } });
    x.fillStyle = '#2f6fb0'; x.fillRect(-.25, -.1, .5, .06); x.fillRect(-.25, .06, .5, .04); } });
  S.add(I.wall);
  I.bar = sheet({ U, w: .5, h: .01, z: -.06, y: .055, draw: x => { x.fillStyle = '#c0c4c8'; x.fillRect(-.25, -.001, .5, .002); for (let k = 0; k < 9; k++) { x.fillRect(-.22 + k * .05, -.005, .001, .004); x.beginPath(); x.arc(-.2195 + k * .05, -.0065, .0018, 0, TAU); x.fill(); } } });
  S.add(I.bar);
  I.floor = sheet({ U, w: .5, h: .03, z: -.03, y: -.055, draw: x => { x.fillStyle = '#5a5f66'; x.fillRect(-.25, -.015, .5, .03); } }); S.add(I.floor);
  // seats (backs facing right = forward)
  I.seats = [];
  for (let k = 0; k < 5; k++) { const s = sheet({ U, w: .03, h: .04, x: -.19 + k * .065, y: -.025, z: -.07, draw: x => { x.fillStyle = '#c45a3a'; x.beginPath(); x.roundRect(-.004, -.006, .02, .006, .002); x.fill(); x.beginPath(); x.roundRect(.012, -.006, .005, .024, .002); x.fill(); x.fillStyle = '#4a5560'; x.fillRect(.0, -.02, .002, .014); } }); S.add(s); I.seats.push(s); }
  // passengers (sitting: seated on the seats, only torsos visible over the seat back)
  I.pax = [];
  const kinds = ['helper', 'boy', 'driver', 'helper', 'boy'], tints = ['#3a2a4a', '#2a3a2a', '#3a2a1a', '#2a2a40', '#40261a'];
  for (let k = 0; k < 5; k++) { const p = person(S, kinds[k], -.072, tints[k]); p.k = 1; I.pax.push(p); }
  // Valdir at the wheel (front = right)
  I.valdir = person(S, 'driver', -.05, '#1d2430');
  I.wheel = sheet({ U, w: .02, h: .02, x: .2, y: -.016, z: -.045, draw: x => { x.strokeStyle = '#1d2430'; x.lineWidth = .0018; x.beginPath(); x.ellipse(0, 0, .002, .008, 0, 0, TAU); x.stroke(); x.fillStyle = '#1d2430'; x.fillRect(-.001, -.009, .006, .0016); } }); S.add(I.wheel);
  I.dash = sheet({ U, w: .06, h: .05, x: .245, y: -.04, z: -.04, draw: x => { x.fillStyle = '#2b3340'; x.beginPath(); x.moveTo(-.03, .0); x.lineTo(.03, .0); x.lineTo(.03, -.025); x.lineTo(-.03, -.025); x.closePath(); x.fill(); x.fillRect(.02, 0, .01, .025); } }); S.add(I.dash);
  I.tomi = person(S, 'tomi', -.04, '#1c2540');
  return I;
}
