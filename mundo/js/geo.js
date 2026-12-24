// Construtor de geometria: junta peças coloridas numa malha só.
import * as THREE from 'three';
const v = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3(), I4 = new THREE.Matrix4();
const FORA = [.985, .985], cacheC = new Map(); export const corL = c => { if (c && c.isColor) return c; let k = cacheC.get(c); if (!k) cacheC.set(c, k = new THREE.Color(c)); return k; };

// Nas construções o uv não é textura, é material (matObra, em obras.js, lê): a parte inteira de u diz qual (2 parede, 3 telha, 4 vidro, 5 madeira, 6 tábuas, 7 bandeirinha) e o resto é medida.
// Estas cores são sempre madeira: caixa, cilindro, viga e tubo já saem com o veio no comprido.
const MADEIRA = new Set(['#8a6242', '#a98560', '#94714f', '#6d5138', '#7d5436', '#8a5a3a', '#b98a5c', '#9c6b43', '#a9794c', '#c9a06c', '#6b4a34', '#7a5840', '#6c4c36', '#7d6048', '#8f7258', '#6a4e39', '#5a3f2d', '#6b4a32', '#7a5238', '#5a4030', '#e9dfcf', '#6b5646', '#a07a56', '#5c4632']);
export class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.b = []; this.i = []; this.m = new THREE.Matrix4(); this.pilha = []; this.mt = 0; this.y0 = 0; this.ns = 0; }
  // material das próximas peças; na parede, y0 é o nível do chão, para a umidade subir do pé
  mat(k = 0, y0 = 0) { this.mt = k; this.y0 = y0; return this; }
  veio(c) { return this.mt === 5 || (!this.mt && MADEIRA.has(c)) ? (this.ns += 7.31) % 61 : -1; }
  // matriz corrente
  em(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1) { this.pilha.push(this.m.clone()); this.m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), typeof s === 'number' ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s))); return this; }
  sai() { this.m = this.pilha.pop(); return this; }
  vert(x, y, z, nx, ny, nz, c, uu = .985, vv = .985, bal = 0) { v.set(x, y, z).applyMatrix4(this.m); n.set(nx, ny, nz).applyMatrix3(nm.getNormalMatrix(this.m)).normalize(); if (this.mt === 2) { uu = 2.5; vv = v.y - this.y0; } this.p.push(v.x, v.y, v.z); this.n.push(n.x, n.y, n.z); this.c.push(c.r, c.g, c.b); this.u.push(uu, vv); this.b.push(bal); return this.p.length / 3 - 1; }
  junta(g, c, o = {}) { // geometria do three
    const P = g.attributes.position, Nn = g.attributes.normal, b = this.p.length / 3; c = corL(c); const k = new THREE.Color();
    for (let i = 0; i < P.count; i++) { let cc = c; if (o.cor) { k.copy(c); o.cor(k, P.getX(i), P.getY(i), P.getZ(i)); cc = k; } this.vert(P.getX(i), P.getY(i), P.getZ(i), Nn.getX(i), Nn.getY(i), Nn.getZ(i), cc, ...(o.uv ? o.uv(P.getX(i), P.getY(i), P.getZ(i), i) : FORA), o.bal ? o.bal(P.getX(i), P.getY(i), P.getZ(i)) : 0); }
    if (g.index) for (const i of g.index.array) this.i.push(b + i); else for (let i = 0; i < P.count; i++) this.i.push(b + i); return this;
  }
  caixa(w, h, d, c, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
    const k = this.veio(c), uv = k < 0 ? null : w >= h && w >= d ? (X, Y, Z) => [5.5 + (Y / h + Z / d) * .48, X + k] : h >= d ? (X, Y, Z) => [5.5 + (X / w + Z / d) * .48, Y + k] : (X, Y, Z) => [5.5 + (X / w + Y / h) * .48, Z + k];
    this.em(x, y, z, ry, rx, rz); this.junta(new THREE.BoxGeometry(w, h, d), c, { uv }); return this.sai();
  }
  cil(r1, r2, h, c, x = 0, y = 0, z = 0, lados = 12, rx = 0, rz = 0, ry = 0, aberto = false) { const k = this.veio(c), G = new THREE.CylinderGeometry(r1, r2, h, lados, 1, aberto); this.em(x, y, z, ry, rx, rz); this.junta(G, c, { uv: k < 0 ? null : (X, Y, Z, i) => [5.02 + .96 * G.attributes.uv.getX(i), Y + k] }); return this.sai(); }
  bola(r, c, x = 0, y = 0, z = 0, s = [1, 1, 1], d = 14) { this.em(x, y, z, 0, 0, 0, s); this.junta(new THREE.SphereGeometry(r, d, Math.max(6, d * .7 | 0)), c); return this.sai(); }
  torno(pts, c, lados = 16, o) { this.junta(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), lados), c, o); return this; }
  viga(a, b, r, c, lados = 6) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length(); this.pilha.push(this.m.clone()); this.m.multiply(new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1))); const k = this.veio(c), G = new THREE.CylinderGeometry(r, r, L, lados); this.junta(G, c, { uv: k < 0 ? null : (X, Y, Z, i) => [5.02 + .96 * G.attributes.uv.getX(i), Y + k] }); return this.sai(); }
  tubo(pts, rs, c, lados = 7, bal = 0, cor2) {
    const ve = this.veio(c); let al = ve; c = corL(c); const c2 = cor2 ? corL(cor2) : c, q = new THREE.Color(); let a = -1; const N = pts.length; const T = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3();
    for (let k = 0; k < N; k++) {
      const p = pts[k], g = pts[Math.min(N - 1, k + 1)], h = pts[Math.max(0, k - 1)]; T.set(g[0] - h[0], g[1] - h[1], g[2] - h[2]).normalize(); X.set(0, 0, 1); if (Math.abs(T.z) > .9) X.set(1, 0, 0); Y.crossVectors(T, X).normalize(); X.crossVectors(Y, T).normalize(); q.copy(c).lerp(c2, k / (N - 1));
      if (ve >= 0 && k) al += Math.hypot(p[0] - h[0], p[1] - h[1], p[2] - h[2]); const b = this.p.length / 3; for (let s = 0; s <= lados; s++) { const w = s / lados * Math.PI * 2, cx = Math.cos(w), sy = Math.sin(w), nx = X.x * cx + Y.x * sy, ny = X.y * cx + Y.y * sy, nz = X.z * cx + Y.z * sy; this.vert(p[0] + nx * rs[k], p[1] + ny * rs[k], p[2] + nz * rs[k], nx, ny, nz, q, ve < 0 ? .985 : 5.02 + .96 * s / lados, ve < 0 ? .985 : al, bal * (k / (N - 1)) ** 1.6); }
      if (k) for (let s = 0; s < lados; s++) this.i.push(a + s, a + s + 1, b + s, b + s, a + s + 1, b + s + 1); a = b;
    } return this;
  }
  // vidraça com cortina, virada para +z: retângulo ou, com `lados`, disco. s sorteia a cortina
  vidro(w, h, x, y, z, s, lados = 0) {
    const mt = this.mt, c = corL('#2a3438'), b = this.p.length / 3, k = (s | 0) % 8 * 2; this.mt = 0; const V = (X, Y) => this.vert(x + X * w, y + Y * h, z, 0, 0, 1, c, 4.02 + .96 * (X + .5), k + .01 + .98 * (Y + .5));
    if (lados) { V(0, 0); for (let i = 0; i <= lados; i++) { const a = i / lados * Math.PI * 2; V(Math.cos(a) * .5, Math.sin(a) * .5); if (i) this.i.push(b, b + i, b + i + 1); } } else { V(-.5, -.5); V(.5, -.5); V(-.5, .5); V(.5, .5); this.i.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); } this.mt = mt; return this;
  }
  // carta de folhagem: quadrado com textura (cel 0..3) e normal de esfera
  carta(x, y, z, t, cx, cy, cz, giro, incl, cel, c, bal, achata = 1) {
    const dx = x - cx, dy = y - cy, dz = z - cz, u0 = (cel % 2) * .5, v0 = .5 - (cel / 2 | 0) * .5, D = new THREE.Vector3(dx, dy + .001, dz).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), D), e = new THREE.Quaternion().setFromEuler(new THREE.Euler(incl[0], incl[1], giro)); q.multiply(e); const b = this.p.length / 3, k = new THREE.Vector3();
    for (const [a, h] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { k.set(a * t, h * t * achata, 0).applyQuaternion(q); const X = x + k.x, Y = y + k.y, Z = z + k.z; this.vert(X, Y, Z, (X - cx), (Y - cy) * 1.1 + .35 * t, (Z - cz), c, u0 + (a * .5 + .5) * .49 + .004, v0 + (h * .5 + .5) * .49 + .004, bal); }
    this.i.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); return this;
  }
  fim() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('aBal', new THREE.Float32BufferAttribute(this.b, 1)); g.setIndex(this.i); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
  }
}
