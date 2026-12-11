// Ep. 3 props: the wet ticket (base card + a destination line that surfaces as the water dries), a light beam (additive gradient
// quad) for the door that opens on the water side, and a station chief's whistle.
import * as THREE from 'three';
import { sheet, text } from '/engine/core/paper.js';
import { rr } from '/engine/core/kit.js';

// ticket: w × h card, local origin at its centre. dest.set(k) fades the destination line in (k = 0…1); wet(k) darkens the paper.
export function ticket(S, o = {}) {
  const w = o.w ?? .014, h = o.h ?? .0085, g = new THREE.Group();
  const card = sheet({ U: S.U, w, h, ppm: o.ppm ?? 90000, shadow: false, finish: { rim: .15, under: .1 }, draw: x => {
    x.fillStyle = '#f3ead2'; rr(x, -w / 2, -h / 2, w, h, h * .08);
    x.fillStyle = '#c94a3a'; x.fillRect(-w / 2, h * .28, w, h * .22);
    text(x, 'BILHETE · きっぷ', 0, h * .39, h * .13, '"Nunito"', { weight: 900, fill: '#fff6e0' });
    text(x, 'TOMI', -w * .2, h * .1, h * .17, '"Nunito"', { weight: 900, fill: '#2a2a3a' });
    text(x, 'IDA E VOLTA  ⇄', w * .2, h * .1, h * .09, '"Nunito"', { weight: 800, fill: '#2a2a3a' });
    text(x, 'DESTINO:', -w * .33, -h * .14, h * .08, '"Nunito"', { weight: 800, fill: '#6a5a4a' });
    x.strokeStyle = 'rgba(80,60,40,.35)'; x.lineWidth = h * .01; x.setLineDash([h * .03, h * .02]); x.beginPath(); x.moveTo(-w / 2 + w * .06, -h * .3); x.lineTo(w / 2 - w * .06, -h * .3); x.stroke();
    x.setLineDash([]); x.fillStyle = 'rgba(90,120,170,.18)'; for (let k = 0; k < 7; k++) { x.beginPath(); x.ellipse(-w * .4 + k * w * .13, -h * .38 + (k % 2) * h * .05, w * .05, h * .07, 0, 0, Math.PI * 2); x.fill(); }   // water stains
  } });
  const dest = sheet({ U: S.U, w, h: h * .3, ppm: o.ppm ?? 90000, shadow: false, finish: { rim: 0, under: 0 }, draw: x => {
    text(x, 'Restaurante do Silêncio', w * .15, 0, h * .088, '"Nunito"', { weight: 900, fill: '#2f5a8a' }); } });
  dest.position.set(0, -h * .15, .0001);
  const smudge = sheet({ U: S.U, w: w * .64, h: h * .16, ppm: o.ppm ?? 90000, shadow: false, finish: { rim: 0, under: 0 }, draw: x => {
    x.fillStyle = 'rgba(70,100,150,.55)'; for (let k = 0; k < 9; k++) { x.beginPath(); x.ellipse(-w * .28 + k * w * .07, (k % 3 - 1) * h * .02, w * .045, h * .045, k, 0, Math.PI * 2); x.fill(); } } });
  smudge.position.set(w * .15, -h * .15, .0002);
  g.add(card, dest, smudge); (S.scene || S).add(g);
  for (const m of [dest, smudge]) { m.material.transparent = true; m.material.alphaTest = .02; m.material.depthWrite = false; }
  const set = (m, a) => { m.material.opacity = a; m.visible = a > .01; };
  return { g, card, w, h, dest: k => { set(dest, k); set(smudge, 1 - k); }, wet: k => { card.material.color.setScalar(1 - .25 * k); } };
}
// beam: a soft vertical shaft of light from (x, y0) to (x, y1), width w (additive, no depth write)
export function beam(S, x, y0, y1, z, w, col = '#cfe6ff') {
  const h = Math.abs(y1 - y0), c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.25, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,1)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
  const side = g.createLinearGradient(0, 0, 64, 0); side.addColorStop(0, 'rgba(0,0,0,1)'); side.addColorStop(.3, 'rgba(0,0,0,0)'); side.addColorStop(.7, 'rgba(0,0,0,0)'); side.addColorStop(1, 'rgba(0,0,0,1)');
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = side; g.fillRect(0, 0, 64, 256);
  const t = new THREE.CanvasTexture(c);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(col), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  m.position.set(x, (y0 + y1) / 2, z); if (y1 < y0) m.rotation.z = Math.PI; m.renderOrder = 11; (S.scene || S).add(m);
  m.userData.set = k => { m.material.opacity = k; m.visible = k > .005; }; m.userData.set(0);
  return m;
}
