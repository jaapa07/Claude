// Arquitetura de cada masmorra: chão, paredes, colunas, enfeites do piso e o que existe lá embaixo, no abismo.
import * as THREE from 'three';
import { hash, vnoise, smooth, TIME, std, mesh, glow, rock, props, rockT, stoneT, plasterT, woodT, slab, tabuas, leafBall } from './art.js';
import { veil } from './post.js';
import * as Lands from './lands.js';

const T = {}, S = 768, cv = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }, once = (k, f) => () => T[k] ||= f();
const g3 = (v, a = 1) => `rgba(${v | 0},${v | 0},${v | 0},${a})`;

/** desenhos gravados: olho, cruz da vida, sol, água, leque, ave */
const GLIFO = [
  g => { g.beginPath(); g.ellipse(0, 0, 40, 20, 0, 0, 7); g.moveTo(9, 0); g.arc(0, 0, 9, 0, 7); g.moveTo(-34, 12); g.lineTo(-46, 32); g.moveTo(4, 20); g.quadraticCurveTo(6, 44, 30, 34); },
  g => { g.beginPath(); g.ellipse(0, -20, 14, 20, 0, 0, 7); g.moveTo(0, 0); g.lineTo(0, 46); g.moveTo(-26, 8); g.lineTo(26, 8); },
  g => { g.beginPath(); g.arc(0, 0, 18, 0, 7); for (let i = 0; i < 12; i++) { const a = i * .5236; g.moveTo(Math.cos(a) * 26, Math.sin(a) * 26); g.lineTo(Math.cos(a) * 42, Math.sin(a) * 42); } },
  g => { g.beginPath(); for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) g[i ? 'lineTo' : 'moveTo'](-42 + i * 14, -22 + r * 22 + (i % 2 ? -8 : 8)); },
  g => { g.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI + Math.PI; g.moveTo(0, 30); g.quadraticCurveTo(Math.cos(a) * 24, 30 + Math.sin(a) * 26, Math.cos(a) * 44, 30 + Math.sin(a) * 60); } },
  g => { g.beginPath(); g.moveTo(-40, 24); g.quadraticCurveTo(-10, -44, 30, -22); g.quadraticCurveTo(46, -16, 40, -4); g.lineTo(26, -6); g.quadraticCurveTo(24, 26, -40, 24); g.moveTo(-8, 24); g.lineTo(-8, 42); g.moveTo(6, 22); g.lineTo(6, 42); },
], risca = (g, i, s, w) => { g.lineCap = g.lineJoin = 'round'; g.strokeStyle = s; g.lineWidth = w; GLIFO[i](g); g.stroke(); };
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
const lajes = (k, { ouro, base = 226, junta = 70, borda = 1, xadrez = 0 }) => once(k, () => {
  const [c, g] = cv(S), q = S / 4; g.drawImage(rockT().image, 0, 0, S, S); g.fillStyle = g3(base, .74); g.fillRect(0, 0, S, S);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * q, y = j * q, v = hash(i + 3, j + 5); g.fillStyle = v > .5 ? g3(255, v * .16) : g3(60, .04 + v * .16); g.fillRect(x, y, q, q); if (xadrez && (i + j) % 2) { g.fillStyle = 'rgba(96,58,86,.62)'; g.fillRect(x, y, q, q); } g.fillStyle = g3(junta, .9); g.fillRect(x, y, q, 5); g.fillRect(x, y, 5, q); g.fillStyle = g3(255, .4); g.fillRect(x + 5, y + 5, q - 5, 3); g.fillRect(x + 5, y + 5, 3, q - 5); g.fillStyle = g3(40, .22); g.fillRect(x + 5, y + q - 7, q - 5, 7); g.fillRect(x + q - 7, y + 5, 7, q - 5); if (borda) { g.strokeStyle = ouro || g3(70, .5); g.lineWidth = 4; g.strokeRect(x + 22, y + 22, q - 44, q - 44); } if ((i * 5 + j * 3) % 4 < 2) { g.save(); g.translate(x + q / 2, y + q / 2); g.lineCap = g.lineJoin = 'round'; for (const [d, s, w] of [[2, g3(255, .5), 8], [0, ouro || g3(66, .75), 7]]) { g.save(); g.translate(d, d); risca(g, (i + j * 4) % 6, s, w); g.restore(); } g.restore(); } else if (v > .6) { g.strokeStyle = g3(50, .5); g.lineWidth = 3; g.beginPath(); g.moveTo(x + 8, y + q * v); g.lineTo(x + q * .4, y + q * .5); g.lineTo(x + q * .55, y + q * .7); g.lineTo(x + q - 8, y + q * (1.1 - v)); g.stroke(); } }
  return tex(c);
});
/** cristal lapidado em facetas, com quina brilhante */
const facetas = (k, { n = 6, trinca = 0, quina = 'rgba(255,255,255,.95)', tons = [['#ffffff', '#dceeff'], ['#e8f2ff', '#c4def4'], ['#f4eeff', '#d8d0f4'], ['#eafcff', '#bfe6f2']] }) => once(k, () => {
  const [c, g] = cv(S), q = S / n, V = (i, j) => { const a = (i + n) % n, b = (j + n) % n; return [i * q + (hash(a, b + 3) - .5) * q * .62, j * q + (hash(b + 7, a) - .5) * q * .62]; }; g.fillStyle = '#e4f0fa'; g.fillRect(0, 0, S, S);
  for (let j = -1; j <= n; j++) for (let i = -1; i <= n; i++) { const A = V(i, j), B = V(i + 1, j), C = V(i + 1, j + 1), D = V(i, j + 1), a = (i + n) % n, b = (j + n) % n; for (const [k2, t] of [[0, [A, B, C]], [1, [A, C, D]]]) { const [c1, c2] = tons[(a * 3 + b * 5 + k2 * 2) % tons.length], h = hash(a + k2 * 9, b), G = g.createLinearGradient(...t[0], ...t[2 - k2]); G.addColorStop(0, h > .5 ? c1 : c2); G.addColorStop(1, h > .5 ? c2 : c1); g.fillStyle = G; g.beginPath(); t.forEach((p, m) => g[m ? 'lineTo' : 'moveTo'](...p)); g.closePath(); g.fill(); g.strokeStyle = quina; g.lineWidth = 2.5; g.stroke(); if (trinca && h > .55) { g.strokeStyle = 'rgba(70,90,190,.75)'; g.lineWidth = 4; g.beginPath(); g.moveTo(...t[0]); g.lineTo((t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3); g.lineTo(...t[1]); g.stroke(); } if (h > .8) { g.fillStyle = 'rgba(255,255,255,.5)'; const x = (t[0][0] + t[1][0]) / 2, y = (t[0][1] + t[2][1]) / 2; g.beginPath(); g.ellipse(x, y, q * .16, q * .04, -.7, 0, 7); g.fill(); } } }
  return tex(c);
});
const PISO = {
  mina: pedras('mina', { n: 8, junta: [58, 40, 30], larg: .13, vario: 60 }), raiz: pedras('musgo', { n: 7, junta: [66, 82, 44], larg: .11, beira: [150, 176, 96], vario: 52 }), hel: pedras('geada', { n: 6, junta: [70, 66, 92], larg: .07, beira: [238, 240, 255], vario: 40, liso: 1 }), gruta: pedras('gruta', { n: 8, junta: [44, 48, 62], larg: .12, beira: [120, 150, 150], vario: 56 }),
  arquivo: lajes('arquivo', {}), afundada: lajes('arquivo', {}), duat: lajes('duat', { ouro: '#ffcf62', base: 206, junta: 40 }), juizo: lajes('juizo', { ouro: '#c08a30', base: 236, junta: 96, xadrez: 1 }),
  torre: facetas('torre', { quina: 'rgba(240,252,255,.9)', n: 5, tons: [['#bfe4f6', '#8cc4e6'], ['#a8d2ee', '#7fb0dc'], ['#c8c4f0', '#a49ce0'], ['#b0e6f0', '#82cce0']] }), vazio: facetas('vazio', { trinca: 1, tons: [['#ffffff', '#d4dcf4'], ['#e4e8fa', '#b4bee6'], ['#f0ecff', '#c8c4ec'], ['#dde8ff', '#a4b4e4']] }), casco: tabuas, palco: tabuas, mar: slab,
};

// ---------- peças ----------
const box = (w, h, d, m, x = 0, y = 0, z = 0, r) => { const o = mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z); if (r) o.rotation.set(...r); return o; }, cyl = (a, b, h, n, m, x = 0, y = 0, z = 0, r) => { const o = mesh(new THREE.CylinderGeometry(a, b, h, n), m, x, y, z); if (r) o.rotation.set(...r); return o; }, cone = (r, h, n, m, x = 0, y = 0, z = 0, t) => { const o = mesh(new THREE.ConeGeometry(r, h, n), m, x, y, z); if (t) o.rotation.set(...t); return o; };
/** bolas e argolas pequenas usam poucos lados: ninguém vê a diferença e o celular agradece */
const ball = (r, m, x, y, z, s = [1, 1, 1]) => { const [a, b] = r < .07 ? [6, 4] : r < .16 ? [9, 6] : [12, 9], o = mesh(new THREE.SphereGeometry(r, a, b), m, x, y, z); o.scale.set(...s); return o; }, toro = (R, r, m, x, y, z, rot = [0, 0, 0], a = 6.2832) => { const o = mesh(new THREE.TorusGeometry(R, r, R < .16 ? 4 : 6, R < .16 ? 10 : 18, a), m, x, y, z); o.rotation.set(...rot); return o; };
const some = m => { m.onBeforeCompile = veil; return m; }, LUZES = {}, GEMAS = {}, G = (...o) => { const g = new THREE.Group(); if (o.length) g.add(...o); return g; };
/** cor que brilha sozinha, mas some junto com a parede quando ela tapa o herói */
const brilha = c => LUZES[c] ||= some(new THREE.MeshLambertMaterial({ color: '#000000', emissive: c })), gema = (c, k = .42) => GEMAS[c + k] ||= some(new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: k })), ouro = () => std('#e0b04c', rockT());
const chato = g => { const q = g.index ? g.toNonIndexed() : g; q.computeVertexNormals(); return q; };
/** maço de cristais lapidados; todos do mesmo material, então não pesam no desenho */
function cristal(seed, c, n = 5, k = .42) { const g = G(), m = gema(c, k); for (let i = 0; i < n; i++) { const h = (i ? .35 : .8) + hash(i, seed) * .6, r = .08 + h * .06, q = mesh(chato(new THREE.LatheGeometry([[r * .8, 0], [r, h * .72], [0, h]].map(p => new THREE.Vector2(...p)), 6)), m); q.rotation.set((hash(i, seed + 1) - .5) * (i ? 1.2 : .2), i, (hash(i, seed + 2) - .5) * (i ? 1.2 : .2)); g.add(q); } return g; }
/** paredão de rocha: caixa subdividida e amassada, igual nas emendas */
function rocha(w, h, d, x0, z0, k = .22, topo = .5, [a, b] = [3, 6], uv = 0) { const g = new THREE.BoxGeometry(w, h, d, a, b, a), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), X = x + x0, Z = z + z0, A = vnoise(X * 1.7 + 9, y * 1.5 + Z * 1.3 + 20) - .5, B = vnoise(Z * 1.7 + 31, y * 1.5 + X * 1.3) - .5; p.setXYZ(i, x + A * k * 2, y + (y > h * .45 ? (vnoise(X * .9, Z * .9 + 5) - .35) * topo * 2 : 0), z + B * k * 2); if (uv) u.setXY(i, (X + Z) * .5, uv + y / 3.2); } return chato(g); }
/** pano franzido */
function franzido(w, h, n, amp) { const g = new THREE.PlaneGeometry(w, h, n * 4, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(x / w * n * 6.2832) * amp * (p.getY(i) < 0 ? 1.5 : 1)); } g.computeVertexNormals(); return g; }
/** mancha rente ao chão */
const chapa = (r, m, x, z, sx = 1, sz = 1, a = 0, n = 14) => { const o = mesh(new THREE.CircleGeometry(r, n).rotateX(-Math.PI / 2), m, x, .02, z, false); o.scale.set(sx, 1, sz); o.rotation.y = a; return o; };
const cogu = (s, c) => { const g = G(cyl(.05 * s, .08 * s, .3 * s, 6, std('#e8dcc4', plasterT()), 0, .15 * s, 0)), q = new THREE.Color(c), t = mesh(new THREE.SphereGeometry(.22 * s, 10, 5, 0, 6.2832, 0, 1.45), gema('#' + q.clone().multiplyScalar(.5).getHexString(), .5), 0, .24 * s, 0, false); t.scale.y = .72; g.add(t, cyl(.2 * s, .08 * s, .05 * s, 10, gema(c, .75), 0, .25 * s, 0)); if (s > .85) for (let i = 0; i < 3; i++) g.add(ball(.036 * s, brilha('#e8ffe8'), Math.cos(i * 2.1 + s * 9) * .12 * s, .365 * s, Math.sin(i * 2.1 + s * 9) * .12 * s, [1, .5, 1])); return g; };
const vela = (n, seed) => { const g = G(), m = std('#fff4dc', plasterT()); for (let i = 0; i < n; i++) { const h = .1 + hash(i, seed) * .2, a = i * 2.4 + seed, r = i ? .12 : 0; g.add(cyl(.045, .05, h, 6, m, Math.cos(a) * r, h / 2, Math.sin(a) * r), ball(.032, brilha('#ffd68a'), Math.cos(a) * r, h + .05, Math.sin(a) * r, [.8, 1.6, .8])); } return g; };
const chama = (s, a = '#ff8a34', b = '#ffe9a0') => G(cone(.13 * s, .46 * s, 7, brilha(a), 0, .2 * s, 0), cone(.08 * s, .3 * s, 6, brilha(b), .03 * s, .16 * s, .05 * s), ball(.11 * s, brilha(a), 0, .04 * s, 0));
const lanterna = (c = '#ffcf7a') => G(box(.2, .05, .2, std('#4a3a30', rockT()), 0, .17, 0), box(.15, .24, .15, brilha(c), 0, .03, 0), box(.2, .05, .2, std('#4a3a30', rockT()), 0, -.11, 0), cyl(.012, .012, .3, 4, std('#3a2c24'), 0, .33, 0));
const mascara = (c, s, triste) => { const k = std('#241430'), g = G(ball(.24 * s, std(c, plasterT()), 0, 0, 0, [.84, 1.08, .42])); for (const e of [-1, 1]) g.add(ball(.042 * s, k, e * .085 * s, .035 * s, .092 * s, [1.3, .75, .5])); g.add(toro(.085 * s, .016 * s, k, 0, triste ? -.17 * s : -.055 * s, .09 * s, [0, 0, triste ? .47 : 3.61], 2.2)); return g; };
const corrente = (n, m, r = .1) => { const g = G(); for (let i = 0; i < n; i++) { const t = toro(r, r * .28, m, 0, -i * r * 1.55, 0, [0, i % 2 * 1.5708, 0]); t.scale.y = 1.3; g.add(t); } return g; };
const escudo = (r, a, b) => { const g = G(cyl(r, r, .06, 16, std(a, woodT()), 0, 0, 0, [1.5708, 0, 0]), toro(r, .03, ouro(), 0, 0, .02), ball(r * .26, ouro(), 0, 0, .04, [1, 1, .7])); for (let i = 0; i < 4; i++) if (i % 2) g.add(mesh(new THREE.CircleGeometry(r * .92, 5, i * 1.5708, 1.5708), std(b, plasterT()), 0, 0, .034), mesh(new THREE.CircleGeometry(r * .92, 5, i * 1.5708 + 3.1416, 1.5708), std(b, plasterT()), 0, 0, .034)); return g; };
const pedestal = (h, m, t, w = .62) => G(box(w * 1.36, .14, w * 1.36, t, 0, .07, 0), box(w, h, w, m, 0, .14 + h / 2, 0), box(w * 1.22, .1, w * 1.22, t, 0, .19 + h, 0)), sobre = (g, o, y, s = 1) => { o.position.y += y; if (s !== 1) o.scale.multiplyScalar(s); g.add(o); return g; };
const livro = (c, s = 1) => { const g = G(); for (const k of [-1, 1]) g.add(box(.3, .035, .42, std(c, plasterT()), k * .15, .02, 0, [0, 0, k * .16]), box(.27, .06, .37, std('#fff6e0', plasterT()), k * .14, .06, 0, [0, 0, k * .2])); g.scale.setScalar(s); return g; };

// ---------- quadros pintados ----------
/** desenhos de 256x448 lado a lado numa imagem só; a pintura também brilha um pouco, para o ouro aparecer no escuro */
const quadros = (k, D, luz = .3) => { const M = once('q_' + k, () => { const [c, g] = cv(256 * D.length, 448); D.forEach((f, i) => { g.save(); g.translate(i * 256, 0); g.beginPath(); g.rect(0, 0, 256, 448); g.clip(); f(g); g.restore(); }); const t = tex(c); return some(new THREE.MeshLambertMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: luz })); }); return (i, w, h, x, y, z) => { const p = new THREE.PlaneGeometry(w, h), u = p.attributes.uv; for (let j = 0; j < 4; j++) u.setX(j, (u.getX(j) * .98 + .01 + i) / D.length); return mesh(p, M(), x, y, z, false); }; };
const OURO = ['#fff2b8', '#f2bc4c', '#a8641c'], NOITE = ['#7a78c8', '#26265a', '#0c0c28'], pol = (...p) => g => { for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); g.closePath(); };
/** figura em relevo: sombra embaixo, fio de luz em cima e miolo em degradê */
const relevo = (g, f, [a, b, c] = OURO, y0 = 0, y1 = 448, e = 3) => { for (const [d, s] of [[e * 1.7, 'rgba(12,6,34,.55)'], [-e * .8, a], [0, 0]]) { g.save(); g.translate(d, d); if (s) g.fillStyle = s; else { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, a); q.addColorStop(.4, b); q.addColorStop(1, c); g.fillStyle = q; } g.beginPath(); f(g); g.fill(); g.restore(); } };
const quadro = (g, a, b, m = OURO) => { const q = g.createRadialGradient(128, 200, 20, 128, 220, 280); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, 256, 448); for (const [d, w, c] of [[9, 18, m[2]], [7, 10, m[1]], [4, 3, m[0]], [21, 3, m[0]]]) { g.strokeStyle = c; g.lineWidth = w; g.strokeRect(d, d, 256 - d * 2, 448 - d * 2); } };
const EGITO = quadros('egito', [
  g => { quadro(g, '#ffe39a', '#a8481c'); const N = NOITE, R = (f, c = N, y0 = 40, y1 = 420) => relevo(g, f, c, y0, y1, 2.4); // o guardião das balanças, de pé
    R(pol(190, 128, 200, 128, 200, 416, 190, 416), OURO); R(pol(176, 128, 214, 108, 218, 122, 202, 134, 186, 138), OURO); R(pol(100, 268, 130, 268, 120, 336, 114, 402, 88, 402, 96, 336)); R(pol(82, 400, 130, 400, 130, 416, 82, 416)); R(pol(124, 268, 156, 268, 162, 336, 160, 402, 134, 402, 136, 336)); R(pol(132, 400, 184, 400, 184, 416, 132, 416));
    R(pol(80, 156, 172, 156, 156, 232, 98, 232)); R(pol(80, 156, 94, 164, 84, 236, 92, 268, 78, 270, 66, 232)); R(pol(172, 156, 160, 170, 176, 210, 204, 218, 204, 204, 188, 198)); R(pol(94, 226, 158, 226, 180, 306, 88, 306), OURO, 220, 330); g.strokeStyle = 'rgba(120,60,20,.7)'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(104 + i * 10, 234); g.lineTo(100 + i * 14, 304); g.stroke(); }
    R(q => q.ellipse(126, 160, 48, 19, 0, 0, 7), OURO, 140, 180); R(pol(94, 92, 150, 92, 156, 168, 96, 168), ['#8fd8e8', '#2f8fb0', '#1a4a78'], 90, 170); g.strokeStyle = '#ffd36a'; g.lineWidth = 4; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(95, 104 + i * 14); g.lineTo(154, 104 + i * 14); g.stroke(); }
    R(pol(98, 98, 104, 66, 130, 52, 158, 66, 204, 90, 204, 101, 160, 112, 120, 116)); R(pol(102, 72, 104, 14, 128, 58)); R(pol(126, 58, 140, 18, 150, 64)); g.fillStyle = '#ffe9a0'; g.beginPath(); g.ellipse(146, 80, 9, 5, .2, 0, 7); g.fill(); },
  g => { quadro(g, '#3f4cc0', '#141650'); const c = [['#d8fbff', '#3fb8cc', '#1a5a80'], OURO, ['#ffc0a8', '#d8503c', '#7a1c24']]; // escaravelho com o sol nas costas
    for (const s of [-1, 1]) for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const a = -.95 + i * .26 + r * .05, L = 104 - r * 27; relevo(g, q => { q.save(); q.translate(128 + s * 12, 236); q.rotate(s > 0 ? a : Math.PI - a); q.ellipse(L * .56, 0, L * .5, 8.5, 0, 0, 7); q.restore(); }, c[r], 130, 290, 1.8); }
    relevo(g, q => q.arc(128, 116, 40, 0, 7), ['#fff6d0', '#ffb03c', '#e0521c'], 76, 156); relevo(g, q => q.ellipse(128, 236, 27, 40, 0, 0, 7), ['#a8f0ff', '#2f9fc0', '#123a68'], 190, 280); relevo(g, q => q.ellipse(128, 190, 20, 15, 0, 0, 7)); g.strokeStyle = '#ffd36a'; g.lineWidth = 4; g.beginPath(); g.moveTo(128, 206); g.lineTo(128, 274); g.moveTo(103, 214); g.quadraticCurveTo(128, 226, 153, 214); g.stroke();
    for (let i = 0; i < 3; i++) { g.save(); g.translate(68 + i * 60, 362); g.scale(.62, .62); risca(g, [0, 1, 4][i], '#ffd36a', 8); g.restore(); } },
  g => { quadro(g, '#2f3aa0', '#141650'); for (let x = 0; x < 3; x++) for (let y = 0; y < 6; y++) { g.save(); g.translate(60 + x * 68, 62 + y * 65); g.scale(.6, .6); risca(g, (x * 5 + y * 7 + x * y) % 6, ['#ffd36a', '#8fe8f4', '#ffd36a'][x], 8); g.restore(); } g.fillStyle = '#e0a83c'; for (const x of [93, 161]) g.fillRect(x, 26, 4, 396); },
  g => { quadro(g, '#2a2c8c', '#0c0c34'); const E = [[70, 80], [120, 60], [186, 96], [104, 170], [132, 178], [160, 186], [76, 270], [196, 262], [128, 330], [60, 372], [198, 384]]; g.strokeStyle = 'rgba(255,214,120,.75)'; g.lineWidth = 3; g.beginPath(); for (const [a, b] of [[0, 3], [1, 2], [2, 5], [3, 4], [4, 5], [3, 6], [5, 7], [6, 8], [7, 8], [8, 9], [8, 10], [0, 1]]) { g.moveTo(...E[a]); g.lineTo(...E[b]); } g.stroke(); for (const [i, [x, y]] of E.entries()) { const r = 9 + hash(i, 3) * 12; g.fillStyle = i % 4 ? '#fff2c0' : '#bfeaff'; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * .7854, d = k % 2 ? r * .28 : r; g[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * d, y + Math.sin(a) * d); } g.fill(); } }, // constelação
  g => { quadro(g, '#ffe39a', '#a8481c'); const N = NOITE; relevo(g, pol(122, 96, 134, 96, 136, 392, 120, 392), N); relevo(g, pol(84, 390, 172, 390, 184, 412, 72, 412), N); relevo(g, pol(36, 128, 128, 112, 220, 128, 220, 138, 128, 124, 36, 138), N); relevo(g, q => q.arc(128, 88, 22, 0, 7), ['#fff6d0', '#ffb03c', '#e0521c'], 66, 110); g.strokeStyle = '#26265a'; g.lineWidth = 3; for (const x of [58, 198]) { g.beginPath(); g.moveTo(x, 134); g.lineTo(x - 26, 244); g.moveTo(x, 134); g.lineTo(x + 26, 244); g.stroke(); relevo(g, q => { q.arc(x, 242, 32, 0, Math.PI); }, N, 240, 280); } relevo(g, pol(58, 238, 40, 222, 42, 200, 52, 196, 64, 196, 74, 200, 76, 222), ['#ffc0a8', '#d8402c', '#7a1c24'], 190, 240); relevo(g, pol(196, 240, 184, 206, 190, 168, 206, 160, 214, 176, 210, 210, 200, 240), ['#ffffff', '#cfeaf4', '#6a9ac0'], 160, 240); }, // coração de um lado, pena do outro
  g => { quadro(g, '#fff0cc', '#c08a4c'); relevo(g, pol(116, 412, 122, 412, 140, 250, 132, 250), ['#ffffff', '#4a5ab0', '#1a2060']); relevo(g, q => { q.moveTo(124, 356); q.bezierCurveTo(56, 300, 60, 150, 120, 50); q.bezierCurveTo(168, 30, 196, 70, 176, 96); q.bezierCurveTo(206, 190, 180, 310, 124, 356); }, ['#bff4ff', '#2f8fc0', '#1a2a78'], 40, 360); g.strokeStyle = '#ffe9a0'; g.lineWidth = 4; for (let i = 0; i < 9; i++) { const y = 110 + i * 26; g.beginPath(); g.moveTo(136 - i * 1.4, y); g.lineTo(88 + Math.abs(i - 4) * 4, y - 14); g.moveTo(136 - i * 1.4, y); g.lineTo(178 - Math.abs(i - 3) * 5, y - 16); g.stroke(); } g.beginPath(); g.moveTo(146, 60); g.quadraticCurveTo(140, 220, 122, 360); g.lineWidth = 6; g.stroke(); }, // pena da verdade
]);
/** rosa dos ventos incrustada no piso */
const estrela = (r, a, b) => { const g = G(); for (let i = 0; i < 8; i++) { const t = new THREE.Shape(), k = i % 2 ? .62 : 1; t.moveTo(0, r * k); t.lineTo(r * .16, r * .18); t.lineTo(0, 0); t.lineTo(-r * .16, r * .18); const o = mesh(new THREE.ShapeGeometry(t).rotateX(-Math.PI / 2), i % 2 ? b : a, 0, .022 + (i % 2 ? 0 : .003), 0, false); o.rotation.y = i * .7854; g.add(o); } return g; };
/** camadas de arenito, da mais escura à mais clara */
const estratos = once('estratos', () => { const [c, g] = cv(256, 512), C = ['#c4683f', '#e09a64', '#b0523a', '#eab27a', '#d07c4c', '#f2c894', '#a84a38', '#dc8c58', '#eebc88', '#bc5e3e', '#e6a46e']; let y = 0; for (let i = 0; y < 512; i++) { const h = 16 + hash(i, 3) * 46, f = x => y + Math.sin(x / 256 * 6.2832 * 2 + i) * 4 + Math.sin(x / 256 * 6.2832 * 5 + i * 2) * 2; g.fillStyle = C[i % C.length]; g.beginPath(); g.moveTo(0, 520); for (let x = 0; x <= 256; x += 8) g.lineTo(x, y ? f(x) : 0); g.lineTo(256, 520); g.fill(); for (const [d, s, w] of [[1, 'rgba(90,30,24,.5)', 4], [5, 'rgba(255,236,200,.5)', 3]]) { g.strokeStyle = s; g.lineWidth = w; g.beginPath(); for (let x = 0; x <= 256; x += 8) g.lineTo(x, f(x) + d); g.stroke(); } y += h; } g.globalAlpha = .22; g.globalCompositeOperation = 'multiply'; g.drawImage(rockT().image, 0, 0, 512, 512, 0, 0, 256, 512); g.globalAlpha = 1; return tex(c); });

/** estante, pergaminhos e estandartes: serve ao Arquivo de Tot e à biblioteca que afundou */
const livros = ({ pedra, topo, tab, costas, L, papel = '#fff0d0', pano = '#c9433a', luz = '#ffe0a0', halo = '#ffc870', mar, ...r }) => ({
  lado: slab, ...r,
  parede(w) {
    const p = std(pedra, slab()), t = std(topo, plasterT()), m = std(tab, woodT()), d = std(costas, woodT()), P = std(papel, plasterT()), A = ouro();
    if (w.baixa) {
      w.poe(box(1, .44, 1, p, 0, .22, 0)); w.poe(box(1.06, .1, 1.06, t, 0, .49, 0)); w.borda(.4, m, .05, .1); w.borda(.545, A, .05, .03);
      if (mar && w.n > .6) { if (w.n > .82) w.poe(props.coral(['#ff8296', '#ffb35c', '#b98cff'][w.s % 3], w.s), 0, .52, 0, .8); else w.algas(3, .5, .4); }
      else if (w.n > .72) for (let i = 0; i < 5; i++) w.poe(cyl(.075, .075, .56, 8, P, (i % 3 - 1) * .15 + (i > 2 ? .08 : 0), .62 + (i > 2) * .13, 0, [1.57, 0, w.s % 2 * 1.57]));
      else if (w.n < .16) for (let i = 0; i < 4; i++) w.poe(box(.46 - i * .05, .1, .34, std(L[(w.s + i) % 6], plasterT()), 0, .59 + i * .1, 0, [0, i * .5 + w.n * 9, 0])); else if (w.n < .2) w.poe(livro(L[w.s % 6]), 0, .54, 0, 1.2);
      return;
    }
    w.poe(box(1, 3.1, 1, p, 0, 1.55, 0)); w.poe(box(1.14, .3, 1.14, p, 0, .15, 0)); w.poe(box(1.2, .24, 1.2, t, 0, 3.15, 0)); w.poe(box(1.16, .08, 1.16, A, 0, 2.94, 0)); w.borda(3.285, m, .09, .05);
    if (mar && w.n > .6) w.algas(4, 3.2, .5);
    w.face((g, i) => {
      if (i < 2 || w.s % 7 < 2) {
        g.add(box(.94, 2.4, .1, d, 0, 1.55, .02)); for (let r = 0; r < 4; r++) { const y = .5 + r * .58; g.add(box(.94, .06, .3, m, 0, y, .1)); let x = -.4; for (let k = 0; x < .36; k++) { const v = hash(k + r * 7, w.s), a = .08 + v * .07, H = .3 + hash(w.s, k + r) * .16; if (v > (mar ? .3 : .1)) (r + w.s) % 3 ? g.add(box(a, H, .2, std(L[(k * 5 + r + w.s) % 6], plasterT()), x + a / 2, y + .03 + H / 2, .1)) : g.add(cyl(.055, .055, .24, 7, P, x + .06, y + .09 + (k % 2) * .1, .12, [1.57, 0, 0])); x += (r + w.s) % 3 ? a + .012 : .115; } }
        for (const s of [-1, 1]) g.add(box(.07, 2.5, .32, m, s * .47, 1.55, .1)); if (i === 0) { const l = mar ? medusa(luz) : lanterna(luz); l.position.set(0, mar ? 2.5 : 2.72, .42); g.add(l); w.brilho(2, .5, halo, 3.6, .7); }
      } else if (w.s % 3 === 0) g.add(EGITO(1 + w.s % 2, .8, 1.5, 0, 1.6, .03), box(.92, .08, .1, A, 0, .82, .03), box(.92, .08, .1, A, 0, 2.38, .03));
      else g.add(box(.6, 1.5, .05, std(pano, plasterT()), 0, 1.7, .03), box(.7, .07, .1, A, 0, 2.47, .04), toro(.15, .03, A, 0, 1.85, .07), box(.6, .06, .06, A, 0, .98, .04));
    });
  },
  /** no meio das salas: livro aberto, esfera do céu ou coluna partida, sempre em cima de um pedestal */
  coluna(h, s) {
    if (h > 2) return mar ? props.pillar(h) : Lands.lotus(h); const p = std(pedra, slab()), t = std(topo, plasterT()), A = ouro(), g = pedestal(.5 + h * .22, p, t), y = .74 + h * .22, k = s % 3; g.add(box(.7, .05, .7, A, 0, y - .13, 0));
    if (k === 0) { const l = livro(L[s % 6], 1.25); l.rotation.set(.32, .7854, 0, 'YXZ'); sobre(g, l, y + .1); }
    else if (k === 1) { g.add(ball(.13, gema('#5fb8e8', .5), 0, y + .4, 0), toro(.33, .025, A, 0, y + .4, 0, [1.2, 0, .3]), toro(.29, .022, A, 0, y + .4, 0, [.2, .8, 0]), toro(.35, .03, A, 0, y + .4, 0, [0, .7854, 0]), cyl(.05, .16, .12, 10, A, 0, y + .04, 0)); }
    else { const b = std(tab, woodT()); for (let i = 0; i < 3; i++) g.add(cyl(.15, .12, .42, 10, i ? p : b, Math.cos(i * 2.1 + s) * .15, y + .2, Math.sin(i * 2.1 + s) * .15)); for (let i = 0; i < 5; i++) g.add(cyl(.045, .045, .5, 7, std(papel, plasterT()), Math.cos(i * 1.3) * .15, y + .5, Math.sin(i * 1.3) * .15, [(i % 3 - 1) * .22, 0, (i % 2 - .5) * .3])); }
    return g;
  },
  piso(w) {
    if (w.meio) { const c = std(pano === '#c9433a' ? '#23808e' : pano, plasterT()); w.poe(box(.98, .02, 1, c, 0, .012, 0)); for (const x of [-.4, .4]) w.poe(box(.05, .026, 1, ouro(), x, .013, 0)); if (w.z % 3 < 1) w.poe(toro(.2, .02, ouro(), 0, .022, 0, [1.57, 0, 0])); return; }
    if (mar && w.beira && w.n > .4) return w.algas(3, 0, .4); if (w.n > .96) for (let i = 0; i < 2; i++) w.poe(cyl(.05, .05, .4, 7, std(papel, plasterT()), i * .1, .05, i * .13, [1.57, 0, w.s + i])); else if (w.n > .935) w.poe(livro(L[w.s % 6], .8), 0, .02, 0); 
  },
});
const medusa = c => { const m = gema(c, .7), g = G(mesh(new THREE.SphereGeometry(.17, 10, 6, 0, 6.2832, 0, 1.7), m, 0, .1, 0)); for (let i = 0; i < 5; i++) g.add(cyl(.012, .02, .3 + i % 2 * .12, 4, m, Math.cos(i * 1.26) * .09, -.06 - i % 2 * .06, Math.sin(i * 1.26) * .09)); return g; };
/** parede egípcia com quadros pintados: a Duat e o Salão das Duas Verdades */
const egito = ({ pedra, base, porta = 0, lados = [1, 2, 3], halo = '#ffcf6a', chamas = ['#ff8a34', '#ffe9a0'], trilho, ...r }) => ({
  lado: slab, ...r,
  parede(w) {
    const p = std(pedra, slab()), d = std(base, stoneT()), A = ouro();
    if (w.baixa) { w.poe(box(1, .44, 1, p, 0, .22, 0)); w.poe(box(1.08, .12, 1.08, d, 0, .5, 0)); w.borda(.57, A, .06, .04); if (w.n > .84) { w.poe(cyl(.27, .13, .2, 12, A, 0, .66, 0)); w.poe(chama(.9, ...chamas), 0, .72, 0); } else if (w.n < .14) w.poe(G(box(.34, .1, .34, d, 0, .6, 0), cyl(.09, .17, .62, 4, p, 0, .94, 0, [0, .7854, 0]), cone(.13, .16, 4, A, 0, 1.33, 0, [0, .7854, 0]))); return; }
    w.poe(box(1, 3, 1, p, 0, 1.5, 0)); w.poe(box(1.12, .34, 1.12, d, 0, .17, 0)); w.poe(box(1.1, .07, 1.1, A, 0, .38, 0)); w.poe(box(1.12, .12, 1.12, d, 0, 2.86, 0)); w.poe(box(1.24, .22, 1.24, d, 0, 3.08, 0)); w.poe(box(1.16, .06, 1.16, A, 0, 2.94, 0)); w.borda(3.2, A, .06, .05); if (w.s % 2) w.poe(cone(.3, .42, 4, A, 0, 3.4, 0, [0, .7854, 0]));
    w.face((g, i) => {
      if (i === 0) { g.add(EGITO(porta, .78, 1.62, 0, 1.36, .05)); for (const s of [-1, 1]) g.add(cyl(.055, .065, 1.7, 8, A, s * .43, 1.3, .1), ball(.08, A, s * .43, 2.18, .1, [1, 1.3, 1])); g.add(box(1, .1, .22, A, 0, 2.3, .1), toro(.13, .03, A, 0, 2.5, .08), ball(.1, brilha('#ffb84a'), 0, 2.5, .08, [1, 1, .5])); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) g.add(box(.26 - k * .05, .045, .04, A, s * (.27 - k * .02), 2.55 - k * .06, .08, [0, 0, s * (.16 + k * .14)])); w.brilho(1.3, .5, halo, 3.2, .55); }
      else g.add(EGITO(lados[i === 1 ? 0 : 1 + w.s % 2], .74, 1.5, 0, 1.62, .03));
    });
  },
  coluna(h, s) {
    const p = std(pedra, slab()), d = std(base, stoneT()), A = ouro(), t = std('#2f9fb8', plasterT()), g = G(); if (h > 2) { const H = 3; g.add(cyl(.5, .56, .24, 16, d, 0, .12, 0)); for (let i = 0; i < 4; i++) g.add(cyl(.31, .33, H / 4 - .05, 14, p, 0, .24 + (i + .5) * H / 4, 0), cyl(.355, .355, .07, 14, i % 2 ? t : A, 0, .24 + (i + 1) * H / 4, 0)); g.add(cyl(.62, .32, .5, 14, A, 0, H + .5, 0), box(1, .18, 1, d, 0, H + .84, 0), ball(.14, brilha('#ffe0a0'), 0, H + 1.05, 0)); return g; }
    const k = s % 3; if (k === 0) { g.add(pedestal(.42, p, d), box(.7, .05, .7, A, 0, .56, 0), cyl(.38, .16, .24, 14, A, 0, .84, 0), cyl(.34, .34, .02, 14, brilha('#ff9a4a'), 0, .955, 0), sobre(G(), chama(1.35, ...chamas), .98)); return g; } // braseiro
    if (k === 1) { const q = std('#23234c', rockT()); g.add(pedestal(.36, p, d), box(.7, .05, .7, A, 0, .5, 0), cyl(.2, .15, .5, 12, std('#f4e6c8', plasterT()), 0, .88, 0), cyl(.205, .195, .08, 12, t, 0, 1, 0), cyl(.21, .21, .05, 12, A, 0, 1.13, 0), ball(.16, q, 0, 1.24, 0, [1, .9, 1]), cone(.07, .3, 6, q, .11, 1.24, .11, [.9, 0, -.9]), cone(.045, .22, 4, q, -.02, 1.44, .1), cone(.045, .22, 4, q, .1, 1.44, -.02)); return g; } // vaso com cabeça de chacal
    g.add(box(.78, .16, .78, d, 0, .08, 0), box(.6, .1, .6, A, 0, .2, 0), cyl(.17, .3, 1.35, 4, p, 0, .92, 0, [0, .7854, 0]), cone(.24, .28, 4, A, 0, 1.73, 0, [0, .7854, 0])); for (let i = 0; i < 4; i++) for (const a of [0, 1.5708]) g.add(box(.12, .05, .4 - i * .06, t, 0, .5 + i * .26, 0, [0, a, 0])); return g; // obelisco pequeno
  },
  piso(w) { if (w.meio) { for (const x of [-.44, .44]) w.poe(box(.045, .02, 1, ouro(), x, .01, 0)); if (w.z % 4 < 1) { w.poe(chapa(.27, brilha(trilho || '#e8a040'), 0, 0)); w.poe(toro(.34, .02, ouro(), 0, .02, 0, [1.57, 0, 0])); } } else if (w.n > .965) w.poe(vela(3, w.s), .25, 0, .2); },
});

/** cada estilo: parede(w) desenha uma casa de parede; w = { S, x, z, h, baixa, face(f), luz, n } */
const E = {
  mina: {
    abismo: 'lava', cores: ['#2a0a08', '#8f1f08', '#ff8a24', '#ffe07a'], pedras: 1, lado: rockT,
    parede(w) {
      const p = std('#8e7476', rockT()), md = std('#9a6640', woodT()), dk = std('#5e3a26', woodT());
      if (w.baixa) { w.poe(mesh(rocha(1.04, .62, 1.04, w.x, w.z, .16, .16), p, 0, .26, 0)); if (w.n > .74) w.poe(box(1.2, .09, .16, md, 0, .66, .1, [0, w.n * 5, .1])); else if (w.n < .16) w.poe(cristal(w.s, w.s % 2 ? '#ffb35c' : '#5fe0ee'), 0, .46, 0, .75); return; }
      w.poe(mesh(rocha(1.08, 3.5, 1.08, w.x, w.z, .2, .55), p, 0, 1.7, 0));
      w.face((g, i) => { if (i === 0) { g.add(box(.15, 2.5, .17, md, -.42, 1.25, .1), box(.15, 2.5, .17, md, .42, 1.25, .1), box(1.2, .18, .22, dk, 0, 2.52, .1), box(.1, .6, .1, dk, -.24, 2.24, .12, [0, 0, -.8]), box(.1, .6, .1, dk, .24, 2.24, .12, [0, 0, .8])); const l = lanterna(); l.position.set(0, 2, .22); g.add(l); w.brilho(1.9, .4, '#ffb35c', 3.6, .85); } else if (i === 1) for (let k = 0; k < 6; k++) { const o = mesh(new THREE.OctahedronGeometry(.07 + hash(k, w.s) * .08), brilha((w.s % 3 ? ['#ffcf62', '#ff9a4a', '#ffe9a8'] : ['#6ff0f4', '#3fb8d8', '#c8fcff'])[k % 3]), (hash(k, w.s + 1) - .5) * .8, .7 + hash(w.s, k) * 1.8, .12, false); o.rotation.set(k, k * 2, 0); g.add(o); } });
    },
    coluna(h, s) {
      const a = std('#8a5a38', woodT()), b = std('#5e3a26', woodT()), f = std('#5a5a68', rockT()), g = G();
      if (h > 2) { g.add(box(.34, 3, .34, a, 0, 1.5, 0), rock(.42, s, '#8a6f64'), box(1.5, .24, .34, b, 0, 3.05, 0), box(.34, .24, 1.5, b, 0, 3.2, 0)); for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.add(box(.12, .8, .12, b, x * .32, 2.66, z * .32, [z * .8, 0, -x * .8])); const l = lanterna(); l.position.set(.3, 2.2, .3); g.add(l); return g; }
      const k = s % 3; if (k === 0) { const c = s % 2 ? '#ffb35c' : '#5fe0ee'; g.add(box(.8, .08, .56, f, 0, .2, 0)); for (const z of [-1, 1]) { g.add(box(.86, .42, .05, a, 0, .46, z * .31, [z * .14, 0, 0]), box(.05, .42, .6, a, z * .43, .46, 0, [0, 0, -z * .14]), box(.92, .06, .07, f, 0, .68, z * .34)); for (const x of [-.26, .26]) g.add(cyl(.13, .13, .07, 10, f, x, .13, z * .3, [1.5708, 0, 0])); } g.add(rock(.3, s, '#8a6f64')); g.children.at(-1).position.y = .62; sobre(g, cristal(s, c, 5), .62, .62); g.rotation.y = s; } // vagonete com minério
      else if (k === 1) g.add(cyl(.3, .36, .46, 10, a, 0, .23, 0), cyl(.27, .27, .03, 10, std('#d8a878', woodT()), 0, .47, 0), box(.3, .14, .22, f, 0, .56, 0), box(.62, .15, .26, f, .05, .7, 0), cone(.12, .28, 6, f, -.36, .7, 0, [0, 0, 1.5708]), box(.05, .05, .5, a, .1, .82, .04, [0, .6, .1]), box(.14, .13, .22, f, .24, .85, .2, [0, .6, 0])); // bigorna
      else { g.add(box(.3, h + .55, .3, a, 0, (h + .55) / 2, 0), rock(.4, s, '#8a6f64'), box(.72, .1, .12, b, .16, h + .5, 0)); const l = lanterna(); l.position.set(.44, h + .06, 0); l.scale.setScalar(1.2); g.add(l); } return g;
    },
    piso(w) { if (w.meio) { const f = std('#9a8a84', rockT()), d = std('#6a4630', woodT()); for (const x of [-.3, .3]) w.poe(box(.06, .07, 1, f, x, .075, 0)); for (const z of [-.33, 0, .33]) w.poe(box(.92, .05, .14, d, 0, .03, z)); } else if (w.n > .93) w.poe(rock(.17, w.s, '#8a6f64'), .2, .02, -.1); else if (w.n < .025) w.poe(cristal(w.s, w.s % 2 ? '#ffb35c' : '#5fe0ee', 4), .1, 0, .1, .5); },
    fundo: ['espeto', 16], cor: '#5a3426',
  },
  gruta: {
    abismo: 'fundo', cores: ['#0a1226', '#182c50', '#4a7ab0', '#bfe4ff'], pedras: 1, lado: rockT,
    parede(w) {
      const p = std('#8a8894', rockT()); if (w.baixa) { w.poe(mesh(rocha(1.04, .6, 1.04, w.x, w.z, .16, .18), p, 0, .25, 0)); if (w.n > .7) for (let i = 0; i < 3; i++) w.poe(cogu(.6 + hash(i, w.s) * .6, ['#8fe8ff', '#b8a4ff', '#ffd98a'][i]), (hash(i, w.s) - .5) * .7, .5, (hash(w.s, i) - .5) * .7); return; }
      w.poe(mesh(rocha(1.08, 3.5, 1.08, w.x, w.z, .22, .7), p, 0, 1.7, 0));
      w.face((g, i) => { if (i === 0) { for (let k = 0; k < 4; k++) { const c = cogu(.7 + hash(k, w.s) * .7, ['#8fe8ff', '#b8a4ff'][k % 2]); c.position.set((k - 1.5) * .22, .04 + hash(k, 3) * .1, .16 + hash(k, 5) * .14); g.add(c); } w.brilho(.6, .4, '#8fd8ff', 3, .7); } else if (i === 1) { g.add(box(.5, .8, .06, std('#a8a4a0', slab()), 0, 1.3, .08)); for (let k = 0; k < 3; k++) g.add(box(.34 - k * .06, .05, .04, brilha('#ffe0a0'), 0, 1.5 - k * .17, .12)); } });
    },
    coluna(h, s) {
      const p = std('#8a8894', rockT()), g = G(); if (h > 2) { for (let i = 0; i < 4; i++) g.add(cyl(.12 + i * .1, .24 + i * .12, .8, 9, p, (hash(i, s) - .5) * .1, 2.7 - i * .7, 0)); for (let i = 0; i < 3; i++) g.add(cyl(.5 - i * .14, .3 - i * .1, .5, 9, p, 0, 3.1 + i * .3, 0)); return g; }
      const k = s % 3; if (k === 0) { for (let i = 0; i < 4; i++) g.add(pico(.2 - i * .02, .5 + h * .5 - i * .14, 3, p, Math.cos(i * 2.2 + s) * (i ? .28 : 0), Math.sin(i * 2.2 + s) * (i ? .28 : 0), s + i)); g.add(sobre(G(), cogu(.9, '#8fe8ff'), 0)); g.children.at(-1).position.set(.34, 0, .24); } // estalagmites
      else if (k === 1) { g.add(rock(.5, s, '#8a8894'), cyl(.3, .22, .16, 10, ouro(), 0, .42, 0), cyl(.22, .22, .5, 10, gema('#ffe6a8', .7), 0, .75, 0)); for (let i = 0; i < 4; i++) g.add(cyl(.02, .02, .56, 4, ouro(), Math.cos(i * 1.571) * .24, .76, Math.sin(i * 1.571) * .24), toro(.23, .02, ouro(), 0, .56 + i * .13, 0, [1.5708, 0, 0])); g.add(cone(.3, .22, 10, ouro(), 0, 1.12, 0)); } // o primeiro farol era uma lanterna em cima de uma pedra
      else { const q = props.crate(); q.scale.setScalar(1.15); g.add(q, cyl(.2, .2, .1, 12, std('#d8c090', plasterT()), 0, .68, 0), toro(.17, .05, std('#c8ac78', plasterT()), 0, .74, 0, [1.5708, 0, 0])); } return g;
    },
    piso(w) { if (w.n > .95) w.poe(cogu(.7, '#8fe8ff'), .25, 0, -.2); else if (w.n < .035) { const m = std('#3a5a80', rockT()); w.poe(cyl(.4, .44, .02, 18, m, 0, .015, 0)); } else if (w.n > .88) w.poe(rock(.15, w.s, '#7a7884'), -.2, .02, .1); }, fundo: ['espeto', 14], cor: '#3a4058',
  },
  raiz: {
    abismo: 'nevoa', cores: ['#061c16', '#10493a', '#3fa878', '#c8ffb0'], pedras: 1, lado: rockT,
    parede(w) {
      const c = std('#8a6646', rockT()), d = std('#6a4a34', rockT()), Y = w.h;
      if (w.baixa) { for (let i = 0; i < 2; i++) w.poe(toro(.42, .13, i ? c : d, (i - .5) * .3, .1, (hash(i, w.s) - .5) * .4, [0, i * 1.4 + w.n * 3, 0], 3.1416)); leafBall(w.F.leaf, w.x, Y + .32, w.z, .52, ['#d8f08a', '#a4d864', '#6cba54', '#3f8c48'], w.s, 11, .6); if (w.n > .72) w.F.flor.add(w.x + .1, Y + .6, w.z + .2, .24, ['#ffe08a', '#ffb0cb', '#ffffff'][w.s % 3]); return; }
      for (let i = 0; i < 3; i++) { const a = hash(i, w.s) * 6, r = i ? .3 : 0, t = .3 + hash(w.s, i) * .16; w.poe(cyl(t * .72, t * 1.2, 3.4, 9, i % 2 ? d : c, Math.cos(a) * r, 1.65, Math.sin(a) * r, [(hash(i, 3 + w.s) - .5) * .3, a, (hash(i, 7 + w.s) - .5) * .3])); }
      const v = vnoise(w.x * .37 + 4, w.z * .37), C = v > .62 ? ['#fff0b8', '#f4c86a', '#d89a48', '#a86a38'] : v < .3 ? ['#b4e8b0', '#6cc494', '#3f9a7c', '#246a5c'] : w.s % 2 ? ['#d8f08a', '#a4d864', '#6cba54', '#3f8c48'] : ['#b4e88c', '#78cc6c', '#46a060', '#287658']; leafBall(w.F.leaf, w.x + (w.n - .5) * .3, Y + 3.05 + hash(w.s, 4) * .7, w.z, .74 + hash(w.s, 2) * .34, C, w.s, 14, .74);
      w.face((g, i) => {
        g.add(toro(.34, .09, d, 0, .05, .18, [0, .4, 0], 3.1416));
        if (i === 0) { const m = brilha('#ffc65a'); let X = -.1, Yk = .3; for (let k = 0; k < 6; k++) { const nx = (hash(k, w.s) - .5) * .34, ny = Yk + .42, L = Math.hypot(nx - X, .42), r = .045 - k * .005; g.add(cyl(r * .85, r, L + .03, 5, m, (X + nx) / 2, (Yk + ny) / 2, .2, [0, 0, -Math.atan2(nx - X, .42)])); if (k === 1 || k === 3) g.add(cyl(.012, .03, .42, 5, m, nx + (k > 1 ? .13 : -.13), ny + .14, .19, [0, 0, k > 1 ? -.8 : .8])); X = nx; Yk = ny; } g.add(ball(.2, d, 0, 1.3, .14, [1.2, 1.5, .6]), ball(.13, m, 0, 1.3, .2, [1, 1.6, .7])); w.brilho(1.35, .5, '#ffc65a', 3.4, .6); } // seiva de Yggdrasil, que brilha por dentro
        else if (i === 1) for (let k = 0; k < 3; k++) { const q = cogu(1 + hash(k, w.s) * .6, ['#5fd8b0', '#7ab8ff'][(k + w.s) % 2]); q.position.set((k - 1) * .27, .5 + (k * 5 + w.s) % 3 * .42, .2); q.rotation.x = .45; g.add(q); }
        else for (let k = 0; k < 3; k++) g.add(cyl(.02, .03, 1.5 + hash(k, w.s), 5, std('#5f9a4c', plasterT()), (k - 1) * .26, 2.1, .24));
      });
    },
    coluna(h, s) { const c = std('#8a6646', rockT()), H = h > 2 ? 3.4 : h + .4, g = G(cyl(.26, .5, H, 10, c, 0, H / 2, 0)); for (let i = 0; i < 5; i++) { const a = i * 1.26 + s; g.add(cyl(.06, .16, .8, 7, c, Math.cos(a) * .4, .14, Math.sin(a) * .4, [Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1])); } if (h <= 2) { g.add(cyl(.34, .3, .08, 12, std('#d8b48a', woodT()), 0, H, 0)); for (let i = 0; i < 3; i++) { const q = cogu(1, ['#5fd8b0', '#ffb87a'][s % 2]); q.position.set(Math.cos(i * 2) * .34, H * (.3 + i * .2), Math.sin(i * 2) * .34); g.add(q); } } g.userData.copa = h > 2; return g; },
    piso(w) { const F = w.F, k = ['#8fd070', '#5fa85c', '#c4e88a']; if (vnoise(w.x * .5, w.z * .5) > .5) for (let i = 0; i < 5; i++) F.tuft.add(w.x + hash(i, w.s) - .5, w.h - .01, w.z + hash(w.s, i) - .5, .09 + hash(i, w.x) * .11, k[i % 3], [0, 1, 0], .9); if (w.meio && w.n < .5) w.poe(cyl(.09, .13, 1.2, 6, std('#7a5638', rockT()), (w.n - .25) * .7, -.03, 0, [1.5708, 0, (w.n - .25) * .8])); else if (w.n > .95) w.poe(cogu(.9 + hash(w.s) * .5, ['#5fd8b0', '#7ab8ff', '#ffb87a'][w.s % 3]), .22, 0, -.2); else if (w.n > .92) w.F.flor.add(w.x, w.h, w.z, .16, '#ffe9b0'); else if (w.n < .04) w.poe(toro(.4, .08, std('#7a5638', rockT()), 0, -.05, 0, [0, w.s, 0], 3.1416)); }, fundo: ['raizona', 13], cor: '#5a4430',
  },
  hel: {
    abismo: 'nevoa', cores: ['#2a2040', '#5a4674', '#b48cac', '#ffe4d0'], lado: slab,
    parede(w) {
      const p = std('#a79fbc', slab()), d = std('#857c9e', stoneT()), f = std('#4a4460', rockT());
      if (w.baixa) { if (w.n > .5) { w.poe(box(1, .14, 1, d, 0, .07, 0), 0, 0, 0); w.poe(box(.52, .62, .16, p, 0, .44, 0, [(w.n - .7) * .3, .78, 0])); w.poe(cyl(.26, .26, .16, 14, p, 0, .75, 0, [1.5708, 0, -.78]), 0, 0, 0); if (w.n > .8) w.poe(vela(3, w.s), .3, .14, .3); } else { w.poe(box(1, .3, 1, p, 0, .15, 0)); for (let i = 0; i < 4; i++) w.poe(cyl(.03, .03, .62, 5, f, -.36 + i * .24, .55, 0)), w.poe(mesh(new THREE.ConeGeometry(.06, .16, 5), f, -.36 + i * .24, .93, 0)); w.poe(box(1, .05, .05, f, 0, .74, 0)); } return; }
      const h = 2.7 + (w.s % 4) * .28; w.poe(box(1, h, 1, p, 0, h / 2, 0)); w.poe(box(1.12, .4, 1.12, d, 0, .2, 0)); w.poe(box(1.14, .16, 1.14, d, 0, h - .3, 0)); if (w.s % 2) w.poe(mesh(new THREE.ConeGeometry(.42, .9, 4).rotateY(.7854), d, 0, h + .42, 0));
      w.face((g, i) => { if (i === 0) { const k = std('#2a2238'); g.add(box(.52, 1, .06, k, 0, 1.15, .02), cyl(.26, .26, .06, 16, k, 0, 1.65, .02, [1.5708, 0, 0]), toro(.29, .05, d, 0, 1.65, .05, [0, 0, 0], 3.1416), box(.07, 1, .1, d, -.29, 1.15, .05), box(.07, 1, .1, d, .29, 1.15, .05), box(.72, .1, .26, d, 0, .66, .08)); const v = vela(4, w.s); v.position.set(-.12, .7, .1); g.add(v); g.add(ball(.13, std('#f0e8dc', plasterT()), .13, .84, .1, [.9, 1, .9]), ball(.03, k, .09, .85, .21), ball(.03, k, .17, .85, .21)); w.brilho(1.1, .5, '#ffb890', 3.4, .85); } else if (i === 1) for (let k = 0; k < 3; k++) g.add(toro(.09, .025, f, 0, 2.2 - k * .2, .06, [0, k % 2 * 1.57, 0]), k === 2 ? toro(.13, .03, f, 0, 1.5, .06) : G()); else for (let k = 0; k < 5; k++) g.add(mesh(new THREE.ConeGeometry(.05, .3 + hash(k, w.s) * .3, 5).rotateX(3.1416), std('#e8f0ff', plasterT()), -.4 + k * .2, h - .5, .08)); });
    },
    coluna(h, s) {
      const p = std('#b4acc8', slab()), d = std('#857c9e', stoneT()), H = h > 2 ? 2.8 : h, g = G(), k = s % 3;
      if (h > 2 || k === 0) { g.add(box(.9, .24, .9, d, 0, .12, 0), box(.7, .16, .7, p, 0, .32, 0)); for (let i = 0; i < 4; i++) g.add(cyl(.17, .17, H * (h > 2 ? 1 : .7 + hash(i, s) * .6), 9, p, (i % 2 - .5) * .34, .4 + H * (h > 2 ? .5 : .35 + hash(i, s) * .3), ((i >> 1) - .5) * .34)); if (h > 2) g.add(box(.86, .24, .86, d, 0, H + .5, 0), cone(.4, .9, 4, d, 0, H + 1.05, 0, [0, .7854, 0])); const v = vela(3, s); v.position.set(.38, .4, .38); g.add(v); return g; }
      if (k === 1) { g.add(pedestal(.4, p, d, .5), cyl(.36, .18, .22, 12, std('#4a4460', rockT()), 0, .72, 0), chama(1.3, '#6f9cff', '#e4f0ff')); g.children.at(-1).position.y = .8; } // fogo-fátuo
      else { const c = G(box(.62, .42, 1.15, p, 0, .29, 0), box(.74, .12, 1.28, d, 0, .56, 0), box(.7, .1, 1.24, d, 0, .05, 0), box(.09, .04, .8, ouro(), 0, .63, 0), box(.36, .04, .09, ouro(), 0, .63, -.2)); c.rotation.y = s % 2 ? .1 : 1.67; const v = vela(4, s); v.position.set(.1, .62, .3); c.add(v); g.add(c); } return g; // caixão de pedra
    },
    piso(w) { if (w.n > .955) w.poe(vela(3 + w.s % 3, w.s), .25, 0, -.25); else if (w.n < .03) { const b = std('#efe6dc', plasterT()); w.poe(cyl(.03, .03, .4, 6, b, 0, .04, 0, [0, w.s, 1.57])); w.poe(cyl(.03, .03, .34, 6, b, .1, .04, .12, [0, w.s + 1, 1.57])); } }, fundo: ['tumulo', 14], cor: '#6a5f88',
  },
  arquivo: { abismo: 'areia', cores: ['#3a1f38', '#7a4456', '#d08a5c', '#ffe0a0'], fundo: ['ruina', 11], cor: '#c99a6a', ...livros({ pedra: '#e8c48c', topo: '#fbe6bc', tab: '#a86a3c', costas: '#7a4a2c', L: ['#b8443a', '#2f8fa8', '#e0a83c', '#5f8f4c', '#8a5a9a', '#e8dcc0'] }) },
  /** Biblioteca Afundada: a mesma ordem do Arquivo, tomada por coral, alga e água-viva */
  afundada: { abismo: 'fundo', cores: ['#04203c', '#0c4a78', '#2f9ac0', '#c8fff4'], pedras: 1, fundo: ['coluna', 12], cor: '#3a5a94', ...livros({ mar: 1, pedra: '#86b0cc', topo: '#b8dce4', tab: '#6a7488', costas: '#33485e', L: ['#c87a86', '#4fa0b8', '#d8c48a', '#6aa88c', '#8f86c8', '#dfeae4'], papel: '#eaf4ec', pano: '#3f6ab8', luz: '#a8fff0', halo: '#6fe8e0' }) },
  duat: { abismo: 'estrelas', cores: ['#050720', '#2a1f6a', '#8a5ac0', '#ffe0a0'], fundo: ['pirambide', 10], cor: '#5a4f9e', ...egito({ pedra: '#5a62b0', base: '#3a3f86' }) },
  /** Salão das Duas Verdades: alabastro, ouro e a balança em cada porta */
  juizo: { abismo: 'estrelas', cores: ['#140a1c', '#4a2430', '#b8703c', '#ffe6b0'], fundo: ['pirambide', 10], cor: '#c8a878', ...egito({ pedra: '#f0dcc0', base: '#5a3c56', porta: 4, lados: [5, 1, 2], halo: '#ffc060', trilho: '#d8503c' }) },
  casco: {
    abismo: 'fundo', cores: ['#021418', '#0a3a40', '#2f8f88', '#c8ffe8'], lado: tabuas, prancha: 1,
    parede(w) {
      const m = std('#a87850', tabuas()), d = std('#5e3e2a', woodT()), a = ['#8a6248', '#a87850'][w.s % 2];
      if (w.baixa) { if (w.n > .6) { const b = props.barrel(); w.poe(b, -.2, 0, -.15, 1.05); w.poe(props.barrel(), .24, 0, .2, .85); } else if (w.n > .28) { w.poe(props.crate(), 0, 0, 0, 1.35); if (w.n > .45) w.poe(props.crate(), .05, .68, 0, .8); } else { w.poe(box(1, .5, 1, m, 0, .25, 0)); w.poe(toro(.24, .07, std('#d8c090', plasterT()), 0, .56, 0, [1.57, 0, 0])); w.poe(toro(.2, .07, std('#c8ac78', plasterT()), .02, .66, 0, [1.57, 0, 0])); } return; }
      w.poe(box(.98, 3, .98, std(a, tabuas()), 0, 1.5, 0)); w.poe(box(1.12, .2, 1.12, d, 0, 3.06, 0)); w.poe(box(1.08, .22, 1.08, d, 0, .11, 0)); w.poe(box(.2, 3.5, .2, d, .5, 1.7, .5)); if (w.s % 3 === 0) w.poe(ball(.13, ouro(), .5, 3.52, .5));
      w.face((g, i) => { if (i === 0) { g.add(cyl(.3, .3, .1, 20, ouro(), 0, 1.75, .04, [1.57, 0, 0]), cyl(.22, .22, .12, 20, brilha('#a8fff0'), 0, 1.75, .04, [1.57, 0, 0]), box(.44, .03, .14, ouro(), 0, 1.75, .04), box(.03, .44, .14, ouro(), 0, 1.75, .04)); w.brilho(1.75, .45, '#7fe8d0', 3.4, .75); } else if (i === 1) { const k = w.s % 3; if (k === 0) { const f = std('#6a7a80', rockT()); g.add(box(.08, 1, .08, f, 0, 1.6, .1), toro(.09, .025, f, 0, 2.18, .1), box(.44, .07, .08, f, 0, 1.96, .1), toro(.32, .05, f, 0, 1.42, .1, [0, 0, 3.1416], 3.1416)); } else if (k === 1) { g.add(toro(.28, .09, std('#fff4e4', plasterT()), 0, 1.7, .1)); for (let q = 0; q < 4; q++) { const t = toro(.28, .096, std('#d8483c', plasterT()), 0, 1.7, .1, [0, 0, q * 1.5708 + .55], .5); g.add(t); } } else { const r = std('#c8ac78', plasterT()); for (let q = 0; q < 5; q++) g.add(box(.02, 1.5, .02, r, -.36 + q * .18, 1.7, .08, [0, 0, .5]), box(.02, 1.5, .02, r, -.36 + q * .18, 1.7, .1, [0, 0, -.5])); } } else { for (let k = 0; k < 4; k++) w.F.kelp.add(w.x + w.fx * .56 + (w.fz ? (k - 1.5) * .2 : .04), w.h, w.z + w.fz * .56 + (w.fx ? (k - 1.5) * .2 : .04), .4 + hash(k, w.s) * .5, ['#3fa08a', '#2f8a7e', '#7bc0a0'][k % 3], [0, 1, 0], 1, 0, .5); } });
    },
    coluna(h, s) {
      const m = std('#8a6248', woodT()), d = std('#c8ac78', plasterT()), e = std('#5e3e2a', woodT()), g = G(); if (h > 2) { g.add(cyl(.2, .27, 4.2, 12, m, 0, 2.1, 0), box(.72, .16, .72, e, 0, .08, 0)); for (let i = 0; i < 4; i++) g.add(toro(.26, .035, d, 0, .8 + i * .08, 0, [1.57, 0, 0])); g.add(cyl(.07, .07, 2.2, 7, m, 0, 3.2, 0, [1.57, 0, .78])); const l = lanterna(); l.position.set(.36, 2.3, .36); g.add(l, box(.5, .05, .05, std('#4a3a30'), .2, 2.66, .2, [0, -.78, 0])); return g; }
      const k = s % 3, f = std('#4a5860', rockT()); if (k === 0) { g.add(cyl(.34, .4, .14, 12, e, 0, .07, 0), cyl(.2, .28, .5, 10, m, 0, .38, 0), cyl(.36, .3, .16, 12, e, 0, .7, 0), cyl(.3, .3, .03, 12, ouro(), 0, .79, 0)); for (let i = 0; i < 4; i++) g.add(cyl(.03, .035, 1.3, 5, m, 0, .7, 0, [1.5708, 0, i * .7854])); for (let i = 0; i < 3; i++) g.add(toro(.27, .04, d, 0, .28 + i * .08, 0, [1.57, 0, 0])); } // cabrestante
      else if (k === 1) { g.add(box(.5, .22, .8, m, 0, .24, 0), cyl(.14, .2, 1, 10, f, 0, .5, .12, [1.72, 0, 0]), toro(.15, .035, f, 0, .43, .6, [.15, 0, 0]), ball(.1, f, 0, .57, -.42, [1, 1, 1])); for (const x of [-1, 1]) for (const z of [-.26, .26]) g.add(cyl(.12, .12, .08, 9, e, x * .28, .12, z, [0, 0, 1.5708])); g.rotation.y = [.78, -.78, 2.3][s % 7 % 3]; } // canhão enferrujado
      else { g.add(cyl(.2, .27, h + .3, 12, m, 0, (h + .3) / 2, 0), box(.72, .16, .72, e, 0, .08, 0), cyl(.29, .29, .1, 12, e, 0, h + .3, 0)); for (let i = 0; i < 4; i++) g.add(toro(.26, .035, d, 0, .4 + i * .08, 0, [1.57, 0, 0])); } return g;
    },
    piso(w) { if (w.n > .95) { w.poe(chapa(.34, std('#4a5a50', plasterT()), 0, 0, 1.3, .7, w.s, 9)); w.poe(chapa(.24, std('#8fd0cc', plasterT()), .03, 0, 1.3, .7, w.s, 9), 0, .004); } else if (w.n < .035) { const e = std(['#ff9a6a', '#ffcf7a'][w.s % 2], plasterT()); for (let i = 0; i < 5; i++) w.poe(cyl(.02, .07, .2, 5, e, Math.cos(i * 1.257) * .1, .04, Math.sin(i * 1.257) * .1, [1.4 * Math.sin(i * 1.257), 0, -1.4 * Math.cos(i * 1.257)])); } else if (w.n > .925) w.poe(toro(.2, .05, std('#d8c090', plasterT()), 0, .05, 0, [1.57, 0, 0])); else if (w.beira && w.n > .5) for (let k = 0; k < 3; k++) w.F.kelp.add(w.x + w.bx * .4 + (hash(k, w.s) - .5) * .5, w.h, w.z + w.bz * .4 + (hash(w.s, k) - .5) * .5, .25 + hash(k) * .3, '#3fa08a', [0, 1, 0], 1, 0, .5); }, fundo: ['costela', 12], cor: '#4a3426',
  },
  palco: {
    abismo: 'palco', cores: ['#0a0410', '#2a0c24', '#7a2440', '#ffcf7a'], lado: tabuas, prancha: 1,
    parede(w) {
      const d = std('#5a2430', woodT()), c = std('#c23a4e', plasterT(), undefined), e = std('#8f2036', plasterT());
      if (w.baixa) { if (w.n > .62) { w.poe(box(1, .3, 1, d, 0, .15, 0)); w.borda(.3, ouro(), .06, .06); w.poe(ball(.17, brilha('#ffd98a'), 0, .36, 0, [1, .7, 1])); w.poe(toro(.21, .035, ouro(), 0, .34, 0, [1.5708, 0, 0])); } else if (w.n > .3) { w.poe(cyl(.2, .24, .06, 14, ouro(), -.32, .03, 0)); w.poe(cyl(.045, .045, .8, 8, ouro(), -.32, .42, 0)); w.poe(ball(.09, ouro(), -.32, .86, 0)); w.poe(cyl(.045, .045, .8, 8, ouro(), .32, .42, 0)); w.poe(ball(.09, ouro(), .32, .86, 0)); w.poe(toro(.32, .05, c, 0, .78, 0, [0, 0, 3.1416], 3.1416)); } else { w.poe(props.crate(), 0, 0, 0, 1.3); w.poe(mascara('#fff4ea', 1.3, w.s % 2), .1, .84, .2, 1); } return; }
      const v = std('#6a1830', plasterT()); w.poe(box(.9, 3.3, .9, d, 0, 1.65, 0)); w.poe(box(1.16, .2, 1.16, v, 0, 3.36, 0)); w.borda(3.42, ouro(), .1, .14); w.borda(3.27, ouro(), .05, .05); w.poe(box(1.12, .16, 1.12, d, 0, .08, 0)); if (w.s % 4 === 1) w.poe(ball(.14, ouro(), 0, 3.56, 0, [1, 1.2, 1]));
      w.face((g, i) => { const F = w.s % 2 ? c : e, m = mesh(franzido(1.04, 3.1, 4, .055), F, 0, 1.68, .13); g.add(m, mesh(franzido(1.04, .5, 4, .05), std('#e0b04c', plasterT()), 0, 3.02, .2), box(1.04, .07, .1, ouro(), 0, .18, .14)); if (i === 0) { const q = mascara('#fff4ea', 1.9, w.s % 2); q.position.set(0, 1.95, .28); g.add(q); w.brilho(1.95, .7, '#ffcf7a', 3, .7); } else if (i === 1) { g.add(box(.62, .92, .08, ouro(), 0, 1.7, .2), box(.5, .8, .1, std(['#4f8fb0', '#5fa06a', '#8a6fb8'][w.s % 3], plasterT()), 0, 1.7, .21)); for (let k = 0; k < 10; k++) g.add(ball(.04, brilha('#fff0c0'), k < 5 ? -.31 + k * .155 : (k % 2 ? -.31 : .31), k < 5 ? 2.18 : 1.4 + (k >> 1) * .15 - .2, .25)); } });
    },
    coluna(h, s) {
      const m = std('#f0e0d4', slab()), A = ouro(), v = std('#b02a44', plasterT()), md = std('#8a5236', woodT()), g = G(); if (h > 2) { const H = 3; g.add(box(.86, .2, .86, A, 0, .1, 0), cyl(.34, .4, .18, 16, m, 0, .28, 0), cyl(.27, .3, H, 16, m, 0, .36 + H / 2, 0)); for (let i = 0; i < 4; i++) g.add(toro(.31, .03, A, 0, .7 + i * .7, 0, [1.5708 + (i % 2 ? .3 : -.3), 0, 0])); g.add(cyl(.46, .28, .3, 16, A, 0, H + .5, 0), box(.9, .16, .9, A, 0, H + .72, 0)); const k = mascara('#fff4ea', 1.5, 0); k.position.set(.3, 2.5, .3); k.rotation.y = .7854; g.add(k); return g; }
      const k = s % 4; if (k === 0) { const f = std('#3a3444', rockT()), L = G(cyl(.2, .26, .42, 12, f, 0, 0, 0, [1.5708, 0, 0]), cyl(.22, .22, .03, 12, brilha('#fff0b8'), 0, 0, .22, [1.5708, 0, 0])); L.position.y = 1; L.rotation.set(-.35, s, 0, 'YXZ'); g.add(L, cyl(.03, .03, 1, 6, f, 0, .5, 0)); for (let i = 0; i < 3; i++) g.add(cyl(.02, .025, .6, 5, f, Math.cos(i * 2.1) * .2, .2, Math.sin(i * 2.1) * .2, [Math.sin(i * 2.1) * -.8, 0, Math.cos(i * 2.1) * .8])); } // refletor
      else if (k === 1) { g.add(box(.9, .42, .58, md, 0, .23, 0), cyl(.29, .29, .9, 12, md, 0, .45, 0, [0, 0, 1.5708])); for (const x of [-.32, 0, .32]) g.add(cyl(.305, .305, .06, 12, A, x, .45, 0, [0, 0, 1.5708]), box(.06, .42, .6, A, x, .23, 0)); g.add(box(.13, .16, .06, A, 0, .42, .3)); g.rotation.y = .3 + s % 3; } // baú de figurino
      else if (k === 2) { const c = ['#4f8fb0', '#e0a83c', '#8a6fb8'][s % 3]; g.add(cyl(.28, .32, .06, 12, md, 0, .03, 0), cyl(.03, .03, .6, 6, md, 0, .3, 0), cone(.3, .62, 10, std(c, plasterT()), 0, .62, 0), ball(.19, std(c, plasterT()), 0, .95, 0, [1, 1.15, .75]), toro(.13, .03, A, 0, 1.13, 0, [1.5708, 0, 0]), cyl(.035, .035, .12, 6, md, 0, 1.18, 0), ball(.05, A, 0, 1.26, 0)); } // manequim
      else { g.add(cyl(.34, .34, .12, 16, v, 0, .56, 0), toro(.34, .03, A, 0, .52, 0, [1.5708, 0, 0])); for (let i = 0; i < 3; i++) g.add(cyl(.03, .04, .56, 6, A, Math.cos(i * 2.1) * .2, .27, Math.sin(i * 2.1) * .2)); const q = mascara('#fff4ea', 1.3, s % 2); q.rotation.set(-1.1, .7854, 0, 'YXZ'); q.position.y = .68; g.add(q); } return g; // banquinho com a máscara
    },
    piso(w) { if (w.meio) { w.poe(box(1.02, .02, 1, std('#b02a44', plasterT()), 0, .012, 0)); for (const x of [-.46, .46]) w.poe(box(.07, .026, 1, ouro(), x, .013, 0)); } else if (w.n > .9) for (let i = 0; i < 5; i++) w.poe(box(.08, .012, .05, std(['#ffd35e', '#ff9ab0', '#8fd8ff', '#ffffff'][i % 4], plasterT()), (hash(i, w.s) - .5) * .8, .012, (hash(w.s, i) - .5) * .8, [0, i * 2, 0])); }, fundo: ['plateia', 22], cor: '#7a1c30',
  },
  mar: {
    abismo: 'fundo', cores: ['#041638', '#0c3a78', '#2f86c0', '#bff0ff'], pedras: 1, lado: slab, velha: 1,
    piso(w) { if (w.beira && w.n > .62) w.poe(props.coral(['#ff8296', '#ffb35c', '#b98cff'][w.s % 3], w.s), w.bx * .36, -.04, w.bz * .36, .6 + hash(w.s) * .4); else if (w.beira && w.n < .4) for (let k = 0; k < 4; k++) w.F.kelp.add(w.x + w.bx * .38 + (hash(k, w.s) - .5) * .6, w.h - .02, w.z + w.bz * .38 + (hash(w.s, k) - .5) * .6, .3 + hash(k) * .4, ['#3fc0a8', '#2f8fae', '#7bd0a0'][k % 3], [0, 1, 0], 1, 0, .5); else if (w.n > .97) { const e = std(['#ff9a6a', '#ffcf7a', '#ff8ab0'][w.s % 3], plasterT()); for (let i = 0; i < 5; i++) w.poe(cyl(.02, .07, .2, 5, e, Math.cos(i * 1.257) * .1, .04, Math.sin(i * 1.257) * .1, [1.4 * Math.sin(i * 1.257), 0, -1.4 * Math.cos(i * 1.257)])); } }, fundo: ['coluna', 12], cor: '#3a5a94',
  },
  /** Ilha de Lyngvi: penhasco de gelo com neve em cima; a corrente que prende o lobo atravessa a ilha */
  lyngvi: {
    abismo: 'gelo', nivel: -1.65, natural: 1, cores: ['#0a2448', '#1f6a94', '#5fe8c8', '#dcecff'], lado: rockT,
    parede(w) {
      const gelo = std('#86a8dc', rockT()), nv = std('#f6faff', plasterT()), fe = std('#56617c', rockT());
      if (w.baixa) { w.poe(mesh(rocha(1.12, .46, 1.12, w.x, w.z, .12, .26, [3, 2]), nv, 0, .12, 0)); if (w.n > .8) w.poe(cristal(w.s, '#8fdcff', 4), 0, .24, 0, .62); else if (w.n > .6) w.F.rocks.add(w.x + .1, w.h + .16, w.z, .32 + w.n * .16, w.n); else if (w.n < .07) { w.poe(cyl(.022, .022, 1.2, 5, std('#8a5a3c', woodT()), 0, .8, 0, [.2, 0, .28])); w.poe(escudo(.3, '#b8443a', '#f0e4cc'), .1, .5, .26); } else if (w.n < .15) w.poe(toro(.17, .05, fe, 0, .34, 0, [.9, w.s, 0])); return; }
      w.poe(mesh(rocha(1.1, 2.7, 1.1, w.x, w.z, .2, .3, [2, 4]), gelo, 0, 1.2, 0)); w.poe(mesh(rocha(1.3, .5, 1.3, w.x, w.z, .13, .55, [3, 2]), nv, 0, 2.6, 0)); if (w.n > .78) Lands.pine(w.F.stat, w.x, w.h + 2.62, w.z, .62 + w.n * .3, w.s);
      w.face((g, i) => {
        for (let k = 0; k < 4; k++) g.add(cone(.055, .4 + hash(k, w.s) * .6, 5, gema('#cfeaff', .3), -.38 + k * .25, 2.2 - hash(k, w.s) * .22, .2, [Math.PI, 0, 0]));
        if (i === 0) { const c = cristal(w.s + 2, '#7fdcff', 6); c.scale.setScalar(1.15); c.position.set(0, 0, .16); g.add(c); w.brilho(.8, .5, '#7fd8ff', 3.4, .75); }
        else if (i === 1 && w.s % 2) { const c = corrente(8, fe, .12); c.position.set(.1, 1.95, .24); g.add(toro(.17, .045, fe, .1, 2.05, .2), box(.3, .3, .1, fe, .1, 2.05, .12), c); }
        else if (w.s % 5 === 0) { const r = G(box(.62, 1.15, .14, std('#8d9cc0', slab()), 0, .62, .2, [-.08, 0, .05])); for (let k = 0; k < 3; k++) r.add(box(.05, .2, .05, brilha('#8ff0ff'), -.14 + k * .14, .8 - k % 2 * .24, .27, [0, 0, k * .5 - .4]), box(.05, .15, .05, brilha('#8ff0ff'), -.08 + k * .12, .5, .27, [0, 0, .7 - k * .6])); g.add(r); }
      });
    },
    coluna(h, s) { const nv = std('#f6faff', plasterT()), st = std('#8d9cc0', slab()), b = brilha('#8ff0ff'), H = h > 2 ? 2.4 : 1.1 + h * .35, g = G(); const q = cyl(.24, .4, H, 5, st, 0, H / 2, 0, [0, s, 0]); g.add(q, ball(.27, nv, 0, H, 0, [1.1, .5, 1.1]), ball(.5, nv, 0, 0, 0, [1.2, .3, 1.2])); for (let i = 0; i < 3; i++) g.add(box(.05, .22, .05, b, .2 - i * .02, H * (.35 + i * .2), .24 - i * .02, [0, .7854, i % 2 ? .5 : -.4]), box(.05, .15, .05, b, .26 - i * .02, H * (.38 + i * .2), .18 - i * .02, [0, .7854, i % 2 ? -.6 : .7])); return g; },
    piso(w) {
      if (w.meio && vnoise(3.3, w.z * .42) > .4) { const fe = std('#56617c', rockT()); for (let i = 0; i < 4; i++) { const o = toro(.17, .055, fe, Math.sin((w.z + i / 4) * .9) * .2, .05, i * .25 - .375, i % 2 ? [0, 1.5708, 0] : [1.5708, 0, 0]); o.geometry.scale(...(i % 2 ? [1.25, .72, 1] : [.72, 1.25, 1])); w.poe(o); } return; }
      if (w.n > .955 && !w.meio) { const m = std('#9db6e4', plasterT()), g = G(chapa(.24, m, 0, 0, 1.15, .9)); for (let i = 0; i < 4; i++) g.add(chapa(.1, m, -.27 + i * .18, -.3 - (i % 3 ? .08 : 0), .8, 1.2, 0, 8)); g.rotation.y = w.s; w.poe(g); } // pegada do lobo
      else if (w.n < .02) w.poe(chapa(.44, std('#8fc4ee', plasterT()), 0, 0, 1, .6, w.s, 7)); else if (w.n > .92) w.poe(ball(.34, std('#ffffff', plasterT()), 0, -.02, 0, [1.3, .36, 1])); else if (w.beira && w.n < .16) w.poe(cristal(w.s, '#9fe0ff', 3), w.bx * .3, -.05, w.bz * .3, .4);
    }, fundo: ['iceberg', 13], cor: '#9fc4ec',
  },
  /** Passo dos Ladrões: cânion de arenito em camadas, com pontes, lonas e lampiões do bando */
  passo: {
    abismo: 'canion', perto: 1, natural: 1, cores: ['#3a1a3c', '#a4503c', '#f0a868', '#3fb0a8'], lado: () => estratos(),
    parede(w) {
      const p = std('#ffffff', estratos()), md = std('#8a5a38', woodT()), dk = std('#5e3a26', woodT());
      if (w.baixa) { if (w.n < .2) { for (const x of [-.34, 0, .34]) w.poe(cyl(.05, .07, .8 + hash(x, w.s) * .25, 6, md, x, .36, 0, [0, 0, (hash(w.s, x) - .5) * .3])); w.poe(box(1.1, .07, .07, dk, 0, .48, .05, [0, 0, .06])); } else { w.poe(mesh(rocha(1.06, .56, 1.06, w.x, w.z, .13, .24, [3, 2], .62), p, 0, .16, 0)); if (w.n > .84) { const c = std('#5f9a6a', plasterT()); for (let i = 0; i < 9; i++) w.poe(cone(.06, .42, 4, c, Math.cos(i * 2.4) * .12, .5, Math.sin(i * 2.4) * .12, [Math.sin(i * 2.4) * .8, 0, -Math.cos(i * 2.4) * .8])); } else if (w.n > .74) { const o = std('#f4e6cc', plasterT()); w.poe(ball(.17, o, 0, .5, 0, [1, .9, 1.15])); for (const s of [-1, 1]) w.poe(ball(.045, std('#2a1a1c'), s * .065 + .08, .52, .15)), w.poe(cone(.05, .3, 5, o, s * .2, .58, 0, [0, 0, -s * 1])); } } return; }
      const k = .24 + (vnoise(w.x * .45, w.z * .45) - .5) * .9; w.poe(mesh(rocha(1.16, 1.5, 1.16, w.x, w.z, .18, .1, [2, 3], .1), p, 0, .7, 0)); w.poe(mesh(rocha(1.02, 1.7 + k, 1.02, w.x, w.z, .2, .2, [2, 3], .5), p, 0, 1.9 + k / 2, 0)); w.poe(mesh(rocha(1.2, .42, 1.2, w.x, w.z, .12, .3, [3, 1], .86), p, 0, 2.86 + k, 0));
      w.face((g, i) => {
        if (i === 0) { const l = lanterna('#ffd98a'); l.position.set(.26, 1.9, .46); l.scale.setScalar(1.25); g.add(l, box(.07, .07, .5, dk, .26, 2.36, .28), mesh(new THREE.CircleGeometry(.36, 14), std('#2a1420'), -.14, .52, .235), box(.8, .1, .1, md, -.14, .92, .26), box(.1, .95, .1, md, -.52, .47, .26), box(.1, .95, .1, md, .24, .47, .26)); w.brilho(1.7, .55, '#ffb45c', 3.6, .85); }
        else if (i === 1) { const c = std(['#c23a34', '#2f8a90', '#e0a83c'][w.s % 3], plasterT()), t = mesh(franzido(.95, 1, 3, .04), c, 0, 1.75, .42); t.rotation.x = -.5; g.add(t, cyl(.035, .035, 1.05, 6, dk, 0, 2.2, .2, [0, 0, 1.57]), cyl(.03, .04, 1.4, 6, dk, -.44, .7, .64), cyl(.03, .04, 1.4, 6, dk, .44, .7, .64), sobre(G(), props.crate(), 0, .7)); }
        else if (w.s % 4 === 0) { const r = std('#c8ac78', plasterT()); for (const s of [-1, 1]) g.add(cyl(.025, .025, 2.6, 5, r, s * .2, 1.4, .24)); for (let q = 0; q < 8; q++) g.add(cyl(.03, .03, .46, 5, md, 0, .3 + q * .32, .25, [0, 0, 1.57])); }
      });
    },
    coluna(h, s) { const p = std('#ffffff', estratos()), g = G(), H = h > 2 ? 2.2 : .5 + h * .4; let y = 0; for (let i = 0; i < 3; i++) { const r = [.46, .28, .5][i] * (h > 2 ? 1.1 : .92), a = [H * .3, H * .5, H * .34][i]; const o = mesh(rocha(r * 1.7, a, r * 1.7, s + i, s, .1, .06, [2, 2], .2 + i * .3), p, 0, y + a / 2, 0); o.rotation.y = s + i * .6; g.add(o); y += a * .94; } return g; },
    piso(w) { if (w.meio) { const m = std('#b8845c', plasterT()); for (const x of [-.3, .3]) w.poe(box(.09, .012, 1, m, x + Math.sin(w.z * .8) * .05, .008, 0)); } if (w.n > .95) w.F.rocks.add(w.x + .2, w.h, w.z, .17, w.n); else if (w.n > .925) { const o = std('#f0e2c8', plasterT()); w.poe(cyl(.03, .03, .4, 5, o, 0, .04, 0, [0, w.s, 1.57])); w.poe(cyl(.03, .03, .32, 5, o, .1, .04, .1, [0, w.s + 1, 1.57])); } else if (w.n < .03) for (let i = 0; i < 4; i++) w.poe(cyl(.06, .06, .02, 9, brilha('#e8b040'), hash(i, w.s) * .5 - .25, .02, hash(w.s, i) * .5 - .25)); else if (w.beira && w.n < .3) { const c = ['#c9b05a', '#a8963c', '#e0cf7a']; for (let i = 0; i < 4; i++) w.F.tuft.add(w.x + w.bx * .36 + (hash(i, w.s) - .5) * .4, w.h - .01, w.z + w.bz * .36 + (hash(w.s, i) - .5) * .4, .14 + hash(i) * .1, c[i % 3], [0, 1, 0], .95); } },
    fundo: ['mesa', 16], cor: '#ffffff',
  },
  /** Campos de Valhalla: telhado de escudos e caibros de lança, no meio de um mar de nuvens douradas */
  valhalla: {
    abismo: 'nuvens', natural: 1, cores: ['#a8506a', '#e88a5c', '#ffd8a0', '#fff6d8'], lado: rockT,
    parede(w) {
      const m = std('#a8683c', tabuas()), d = std('#6a3a26', woodT()), A = ouro(), C = [['#b8382e', '#f4e4c0'], ['#2f5f9a', '#f0c860'], ['#3f7a4c', '#f4e4c0']][w.s % 3], lanca = (x, z, h, r = 0) => G(cyl(.024, .03, h, 5, d, x, h / 2, z, [0, 0, r]), cone(.07, .26, 4, A, x - Math.sin(r) * h / 2, h * .5 + Math.cos(r) * h / 2 + .1, z, [0, 0, r]));
      if (w.baixa) { w.poe(box(1.04, .16, .5, d, 0, .08, 0)); if (w.s % 2) { const e = escudo(.36, ...C); e.rotation.y = .7854; w.poe(e, .1, .4, .1); } else w.poe(lanca(0, 0, 1.15 + w.n * .3, (w.n - .5) * .2)); w.F.tuft.add(w.x + .3, w.h, w.z + .3, .2, '#e8cf6a', [0, 1, 0], 1); return; }
      w.poe(box(1, 2.6, 1, m, 0, 1.3, 0)); w.poe(box(1.12, .22, 1.12, std('#b0a090', stoneT()), 0, .11, 0)); w.poe(box(1.14, .14, 1.14, d, 0, 2.55, 0)); w.poe(box(.2, 2.9, .2, d, .5, 1.45, .5)); w.poe(ball(.13, A, .5, 2.98, .5));
      w.poe(box(1.16, .1, 1.16, std('#7a4a2e', woodT()), 0, 2.66, 0)); const T = escudo(.5, ...(w.s % 2 ? ['#e0b04c', '#f8dc8c'] : C)); T.rotation.set(-.62, .7854, 0, 'YXZ'); w.poe(T, .02, 2.86, .02);
      w.face((g, i) => {
        if (i === 0) { const c = chama(1.2); c.position.set(0, 1.86, .3); g.add(cyl(.16, .08, .16, 9, A, 0, 1.78, .3), box(.08, .08, .3, d, 0, 1.72, .14), c); w.brilho(1.9, .5, '#ffb45c', 3.8, .85); }
        else if (i === 1) { const e = escudo(.4, ...C); e.position.set(0, 1.5, .1); const a = lanca(-.06, .05, 2.1, .5), b = lanca(.06, .05, 2.1, -.5); a.position.y = b.position.y = .42; g.add(a, b, e); }
        else if (w.s % 3 === 0) g.add(mesh(franzido(.66, 1.6, 2, .04), std(C[0], plasterT()), 0, 1.55, .1), box(.8, .08, .1, A, 0, 2.36, .08), toro(.16, .03, A, 0, 1.75, .16), toro(.1, .03, A, 0, 1.45, .16, [0, 0, .7854]), box(.66, .07, .06, A, 0, .78, .12));
      });
    },
    coluna(h, s) { const d = std('#7a4630', woodT()), A = ouro(), g = G(cyl(.44, .5, .2, 10, std('#b0a090', stoneT()), 0, .1, 0)); if (h > 2) { g.add(cyl(.2, .26, 3, 10, d, 0, 1.6, 0)); for (let i = 0; i < 4; i++) g.add(cyl(.27, .27, .09, 10, A, 0, .5 + i * .8, 0)); const e = escudo(.36, '#b8382e', '#f4e4c0'); e.rotation.y = .7854; e.position.set(.24, 2.3, .24); g.add(e, cone(.24, .5, 6, A, 0, 3.35, 0)); return g; } if (s % 2) { g.add(rock(.34, s, '#a89a94')); g.children.at(-1).position.y = .3; const l = std('#e4ecf8', rockT()); g.add(box(.1, .8, .03, l, 0, .86, 0, [0, .7854, .08]), box(.36, .06, .08, A, -.03, 1.28, 0, [0, .7854, .08]), cyl(.03, .03, .22, 6, d, -.05, 1.4, 0), ball(.06, A, -.06, 1.53, 0)); } else { const b = props.barrel(); b.scale.setScalar(1.15); b.position.y = .2; g.add(b, cyl(.09, .06, .18, 8, A, .08, .92, .06), ball(.07, std('#fff6e0', plasterT()), .08, 1.02, .06, [1, .5, 1])); } return g; },
    piso(w) { const c = ['#e8cf6a', '#c8b04a', '#f4e08a'], F = w.F; if (w.meio) { if (w.n > .3) w.poe(box(.7 + w.n * .2, .03, .8, std('#d8c4a0', stoneT()), (w.n - .5) * .16, .015, 0, [0, (w.n - .5) * .2, 0])); return; } const v = vnoise(w.x * .45 + 3, w.z * .45); for (let i = 0; i < (v > .52 ? 6 : v > .4 ? 2 : 0); i++) F.tuft.add(w.x + hash(i, w.s) - .5, w.h - .01, w.z + hash(w.s, i) - .5, .13 + hash(i, w.x) * .16, c[i % 3], [0, 1, 0], .85 + hash(i) * .25); if (w.n > .9) F.flor.add(w.x + .2, w.h, w.z - .1, .15, ['#ffffff', '#ff9a7a', '#ffe08a'][w.s % 3]); },
    fundo: ['ilhaO', 11], cor: '#c89a6a',
  },
  torre: {
    abismo: 'nuvens', cores: ['#122a68', '#2f69b4', '#9cc0ea', '#f4c8ec'], lado: PISO.torre, brilho: '#9ff0ff',
    parede(w) { const c = ['#8fe4ff', '#c4b0ff', '#ffc0e4'][w.s % 3], m = std('#a8d0ec', PISO.torre()); w.poe(box(1, w.baixa ? .3 : .5, 1, m, 0, w.baixa ? .15 : .25, 0)); w.borda(w.baixa ? .31 : .51, ouro(), .05, .04); const q = cristal(w.s, c); w.poe(q, 0, w.baixa ? .28 : .45, 0, w.baixa ? .7 : 2.5); if (!w.baixa) w.face((g, i) => { if (!i) w.brilho(1.4, .4, c, 3, .6); }); },
    coluna(h, s) {
      const m = std('#5f8fcc', PISO.torre()), A = ouro(), c = ['#ff8fc8', '#ffd070', '#a878ff'][s % 3], g = G(cyl(.52, .6, .18, 6, m, 0, .09, 0), cyl(.44, .5, .1, 6, A, 0, .22, 0)), gm = (r, k, y) => { const o = mesh(chato(new THREE.OctahedronGeometry(r)), gema(c, .5), 0, y, 0); o.scale.y = k; return o; };
      if (h > 2) { for (let i = 0; i < 6; i++) { const a = i * 1.0472; g.add(cyl(.09, .1, 2.8, 6, i % 2 ? m : gema(c, .3), Math.cos(a) * .22, 1.65, Math.sin(a) * .22)); } for (const y of [.9, 2.2]) g.add(cyl(.36, .36, .09, 12, A, 0, y, 0)); g.add(cyl(.52, .3, .3, 6, m, 0, 3.2, 0), cyl(.54, .54, .06, 6, A, 0, 3.38, 0), gm(.36, 1.6, 4)); }
      else { const y = .95 + h * .3; g.add(cyl(.2, .34, .36, 6, m, 0, .42, 0), gm(.3, 1.45, y + .1), toro(.46, .03, A, 0, y + .1, 0, [1.3, .4, 0]), toro(.4, .022, A, 0, y + .1, 0, [1.9, -.5, 0])); } return g;
    },
    piso(w) { w.fio('#9ff0ff'); if (w.meio) { for (const x of [-.42, .42]) w.poe(box(.04, .02, 1, ouro(), x, .01, 0)); if (w.z % 4 < 1) w.poe(estrela(.4, brilha('#e8c46a'), std('#4a7ac0', plasterT()))); } else if (w.beira && w.n > .84) w.poe(cristal(w.s, ['#8fe4ff', '#c4b0ff', '#ffc0e4'][w.s % 3], 4), w.bx * .36, -.04, w.bz * .36, .55 + hash(w.s) * .35); }, pinga: 1, fundo: ['ilhaV', 14], cor: '#8fbce4',
  },
  vazio: {
    abismo: 'estrelas', cores: ['#02030c', '#141c54', '#5a68cc', '#ffffff'], lado: PISO.vazio,
    parede(w) { const m = std('#e4e8fa', PISO.vazio()), h = w.baixa ? .5 : 1.6 + hash(w.s) * 2; w.poe(box(.96, h, .96, m, 0, h / 2, 0, [0, (w.n - .5) * .2, 0])); if (w.n > .5) w.poe(box(.4, .4, .4, m, .1, h + .55, 0, [w.n * 5, w.n * 9, 0])); },
    coluna(h, s) {
      const m = std('#7a86cc', PISO.vazio()), l = gema(['#ffcf7a', '#ff9ab4', '#8ff0d0'][s % 3], .8), g = G(cyl(.46, .54, .16, 8, m, 0, .08, 0), cyl(.38, .42, .1, 8, m, 0, .2, 0)); if (h > 2) { for (let i = 0; i < 5; i++) g.add(cyl(.27, .27, .44, 8, m, (hash(i, s) - .5) * i * .12, .5 + i * .62, (hash(s, i) - .5) * i * .12, [(hash(i, s + 1) - .5) * i * .14, i, (hash(i, s + 2) - .5) * i * .14])); for (let i = 0; i < 4; i++) g.add(ball(.09, l, 0, .8 + i * .62, 0)); return g; }
      for (let i = 0; i < 4; i++) { const a = i * 1.5708 + .7854; g.add(cyl(.045, .06, .8, 5, m, Math.cos(a) * .3, .62, Math.sin(a) * .3, [Math.sin(a) * -.18, 0, Math.cos(a) * .18])); } const o = mesh(chato(new THREE.OctahedronGeometry(.23)), l, 0, .72, 0); o.scale.y = 1.5; g.add(o, toro(.3, .045, m, 0, 1.06, 0, [1.5708, 0, 0])); return g; // lembrança presa numa gaiola
    },
    piso(w) { w.fio('#a8bcff'); if (w.meio && w.z % 5 < 1) w.poe(estrela(.42, std('#7f8cd0', plasterT()), std('#c4ccf4', plasterT()))); else if (w.beira && w.n > .8) w.poe(box(.3, .2, .3, std('#dfe4f8', PISO.vazio()), 0, 0, 0, [w.n * 7, w.n * 11, w.n]), w.bx * .8, -.35 - hash(w.s) * .8, w.bz * .8); }, pinga: 1, fundo: ['lembranca', 13], cor: '#b8c4f0',
  },
};
export const estiloDe = d => d.world || d.sea ? null : E[d.estilo || d.biome] || null, pisoDe = d => PISO[d.estilo || d.biome] || slab;
/** o que muda no tema de uma masmorra: ar, luz, tipo de chão. A chave é o começo do nome do andar */
const natural = (c, side) => t => { const q = { ...t['.'], k: 'nat', c, side }, m = { ...q, solid: 1, walk: false }; return { ...t, '.': q, T: { ...m, prop: 'wall' }, b: { ...m, prop: 'wall' }, W: { ...m, prop: 'wall' }, P: { ...m, prop: 'pillar' } }; };
const AR = {
  lyngvi: { estilo: 'lyngvi', sea: 0, tiles: natural('#eef4ff', '#8fa8dc'), ray: '#9fffe0' },
  psig: { estilo: 'valhalla', sea: 0, biome: 'areia', tiles: natural('#d4dc86', '#9a6a4a'), ground: { field: 'grass', way: 'dirt', wayColor: '#e8cf94', ks: .22, tint: ['#f8ffd8', '#ffeaa8'] }, sky: '#e89a5c', hemi: ['#fffaf0', '#b89a7c', 2], sun: ['#ffe8b8', 2.3], ray: '#ffe0a0', air: 'vaga', look: { amb: '#f4e0c4', cloud: .22, aurora: 0, shade: [1, .9, 1.04], high: [1.06, 1.02, .9], sat: 1.02, mist: ['#ffc890', -5, -.8, .4, 2.2] } },
  passo: { estilo: 'passo', sea: 0, tiles: natural('#f0cfa0', '#f0dcd0'), sky: '#7a3a3c', hemi: ['#fff0dc', '#c08068', 1.75], sun: ['#ffe0b0', 2.2], ray: '#ffd9a0', ground: { field: 'dune', way: 'dirt', wayColor: '#e8c090', ks: .15, tint: ['#fff4e0', '#f4d0a8'] }, look: { amb: '#ecdccc', cloud: .28, shade: [.98, .9, 1.08], sat: .96, mist: ['#b8705a', -6, -1.4, .3, 2.2] } },
  panu: { estilo: 'juizo', sky: '#1a1024', look: { amb: '#e8dccc', mist: ['#7a4a3a', -5, -.8, .4, 2.2] }, hemi: ['#fff4e4', '#a8809c', 1.9] },
  piara: { estilo: 'afundada', ray: '#8fe0ff' },
  torre: { enfeite: ['crystal', 'crystal', 'crystal'], sky: '#1a3a7c', ray: '#bfe4ff', hemi: ['#f4faff', '#8fa4e0', 1.75], look: { amb: '#dce8f8', cloud: 0, caustic: .16, mist: ['#4a86cc', -5, -.8, .42, 2.2] } },
};
export const arDe = (id, tema) => { const a = AR[id.replace(/\d+$/, '')]; return a ? { ...a, tiles: a.tiles ? a.tiles(tema.tiles) : tema.tiles, look: { ...tema.look, ...a.look } } : {}; };

/** monta uma casa de parede no estilo do lugar; devolve falso quando o estilo usa a parede antiga */
export function parede(F, e, t, x, z) {
  if (!e.parede) return false; const at = F.at, ok = (a, b) => { const q = at(a, b); return q && !q.prop; }, muro = (a, b) => at(a, b)?.prop === 'wall', frente = (a, b) => ok(a - 1, b) || ok(a, b - 1) || ok(a - 1, b - 1), alto = (a, b) => muro(a, b) && !frente(a, b);
  // uma parede alta sozinha só atrapalha a vista: vira mureta
  const baixa = frente(x, z) || !(alto(x + 1, z) || alto(x - 1, z) || alto(x, z + 1) || alto(x, z - 1)), n = hash(x * 1.7 + 3, z * 2.3 + 1), s = x * 13 + z * 7;
  const w = { ...casa(F, t, x, z, n, s, (a, b) => !muro(a, b)), baixa: !!baixa, brilho(y, d, c, r, k) { const X = w.x + w.fx * (.5 + d), Z = w.z + w.fz * (.5 + d), g = glow(c, 2.4, .36); g.position.set(X, t.h + y, Z); F.scene.add(g); F.lit(X + w.fx * .4, t.h + y - .3, Z + w.fz * .4, c, r, k, .03); },
    face(f) { for (const [fx, fz, r] of [[1, 0, Math.PI / 2], [0, 1, 0]]) { if (!ok(x + fx, z + fz)) continue; w.fx = fx; w.fz = fz; const g = new THREE.Group(); f(g, (x + z) % 4 === 0 ? 0 : (x + z) % 4 === 2 ? 1 : 2); g.position.set(w.x + fx * .5, t.h, w.z + fz * .5); g.rotation.y = r; F.stat.add(g); } } };
  e.parede(w); return true;
}
/** o que parede e piso têm em comum: poe() assenta uma peça na casa; borda() e fio() seguem só os lados abertos */
const casa = (F, t, x, z, n, s, aberto) => { const cx = x + .5, cz = z + .5, w = { F, x: cx, z: cz, h: t.h, n, s, poe(o, X = 0, Y = 0, Z = 0, k = 1) { const g = new THREE.Group(); g.add(o); if (k !== 1) o.scale.multiplyScalar(k); g.position.set(cx + X, t.h + Y, cz + Z); F.stat.add(g); },
  borda(y, m, l = .06, a = .05) { for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (aberto(x + i, z + j)) w.poe(box(i ? l : 1.06, a, j ? l : 1.06, m, i * .5, y, j * .5)); },
  fio(c) { w.borda(.012, brilha(c), .05, .05); }, algas(q, y, r) { for (let k = 0; k < q; k++) F.kelp.add(cx + (hash(k, s) - .5) * r * 2, t.h + y - .03, cz + (hash(s, k) - .5) * r * 2, .3 + hash(k, s + 2) * .4, ['#3fc0a8', '#2f8fae', '#7bd0a0'][k % 3], [0, 1, 0], 1, 0, .5); } }; return w; };
export function piso(F, e, t, x, z) {
  if (!e.piso) return; const at = F.at, v = (a, b) => !at(x + a, z + b), bx = v(1, 0) ? 1 : v(-1, 0) ? -1 : 0, bz = v(0, 1) ? 1 : v(0, -1) ? -1 : 0;
  e.piso({ ...casa(F, t, x, z, hash(x * 2.1 + 5, z * 1.3 + 9), x * 13 + z * 7, (a, b) => !at(a, b)), meio: x === 14 && !!at(13, z) && !!at(15, z), beira: !!(bx || bz), bx, bz });
}

/** coisas grandes fora do caminho; as de 'chao' nascem no fundo do abismo e as outras flutuam ou boiam */
const pico = (r, h, n, m, x, z, s) => { const g = new THREE.ConeGeometry(r, h, 7, n), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / h + .5, k = .78 + vnoise(i * 1.9 + s, y * 5 + s) * .55; p.setXYZ(i, p.getX(i) * k + (vnoise(y * 3 + s, 4) - .5) * r * .7, p.getY(i), p.getZ(i) * k); } return mesh(chato(g), m, x, h / 2, z); };
const FUNDO = {
  espeto(g, s, c) { const m = std(c, rockT()); for (let i = 0; i < 4; i++) { const h = 1.6 + hash(i, s) * 2.6, r = .5 + hash(s, i) * .5; g.add(pico(r, h, 4, m, (i % 2 - .5) * 1.7, ((i >> 1) - .5) * 1.5, s + i)); } if (c === '#5a3426') g.add(chapa(2.1, brilha('#ff7a20'), 0, 0)); },
  raizona(g, s, c) { const m = std(c, rockT()); for (let i = 0; i < 2; i++) { const a = hash(i, s) * 6; g.add(toro(2.2 + hash(s, i), .34 + hash(i, s) * .24, m, 0, .4, i * .8, [0, a, .3], 3.4)); } for (let i = 0; i < 2; i++) { const q = cogu(2.2 - i, ['#7ff0c0', '#ffd98a'][(s + i) % 2]); q.position.set(.5 - i, 1.6, 1.6); g.add(q); } },
  tumulo(g, s, c) { const m = std(c, slab()), d = std('#4a4060', rockT()); g.add(rock(1.5, s, c)); if (s % 2) { g.add(cyl(.06, .16, 3, 6, d, .2, 1.9, 0, [0, 0, .1])); for (let i = 0; i < 6; i++) g.add(cyl(.02, .07, 1.3, 5, d, (i % 2 ? .45 : -.4), 2.2 + i * .28, 0, [i * .3 - .5, 0, i % 2 ? -.9 : .9])); g.add(box(.5, .8, .16, m, -.7, .8, .5, [0, .5, .15])); } else { g.add(box(1.5, 1.6, 1.5, m, 0, 1.2, 0), box(1.8, .2, 1.8, m, 0, 2.05, 0), cone(1.3, 1.1, 4, d, 0, 2.7, 0, [0, .7854, 0])); for (const [x, z, r] of [[.77, 0, 1.5708], [0, .77, 0]]) g.add(box(.4, .8, .04, brilha('#ffb890'), x, 1.1, z, [0, r, 0])); } }, // capela ou árvore seca
  ruina(g, s, c) { if (s % 3 === 0) { const q = Lands.obelisk(3); q.scale.setScalar(1.15); q.rotation.set(.16, hash(s) * 2, -.24); q.position.y = -.5; g.add(q); } else { const p = Lands.lotus(3); p.position.y = -.3; p.rotation.z = (hash(s) - .5) * .5; g.add(p); if (s % 3 === 1) { const q = Lands.lotus(3); q.position.set(1.5, .1, .4); q.rotation.set(1.4, .4, .2); g.add(q); } } g.add(rock(1.2, s, c)); },
  pirambide(g, s, c) { const m = std(c, slab()); const q = cone(1.4, 1.7, 4, m, 0, 1, 0, [0, .7854, 0]), r = mesh(new THREE.ConeGeometry(1.4, 1, 4).rotateY(.7854).rotateX(3.1416), m, 0, -.36, 0); g.add(q, r, cone(.44, .54, 4, ouro(), 0, 1.62, 0, [0, .7854, 0]), box(2.02, .07, 2.02, ouro(), 0, .15, 0)); for (const [x, z, a] of [[.52, 0, 1.5708], [0, .52, 0]]) g.add(ball(.12, brilha('#ffe0a0'), x * 1.1, .95, z * 1.1, a ? [.5, 1, 1.6] : [1.6, 1, .5])); },
  ilhaV(g, s, c) { const m = std(c, PISO.torre()), k = ['#8fe4ff', '#c4b0ff', '#ffc0e4'][s % 3]; g.add(mesh(chato(new THREE.ConeGeometry(1.05, 2.1, 6, 2).rotateX(3.1416)), m, 0, -.5, 0), cyl(1.05, 1.05, .16, 6, m, 0, .58, 0), cyl(1.08, 1.08, .05, 6, ouro(), 0, .5, 0)); const q = cristal(s, k, 6); q.scale.setScalar(1.5); q.position.y = .62; g.add(q); },
  ilhaO(g, s, c) { const m = std('#a87a5c', rockT()); g.add(mesh(chato(new THREE.ConeGeometry(1.7, 2.6, 8, 3).rotateX(3.1416)), m, 0, -.7, 0), cyl(1.75, 1.65, .24, 10, std('#d8bc5a', plasterT()), 0, .66, 0)); if (s % 2) g.userData.copa = ['#fff0a0', '#f4c850', '#d89a34', '#a8682a']; else { const h = Lands.longhouse(2.4, 1.6, s); h.scale.setScalar(.62); h.position.y = .76; g.add(h); } },
  costela(g, s, c) { const m = std('#7a5a44', woodT()), d = std('#5a4030', woodT()); for (let i = 0; i < 5; i++) for (const k of [-1, 1]) g.add(toro(1.7 - Math.abs(i - 2) * .2, .13, m, 0, 1.6, i * .8 - 1.6, [0, 0, k > 0 ? -1.5 : 3.1], 1.5)); g.add(cyl(.2, .2, 4.6, 7, d, 0, .02, 0, [1.57, 0, 0]), cyl(.09, .13, 3.2, 7, d, .3, 1.5, .3, [.2, 0, .3]), box(1.4, .07, .07, d, .7, 2.5, .6, [0, .3, .3])); }, // casco afundado, com o mastro torto
  coluna(g, s, c) { const p = props.pillar(3); p.scale.setScalar(1.1); p.rotation.z = (hash(s) - .5) * .5; g.add(p, rock(1.3, s, c)); if (s % 2) { const q = props.pillar(3); q.position.set(1.4, .3, .8); q.rotation.set(1.35, .5, 0); g.add(q); } },
  mesa(g, s) { const m = std('#ffffff', estratos()); let y = 0; for (let i = 0; i < 3; i++) { const r = 2.1 - i * .42 + hash(i, s) * .3, h = .9 + hash(s, i) * .7; const o = mesh(rocha(r * 1.6, h, r * 1.6, s * 3 + i, s, .3, .1, [3, 2], .15 + i * .24), m, (hash(i, s + 2) - .5) * .5, y + h / 2, 0); o.rotation.y = i * .5 + s; g.add(o); y += h * .92; } if (s % 3 === 0) { const t = std('#f0e2c8', plasterT()); g.add(cone(.7, .9, 6, t, 0, y + .4, 0), box(.1, .5, .02, std('#c23a34', plasterT()), 0, y + 1, 0)); } },
  iceberg(g, s) { const m = std('#a4c8f4', rockT()), n = std('#f6faff', plasterT()); for (let i = 0; i < 3; i++) { const h = 1.1 + hash(i, s) * 1.5, r = .8 + hash(s, i) * .5, x = (i - 1) * 1.05, z = (hash(i, s + 3) - .5) * 1.2; g.add(pico(r, h, 2, m, x, z, s + i)); const t = pico(r * .6, h * .55, 2, n, x, z, s + i); t.position.y += h * .47; g.add(t); } g.add(cyl(2, 2.1, .16, 9, n, 0, .04, 0)); if (s % 4 === 0) { const d = std('#6a4630', woodT()); for (let i = 0; i < 4; i++) g.add(toro(.8, .07, d, 1.4, .5, i * .45 + .7, [0, 0, 2.6], 1.7)); g.add(cyl(.06, .08, 2.2, 6, d, 1.2, 1.1, 1.2, [.3, 0, .35])); } },
  /** pedaços do mundo que afundaram e ficaram sem cor */
  lembranca(g, s, c) { const m = std(c, PISO.vazio()), f = gema('#b4c0ec', .2), q = [() => Lands.longhouse(2.4, 1.8, s), () => Lands.lotus(3), () => Lands.obelisk(2.4), () => Lands.guardian('lobo'), () => Lands.adobe(2.6, 2.2, s), () => props.arch(1.6), () => Lands.guardian('esfinge')][s % 7](); q.traverse(o => { if (o.isMesh) o.material = f; }); q.scale.setScalar(.72); q.position.y = .6; q.rotation.set(.08, 0, (hash(s) - .5) * .4); g.add(mesh(chato(new THREE.ConeGeometry(1.35, 2.2, 7, 3).rotateX(3.1416)), m, 0, -.55, 0), cyl(1.4, 1.35, .16, 7, m, 0, .56, 0), q); const l = []; g.traverse(o => { if (o.isSprite) l.push(o); }); l.forEach(o => o.parent.remove(o)); },
  plateia(g, s) { const v = std('#a02038', plasterT()), d = std('#4a1420', woodT()); for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .95; g.add(box(.8, .2, .6, v, x, .5, 0), box(.8, .9, .18, v, x, .95, -.3), cyl(.4, .4, .18, 14, v, x, 1.36, -.3, [1.57, 0, 0]), box(.1, .5, .6, d, x - .45, .6, 0)); if (hash(i, s) > .35) { const m = mascara('#fff4ea', 1.25, hash(s, i) > .5); m.position.set(x, 1.36 + hash(i, s) * .1, .06); g.add(m, cone(.36, 1, 10, std('#24122e', plasterT()), x, .9, -.06)); } } g.add(box(.1, .5, .6, d, 1.88, .6, 0), box(4.2, .24, 1.3, d, 0, .2, 0)); },
}, NOCHAO = 'espeto ruina coluna mesa costela tumulo'.split(' ');
export function fundo(F, e) {
  const [k, n] = e.fundo || [], W = F.W, H = F.H, at = F.at, livre = (x, z, r) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (at(x + i, z + j)) return false; return true; }, L = [], chao = NOCHAO.includes(k), Y = e.nivel ?? -7;
  if (e.natural) for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) { const t = at(x, z); if (t?.walk && t.mat !== 's' && !t.wood && !t.stair) piso(F, e, t, x, z); }
  // (x, z) é onde a peça aparece na tela; quem nasce no fundo fica mais para trás, porque a câmera olha de cima
  if (k) for (let i = 0, f = 0; i < 700 && f < n * Math.max(1, H / 34); i++) {
    const x = -5 + hash(i, 3) * (W + 10) | 0, z = -4 + hash(i, 5) * (H + 9) | 0; if (!livre(x, z, k === 'plateia' ? 2 : chao ? 1 : 1 + i % 2) || (chao && !livre(x - 3, z - 3, 1)) || L.some(q => Math.hypot(q[0] - x, q[1] - z) < (chao ? 5 : 4.4))) continue; L.push([x, z]); f++;
    const g = new THREE.Group(), y = k === 'iceberg' ? Y : chao ? Y : -3.4 - hash(i, 7) * 1.6 + (/ilha|pira|lemb/.test(k) ? 1.4 : 0), d = chao ? -Y - 1.2 : 0; FUNDO[k](g, i, e.cor); g.position.set(x + .5 - d, y, z + .5 - d); g.rotation.y = k === 'plateia' ? Math.PI / 4 : hash(i) * 6; if (g.userData.copa) leafBall(F.leaf, g.position.x, y + 1.9, g.position.z, 1.3, g.userData.copa, i, 22, .8); F.stat.add(g);
  }
}

// ---------- abismo ----------
const MODO = { lava: 0, nevoa: 1, estrelas: 2, nuvens: 3, fundo: 4, areia: 5, palco: 6, gelo: 7, canion: 8 };
/** o plano que se vê muito abaixo do caminho; anda mais devagar que o chão, para parecer longe */
export function abismo(e, W, H) {
  const m = new THREE.ShaderMaterial({ uniforms: { uT: TIME, ...Object.fromEntries(['a', 'b', 'c', 'd'].map((k, i) => [k, { value: new THREE.Color(e.cores[i]) }])) }, defines: { M: MODO[e.abismo], PX: e.perto || e.nivel ? '0.' : '.3' },
    vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `uniform float uT;uniform vec3 a,b,c,d;varying vec3 w;
    vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
    float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i).x,h2(i+vec2(1,0)).x,f.x),mix(h2(i+vec2(0,1)).x,h2(i+vec2(1,1)).x,f.x),f.y);}
    float fb(vec2 p){float s=0.,k=.5;for(int i=0;i<4;i++){s+=ns(p)*k;p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;k*=.5;}return s/.94;}
    // x: distância até a emenda entre placas; y: número da placa
    vec2 vor(vec2 p){vec2 i=floor(p),f=fract(p);float m1=9.,m2=9.,n=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),o=h2(i+g),r=g+.15+o*.7-f;float l=dot(r,r);if(l<m1){m2=m1;m1=l;n=o.x;}else m2=min(m2,l);}return vec2(sqrt(m2)-sqrt(m1),n);}
    float est(vec2 p,float n){vec2 i=floor(p),f=fract(p)-.5,r=h2(i);vec2 o=f-(r-.5)*.7;float l=length(o),t=.55+.45*sin(uT*(1.+r.x*2.5)+r.y*40.);return step(n,r.y)*t*(smoothstep(.09,.0,l)+.55*max(0.,1.-abs(o.x)*34.)*max(0.,1.-abs(o.y)*3.2)+.55*max(0.,1.-abs(o.y)*34.)*max(0.,1.-abs(o.x)*3.2));}
    void main(){vec2 q=w.xz-cameraPosition.xz*PX;vec3 k=a;
    #if M==0
    float f=fb(q*.16+vec2(uT*.02,-uT*.012)),r=abs(fb(q*.075+vec2(0.,uT*.012)+7.)-.5);vec2 o=vor(q*.34+f*1.1);k=mix(a*.7,b*.5,f*.9+o.y*.35);float g=.7+.3*sin(uT*1.1+o.y*20.);k=mix(k,c,smoothstep(.17,.02,o.x)*g);k+=d*smoothstep(.055,.0,o.x)*.45*g;float v=smoothstep(.06,.02,r+(f-.5)*.05);k=mix(k,mix(c*.72,d,smoothstep(.56,.86,fb(q*.5+uT*.08))*.8),v*(1.-.72*smoothstep(.08,.24,o.x)*step(.42,o.y)));k+=c*smoothstep(.17,.05,r)*(1.-v)*.3;
    #elif M==1
    float f=fb(q*.1+vec2(uT*.03,uT*.012)),g=fb(q*.21-vec2(uT*.022,-uT*.03)+f*1.4);k=mix(a,b,smoothstep(.2,.7,f));k=mix(k,c,smoothstep(.42,.86,g)*.72);k+=d*est(q*.5+vec2(uT*.05,sin(uT*.2)*.3),.82)*.5;
    #elif M==2
    float f=fb(q*.07+uT*.004),g=fb(q*.13+f*2.2-uT*.006);k=mix(a,b,smoothstep(.36,.76,f));k=mix(k,c,smoothstep(.5,.86,g)*smoothstep(.4,.7,f)*.85);vec2 e=w.xz;k+=d*est((e-cameraPosition.xz*.18)*.9,.55)*.9+vec3(1.)*est((e-cameraPosition.xz*.5)*.48+9.,.72)+d*est((e-cameraPosition.xz*.1)*1.9+4.,.4)*.4;
    #elif M==3
    float f=fb(q*.12+vec2(uT*.03,0.)),g=fb(q*.12+vec2(uT*.03,0.)+vec2(.35,-.35)),n=smoothstep(.38,.62,f);k=mix(a,b,fb(q*.05));k=mix(k,mix(b*.92,c,clamp(.5+(f-g)*4.5,0.,1.)),n);k=mix(k,d,n*smoothstep(.03,.17,f-g)*.6);
    #elif M==4
    float f=fb(q*.09+uT*.012),g=fb(q*.16-uT*.01+f);k=mix(a,b,smoothstep(.25,.75,f));k=mix(k,c,smoothstep(.5,.95,g)*.34);float r=min(abs(fb(q*.28+uT*.05)-.5),abs(fb(q*.31-uT*.04+7.)-.5));k+=c*smoothstep(.05,.0,r)*.16;k+=d*est(q*.55+vec2(sin(uT*.2)*.2,-uT*.09),.8)*.42;
    #elif M==5
    float f=fb(q*.09),y=q.x*.7+q.y*1.1+f*7.;float r=.5+.5*sin(y*1.5-uT*.12);k=mix(a,b,smoothstep(.2,.8,f+r*.25));k=mix(k,c,smoothstep(.62,1.,r)*smoothstep(.3,.75,f)*.7);k+=d*est(q*.7,.86)*.45;k=mix(k,c,smoothstep(.55,.9,fb(q*.14+vec2(uT*.09,uT*.03)))*.25);
    #elif M==7
    vec2 v=q*.2+vec2(sin(uT*.07),cos(uT*.05))*.12+(fb(q*.4)-.5)*.5,o=vor(v);float f=fb(q*.1+uT*.015),s=fb(vec2(q.x*.07+uT*.012,q.y*.03));k=mix(a,b,smoothstep(.25,.8,f));k+=c*pow(max(0.,1.-abs(s-.5)*7.),3.)*.38;float l=smoothstep(.1+o.y*.16,.13+o.y*.16,o.x)*step(.34,o.y),u=smoothstep(.02+o.y*.16,.13+o.y*.16,o.x)*step(.34,o.y);k=mix(k,b*1.35+c*.12,u*.8);k=mix(k,d*mix(.74,1.02,fb(q*.5+o.y*9.)),l);k+=vec3(1.)*est(q*.8,.9)*.35*l;
    #elif M==8
    float f=fb(q*.075+3.)+(fb(q*.3)-.5)*.13,y=f*11.,s=floor(y),r=abs(fb(q*.045+11.)-.5),z=fract(y);k=mix(a,b,smoothstep(3.,8.,s+fract(s*.37)*1.4));k=mix(k*.58,k,smoothstep(.0,.3,z));k=mix(k,c,smoothstep(.82,.97,z)*.42*smoothstep(3.,7.,s));k*=.92+.16*fb(q*1.1);float v=smoothstep(.036,.026,r);k=mix(k,a*.7,smoothstep(.075,.036,r)*.6);k=mix(k,d*(.7+.4*fb(vec2(q.x*.6+uT*.2,q.y*.6-uT*.12))),v);k+=vec3(1.,.95,.8)*est(q*1.3,.8)*.4*v;
    #else
    float f=fb(q*.08+uT*.01);k=mix(a,b,smoothstep(.3,.8,f));vec2 o=fract(q*.075+.5)-.5,n=floor(q*.075+.5);vec2 r=h2(n)-.5;o-=r*.4;o.x*=.75;float l=length(o)+.02*sin(uT*.5+r.x*20.);k+=c*smoothstep(.3,.27,l)*.34+d*smoothstep(.3,.0,l)*.16;k+=d*est(q*.6+vec2(sin(uT*.15)*.4,uT*.05),.8)*.45;
    #endif
    gl_FragColor=vec4(k,1.);
    #include <colorspace_fragment>
    }` });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(260, 260).rotateX(-Math.PI / 2), m); o.position.set(W / 2, e.nivel ?? -7, H / 2); return o;
}
/** manchas do piso que mudam o passo (vidro escorregadio, liq corrente): a borda arredonda e some no chão */
export function mancha(F, P, liq, lado) {
  const tem = new Set(P.map(q => q.join())), p = [], b = [], n = 4; for (const [x, z] of P) { const y = F.at(x, z).h + .035, V = []; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (!tem.has((x + i) + ',' + (z + j))) V.push([x + i, z + j]); const D = (X, Z) => { let d = .8; for (const [a, c] of V) d = Math.min(d, Math.hypot(Math.max(a - X, 0, X - a - 1), Math.max(c - Z, 0, Z - c - 1))); return d; }; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) for (const [a, c] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) { const X = x + (i + a) / n, Z = z + (j + c) / n; p.push(X, y, Z); b.push(D(X, Z), liq ? lado(x, z) : 0); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('bo', new THREE.Float32BufferAttribute(b, 2)); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: TIME }, defines: { LIQ: liq ? 1 : 0 }, vertexShader: 'attribute vec2 bo;varying vec2 e;varying vec3 w;void main(){e=bo;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float uT;varying vec2 e;varying vec3 w;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){float r=e.x+(ns(w.xz*1.7)-.5)*.24,o=smoothstep(.1,.17,r),b=smoothstep(.26,.15,r)*o;vec3 k;float a;
    #if LIQ==1
    float s=ns(vec2(w.x*.9-e.y*uT*1.9,w.z*3.2)),t=smoothstep(.55,.8,s);k=mix(vec3(.16,.52,.86),vec3(.75,.95,1.),t);a=o*(.42+t*.4)+b*.3;
    #else
    float s=w.x-w.z+ns(w.xz*.5)*2.,t=smoothstep(.93,.99,sin(s*1.3+uT*.5))+smoothstep(.95,.99,sin(s*2.9+1.+uT*.5))*.6,c=ns(w.xz*1.1);k=mix(vec3(.05,.2,.27),vec3(.2,.46,.56),c)+t*.5;a=o*(.5+c*.1+t*.2);
    #endif
    gl_FragColor=vec4(k+b*vec3(.3,.42,.45),min(1.,a+b*.3));
    #include <colorspace_fragment>
    }` })); m.renderOrder = 1; return m;
}
