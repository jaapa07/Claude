// elenco.js: the "E SE…" cast, second generation. Articulated cartoon people with real faces (eyes, lids, brows,
// a mouth driven by the narration), clothes and hair, sun shadows, a camera that never sits still, and the 2D layer.
// Everything is a pure function of t.
import * as S from '../../engine/stage.js';
export { S };
export const { THREE, clamp, lerp, ease, spring, rng } = S;
const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs;
export const CW = 1080, CH = 1920;

// ---------- materials, geometry ----------
const MC = {}; export const M = (color, o = {}) => (MC[color + JSON.stringify(o)] ||= new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.75, metalness: o.m ?? 0, emissive: o.e || '#000000', emissiveIntensity: o.ei ?? 1, transparent: o.op != null, opacity: o.op ?? 1, side: o.ds ? THREE.DoubleSide : THREE.FrontSide }));
export const glow = color => (MC['g' + color] ||= new THREE.MeshBasicMaterial({ color }));
const GC = {}; const geo = (k, f) => (GC[k] ||= f());
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, typeof m === 'string' ? M(m) : m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
export const sph = (r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = mesh(geo('s' + r, () => new THREE.SphereGeometry(r, 22, 16)), m, x, y, z); o.scale.set(sx, sy, sz); return o; };
export const cap = (r, l, m, x, y, z) => mesh(geo(`c${r},${l}`, () => new THREE.CapsuleGeometry(r, l, 6, 14)), m, x, y, z);
export const cyl = (a, b, h, m, x, y, z, n = 22) => mesh(geo(`y${a},${b},${h},${n}`, () => new THREE.CylinderGeometry(a, b, h, n).translate(0, h / 2, 0)), m, x, y, z);
export const cone = (r, h, m, x, y, z, n = 18) => mesh(geo(`n${r},${h},${n}`, () => new THREE.ConeGeometry(r, h, n).translate(0, h / 2, 0)), m, x, y, z);
// a box with soft edges, standing on y
export const box = (w, h, d, m, x = 0, y = 0, z = 0, r = 0.03) => { r = Math.min(r, w / 2.2, h / 2.2, d / 2.2);
  return mesh(geo(`b${w},${h},${d},${r}`, () => { const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r; s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, d - 2 * r), bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 2 }); g.translate(0, h / 2, -(d - 2 * r) / 2); return g; }), m, x, y, z); };
export const G = (parent, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; if (parent) parent.add(g); return g; };
export const tex = (w, h, draw, rx = 1, ry = 1) => { const v = document.createElement('canvas'); v.width = w; v.height = h; draw(v.getContext('2d'), w, h); const x = new THREE.CanvasTexture(v); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4; if (rx !== 1 || ry !== 1) { x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(rx, ry); } return x; };
export const T2 = (g, s, x, y, px, col, font = 'Oswald', al = 'center') => { g.font = `700 ${px}px ${font}`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); };
// a flat picture: draw(ctx, w, h) on a plane; lit = false makes it a screen
export const pic = (w, h, draw, x = 0, y = 0, z = 0, lit = true, px = 256) => { const cw = Math.round(px * Math.max(1, w / h)), ch = Math.round(cw * h / w), t = tex(cw, ch, draw); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lit ? new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, transparent: true }) : new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })); m.position.set(x, y, z); m.receiveShadow = lit; m.userData.redraw = f => { const g = t.image.getContext('2d'); g.clearRect(0, 0, cw, ch); f(g, cw, ch); t.needsUpdate = true; }; return m; };
export const placa = (s, bg, fg, w, h, x, y, z) => { const g = G(null, x, y, z); g.add(box(w + 0.12, h + 0.12, 0.08, fg, 0, -h / 2 - 0.06, -0.05), pic(w, h, (c, a, b) => { c.fillStyle = bg; c.fillRect(0, 0, a, b); let p = b * 0.72; c.font = `700 ${p}px Oswald`; const m = c.measureText(s).width; if (m > a * 0.9) p *= a * 0.9 / m; T2(c, s, a / 2, b * 0.54, p, fg); }, 0, 0, 0.012)); return g; };

// ---------- the people ----------
export const PELE = ['#f3c9a5', '#dba06f', '#a96c43', '#744425', '#f0bd94', '#c4834f'];
export const CAB = { preto: '#1d1716', castanho: '#4a2c1a', loiro: '#d8a441', grisalho: '#b9b6b2', branco: '#eceae6', ruivo: '#a8431e' };
const PEOPLE = [];
export function pessoa(o = {}) {
  o = Object.assign({ pele: PELE[0], camisa: '#e4572e', calca: '#2f3e5c', sapato: '#2a2426', cabelo: 'curto', cor: CAB.preto, h: 1, gordo: 0 }, o);
  const g = new THREE.Group(), u = g.userData = { o, y0: 0 }; g.scale.setScalar(o.h);
  const skin = M(o.pele, { r: 0.6 }), shirt = M(o.camisa, { r: 0.85 }), pants = M(o.calca, { r: 0.9 }), shoe = M(o.sapato, { r: 0.5 }), hairM = M(o.cor, { r: 0.7 });
  const hips = u.hips = G(g, 0, 0.56, 0);
  const torso = u.torso = G(hips); const fat = 1 + o.gordo * 0.45;
  const lathe = geo('lathe', () => new THREE.LatheGeometry([[0.001, -0.1], [0.15, -0.09], [0.2, -0.03], [0.205, 0.08], [0.2, 0.2], [0.215, 0.34], [0.2, 0.43], [0.14, 0.5], [0.07, 0.535], [0.001, 0.54]].map(([x, y]) => new THREE.Vector2(x, y)), 26));
  const bd = mesh(lathe, shirt); bd.scale.set(fat, 1, 0.8 * fat); torso.add(bd); u.body = bd;
  if (o.gordo) torso.add(sph(0.2, shirt, 0, 0.12, 0.07 * fat, 1 + o.gordo * 0.35, 0.95, 0.95));
  const pel = sph(0.2, o.saia ? shirt : pants, 0, -0.06, 0, 1.02 * fat, 0.55, 0.82 * fat); hips.add(pel);
  if (o.saia) { const s = cyl(0.2 * fat, 0.34 * fat, 0.36, M(o.saia, { r: 0.9 }), 0, -0.36, 0); hips.add(s); }
  if (o.num) { const n = pic(0.26, 0.24, (c, a, b) => T2(c, String(o.num), a / 2, b * 0.54, b * 0.95, o.numCor || '#0b5a24'), 0, 0.24, 0.176 * fat); torso.add(n); const n2 = pic(0.3, 0.28, (c, a, b) => T2(c, String(o.num), a / 2, b * 0.54, b * 0.95, o.numCor || '#0b5a24'), 0, 0.26, -0.176 * fat); n2.rotation.y = PI; torso.add(n2); }
  if (o.gola) { const c = mesh(geo('gola', () => new THREE.TorusGeometry(0.085, 0.022, 8, 20)), o.gola, 0, 0.5, 0.01); c.rotation.x = PI / 2 - 0.15; torso.add(c); }
  if (o.avental) { const a = mesh(geo('avental', () => new THREE.CylinderGeometry(0.225, 0.26, 0.62, 18, 1, true, -1.05, 2.1)), M(o.avental, { ds: 1, r: 0.9 }), 0, 0.05, 0); a.scale.set(fat, 1, 0.92 * fat); torso.add(a); }
  if (o.gravata) { torso.add(box(0.055, 0.3, 0.02, o.gravata, 0, 0.14, 0.168 * fat, 0.008), box(0.07, 0.06, 0.03, o.gravata, 0, 0.44, 0.13, 0.01)); }
  if (o.paleto) { for (const s of [-1, 1]) { const l = box(0.13, 0.5, 0.05, o.paleto, s * 0.115, -0.02, 0.142 * fat, 0.02); l.rotation.y = s * 0.45; torso.add(l); } }
  const arm = s => { const sh = G(torso, s * 0.215 * (1 + o.gordo * 0.3), 0.42, 0); const sl = o.regata ? skin : M(o.paleto || o.camisa, { r: 0.85 }), fo = o.manga || o.paleto ? sl : skin; sh.add(sph(0.075, sl, 0, 0, 0), cap(0.062, 0.15, sl, 0, -0.11, 0));
    const el = G(sh, 0, -0.23, 0); el.add(cap(0.05, 0.16, fo, 0, -0.1, 0)); const hd = G(el, 0, -0.235, 0); hd.add(sph(0.066, o.luva ? M(o.luva) : skin, 0, 0, 0, o.luva ? 1.5 : 1, o.luva ? 1.5 : 1.1, o.luva ? 1.2 : 0.8), sph(0.028, o.luva ? M(o.luva) : skin, -s * 0.05, 0.015, 0.03)); return { sh, el, hd }; };
  u.L = arm(1); u.R = arm(-1);
  const leg = s => { const hp = G(hips, s * 0.1 * fat, -0.06, 0); const lm = o.saia || o.short ? skin : pants; if (o.short) hp.add(cap(0.092, 0.1, pants, 0, -0.07, 0)); hp.add(cap(0.076, 0.15, lm, 0, -0.1, 0)); const kn = G(hp, 0, -0.23, 0); kn.add(cap(0.064, 0.15, o.meia && lm === skin ? M(o.meia) : lm, 0, -0.1, 0)); const ft = G(kn, 0, -0.215, 0); ft.add(sph(0.08, shoe, 0, 0, 0.045, 0.95, 0.68, 1.6)); return { hp, kn, ft }; };
  u.lL = leg(1); u.lR = leg(-1);
  // head
  const nk = u.neck = G(torso, 0, 0.52, 0); nk.add(cyl(0.062, 0.07, 0.1, skin, 0, -0.03, 0)); const hd = u.head = G(nk, 0, 0.3, 0);
  hd.add(sph(0.285, skin, 0, 0, 0, 1, 1.04, 0.95)); for (const s of [-1, 1]) hd.add(sph(0.06, skin, s * 0.28, -0.015, 0, 0.55, 1, 0.8)); hd.add(sph(0.036, skin, 0, -0.035, 0.278, 1.05, 0.85, 1));
  const eyes = u.eyes = [], lids = u.lids = [], brows = u.brows = [], lidM = M(new THREE.Color(o.pele).multiplyScalar(0.9).getStyle(), { r: 0.6 });
  for (const s of [-1, 1]) { const e = G(hd, s * 0.105, 0.045, 0.222); e.add(sph(0.068, M('#ffffff', { r: 0.25 }), 0, 0, 0, 1, 1.18, 0.62)); const p = G(e, 0, 0, 0.034); p.add(sph(0.034, M('#1b1210', { r: 0.2 }), 0, 0, 0, 1, 1.12, 0.5), sph(0.011, glow('#ffffff'), 0.013, 0.016, 0.014)); eyes.push(p);
    const l = G(e); const lm = mesh(geo('lid', () => new THREE.SphereGeometry(0.074, 18, 10, 0, PI * 2, 0, PI / 2)), lidM); lm.castShadow = false; l.add(lm); l.scale.set(1, 1.18, 0.68); lids.push(l);
    if (o.cilios) for (let i = -1; i < 2; i++) { const ci = box(0.008, 0.035, 0.008, '#1b1210', s * 0.05 + i * 0.018 * s, 0.06 - abs(i) * 0.006, 0.03, 0.003); ci.rotation.z = -s * (0.5 + i * 0.25); e.add(ci); }
    const b = G(hd, s * 0.108, 0.158, 0.236); const bm = cap(o.sobr || 0.016, 0.075, M(o.corSobr || o.cor), 0, 0, 0); bm.rotation.z = PI / 2; b.add(bm); brows.push(b); }
  if (o.bochecha !== 0) for (const s of [-1, 1]) { const c = mesh(geo('bch', () => new THREE.CircleGeometry(0.042, 18)), new THREE.MeshBasicMaterial({ color: '#ff5a4a', transparent: true, opacity: 0.1, depthWrite: false }), s * 0.168, -0.065, 0.221); c.lookAt(s * 0.5, -0.12, 0.8); c.castShadow = c.receiveShadow = false; hd.add(c); }
  const mc = document.createElement('canvas'); mc.width = 160; mc.height = 112; const mt = new THREE.CanvasTexture(mc); mt.colorSpace = THREE.SRGBColorSpace; u.mc = mc.getContext('2d'); u.mt = mt; u.mk = '';
  const mg = geo('boca', () => { const pw = 0.72, th = 0.52; const s = new THREE.SphereGeometry(0.2895, 18, 12, PI / 2 - pw / 2, pw, PI / 2 + 0.08, th); return s; });
  const mm = new THREE.Mesh(mg, new THREE.MeshStandardMaterial({ map: mt, transparent: true, roughness: 0.6, depthWrite: false })); mm.scale.set(1, 1.04, 0.95); if (o.barba) mm.scale.multiplyScalar(1.036); hd.add(mm);
  // hair, beard, glasses, hats
  const H = (r, th, x = 0, y = 0, z = 0) => mesh(geo(`h${r},${th}`, () => new THREE.SphereGeometry(r, 24, 14, 0, PI * 2, 0, th)), hairM, x, y, z); const k = o.cabelo;
  if (k !== 'careca') {
    if (['curto', 'topete', 'coque', 'longo', 'rabo', 'chanel', 'lateral'].includes(k)) { const c = H(0.302, PI * 0.5, 0, 0.02, -0.022); c.rotation.x = -0.42; c.scale.set(1.0, 1.06, 1.0); hd.add(c); const back = H(0.298, PI * 0.62, 0, 0, -0.02); back.rotation.x = -1.15; hd.add(back); }
    if (k === 'curto') for (let i = 0; i < 5; i++) hd.add(sph(0.07, hairM, -0.15 + i * 0.075, 0.235 + 0.02 * sin(i * 2), 0.15, 1.1, 0.7, 1));
    if (k === 'topete') for (let i = 0; i < 6; i++) { const q = cone(0.06, 0.18, hairM, -0.12 + i * 0.05, 0.26, 0.12 - (i % 2) * 0.06); q.rotation.set(0.35, 0, 0.25 - i * 0.1); hd.add(q); }
    if (k === 'coque') hd.add(sph(0.13, hairM, 0, 0.33, -0.1), sph(0.11, hairM, 0.1, 0.22, 0.15, 1.6, 0.6, 0.7), sph(0.11, hairM, -0.1, 0.22, 0.15, 1.6, 0.6, 0.7));
    if (k === 'longo' || k === 'chanel') { const L = k === 'longo' ? 0.36 : 0.16; for (const s of [-1, 1]) { const q = cap(0.085, L, hairM, s * 0.262, -0.08 - L * 0.32, -0.06); q.rotation.z = s * 0.1; hd.add(q); } const q = cap(0.2, L, hairM, 0, -0.06 - L * 0.32, -0.15); q.scale.set(1.2, 1, 0.65); hd.add(q); hd.add(sph(0.12, hairM, 0.09, 0.215, 0.165, 1.5, 0.55, 0.65), sph(0.1, hairM, -0.13, 0.205, 0.15, 1.2, 0.6, 0.7)); }
    if (k === 'rabo') { const q = u.rabo = G(hd, 0, 0.12, -0.28); const m = cap(0.075, 0.26, hairM, 0, -0.13, -0.06); m.rotation.x = 0.35; q.add(m); hd.add(sph(0.12, hairM, 0.08, 0.215, 0.16, 1.7, 0.5, 0.65)); }
    if (k === 'cacheado' || k === 'black') { const n = k === 'black' ? 90 : 70, R = k === 'black' ? 0.36 : 0.31, r0 = k === 'black' ? 0.1 : 0.085; for (let i = 0; i < n; i++) { const y = 1 - (i + 0.5) / n * (k === 'black' ? 1.45 : 1.55), a = i * 2.39996, q = Math.sqrt(1 - y * y), x = cos(a) * q, z = sin(a) * q; if (z > 0.3 && y < 0.62) continue; if (z > 0 && y < 0.05) continue; hd.add(sph(r0, hairM, x * R, y * R + 0.03, z * R - 0.03)); } }
    if (k === 'miojo') { const m = M('#ffd95e', { r: 0.6 }), t = geo('curl', () => new THREE.TorusGeometry(0.05, 0.018, 6, 12)); for (let i = 0; i < 95; i++) { const a = i * 2.4, q = 0.25 * Math.sqrt(i / 95), e = mesh(t, m, cos(a) * q, 0.23 + 0.14 * (1 - (q / 0.25) ** 2) + (i % 4) * 0.016, sin(a) * q * 0.95 + 0.02); e.rotation.set(i, i * 1.7, i * 0.6); hd.add(e); } const c = H(0.293, PI * 0.52, 0, 0, -0.02); c.rotation.x = -0.65; hd.add(c); }
    if (k === 'calvo') { for (const s of [-1, 1]) hd.add(sph(0.12, hairM, s * 0.22, 0.03, -0.08, 0.65, 1.1, 1.2)); hd.add(sph(0.2, hairM, 0, 0.0, -0.16, 1.2, 0.8, 0.75)); }
  }
  if (o.barba) { const b = mesh(geo('barba', () => new THREE.SphereGeometry(0.297, 26, 14, 0, PI, PI * 0.66, PI * 0.34)), hairM); b.rotation.x = -0.05; for (const s of [-1, 1]) { hd.add(sph(0.075, hairM, s * 0.235, -0.13, 0.09, 0.6, 1.5, 1)); const bg = cap(0.02, 0.06, hairM, s * 0.045, -0.078, 0.283); bg.rotation.z = PI / 2 - s * 0.28; hd.add(bg); } b.scale.set(1.0, 1.05, 0.96); hd.add(b); mm.renderOrder = 2; }
  if (o.bigode) for (const s of [-1, 1]) { const b = cap(0.026, 0.07, M(o.bigodeCor || o.cor), s * 0.05, -0.082, 0.284); b.rotation.z = PI / 2 - s * 0.3; hd.add(b); }
  if (o.oculos) { const gm = M(o.oculos === true ? '#22242c' : o.oculos, { r: 0.3 }); for (const s of [-1, 1]) { const r = mesh(geo('ocl', () => new THREE.TorusGeometry(0.088, 0.012, 8, 28)), gm, s * 0.108, 0.045, 0.282); hd.add(r); const a = box(0.012, 0.014, 0.26, gm, s * 0.24, 0.05, 0.16, 0.004); a.rotation.y = -s * 0.3; hd.add(a); } hd.add(box(0.05, 0.014, 0.014, gm, 0, 0.055, 0.29, 0.004)); }
  if (o.escuros) { for (const s of [-1, 1]) hd.add(sph(0.09, M('#111318', { r: 0.15 }), s * 0.105, 0.045, 0.255, 1.1, 0.85, 0.35)); hd.add(box(0.06, 0.02, 0.02, '#111318', 0, 0.06, 0.28)); }
  if (o.brinco) for (const s of [-1, 1]) hd.add(sph(0.024, M(o.brinco, { m: 0.6, r: 0.3 }), s * 0.295, -0.085, 0.015));
  if (o.bone) { const b = H(0.312, PI * 0.5, 0, 0.055, -0.01); b.material = M(o.bone); b.rotation.x = -0.12; hd.add(b); const v = cyl(0.2, 0.2, 0.02, M(o.bone), 0, 0.09, 0.25); v.scale.set(1, 1, 0.85); v.rotation.x = 0.12; hd.add(v); }
  if (o.boina) { hd.add(sph(0.3, M(o.boina), 0.05, 0.25, -0.02, 1.12, 0.34, 1.08), cyl(0.012, 0.012, 0.06, M(o.boina), 0.05, 0.34, -0.02)); }
  if (o.chef) hd.add(cyl(0.2, 0.2, 0.14, '#ffffff', 0, 0.22, -0.02), sph(0.24, '#ffffff', 0, 0.42, -0.02, 1.05, 0.55, 1.05));
  if (o.touca) { const t = H(0.32, PI * 0.5, 0, 0.05, -0.02); t.material = M(o.touca); t.rotation.x = -0.25; hd.add(t); }
  PEOPLE.push(g); u.ph = PEOPLE.length * 1.37; u.id = PEOPLE.length; rosto(g, {}); return g;
}
// the face: open 0..1.2, wide 0.5..1.4, smile -1..1, brow -1 (angry)..1 (surprised), tilt (sad inner brow), lid 0 open..1 shut, look [x, y]
export function rosto(p, f = {}) { const u = p.userData, F = u.face = Object.assign({ open: 0, wide: 1, smile: 0.35, brow: 0, tilt: 0, lid: 0.12, look: [0, 0], teeth: 0 }, f);
  u.eyes.forEach((e, i) => { e.position.x = clamp(F.look[0], -1, 1) * 0.026; e.position.y = clamp(F.look[1], -1, 1) * 0.03; });
  u.lids.forEach(l => { l.rotation.x = lerp(-1.25, 1.15, clamp(F.lid)); });
  u.brows.forEach((b, i) => { const s = i ? 1 : -1; b.position.y = 0.158 + F.brow * 0.035; b.rotation.z = s * (F.brow < 0 ? -F.brow * -0.0 + 0.42 * -F.brow : 0) - s * F.tilt * 0.45; b.position.x = s * (0.108 - (F.brow < 0 ? 0.012 * -F.brow : 0)); });
  const key = [F.open.toFixed(2), F.wide.toFixed(2), F.smile.toFixed(2), F.teeth].join(); if (key === u.mk) return; u.mk = key;
  const c = u.mc, W = 160, H = 112; c.clearRect(0, 0, W, H); c.lineCap = 'round'; c.lineJoin = 'round'; const w = 40 * F.wide, o = F.open * 38, s = F.smile * 17, y = 42 - s * 0.3;
  c.beginPath(); c.moveTo(80 - w, y - s * 0.6); c.quadraticCurveTo(80, y + s * 0.75 - o * 0.35, 80 + w, y - s * 0.6);
  if (o > 2) { c.bezierCurveTo(80 + w * 0.9, y + s + o * 1.35, 80 - w * 0.9, y + s + o * 1.35, 80 - w, y - s * 0.6); c.closePath(); c.fillStyle = '#4d1016'; c.fill(); c.save(); c.clip(); c.fillStyle = '#e8606a'; c.beginPath(); c.ellipse(80, y + s + o * 1.12, w * 0.6, o * 0.42, 0, 0, 7); c.fill(); if (o > 9) { c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(80 - w * 0.72, y - s * 0.6 - 8, w * 1.44, 8 + s * 0.85 + o * 0.16, 6); c.fill(); } c.restore(); c.lineWidth = 5; c.strokeStyle = '#6d231f'; c.stroke(); }
  else if (F.teeth) { c.quadraticCurveTo(80, y + s * 0.75 + 22, 80 - w, y - s * 0.6); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#6d231f'; c.stroke(); c.lineWidth = 2.5; for (let i = -2; i < 3; i++) { c.beginPath(); c.moveTo(80 + i * w * 0.3, y - 6); c.lineTo(80 + i * w * 0.3, y + s + 6); c.stroke(); } }
  else { c.lineWidth = 7; c.strokeStyle = u.o.barba ? '#f2a08a' : '#6d231f'; c.stroke(); }
  u.mt.needsUpdate = true; }
// joints. arms: [forward, out, elbow, twist]; legs: [forward, knee, out]
export function junta(p, j = {}) { const u = p.userData; const A = (a, v, s) => { a.sh.rotation.set(-v[0], (v[3] || 0) * s, v[1] * s); a.el.rotation.set(-(v[2] || 0), 0, 0); }; const Lg = (l, v, s) => { l.hp.rotation.set(-v[0], 0, (v[2] || 0) * s); l.kn.rotation.x = v[1] || 0; l.ft.rotation.x = v[3] ?? 0; };
  if (j.aL) A(u.L, j.aL, 1); if (j.aR) A(u.R, j.aR, -1); if (j.lL) Lg(u.lL, j.lL, 1); if (j.lR) Lg(u.lR, j.lR, -1);
  if (j.tronco) u.torso.rotation.set(j.tronco[0] || 0, j.tronco[1] || 0, j.tronco[2] || 0); if (j.cab) u.neck.rotation.set(j.cab[0] || 0, j.cab[1] || 0, j.cab[2] || 0); if (j.y != null) u.hips.position.y = 0.56 + j.y; }
const pisca = (t, ph) => { const k = (t * 0.31 + ph * 0.713) % 1, d = k * 3.2; return d < 0.14 ? sin(d / 0.14 * PI) : 0; };
export const A = {
  // the neutral, breathing pose. Every other pose starts from here.
  idle(p, t, f) { const u = p.userData, w = t * 1.9 + u.ph; p.rotation.x = p.rotation.z = 0; junta(p, { aL: [0.06 + 0.03 * sin(w), 0.13 + 0.02 * sin(w), 0.22], aR: [0.06 + 0.03 * sin(w + 1), 0.13 + 0.02 * sin(w), 0.22], lL: [0, 0, 0.05], lR: [0, 0, 0.05], tronco: [0, 0, 0.012 * sin(w * 0.5)], cab: [0.02 * sin(w * 0.7), 0.06 * sin(w * 0.43), 0.02 * sin(w * 0.5)], y: 0 }); u.torso.scale.set(1, 1 + 0.008 * sin(w), 1); A.cara(p, t, f); },
  cara(p, t, f = {}) { const u = p.userData; const b = pisca(t, u.ph); rosto(p, Object.assign({}, f, { lid: Math.max(f.lid ?? 0.12, b) })); },
  fala(p, t, v, f = {}) { A.cara(p, t, Object.assign({ smile: 0.3, brow: 0.25 + 0.3 * sin(t * 2.3) }, f, { open: v.open, wide: v.wide })); const u = p.userData; u.neck.rotation.x += v.open * 0.09 - 0.02; u.neck.rotation.z += 0.05 * sin(t * 3.1); },
  gesto(p, t, k = 1) { const w = sin(t * 4.2), q = sin(t * 2.7 + 1); junta(p, { aL: [0.5 * k + 0.2 * w * k, 0.35 * k, 1.35 * k + 0.3 * q * k], aR: [0.45 * k - 0.2 * q * k, 0.35 * k, 1.3 * k - 0.35 * w * k] }); },
  anda(p, t, sp = 1, amp = 1) { const w = t * 7.5 * sp, s = sin(w), c = cos(w); junta(p, { lL: [0.55 * s * amp, Math.max(0, -c) * 0.9 * amp + 0.05], lR: [-0.55 * s * amp, Math.max(0, c) * 0.9 * amp + 0.05], aL: [-0.5 * s * amp, 0.1, 0.5], aR: [0.5 * s * amp, 0.1, 0.5], y: -0.015 + 0.03 * abs(c) * amp, tronco: [0.05, 0.08 * s, 0] }); },
  corre(p, t, sp = 1) { const w = t * 11 * sp, s = sin(w), c = cos(w); junta(p, { lL: [1.0 * s, Math.max(0, -c) * 1.6 + 0.15], lR: [-1.0 * s, Math.max(0, c) * 1.6 + 0.15], aL: [-1.0 * s, 0.12, 1.5], aR: [1.0 * s, 0.12, 1.5], y: 0.06 * abs(c), tronco: [0.22, 0.12 * s, 0] }); },
  senta(p, alt = 0.45) { junta(p, { lL: [1.5, 1.5, 0.08], lR: [1.5, 1.5, 0.08], aL: [0.55, 0.05, 0.75], aR: [0.55, 0.05, 0.75], y: alt - 0.5 }); },
  festa(p, t) { const u = p.userData, w = sin(t * 9 + u.ph); junta(p, { aL: [0.2, 2.5 + 0.25 * w, 0.3], aR: [0.2, 2.5 - 0.25 * w, 0.3], y: abs(sin(t * 6 + u.ph)) * 0.1, lL: [0.1, 0.2], lR: [0.1, 0.2] }); },
  cruza(p) { junta(p, { aL: [0.75, -0.25, 1.75, -0.6], aR: [0.85, -0.25, 1.75, -0.6] }); },
  aponta(p, t, s = 'aR') { junta(p, { [s]: [1.5 + 0.06 * sin(t * 9), 0.02, 0.05] }); },
  susto(p, t) { junta(p, { aL: [1.5, 0.5, 2.2], aR: [1.5, 0.5, 2.2], tronco: [-0.12, 0, 0] }); },
  celular(p) { junta(p, { aR: [0.85, -0.12, 1.5], cab: [0.28, 0, 0] }); }
};

// ---------- the narration drives the mouths ----------
const VIS = { a: [1, 1.05], e: [0.62, 1.25], i: [0.3, 1.35], o: [0.75, 0.62], u: [0.4, 0.5] };
export function voz(T, t) { const E = window.ENV || []; const e = E.length ? lerp(E[Math.floor(t * 30)] || 0, E[Math.floor(t * 30) + 1] || 0, (t * 30) % 1) : 0.7; const L = T.lines.find(l => t >= l.start - 0.05 && t <= l.end + 0.1); if (!L) return { open: 0, wide: 1, quem: null };
  const w = L.words.find(x => t >= x.s && t <= x.e + 0.05); if (!w) return { open: e * 0.4, wide: 1, quem: L.v };
  const s = w.w.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '') || 'a', k = clamp((t - w.s) / Math.max(0.08, w.e - w.s)) * s.length; let o = 0, d = 0; for (let i = 0; i < s.length; i++) { const g = Math.exp(-((k - i - 0.5) ** 2) / 0.5), v = VIS[s[i]] || ('mbpfv'.includes(s[i]) ? [0.02, 0.95] : [0.28, 1]); o += g * v[0]; d += g; if (i === 0 || g > 0.5) var wd = v[1]; }
  return { open: clamp(o / Math.max(d, 0.01) * (0.35 + 0.95 * e), 0, 1.05), wide: wd || 1, quem: L.v }; }

// ---------- the world: light, sky, camera ----------
export async function filme(cfg) {
  const canvas = document.getElementById('film'), c = canvas.getContext('2d'), T = window.TIMING; await S.loadFonts(); await document.fonts.load('700 40px Oswald');
  const stage = S.createStage(canvas), { scene, camera, renderer } = stage; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const hemi = new THREE.HemisphereLight('#dfeaff', '#8a7560', 1.1), sun = new THREE.DirectionalLight('#fff0d8', 2.6), rim = new THREE.DirectionalLight('#bcd4ff', 0.8), pt = new THREE.PointLight('#ffcf90', 0, 14, 1.3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 5; Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 0.5, far: 60 }); scene.add(hemi, sun, sun.target, rim, rim.target, pt);
  const U = { a: { value: new THREE.Color() }, b: { value: new THREE.Color() } }; const sky = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 16), new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 v; void main(){ v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: 'uniform vec3 a,b; varying vec3 v; void main(){ float h = normalize(v).y; gl_FragColor = vec4(mix(b, a, pow(clamp(h*1.4,0.,1.),.6))*1.5,1.); }' })); sky.renderOrder = -9; scene.add(sky);
  const LUZ = { // sky top, sky low, hemi, sun colour, sun power, sun dir, rim, exposure
    dia: ['#3f8fe0', '#d3ecff', 1.05, '#fff0d4', 2.7, [5, 9, 6], 0.7, 0.92], tarde: ['#5a6fc0', '#ffc48a', 0.85, '#ffb870', 2.9, [-7, 5, 5], 1.2, 0.95], noite: ['#0a1236', '#2a3f86', 0.95, '#e6ecff', 2.1, [-4, 9, 6], 1.3, 1.0],
    casa: ['#2c2a33', '#4a4350', 0.85, '#ffe6c4', 2.1, [4, 8, 6], 0.5, 0.95], frio: ['#2c343d', '#46525e', 0.95, '#eef5ff', 2.0, [3, 9, 6], 0.6, 0.92], quarto: ['#070a1c', '#141a38', 0.36, '#7f97ff', 0.75, [-5, 7, 4], 0.7, 1.1], madruga: ['#10183a', '#4c4a78', 0.5, '#9db4ff', 1.0, [-5, 7, 5], 0.9, 1.05], festa: ['#120620', '#2a0c3e', 0.5, '#d9a8ff', 1.2, [3, 8, 5], 1.4, 1.1] };
  const luz = (m, tx = 0, tz = 0) => { const L = LUZ[m]; U.a.value.set(L[0]); U.b.value.set(L[1]); hemi.intensity = L[2]; sun.color.set(L[3]); sun.intensity = L[4]; sun.position.set(L[5][0] + tx, L[5][1], L[5][2] + tz); sun.target.position.set(tx, 0, tz); rim.intensity = L[6]; rim.position.set(tx - 3, 6, tz - 8); rim.target.position.set(tx, 1, tz); renderer.toneMappingExposure = L[7] * 1.22; pt.intensity = 0; };
  const sets = stage.sets; const W = { stage, scene, sets, pt, sun, hemi, sky, camera, T, set: n => (sets[n] = G(scene)), Ls: i => T.lines[i].start, Le: i => T.lines[i].end };
  const bare = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
  W.w = (word, i, d = 0) => { const x = T.lines[i].words.find(v => bare(v.w) === bare(word)); if (!x) console.error(`anchor "${word}" not in line ${i}`); return (x ? x.s : W.Ls(i)) + d; };
  const NL = T.lines.length, END = T.voice_end + 3; window.TOTAL = END; const CHK = S.chunkCaptions(T); window.CHUNKS = CHK;
  const over = { b: [], tg: [], fx: [] };
  W.balao = (o, dy, s, t0, col = '#ffffff') => { const v = new THREE.Vector3(); scene.updateMatrixWorld(); (o.userData.head || o).getWorldPosition(v); v.y += dy; over.b.push({ v, s, t0, col }); };
  W.tag = (s, t0, col = '#ef6c00', y = 330, rot = -0.045) => over.tg.push({ s, t0, col, y, rot }); W.fx = f => over.fx.push(f);
  W.num = (lab, val, col = '#ffcc4d', y = 330, k = 1) => over.fx.push(() => numero(lab, val, col, y, k));
  W.voz = t => voz(T, t);
  const SH = []; W.corta = (at, set, l, f) => SH.push({ at, set, l, f });
  W.mv = (k, a, b) => { k = ease(k); return a.map((x, i) => Array.isArray(x) ? x.map((y, j) => lerp(y, b[i][j], k)) : lerp(x, b[i], k)); };
  // the two hosts
  const ela = pessoa({ pele: PELE[2], camisa: '#f2a516', calca: '#33476b', cabelo: 'cacheado', cor: '#2a1a14', cilios: 1, brinco: '#ffd34d', gola: '#ffffff', sapato: '#ffffff' }), ele = pessoa({ pele: PELE[0], camisa: '#1f8a83', calca: '#3b3540', cabelo: 'curto', cor: '#3a2418', barba: 1, oculos: 1, sapato: '#7a4a2a', gola: '#176b66' }); scene.add(ela, ele); W.ela = ela; W.ele = ele;
  // a host talks to the camera: a close shot with real lip sync. who: W.ela / W.ele
  const plano = (who, at, set, l, x, z, ry, o) => W.corta(at, set, l, (t, u, d) => { o.antes && o.antes(t, u, d); const side = o.lado || 1; who.visible = true; who.position.set(x, o.y || 0, z); who.rotation.y = ry - side * 0.18; A.idle(who, t); if (!o.quieto) A.gesto(who, t, 0.85 * ease(u / 0.3)); A.fala(who, t, W.voz(t), { brow: 0.6, look: [side * -0.1, 0.05], ...(o.cara || {}) }); o.depois && o.depois(t, u, d);
    const D = o.dist || 1, e = new THREE.Vector3(side * 0.75 * D, 0, (3.35 - 0.45 * ease(u / Math.max(d, 1.6))) * D).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry); return [[x + e.x, 1.4 + (o.y || 0), z + e.z], [x, 1.14 + (o.y || 0), z], 38]; });
  W.pergunta = (i, set, l, x = 0, z = 0, ry = 0, o = {}) => plano(ela, W.Ls(i) - 0.04, set, l, x, z, ry, { lado: i % 4 ? 1 : -1, ...o });
  W.responde = (at, set, l, x = 0, z = 0, ry = 0, o = {}) => plano(ele, at, set, l, x, z, ry, { lado: -1, ...o });
  // the end: both hosts together
  W.fecha = (set, l, x = 0, z = 0, o = {}) => W.corta(W.Ls(NL - 1) - 0.04, set, l, (t, u, d) => { ela.visible = ele.visible = true; ela.position.set(x - 0.42, 0, z); ele.position.set(x + 0.42, 0, z - 0.05); ela.rotation.y = 0.12; ele.rotation.y = -0.12; A.idle(ela, t); A.idle(ele, t); const v = W.voz(t); if (v.quem) { A.gesto(ela, t); A.fala(ela, t, v, { brow: 0.6 }); A.cara(ele, t, { smile: 0.8, look: [-0.8, 0] }); } else { A.festa(ela, t); A.aponta(ele, t, 'aR'); junta(ele, { aR: [0.5, 0.2, 0.3], aL: [0.5, 0.2, 0.3] }); A.cara(ela, t, { smile: 1, open: 0.5, brow: 0.7 }); A.cara(ele, t, { smile: 1, open: 0.35, brow: 0.5 }); } o.depois && o.depois(t, u); return [[x, 1.35, z + 4.75 - 0.25 * ease(u / 3)], [x, 1.0, z], 38, 40]; });
  cfg.monta(W); SH.sort((a, b) => a.at - b.at);
  // ---------- 2D ----------
  const txt = (s, x, y, font, fill, st = 0, al = 'center') => { c.font = font; c.textAlign = al; c.textBaseline = 'middle'; if (st) { c.lineJoin = 'round'; c.lineWidth = st; c.strokeStyle = '#0b0c12'; c.strokeText(s, x, y); } c.fillStyle = fill; c.fillText(s, x, y); }; W.txt = txt; W.c = c;
  const fit = (s, px, max) => { c.font = `700 ${px}px Oswald`; const w = c.measureText(s).width; return `700 ${w > max ? Math.floor(px * max / w) : px}px Oswald`; }; W.fit = fit;
  const pop = (t, t0, sp = 1.5) => clamp(spring((t - t0) * sp), 0, 1.15); W.pop = pop;
  function titulo(t, k, y = 330) { if (k <= 0) return; c.save(); c.globalAlpha = clamp(k * 2); cfg.titulo.forEach((s, i) => { const q = COVER ? 1 : pop(t, 0.05 + i * 0.16, 1.3); c.save(); c.translate(540, y + i * 158); c.scale(q, q); c.rotate((i ? 0.012 : -0.014)); txt(s, 0, 0, fit(s, 165, 970), i ? '#ffcc33' : '#ffffff', 26); c.restore(); }); c.restore(); }
  function selo(t, a, y = 190) { if (a <= 0) return; c.save(); c.globalAlpha = clamp(a); c.fillStyle = '#ffcc33'; c.beginPath(); c.roundRect(400, y - 34, 280, 68, 34); c.fill(); txt(`E SE… · EP ${cfg.ep}`, 540, y + 3, '700 38px Oswald', '#1a1406'); c.restore(); }
  function numero(lab, val, col, y, k) { c.save(); c.globalAlpha = clamp(k); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 30; c.fillStyle = 'rgba(13,16,28,.86)'; c.beginPath(); c.roundRect(150, y - 110, 780, 220, 40); c.fill(); c.shadowBlur = 0; c.fillStyle = col; c.beginPath(); c.roundRect(150, y - 110, 14, 220, [40, 0, 0, 40]); c.fill(); txt(lab, 540, y - 60, fit(lab, 42, 700), '#dfe4f2'); txt(val, 540, y + 32, fit(val, 116, 700), col); c.restore(); }
  function balao(b, t) { const v = b.v.clone().project(camera); const k = pop(t, b.t0, 1.7); if (k <= 0 || v.z > 1) return; const x = (v.x + 1) / 2 * CW, y = (1 - v.y) / 2 * CH; const f = '700 56px Oswald'; c.font = f; const ws = b.s.split(' '), ls = ['']; for (const w of ws) { const n = ls[ls.length - 1] ? ls[ls.length - 1] + ' ' + w : w; if (c.measureText(n).width > 560 && ls[ls.length - 1]) ls.push(w); else ls[ls.length - 1] = n; } const w = Math.max(...ls.map(l => c.measureText(l).width)) + 76, h = ls.length * 66 + 46, bx = clamp(x - w / 2, 36, CW - 36 - w), by = clamp(y - h - 46, 230, 1000), px = clamp(x, bx + 60, bx + w - 60);
    c.save(); c.translate(px, by + h + 30); c.scale(k, k); c.rotate(0.02 * sin(t * 3)); c.translate(-px, -by - h - 30); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 22; c.shadowOffsetY = 8; c.fillStyle = b.col; c.beginPath(); c.roundRect(bx, by, w, h, 40); c.moveTo(px - 26, by + h - 4); c.lineTo(px + 6, by + h + 42); c.lineTo(px + 26, by + h - 4); c.fill(); c.shadowBlur = 0; c.shadowOffsetY = 0; ls.forEach((l, i) => txt(l, bx + w / 2, by + 58 + i * 66, f, '#15161d')); c.restore(); }
  function etiqueta(g, t) { const k = COVER ? 1 : pop(t, g.t0, 1.5); if (k <= 0) return; c.save(); c.translate(540, g.y); c.rotate(g.rot + 0.008 * sin(t * 2.4)); c.scale(k, k); c.font = '700 92px Oswald'; const w = c.measureText(g.s).width + 90; if (w > 990) c.scale(990 / w, 990 / w); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 26; c.shadowOffsetY = 10; c.fillStyle = g.col; c.beginPath(); c.roundRect(-w / 2, -76, w, 152, 34); c.fill(); c.shadowColor = 'transparent'; c.lineWidth = 7; c.strokeStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.roundRect(-w / 2 + 11, -65, w - 22, 130, 25); c.stroke(); txt(g.s, 0, 5, '700 92px Oswald', '#fff'); c.restore(); }
  function legenda(t) { const ch = CHK.find(x => t >= x.s && t < x.e); if (!ch) return; const fem = T.lines[ch.li].v === 'f', base = fem ? '#ffe3f3' : '#ffffff', ws0 = ch.words, parts = ch.words.map(w => ({ ...w, s: String(w.w).toUpperCase() })), f = '700 92px Oswald'; c.save(); c.font = f; const ws = parts.map(p => c.measureText(p.s).width), sp = 36, tot = ws.reduce((a, b) => a + b, 0) + sp * (parts.length - 1), sc = Math.min(1, 950 / tot); c.translate(540, 1345); const q = 0.86 + 0.14 * clamp((t - ch.s) / 0.1); c.scale(sc * q, sc * q); let x = -tot / 2;
    parts.forEach((p, i) => { const a = ws0[i], on = t >= a.s - 0.03 && t < a.e + 0.05; c.save(); c.translate(x + ws[i] / 2, on ? -8 : 0); if (on) { c.scale(1.09, 1.09); } txt(p.s, 0, 0, f, p.key ? (p.color === 'pink' ? '#ff8fc4' : p.color || '#ffcc33') : base, 20); c.restore(); x += ws[i] + sp; }); c.restore(); }
  function final(t) { const t0 = W.Ls(NL - 1), e = cfg.fim; const g = c.createLinearGradient(0, 0, 0, CH); const a = clamp((t - t0) / 0.3); g.addColorStop(0, `rgba(8,9,18,${0.75 * a})`); g.addColorStop(0.3, `rgba(8,9,18,${0.05 * a})`); g.addColorStop(0.5, `rgba(8,9,18,0)`); g.addColorStop(0.66, `rgba(8,9,18,${0.88 * a})`); c.fillStyle = g; c.fillRect(0, 0, CW, CH); e.q.forEach((s, i) => { const k = pop(t, t0 + 0.1 + i * 0.12); c.save(); c.translate(540, 235 + i * 126); c.scale(k, k); txt(s, 0, 0, fit(s, 116, 980), i ? '#ffcc33' : '#fff', 22); c.restore(); });
    [[e.a, '#1f9d55', 1210], [e.b, '#d6402f', 1375]].forEach(([s, col, y], i) => { const k = pop(t, t0 + 0.45 + i * 0.18) * (1 + 0.018 * sin(t * 5 + i * PI)); c.save(); c.translate(540, y); c.scale(k, k); c.fillStyle = col; c.beginPath(); c.roundRect(-390, -70, 780, 140, 44); c.fill(); txt(s, 0, 4, fit(s, 74, 700), '#fff'); c.restore(); }); const k = clamp((t - t0 - 0.9) / 0.3); c.save(); c.globalAlpha = k; txt('COMENTA AQUI 👇', 540, 1510 + 8 * abs(sin(t * 4)), '700 58px Oswald', '#fff', 12); txt(e.prox, 540, 1598, fit(e.prox, 46, 900), '#ffcc33', 10); c.restore(); }
  const COVER = location.hash === '#cover';
  const quadro = (t, s, fimAt) => { over.b.length = over.tg.length = over.fx.length = 0; PEOPLE.forEach(p => { p.visible = p.parent !== scene; if (p.visible) A.idle(p, t); }); for (const k in sets) sets[k].visible = k === s.set; luz(s.l); const u = t - s.at, d = Math.max(0.3, fimAt - s.at); cfg.reset && cfg.reset(W, t); const r = s.f(t, u, d) || [[0, 1.5, 5], [0, 1, 0], 42]; const e = (x, a) => sin(t * a + x * 9.1) * 0.5 + sin(t * a * 1.7 + x * 3.3) * 0.5, hh = 0.012; camera.clearViewOffset();
    stage.aim(r[0].map((x, i) => x + hh * e(i, 1.1)), r[1].map((x, i) => x + hh * 0.7 * e(i + 5, 0.9)), r[2] * (1 + 0.05 * Math.exp(-u * 9))); camera.setViewOffset(CW, CH, 0, r[3] ?? 150, CW, CH); camera.updateMatrixWorld(); sky.position.copy(camera.position); stage.draw(t, { vignette: 0.28, bloomStrength: r[4] ?? 0.16 }); };
  window.seek = t => { if (COVER) { quadro(1.2, { at: 0, ...cfg.capa(W) }, 3); titulo(9, 1, 330); selo(9, 1); if (over.tg.length === 0 && cfg.capaTag) W.tag(cfg.capaTag, -9, '#e4572e', 1500); over.fx.forEach(f => f(9)); over.tg.forEach(g => etiqueta(g, 9)); return; }
    let k = 0; while (k + 1 < SH.length && t >= SH[k + 1].at) k++; quadro(t, SH[k], SH[k + 1]?.at ?? END); const fim = t >= W.Ls(NL - 1) - 0.04;
    if (t < W.Ls(1)) { titulo(t, clamp((W.Ls(1) - t) / 0.2)); selo(t, clamp(t / 0.2) * clamp((W.Ls(1) - t) / 0.2)); } over.fx.forEach(f => f(t)); over.b.forEach(b => balao(b, t)); over.tg.forEach(g => etiqueta(g, t)); if (fim) final(t); else legenda(t);
    c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(0, 0, CW, 10); c.fillStyle = '#ffcc33'; c.fillRect(0, 0, CW * t / END, 10); const f = clamp((t - END + 0.5) / 0.5); if (f > 0) { c.fillStyle = `rgba(0,0,0,${f})`; c.fillRect(0, 0, CW, CH); } };
  window.SHOTS = SH.map(s => s.at); window.seek(0); window.READY = true;
}
