// Os dois tipos de cenário: diagonal "pintado" (vila, santuário) e mapa-múndi 3D.
import * as THREE from 'three';
import { tileTex, glowTex, toTex, makeSprite, personFrames, monFrames } from './sprites.js';
import { MAPS } from './data.js';

const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const vnoise = (x, z) => { const X = Math.floor(x), Z = Math.floor(z), u = x - X, v = z - Z, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v), m = (a, b, k) => a + (b - a) * k; return m(m(hash(X, Z), hash(X + 1, Z), s), m(hash(X, Z + 1), hash(X + 1, Z + 1), s), t); };
const smooth = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

let brushT, slabT;
function brush() { // pinceladas em cinza claro, multiplicadas pela cor dos vértices
  if (brushT) return brushT;
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#d4d4d4'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { const x = hash(i, 1) * 512, y = hash(i, 2) * 512, l = 8 + hash(i, 3) * 26, a = -.5 + hash(i, 4) * 1.1, v = 176 + hash(i, 5) * 79 | 0; g.strokeStyle = `rgba(${v},${v},${v},.42)`; g.lineWidth = 2 + hash(i, 6) * 6; g.lineCap = 'round'; for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) { if (x + ox < -40 || x + ox > 552 || y + oy < -40 || y + oy > 552) continue; g.beginPath(); g.moveTo(x + ox, y + oy); g.lineTo(x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l); g.stroke(); } }
  brushT = new THREE.CanvasTexture(c); brushT.wrapS = brushT.wrapT = THREE.RepeatWrapping; brushT.colorSpace = THREE.SRGBColorSpace; brushT.anisotropy = 4; return brushT;
}
function slab() { // lajes com entalhe de onda
  if (slabT) return slabT;
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.drawImage(brush().image, 0, 0, 256, 256);
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { const X = x * 128, Y = y * 128; g.strokeStyle = 'rgba(40,50,70,.75)'; g.lineWidth = 5; g.strokeRect(X, Y, 128, 128); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(X + 5, Y + 122); g.lineTo(X + 5, Y + 5); g.lineTo(X + 122, Y + 5); g.stroke(); if ((x + y) % 2) { g.strokeStyle = 'rgba(50,80,110,.6)'; g.lineWidth = 5; g.strokeRect(X + 24, Y + 24, 80, 80); g.beginPath(); for (let a = 0; a < 9; a += .2) g.lineTo(X + 64 + Math.cos(a) * a * 3.4, Y + 64 + Math.sin(a) * a * 3.4); g.stroke(); } }
  slabT = new THREE.CanvasTexture(c); slabT.wrapS = slabT.wrapT = THREE.RepeatWrapping; slabT.colorSpace = THREE.SRGBColorSpace; return slabT;
}
const paint = (color, tex = brush(), o = {}) => new THREE.MeshLambertMaterial({ color, map: tex, ...o });
export function glow(color, size, o = .8) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.setScalar(size); return s; }
const mesh = (g, m, x = 0, y = 0, z = 0, sh = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = sh; o.receiveShadow = true; return o; };

// ---------- peças ----------
function house(w, d, roof, seed) {
  const g = new THREE.Group(), H = 1.7, wall = paint('#f1dfc0'), wood = paint('#7b4a30'), R = paint(roof, tileTex('roof').clone());
  R.color.set(roof); R.map.repeat.set(w / 1.6, 1.4); R.map.needsUpdate = true;
  g.add(mesh(new THREE.BoxGeometry(w - .5, H, d - .5), wall, 0, H / 2, 0), mesh(new THREE.BoxGeometry(w - .4, .35, d - .4), paint('#8d93a6'), 0, .17, 0));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(.16, H, .16), wood, x * (w / 2 - .25), H / 2, z * (d / 2 - .25)));
  const rh = 1.25, half = d / 2 + .1, L = Math.hypot(rh, half), a = Math.atan2(rh, half);
  for (const s of [-1, 1]) { const p = mesh(new THREE.BoxGeometry(w + .25, .14, L + .12), R, 0, H + rh / 2, s * half / 2); p.rotation.x = s * a; g.add(p); }
  const tri = new THREE.Shape([new THREE.Vector2(-d / 2 + .25, 0), new THREE.Vector2(d / 2 - .25, 0), new THREE.Vector2(0, rh - .1)]);
  const gable = new THREE.ExtrudeGeometry(tri, { depth: w - .55, bevelEnabled: false }); gable.rotateY(Math.PI / 2); g.add(mesh(gable, wall, -(w - .55) / 2, H, 0));
  g.add(mesh(new THREE.BoxGeometry(.7, 1.15, .1), wood, -w * .18, .58, d / 2 - .22), mesh(new THREE.SphereGeometry(.05), paint('#ffd76a'), -w * .18 + .22, .6, d / 2 - .14));
  const lit = new THREE.MeshBasicMaterial({ color: '#ffd98a' });
  const win = (x, z, r) => { const q = new THREE.Group(); q.add(mesh(new THREE.BoxGeometry(.66, .66, .08), wood), mesh(new THREE.BoxGeometry(.5, .5, .1), lit, 0, 0, 0, false), mesh(new THREE.BoxGeometry(.05, .5, .12), wood), mesh(new THREE.BoxGeometry(.8, .16, .24), paint('#4e8a48'), 0, -.42, .08)); for (let i = 0; i < 4; i++) q.add(mesh(new THREE.IcosahedronGeometry(.09, 0), paint(['#ff7a66', '#ffd35e', '#ff9ec4'][(i + seed) % 3]), -.27 + i * .18, -.3, .14)); q.position.set(x, 1.05, z); q.rotation.y = r; return q; };
  g.add(win(w * .2, d / 2 - .22, 0), win(w / 2 - .22, 0, Math.PI / 2)); g.add(mesh(new THREE.BoxGeometry(.4, 1.1, .4), paint('#8d93a6'), w * .25, H + 1.1, -d * .22));
  return g;
}
let beamT; function beamTex() { if (beamT) return beamT; const c = document.createElement('canvas'); c.width = 4; c.height = 64; const g = c.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 64); q.addColorStop(0, '#000'); q.addColorStop(1, '#000'); q.addColorStop(.12, '#fff'); q.addColorStop(.5, '#777'); g.fillStyle = q; g.fillRect(0, 0, 4, 64); return beamT = new THREE.CanvasTexture(c); }
function lighthouse() {
  const g = new THREE.Group(); let y = 0;
  g.add(mesh(new THREE.CylinderGeometry(1.75, 1.9, .5, 12), paint('#8d93a6'), 0, .25, 0)); y = .5;
  for (let i = 0; i < 6; i++) { const r = 1.45 - i * .11; g.add(mesh(new THREE.CylinderGeometry(r - .11, r, .95, 16), paint(i % 2 ? '#e2604b' : '#fbf1df'), 0, y + .475, 0)); y += .95; }
  g.add(mesh(new THREE.CylinderGeometry(1.25, 1.1, .22, 16), paint('#3f4a63'), 0, y + .1, 0));
  g.add(mesh(new THREE.CylinderGeometry(.62, .62, 1, 10), new THREE.MeshBasicMaterial({ color: '#9fc7d4', transparent: true, opacity: .55 }), 0, y + .7, 0, false));
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; g.add(mesh(new THREE.CylinderGeometry(.03, .03, .45), paint('#3f4a63'), Math.cos(a) * 1.15, y + .4, Math.sin(a) * 1.15)); }
  g.add(mesh(new THREE.ConeGeometry(.95, .8, 12), paint('#c2503d'), 0, y + 1.6, 0)); g.add(mesh(new THREE.BoxGeometry(.8, 1.3, .3), paint('#7b4a30'), 0, 1.1, 1.38));
  const fl = glow('#ffc65c', 6, 0); fl.position.y = y + .7; const beam = new THREE.Group();
  for (const s of [0, Math.PI]) { const b = new THREE.Mesh(new THREE.ConeGeometry(1.1, 11, 12, 1, true).rotateZ(Math.PI / 2).translate(5.5, 0, 0), new THREE.MeshBasicMaterial({ color: '#ffe2a0', alphaMap: beamTex(), transparent: true, opacity: .3, blending: THREE.AdditiveBlending, depthWrite: false, side: 2 })); b.rotation.y = s; beam.add(b); }
  beam.position.y = y + .7; beam.visible = false; g.add(fl, beam); g.userData = { fl, beam }; return g;
}
function tree(s, kind) {
  const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(.13, .2, .9, 6), paint('#7b4a30'), 0, .45, 0));
  const c = kind ? ['#3d8f62', '#4aa56c', '#6cbf74'] : ['#4f9b4c', '#6bb553', '#93cc60'];
  [[0, 1.2, 0, .78], [.35, 1.55, .15, .55], [-.33, 1.65, .1, .55], [.02, 2.05, 0, .52]].forEach(([x, y, z, r], i) => { const m = mesh(new THREE.IcosahedronGeometry(r, 1), paint(c[Math.min(i, 2)]), x, y, z); m.scale.y = .85; g.add(m); });
  g.scale.setScalar(s); return g;
}
function lampPost(color) { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(.42, .5, .25, 8), paint('#8d93a6'), 0, .12, 0), mesh(new THREE.CylinderGeometry(.07, .09, 1.2, 6), paint('#3f4a63'), 0, .75, 0), mesh(new THREE.OctahedronGeometry(.27), new THREE.MeshBasicMaterial({ color }), 0, 1.62, 0)); const s = glow(color, 2.4, .7); s.position.y = 1.62; g.add(s); g.userData.fl = s; return g; }
function chest() { const g = new THREE.Group(), w = paint('#b0632f'), m = paint('#ffd35e'); g.add(mesh(new THREE.BoxGeometry(.8, .42, .55), w, 0, .21, 0), mesh(new THREE.BoxGeometry(.12, .2, .06), m, 0, .42, .29)); const lid = new THREE.Group(); lid.add(mesh(new THREE.CylinderGeometry(.275, .275, .8, 10, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2), w, 0, 0, .275)); for (const x of [-.36, .36]) g.add(mesh(new THREE.BoxGeometry(.08, .45, .58), m, x, .22, 0)); lid.position.set(0, .42, -.275); g.add(lid); g.userData.lid = lid; return g; }
function brazier() { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(.5, .6, .3, 8), paint('#6f8fb0'), 0, .15, 0), mesh(new THREE.CylinderGeometry(.16, .24, .7, 8), paint('#5b7696'), 0, .6, 0), mesh(new THREE.CylinderGeometry(.52, .26, .35, 10), paint('#c98a4a'), 0, 1.1, 0)); const f = new THREE.Group(); for (const [r, c] of [[.32, '#ff8a3c'], [.2, '#ffe08a']]) { const m = mesh(new THREE.ConeGeometry(r, r * 3, 7), new THREE.MeshBasicMaterial({ color: c }), 0, 1.25 + r * 1.3, 0, false); f.add(m); } const s = glow('#ff9d4d', 4.5, .75); s.position.y = 1.7; f.add(s); f.visible = false; g.add(f); g.userData.fl = f; return g; }
function pillar(h) { const g = new THREE.Group(), m = paint('#7fa6c4'); g.add(mesh(new THREE.BoxGeometry(.95, .3, .95), m, 0, .15, 0), mesh(new THREE.CylinderGeometry(.33, .38, h, 10), m, 0, h / 2 + .3, 0)); if (h > 2) g.add(mesh(new THREE.BoxGeometry(.95, .3, .95), m, 0, h + .4, 0)); return g; }

// ---------- entidades ----------
export class Ent {
  constructor(o) { Object.assign(this, { x: 0, y: 0, z: 0, face: 'd', flip: 1, moving: false, t: Math.random() * 9 }, o); }
  attachSprite(kind, frames, scale = 1) { this.kind = kind; this.spr = makeSprite(frames, kind === 'mon' ? 'i0' : 'd0', { stretch: 1.18, scale }); return this.spr; }
  // dx,dy = direção na tela
  look(dx, dy) { if (Math.abs(dx) > Math.abs(dy) * .75) { this.face = 's'; this.flip = dx > 0 ? 1 : -1; } else this.face = dy > 0 ? 'u' : 'd'; }
  sync(dt) {
    this.t += dt; const s = this.spr; if (!s) return;
    s.position.set(this.x, this.y + (this.hop || 0), this.z);
    if (this.kind === 'mon') { s.setFrame('i' + ((this.t * 3 | 0) % 2)); s.scale.x = -this.flip; }
    else { s.setFrame(this.face + (this.moving ? (this.t * 8 | 0) % 4 : 0)); s.scale.x = this.face === 's' ? this.flip : 1; }
  }
}

const YAW = Math.PI / 4;
export class Field {
  constructor(id, state) {
    this.id = id; this.def = MAPS[id]; this.st = state; this.scene = new THREE.Scene(); this.ents = []; this.objs = []; this.anim = []; this.colliders = []; this.bill = YAW;
    const d = this.def, S = this.scene; S.background = new THREE.Color(d.sky); S.fog = d.world ? new THREE.Fog(d.sky, 22, 62) : null;
    S.add(this.hemi = new THREE.HemisphereLight(d.hemi[0], d.hemi[1], d.hemi[2]));
    const L = this.sun = new THREE.DirectionalLight(d.sun[0], d.sun[1]); L.castShadow = true; L.shadow.mapSize.set(2048, 2048); const c = L.shadow.camera; c.left = c.bottom = -13; c.right = c.top = 13; c.near = 1; c.far = 50; L.shadow.bias = -.0012; L.shadow.normalBias = .03; S.add(L, L.target);
    d.world ? this.buildWorld() : this.buildIso();
  }
  // ===== cenário diagonal =====
  buildIso() {
    const d = this.def, rows = d.rows, W = Math.max(...rows.map(r => r.length)), H = rows.length; this.W = W; this.H = H; this.g = [];
    const mk = d.marks, put = []; const T = d.tiles;
    for (let z = 0; z < H; z++) { this.g[z] = []; for (let x = 0; x < W; x++) { let c = rows[z][x] || ' '; if (mk[c]) { put.push([mk[c], x, z]); c = mk[c].under; } this.g[z][x] = T[c] ? { ...T[c] } : null; } }
    const at = (x, z) => this.g[z]?.[x] || null; this.at = at;
    const cornerCol = (t, X, Z) => { const c = new THREE.Color(0, 0, 0); let n = 0; for (const [a, b] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) { const q = at(X + a, Z + b); if (q && Math.abs(q.h - t.h) < .3 && q.mat === t.mat) { c.add(new THREE.Color(q.c)); n++; } } c.multiplyScalar(1 / Math.max(n, 1)); const v = .86 + vnoise(X * .45, Z * .45) * .3; return c.multiplyScalar(v * (n < 4 ? .93 : 1)); };
    const jit = (X, Z, m) => m ? [0, 0] : [(hash(X, Z) - .5) * .42, (hash(Z, X + 7) - .5) * .42];
    const buf = { n: { p: [], c: [], u: [] }, s: { p: [], c: [], u: [] } }, quad = (b, P, C, U) => { for (const i of [0, 1, 2, 0, 2, 3]) { b.p.push(...P[i]); b.c.push(C[i].r, C[i].g, C[i].b); b.u.push(...U[i]); } };
    for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) {
      const t = at(x, z); if (!t) continue; const m = t.mat === 's', b = m ? buf.s : buf.n, us = m ? .5 : .22;
      const cs = [[x, z], [x, z + 1], [x + 1, z + 1], [x + 1, z]], P = cs.map(([a, c]) => { const j = jit(a, c, m || t.wood); return [a + j[0], t.h, c + j[1]]; });
      if (t.stair) { // degraus
        for (let i = 0; i < 4; i++) { const y = t.h + .5 - (i + .5) * .25 + .02; const X = t.stair === 2, k = (i + .5) * .25; const s = mesh(new THREE.BoxGeometry(X ? .27 : 1, 1, X ? 1 : .27), paint(m ? '#86a8c8' : '#c9b08e'), x + (X ? 1 - k : .5), y - .5, z + (X ? .5 : k)); this.scene.add(s); } continue;
      }
      quad(b, P, cs.map(([a, c]) => cornerCol(t, a, c)), P.map(p => [p[0] * us, -p[2] * us]));
      const side = (i, j, dx, dz) => { const q = at(x + dx, z + dz), lo = q ? q.h - (q.stair ? .6 : 0) : t.wood ? t.h - .18 : t.h - d.depth; if (lo >= t.h - .01) return; const A = P[i], B = P[j], c1 = new THREE.Color(t.side), c2 = c1.clone().multiplyScalar(q ? .7 : .3), k = 1 + (q ? 0 : .12); quad(b, [A, [A[0], lo, A[2]], [B[0], lo, B[2]], B], [c1, c2, c2, c1], [[(A[0] + A[2]) * us, t.h * us], [(A[0] + A[2]) * us, lo * us], [(B[0] + B[2]) * us, lo * us], [(B[0] + B[2]) * us, t.h * us]]); };
      side(1, 2, 0, 1); side(2, 3, 1, 0); side(3, 0, 0, -1); side(0, 1, -1, 0);
    }
    for (const k of ['n', 's']) { const b = buf[k]; if (!b.p.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2)); g.computeVertexNormals(); const m = mesh(g, new THREE.MeshLambertMaterial({ map: k === 's' ? slab() : brush(), vertexColors: true })); this.scene.add(m); }
    // enfeites
    const blade = new THREE.ConeGeometry(.05, .34, 3).translate(0, .17, 0), nb = 700, im = new THREE.InstancedMesh(blade, paint('#ffffff'), nb), D = new THREE.Object3D(); let k = 0;
    for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) {
      const t = at(x, z); if (!t) continue; const cx = x + .5, cz = z + .5;
      if (t.k === 'grass' && !t.solid) for (let i = 0; i < 6 && hash(x, z) > .45 && k < nb; i++) { D.position.set(x + hash(i, x * 3 + z), t.h, z + hash(x + i, z * 5)); D.rotation.set((hash(i, z) - .5) * .7, 0, (hash(i, x) - .5) * .7); D.scale.setScalar(.6 + hash(i, x + z) * .7); D.updateMatrix(); im.setMatrixAt(k, D.matrix); im.setColorAt(k++, new THREE.Color(['#8fcf62', '#5f9f4d', '#b5de74'][i % 3])); }
      if (t.flower) for (let i = 0; i < 7; i++) this.scene.add(mesh(new THREE.IcosahedronGeometry(.075, 0), paint(['#ff7a66', '#ffffff', '#ffd35e', '#ff9ec4'][i % 4]), x + hash(i, x), t.h + .16 + hash(i, 3) * .1, z + hash(i, z + 9)));
      if (t.prop === 'tree') { const o = tree(.95 + hash(x, z) * .4, (x + z) % 2); o.position.set(cx, t.h, cz); o.rotation.y = hash(x, z) * 6; this.scene.add(o); }
      if (t.prop === 'pillar') { const low = at(x - 1, z)?.walk || at(x, z - 1)?.walk, o = pillar(low ? .7 + hash(x, z) * .6 : 3); o.position.set(cx, t.h, cz); this.scene.add(o); }
      if (t.prop === 'wall') { const ok = (a, b) => { const q = at(a, b); return q && !q.prop; }, low = ok(x - 1, z) || ok(x, z - 1) || ok(x - 1, z - 1), h = low ? .35 : 2.6; const g = new THREE.BoxGeometry(1, h, 1); const o = mesh(g, paint(low ? '#6d93b4' : '#5a7fa6', slab()), cx, t.h + h / 2, cz); this.scene.add(o); if (!low && (x + z) % 3 === 0) { const s = glow('#4fe0e6', 1.6, .6); s.position.set(cx + 1, t.h + 1.7, cz + 1); this.scene.add(s, mesh(new THREE.OctahedronGeometry(.2), new THREE.MeshBasicMaterial({ color: '#9ff6f2' }), cx + (ok(x + 1, z) ? .52 : 0), t.h + 1.6, cz + (ok(x, z + 1) ? .52 : 0), false)); } }
    }
    im.count = k; im.receiveShadow = true; this.scene.add(im);
    for (const [m, x, z] of put) this.place(m, x + .5, z + .5, x, z);
    // mar ao redor
    if (d.sea) { const t = tileTex('sea').clone(); t.magFilter = THREE.LinearFilter; t.repeat.set(26, 26); t.needsUpdate = true; const s = mesh(new THREE.PlaneGeometry(130, 130).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t }), W / 2, -d.depth * .55, H / 2, false); this.scene.add(s); this.anim.push((dt, T) => { t.offset.set(Math.sin(T * .2) * .1 + T * .01, T * .012); });
      const foam = []; for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) if (at(x, z)) for (const [a, b] of [[1, 0], [0, 1]]) if (!at(x + a, z + b)) { const f = new THREE.Mesh(new THREE.CircleGeometry(.62, 10).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#c9f3ef', transparent: true, opacity: .55, depthWrite: false })); f.position.set(x + .5 + a * .5, -d.depth * .55 + .02, z + .5 + b * .5); this.scene.add(f); foam.push(f); } this.anim.push((dt, T) => foam.forEach((f, i) => f.scale.setScalar(.95 + Math.sin(T * 1.6 + i * .8) * .18))); }
    else { // abismo com bolhas e plataformas distantes
      for (let i = 0; i < 26; i++) { const o = mesh(new THREE.CylinderGeometry(.8 + hash(i, 1) * 1.6, .4, .5 + hash(i, 2), 8), new THREE.MeshBasicMaterial({ color: ['#12305c', '#173c6b', '#0f2850'][i % 3] }), hash(i, 3) * (W + 24) - 12, -6 - hash(i, 4) * 8, hash(i, 5) * (H + 24) - 12, false); this.scene.add(o); }
      const bs = []; for (let i = 0; i < 40; i++) { const b = glow(i % 4 ? '#4fc8e6' : '#b07cff', .15 + hash(i, 6) * .4, .55); b.position.set(hash(i, 7) * W, 0, hash(i, 8) * H); this.scene.add(b); bs.push(b); } this.anim.push((dt, T) => bs.forEach((b, i) => { b.position.y = (T * (.3 + hash(i, 2) * .5) + i) % 9 - 4; }));
    }
  }
  place(m, x, z, gx, gz) {
    const h = this.at ? this.at(gx, gz)?.h ?? 0 : this.height(x, z), S = this.scene, o = { ...m, x, z, y: h }; const add = (g, X = x, Z = z) => { g.position.set(X, h, Z); S.add(g); o.mesh = g; };
    const solid = (a, b, w, d) => { for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) { const q = this.at(a + i, b + j); if (q) q.walk = false; } };
    switch (m.t) {
      case 'house': add(house(m.w, m.d, m.roof, gx), gx + m.w / 2, gz + m.d / 2); solid(gx, gz, m.w, m.d); return;
      case 'farol': add(lighthouse(), gx + 1.5, gz + 1.5); solid(gx, gz, 3, 3); this.farol = o.mesh; this.anim.push((dt, T) => { const u = o.mesh.userData, on = this.st.flags.fim; u.beam.visible = !!on; u.fl.material.opacity = on ? .9 : 0; u.beam.rotation.y = T * .5; }); return;
      case 'npc': { const e = new Ent({ ...m, x, z, y: h, home: [x, z] }); S.add(e.attachSprite('p', personFrames(m.who))); this.ents.push(e); o.ent = e; this.colliders.push(e); break; }
      case 'mon': { if (this.st.flags[m.gone]) return; const s = m.boss ? .9 : 1, e = new Ent({ ...m, x, z, y: h, home: [x, z], mon: 1 }); S.add(e.attachSprite('mon', monFrames(m.who), s)); this.ents.push(e); return; }
      case 'save': add(lampPost('#7df0e2')); this.colliders.push(o); this.anim.push((dt, T) => { o.mesh.userData.fl.material.opacity = .55 + Math.sin(T * 3) * .2; }); break;
      case 'chest': add(chest()); o.key = this.id + gx + '_' + gz; if (this.st.flags[o.key]) o.mesh.userData.lid.rotation.x = -1.9; this.colliders.push(o); break;
      case 'braz': add(brazier()); this.colliders.push(o); this.anim.push((dt, T) => { const f = o.mesh.userData.fl; f.visible = this.st.braz.includes(m.n) || !!this.st.flags.portao; f.scale.y = 1 + Math.sin(T * 11 + m.n) * .12; }); break;
      case 'gate': { if (this.st.flags.portao) return; const g = new THREE.Group(); for (let i = 0; i < 7; i++) g.add(mesh(new THREE.CylinderGeometry(.07, .07, 2.2, 6), paint('#e8b04c'), (i - 3) * .42, 1.1, 0)); g.add(mesh(new THREE.BoxGeometry(3, .16, .16), paint('#c98a4a'), 0, 1.9, 0), mesh(new THREE.BoxGeometry(3, .16, .16), paint('#c98a4a'), 0, .4, 0)); add(g, gx + 1.5); for (let i = 0; i < 3; i++) this.at(gx + i, gz).walk = false; this.gate = { mesh: g, gx, gz }; return; }
      case 'sign': add(new THREE.Group()); o.mesh.add(mesh(new THREE.BoxGeometry(.9, 1, .3), paint('#7fa6c4'), 0, .5, 0), mesh(new THREE.BoxGeometry(.6, .5, .32), paint('#4fe0e6'), 0, .6, 0)); this.colliders.push(o); break;
    }
    this.objs.push(o);
  }
  openGate() { const g = this.gate; if (!g) return; for (let i = 0; i < 3; i++) this.at(g.gx + i, g.gz).walk = true; this.anim.push(dt => { g.mesh.position.y = Math.max(-2.4, g.mesh.position.y - dt * 1.6); }); }
  // ===== mapa-múndi =====
  height(x, z) {
    let d = 99; const R = this.def.road; for (let i = 0; i < R.length - 1; i++) { const [a, b] = R[i], [c, e] = R[i + 1], l = (c - a) ** 2 + (e - b) ** 2, t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (e - b)) / l)); d = Math.min(d, Math.hypot(x - a - (c - a) * t, z - b - (e - b) * t)); }
    this._road = d; const r = Math.hypot(x * .92, z * 1.15) + (vnoise(x * .11 + 9, z * .11) - .5) * 13, isl = 1 - smooth(25, 36, r);
    const m = smooth(.55, .85, vnoise(x * .085 + 40, z * .085 + 3)) * 8 * smooth(4, 9, d), hill = 1 + vnoise(x * .2, z * .2) * 1.1 + m;
    const land = hill * isl - (1 - isl) * 1.6; return land + (Math.max(land, 1.1 + vnoise(x * .2, z * .2) * .5) - land) * (1 - smooth(2, 6, d)) * smooth(37, 33, r);
  }
  buildWorld() {
    const S = this.scene, N = 150, SZ = 96, g = new THREE.PlaneGeometry(SZ, SZ, N, N).rotateX(-Math.PI / 2), p = g.attributes.position, col = [], uv = g.attributes.uv, c = new THREE.Color(), C = k => new THREE.Color(k), pal = { sand: C('#ecd49a'), g1: C('#86c25a'), g2: C('#5da850'), rock: C('#a08d84'), snow: C('#fbfbff'), road: C('#dfbd8b'), deep: C('#2a8fa5') };
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), h = this.height(x, z), rd = this._road; p.setY(i, h); c.copy(pal.g1).lerp(pal.g2, vnoise(x * .3, z * .3)); c.lerp(pal.sand, 1 - smooth(.5, .95, h)); c.lerp(pal.rock, smooth(2.9, 4.2, h)); c.lerp(pal.snow, smooth(5.2, 6.2, h)); c.lerp(pal.road, (1 - smooth(.7, 1.5, rd)) * .9); c.lerp(pal.deep, 1 - smooth(-.6, .1, h)); col.push(c.r, c.g, c.b); uv.setXY(i, x * .16, z * .16); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); S.add(mesh(g, new THREE.MeshLambertMaterial({ map: brush(), vertexColors: true }), 0, 0, 0, false));
    const t = tileTex('sea').clone(); t.magFilter = THREE.LinearFilter; t.repeat.set(70, 70); t.needsUpdate = true; S.add(mesh(new THREE.PlaneGeometry(260, 260).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: .86 }), 0, .18, 0, false)); this.anim.push((dt, T) => t.offset.set(T * .01, Math.sin(T * .3) * .05));
    // bosques (instanciados)
    const spots = []; for (let i = 0; i < 1500 && spots.length < 230; i++) { const x = hash(i, 1) * 74 - 37, z = hash(i, 2) * 64 - 32, h = this.height(x, z); if (h > 1 && h < 3 && this._road > 2.4 && vnoise(x * .16 + 5, z * .16) > .5 && this.def.places.every(q => Math.hypot(q.x - x, q.z - z) > 5)) spots.push([x, h, z, .55 + hash(i, 3) * .5]); }
    const D = new THREE.Object3D(), tr = new THREE.InstancedMesh(new THREE.CylinderGeometry(.12, .18, .9, 5).translate(0, .45, 0), paint('#7b4a30'), spots.length), cr = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.8, 1).translate(0, 1.4, 0), paint('#ffffff'), spots.length), tp = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.55, 1).translate(.1, 2.1, 0), paint('#ffffff'), spots.length);
    spots.forEach(([x, h, z, s], i) => { D.position.set(x, h - .05, z); D.scale.setScalar(s); D.rotation.y = i; D.updateMatrix(); tr.setMatrixAt(i, D.matrix); cr.setMatrixAt(i, D.matrix); tp.setMatrixAt(i, D.matrix); cr.setColorAt(i, C(i % 3 ? '#4c9b4e' : '#5fb052')); tp.setColorAt(i, C('#86c95c')); this.colliders.push({ x, z, r: .3 * s }); }); for (const m of [tr, cr, tp]) { m.castShadow = true; m.frustumCulled = false; S.add(m); }
    for (let i = 0; i < 14; i++) { const cl = new THREE.Group(); for (let j = 0; j < 4; j++) { const s = glow('#ffffff', 7 + hash(i, j) * 6, .5); s.material.blending = THREE.NormalBlending; s.material.fog = false; s.scale.y *= .4; s.position.set(j * 3 - 5, hash(j, i) * 1.4, 0); cl.add(s); } cl.position.set(Math.cos(i * .45) * 58, 13 + hash(i, 9) * 9, Math.sin(i * .45) * 58); S.add(cl); }
    for (const q of this.def.places) {
      const y = this.height(q.x, q.z), G = new THREE.Group(); G.position.set(q.x, y, q.z);
      if (q.kind === 'vila') { const L = lighthouse(); L.scale.setScalar(.62); L.position.set(-1.6, 0, -1.4); G.add(L); [[1.5, -1, '#ffffff'], [2.2, 1.4, '#9fc3e8'], [-1.2, 1.6, '#c9e59a']].forEach(([x, z, r], i) => { const h = house(3, 3, r, i); h.scale.setScalar(.55); h.position.set(x, 0, z); G.add(h); }); this.anim.push((dt, T) => { const u = L.userData, on = this.st.flags.fim; u.beam.visible = !!on; u.fl.material.opacity = on ? .9 : 0; u.beam.rotation.y = T * .5; }); }
      else { G.add(mesh(new THREE.CylinderGeometry(2.6, 3, .5, 8), paint('#6d93b4', slab()), 0, .2, 0)); for (let i = 0; i < 8; i++) { if (i === 2) continue; const a = i / 8 * 6.283, c2 = pillar(i % 3 ? 2 : 1); c2.scale.setScalar(.75); c2.position.set(Math.cos(a) * 2.2, .4, Math.sin(a) * 2.2); G.add(c2); } const o = mesh(new THREE.SphereGeometry(.95, 20, 14), new THREE.MeshLambertMaterial({ color: '#59d8ee', emissive: '#1f7fb0', transparent: true, opacity: .85 }), 0, 1.7, 0), gl = glow('#4fd8ff', 7, .7); gl.position.y = 1.7; G.add(o, gl); this.anim.push((dt, T) => { o.position.y = gl.position.y = 1.8 + Math.sin(T) * .15; }); }
      S.add(G);
    }
    for (const m of this.def.mons) this.place(m, m.x, m.z); for (const m of this.def.things) this.place(m, m.x, m.z);
    // minimapa
    const mc = this.mini = document.createElement('canvas'); mc.width = mc.height = 96; const mg = mc.getContext('2d'); for (let y = 0; y < 96; y++) for (let x = 0; x < 96; x++) { const h = this.height((x - 48) * .9, (y - 48) * .9); mg.fillStyle = h < .2 ? '#2f8fae' : this._road < 1.6 ? '#f0d29b' : h < .8 ? '#e6d29a' : h < 3 ? '#74b356' : h < 5 ? '#94847c' : '#ffffff'; mg.fillRect(x, y, 1, 1); }
  }
  // altura do chão, ou null se não dá para pisar
  ground(x, z) {
    if (this.def.world) { const h = this.height(x, z); return h > .3 && h < 3.1 ? h : null; }
    const X = Math.floor(x), Z = Math.floor(z), t = this.at(X, Z); if (!t || !t.walk) return null; return t.stair === 2 ? t.h - .5 + x - X : t.stair ? t.h + .5 - (z - Z) : t.h;
  }
  free(x, z, y, self, r = .26) {
    for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r]]) { const h = this.ground(x + a, z + b); if (h === null || Math.abs(h - y) > .62) return false; }
    for (const c of this.colliders) if (c !== self && !c.off) { const R = (c.r ?? .38) + .24, d = Math.hypot(c.x - x, c.z - z); if (d < R && !(self && Math.hypot(c.x - self.x, c.z - self.z) < d + 1e-4 && false)) { if (self && Math.hypot(c.x - self.x, c.z - self.z) < d) continue; return false; } }
    return true;
  }
  move(e, dx, dz) { let ok = false; if (dx && this.free(e.x + dx, e.z, e.y, e)) { e.x += dx; ok = true; } if (dz && this.free(e.x, e.z + dz, e.y, e)) { e.z += dz; ok = true; } const h = this.ground(e.x, e.z); if (h !== null) e.y += (h - e.y) * .35; return ok; }
  update(dt, T, hero) { for (const a of this.anim) a(dt, T); for (const e of this.ents) { e.sync(dt); if (e.spr) e.spr.rotation.y = this.bill; } this.sun.target.position.set(hero.x, hero.y, hero.z); const o = this.def.sunDir; this.sun.position.set(hero.x + o[0], hero.y + o[1], hero.z + o[2]); }
}
