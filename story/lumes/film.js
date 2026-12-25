// film.js: "Os Cinco Lumes", 60 s, 1080x1920. Everything is a function of t: window.seek(t) draws one frame.
import * as T from 'three';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { Actor, POSES as Q, walk, run, mix, V } from './actors.js';
const W = 1080, H = 1920, cv = document.getElementById('film'), c = cv.getContext('2d');
const NAMES = ['dourado', 'do_raio', 'flamejante', 'solar', 'sombrio'];
const COL = { dourado: '#ffc62e', do_raio: '#38d6ff', flamejante: '#ff5a22', solar: '#fff0a8', sombrio: '#b974ff' };
const LBL = { dourado: 'DOURADO', do_raio: 'RAIO', flamejante: 'FLAMEJANTE', solar: 'SOLAR', sombrio: 'SOMBRIO' };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, out = (a, b, x) => 1 - Math.pow(1 - clamp((x - a) / (b - a)), 3);
const rnd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const img = u => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => j(new Error(u)); i.src = 'assets/' + u; });
const I = {}, A = {}, FACE = {};
for (const n of ['bg_floresta.jpg', 'bg_forja.jpg', 'bg_neve.jpg', 'bg_patio.jpg', 'bg_salao.jpg', 'mapa_do_mundo.jpg', 'vazio.png', 'vazio_golpe1.png', 'vazio_golpe2.png', 'vazio_magia.png', 'vazio_sopro.png', 'vazio_ajoelhado.png', 'tita.png']) I[n.split('.')[0].replace('bg_', '')] = await img(n);
await document.fonts.load('20px PS'); 
const J = await (await fetch('assets/joints.json')).json();
for (const n of NAMES) A[n] = await Actor.load(n, J[n]);
const gl = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); gl.setSize(W, H); gl.setClearColor(0, 0);
const sc = new T.Scene(), cam = new T.PerspectiveCamera(30, W / H, .1, 60);
const hemi = new T.HemisphereLight(0xffffff, 0xc4b4cc, 2.0), key = new T.DirectionalLight(0xffffff, 2.4), back = new T.DirectionalLight(0xffffff, 1.6);
key.position.set(1.5, 2.2, 5); back.position.set(-3, 4, -4); sc.add(hemi, key, back);
const sword = (await new GLTFLoader().loadAsync('assets/espada_flamejante.glb')).scene; const blade = (await new GLTFLoader().loadAsync('assets/espada_do_raio.glb')).scene;
A.flamejante.hold(sword, 1, [0, 0, -.2], [Math.PI / 2, 0, 0]); A.do_raio.hold(blade, 1, [0, 0, -.16], [Math.PI / 2, 0, 0]);
const shC = document.createElement('canvas'); shC.width = shC.height = 128; { const x = shC.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,10,.75)'); g.addColorStop(1, 'rgba(0,0,10,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
for (const n of NAMES) { const s = new T.Mesh(new T.PlaneGeometry(1.5, 1), new T.MeshBasicMaterial({ map: new T.CanvasTexture(shC), transparent: true, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.renderOrder = -2; A[n].shadow = s; sc.add(A[n].root, s); }

// ---------- stage
let now = 0, shakeX = 0, shakeY = 0;
function view(x, y, z, tx, ty, tz, fov = 30) { cam.fov = fov; cam.position.set(x, y, z); cam.lookAt(tx, ty, tz); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); }
function put(n, o) {
  const a = A[n], g = a.root; g.visible = true; g.position.set(o.x || 0, o.y || 0, o.z || 0); g.rotation.y = o.yaw || 0; const s = o.s || 1; g.scale.setScalar(s);
  let p = typeof o.pose === 'string' ? Q[o.pose] : o.pose || Q.stand; const b = Math.sin(now * 3.1 + n.length * 1.7) * .035 * (o.breath ?? 1);
  p = { ...p, bend: p.bend + b, hp: p.hp - b * .7 - .1 }; if (o.tremble) { p.lean += Math.sin(now * 71) * .02 * o.tremble; p.twist += Math.sin(now * 83) * .025 * o.tremble; }
  a.pose(p); const au = o.aura || 0, col = new T.Color(COL[n]);
  a.u.rc.value.copy(col); a.u.rk.value = .35 + au * 1.3; a.u.fl.value = o.flash || 0; a.ink.color.set(0x0b0716);
  a.shadow.visible = true; a.shadow.position.set(g.position.x, .01, g.position.z); a.shadow.scale.setScalar(s * (1 - clamp((o.y || 0) / 3, 0, .8)));
  a.auras.forEach(q => { q.visible = au > .02; const d = V(cam.position.x - g.position.x, 0, cam.position.z - g.position.z).normalize().applyAxisAngle(V(0, 1, 0), -(o.yaw || 0)); q.position.copy(d.clone().multiplyScalar(q.userData.z)).add(V(0, 1.42, 0)); q.rotation.y = Math.atan2(d.x, d.z);
    q.material.uniforms.t.value = now + n.length; q.material.uniforms.k.value = au * (q.userData.z > 0 ? .16 : .95); q.material.uniforms.c.value.copy(col); });
}
const scr = v => { const p = v.clone().project(cam); return [(p.x * .5 + .5) * W, (.5 - p.y * .5) * H, 1 / Math.tan(cam.fov * Math.PI / 360) / Math.max(.1, v.distanceTo(cam.position)) * H / 2]; };
function bg(im, fx, zoom = 1, dark = 0, tint, fy = .5) { const s = Math.max(W / im.width, H / im.height) * zoom, w = im.width * s, h = im.height * s; c.drawImage(im, clamp(W / 2 - fx * w, W - w, 0), clamp(H / 2 - fy * h, H - h, 0), w, h); if (dark) { c.fillStyle = tint || '#06031a'; c.globalAlpha = dark; c.fillRect(0, 0, W, H); c.globalAlpha = 1; } }
function render3d() { gl.render(sc, cam); c.drawImage(gl.domElement, 0, 0); }
// painted characters stand in the 3D world by projecting their feet
function sprite(im, v, h, o = {}) { const [x, y, s] = scr(v), hh = h * s, w = hh * im.width / im.height; c.save(); c.translate(x, y); if (!o.noshadow) { c.save(); c.scale(1, .2); const g = c.createRadialGradient(0, 0, 0, 0, 0, w * .5); g.addColorStop(0, 'rgba(0,0,10,.7)'); g.addColorStop(1, 'rgba(0,0,10,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, w * .5, 0, 7); c.fill(); c.restore(); }
  c.rotate(o.rot || 0); c.scale(o.flip ? -1 : 1, 1 + Math.sin(now * 2.6) * .008); c.globalAlpha = o.a ?? 1; if (o.filter) c.filter = o.filter; if (o.glow) { c.shadowColor = o.glow; c.shadowBlur = 50; } c.drawImage(im, -w / 2, -hh, w, hh); c.restore(); }

// ---------- effects
const add = f => { c.save(); c.globalCompositeOperation = 'lighter'; f(); c.restore(); };
function glow(x, y, r, col, a = 1) { add(() => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.25, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = clamp(a); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }); }
function motes(col, n, a = 1, up = 1, seed = 0) { add(() => { c.fillStyle = col; for (let i = 0; i < n; i++) { const k = i + seed * 100, sp = 40 + rnd(k) * 120, y = ((rnd(k + .3) * H - up * now * sp) % H + H) % H, x = rnd(k + .6) * W + Math.sin(now * (.6 + rnd(k)) + k) * 40, r = 2 + rnd(k + .9) * 5; c.globalAlpha = a * (.4 + .6 * Math.sin(now * 3 + k) ** 2); c.fillRect(x, y, r * 1.6, r * 1.6); } }); }
function speed(col, a, cx = W / 2, cy = 860) { add(() => { c.strokeStyle = col; const f = Math.floor(now * 18); for (let i = 0; i < 60; i++) { const an = rnd(i + f * 61) * 6.283, r0 = 560 + rnd(i * 3 + f) * 300; c.lineWidth = 2 + rnd(i + f * 7) * 9; c.globalAlpha = a * (.3 + .7 * rnd(i * 5 + f)); c.beginPath(); c.moveTo(cx + Math.cos(an) * r0, cy + Math.sin(an) * r0); c.lineTo(cx + Math.cos(an) * 1500, cy + Math.sin(an) * 1500); c.stroke(); } }); }
function burst(x, y, t0, col, R = 420, d = .6) { const k = (now - t0) / d; if (k < 0 || k > 1) return; glow(x, y, R * (.5 + k), col, (1 - k) * 1.1); add(() => { c.globalAlpha = 1 - k; c.strokeStyle = '#fff'; c.lineWidth = 26 * (1 - k); c.beginPath(); c.ellipse(x, y, R * out(0, 1, k), R * .8 * out(0, 1, k), 0, 0, 7); c.stroke(); c.fillStyle = col; for (let i = 0; i < 26; i++) { const a = rnd(i + t0) * 6.28, r = R * 1.5 * out(0, 1, k) * (.3 + rnd(i + 9 + t0)), s = 20 * (1 - k) * (.4 + rnd(i + 3)); c.fillRect(x + Math.cos(a) * r - s / 2, y + Math.sin(a) * r - s / 2, s, s); } }); }
function bolt(x0, y0, x1, y1, col, w = 14, seed = 0) { add(() => { const f = Math.floor(now * 20) + seed; for (const [lw, st, al] of [[w * 3.2, col, .35], [w, col, .9], [w * .4, '#fff', 1]]) { c.globalAlpha = al; c.strokeStyle = st; c.lineWidth = lw; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x0, y0); const N = 11, L = Math.hypot(x1 - x0, y1 - y0); for (let i = 1; i < N; i++) { const k = i / N, j = (rnd(i * 7 + f * 13) - .5) * L * .16; c.lineTo(lerp(x0, x1, k) + j, lerp(y0, y1, k) + j * .4); } c.lineTo(x1, y1); c.stroke(); } }); }
function beam(x0, y0, x1, y1, w, col, head) { add(() => { const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0); c.translate(x0, y0); c.rotate(a); const j = 1 + Math.sin(now * 60) * .07; for (const [m, st, al] of [[2.1, col, .28], [1.35, col, .6], [.75, '#fff', .95]]) { const h = w * m * j; c.globalAlpha = al; c.fillStyle = st; c.beginPath(); c.moveTo(0, -h * .28); c.quadraticCurveTo(L * .15, -h * .5, L, -h * .5); c.arc(L, 0, h * .5, -Math.PI / 2, Math.PI / 2); c.quadraticCurveTo(L * .15, h * .5, 0, h * .28); c.fill(); } c.fillStyle = '#fff'; c.globalAlpha = .7; for (let i = 0; i < 16; i++) { const k = (rnd(i) + now * 2.6) % 1; c.fillRect(k * L, (rnd(i + 40) - .5) * w, 70, 5); } }); glow(x0, y0, w * 1.5, col, .9); if (head) glow(x1, y1, w * head, col, 1); }
function rays(x, y, col, a) { add(() => { c.translate(x, y); c.rotate(now * .12); c.fillStyle = col; for (let i = 0; i < 14; i++) { c.rotate(6.283 / 14); c.globalAlpha = a * (.5 + .5 * Math.sin(i * 2.4 + now * 2)); c.beginPath(); c.moveTo(0, 0); c.lineTo(-110, 2000); c.lineTo(110, 2000); c.fill(); } }); }
const flash = (t0, d = .25, col = '#fff', a = 1) => { const k = (now - t0) / d; if (k >= 0 && k < 1) { c.fillStyle = col; c.globalAlpha = .75 * a * (1 - k); c.fillRect(0, 0, W, H); c.globalAlpha = 1; } };
const quake = (t0, d, a) => { const k = (now - t0) / d; if (k >= 0 && k < 1) { shakeX += Math.sin(now * 97) * a * (1 - k); shakeY += Math.cos(now * 113) * a * (1 - k); } };

// ---------- RPG interface
function txt(s, x, y, size, col = '#fff', al = 'left', ol = 0, olc = '#0b0716') { c.font = `${size}px PS`; c.textAlign = al; c.textBaseline = 'alphabetic'; if (ol) { c.lineJoin = 'round'; c.lineWidth = ol; c.strokeStyle = olc; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); }
function panel(x, y, w, h) { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(38,52,150,.95)'); g.addColorStop(1, 'rgba(12,14,62,.95)'); c.fillStyle = '#0b0716'; c.fillRect(x - 6, y, w + 12, h); c.fillRect(x, y - 6, w, h + 12); c.fillStyle = '#fff'; c.fillRect(x, y + 6, w, h - 12); c.fillRect(x + 6, y, w - 12, h); c.fillStyle = g; c.fillRect(x + 6, y + 6, w - 12, h - 12); }
function wrap(s, w, size) { c.font = `${size}px PS`; const L = []; for (const part of s.split('\n')) { let l = ''; for (const k of part.split(' ')) { const n = l ? l + ' ' + k : k; if (c.measureText(n).width > w && l) { L.push(l); l = k; } else l = n; } L.push(l); } return L; }
// one line of dialogue: from t0 to t1, letters appear like in a cartridge game
window.CHUNKS = []; window.LINES = [];
function say(who, s, t0, t1) { if (now < t0 || now >= t1) return; const o = out(t0, t0 + .15, now), x = 50, w = 980, h = 300, y = 1290; c.save(); c.translate(W / 2, y + h / 2); c.scale(1, o); c.translate(-W / 2, -y - h / 2); panel(x, y, w, h); const f = who && FACE[who]; let tx = x + 44; if (f) { c.fillStyle = COL[who]; c.fillRect(x + 32, y + 48, 204, 204); c.fillStyle = '#141338'; c.fillRect(x + 38, y + 54, 192, 192); c.drawImage(f, x + 38, y + 54, 192, 192); tx = x + 266; }
  if (who) { const n = LBL[who] || who; c.font = '28px PS'; const nw = c.measureText(n).width + 48; panel(x + 24, y - 44, nw, 62); txt(n, x + 48, y + 1, 28, COL[who] || '#c98bff'); }
  const size = 32, L = wrap(s, x + w - 34 - tx, size); let k = Math.floor((now - t0 - .12) * 42); const y0 = y + 98 + (4 - Math.min(4, L.length)) * 24; for (let i = 0; i < L.length; i++) { txt(L[i].slice(0, Math.max(0, k)), tx, y0 + i * 52, size); k -= L[i].length; } if (k > 0 && (now * 3 | 0) % 2) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x + w - 62, y + h - 48); c.lineTo(x + w - 32, y + h - 48); c.lineTo(x + w - 47, y + h - 28); c.fill(); } c.restore(); }
function joined(who, t0, extra) { const k = now - t0; if (k < 0 || k > 2.2) return; const o = out(0, .2, k); c.save(); c.translate(0, (1 - o) * -200); panel(70, 250, 940, extra ? 190 : 130); txt(LBL[who] + ' entrou no grupo!', W / 2, 328, 32, COL[who], 'center'); if (extra) txt(extra, W / 2, 392, 26, '#fff', 'center'); c.restore(); }
function bar(x, y, w, h, k, col) { c.fillStyle = '#0b0716'; c.fillRect(x - 5, y - 5, w + 10, h + 10); c.fillStyle = '#3a2a48'; c.fillRect(x, y, w, h); c.fillStyle = col; c.fillRect(x, y, w * clamp(k), h); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x, y, w * clamp(k), h * .35); }
function party(list, hp) { const n = list.length, w = 980 / n; panel(50, 1290, 980, 236); list.forEach((p, i) => { const x = 50 + i * w + w / 2; c.drawImage(FACE[p], x - 62, 1306, 124, 124); txt(LBL[p], x, 1456, n > 4 ? 17 : 22, COL[p], 'center'); const k = hp[i]; bar(x - w * .4, 1474, w * .8, 18, k, k > .5 ? '#46e06a' : k > .2 ? '#ffc62e' : '#ff3b3b'); }); }
function foe(name, k, a = 1) { c.globalAlpha = a; txt(name, W / 2, 210, 32, '#fff', 'center', 10); bar(150, 236, 780, 30, k, '#e0379a'); c.globalAlpha = 1; }
function dmg(s, x, y, t0, col = '#fff', size = 74) { const k = (now - t0) / .85; if (k < 0 || k > 1) return; const j = Math.abs(Math.sin(k * 7)) * (1 - k) * 90; c.globalAlpha = 1 - ss(.7, 1, k); txt(s, x, y - j, size * (1 + .6 * (1 - out(0, .2, k))), col, 'center', 16); c.globalAlpha = 1; }
const at = (n, h) => scr(A[n].root.position.clone().add(V(0, h, 0)));
const fists = n => { sc.updateMatrixWorld(true); const a = A[n], p = [0, 1].map(s => a.at(s ? 12 : 6, a.fist[s].clone().sub(a.rest[s ? 12 : 6]))); return scr(p[0].add(p[1]).multiplyScalar(.5)); };

// ---------- scenes: [start, draw(t)] ; t is local time
const S = [];
S.push([0, t => { // title
  bg(I.mapa_do_mundo, lerp(.32, .4, t / 4.5), 1.15, .62, '#0a0530'); rays(W / 2, 900, '#5a3cff', .10); view(0, 1.25, 9.6, 0, 1.28, 0);
  const X = [0, -.62, .62, -1.12, 1.12], Z = [.7, .1, .1, -.6, -.6], O = [0, 1, 2, 3, 4], PO = ['charge', 'guard', 'raise', 'cross', 'guard'];
  O.forEach((i) => { const n = NAMES[i], t0 = [1.15, .15, .4, .65, .9][i], k = ss(t0, t0 + .12, t); put(n, { x: X[i], z: Z[i], yaw: -X[i] * .25, pose: PO[i], aura: k * (.5 + .7 * (1 - ss(t0, t0 + .5, t))), flash: k * (1 - ss(t0, t0 + .35, t)), tremble: i ? 0 : 1 }); if (k < 1) { A[n].u.rk.value = 1.2; } });
  sword.visible = true; render3d(); motes('#ffd873', 40, .8);
  const k = out(1.3, 1.6, t); if (k > 0) { c.save(); c.translate(W / 2, 430); const z = 1 + (1 - k) * 2.2; c.scale(z, z); c.globalAlpha = k; const g = c.createLinearGradient(0, -120, 0, 150); g.addColorStop(0, '#fffbe0'); g.addColorStop(.5, '#ffc62e'); g.addColorStop(1, '#ff5a22'); txt('OS CINCO', 0, -30, 88, g, 'center', 30); txt('LUMES', 0, 118, 144, g, 'center', 34); c.restore(); }
  if (t > 1.8 && (t * 3 | 0) % 2) txt('APERTE START', W / 2, 1440, 40, '#fff', 'center', 14); quake(1.3, .4, 16); flash(1.3, .25, '#fff', .8); if (t > 4) { c.fillStyle = '#fff'; c.globalAlpha = ss(4.1, 4.5, t); c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
}]);
S.push([4.5, t => { // the theft of the sun
  const d = ss(1, 2.2, t); bg(I.patio, .62, lerp(1.05, 1.18, t / 6), d * .66, '#12032e'); const sx = 560, sy = 420; view(0, .95, 9, 0, .95, 0);
  glow(sx, sy, lerp(620, 90, d), '#ffd060', 1 - ss(2.0, 2.4, t)); if (t < 2.4) rays(sx, sy, '#ffcf60', .12 * (1 - d)); const a = ss(.7, 1.1, t);
  if (a > 0) { const cast = t > 1.1 && t < 3.6; glow(W / 2, 900, 700, '#6a1bd0', .35 * a); sprite(cast ? I.vazio_magia : I.vazio, V(0, lerp(.5, 0, a) + Math.sin(t * 2) * .03, 0), 2.65, { a, glow: '#a24bff' }); if (cast) { const [hx, hy] = scr(V(.95, 2.2, 0)); add(() => { for (let i = 0; i < 70; i++) { const k = (rnd(i) + t * 1.3) % 1; c.fillStyle = i % 3 ? '#ffc62e' : '#c98bff'; c.globalAlpha = (1 - k * .5) * (1 - ss(3, 3.6, t)); const an = i + k * 5, r = (1 - k) * 150; c.fillRect(lerp(sx, hx, k * k) + Math.cos(an) * r, lerp(sy, hy, k * k) + Math.sin(an) * r, 13 * (1 - k) + 4, 13 * (1 - k) + 4); } }); glow(hx, hy, 160, '#ffc62e', ss(1.6, 3, t)); } }
  motes('#a24bff', 40, d); quake(1.2, 1.2, 14); say('CAVALEIRO DO VAZIO', 'A luz do sol agora é minha!', 1.2, 3.5); say(null, 'Só cinco lumes, juntos, podem trazer o dia de volta.', 3.6, 6); flash(0, .4); 
}]);
S.push([10.5, t => { // forest: Raio
  bg(I.floresta, lerp(.4, .5, t / 6), 1.12, .22, '#0a1040'); view(lerp(-.25, .1, t / 6), .95, 7.4, 0, .74, 0, 30); const w = ss(0, 1.7, t), x = lerp(-1.7, -.62, w);
  const join = t > 4.2; put('dourado', { x, z: .2, yaw: lerp(1.45, .75, ss(1.4, 1.9, t)), pose: t < 1.8 ? mix(walk(t * 8.5), Q.stand, ss(1.5, 1.8, t)) : t < 3.0 ? 'stand' : mix(join ? Q.point : Q.stand, join ? Q.guard : Q.point, join ? ss(4.2, 4.5, t) : ss(3.0, 3.3, t)), aura: join ? .7 : 0 });
  put('do_raio', { x: .66, z: 0, yaw: lerp(-.35, -.75, ss(1, 1.5, t)), pose: join ? mix(Q.stand, Q.raise, ss(4.2, 4.5, t)) : 'cross', aura: ss(4.2, 4.5, t) * .9 }); blade.visible = join; render3d(); motes('#5affd0', 50, .8);
  if (join) { const [a, b] = scr(V(.35, 2.6, 0)); if (t < 5) bolt(a + 60, -20, a, b, '#38d6ff', 16); } flash(4.25, .3, '#bff4ff', .8); quake(4.25, .4, 14);
  say('do_raio', 'Vai enfrentar o Vazio sozinho?', 1.3, 2.98); say('dourado', 'Sozinho, não. Vem comigo!', 3.0, 4.3); joined('do_raio', 4.4);
}]);
S.push([16.5, t => { // forge: Flamejante
  bg(I.forja, lerp(.5, .56, t / 5), lerp(1.3, 1.12, t / 5), .15, '#200404'); const z = ss(1.6, 2.2, t); view(lerp(.5, 0, z), lerp(1.75, 1.35, z), lerp(4.2, 7.4, z), 0, lerp(1.7, 1.25, z), 0, 30); const up = ss(1.5, 1.8, t);
  put('flamejante', { x: lerp(0, .15, z), z: .3, yaw: lerp(.35, -.1, z), pose: mix(Q.cross, Q.raise, up), aura: up * 1.1 }); sword.visible = t > 1.55;
  if (t > 2.2) { const k = out(2.2, 2.7, t); put('dourado', { x: lerp(-2.4, -.78, k), z: -.3, yaw: .5, pose: k < .95 ? run(t * 14) : 'guard' }); put('do_raio', { x: lerp(2.4, .95, k), z: -.4, yaw: -.5, pose: k < .95 ? run(t * 14 + 1) : 'guard' }); }
  render3d(); motes('#ff8a2a', 70, 1); if (t > 1.55) { const p = scr(V(-.15, 2.6, .3)); burst(p[0], p[1], 1.6 + 16.5 - 16.5, '#ff5a22', 520, .7); } flash(1.6, .25, '#ffb060', .8); quake(1.6, .5, 18);
  say('flamejante', 'Já tava na hora de botar fogo nisso!', .15, 2.1); joined('flamejante', 2.3, '+ Espada Flamejante');
}]);
const PATH = [[.225, .775], [.30, .80], [.385, .765], [.42, .70], [.50, .655], [.545, .60], [.60, .66], [.645, .72], [.69, .66], [.66, .56], [.60, .45], [.565, .36]];
S.push([21, t => { // world map
  const k = ss(.2, 2.3, t) * (PATH.length - 1.001), i = Math.floor(k), f = k - i, px = lerp(PATH[i][0], PATH[i + 1][0], f), py = lerp(PATH[i][1], PATH[i + 1][1], f), im = I.mapa_do_mundo, s = H / im.height * 1.45; const ox = clamp(W / 2 - px * im.width * s, W - im.width * s, 0), oy = clamp(800 - py * im.height * s, H - im.height * s, 0); c.drawImage(im, ox, oy, im.width * s, im.height * s); c.fillStyle = 'rgba(20,5,60,.32)'; c.fillRect(0, 0, W, H);
  const P = q => [ox + q[0] * im.width * s, oy + q[1] * im.height * s]; for (let q = 0; q < k; q += .22) { const a = Math.floor(q), g = q - a, u = P([lerp(PATH[a][0], PATH[a + 1][0], g), lerp(PATH[a][1], PATH[a + 1][1], g)]); c.fillStyle = '#0b0716'; c.fillRect(u[0] - 11, u[1] - 11, 22, 22); c.fillStyle = '#ffc62e'; c.fillRect(u[0] - 7, u[1] - 7, 14, 14); }
  const [ux, uy] = P([px, py]);['flamejante', 'do_raio', 'dourado'].forEach((n, j) => { const x = ux + [80, -80, 0][j], y = uy - 90 - Math.abs(Math.sin(t * 11 + j)) * 22 * (t < 2.3); c.fillStyle = '#0b0716'; c.fillRect(x - 72, y - 72, 144, 144); c.fillStyle = COL[n]; c.fillRect(x - 66, y - 66, 132, 132); c.fillStyle = '#1b1a4a'; c.fillRect(x - 60, y - 60, 120, 120); c.drawImage(FACE[n], x - 60, y - 60, 120, 120); });
  panel(70, 250, 940, 120); txt('Rumo às Terras Geladas', W / 2, 326, 34, '#fff', 'center'); if (t > 2.35) txt('!', ux, uy - 200, 150, '#ff3b3b', 'center', 26, '#fff');
  if (t > 2.7) { const q = (t - 2.7) / .8; c.fillStyle = '#fff'; for (let r = 0; r < 12; r++) { const w = W * clamp(q * 1.6 - r % 3 * .15); c.fillRect(r % 2 ? W - w : 0, r * 160, w, 161); } }
}]);
S.push([24.5, t => { // snow: turn battle, Solar arrives
  bg(I.neve, lerp(.46, .5, t / 9), 1.15, .18, '#0a1840'); const cut = t > 4.95; view(cut ? lerp(.15, 0, (t - 5) / 4) : -.25, 1.1, 8.8, 0, .92, 0, 30);
  const atk = (a, b) => ss(a, a + .18, t) * (1 - ss(b, b + .2, t)); const tk = 1 - ss(7.35, 7.9, t), TX = .72 + .5 * ss(6.7, 6.9, t) * (1 - tk), tz = -1.2;
  const r = atk(1.1, 1.75), f = atk(2.35, 3.0), charge = atk(3.9, 4.5);
  const drawT = () => sprite(I.tita, V(TX - charge * .75, 0, tz + charge * .6), 2.7, { a: tk, filter: (t > 1.5 && t < 1.65) || (t > 2.65 && t < 2.8) || (t > 6.7 && t < 6.9) ? 'brightness(3)' : '', rot: ss(6.7, 7, t) * .22 - charge * .16 }); if (tk > 0) drawT();
  const solar = t > 4.45, sIn = out(4.45, 4.7, t), pu = atk(6.45, 6.95);
  put('dourado', { x: -.85, z: .5, yaw: .75, pose: t > 4 && t < 4.7 ? 'block' : t > 7.6 ? 'raise' : 'guard' });
  put('do_raio', { x: lerp(-1.2, -.35, r), z: lerp(-.7, -.2, r), yaw: .85, pose: t > 7.6 ? 'raise' : t < 1.05 || t > 1.95 ? 'guard' : t < 1.35 ? 'slash1' : 'slash2', aura: r }); blade.visible = sword.visible = true;
  put('flamejante', { x: lerp(-.2, .15, f), z: lerp(.95, .1, f), y: Math.sin(clamp((t - 2.3) / .45) * Math.PI) * .8, yaw: .75, pose: t > 7.6 ? 'raise' : t < 2.3 || t > 3.2 ? 'guard' : mix(Q.slash1, Q.slash2, ss(2.55, 2.68, t)), aura: f });
  if (solar) { put('solar', { x: lerp(.1, .3, pu), z: lerp(1.0, .0, pu), y: (1 - sIn) * 4, yaw: lerp(.55, .7, pu), pose: t > 7.6 ? 'raise' : t < 6.1 ? (t < 5.5 ? 'block' : 'stand') : t < 6.5 ? mix(Q.guard, Q.windup, ss(6.1, 6.3, t)) : t < 7.2 ? 'punch' : 'guard', aura: t < 5.4 ? 1 : .5 + pu }); A.flamejante.root.position.x = t > 4.4 ? -.62 : A.flamejante.root.position.x; A.flamejante.shadow.position.x = A.flamejante.root.position.x; if (t > 4.4) { A.flamejante.root.position.z = -.9; A.flamejante.shadow.position.z = -.9; } }
  render3d(); const [ex, ey] = scr(V(TX, 1.7, tz)); motes('#ffffff', 90, .9, -1);
  if (t > 1.35 && t < 1.8) { bolt(ex, -20, ex, ey, '#38d6ff', 26); bolt(ex - 200, -20, ex, ey, '#38d6ff', 12, 50); } burst(ex, ey, 1.5, '#38d6ff'); burst(ex, ey, 2.65, '#ff5a22', 520); if (t > 2.6 && t < 2.85) add(() => { c.strokeStyle = '#ffb060'; c.lineWidth = 50 * (1 - (t - 2.6) * 4); c.beginPath(); c.arc(ex - 60, ey, 330, -1.9, 1.1); c.stroke(); }); const [bx, by] = scr(V(.3, 1.4, .8)); burst(bx, by, 4.6, '#fff0a8', 460); if (pu > .3 && t < 7) speed('#fff0a8', .7, ex, ey); burst(ex, ey, 6.7, '#ffe070', 700, .9);
  quake(1.5, .3, 16); quake(2.65, .35, 22); quake(4.6, .5, 28); quake(6.7, .7, 34); flash(1.5, .15, '#bff4ff', .7); flash(4.6, .2); flash(6.7, .25);
  const hp = t < 1.5 ? 1 : t < 2.65 ? lerp(1, .78, ss(1.5, 1.8, t)) : t < 6.7 ? lerp(.78, .5, ss(2.65, 3, t)) : lerp(.5, 0, ss(6.7, 7, t)); if (t < 7.4) foe('TITÃ DE GELO', hp); dmg('842', ex, ey - 120, 1.5, '#bff4ff'); dmg('1337', ex, ey - 120, 2.65, '#ffb060', 90); dmg('BLOQUEIO!', bx, by - 300, 4.65, '#fff', 60); dmg('9999', ex - 60, ey - 160, 6.7, '#ffe070', 130);
  if (t < 4.4) { party(['dourado', 'do_raio', 'flamejante'], [.82, .7, .76]); const cmd = t < 1.05 ? ['Trovão Azul', 'do_raio'] : t > 1.95 && t < 2.35 ? ['Corte de Fogo', 'flamejante'] : null; if (cmd) { panel(300, 1060, 620, 170); txt('▶'.length ? cmd[0] : '', 380, 1130, 34, COL[cmd[1]]); txt('Defender', 380, 1196, 34, '#8f97d8'); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(334, 1096); c.lineTo(334, 1130); c.lineTo(362, 1113); c.fill(); } }
  say('solar', 'Cheguei. Deixa esse comigo.', 4.95, 6.35); if (t > 7.5) { joined('solar', 7.5); const o = out(7.8, 8, t); if (o > 0) txt('Subiu de nível!', W / 2, 1400, 50 * o, '#ffc62e', 'center', 18); } flash(0, .35);
}]);
S.push([33.5, t => { // crystal hall: Sombrio
  bg(I.salao, lerp(.28, .36, t / 5.5), lerp(1.2, 1.08, t / 5.5), .3, '#0a0530'); const z = ss(2.9, 3.4, t); view(lerp(-.35, 0, z), lerp(1.62, 1.35, z), lerp(4.4, 8.6, z), 0, lerp(1.5, 1.3, z), 0, 30); const j = ss(3.0, 3.3, t);
  put('sombrio', { x: 0, z: lerp(.1, .5, z), yaw: lerp(.4, 0, z), pose: mix(Q.cross, Q.scream, j), aura: .25 + j * 1.0, tremble: j }); if (t > 2.9) [['dourado', -.72, 0, .3], ['solar', .75, 0, -.3], ['do_raio', -1.1, -.9, .3], ['flamejante', 1.12, -.9, -.3]].forEach(([n, x, zz, yaw]) => put(n, { x, z: zz, yaw, pose: 'guard' })); sword.visible = blade.visible = true;
  render3d(); motes('#a24bff', 60, .9); if (t > 3) { const p = at('sombrio', 1.2); burst(p[0], p[1], 3.05, '#a24bff', 700, .8); } flash(3.05, .25, '#d9b0ff', .8); quake(3.05, .6, 22);
  say('sombrio', 'Eu já servi ao Vazio. Sei como ele cai.', .2, 2.85); joined('sombrio', 3.2, 'O grupo está completo!');
}]);
S.push([39, t => { // final battle
  const pw = ss(8.6, 9.2, t), win = ss(13.4, 14.2, t), bz = ss(10.3, 10.6, t); bg(I.patio, .62, lerp(1.1, 1.2, t / 15) + bz * .1, .68 - pw * .12, '#16032f'); glow(560, 380, 800, '#5a12b0', .35);
  const close = t > 8.4 && t < 10.3; // the power-up is shot close, the rest wide
  if (close) { const k = (t - 8.4) / 1.9; view(lerp(.5, -.2, k), lerp(.9, 1.35, k), lerp(5.6, 4.7, k), 0, lerp(1.2, 1.45, k), 0, 30); } else if (t > 10.3) view(0, 1.3, lerp(11.2, 10.4, ss(10.3, 14, t)), 0, 1.35, 0, 30); else view(0, 1.1, 9.4, 0, .92, 0, 30);
  const fin = t > 10.3, BX = fin ? .95 : .78, BZ = -1.6, BY = fin ? lerp(1.35, .2, ss(13.2, 13.5, t)) : 0, hitN = [2.05, 2.55, 3.05, 3.55], blast = 4.6, down = ss(blast, blast + .3, t) * (1 - ss(5.6, 6.2, t)), kn = t > blast + .3;
  if (!close && t < 14.3) { const pose = t < 1.7 ? I.vazio : t < 3.9 ? I.vazio_golpe2 : t < 6 ? I.vazio_magia : t < 10.3 ? I.vazio : t < 13.2 ? I.vazio_sopro : I.vazio_ajoelhado; sprite(pose, V(BX + (t > 13.2 ? .1 : 0), BY + Math.sin(t * 2) * .03, BZ), pose === I.vazio_ajoelhado ? 2.4 : 2.85, { glow: '#a24bff', filter: t > 13.3 ? `brightness(${1 + (t - 13.3) * 8})` : hitN.some(h => t > h && t < h + .1) ? 'brightness(2.6)' : '' }); }
  const base = { dourado: [-.35, .9], do_raio: [-1.15, -.2], flamejante: [-.95, .6], solar: [-.75, -1.0], sombrio: [-.2, -.6] }; sword.visible = blade.visible = true;
  if (close) { put('dourado', { x: 0, z: 0, y: ss(9.3, 10.2, t) * .12, yaw: lerp(.5, .15, (t - 8.4) / 1.9), pose: mix(Q.charge, Q.scream, ss(8.9, 9.15, t)), aura: .5 + ss(8.8, 9.2, t) * 1.1, tremble: 1.6, flash: .55 * ss(8.95, 9.05, t) * (1 - ss(9.05, 9.5, t)) }); }
  else for (const [i, n] of ['do_raio', 'flamejante', 'sombrio', 'solar', 'dourado'].entries()) { const [x, z] = base[n]; let o = { x, z, yaw: .8, pose: 'guard' };
    if (i < 4 && t > 1.6 && t < 4.2) { const k = ss(hitN[i] - .25, hitN[i], t) * (1 - ss(hitN[i] + .12, hitN[i] + .4, t)); o.x = lerp(x, .3, k); o.z = lerp(z, -.9, k); o.y = Math.sin(k * Math.PI) * .3; if (k > .1) o.pose = ['slash2', 'slash2', 'kick', 'punch'][i]; o.aura = k; }
    if (t > blast) { o.x -= down * .28; o.pose = kn ? mix(Q.hit, Q.kneel, ss(blast + .3, blast + .75, t)) : 'hit'; o.y = Math.sin(clamp((t - blast) / .45) * Math.PI) * .45; o.yaw = .7; }
    if (t > 6.6 && n !== 'dourado') { const k = ss(6.6 + i * .12, 7 + i * .12, t); o.pose = mix(Q.kneel, Q.point, k); o.aura = k * .9; o.yaw = lerp(.7, 1.0, k); }
    if (n === 'dourado' && t > 7.2) { o.pose = mix(Q.kneel, Q.charge, ss(7.2, 7.8, t)); o.aura = ss(7, 8.2, t); }
    if (t > 10.3) { const fire = ss(11, 11.12, t); if (n === 'dourado') { o = { x: -.72, z: .8, yaw: 1.15, pose: mix(Q.cup, Q.beam, fire), aura: .9, tremble: 1.5 }; } else o = { x: { do_raio: -1.35, flamejante: .35, solar: -.35, sombrio: 1.15 }[n], z: { do_raio: -.6, flamejante: -.4, solar: -1.3, sombrio: .1 }[n], yaw: { do_raio: .8, flamejante: .5, solar: .7, sombrio: -.2 }[n], pose: i % 2 ? 'raise' : 'charge', aura: .4, tremble: 1 }; }
    if (t > 14.1) o.flash = 1; put(n, o); }
  render3d(); motes('#a24bff', 50, .9); motes('#ffc62e', 60, pw, 3, 2);
  const [ex, ey] = scr(V(BX, BY + 1.7, BZ)); if (!close) { hitN.forEach((h, i) => { burst(ex, ey, h, COL[['do_raio', 'flamejante', 'sombrio', 'solar'][i]], 330, .45); dmg(['12', '7', '21', '15'][i], ex + [-110, 90, -60, 110][i], ey - 60 - i * 40, h, '#d5d5e6', 54); quake(h, .2, 12); });
    if (t > 3.9 && t < blast) glow(ex, ey, 120 + 420 * ss(3.9, blast, t), '#a24bff', 1); burst(ex, ey, blast, '#a24bff', 1300, .9); if (t >= blast) { flash(blast, .4, '#d9b0ff'); quake(blast, .9, 44); } for (const [i, n] of NAMES.entries()) { const p = at(n, 1.7); dmg('999', p[0], p[1] - 30, blast + .1 + i * .05, '#ff5a5a', 50); }
    if (t > 7 && t < 8.4) { const g = at('dourado', 1.2);['do_raio', 'flamejante', 'sombrio', 'solar'].forEach((n, i) => { const a = at(n, 1.45); add(() => { c.fillStyle = COL[n]; for (let q = 0; q < 22; q++) { const k = (rnd(q + i * 30) + t * 1.4) % 1; const e = k * k; c.globalAlpha = ss(7, 7.4, t); const s = 18 * (1 - k * .6); c.fillRect(lerp(a[0], g[0], e) - s / 2, lerp(a[1], g[1], e) - Math.sin(k * 3.14) * (120 + rnd(q) * 120) - s / 2, s, s); } }); }); glow(g[0], g[1], 260 * ss(7, 8.4, t), '#ffc62e', .8); }
    if (t > 10.3 && t < 14.3) { const f = fists('dourado'); if (t < 11) { glow(f[0], f[1], 60 + 240 * ss(10.3, 11, t), '#ffc62e', 1); speed('#ffc62e', .35, f[0], f[1]); } else { const push = t < 12.3 ? .5 + Math.sin(t * 9) * .035 - .1 * ss(11.3, 12.1, t) : lerp(.4, 1, ss(12.3, 13.1, t)), m = [ex - 120, ey - 40], hx = lerp(f[0], m[0], push), hy = lerp(f[1], m[1], push); if (push < .97) beam(m[0], m[1], hx, hy, 100, '#a24bff'); beam(f[0], f[1], hx, hy, t > 12.3 ? 230 : 150, '#ffb41e', t > 12.3 ? 2.6 : 2); speed('#ffe9a0', .5, hx, hy); shakeX += Math.sin(t * 90) * 9; shakeY += Math.cos(t * 101) * 9; if (t > 12.3) flash(12.3, .2, '#ffe9a0', .7); dmg('99999', ex - 90, ey - 380, 13.15, '#ffe070', 120); } } }
  else { speed('#ffc62e', pw * .8); const p = at('dourado', 1.1); burst(p[0], p[1], 8.95, '#ffc62e', 1100, .9); if (t > 9) { bolt(p[0] - 330, p[1] + 420, p[0] - 200, p[1] - 330, '#ffe070', 7); bolt(p[0] + 300, p[1] + 300, p[0] + 220, p[1] - 400, '#ffe070', 7, 31); } flash(8.95, .3); quake(8.95, 1.3, 26); }
  if (t < 6.4 && !close) { foe('CAVALEIRO DO VAZIO', 1 - .02 * hitN.filter(h => t > h).length, ss(.2, .6, t)); } else if (t > 10.3 && t < 14) foe('CAVALEIRO DO VAZIO', 1 - ss(12.4, 13.6, t));
  if (t > 1.55 && t < 5.35) { const v = 1 - .97 * ss(blast, blast + .4, t); party(NAMES, [v, v, v, v, v]); }
  say('CAVALEIRO DO VAZIO', 'Cinco faíscas... contra a noite?', .2, 1.55); say('dourado', 'Sozinho eu não consigo...', 5.35, 6.9); say('flamejante', 'E quem disse que você tá sozinho?', 6.93, 8.4); if (t > 9.35 && t < 10.3) { const k = out(9.35, 9.5, t); c.save(); c.translate(W / 2, 1390); c.scale(k, k); txt('LUME', 0, -34, 100, '#fff', 'center', 30); txt('SUPREMO!', 0, 88, 100, '#ffc62e', 'center', 30); c.restore(); }
  if (t > 13.9) { c.fillStyle = '#fff'; c.globalAlpha = ss(13.9, 14.4, t); c.fillRect(0, 0, W, H); c.globalAlpha = 1; } flash(0, .3, '#000');
}]);
S.push([54, t => { // sunrise
  bg(I.patio, .62, lerp(1.2, 1.06, t / 6)); rays(560, 400, '#ffcf60', .13); glow(560, 400, 560, '#ffd060', .9); view(0, 1.2, lerp(8.8, 9.8, ss(0, 5, t)), 0, .9, 0);
  const X = [0, -.62, .62, -1.12, 1.12], Z = [.7, .1, .1, -.6, -.6], P2 = ['raise', 'raise', 'raise', 'cross', 'cross']; NAMES.forEach((n, i) => { const k = ss(.7 + i * .08, 1.05 + i * .08, t); put(n, { x: X[i], z: Z[i], yaw: -X[i] * .2, y: P2[i] === 'raise' ? Math.sin(clamp((t - .7 - i * .08) / .45) * Math.PI) * .3 : 0, pose: mix(Q.stand, Q[P2[i]], k), aura: .4 * k * (1 - ss(2.5, 3.5, t)) }); }); sword.visible = blade.visible = true; render3d(); motes('#ffd873', 70, .9);
  say(null, 'E o dia voltou. Porque nenhum lume brilha sozinho.', .6, 3.75); const k = out(3.8, 4.1, t); if (k > 0) { c.save(); c.translate(W / 2, 420); c.scale(2 - k, 2 - k); c.globalAlpha = k; txt('FIM?', 0, 40, 150, '#ffc62e', 'center', 36); c.restore(); if (t > 4.3) { panel(190, 1290, 700, 190); txt('Novo Jogo +', 330, 1366, 36, '#fff'); txt('Continuar', 330, 1436, 36, '#8f97d8'); if ((t * 3 | 0) % 2) { c.fillStyle = '#ffc62e'; c.beginPath(); c.moveTo(262, 1334); c.lineTo(262, 1368); c.lineTo(292, 1351); c.fill(); } } } flash(0, .8); 
}]);
window.TOTAL = 60;
window.seek = T_ => { let i = S.length - 1; while (S[i][0] > T_ + 1e-6) i--; now = T_ - S[i][0]; shakeX = shakeY = 0; for (const n of NAMES) { A[n].root.visible = A[n].shadow.visible = false; } sword.visible = blade.visible = false; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); S[i][1](now);
  if (shakeX || shakeY) { const m = 1 + Math.max(Math.abs(shakeX), Math.abs(shakeY)) * 2.2 / W; c.drawImage(cv, shakeX - (m - 1) * W / 2, shakeY - (m - 1) * H / 2, W * m, H * m); } };
// portraits for the dialogue box
for (const n of NAMES) { for (const m of NAMES) A[m].root.visible = A[m].shadow.visible = m === n; now = 0; const h = J[n][11][1]; view(.35, h + .12, 2.2, 0, h + .12, .02, 14.5); put(n, { yaw: .12, pose: 'stand' }); A[n].shadow.visible = false; gl.setSize(256, 256); cam.aspect = 1; cam.updateProjectionMatrix(); gl.render(sc, cam); const f = document.createElement('canvas'); f.width = f.height = 256; f.getContext('2d').drawImage(gl.domElement, 0, 0); FACE[n] = f; }
gl.setSize(W, H); cam.aspect = W / H; window.READY = true;
if (location.hash === '#play') { const t0 = performance.now(); (function f() { window.seek((performance.now() - t0) / 1000 % 60); requestAnimationFrame(f); })(); }
