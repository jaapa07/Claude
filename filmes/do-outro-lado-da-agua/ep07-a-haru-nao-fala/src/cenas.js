// Extra sets and props for eps 7–8: comic paper icons, floating lake lanterns, a lantern on Haru's head,
// the school yard, the drinking fountain, the love note.
import * as THREE from 'three';
import { sheet, text } from './paper.js';
import { PAPER, tint, cut, glow } from './kit.js';
import { TAU, mulberry, clamp, back, seg } from './lib.js';

// Manga-style paper icon above a head ("?", "!", "...", heart). set(x, y, k) pops it in with k 0..1.
export function icon(S, glyph, z, o = {}) {
  const r = o.r ?? .0075;
  const m = sheet({ U: S.U, w: r * 2.6, h: r * 2.6, z, trans: .3, ppm: 12000, finish: { rim: .3 }, draw: x => {
    x.fillStyle = o.bg || '#fff7e6'; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill();
    x.beginPath(); x.moveTo(-r * .3, -r * .8); x.lineTo(-r * .7, -r * 1.25); x.lineTo(r * .15, -r * .9); x.closePath(); x.fill();   // tail
    if (glyph === 'heart') { x.fillStyle = '#e0413a'; x.beginPath(); x.moveTo(0, -r * .5); x.bezierCurveTo(-r * .9, r * .05, -r * .45, r * .75, 0, r * .3); x.bezierCurveTo(r * .45, r * .75, r * .9, r * .05, 0, -r * .5); x.fill(); }
    else text(x, glyph, 0, r * .05, r * (glyph.length > 1 ? .9 : 1.35), '"Fredoka"', { weight: 700, fill: o.fg || '#c9542f' });
  } });
  m.material.color.multiplyScalar(1.15); S.scene.add(m); m.visible = false;
  m.userData.set = (px, py, k, flip = false) => { m.visible = k > .01; m.position.set(px, py, z); const s = Math.max(.001, back(k)); m.scale.set(s, flip ? -s : s, 1); };
  return m;
}

// Floating paper lanterns on the Japanese pond (inside the mirrored group). light(k_i) per lantern.
export function lakeLanterns(A, n = 13) {
  const R = mulberry(5), J = A.J, L = [];
  for (let i = 0; i < n; i++) {
    const px = -.13 + i * (.26 / (n - 1)) + (R() - .5) * .01, py = .008 + R() * .016, z = -.045 - R() * .03;
    const m = sheet({ U: J.U, w: .012, h: .014, x: px, y: py, z, trans: .5, ppm: 12000, glow: 0, glowCol: '#ffc070',
      draw: x => { x.fillStyle = PAPER; x.beginPath(); x.roundRect(-.004, -.005, .008, .009, .0025); x.fill(); x.fillRect(-.0045, .004, .009, .0012); x.fillRect(-.0045, -.0058, .009, .0012); },
      glowDraw: x => { x.fillStyle = '#ffd08a'; x.beginPath(); x.roundRect(-.004, -.005, .008, .009, .0025); x.fill(); } });
    tint(m, '#e9c38a', .6); m.scale.set(1.6, 1.6, 1); J.scene.add(m);
    const g = glow(J, .032, '#ffb860'); g.position.set(px, py, z + .002);
    L.push({ m, g, px, py, set(k, fl = 1) { m.material.emissiveIntensity = 2.6 * k * fl; g.userData.set(1.1 * k * fl); m.material.color.set('#e9c38a').multiplyScalar((.25 + .5 * k) / .604); } });
  }
  return L;
}
// A single lantern (Haru balances it on her head): set(px, py, k)
export function lantern(J, z) {
  const m = sheet({ U: J.U, w: .012, h: .016, z, trans: .5, ppm: 12000, glow: 0, glowCol: '#ffc070',
    draw: x => { x.fillStyle = PAPER; x.beginPath(); x.roundRect(-.004, -.005, .008, .01, .003); x.fill(); x.fillRect(-.0045, .005, .009, .0013); x.fillRect(-.0045, -.0062, .009, .0013); },
    glowDraw: x => { x.fillStyle = '#ffd08a'; x.beginPath(); x.roundRect(-.004, -.005, .008, .01, .003); x.fill(); } });
  tint(m, '#e9c38a', .8); m.scale.set(1.5, 1.5, 1); J.scene.add(m);
  const g = glow(J, .03, '#ffb860');
  return { m, g, set(px, py, k, rot = 0) { m.position.set(px, py, z); m.rotation.z = rot; g.position.set(px, py, z + .002); m.material.emissiveIntensity = 2.4 * k; g.userData.set(k); } };
}

// The school yard (replaces the row of houses): long yellow building, windows, a sign, a bench.
export function school(A) {
  const { S } = A, U = S.U;
  const b = sheet({ U, w: .6, h: .11, z: -.11, y: .055, trans: .1, finish: { rim: .25 }, draw: x => {
    x.fillStyle = '#f2c14e'; x.fillRect(-.3, -.055, .6, .085);
    x.fillStyle = '#c4553f'; x.fillRect(-.31, .028, .62, .008);
    x.fillStyle = '#e8eef8'; x.fillRect(-.06, .036, .12, .016); text(x, 'ESCOLA', 0, .044, .011, '"Fredoka"', { weight: 700, fill: '#24406e' });
    x.fillStyle = 'rgba(40,60,110,.9)'; for (let k = 0; k < 9; k++) x.fillRect(-.27 + k * .064, -.01, .03, .026);
    x.fillStyle = 'rgba(70,40,25,.95)'; x.fillRect(-.016, -.055, .032, .04);
  } });
  S.add(b);
  const bench = sheet({ U, w: .05, h: .02, z: -.045, x: -.08, y: .008, draw: x => { x.fillStyle = '#7a5236'; x.fillRect(-.022, .001, .044, .003); x.fillRect(-.022, .006, .044, .0025); x.fillRect(-.018, -.01, .003, .011); x.fillRect(.015, -.01, .003, .011); } });
  S.add(bench);
  const flag = sheet({ U, w: .03, h: .09, z: -.09, x: .2, y: .045, draw: x => { x.fillStyle = '#ddd'; x.fillRect(-.001, -.045, .002, .085); x.fillStyle = '#2f9e44'; x.fillRect(.001, .02, .022, .015); x.fillStyle = '#ffd23f'; x.beginPath(); x.moveTo(.003, .0275); x.lineTo(.012, .0335); x.lineTo(.021, .0275); x.lineTo(.012, .0215); x.closePath(); x.fill(); x.fillStyle = '#24406e'; x.beginPath(); x.arc(.012, .0275, .0032, 0, TAU); x.fill(); } });
  S.add(flag);
  return { b, bench };
}
// Drinking fountain standing at the waterline (its basin is the water)
export function fountain(A, px) {
  const { S } = A;
  const m = sheet({ U: S.U, w: .03, h: .03, z: -.036, x: px, y: .015, draw: x => { x.fillStyle = '#c9d3df'; x.fillRect(-.004, -.015, .008, .02); x.beginPath(); x.roundRect(-.011, .004, .022, .006, .002); x.fill(); x.fillStyle = '#8a98aa'; x.fillRect(.004, .01, .002, .003); } });
  S.add(m); return m;
}
// The love note: a small folded paper; mirror=true writes the text backwards (as seen in the water)
export function note(S, z, o = {}) {
  const w = o.w ?? .016, h = o.h ?? .012;
  const m = sheet({ U: S.U, w, h, z, trans: .35, ppm: o.ppm ?? 14000, finish: { rim: .3 }, draw: x => {
    x.fillStyle = '#fbf6ea'; x.fillRect(-w / 2, -h / 2, w, h);
    x.strokeStyle = 'rgba(80,120,200,.35)'; x.lineWidth = h * .012; for (let k = 1; k < 6; k++) { x.beginPath(); x.moveTo(-w / 2, -h / 2 + k * h / 6); x.lineTo(w / 2, -h / 2 + k * h / 6); x.stroke(); }
    if (o.lines) { x.save(); if (o.mirror) x.scale(-1, 1); o.lines.forEach((l, i) => text(x, l, -w * .44, h * .3 - i * h * .2, h * .11, '"Fredoka"', { weight: 700, fill: '#2a3f8a', align: 'left' })); x.restore(); }
    if (o.heart) { x.fillStyle = '#e0413a'; const r = h * .09, cx = w * .36, cy = -h * .32; x.beginPath(); x.moveTo(cx, cy - r); x.bezierCurveTo(cx - r * 1.8, cy + r * .2, cx - r * .9, cy + r * 1.6, cx, cy + r * .7); x.bezierCurveTo(cx + r * .9, cy + r * 1.6, cx + r * 1.8, cy + r * .2, cx, cy - r); x.fill(); }
  } });
  S.scene.add(m); return m;
}
// Crumpled paper balls (the 20 rewrites)
export function crumples(S, px, z, n = 7) {
  const R = mulberry(17);
  const m = sheet({ U: S.U, w: .06, h: .012, z, x: px, y: .005, draw: x => { x.fillStyle = '#f4efe2'; for (let k = 0; k < n; k++) { const cx = -.026 + R() * .052, r = .0018 + R() * .0012; x.beginPath(); for (let a = 0; a < 9; a++) { const an = a * TAU / 9, rr = r * (.75 + R() * .5); x.lineTo(cx + Math.cos(an) * rr, -.003 + r + Math.sin(an) * rr); } x.closePath(); x.fill(); } } });
  S.scene.add(m); return m;
}
