// Ep. 5 — O Sapato na Porta: the bakery front and a split classroom (Brazil by day above, a Japanese classroom at night below).
import { sheet, text } from './paper.js';
import { PAPER, tint, cut, glow, person } from './kit.js';
import { mulberry, TAU } from './lib.js';
import { mundo } from './mundo.js';
import { bubble, shoe, padaria } from './extras.js';

export const K = 1.75, KA = 2.05, FY = .002;   // kid / adult scale, feet height
const SHOE_COL = ['#f2efe6', '#e2493c', '#3a7bd5', '#f3c24f', '#2f2f3a', '#59b36b', '#ff8fb1', '#f2efe6', '#8a5ad8', '#e2493c', '#3a7bd5', '#ffffff', '#f39c34', '#2f2f3a', '#59b36b', '#f3c24f'];

function pairAt(A, U, x, z, col, parent) {   // two sneakers side by side, slightly offset
  const a = shoe(U, col), b = shoe(U, col); a.position.set(x, .0035, z); b.position.set(x + .0045, .0035, z + .0008); b.rotation.z = .05;
  for (const m of [a, b]) { m.scale.setScalar(1.3); (parent || A.S.scene).add(m); } return [a, b];
}
// —— the bakery: a facade on the street, three customers in the queue ——
export function padariaW() {
  const A = mundo(), { S } = A, U = S.U;
  A.pad = padaria(U); A.pad.position.x = .03; S.add(A.pad);
  A.cust = [['mae', '#6a2f4a', .055], ['valdir', '#2f4a2a', .085], ['kid', '#4a3a6a', .115]].map(([k, c, x]) => { const p = person(S, k === 'valdir' ? 'driver' : k, -.04, c); p.x0 = x; return p; });
  A.myShoes = pairAt(A, U, -.045, -.028, '#f2efe6');
  A.bub = [bubble(S, '?!', { dir: -1, k: 1.3 }), bubble(S, '?!', { dir: 1, k: 1.3 }), bubble(S, '!!!', { dir: -1, k: 1.2 })];
  // Japan: a getabako (shoe cubby) by Tomo — over there this is normal
  A.geta = getabako(A.U2, A.G, -.075);
  return A;
}
function getabako(U2, G, x0) {
  const m = sheet({ U: U2, w: .04, h: .05, x: x0, y: .025, z: -.045, trans: .1, draw: x => {
    x.fillStyle = '#7a5a3e'; x.fillRect(-.02, -.025, .04, .05);
    const cols = ['#f2efe6', '#e2493c', '#3a7bd5', '#f3c24f', '#59b36b', '#f2efe6'];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { x.fillStyle = '#3a2a1e'; x.fillRect(-.017 + c * .0118, -.021 + r * .0153, .0105, .0125); x.fillStyle = cols[(r * 3 + c) % 6]; x.fillRect(-.0155 + c * .0118, -.0205 + r * .0153, .0078, .004); }
  } }); G.add(m); return m;
}
// —— the classroom: wall + blackboard + door above; a Japanese classroom at night below (window cut out to the moonlit pavilion) ——
export function salaW() {
  const A = mundo(), { S } = A, U = S.U, U2 = A.U2, G = A.G;
  const wall = sheet({ U, w: .6, h: .3, y: .15, z: -.07, trans: .08, finish: { rim: .15 }, draw: x => {
    x.fillStyle = '#bfe3c8'; x.fillRect(-.3, -.15, .6, .3); x.fillStyle = '#e9d7b4'; x.fillRect(-.3, -.15, .6, .022);   // wainscot
    x.fillStyle = '#8a5a3a'; x.fillRect(-.13, -.15, .036, .074); x.fillStyle = '#6b4329'; x.fillRect(-.126, -.146, .028, .066); x.fillStyle = '#e8c35a'; x.beginPath(); x.arc(-.103, -.112, .0016, 0, TAU); x.fill();   // door
    x.fillStyle = '#ffffff'; x.beginPath(); x.arc(.13, .0, .009, 0, TAU); x.fill(); x.strokeStyle = '#333'; x.lineWidth = .001; x.beginPath(); x.arc(.13, 0, .009, 0, TAU); x.moveTo(.13, 0); x.lineTo(.13, .006); x.moveTo(.13, 0); x.lineTo(.134, 0); x.stroke();   // clock
    x.fillStyle = '#9fd8f5'; x.fillRect(.155, -.07, .05, .05); x.fillStyle = '#fff'; x.fillRect(.179, -.07, .002, .05); x.fillRect(.155, -.046, .05, .002);   // window
    for (const [px, c] of [[-.2, '#e2493c'], [-.185, '#f3c24f'], [-.17, '#3a7bd5'], [-.155, '#59b36b']]) { x.fillStyle = c; x.beginPath(); x.moveTo(px, -.03); x.lineTo(px + .012, -.03); x.lineTo(px + .006, -.045); x.closePath(); x.fill(); }   // bunting
  } }); S.add(wall);
  A.board = board(U, 'BEM-VINDO, TOMI!', '#2d5a3e'); A.board2 = board(U, 'SEMANA DO PÉ LIVRE', '#2d5a3e', true); S.add(A.board, A.board2); A.board2.visible = false;
  const floor = sheet({ U, w: .8, h: .016, y: .008, z: -.046, trans: .05, draw: x => { x.fillStyle = '#c98f55'; x.fillRect(-.4, -.008, .8, .016); x.fillStyle = '#b57c45'; for (let k = 0; k < 40; k++) x.fillRect(-.4 + k * .02, -.008, .0008, .016); } });
  S.add(floor);
  A.kids = [['kid', '#e2493c', .03], ['kid', '#3a7bd5', .058], ['kid', '#8a5ad8', .114], ['kid', '#f39c34', .142]].map(([k, c, x], i) => { const p = person(S, k, -.042 - i * .001, c); p.x0 = x; return p; });
  A.cida = person(S, 'cida', -.036, '#7a2f5a');
  // the shoe row by the door (S3) and the growing pile (S4)
  const R = mulberry(7); A.shoes = [];
  for (let i = 0; i < 16; i++) { const m = shoe(U, SHOE_COL[i]); const row = i < 8; m.position.set(row ? -.15 + i * .0105 : -.14 + R() * .07, .0035 + (row ? 0 : R() * .006 * (i % 3)), -.039 + R() * .002); m.rotation.z = row ? 0 : (R() - .5) * 1.2; m.scale.setScalar(1.35); if (R() > .5) m.scale.x *= -1; S.add(m); A.shoes.push(m); }
  A.tShoes = pairAt(A, U, -.098, -.038, '#f2efe6');
  A.cidaShoe = shoe(U, '#7a2f2a'); A.cidaShoe.scale.setScalar(1.5); S.add(A.cidaShoe); A.cidaShoe.visible = false;
  A.bub = [bubble(S, '?!', { dir: 1, k: 1.3 }), bubble(S, 'EBA!', { dir: -1, k: 1.2 }), bubble(S, 'EBAAA!', { dir: 1, k: 1.2 })];
  // —— Japan below ——
  const jw = sheet({ U: U2, w: .6, h: .3, y: .15, z: -.07, trans: .1, draw: x => {
    x.fillStyle = '#d9c9a8'; x.fillRect(-.3, -.15, .6, .3); x.fillStyle = '#7a5a3e'; x.fillRect(-.3, -.15, .6, .02);
    x.fillStyle = '#5a4430'; for (let k = 0; k < 13; k++) x.fillRect(-.3 + k * .05, -.13, .003, .28);   // shoji frame
    cut(x, () => { x.fillRect(.0, -.137, .11, .062); });   // big window → the pavilion in the moonlight
  } });
  tint(jw, '#f0dcae', .8); G.add(jw);
  const jf = sheet({ U: U2, w: .8, h: .016, y: .008, z: -.046, draw: x => { x.fillStyle = '#7a6a50'; x.fillRect(-.4, -.008, .8, .016); } }); tint(jf, '#4a5480', .5); G.add(jf);
  A.geta = getabako(U2, G, -.12);
  A.jbub = bubble({ U: U2, scene: G }, 'ARIGATÔ!', { dir: 1, parent: G, flip: true, k: 1.1 });
  return A;
}
function board(U, s, col, big) {
  return sheet({ U, w: .11, h: .052, x: .025, y: .062, z: -.066, trans: .1, finish: { rim: .2 }, draw: x => {
    x.fillStyle = '#7a5a3a'; x.fillRect(-.055, -.026, .11, .052); x.fillStyle = col; x.fillRect(-.052, -.023, .104, .046);
    if (big) { text(x, 'SEMANA DO', 0, .009, .0095, '"Fredoka"', { weight: 700, fill: '#fdfbf2' }); text(x, 'PÉ LIVRE!', 0, -.007, .014, '"Fredoka"', { weight: 700, fill: '#ffe066' });
      for (const [px, py] of [[-.04, -.016], [.04, -.016]]) { x.fillStyle = '#fdfbf2'; x.beginPath(); x.ellipse(px, py, .0035, .005, 0, 0, TAU); x.fill(); for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(px - .003 + k * .0015, py + .0062 + (k === 0 ? .001 : 0), .0009, 0, TAU); x.fill(); } } }
    else { text(x, s, 0, .004, .008, '"Fredoka"', { weight: 700, fill: '#fdfbf2' }); x.strokeStyle = '#fdfbf2'; x.lineWidth = .0008; x.beginPath(); x.moveTo(-.03, -.008); x.lineTo(.03, -.008); x.stroke(); }
  } });
}
