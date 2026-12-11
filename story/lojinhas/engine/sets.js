// sets.js — the miniature village: a paved street lined with little shops, the toy stall and the bun stall.
// Street runs along -z. Left shops face +x (x = -3.2), right shops face -x (x = +3.2). Stalls stand in front of the left shops.
import * as THREE from 'three';
import { pbr, rng, canvasTex, radialTex, v3, noise1, TAU } from './util.js';
import { pole, steamer, makeBun, lantern, signBoard, crate, makeToy, PASTEL } from './props.js';
import { fabric } from './species.js';

const M = {};
function mats() {
  if (M.ready) return M;
  M.paving = pbr('rectangular_paving', [5, 18], { roughness: 0.9 });
  M.plank = pbr('old_wood_floor', [1, 1]);
  M.darkWood = pbr('dark_wooden_planks', [1, 1]);
  M.plaster = pbr('clay_plaster', [2, 1]);
  M.roof = pbr('grey_roof_tiles', [3, 2]);
  M.awning = pbr('bamboo_wall', [2, 1], { side: THREE.DoubleSide });
  M.beam = new THREE.MeshStandardMaterial({ color: 0x4a2c18, roughness: 0.75 });
  M.redBeam = new THREE.MeshStandardMaterial({ color: 0x8e2a1c, roughness: 0.6 });
  M.interior = new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h * 0.7, 10, w / 2, h * 0.6, w * 0.8); gr.addColorStop(0, '#ffcf8a'); gr.addColorStop(0.5, '#7a4a28'); gr.addColorStop(1, '#2a1810'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(40,20,10,0.6)'; g.fillRect(20, 60 + i * 45, w - 40, 6); } const r = rng(3); for (let i = 0; i < 40; i++) { g.fillStyle = `hsla(${r() * 60},50%,${30 + r() * 30}%,0.8)`; g.fillRect(25 + r() * (w - 60), 35 + Math.floor(r() * 4) * 45, 8 + r() * 14, 22); } }) });
  M.lattice = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#5a3820'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); g.lineWidth = 5; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(i * w / 6, 0); g.lineTo(i * w / 6, h); g.stroke(); g.beginPath(); g.moveTo(0, i * h / 6); g.lineTo(w, i * h / 6); g.stroke(); } }), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.7 });
  M.paper = new THREE.MeshStandardMaterial({ color: 0xfff2d8, emissive: 0xffc070, emissiveIntensity: 0.25, roughness: 0.9, transparent: true, opacity: 0.85 });
  M.leaf = new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(w / 2, h / 2, w * 0.18, h * 0.46, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2, h * 0.06); g.lineTo(w / 2, h * 0.94); g.stroke(); }), color: 0x6da83a, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6 });
  M.pot = new THREE.MeshStandardMaterial({ color: 0x8a4a2a, roughness: 0.6 });
  M.ready = true; return M;
}
const shadow = o => { o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };
const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; return b; };

/** a bush made of leaf cards around a few spheres */
export function bush(r = 0.35, seed = 1, color = 0x6da83a) {
  const g = new THREE.Group(), R = rng(seed), m = mats().leaf.clone(); m.color.set(color);
  const n = Math.round(90 * r / 0.35);
  const geo = new THREE.PlaneGeometry(0.09, 0.16); const inst = new THREE.InstancedMesh(geo, m, n); const o = new THREE.Object3D();
  for (let i = 0; i < n; i++) { const u = v3(R.range(-1, 1), R.range(-0.2, 1), R.range(-1, 1)).normalize().multiplyScalar(r * R.range(0.5, 1)); o.position.copy(u); o.lookAt(u.clone().multiplyScalar(2)); o.rotateZ(R() * 6); o.rotateX(R.range(-0.6, 0.6)); o.scale.setScalar(R.range(0.8, 1.3)); o.updateMatrix(); inst.setMatrixAt(i, o.matrix); inst.setColorAt(i, new THREE.Color(color).offsetHSL(R.range(-0.03, 0.03), 0, R.range(-0.1, 0.08))); }
  inst.castShadow = true; inst.receiveShadow = true; g.add(inst);
  const core = new THREE.Mesh(new THREE.SphereGeometry(r * 0.7, 16, 12), new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(0.45), roughness: 0.9 })); g.add(core);
  return g;
}
export function pottedPlant(seed = 1) {
  const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.26, 20), mats().pot); p.position.y = 0.13; g.add(p);
  const b = bush(0.26, seed); b.position.y = 0.42; g.add(b); return shadow(g);
}
export function bambooClump(seed = 2, n = 5, h = 3.2) {
  const g = new THREE.Group(), R = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = R.range(-0.3, 0.3), z = R.range(-0.25, 0.25), hh = h * R.range(0.75, 1.05), lean = R.range(-0.08, 0.08);
    g.add(pole([x, 0, z], [x + lean, hh, z + lean * 0.5], R.range(0.03, 0.045), true));
    const leaves = bush(0.35, seed * 10 + i, 0x7cb342); leaves.position.set(x + lean, hh - 0.1, z); leaves.scale.set(1, 0.6, 1); g.add(leaves);
  }
  return g;
}

/** noren curtain panels that sway; returns group (call update(t)) */
function noren(width, color, symbol, engine, seed) {
  const g = new THREE.Group(); const R = rng(seed);
  const tx = canvasTex(512, 256, (c, w, h) => { c.fillStyle = color; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,0.92)'; c.font = '150px "Ma Shan Zheng"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(symbol, w / 2, h * 0.55); });
  const n = 3, pw = width / n;
  for (let i = 0; i < n; i++) {
    const t = tx.clone(); t.needsUpdate = true; t.repeat.set(1 / n, 1); t.offset.set(i / n, 0);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(pw * 0.96, 0.5, 2, 6), new THREE.MeshPhysicalMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.85, sheen: 0.5 }));
    m.geometry.translate(0, -0.25, 0); const pv = new THREE.Group(); pv.position.x = -width / 2 + pw * (i + 0.5); pv.add(m); g.add(pv); m.castShadow = true;
    const ph = R() * 6; engine.on(tt => { pv.rotation.x = -0.06 - 0.05 * (0.5 + 0.5 * Math.sin(tt * 1.3 + ph)) - (g.userData.gust ? g.userData.gust(tt) : 0); });
  }
  return g;
}

const SHOPS = [
  { sign: '茶', noren: '#2f5d8a', sym: '茶', wall: 0 }, { sign: '面', noren: '#8a2f2f', sym: '麺', wall: 1 }, { sign: '糖', noren: '#c76a9a', sym: '甜', wall: 0 },
  { sign: '药', noren: '#3f6a3a', sym: '药', wall: 1 }, { sign: '果', noren: '#d08a2a', sym: '果', wall: 0 }, { sign: '书', noren: '#5a4a8a', sym: '书', wall: 1 },
  { sign: '鱼', noren: '#2a6a7a', sym: '鱼', wall: 0 }, { sign: '花', noren: '#b04a6a', sym: '花', wall: 1 },
];
/** a little two-storey shop front, built facing +z, width W */
export function shopFront(W, spec, engine, seed) {
  const m = mats(), g = new THREE.Group(), R = rng(seed);
  const H1 = 1.75, H2 = 2.75;
  g.add(box(W, H2, 0.2, spec.wall ? m.plaster : m.darkWood, 0, H2 / 2, -0.15));
  const inner = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.35, H1 - 0.15), m.interior); inner.position.set(0, (H1 - 0.15) / 2 + 0.02, -0.04); g.add(inner);
  for (const s of [1, -1]) g.add(box(0.13, H2, 0.16, m.beam, s * (W / 2 - 0.065), H2 / 2, 0));
  g.add(box(W, 0.14, 0.18, m.beam, 0, H1, 0.01));
  g.add(box(W, 0.1, 0.18, m.beam, 0, H2 - 0.05, 0.01));
  // upper storey plaster + window
  const up = box(W - 0.26, H2 - H1 - 0.2, 0.05, spec.wall ? m.darkWood : m.plaster, 0, (H1 + H2) / 2, -0.02); g.add(up);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.5), m.paper); win.position.set(R.range(-0.3, 0.3), (H1 + H2) / 2 + 0.02, 0.01); g.add(win);
  const lat = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.52), m.lattice); lat.position.copy(win.position); lat.position.z += 0.01; g.add(lat);
  // sliding lattice doors, half open
  for (const s of [1, -1]) { const d = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.22, H1 - 0.2), m.lattice); d.position.set(s * (W / 2 - 0.13 - W * 0.11), (H1 - 0.2) / 2 + 0.03, 0.02); g.add(d); }
  // roofs: a small eave over the shop and the main roof
  const eave = box(W + 0.1, 0.04, 0.7, m.roof, 0, H1 + 0.25, 0.32); eave.rotation.x = 0.42; g.add(eave);
  const roof = box(W + 0.3, 0.05, 1.3, m.roof, 0, H2 + 0.32, 0.15); roof.rotation.x = 0.55; g.add(roof);
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, W + 0.35, 10), m.beam); ridge.rotation.z = Math.PI / 2; ridge.position.set(0, H2 + 0.62, -0.35); g.add(ridge);
  for (const s of [1, -1]) { const tip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.28, 8), m.beam); tip.position.set(s * (W / 2 + 0.16), H2 + 0.05, 0.75); tip.rotation.set(0.9, 0, -s * 0.9); g.add(tip); }
  // noren curtain
  const nr = noren(W * 0.62, spec.noren, spec.sym, engine, seed); nr.position.set(0, H1 - 0.07, 0.1); g.add(nr); g.userData.noren = nr;
  // vertical sign
  const sg = signBoard([spec.sign], { w: 0.26, h: 0.62, vertical: true, bg: R() < 0.5 ? '#1f1a17' : '#f3e6c8', fg: R() < 0.5 ? '#f2c14e' : '#2a1a10', border: '#6a3a1a', font: 'Ma Shan Zheng' });
  sg.position.set(W / 2 - 0.3, 1.15, 0.12); g.add(sg);
  // a lantern pair
  if (R() < 0.8) for (const s of [1, -1]) { const L = lantern({ r: 0.1, text: R() < 0.5 ? '福' : '' }); L.position.set(s * (W / 2 - 0.25), H1 - 0.35, 0.35); g.add(L); const str = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.25), m.beam); str.position.set(s * (W / 2 - 0.25), H1 - 0.13, 0.35); g.add(str); }
  // street clutter
  if (R() < 0.7) { const p = pottedPlant(seed + 5); p.position.set(-W / 2 + 0.35, 0, 0.35); g.add(p); }
  if (R() < 0.5) { const c = crate(0.36, 0.26, 0.3, m.plank); c.position.set(W / 2 - 0.4, 0, 0.35); c.rotation.y = R.range(-0.3, 0.3); g.add(c); }
  return shadow(g);
}

/** catenary of little lanterns across the street */
function lanternString(a, b, n, engine, sag = 0.35) {
  const g = new THREE.Group(); const A = v3(...a), B = v3(...b); const pts = [];
  for (let i = 0; i <= 24; i++) { const k = i / 24; const p = A.clone().lerp(B, k); p.y -= sag * 4 * k * (1 - k); pts.push(p); }
  const rope = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.006, 6), new THREE.MeshStandardMaterial({ color: 0x3a2a1a })); g.add(rope);
  const cols = ['#e8332a', '#f2a03a', '#e8332a', '#ff6f91'];
  for (let i = 1; i < n; i++) { const k = i / n; const p = A.clone().lerp(B, k); p.y -= sag * 4 * k * (1 - k); const L = lantern({ r: 0.075, color: cols[i % cols.length], text: '' , glow: 1.4}); L.position.copy(p); L.position.y -= 0.1; g.add(L); const ph = i * 1.7; engine.on(t => { L.rotation.z = Math.sin(t * 1.4 + ph) * 0.06; }); }
  return g;
}

/* ---------------- the stalls ---------------- */
function cart(w, d, top = 0.52) {
  const m = mats(), g = new THREE.Group();
  g.add(box(w, 0.32, d, m.plank, 0, top - 0.16 - 0.02, 0));
  g.add(box(w + 0.06, 0.04, d + 0.06, m.plank, 0, top, 0));
  // front planks with a darker rim
  for (const s of [1, -1]) g.add(box(0.05, 0.36, 0.05, m.beam, s * (w / 2), top - 0.18, d / 2));
  // wheels
  const wm = new THREE.MeshStandardMaterial({ color: 0x6a4a2a, roughness: 0.75 });
  for (const s of [1, -1]) {
    const wh = new THREE.Group(); wh.position.set(s * (w / 2 + 0.05), 0.24, 0); wh.rotation.y = Math.PI / 2;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.025, 10, 40), wm); wh.add(rim);
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.012, 8, 40), new THREE.MeshStandardMaterial({ color: 0x3a3a3a, metalness: 0.6, roughness: 0.4 })); wh.add(tire);
    for (let i = 0; i < 8; i++) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.42, 6), wm); sp.rotation.z = i * Math.PI / 8; wh.add(sp); }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.06, 16), wm); hub.rotation.x = Math.PI / 2; wh.add(hub);
    g.add(wh);
  }
  // legs on the other end
  return shadow(g);
}
function awning(w, d, hF, hB, engine) {
  const m = mats(), g = new THREE.Group();
  const corners = [[-w / 2, hF, d / 2], [w / 2, hF, d / 2], [-w / 2, hB, -d / 2], [w / 2, hB, -d / 2]];
  for (const [x, h, z] of corners) g.add(pole([x, 0.5, z], [x, h + 0.08, z], 0.018));
  const roof = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.4, Math.hypot(d + 0.4, hB - hF)), m.awning);
  roof.position.set(0, (hF + hB) / 2 + 0.1, 0); roof.rotation.x = -Math.PI / 2 + Math.atan2(hB - hF, d + 0.4); roof.castShadow = true; roof.receiveShadow = true; g.add(roof);
  // fringe along the front edge
  const fr = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.4, 0.12), new THREE.MeshStandardMaterial({ map: canvasTex(512, 64, (c, W, H) => { c.clearRect(0, 0, W, H); for (let x = 0; x < W; x += 6) { c.fillStyle = `hsl(40,45%,${45 + Math.random() * 20}%)`; c.fillRect(x, 0, 4, H * (0.6 + Math.random() * 0.4)); } }), alphaTest: 0.4, side: THREE.DoubleSide }));
  fr.position.set(0, hF + 0.06, d / 2 + 0.2); fr.castShadow = true; g.add(fr);
  g.add(pole([-w / 2 - 0.2, hF + 0.12, d / 2 + 0.2], [w / 2 + 0.2, hF + 0.12, d / 2 + 0.2], 0.016));
  return g;
}

/**
 * The toy stall (local +z = customers' side). Returns { group, slots: [{pos (local), toy}], crate, sign, priceSign, hanging }
 */
export function toyStall(engine) {
  const g = new THREE.Group(), w = 1.3, d = 0.62, top = 0.52;
  g.add(cart(w, d, top));
  g.add(awning(w, d, 1.42, 1.58, engine));
  const sign = signBoard(['玩具', 'BRINQUEDOS'], { w: 0.62, h: 0.3, bg: '#f2a93b', fg: '#3a1a08', border: '#8a4a18' });
  sign.position.set(0, 1.27, d / 2 + 0.22); sign.rotation.x = -0.08; g.add(sign);
  const L = lantern({ r: 0.12 }); L.position.set(w / 2 + 0.12, 1.12, d / 2 + 0.2); g.add(L);
  // small tiered display riser at the back of the counter
  const m = mats(); g.add(box(w - 0.1, 0.09, 0.22, m.plank, 0, top + 0.065, -0.17));
  // toys
  const kinds = [['mochi', PASTEL.pink], ['star', PASTEL.lemon], ['mochi', PASTEL.mint], ['duck', PASTEL.lemon], ['bun', PASTEL.cream], ['mochi', PASTEL.lav], ['dango'], ['mochi', PASTEL.peach], ['star', PASTEL.sky], ['mochi', PASTEL.sky]];
  const slots = [];
  const front = [[-0.48, 0.12], [-0.24, 0.16], [0.0, 0.13], [0.24, 0.15], [0.48, 0.12]], back = [[-0.45, -0.17], [-0.2, -0.17], [0.05, -0.17], [0.28, -0.17], [0.5, -0.17]];
  [...front, ...back].forEach(([x, z], i) => {
    const [k, c] = kinds[i]; const toy = makeToy(k, { color: c, R: k === 'dango' ? 0.04 : 0.07 });
    const y = top + 0.02 + (z < 0 ? 0.09 : 0); toy.group.position.set(x, y, z); toy.group.rotation.y = (i % 3 - 1) * 0.2; g.add(toy.group);
    slots.push({ pos: v3(x, y, z), toy });
  });
  // a hanging row of little plushies swinging under the awning
  const hanging = [];
  [[-0.45, PASTEL.pink], [-0.15, PASTEL.mint], [0.15, PASTEL.lemon], [0.45, PASTEL.lav]].forEach(([x, c], i) => {
    const pv = new THREE.Group(); pv.position.set(x, 1.4, d / 2 + 0.05); g.add(pv);
    const str = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.2), m.beam); str.position.y = -0.1; pv.add(str);
    const t = makeToy(i % 2 ? 'star' : 'mochi', { color: c, R: 0.045 }); t.group.position.y = -0.3; pv.add(t.group);
    const ph = i * 1.3; engine.on(tt => { pv.rotation.z = Math.sin(tt * 1.1 + ph) * 0.07 + (g.userData.gust ? g.userData.gust(tt) * 0.8 : 0); pv.rotation.x = Math.cos(tt * 0.9 + ph) * 0.05; });
    hanging.push(t);
  });
  // supply crate (behind, left) with a few toys peeking
  const cr = crate(0.42, 0.3, 0.34, m.plank); cr.position.set(-0.85, 0, -0.55); g.add(cr);
  const extra = []; [[PASTEL.pink, 'mochi'], [PASTEL.sky, 'star'], [PASTEL.peach, 'duck']].forEach(([c, k], i) => { const t = makeToy(k, { color: c, R: 0.06 }); t.group.position.set(-0.95 + i * 0.1, 0.24, -0.55 + (i - 1) * 0.06); t.group.rotation.set(0.2, i, 0.1); g.add(t.group); extra.push(t); });
  // price board leaning on the counter
  const price = signBoard(['1 个 = 5 枚', '1 = 5 moedas'], { w: 0.3, h: 0.17, bg: '#fff6e6', fg: '#a0281c', border: '#c87a3a' });
  price.position.set(0.5, top + 0.1, d / 2 + 0.03); price.rotation.set(-0.25, -0.2, 0); g.add(price);
  // the big bear: sits beside the stall on a stool
  const stool = box(0.32, 0.28, 0.32, m.plank, w / 2 + 0.38, 0.14, 0.15); g.add(stool);
  const bear = makeToy('bear', { color: '#ffd9c2', R: 0.2 }); bear.group.position.set(w / 2 + 0.38, 0.28, 0.15); bear.group.rotation.y = -0.4; g.add(bear.group);
  return { group: shadow(g), slots, crate: cr, extra, hanging, bear, sign, price, top, lantern: L };
}

export function bunStall(engine) {
  const g = new THREE.Group(), w = 1.2, d = 0.6, top = 0.52;
  g.add(cart(w, d, top));
  g.add(awning(w, d, 1.42, 1.56, engine));
  const sign = signBoard(['包子', 'PÃEZINHOS'], { w: 0.56, h: 0.28, bg: '#fbf4e4', fg: '#b0281c', border: '#6a3a1a' }); sign.position.set(0, 1.27, d / 2 + 0.22); g.add(sign);
  const L = lantern({ r: 0.13 }); L.position.set(-w / 2 - 0.1, 1.1, d / 2 + 0.2); g.add(L);
  const baskets = [];
  [[-0.32, 0.05, 3], [0.05, 0.08, 2], [0.38, 0.02, 1]].forEach(([x, z, n], j) => {
    for (let i = 0; i < n; i++) { const s = steamer(0.15, 0.075, { lid: i === n - 1 && j === 0 }); s.position.set(x, top + 0.02 + i * 0.08, z); g.add(s); baskets.push(s.position.clone()); }
    if (j > 0) { const rr = rng(j); for (let k = 0; k < 5; k++) { const b = makeBun(0.04); const a = k / 5 * TAU; b.position.set(x + Math.cos(a) * 0.07 * (k ? 1 : 0), top + 0.02 + (n - 1) * 0.08 + 0.05, z + Math.sin(a) * 0.07 * (k ? 1 : 0)); b.rotation.y = rr() * 6; g.add(b); } }
  });
  // a tray of buns on the lower shelf, like the reference cart
  const tray = box(w * 0.8, 0.02, 0.3, mats().plank, 0, 0.3, d / 2 - 0.1); g.add(tray);
  for (let i = 0; i < 7; i++) { const b = makeBun(0.05); b.position.set(-0.36 + i * 0.12, 0.34, d / 2 - 0.1 + (i % 2) * 0.04); b.scale.setScalar(1.15); g.add(b); }
  return { group: shadow(g), baskets, top, lantern: L };
}

/**
 * Build the whole street. Returns handles for stalls, shops, and helpful world positions.
 */
export function buildStreet(engine, { chase = true } = {}) {   // chase: the crates and loose bamboo of episode 01
  const m = mats(), world = new THREE.Group(); engine.add(world);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(14, 60), m.paving); ground.rotation.x = -Math.PI / 2; ground.position.z = -15; ground.receiveShadow = true; world.add(ground);
  // gutter stones / kerbs
  for (const s of [1, -1]) { const k = box(0.18, 0.06, 60, new THREE.MeshStandardMaterial({ color: 0x8a8070, roughness: 0.9 }), s * 2.75, 0.03, -15); world.add(k); }
  // shop fronts
  const shops = [];
  const R = rng(11); let si = 0;
  for (const side of [-1, 1]) {
    let z = 4.5;
    while (z > -34) {
      const W = R.range(2.0, 2.7); const spec = SHOPS[si++ % SHOPS.length];
      const s = shopFront(W, spec, engine, si * 7); s.position.set(side * 3.3, 0, z - W / 2); s.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
      world.add(s); shops.push(s); z -= W + 0.02;
    }
  }
  // lantern strings across
  for (const z of [2.2, -2.5, -7.5, -12.5, -17.5, -23]) world.add(lanternString([-3.1, 2.45, z], [3.1, 2.55, z + 0.6], 7, engine));
  // bamboo & plants along the kerbs
  for (const [x, z, sd] of [[2.85, 1.5, 1], [2.9, -6, 2], [-2.95, -9.5, 3], [2.85, -15, 4], [-2.9, -20, 5]]) { const b = bambooClump(sd, 5, 2.6); b.position.set(x, 0, z); world.add(b); }
  for (const [x, z, sd] of [[2.6, -1.2, 1], [-2.55, 2.5, 2], [2.6, -10, 3], [-2.6, -14.5, 4]]) { const p = pottedPlant(sd); p.position.set(x, 0, z); world.add(p); }
  // stalls
  const toy = toyStall(engine); toy.group.position.set(-1.7, 0, 0); toy.group.rotation.y = Math.PI / 2; world.add(toy.group);
  const bun = bunStall(engine); bun.group.position.set(-1.7, 0, -3.6); bun.group.rotation.y = Math.PI / 2; world.add(bun.group);
  // obstacles for the chase
  const ob = crate(0.42, 0.34, 0.36, m.plank); ob.position.set(0.15, 0, -8.2); ob.rotation.y = 0.3; world.add(ob);
  const ob2 = crate(0.36, 0.26, 0.3, m.plank); ob2.position.set(0.3, 0.34, -8.15); ob2.rotation.y = -0.2; world.add(ob2);
  const looseBamboo = pole([-0.7, 0.025, -15.5], [0.9, 0.025, -15.8], 0.025); world.add(looseBamboo);
  ob.visible = ob2.visible = looseBamboo.visible = chase;
  // far end: a little gate to close the view
  const gate = new THREE.Group(); for (const s of [1, -1]) gate.add(box(0.2, 3.2, 0.2, m.redBeam, s * 2.4, 1.6, 0)); gate.add(box(5.6, 0.22, 0.3, m.redBeam, 0, 3.0, 0)); gate.add(box(6.2, 0.12, 0.6, m.roof, 0, 3.25, 0));
  const gs = signBoard(['福满街'], { w: 1.2, h: 0.36, bg: '#1f1a17', fg: '#f2c14e', border: '#8e2a1c', font: 'Ma Shan Zheng' }); gs.position.set(0, 2.62, 0.12); gate.add(gs);
  gate.position.set(0, 0, -30); world.add(gate);
  return { world, toy, bun, shops, ground, obstacle: ob, looseBamboo };
}
