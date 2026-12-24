// Arquitetura de cada masmorra: chão, paredes, colunas, enfeites do piso e o que existe lá embaixo, no abismo.
import * as THREE from 'three';
import { hash, vnoise, smooth, TIME, std, mesh, glow, rock, props, rockT, stoneT, plasterT, woodT, slab, tabuas, leafBall } from './art.js';
import * as Lands from './lands.js';

const T = {}, S = 768, cv = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }, once = (k, f) => () => T[k] ||= f();
const g3 = (v, a = 1) => `rgba(${v | 0},${v | 0},${v | 0},${a})`;

// ---------- pisos ----------
/** pedras irregulares encaixadas; a junta pode ter terra, musgo, geada ou brasa */
const pedras = (k, { n = 7, junta = [70, 64, 60], larg = .09, beira, vario = 44, liso = 0 }) => once(k, () => {
  const [c, g] = cv(S), im = g.createImageData(S, S), P = [], b = rockT().image, [q, h] = cv(S); h.drawImage(b, 0, 0, S, S); const R = h.getImageData(0, 0, S, S).data;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) P.push([i + .18 + hash(i, j + k.length) * .64, j + .18 + hash(j + 9, i) * .64, hash(i * 3, j * 5)]);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const X = x / S * n, Y = y / S * n, cx = X | 0, cy = Y | 0; let m1 = 9, m2 = 9, id = 0;
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const a = (cx + i + n) % n, e = (cy + j + n) % n, p = P[e * n + a], dx = p[0] - a + cx + i - X, dy = p[1] - e + cy + j - Y, d = Math.sqrt(dx * dx + dy * dy); if (d < m1) { m2 = m1; m1 = d; id = p[2]; } else if (d < m2) m2 = d; }
    const o = (y * S + x) * 4, e = m2 - m1, r = R[o] / 196, v = (222 - vario / 2 + id * vario) * (liso ? .93 + r * .07 : .55 + r * .45), f = Math.min(1, e / larg), l = e > larg && e < larg * 2.1 ? 1.1 : 1, z = beira ? Math.max(0, 1 - e / (larg * 4)) * (.35 + .65 * hash(id, 4)) : 0;
    for (let i = 0; i < 3; i++) { let w = v * l; if (z) w = w * (1 - z) + beira[i] * z; im.data[o + i] = Math.min(255, junta[i] * (1 - f) + w * f); } im.data[o + 3] = 255;
  }
  g.putImageData(im, 0, 0); return tex(c);
});
/** lajes quadradas com figuras gravadas; 'ouro' pinta as figuras */
const lajes = (k, { ouro, base = 226, junta = 70, borda = 1 }) => once(k, () => {
  const [c, g] = cv(S), q = S / 4; g.drawImage(rockT().image, 0, 0, S, S); g.fillStyle = g3(base, .74); g.fillRect(0, 0, S, S);
  const D = [
    () => { g.beginPath(); g.ellipse(0, 0, 40, 20, 0, 0, 7); g.moveTo(9, 0); g.arc(0, 0, 9, 0, 7); g.moveTo(-34, 12); g.lineTo(-46, 32); g.moveTo(4, 20); g.quadraticCurveTo(6, 44, 30, 34); },
    () => { g.beginPath(); g.ellipse(0, -20, 14, 20, 0, 0, 7); g.moveTo(0, 0); g.lineTo(0, 46); g.moveTo(-26, 8); g.lineTo(26, 8); },
    () => { g.beginPath(); g.arc(0, 0, 18, 0, 7); for (let i = 0; i < 12; i++) { const a = i * .5236; g.moveTo(Math.cos(a) * 26, Math.sin(a) * 26); g.lineTo(Math.cos(a) * 42, Math.sin(a) * 42); } },
    () => { g.beginPath(); for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) g[i ? 'lineTo' : 'moveTo'](-42 + i * 14, -22 + r * 22 + (i % 2 ? -8 : 8)); },
    () => { g.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI + Math.PI; g.moveTo(0, 30); g.quadraticCurveTo(Math.cos(a) * 24, 30 + Math.sin(a) * 26, Math.cos(a) * 44, 30 + Math.sin(a) * 60); } },
    () => { g.beginPath(); g.moveTo(-40, 24); g.quadraticCurveTo(-10, -44, 30, -22); g.quadraticCurveTo(46, -16, 40, -4); g.lineTo(26, -6); g.quadraticCurveTo(24, 26, -40, 24); g.moveTo(-8, 24); g.lineTo(-8, 42); g.moveTo(6, 22); g.lineTo(6, 42); },
  ];
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * q, y = j * q, v = hash(i + 3, j + 5); g.fillStyle = v > .5 ? g3(255, v * .16) : g3(60, .04 + v * .16); g.fillRect(x, y, q, q); g.fillStyle = g3(junta, .9); g.fillRect(x, y, q, 5); g.fillRect(x, y, 5, q); g.fillStyle = g3(255, .4); g.fillRect(x + 5, y + 5, q - 5, 3); g.fillRect(x + 5, y + 5, 3, q - 5); g.fillStyle = g3(40, .22); g.fillRect(x + 5, y + q - 7, q - 5, 7); g.fillRect(x + q - 7, y + 5, 7, q - 5); if (borda) { g.strokeStyle = ouro || g3(70, .5); g.lineWidth = 4; g.strokeRect(x + 22, y + 22, q - 44, q - 44); } if ((i * 5 + j * 3) % 4 < 2) { g.save(); g.translate(x + q / 2, y + q / 2); g.lineCap = g.lineJoin = 'round'; for (const [d, s, w] of [[2, g3(255, .5), 8], [0, ouro || g3(66, .75), 7]]) { g.save(); g.translate(d, d); g.strokeStyle = s; g.lineWidth = w; D[(i + j * 4) % 6](); g.stroke(); g.restore(); } g.restore(); } else if (v > .6) { g.strokeStyle = g3(50, .5); g.lineWidth = 3; g.beginPath(); g.moveTo(x + 8, y + q * v); g.lineTo(x + q * .4, y + q * .5); g.lineTo(x + q * .55, y + q * .7); g.lineTo(x + q - 8, y + q * (1.1 - v)); g.stroke(); } }
  return tex(c);
});
/** cristal lapidado em facetas, com quina brilhante */
const facetas = (k, { trinca = 0, tons = [['#ffffff', '#dceeff'], ['#e8f2ff', '#c4def4'], ['#f4eeff', '#d8d0f4'], ['#eafcff', '#bfe6f2']] }) => once(k, () => {
  const [c, g] = cv(S), n = 6, q = S / n, V = (i, j) => { const a = (i + n) % n, b = (j + n) % n; return [i * q + (hash(a, b + 3) - .5) * q * .62, j * q + (hash(b + 7, a) - .5) * q * .62]; }; g.fillStyle = '#e4f0fa'; g.fillRect(0, 0, S, S);
  for (let j = -1; j <= n; j++) for (let i = -1; i <= n; i++) { const A = V(i, j), B = V(i + 1, j), C = V(i + 1, j + 1), D = V(i, j + 1), a = (i + n) % n, b = (j + n) % n; for (const [k2, t] of [[0, [A, B, C]], [1, [A, C, D]]]) { const [c1, c2] = tons[(a * 3 + b * 5 + k2 * 2) % tons.length], h = hash(a + k2 * 9, b), G = g.createLinearGradient(...t[0], ...t[2 - k2]); G.addColorStop(0, h > .5 ? c1 : c2); G.addColorStop(1, h > .5 ? c2 : c1); g.fillStyle = G; g.beginPath(); t.forEach((p, m) => g[m ? 'lineTo' : 'moveTo'](...p)); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 2.5; g.stroke(); if (trinca && h > .55) { g.strokeStyle = 'rgba(70,90,190,.75)'; g.lineWidth = 4; g.beginPath(); g.moveTo(...t[0]); g.lineTo((t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3); g.lineTo(...t[1]); g.stroke(); } if (h > .8) { g.fillStyle = 'rgba(255,255,255,.5)'; const x = (t[0][0] + t[1][0]) / 2, y = (t[0][1] + t[2][1]) / 2; g.beginPath(); g.ellipse(x, y, q * .16, q * .04, -.7, 0, 7); g.fill(); } } }
  return tex(c);
});
const PISO = {
  mina: pedras('mina', { n: 8, junta: [58, 40, 30], larg: .13, vario: 60 }), raiz: pedras('musgo', { n: 7, junta: [66, 92, 44], larg: .12, beira: [128, 176, 82], vario: 48 }), hel: pedras('geada', { n: 6, junta: [70, 66, 92], larg: .07, beira: [238, 240, 255], vario: 40, liso: 1 }), gruta: pedras('gruta', { n: 8, junta: [44, 48, 62], larg: .12, beira: [120, 150, 150], vario: 56 }),
  arquivo: lajes('arquivo', {}), duat: lajes('duat', { ouro: '#ffcf62', base: 200, junta: 40 }), torre: facetas('torre', {}), vazio: facetas('vazio', { trinca: 1, tons: [['#ffffff', '#d4dcf4'], ['#e4e8fa', '#b4bee6'], ['#f0ecff', '#c8c4ec'], ['#dde8ff', '#a4b4e4']] }), casco: tabuas, palco: tabuas, mar: slab,
};

// ---------- peças ----------
const box = (w, h, d, m, x = 0, y = 0, z = 0, r) => { const o = mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z); if (r) o.rotation.set(...r); return o; }, cyl = (a, b, h, n, m, x = 0, y = 0, z = 0, r) => { const o = mesh(new THREE.CylinderGeometry(a, b, h, n), m, x, y, z); if (r) o.rotation.set(...r); return o; }, ball = (r, m, x, y, z, s = [1, 1, 1]) => { const o = mesh(new THREE.SphereGeometry(r, 12, 9), m, x, y, z); o.scale.set(...s); return o; }, toro = (R, r, m, x, y, z, rot = [0, 0, 0], a = 6.2832) => { const o = mesh(new THREE.TorusGeometry(R, r, 6, 18, a), m, x, y, z); o.rotation.set(...rot); return o; };
const LUZES = {}, brilha = c => LUZES[c] ||= new THREE.MeshBasicMaterial({ color: c }), ouro = () => std('#e0b04c', rockT()), G = (...o) => { const g = new THREE.Group(); if (o.length) g.add(...o); return g; };
/** paredão de rocha: caixa subdividida e amassada, igual nas emendas */
function rocha(w, h, d, x0, z0, k = .22, topo = .5) { const g = new THREE.BoxGeometry(w, h, d, 3, 6, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), X = x + x0, Z = z + z0, a = vnoise(X * 1.7 + 9, y * 1.5 + Z * 1.3 + 20) - .5, b = vnoise(Z * 1.7 + 31, y * 1.5 + X * 1.3) - .5; p.setXYZ(i, x + a * k * 2, y + (y > h * .45 ? (vnoise(X * .9, Z * .9 + 5) - .35) * topo * 2 : 0), z + b * k * 2); } const q = g.toNonIndexed(); q.computeVertexNormals(); return q; }
/** pano franzido */
function franzido(w, h, n, amp) { const g = new THREE.PlaneGeometry(w, h, n * 4, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(x / w * n * 6.2832) * amp * (p.getY(i) < 0 ? 1.5 : 1)); } g.computeVertexNormals(); return g; }
const cogu = (s, c) => { const g = G(cyl(.05 * s, .08 * s, .3 * s, 7, std('#f4ecd8', plasterT()), 0, .15 * s, 0)), t = mesh(new THREE.SphereGeometry(.2 * s, 12, 6, 0, 6.2832, 0, 1.5708), brilha(c), 0, .26 * s, 0, false); t.scale.y = .8; g.add(t); return g; };
const vela = (n, seed) => { const g = G(), m = std('#fff4dc', plasterT()); for (let i = 0; i < n; i++) { const h = .1 + hash(i, seed) * .2, a = i * 2.4 + seed, r = i ? .12 : 0; g.add(cyl(.045, .05, h, 8, m, Math.cos(a) * r, h / 2, Math.sin(a) * r), ball(.032, brilha('#ffd68a'), Math.cos(a) * r, h + .05, Math.sin(a) * r, [.8, 1.6, .8])); } return g; };
const lanterna = (c = '#ffcf7a') => G(box(.2, .05, .2, std('#4a3a30', rockT()), 0, .17, 0), box(.15, .24, .15, brilha(c), 0, .03, 0), box(.2, .05, .2, std('#4a3a30', rockT()), 0, -.11, 0), cyl(.012, .012, .3, 4, std('#3a2c24'), 0, .33, 0));
const mascara = (c, s, triste) => { const k = std('#241430'), g = G(ball(.24 * s, std(c, plasterT()), 0, 0, 0, [.84, 1.08, .42])); for (const e of [-1, 1]) g.add(ball(.042 * s, k, e * .085 * s, .035 * s, .092 * s, [1.3, .75, .5])); g.add(toro(.085 * s, .016 * s, k, 0, triste ? -.17 * s : -.055 * s, .09 * s, [0, 0, triste ? .47 : 3.61], 2.2)); return g; };

/** cada estilo: parede(w) desenha uma casa de parede; w = { S, x, z, h, baixa, face(f), luz, n } */
const E = {
  mina: {
    abismo: 'lava', cores: ['#2a0a08', '#8f1f08', '#ff8a24', '#ffe07a'], pedras: 1, lado: rockT,
    parede(w) {
      const p = std('#9a7a6a', rockT()), md = std('#8a5a38', woodT()), dk = std('#5e3a26', woodT());
      if (w.baixa) { w.poe(mesh(rocha(1.04, .62, 1.04, w.x, w.z, .16, .16), p, 0, .26, 0)); if (w.n > .74) w.poe(box(1.2, .09, .16, md, 0, .66, .1, [0, w.n * 5, .1])); else if (w.n < .16) w.poe(props.crystal(w.s, '#ffb35c'), 0, .5, 0, .55); return; }
      w.poe(mesh(rocha(1.08, 3.5, 1.08, w.x, w.z, .2, .55), p, 0, 1.7, 0));
      w.face((g, i) => { if (i === 0) { g.add(box(.15, 2.5, .17, md, -.42, 1.25, .1), box(.15, 2.5, .17, md, .42, 1.25, .1), box(1.2, .18, .22, dk, 0, 2.52, .1), box(.1, .6, .1, dk, -.24, 2.24, .12, [0, 0, -.8]), box(.1, .6, .1, dk, .24, 2.24, .12, [0, 0, .8])); const l = lanterna(); l.position.set(0, 2, .22); g.add(l); w.brilho(1.9, .4, '#ffb35c', 3.6, .85); } else if (i === 1) for (let k = 0; k < 6; k++) { const o = mesh(new THREE.OctahedronGeometry(.07 + hash(k, w.s) * .08), brilha(['#ffcf62', '#ff9a4a', '#ffe9a8'][k % 3]), (hash(k, w.s + 1) - .5) * .8, .7 + hash(w.s, k) * 1.8, .12, false); o.rotation.set(k, k * 2, 0); g.add(o); } });
    },
    coluna(h, s) { const a = std('#8a5a38', woodT()), b = std('#5e3a26', woodT()), g = G(box(.34, h > 2 ? 3 : h + .3, .34, a, 0, (h > 2 ? 3 : h + .3) / 2, 0), rock(.42, s, '#8a6f64')); if (h > 2) { g.add(box(1.5, .24, .34, b, 0, 3.05, 0), box(.34, .24, 1.5, b, 0, 3.2, 0)); for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.add(box(.12, .8, .12, b, x * .32, 2.66, z * .32, [z * .8, 0, -x * .8])); const l = lanterna(); l.position.set(.3, 2.2, .3); g.add(l); } return g; },
    piso(w) { if (w.meio) { const f = std('#9a8a84', rockT()), d = std('#6a4630', woodT()); for (const x of [-.3, .3]) w.poe(box(.06, .07, 1, f, x, .075, 0)); for (const z of [-.33, 0, .33]) w.poe(box(.92, .05, .14, d, 0, .03, z)); } else if (w.n > .93) w.poe(rock(.17, w.s, '#8a6f64'), .2, .02, -.1); else if (w.n < .02) w.poe(props.crystal(w.s, '#ffb35c'), .1, 0, .1, .4); },
    fundo: ['espeto', 16], cor: '#5a3426',
  },
  gruta: {
    abismo: 'fundo', cores: ['#0a1226', '#182c50', '#4a7ab0', '#bfe4ff'], pedras: 1, lado: rockT,
    parede(w) {
      const p = std('#8a8894', rockT()); if (w.baixa) { w.poe(mesh(rocha(1.04, .6, 1.04, w.x, w.z, .16, .18), p, 0, .25, 0)); if (w.n > .7) for (let i = 0; i < 3; i++) w.poe(cogu(.6 + hash(i, w.s) * .6, ['#8fe8ff', '#b8a4ff', '#ffd98a'][i]), (hash(i, w.s) - .5) * .7, .5, (hash(w.s, i) - .5) * .7); return; }
      w.poe(mesh(rocha(1.08, 3.5, 1.08, w.x, w.z, .22, .7), p, 0, 1.7, 0));
      w.face((g, i) => { if (i === 0) { for (let k = 0; k < 4; k++) { const c = cogu(.7 + hash(k, w.s) * .7, ['#8fe8ff', '#b8a4ff'][k % 2]); c.position.set((k - 1.5) * .22, .04 + hash(k, 3) * .1, .16 + hash(k, 5) * .14); g.add(c); } w.brilho(.6, .4, '#8fd8ff', 3, .7); } else if (i === 1) { g.add(box(.5, .8, .06, std('#a8a4a0', slab()), 0, 1.3, .08)); for (let k = 0; k < 3; k++) g.add(box(.34 - k * .06, .05, .04, brilha('#ffe0a0'), 0, 1.5 - k * .17, .12)); } });
    },
    coluna(h, s) { const p = std('#8a8894', rockT()), g = G(); for (let i = 0; i < 4; i++) { const q = cyl(.12 + i * .1, .24 + i * .12, .8, 9, p, (hash(i, s) - .5) * .1, 2.4 - i * .7 + .3, 0); if (h > 2 || i > 2) g.add(q); } if (h > 2) for (let i = 0; i < 3; i++) g.add(cyl(.5 - i * .14, .3 - i * .1, .5, 9, p, 0, 3.1 + i * .3, 0)); return g; },
    piso(w) { if (w.n > .95) w.poe(cogu(.7, '#8fe8ff'), .25, 0, -.2); else if (w.n < .035) { const m = std('#3a5a80', rockT()); w.poe(cyl(.4, .44, .02, 18, m, 0, .015, 0)); } else if (w.n > .88) w.poe(rock(.15, w.s, '#7a7884'), -.2, .02, .1); }, fundo: ['espeto', 14], cor: '#3a4058',
  },
  raiz: {
    abismo: 'nevoa', cores: ['#061c16', '#10493a', '#3fa878', '#c8ffb0'], pedras: 1, lado: rockT,
    parede(w) {
      const c = std('#8a6646', rockT()), d = std('#6a4a34', rockT()), Y = w.h;
      if (w.baixa) { for (let i = 0; i < 2; i++) w.poe(toro(.42, .13, i ? c : d, (i - .5) * .3, .1, (hash(i, w.s) - .5) * .4, [0, i * 1.4 + w.n * 3, 0], 3.1416)); leafBall(w.F.leaf, w.x, Y + .32, w.z, .52, ['#d8f08a', '#a4d864', '#6cba54', '#3f8c48'], w.s, 11, .6); if (w.n > .72) w.F.flor.add(w.x + .1, Y + .6, w.z + .2, .2, '#ffe08a'); return; }
      for (let i = 0; i < 3; i++) { const a = hash(i, w.s) * 6, r = i ? .3 : 0, t = .3 + hash(w.s, i) * .16; w.poe(cyl(t * .72, t * 1.2, 3.4, 9, i % 2 ? d : c, Math.cos(a) * r, 1.65, Math.sin(a) * r, [(hash(i, 3 + w.s) - .5) * .3, a, (hash(i, 7 + w.s) - .5) * .3])); }
      leafBall(w.F.leaf, w.x, Y + 3.3, w.z, .92, w.s % 2 ? ['#d8f08a', '#a4d864', '#6cba54', '#3f8c48'] : ['#b4e88c', '#78cc6c', '#46a060', '#287658'], w.s, 16, .7);
      w.face((g, i) => { g.add(toro(.34, .09, d, 0, .05, .18, [0, .4, 0], 3.1416)); if (i === 0) { for (let k = 0; k < 4; k++) { const q = cogu(.8 + hash(k, w.s) * .5, ['#a8ffb8', '#fff0a0'][k % 2]); q.position.set((k - 1.5) * .2, .7 + k * .34, .22); q.rotation.x = .5; g.add(q); } w.brilho(1.3, .5, '#8ff0a8', 3.4, .75); } else if (i === 1) for (let k = 0; k < 3; k++) g.add(cyl(.02, .03, 1.5 + hash(k, w.s), 5, std('#5f9a4c', plasterT()), (k - 1) * .26, 2.1, .24)); });
    },
    coluna(h, s) { const c = std('#8a6646', rockT()), H = h > 2 ? 3.4 : h + .4, g = G(cyl(.26, .5, H, 10, c, 0, H / 2, 0)); for (let i = 0; i < 5; i++) { const a = i * 1.26 + s; g.add(cyl(.06, .16, .8, 7, c, Math.cos(a) * .4, .14, Math.sin(a) * .4, [Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1])); } if (h <= 2) { g.add(cyl(.34, .3, .08, 12, std('#d8b48a', woodT()), 0, H, 0)); for (let i = 0; i < 3; i++) { const q = cogu(.8, '#a8ffb8'); q.position.set(Math.cos(i * 2) * .3, H * .5, Math.sin(i * 2) * .3); g.add(q); } } g.userData.copa = h > 2; return g; },
    piso(w) { const F = w.F, k = ['#8fd070', '#5fa85c', '#c4e88a']; if (vnoise(w.x * .5, w.z * .5) > .5) for (let i = 0; i < 5; i++) F.tuft.add(w.x + hash(i, w.s) - .5, w.h - .01, w.z + hash(w.s, i) - .5, .09 + hash(i, w.x) * .11, k[i % 3], [0, 1, 0], .9); if (w.n > .94) w.poe(cogu(.7 + hash(w.s) * .5, '#a8ffb8'), .22, 0, -.2); else if (w.n < .05) w.poe(toro(.4, .08, std('#7a5638', rockT()), 0, -.05, 0, [0, w.s, 0], 3.1416)); }, fundo: ['raizona', 13], cor: '#5a4430',
  },
  hel: {
    abismo: 'nevoa', cores: ['#2a2040', '#5a4674', '#b48cac', '#ffe4d0'], lado: slab,
    parede(w) {
      const p = std('#a79fbc', slab()), d = std('#857c9e', stoneT()), f = std('#4a4460', rockT());
      if (w.baixa) { if (w.n > .5) { w.poe(box(1, .14, 1, d, 0, .07, 0), 0, 0, 0); w.poe(box(.52, .62, .16, p, 0, .44, 0, [(w.n - .7) * .3, .78, 0])); w.poe(cyl(.26, .26, .16, 14, p, 0, .75, 0, [1.5708, 0, -.78]), 0, 0, 0); if (w.n > .8) w.poe(vela(3, w.s), .3, .14, .3); } else { w.poe(box(1, .3, 1, p, 0, .15, 0)); for (let i = 0; i < 4; i++) w.poe(cyl(.03, .03, .62, 5, f, -.36 + i * .24, .55, 0)), w.poe(mesh(new THREE.ConeGeometry(.06, .16, 5), f, -.36 + i * .24, .93, 0)); w.poe(box(1, .05, .05, f, 0, .74, 0)); } return; }
      const h = 2.7 + (w.s % 4) * .28; w.poe(box(1, h, 1, p, 0, h / 2, 0)); w.poe(box(1.12, .4, 1.12, d, 0, .2, 0)); w.poe(box(1.14, .16, 1.14, d, 0, h - .3, 0)); if (w.s % 2) w.poe(mesh(new THREE.ConeGeometry(.42, .9, 4).rotateY(.7854), d, 0, h + .42, 0));
      w.face((g, i) => { if (i === 0) { const k = std('#2a2238'); g.add(box(.52, 1, .06, k, 0, 1.15, .02), cyl(.26, .26, .06, 16, k, 0, 1.65, .02, [1.5708, 0, 0]), toro(.29, .05, d, 0, 1.65, .05, [0, 0, 0], 3.1416), box(.07, 1, .1, d, -.29, 1.15, .05), box(.07, 1, .1, d, .29, 1.15, .05), box(.72, .1, .26, d, 0, .66, .08)); const v = vela(4, w.s); v.position.set(-.12, .7, .1); g.add(v); g.add(ball(.13, std('#f0e8dc', plasterT()), .13, .84, .1, [.9, 1, .9]), ball(.03, k, .09, .85, .21), ball(.03, k, .17, .85, .21)); w.brilho(1.1, .5, '#ffb890', 3.4, .85); } else if (i === 1) for (let k = 0; k < 3; k++) g.add(toro(.09, .025, f, 0, 2.2 - k * .2, .06, [0, k % 2 * 1.57, 0]), k === 2 ? toro(.13, .03, f, 0, 1.5, .06) : G()); else for (let k = 0; k < 5; k++) g.add(mesh(new THREE.ConeGeometry(.05, .3 + hash(k, w.s) * .3, 5).rotateX(3.1416), std('#e8f0ff', plasterT()), -.4 + k * .2, h - .5, .08)); });
    },
    coluna(h, s) { const p = std('#b4acc8', slab()), d = std('#857c9e', stoneT()), H = h > 2 ? 2.8 : h, g = G(box(.9, .24, .9, d, 0, .12, 0), box(.7, .16, .7, p, 0, .32, 0)); for (let i = 0; i < 4; i++) g.add(cyl(.17, .17, H, 10, p, (i % 2 - .5) * .34, .4 + H / 2, ((i >> 1) - .5) * .34)); if (h > 2) { g.add(box(.86, .24, .86, d, 0, H + .5, 0), mesh(new THREE.ConeGeometry(.4, .9, 4).rotateY(.7854), d, 0, H + 1.05, 0)); const v = vela(3, s); v.position.set(.3, .4, .3); g.add(v); } else { const r = rock(.3, s, '#9a8fae'); r.position.y = H + .4; g.add(r); } return g; },
    piso(w) { if (w.n > .955) w.poe(vela(3 + w.s % 3, w.s), .25, 0, -.25); else if (w.n < .03) { const b = std('#efe6dc', plasterT()); w.poe(cyl(.03, .03, .4, 6, b, 0, .04, 0, [0, w.s, 1.57])); w.poe(cyl(.03, .03, .34, 6, b, .1, .04, .12, [0, w.s + 1, 1.57])); } }, fundo: ['tumulo', 14], cor: '#6a5f88',
  },
  arquivo: {
    abismo: 'areia', cores: ['#3a1f38', '#7a4456', '#d08a5c', '#ffe0a0'], lado: slab,
    parede(w) {
      const p = std('#f0cf9a', slab()), m = std('#a86a3c', woodT()), d = std('#7a4a2c', woodT()), L = ['#b8443a', '#2f8fa8', '#e0a83c', '#5f8f4c', '#8a5a9a', '#e8dcc0'];
      if (w.baixa) { w.poe(box(1, .5, 1, p, 0, .25, 0)); w.poe(box(1.06, .1, 1.06, std('#f6dcae', plasterT()), 0, .53, 0)); if (w.n > .55) for (let i = 0; i < 4; i++) w.poe(cyl(.06, .06, .5, 9, std(i % 2 ? '#fff0d0' : '#f0d8a8', plasterT()), (i % 2) * .1 - .05, .64 + (i >> 1) * .11, (i % 2 - .5) * .14, [1.57, 0, w.n * 3])); else if (w.n < .2) for (let i = 0; i < 3; i++) w.poe(box(.4 - i * .05, .1, .3, std(L[(w.s + i) % 6], plasterT()), 0, .63 + i * .1, 0, [0, i * .5 + w.n * 9, 0])); return; }
      w.poe(box(1, 3.1, 1, p, 0, 1.55, 0)); w.poe(box(1.14, .3, 1.14, p, 0, .15, 0)); w.poe(box(1.2, .24, 1.2, std('#f6dcae', plasterT()), 0, 3.15, 0)); w.poe(box(1.16, .08, 1.16, ouro(), 0, 2.94, 0));
      w.face((g, i) => { if (i < 2) { g.add(box(.94, 2.4, .1, d, 0, 1.55, .02)); for (let r = 0; r < 4; r++) { const y = .5 + r * .58; g.add(box(.94, .06, .3, m, 0, y, .1)); let x = -.4; for (let k = 0; x < .36; k++) { const v = hash(k + r * 7, w.s), a = .06 + v * .06, H = .3 + hash(w.s, k + r) * .16; if (v > .1) (r + w.s) % 3 ? g.add(box(a, H, .2, std(L[(k * 5 + r + w.s) % 6], plasterT()), x + a / 2, y + .03 + H / 2, .1)) : g.add(cyl(.055, .055, .24, 8, std('#fff0d0', plasterT()), x + .06, y + .09 + (k % 2) * .1, .12, [1.57, 0, 0])); x += (r + w.s) % 3 ? a + .012 : .115; } } for (const s of [-1, 1]) g.add(box(.07, 2.5, .32, m, s * .47, 1.55, .1)); if (i === 0) { const l = lanterna('#ffe0a0'); l.position.set(0, 2.72, .4); g.add(l); w.brilho(2, .5, '#ffc870', 3.6, .75); } } else { g.add(box(.6, 1.5, .05, std('#c9433a', plasterT()), 0, 1.7, .03), box(.7, .07, .1, ouro(), 0, 2.47, .04), toro(.15, .03, ouro(), 0, 1.85, .07), box(.6, .06, .06, ouro(), 0, .98, .04)); } });
    },
    coluna: h => Lands.lotus(h),
    piso(w) { if (w.meio) return; if (w.n > .95) for (let i = 0; i < 2; i++) w.poe(cyl(.05, .05, .4, 8, std('#fff0d0', plasterT()), i * .1, .05, i * .13, [1.57, 0, w.s + i])); else if (w.n > .92) w.poe(box(.36, .09, .26, std(['#b8443a', '#2f8fa8', '#5f8f4c'][w.s % 3], plasterT()), 0, .05, 0, [0, w.s, 0])); else if (w.n < .03) w.poe(ball(.42, std('#f4d9a0', plasterT()), 0, -.04, 0, [1.2, .3, 1])); }, fundo: ['ruina', 12], cor: '#c99a6a',
  },
  duat: {
    abismo: 'estrelas', cores: ['#050720', '#2a1f6a', '#8a5ac0', '#ffe0a0'], lado: slab,
    parede(w) {
      const p = std('#5a62b0', slab()), d = std('#3a3f86', stoneT()), a = std('#2f9fb8', plasterT());
      if (w.baixa) { w.poe(box(1, .46, 1, p, 0, .23, 0)); w.poe(box(1.06, .09, 1.06, ouro(), 0, .48, 0)); if (w.n > .72) { w.poe(cyl(.24, .12, .18, 14, ouro(), 0, .62, 0)); w.poe(ball(.12, brilha('#ffcf7a'), 0, .74, 0, [1, 1.5, 1])); } return; }
      w.poe(box(1, 3, 1, p, 0, 1.5, 0)); w.poe(box(1.12, .34, 1.12, d, 0, .17, 0)); w.poe(box(1.12, .1, 1.12, ouro(), 0, .39, 0)); w.poe(box(1.2, .26, 1.2, d, 0, 3.1, 0)); w.poe(box(1.16, .08, 1.16, ouro(), 0, 2.92, 0)); if (w.s % 2) w.poe(mesh(new THREE.ConeGeometry(.36, .5, 4).rotateY(.7854), ouro(), 0, 3.48, 0));
      w.face((g, i) => { if (i === 0) { g.add(box(.56, 1.4, .06, brilha('#241c5a'), 0, 1.4, .02), box(.68, .08, .12, ouro(), 0, 2.14, .05), box(.06, 1.44, .1, ouro(), -.31, 1.4, .04), box(.06, 1.44, .1, ouro(), .31, 1.4, .04)); const k = std('#1a1a34', rockT()); g.add(box(.3, .16, .2, ouro(), 0, .78, .1), ball(.13, k, 0, 1.02, .12, [1, 1.5, .8]), ball(.1, k, 0, 1.34, .12, [.8, 1, 1]), mesh(new THREE.ConeGeometry(.045, .22, 5), k, -.05, 1.52, .1), mesh(new THREE.ConeGeometry(.045, .22, 5), k, .05, 1.52, .1), toro(.11, .022, ouro(), 0, 1.2, .14, [1.3, 0, 0])); w.brilho(1.3, .5, '#ffcf6a', 3.4, .8); } else if (i === 1) { g.add(toro(.2, .035, ouro(), 0, 1.9, .05), ball(.13, brilha('#ffe6a0'), 0, 1.9, .04, [1, 1, .4])); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) g.add(box(.3 - k * .05, .05, .04, k % 2 ? a : ouro(), s * (.3 - k * .02), 1.98 - k * .09, .05, [0, 0, s * (.2 + k * .16)])); for (let k = 0; k < 3; k++) g.add(box(.5, .04, .04, ouro(), 0, 1.3 - k * .2, .03)); } else for (let k = 0; k < 7; k++) g.add(ball(.022 + hash(k, w.s) * .02, brilha('#ffe9b0'), (hash(k, w.s) - .5) * .8, .8 + hash(w.s, k) * 1.8, .02)); });
    },
    coluna(h) { const p = std('#4a52a0', slab()), H = h > 2 ? 3 : h, g = G(cyl(.5, .56, .24, 18, std('#3a3f86', stoneT()), 0, .12, 0)); for (let i = 0; i < 4; i++) g.add(cyl(.31, .33, H / 4 - .05, 16, p, 0, .24 + (i + .5) * H / 4, 0), cyl(.355, .355, .07, 16, i % 2 ? std('#2f9fb8', plasterT()) : ouro(), 0, .24 + (i + 1) * H / 4, 0)); if (h > 2) g.add(cyl(.62, .32, .5, 16, ouro(), 0, H + .5, 0), box(1, .18, 1, std('#3a3f86', stoneT()), 0, H + .84, 0), ball(.14, brilha('#ffe0a0'), 0, H + 1.05, 0)); return g; },
    piso(w) { if (w.n > .965) w.poe(vela(3, w.s), .25, 0, .2); }, fundo: ['pirambide', 9], cor: '#4a3f8a',
  },
  torre: {
    abismo: 'nuvens', cores: ['#5a9ad8', '#a4d0f0', '#ffffff', '#ffe6d4'], lado: PISO.torre,
    parede(w) { const c = ['#a8ecff', '#d0c4ff', '#ffd4ea'][w.s % 3]; w.poe(box(1, w.baixa ? .3 : .5, 1, std('#c8e8f8', PISO.torre()), 0, w.baixa ? .15 : .25, 0)); const q = props.crystal(w.s, c); w.poe(q, 0, w.baixa ? .26 : .4, 0, w.baixa ? .75 : 2.6); if (!w.baixa) w.face((g, i) => { if (!i) w.brilho(1.4, .4, c, 3, .6); }); },
    coluna(h, s) { const m = std('#e8f8ff', PISO.torre()), H = h > 2 ? 3 : h, g = G(cyl(.5, .56, .2, 6, m, 0, .1, 0), cyl(.26, .34, H, 6, m, 0, .2 + H / 2, 0)); if (h > 2) { g.add(cyl(.5, .28, .3, 6, m, 0, H + .3, 0)); const o = mesh(new THREE.OctahedronGeometry(.34), new THREE.MeshLambertMaterial({ color: '#bfeaff', emissive: '#6fc4f0', emissiveIntensity: .6 }), 0, H + .95, 0); o.scale.y = 1.5; g.add(o); } else { const q = props.crystal(s, '#a8ecff'); q.position.y = H + .1; g.add(q); } return g; },
    piso(w) { if (w.beira && w.n > .72) w.poe(props.crystal(w.s, ['#a8ecff', '#d0c4ff', '#ffd4ea'][w.s % 3]), w.bx * .38, -.06, w.bz * .38, .5 + hash(w.s) * .4); }, pinga: 1, fundo: ['ilhaV', 12], cor: '#a8d4ee',
  },
  casco: {
    abismo: 'fundo', cores: ['#021418', '#0a3a40', '#2f8f88', '#c8ffe8'], lado: tabuas, prancha: 1,
    parede(w) {
      const m = std('#a87850', tabuas()), d = std('#5e3e2a', woodT()), a = ['#8a6248', '#a87850'][w.s % 2];
      if (w.baixa) { if (w.n > .6) { const b = props.barrel(); w.poe(b, -.2, 0, -.15, 1.05); w.poe(props.barrel(), .24, 0, .2, .85); } else if (w.n > .28) { w.poe(props.crate(), 0, 0, 0, 1.35); if (w.n > .45) w.poe(props.crate(), .05, .68, 0, .8); } else { w.poe(box(1, .5, 1, m, 0, .25, 0)); w.poe(toro(.24, .07, std('#d8c090', plasterT()), 0, .56, 0, [1.57, 0, 0])); w.poe(toro(.2, .07, std('#c8ac78', plasterT()), .02, .66, 0, [1.57, 0, 0])); } return; }
      w.poe(box(.98, 3, .98, std(a, tabuas()), 0, 1.5, 0)); w.poe(box(1.12, .2, 1.12, d, 0, 3.06, 0)); w.poe(box(1.08, .22, 1.08, d, 0, .11, 0)); w.poe(box(.2, 3.5, .2, d, .5, 1.7, .5)); if (w.s % 3 === 0) w.poe(ball(.13, ouro(), .5, 3.52, .5));
      w.face((g, i) => { if (i === 0) { g.add(cyl(.3, .3, .1, 20, ouro(), 0, 1.75, .04, [1.57, 0, 0]), cyl(.22, .22, .12, 20, brilha('#a8fff0'), 0, 1.75, .04, [1.57, 0, 0]), box(.44, .03, .14, ouro(), 0, 1.75, .04), box(.03, .44, .14, ouro(), 0, 1.75, .04)); w.brilho(1.75, .45, '#7fe8d0', 3.4, .75); } else if (i === 1) { const k = w.s % 3; if (k === 0) { const f = std('#6a7a80', rockT()); g.add(box(.08, 1, .08, f, 0, 1.6, .1), toro(.09, .025, f, 0, 2.18, .1), box(.44, .07, .08, f, 0, 1.96, .1), toro(.32, .05, f, 0, 1.42, .1, [0, 0, 3.1416], 3.1416)); } else if (k === 1) { g.add(toro(.28, .09, std('#fff4e4', plasterT()), 0, 1.7, .1)); for (let q = 0; q < 4; q++) { const t = toro(.28, .096, std('#d8483c', plasterT()), 0, 1.7, .1, [0, 0, q * 1.5708 + .55], .5); g.add(t); } } else { const r = std('#c8ac78', plasterT()); for (let q = 0; q < 5; q++) g.add(box(.02, 1.5, .02, r, -.36 + q * .18, 1.7, .08, [0, 0, .5]), box(.02, 1.5, .02, r, -.36 + q * .18, 1.7, .1, [0, 0, -.5])); } } else { for (let k = 0; k < 4; k++) w.F.kelp.add(w.x + w.fx * .56 + (w.fz ? (k - 1.5) * .2 : .04), w.h, w.z + w.fz * .56 + (w.fx ? (k - 1.5) * .2 : .04), .4 + hash(k, w.s) * .5, ['#3fa08a', '#2f8a7e', '#7bc0a0'][k % 3], [0, 1, 0], 1, 0, .5); } });
    },
    coluna(h, s) { const m = std('#8a6248', woodT()), d = std('#c8ac78', plasterT()), H = h > 2 ? 4.2 : h + .3, g = G(cyl(.2, .27, H, 12, m, 0, H / 2, 0), box(.72, .16, .72, std('#5e3e2a', woodT()), 0, .08, 0)); for (let i = 0; i < 4; i++) g.add(toro(.26, .035, d, 0, .8 + i * .08, 0, [1.57, 0, 0])); if (h > 2) { g.add(cyl(.07, .07, 2.2, 7, m, 0, 3.2, 0, [1.57, 0, .78])); const l = lanterna(); l.position.set(.36, 2.3, .36); g.add(l, box(.5, .05, .05, std('#4a3a30'), .2, 2.66, .2, [0, -.78, 0])); } return g; },
    piso(w) { if (w.n > .95) { w.poe(cyl(.42, .46, .015, 20, std('#5fa8a4', plasterT()), 0, .012, 0), 0, 0, 0); } else if (w.n < .035) { const e = std(['#ff9a6a', '#ffcf7a'][w.s % 2], plasterT()); for (let i = 0; i < 5; i++) w.poe(cyl(.02, .07, .2, 5, e, Math.cos(i * 1.257) * .1, .04, Math.sin(i * 1.257) * .1, [1.4 * Math.sin(i * 1.257), 0, -1.4 * Math.cos(i * 1.257)])); } else if (w.n > .925) w.poe(toro(.2, .05, std('#d8c090', plasterT()), 0, .05, 0, [1.57, 0, 0])); else if (w.beira && w.n > .5) for (let k = 0; k < 3; k++) w.F.kelp.add(w.x + w.bx * .4 + (hash(k, w.s) - .5) * .5, w.h, w.z + w.bz * .4 + (hash(w.s, k) - .5) * .5, .25 + hash(k) * .3, '#3fa08a', [0, 1, 0], 1, 0, .5); }, fundo: ['costela', 12], cor: '#4a3426',
  },
  palco: {
    abismo: 'palco', cores: ['#0a0410', '#2a0c24', '#7a2440', '#ffcf7a'], lado: tabuas, prancha: 1,
    parede(w) {
      const d = std('#5a2430', woodT()), c = std('#c23a4e', plasterT(), undefined), e = std('#8f2036', plasterT());
      if (w.baixa) { if (w.n > .62) { w.poe(box(1, .3, 1, d, 0, .15, 0)); w.poe(box(1.04, .06, 1.04, ouro(), 0, .32, 0)); w.poe(ball(.24, brilha('#ffe6a8'), 0, .42, 0, [1, .8, 1])); } else if (w.n > .3) { w.poe(cyl(.2, .24, .06, 14, ouro(), -.32, .03, 0)); w.poe(cyl(.045, .045, .8, 8, ouro(), -.32, .42, 0)); w.poe(ball(.09, ouro(), -.32, .86, 0)); w.poe(cyl(.045, .045, .8, 8, ouro(), .32, .42, 0)); w.poe(ball(.09, ouro(), .32, .86, 0)); w.poe(toro(.32, .05, c, 0, .78, 0, [0, 0, 3.1416], 3.1416)); } else { w.poe(props.crate(), 0, 0, 0, 1.3); w.poe(mascara('#fff4ea', 1.3, w.s % 2), .1, .84, .2, 1); } return; }
      w.poe(box(.9, 3.3, .9, d, 0, 1.65, 0)); w.poe(box(1.16, .22, 1.16, ouro(), 0, 3.36, 0)); w.poe(box(1.12, .16, 1.12, d, 0, .08, 0));
      w.face((g, i) => { const F = w.s % 2 ? c : e, m = mesh(franzido(1.04, 3.1, 4, .055), F, 0, 1.68, .13); g.add(m, mesh(franzido(1.04, .5, 4, .05), std('#e0b04c', plasterT()), 0, 3.02, .2), box(1.04, .07, .1, ouro(), 0, .18, .14)); if (i === 0) { const q = mascara('#fff4ea', 1.9, w.s % 2); q.position.set(0, 1.95, .28); g.add(q); w.brilho(1.95, .7, '#ffcf7a', 3, .7); } else if (i === 1) { g.add(box(.62, .92, .08, ouro(), 0, 1.7, .2), box(.5, .8, .1, std(['#4f8fb0', '#5fa06a', '#8a6fb8'][w.s % 3], plasterT()), 0, 1.7, .21)); for (let k = 0; k < 10; k++) g.add(ball(.04, brilha('#fff0c0'), k < 5 ? -.31 + k * .155 : (k % 2 ? -.31 : .31), k < 5 ? 2.18 : 1.4 + (k >> 1) * .15 - .2, .25)); } });
    },
    coluna(h) { const m = std('#f0e0d4', slab()), H = h > 2 ? 3 : h, g = G(box(.86, .2, .86, ouro(), 0, .1, 0), cyl(.34, .4, .18, 18, m, 0, .28, 0), cyl(.27, .3, H, 18, m, 0, .36 + H / 2, 0)); for (let i = 0; i < H * 7; i++) { const a = i * .55; g.add(ball(.05, ouro(), Math.cos(a) * .3, .44 + i / 7, Math.sin(a) * .3)); } if (h > 2) { g.add(cyl(.46, .28, .3, 18, ouro(), 0, H + .5, 0), box(.9, .16, .9, ouro(), 0, H + .72, 0)); const k = mascara('#fff4ea', 1.5, 0); k.position.set(.3, 2.5, .3); k.rotation.y = .7854; g.add(k); } return g; },
    piso(w) { if (w.meio) { w.poe(box(1.02, .02, 1, std('#b02a44', plasterT()), 0, .012, 0)); for (const x of [-.46, .46]) w.poe(box(.07, .026, 1, ouro(), x, .013, 0)); } else if (w.n > .9) for (let i = 0; i < 5; i++) w.poe(box(.08, .012, .05, std(['#ffd35e', '#ff9ab0', '#8fd8ff', '#ffffff'][i % 4], plasterT()), (hash(i, w.s) - .5) * .8, .012, (hash(w.s, i) - .5) * .8, [0, i * 2, 0])); }, fundo: ['plateia', 22], cor: '#7a1c30',
  },
  mar: {
    abismo: 'fundo', cores: ['#041638', '#0c3a78', '#2f86c0', '#bff0ff'], pedras: 1, lado: slab, velha: 1,
    piso(w) { if (w.beira && w.n > .62) w.poe(props.coral(['#ff8296', '#ffb35c', '#b98cff'][w.s % 3], w.s), w.bx * .36, -.04, w.bz * .36, .6 + hash(w.s) * .4); else if (w.beira && w.n < .4) for (let k = 0; k < 4; k++) w.F.kelp.add(w.x + w.bx * .38 + (hash(k, w.s) - .5) * .6, w.h - .02, w.z + w.bz * .38 + (hash(w.s, k) - .5) * .6, .3 + hash(k) * .4, ['#3fc0a8', '#2f8fae', '#7bd0a0'][k % 3], [0, 1, 0], 1, 0, .5); else if (w.n > .97) { const e = std(['#ff9a6a', '#ffcf7a', '#ff8ab0'][w.s % 3], plasterT()); for (let i = 0; i < 5; i++) w.poe(cyl(.02, .07, .2, 5, e, Math.cos(i * 1.257) * .1, .04, Math.sin(i * 1.257) * .1, [1.4 * Math.sin(i * 1.257), 0, -1.4 * Math.cos(i * 1.257)])); } }, fundo: ['coluna', 12], cor: '#3a5a94',
  },
  vazio: {
    abismo: 'estrelas', cores: ['#02030c', '#101a48', '#4a5fc0', '#ffffff'], lado: PISO.vazio,
    parede(w) { const m = std('#e4e8fa', PISO.vazio()), h = w.baixa ? .5 : 1.6 + hash(w.s) * 2; w.poe(box(.96, h, .96, m, 0, h / 2, 0, [0, (w.n - .5) * .2, 0])); if (w.n > .5) w.poe(box(.4, .4, .4, m, .1, h + .55, 0, [w.n * 5, w.n * 9, 0])); },
    coluna(h, s) { const m = std('#f0f2ff', PISO.vazio()), g = G(box(.8, .2, .8, m, 0, .1, 0)); for (let i = 0; i < (h > 2 ? 5 : 2); i++) g.add(cyl(.27, .27, .44, 10, m, (hash(i, s) - .5) * i * .09, .46 + i * .62, (hash(s, i) - .5) * i * .09, [(hash(i, s + 1) - .5) * i * .12, i, (hash(i, s + 2) - .5) * i * .12])); return g; },
    piso(w) { if (w.beira && w.n > .68) w.poe(box(.34, .2, .34, std('#dfe4f8', PISO.vazio()), 0, 0, 0, [w.n * 7, w.n * 11, w.n]), w.bx * .75, -.25 - hash(w.s) * .8, w.bz * .75); }, pinga: 1, fundo: ['ilhaV', 12], cor: '#6a78c0',
  },
};
export const estiloDe = d => d.world || d.sea ? null : E[d.estilo || d.biome] || null, pisoDe = d => PISO[d.estilo || d.biome] || slab;

/** monta uma casa de parede no estilo do lugar; devolve falso quando o estilo usa a parede antiga */
export function parede(F, e, t, x, z) {
  if (!e.parede) return false; const ok = (a, b) => { const q = F.at(a, b); return q && !q.prop; }, baixa = ok(x - 1, z) || ok(x, z - 1) || ok(x - 1, z - 1), n = hash(x * 1.7 + 3, z * 2.3 + 1), s = x * 13 + z * 7, cx = x + .5, cz = z + .5;
  const w = { F, x: cx, z: cz, h: t.h, baixa: !!baixa, n, s, poe(o, X = 0, Y = 0, Z = 0, k = 1) { const g = new THREE.Group(); g.add(o); if (k !== 1) o.scale.multiplyScalar(k); g.position.set(cx + X, t.h + Y, cz + Z); F.stat.add(g); }, brilho(y, d, c, r, k) { const X = cx + w.fx * (.5 + d), Z = cz + w.fz * (.5 + d), g = glow(c, 2.6, .42); g.position.set(X, t.h + y, Z); F.scene.add(g); F.lit(X + w.fx * .4, t.h + y - .3, Z + w.fz * .4, c, r, k, .03); },
    face(f) { for (const [fx, fz, r] of [[1, 0, Math.PI / 2], [0, 1, 0]]) { if (!ok(x + fx, z + fz)) continue; w.fx = fx; w.fz = fz; const g = new THREE.Group(); f(g, (x + z) % 4 === 0 ? 0 : (x + z) % 4 === 2 ? 1 : 2); g.position.set(cx + fx * .5, t.h, cz + fz * .5); g.rotation.y = r; F.stat.add(g); } } };
  e.parede(w); return true;
}
export function piso(F, e, t, x, z) {
  if (!e.piso) return; const cx = x + .5, cz = z + .5, at = F.at, v = (a, b) => !at(x + a, z + b), bx = v(1, 0) ? 1 : v(-1, 0) ? -1 : 0, bz = v(0, 1) ? 1 : v(0, -1) ? -1 : 0;
  e.piso({ F, x: cx, z: cz, h: t.h, n: hash(x * 2.1 + 5, z * 1.3 + 9), s: x * 13 + z * 7, meio: x === 14 && !!at(13, z) && !!at(15, z), beira: !!(bx || bz), bx, bz, poe(o, X = 0, Y = 0, Z = 0, k = 1) { const g = new THREE.Group(); g.add(o); if (k !== 1) o.scale.multiplyScalar(k); g.position.set(cx + X, t.h + Y, cz + Z); F.stat.add(g); } });
}
/** coisas grandes fora do caminho, subindo do abismo */
const FUNDO = {
  espeto(g, s, c) { const m = std(c, rockT()); for (let i = 0; i < 3; i++) { const h = 3 + hash(i, s) * 4, r = .5 + hash(s, i) * .6; g.add(mesh(new THREE.ConeGeometry(r, h, 7), m, (i - 1) * .9, h / 2 - 1, (hash(i, s + 3) - .5) * 1.4)); } },
  raizona(g, s, c) { const m = std(c, rockT()); for (let i = 0; i < 2; i++) { const a = hash(i, s) * 6; g.add(toro(2.2 + hash(s, i), .34 + hash(i, s) * .24, m, 0, .4, i * .8, [0, a, .3], 3.4)); } const q = cogu(3, '#a8ffb8'); q.position.set(.5, 1.6, 1.6); g.add(q); },
  tumulo(g, s, c) { const m = std(c, slab()), d = std('#4a4060', rockT()); g.add(rock(1.3, s, c)); g.add(cyl(.05, .12, 3, 6, d, .2, 1.9, 0, [0, 0, .1])); for (let i = 0; i < 5; i++) g.add(cyl(.02, .06, 1.3, 5, d, (i % 2 ? .45 : -.4), 2.2 + i * .28, 0, [i * .3 - .5, 0, i % 2 ? -.9 : .9])); g.add(box(.5, .8, .16, m, -.7, .8, .5, [0, .5, .15])); },
  ruina(g, s, c) { const p = Lands.lotus(s % 2 ? 3 : 1.4); p.position.y = -.4; g.add(p, rock(1.1, s, c)); p.rotation.z = (hash(s) - .5) * .5; },
  pirambide(g, s, c) { const m = std(c, slab()); const q = mesh(new THREE.ConeGeometry(1.4, 1.7, 4).rotateY(.7854), m, 0, 1, 0), r = mesh(new THREE.ConeGeometry(1.4, 1, 4).rotateY(.7854).rotateX(3.1416), m, 0, -.36, 0); g.add(q, r, mesh(new THREE.ConeGeometry(.42, .5, 4).rotateY(.7854), ouro(), 0, 1.62, 0)); g.userData.boia = 1; },
  ilhaV(g, s, c) { const m = std(c, PISO.torre()); g.add(mesh(new THREE.ConeGeometry(1, 2, 6).rotateX(3.1416), m, 0, -.5, 0), cyl(1, 1, .2, 6, std('#e8f4ff', PISO.torre()), 0, .55, 0)); const q = props.crystal(s, ['#a8ecff', '#d0c4ff', '#ffd4ea'][s % 3]); q.scale.setScalar(1.5); q.position.y = .6; g.add(q); g.userData.boia = 1; },
  costela(g, s, c) { const m = std(c, woodT()); for (let i = 0; i < 3; i++) g.add(toro(2.4, .17, m, i * .9 - .9, 1, 0, [0, 1.57, 1.4], 1.9)); g.add(box(3, .3, .3, m, 0, -1.2, 0)); },
  coluna(g, s, c) { const p = props.pillar(s % 2 ? 3.6 : 1.4); p.scale.setScalar(1.2); p.rotation.z = (hash(s) - .5) * .4; g.add(p, rock(1.2, s, c)); },
  plateia(g, s) { const v = std('#a02038', plasterT()), d = std('#4a1420', woodT()); for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .95; g.add(box(.8, .2, .6, v, x, .5, 0), box(.8, .9, .18, v, x, .95, -.3), cyl(.4, .4, .18, 14, v, x, 1.36, -.3, [1.57, 0, 0]), box(.1, .5, .6, d, x - .45, .6, 0)); if (hash(i, s) > .35) { const m = mascara('#fff4ea', 1.25, hash(s, i) > .5); m.position.set(x, 1.36 + hash(i, s) * .1, .06); g.add(m, mesh(new THREE.ConeGeometry(.36, 1, 10), std('#24122e', plasterT()), x, .9, -.06)); } } g.add(box(.1, .5, .6, d, 1.88, .6, 0), box(4.2, .24, 1.3, d, 0, .2, 0)); },
};
export function fundo(F, e) {
  const [k, n] = e.fundo || [], W = F.W, H = F.H, at = F.at; if (!k) return; let f = 0; const livre = (x, z, r) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (at(x + i, z + j)) return false; return true; }, L = [];
  for (let i = 0; i < 600 && f < n * Math.max(1, H / 34); i++) { const x = -5 + hash(i, 3) * (W + 10) | 0, z = -4 + hash(i, 5) * (H + 9) | 0; if (!livre(x, z, k === 'plateia' ? 2 : 1 + i % 2) || L.some(q => Math.hypot(q[0] - x, q[1] - z) < 4.4)) continue; L.push([x, z]); f++; const g = new THREE.Group(), y = -3.4 - hash(i, 7) * 1.6; FUNDO[k](g, i, e.cor); g.position.set(x + .5, y, z + .5); g.rotation.y = k === 'plateia' ? Math.PI / 4 : hash(i) * 6; if (g.userData.boia) { g.position.y = y + 1.4; } F.stat.add(g); }
}

// ---------- abismo ----------
const MODO = { lava: 0, nevoa: 1, estrelas: 2, nuvens: 3, fundo: 4, areia: 5, palco: 6 };
/** o plano que se vê muito abaixo do caminho; anda mais devagar que o chão, para parecer longe */
export function abismo(e, W, H) {
  const m = new THREE.ShaderMaterial({ uniforms: { uT: TIME, ...Object.fromEntries(['a', 'b', 'c', 'd'].map((k, i) => [k, { value: new THREE.Color(e.cores[i]) }])) }, defines: { M: MODO[e.abismo] },
    vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `uniform float uT;uniform vec3 a,b,c,d;varying vec3 w;
    vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
    float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i).x,h2(i+vec2(1,0)).x,f.x),mix(h2(i+vec2(0,1)).x,h2(i+vec2(1,1)).x,f.x),f.y);}
    float fb(vec2 p){float s=0.,k=.5;for(int i=0;i<4;i++){s+=ns(p)*k;p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;k*=.5;}return s/.94;}
    float est(vec2 p,float n){vec2 i=floor(p),f=fract(p)-.5,r=h2(i);vec2 o=f-(r-.5)*.7;float l=length(o),t=.55+.45*sin(uT*(1.+r.x*2.5)+r.y*40.);return step(n,r.y)*t*(smoothstep(.09,.0,l)+.55*max(0.,1.-abs(o.x)*34.)*max(0.,1.-abs(o.y)*3.2)+.55*max(0.,1.-abs(o.y)*34.)*max(0.,1.-abs(o.x)*3.2));}
    void main(){vec2 q=w.xz-cameraPosition.xz*.3;vec3 k=a;
    #if M==0
    vec2 v=q*.2+vec2(fb(q*.13+uT*.03),fb(q*.13-uT*.025))*1.6;float f=fb(v),r=abs(f-.5)*2.;k=mix(b,a,smoothstep(.0,.42,r));k=mix(k,c,smoothstep(.17,.03,r));k+=d*smoothstep(.055,.0,r)*.9;k*=.86+.2*sin(uT*.8+f*9.);
    #elif M==1
    float f=fb(q*.1+vec2(uT*.03,uT*.012)),g=fb(q*.21-vec2(uT*.022,-uT*.03)+f*1.4);k=mix(a,b,smoothstep(.2,.7,f));k=mix(k,c,smoothstep(.42,.86,g)*.72);k+=d*est(q*.5+vec2(uT*.05,sin(uT*.2)*.3),.82)*.5;
    #elif M==2
    float f=fb(q*.07+uT*.004),g=fb(q*.13+f*2.2-uT*.006);k=mix(a,b,smoothstep(.36,.76,f));k=mix(k,c,smoothstep(.5,.86,g)*smoothstep(.4,.7,f)*.85);vec2 e=w.xz;k+=d*est((e-cameraPosition.xz*.18)*.9,.55)*.9+vec3(1.)*est((e-cameraPosition.xz*.5)*.48+9.,.72)+d*est((e-cameraPosition.xz*.1)*1.9+4.,.4)*.4;
    #elif M==3
    float f=fb(q*.12+vec2(uT*.03,0.)),g=fb(q*.12+vec2(uT*.03,0.)+vec2(.35,-.35)),n=smoothstep(.36,.66,f);k=mix(a,b,fb(q*.05));k=mix(k,mix(b*.92,c,clamp(.55+(f-g)*4.,0.,1.)),n);k=mix(k,d,n*smoothstep(.02,.16,f-g)*.55);
    #elif M==4
    float f=fb(q*.09+uT*.012),g=fb(q*.16-uT*.01+f);k=mix(a,b,smoothstep(.25,.75,f));k=mix(k,c,smoothstep(.5,.95,g)*.34);float r=min(abs(fb(q*.28+uT*.05)-.5),abs(fb(q*.31-uT*.04+7.)-.5));k+=c*smoothstep(.05,.0,r)*.16;k+=d*est(q*.55+vec2(sin(uT*.2)*.2,-uT*.09),.8)*.42;
    #elif M==5
    float f=fb(q*.09),y=q.x*.7+q.y*1.1+f*7.;float r=.5+.5*sin(y*1.5-uT*.12);k=mix(a,b,smoothstep(.2,.8,f+r*.25));k=mix(k,c,smoothstep(.62,1.,r)*smoothstep(.3,.75,f)*.7);k+=d*est(q*.7,.86)*.45;k=mix(k,c,smoothstep(.55,.9,fb(q*.14+vec2(uT*.09,uT*.03)))*.25);
    #else
    float f=fb(q*.08+uT*.01);k=mix(a,b,smoothstep(.3,.8,f));vec2 o=fract(q*.075+.5)-.5,n=floor(q*.075+.5);vec2 r=h2(n)-.5;o-=r*.4;o.x*=.75;float l=length(o)+.02*sin(uT*.5+r.x*20.);k+=c*smoothstep(.3,.27,l)*.34+d*smoothstep(.3,.0,l)*.16;k+=d*est(q*.6+vec2(sin(uT*.15)*.4,uT*.05),.8)*.45;
    #endif
    gl_FragColor=vec4(k,1.);
    #include <colorspace_fragment>
    }` });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(260, 260).rotateX(-Math.PI / 2), m); o.position.set(W / 2, -7, H / 2); return o;
}
