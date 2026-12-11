// Ep. 4 props: the empty bowl (with a little pool inside where the remembered rain falls), the menu card, the closed umbrella the
// Shadow offers, and the restaurant's street front (lit doorway + sign) for the exit at night.
import * as THREE from 'three';
import { sheet, text } from '/engine/core/paper.js';
import { rr, ell, poly, winLight, glow } from '/engine/core/kit.js';

// bowl: origin at the bottom centre. inner(k) brightens the pool of water inside (the rain memory).
export function bowl(S, o = {}) {
  const w = o.w ?? .015, h = w * .55, g = new THREE.Group();
  const body = sheet({ U: S.U, w: w * 1.1, h: h * 1.2, y: h * .5, ppm: o.ppm ?? 60000, finish: { rim: .3, under: .2 }, draw: x => {
    x.translate(0, -h * .5);
    x.fillStyle = '#2f4f86'; x.beginPath(); x.moveTo(-w / 2, h * .82); x.quadraticCurveTo(-w * .48, h * .05, -w * .2, h * .02); x.lineTo(w * .2, h * .02); x.quadraticCurveTo(w * .48, h * .05, w / 2, h * .82); x.closePath(); x.fill();
    x.fillStyle = '#e9eef6'; x.beginPath(); x.moveTo(-w * .44, h * .66); x.quadraticCurveTo(0, h * .5, w * .44, h * .66); x.lineTo(w * .4, h * .55); x.quadraticCurveTo(0, h * .4, -w * .4, h * .55); x.closePath(); x.fill();   // white band
    x.fillStyle = '#2f4f86'; for (let k = -3; k <= 3; k++) ell(x, k * w * .11, h * .56 - Math.abs(k) * h * .012, w * .025, h * .035);   // dots
    x.fillStyle = '#23365e'; rr(x, -w * .2, -h * .02, w * .4, h * .08, h * .02);   // foot
    x.fillStyle = '#1a2440'; ell(x, 0, h * .84, w * .5, h * .09);   // the dark opening
  } });
  const pool = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color('#7fb4ff'), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  pool.scale.set(w * .46, h * .075, 1); pool.position.set(0, h * .84, .0003); pool.renderOrder = 11;
  g.add(body, pool); (S.scene || S).add(g);
  return { g, w, h, top: h * .84, inner(k) { pool.material.opacity = k; pool.visible = k > .01; } };
}
// menu: a little standing card ("CARDÁPIO") with three dishes
export function menu(S, o = {}) {
  const w = .016, h = .02;
  const m = sheet({ U: S.U, w, h, ppm: 60000, finish: { rim: .2 }, draw: x => {
    x.fillStyle = '#f4ecd8'; rr(x, -w / 2, -h / 2, w, h, w * .06); x.fillStyle = '#7a2430'; x.fillRect(-w / 2, h * .3, w, h * .2);
    text(x, 'CARDÁPIO', 0, h * .4, h * .09, '"Nunito"', { weight: 900, fill: '#fff3dc' });
    ['Sopa de chuva', 'Silêncio grelhado', 'Prato do dia'].forEach((s, k) => text(x, s, 0, h * (.15 - k * .17), h * .07, '"Nunito"', { weight: 800, fill: '#3a2a2a' }));
    text(x, '静', 0, -h * .4, h * .1, '"Nunito"', { weight: 900, fill: '#7a2430' }); } });
  (S.scene || S).add(m); return m;
}
// umbrella (closed): origin at the grip; it points up along +y. open: canopy colour
export function umbrella(S, o = {}) {
  const L = o.L ?? .034, col = o.col ?? '#5a3a8a';
  return sheet({ U: S.U, w: L * .4, h: L * 1.15, ay: -L * .5, ppm: 30000, draw: x => {
    x.translate(0, -L * .5 + L * .03);
    x.strokeStyle = '#3a2a22'; x.lineWidth = L * .035; x.lineCap = 'round'; x.beginPath(); x.arc(-L * .05, 0, L * .05, 0, Math.PI); x.stroke();   // J hook
    x.fillStyle = '#3a2a22'; x.fillRect(-L * .018, 0, L * .036, L * .25);
    x.fillStyle = col; x.beginPath(); x.moveTo(-L * .085, L * .26); x.quadraticCurveTo(-L * .11, L * .6, -L * .012, L * .98); x.lineTo(L * .012, L * .98); x.quadraticCurveTo(L * .1, L * .6, L * .085, L * .26); x.closePath(); x.fill();
    x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = L * .01; for (const dx of [-.03, .02]) { x.beginPath(); x.moveTo(dx * L, L * .27); x.lineTo(0, L * .95); x.stroke(); }
    x.fillStyle = '#c9a74a'; x.fillRect(-L * .07, L * .5, L * .14, L * .03);   // strap
    x.fillStyle = '#3a2a22'; x.fillRect(-L * .008, L * .97, L * .016, L * .08);   // tip
  } });
}
// the restaurant's front at night: dark wall, a lit doorway with a short curtain (noren) and the sign
export function front(S, px, z) {
  const W = .11, Hh = .075;
  const m = sheet({ U: S.U, w: W, h: Hh, x: px, y: Hh / 2, z, ppm: 12000, draw: x => {
    x.translate(0, -Hh / 2);
    x.fillStyle = '#3a3348'; x.fillRect(-W / 2, 0, W, Hh * .92); x.fillStyle = '#2a2436'; poly(x, [[-W / 2 - .004, Hh * .9], [W / 2 + .004, Hh * .9], [W / 2 - .006, Hh], [-W / 2 + .006, Hh]]);
    x.fillStyle = '#1b1726'; x.fillRect(-W * .16, 0, W * .32, Hh * .62);   // doorway (lit by the plane behind)
    x.save(); x.globalCompositeOperation = 'destination-out'; x.fillRect(-W * .14, 0, W * .28, Hh * .6); x.restore();
    x.fillStyle = '#2c3e7a'; for (let k = 0; k < 3; k++) rr(x, -W * .14 + k * W * .095, Hh * .44, W * .088, Hh * .16, .0005);
    text(x, '静', 0, Hh * .52, Hh * .09, '"Nunito"', { weight: 900, fill: '#f2efe6' });
    x.fillStyle = '#f2e6c8'; rr(x, -W * .36, Hh * .7, W * .72, Hh * .13, .001);
    text(x, 'RESTAURANTE DO SILÊNCIO', 0, Hh * .765, Hh * .058, '"Nunito"', { weight: 900, fill: '#3a2a2a' });
    x.fillStyle = '#ffd9a0'; for (const sx of [-1, 1]) { rr(x, sx * W * .36 - W * .09, Hh * .25, W * .18, Hh * .2, .001); }   // windows
  } });
  (S.scene || S).add(m);
  const door = winLight(S, px, Hh * .3, z - .002, W * .3, Hh * .6, '#ffcf86', 2.2); door.userData.set(1);
  const halo = glow(S, .05, '#ffcf86'); halo.position.set(px, Hh * .3, z + .003); halo.userData.set(.45);
  return { m, door, halo };
}
// stool: a round seat on one leg, top at y = top (sits behind the sitter's legs)
export function stool(S, px, z, top = .021) {
  const m = sheet({ U: S.U, w: .016, h: top + .002, x: px, y: (top + .002) / 2, z, ppm: 20000, draw: x => {
    x.translate(0, -(top + .002) / 2); x.fillStyle = '#6b4226'; x.fillRect(-.001, 0, .002, top); x.fillRect(-.005, 0, .01, .0012);
    x.fillStyle = '#8a5a3a'; rr(x, -.0065, top - .0025, .013, .0035, .0012); } });
  (S.scene || S).add(m); return m;
}
// a café table like the restaurant's (for the reflected world, which has none of its own)
export function table(S, px, z, col = '#8a5a3a', cloth = '#f3ead8') {
  const m = sheet({ U: S.U, w: .05, h: .025, x: px, y: .0125, z, draw: x => { x.translate(0, -.0125); x.fillStyle = col; x.fillRect(-.002, 0, .004, .016); x.fillRect(-.012, 0, .024, .002); x.fillStyle = cloth; rr(x, -.022, .015, .044, .004, .001); poly(x, [[-.022, .019], [.022, .019], [.024, .011], [-.024, .011]]); } });
  (S.scene || S).add(m); return m;
}
