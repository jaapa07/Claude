// Os mundos de papel de "Dez Minutos de Escuro": a cidade vista do morro (capa, rádio, final),
// o quarto do hospital com a janela, e a rua das lojas que toparam apagar.
import * as THREE from 'three';
import { sheet, skyPanel, paint, tex, text } from './paper.js';
import { stage } from './stage.js';
import { mulberry, TAU, lerp, clamp } from './lib.js';
import { PAPER, tint, cut, winLight, glow, person } from './kit.js';

const roof = (x, x0, x1, y, h, over = .003) => { x.beginPath(); x.moveTo(x0 - over, y); x.lineTo((x0 + x1) / 2, y + h); x.lineTo(x1 + over, y); x.closePath(); x.fill(); };
const WARM = ['#ffb45a', '#ffc678', '#ffa94e', '#ffd28c', '#f4b870'];
const OFF = new THREE.Color('#070b20');

// —— céu em camadas: fundo escuro + brilho da cidade (aditivo) + estrelas (aditivo) + Via Láctea (aditivo) ——
function addPanel(S, w, h, x, y, z, draw, ppm = 1400) {
  const c = paint(w, h, (g, k) => { g.fillStyle = '#000'; g.fillRect(-w / 2, -h / 2, w, h); draw(g, k); }, ppm);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0, 0, 0) }));
  m.position.set(x, y, z); m.userData.set = k => m.material.color.setScalar(Math.max(0, k)); S.scene.add(m); return m;
}
export function sky(S, w, h, x, y, z, seed = 3) {
  const base = S.add(skyPanel({ w, h, x, y, z, stops: [[0, '#03061a'], [.55, '#081032'], [1, '#101a44']], gain: 1 }));
  const haze = addPanel(S, w, h, x, y, z + .001, g => { const gr = g.createLinearGradient(0, -h / 2, 0, h / 2); gr.addColorStop(0, 'rgba(255,150,80,1)'); gr.addColorStop(.35, 'rgba(200,110,70,.55)'); gr.addColorStop(.75, 'rgba(90,60,70,.18)'); gr.addColorStop(1, 'rgba(40,30,50,.05)'); g.fillStyle = gr; g.fillRect(-w / 2, -h / 2, w, h); }, 600);
  const R = mulberry(seed);
  const stars = addPanel(S, w, h, x, y, z + .002, (g, k) => {
    for (let i = 0; i < w * h * 26000; i++) { const px = (R() - .5) * w, py = (R() - .5) * h, r = (.5 + R() * R() * 2.2) / k, a = .35 + R() * .65; g.fillStyle = `rgba(255,${235 + R() * 20 | 0},${200 + R() * 55 | 0},${a})`; g.beginPath(); g.arc(px, py, r, 0, TAU); g.fill(); }
    for (let i = 0; i < 14; i++) { const px = (R() - .5) * w, py = (R() - .2) * h * .6, r = 2.6 / k; const q = g.createRadialGradient(px, py, 0, px, py, r * 4); q.addColorStop(0, 'rgba(255,250,235,1)'); q.addColorStop(.25, 'rgba(255,240,210,.5)'); q.addColorStop(1, 'rgba(255,240,210,0)'); g.fillStyle = q; g.fillRect(px - r * 4, py - r * 4, r * 8, r * 8); }
  }, 2600);
  const milky = addPanel(S, w, h, x, y, z + .003, (g, k) => {
    // a diagonal band from lower left to upper right: soft clouds, a dust lane, and dense tiny stars
    const ang = .55, ca = Math.cos(ang), sa = Math.sin(ang), Q = mulberry(seed + 9);
    const at = (u, v) => [u * ca - v * sa, u * sa + v * ca - h * .02];
    for (let i = 0; i < 900; i++) { const u = (Q() - .5) * w * 1.2, v = (Q() + Q() + Q() - 1.5) * h * .07, [px, py] = at(u, v), r = (.006 + Q() * .02) * h * 2.2;
      const q = g.createRadialGradient(px, py, 0, px, py, r); const warm = Q() < .4; q.addColorStop(0, warm ? 'rgba(255,215,170,.13)' : 'rgba(190,205,255,.13)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(px - r, py - r, r * 2, r * 2); }
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 160; i++) { const u = (Q() - .5) * w * 1.2, v = (Q() - .5) * h * .03 + Math.sin(u * 30) * h * .012, [px, py] = at(u, v), r = (.004 + Q() * .01) * h * 2;
      const q = g.createRadialGradient(px, py, 0, px, py, r); q.addColorStop(0, 'rgba(0,0,0,.35)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(px - r, py - r, r * 2, r * 2); }
    g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 9000; i++) { const u = (Q() - .5) * w * 1.2, v = (Q() + Q() + Q() - 1.5) * h * .06, [px, py] = at(u, v); g.fillStyle = `rgba(255,248,235,${.25 + Q() * .6})`; g.fillRect(px, py, (.6 + Q()) / k, (.6 + Q()) / k); }
  }, 2600);
  haze.userData.set(1); return { base, haze, stars, milky };
}

// —— casario: fileiras de prédios recortados; cada prédio tem a sua luz por trás das janelas recortadas ——
export function rowOf(S, o, R) {
  const B = []; let x = o.x0;
  while (x < o.x1) { const w = o.wmin + R() * (o.wmax - o.wmin), h = o.hmin + R() * R() * (o.hmax - o.hmin); if (!(o.skip || []).some(([a, b]) => x + w > a && x < b)) B.push({ x, w, h, kind: R() < .35 ? 'gable' : R() < .5 ? 'flat' : 'tank' }); else { const s = (o.skip || []).find(([a, b]) => x + w > a && x < b); x = s[1] + .002; continue; } x += w + .001 + R() * .004; }
  for (const b of B) { b.wins = []; const nc = Math.max(1, Math.floor((b.w - .005) / o.ws)), nr = Math.max(1, Math.floor((b.h - .008) / (o.ws * 1.25)));
    for (let r = 0; r < nr; r++) for (let c = 0; c < nc; c++) b.wins.push([b.x + (b.w - (nc - 1) * o.ws) / 2 + c * o.ws, o.g + .006 + r * o.ws * 1.25, R() < o.lit]); }
  const W = o.x1 - o.x0 + .1, cx = (o.x0 + o.x1) / 2;
  const m = tint(S.add(sheet({ U: S.U, w: W, h: .3, x: cx, z: o.z, trans: o.trans ?? .3, ppm: o.ppm || 4200, draw: x => { x.translate(-cx, 0); x.fillStyle = PAPER;
    x.fillRect(o.x0 - .05, -.15, W, o.g + .15);
    for (const b of B) { x.fillRect(b.x, o.g - .01, b.w, b.h + .01);
      if (b.kind === 'gable') roof(x, b.x, b.x + b.w, o.g + b.h, b.w * .3); if (b.kind === 'tank') x.fillRect(b.x + b.w * .6, o.g + b.h, b.w * .25, b.w * .2);
      if (b.kind === 'flat') x.fillRect(b.x - .0008, o.g + b.h - .0012, b.w + .0016, .0016); }
    if (o.extra) o.extra(x);
    const s = o.ws * .48; cut(x, () => { for (const b of B) for (const [wx, wy, lit] of b.wins) if (lit) x.fillRect(wx - s / 2, wy, s, s * 1.25); if (o.cutExtra) o.cutExtra(x); });
  } })), o.col);
  for (const b of B) { b.L = winLight(S, b.x + b.w / 2, o.g + b.h / 2, o.z - .0008, b.w - .001, b.h - .002, WARM[(R() * WARM.length) | 0], o.gain ?? 2.2, OFF); b.L.userData.set(1); }
  return { m, B };
}

// ———————————————— A. a cidade vista do morro ————————————————
export const HOSP = { x: .05, g: -.055, w: .078, h: .05, z: -.1 }, BIAW = { x: HOSP.x + .026, y: HOSP.g + .04, w: .0055, h: .0068 };
export const STATION = { x: .43, y: .006 }, ANT = { x: .445, y: .078 };
export function cidade() {
  const S = stage({ light: [0, .03, -.16], lightR: .4, lightCol: '#9fb2ea', key: .8, keyCol: '#c8d4ff', amb: .22, ambCol: '#5a6ca8', floor: .35, keyPos: [-.05, .32, .32], keyTarget: [0, -.03, -.1], keyAngle: 1.1 });
  const { U } = S, R = mulberry(41);
  const K = sky(S, 1.5, .62, .1, .08, -.16, 7);
  // hills, with the radio station and its antenna on the right
  const hills = tint(S.add(sheet({ U, w: 1.3, h: .3, x: .1, z: -.135, trans: .7, ppm: 2400, draw: x => { x.translate(-.1, 0); x.fillStyle = PAPER;
    x.beginPath(); x.moveTo(-.55, -.15); for (let u = -.55; u <= .75; u += .004) x.lineTo(u, -.02 + .012 * Math.sin(u * 7 + 1) + .026 * Math.exp(-(((u - STATION.x) / .07) ** 2))); x.lineTo(.75, -.15); x.closePath(); x.fill();
    // the station: a small house; its window is cut (lit from behind)
    x.fillRect(STATION.x - .016, STATION.y - .004, .032, .02); roof(x, STATION.x - .016, STATION.x + .016, STATION.y + .016, .007);
    // the antenna: a lattice mast
    x.lineWidth = .0007; x.strokeStyle = PAPER; const b = STATION.y + .004, top = ANT.y; x.beginPath(); x.moveTo(ANT.x - .004, b); x.lineTo(ANT.x, top); x.lineTo(ANT.x + .004, b); x.stroke();
    for (let k = 0; k < 14; k++) { const y0 = lerp(b, top, k / 14), y1 = lerp(b, top, (k + 1) / 14), w0 = .004 * (1 - k / 14), w1 = .004 * (1 - (k + 1) / 14); x.beginPath(); x.moveTo(ANT.x - w0, y0); x.lineTo(ANT.x + w1, y1); x.moveTo(ANT.x + w0, y0); x.lineTo(ANT.x - w1, y1); x.stroke(); }
    cut(x, () => { x.fillRect(STATION.x - .011, STATION.y + .002, .012, .009); });
  } })), '#2c3f78');
  const stWin = winLight(S, STATION.x - .005, STATION.y + .0065, -.1365, .013, .01, '#ffc678', 1.25, OFF); stWin.userData.set(1);
  const dito = person(S, 'driver', -.1358, '#050816'); dito.k = .3; dito.pose(STATION.x - .0075, STATION.y - .0025, { dir: 1, armF: 1.2 });
  const mic = tint(S.add(sheet({ U, w: .006, h: .012, x: STATION.x - .0005, y: STATION.y + .002, z: -.1357, trans: .05, ppm: 20000, shadow: false, draw: x => { x.fillStyle = PAPER; x.fillRect(-.0002, -.005, .0004, .007); x.beginPath(); x.ellipse(0, .0025, .0008, .0012, 0, 0, TAU); x.fill(); x.fillRect(-.0015, -.0055, .003, .0005); } })), '#050816');
  const red = glow(S, .006, '#ff3a2a'); red.position.set(ANT.x, ANT.y, -.134);
  const onAir = glow(S, .004, '#ff4a3a'); onAir.position.set(STATION.x + .008, STATION.y + .012, -.134);
  // three rows of houses; the hospital sits in the middle row, the church in the back
  const back = rowOf(S, { x0: -.5, x1: .32, g: -.035, z: -.12, wmin: .014, wmax: .03, hmin: .012, hmax: .04, ws: .0062, lit: .55, col: '#22346a', skip: [[-.135, -.105]],
    extra: x => { x.fillRect(-.132, -.04, .024, .05); x.fillRect(-.126, .01, .012, .045); roof(x, -.127, -.113, .055, .018, .001); x.fillRect(-.1205, .073, .001, .012); x.fillRect(-.1245, .079, .008, .001); },
    cutExtra: x => { x.beginPath(); x.arc(-.12, .0, .005, 0, TAU); x.fill(); x.fillRect(-.122, .03, .004, .008); } }, R);
  const church = winLight(S, -.12, .008, -.1208, .012, .045, '#ffcf8a', 2.2, OFF); church.userData.set(1);
  const mid = rowOf(S, { x0: -.5, x1: .32, g: HOSP.g, z: HOSP.z, wmin: .016, wmax: .034, hmin: .012, hmax: .035, ws: .0068, lit: .5, col: '#182a5c', skip: [[HOSP.x - HOSP.w / 2 - .002, HOSP.x + HOSP.w / 2 + .002]],
    extra: x => { x.fillRect(HOSP.x - HOSP.w / 2, HOSP.g - .01, HOSP.w, HOSP.h + .01); x.fillRect(HOSP.x - .012, HOSP.g + HOSP.h, .024, .012); },
    cutExtra: x => { for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) { const wx = HOSP.x - HOSP.w / 2 + .007 + c * .0091, wy = HOSP.g + .006 + r * .0115; if (r === 3 && c === 6) continue; x.fillRect(wx - .00275, wy, .0055, .0068); }
      x.fillRect(BIAW.x - BIAW.w / 2, BIAW.y, BIAW.w, BIAW.h); x.fillRect(HOSP.x - .0018, HOSP.g + HOSP.h + .002, .0036, .009); x.fillRect(HOSP.x - .0045, HOSP.g + HOSP.h + .0045, .009, .0036); } }, R);
  const hospL = winLight(S, HOSP.x - .006, HOSP.g + HOSP.h / 2, HOSP.z - .0008, HOSP.w - .016, HOSP.h - .002, '#ffdcaa', .95, OFF); hospL.userData.set(1);
  const hospL2 = winLight(S, HOSP.x + .033, HOSP.g + HOSP.h / 2 - .007, HOSP.z - .0008, .008, HOSP.h - .016, '#ffdcaa', .95, OFF); hospL2.userData.set(1);
  const biaL = winLight(S, BIAW.x, BIAW.y + BIAW.h / 2, HOSP.z - .0007, BIAW.w + .001, BIAW.h + .001, '#ffc070', 2.8, OFF); biaL.userData.set(1);
  const crossL = winLight(S, HOSP.x, HOSP.g + HOSP.h + .0065, HOSP.z - .0008, .011, .011, '#ff2a20', 3.2, OFF); crossL.userData.set(1);
  const biaGlow = glow(S, .02, '#ffc070'); biaGlow.position.set(BIAW.x, BIAW.y + BIAW.h / 2, HOSP.z + .002);
  const front = rowOf(S, { x0: -.5, x1: .32, g: -.075, z: -.08, wmin: .018, wmax: .034, hmin: .01, hmax: .024, ws: .0075, lit: .45, col: '#0f1c44' }, R);
  // street lamps along the front row
  const lamps = []; for (let u = -.42; u < .3; u += .055) { const g = glow(S, .014, '#ffd08a'); g.position.set(u, -.072, -.0785); lamps.push({ x: u, g }); }
  const ground = tint(S.add(sheet({ U, w: 1.4, h: .2, x: .1, y: -.15, z: -.055, trans: .05, ppm: 2400, shadow: false, draw: x => { x.translate(-.1, 0); x.fillStyle = PAPER; const r = mulberry(5);
    x.beginPath(); x.moveTo(-.7, -.1); for (let u = -.7; u <= .7; u += .003) x.lineTo(u, .043 + .005 * Math.sin(u * 13) + .003 * Math.sin(u * 41)); x.lineTo(.7, -.1); x.closePath(); x.fill();
    for (let i = 0; i < 40; i++) { const u = -.65 + r() * 1.3, hh = .006 + r() * .016; x.beginPath(); x.ellipse(u, .045 + hh * .8, .004 + r() * .006, hh, 0, 0, TAU); x.fill(); }
  } })), '#060a1c');
  // the title, luminous paper letters in the sky
  const title = S.add(sheet({ U, w: .3, h: .06, x: 0, y: .072, z: -.125, trans: .9, shadow: false, recv: false, ppm: 9000, glow: 1.6, glowCol: '#ffe2b0', finish: { rim: .25, under: .15 },
    draw: x => { text(x, 'Dez Minutos de Escuro', 0, .004, .026, '"Cormorant"', { weight: 700, fill: '#f3e3c4' }); text(x, 'um conto de papel e luz', 0, -.021, .007, '"Cormorant"', { weight: 600, fill: '#e8d6b6' }); },
    glowDraw: x => { x.fillStyle = '#000'; x.fillRect(-.15, -.03, .3, .06); text(x, 'Dez Minutos de Escuro', 0, .004, .026, '"Cormorant"', { weight: 700, fill: '#fff' }); text(x, 'um conto de papel e luz', 0, -.021, .007, '"Cormorant"', { weight: 600, fill: '#bbb' }); } }));
  title.material.transparent = true;
  // all buildings with their distance to the hospital: the blackout runs from the edges inward
  const all = [...back.B, ...mid.B, ...front.B].map(b => ({ b, d: Math.abs(b.x + b.w / 2 - HOSP.x) }));
  // flashlight points for the ending: some lit windows
  const RF = mulberry(77), flash = [];
  for (const row of [back, mid, front]) for (const b of row.B) for (const [wx, wy, lit] of b.wins) if (lit && RF() < .18 && Math.abs(wx - HOSP.x) > .05) { const g = glow(S, .011, '#fff2cc'); g.position.set(wx, wy + .003, (row === back ? -.12 : row === mid ? -.1 : -.08) + .002); flash.push({ g, ph: RF() * TAU, f: 1.6 + RF() * 1.6 }); }
  return { S, U, K, all, back, mid, front, church, hospL, hospL2, biaL, crossL, biaGlow, lamps, title, stWin, dito, red, onAir, flash };
}
// ring waves for the radio broadcast (additive, drawn over everything)
export function ring(S, col = '#ffd9a0') {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: { col: { value: new THREE.Color(col) }, k: { value: 0 }, w: { value: .02 } }, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 vUv; uniform vec3 col; uniform float k, w; void main(){ float r = length(vUv - .5) * 2.; float a = exp(-pow((r - .97) / w, 2.)); gl_FragColor = vec4(col * a * k, 1.); }' }));
  m.renderOrder = 20; S.scene.add(m); return m;
}

// ———————————————— B. o quarto do hospital ————————————————
export const WIN = { x: -.035, y: -.005, w: .15, h: .12 }, FLOOR = -.088, BED = -.05;
export function quarto() {
  const S = stage({ light: [-.03, .0, -.12], lightR: .2, lightCol: '#ffd9a8', key: 1.1, keyCol: '#ffe8cc', amb: .3, ambCol: '#a08060', floor: .4, keyPos: [.08, .3, .3], keyTarget: [0, -.04, -.1], keyAngle: 1.0 });
  const { U } = S, R = mulberry(9);
  const K = sky(S, .5, .3, WIN.x, .03, -.17, 12);
  const ext = rowOf(S, { x0: -.2, x1: .14, g: -.085, z: -.14, wmin: .02, wmax: .04, hmin: .015, hmax: .04, ws: .0075, lit: .5, col: '#1c2c60', trans: .3 }, R);
  const ext2 = rowOf(S, { x0: -.22, x1: .16, g: -.1, z: -.128, wmin: .022, wmax: .04, hmin: .01, hmax: .025, ws: .009, lit: .45, col: '#101e48', trans: .2 }, R);
  const wall = tint(S.add(sheet({ U, w: .6, h: .32, z: -.1, trans: .12, ppm: 2800, draw: x => { x.fillStyle = PAPER; x.fillRect(-.3, -.16, .6, .32);
    cut(x, () => { const bw = .004; for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) x.fillRect(WIN.x - WIN.w / 2 + i * (WIN.w / 2 + bw / 2), WIN.y - WIN.h / 2 + j * (WIN.h / 2 + bw / 2), WIN.w / 2 - bw / 2, WIN.h / 2 - bw / 2); });
    x.fillRect(WIN.x - WIN.w / 2 - .006, WIN.y - WIN.h / 2 - .006, WIN.w + .012, .004);   // sill
  } })), '#e6cfa6');
  const curtains = tint(S.add(sheet({ U, w: .3, h: .16, x: WIN.x, y: WIN.y + .01, z: -.095, trans: .55, ppm: 4200, draw: x => { x.fillStyle = PAPER;
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * (WIN.w / 2 + .02), .075); x.lineTo(s * (WIN.w / 2 - .012), .075); x.quadraticCurveTo(s * (WIN.w / 2 - .004), .0, s * (WIN.w / 2 + .006), -.07); x.lineTo(s * (WIN.w / 2 + .02), -.07); x.closePath(); x.fill(); }
    x.fillRect(-WIN.w / 2 - .03, .072, WIN.w + .06, .004);
  } })), '#7a94b8');
  const lampL = glow(S, .05, '#ffd9a0'); lampL.position.set(.13, .045, -.097);
  const lamp = tint(S.add(sheet({ U, w: .03, h: .03, x: .13, y: .05, z: -.096, trans: .7, ppm: 9000, shadow: false, draw: x => { x.fillStyle = PAPER; x.beginPath(); x.moveTo(-.008, -.004); x.lineTo(.008, -.004); x.lineTo(.005, .007); x.lineTo(-.005, .007); x.closePath(); x.fill(); x.fillRect(-.001, .007, .002, .006); } })), '#f2d6a0');
  // the bed under the window, a small table, a drip stand
  const bed = tint(S.add(sheet({ U, w: .3, h: .1, x: .02, y: -.07, z: -.068, trans: .15, ppm: 5200, draw: x => { x.fillStyle = PAPER;
    x.fillRect(-.11, 0, .2, .02); x.fillRect(-.11, -.05, .004, .05); x.fillRect(.086, -.05, .004, .05);   // mattress side, legs
    x.beginPath(); x.roundRect(.086, -.02, .006, .055, .003); x.fill();
    x.fillRect(.12, -.05, .002, .12); x.beginPath(); x.roundRect(.112, .05, .018, .022, .004); x.fill(); x.fillRect(.112, .07, .018, .002);   // drip stand
  } })), '#6f7f9c');
  const blanket = tint(S.add(sheet({ U, w: .24, h: .04, x: .0, y: BED - .004, z: -.066, trans: .3, ppm: 6000, shadow: false, draw: x => { x.fillStyle = PAPER; x.beginPath(); x.moveTo(-.09, -.01); x.lineTo(-.09, .004); x.quadraticCurveTo(-.03, .012, .02, .006); x.quadraticCurveTo(.06, .01, .085, .005); x.lineTo(.085, -.01); x.closePath(); x.fill(); } })), '#9ab0d0');
  const bia = person(S, 'helper', -.071, '#20140e'); bia.k = .85;
  const marta = person(S, 'nurse', -.058, '#160e0a'); marta.k = 1.75;
  const floor = tint(S.add(sheet({ U, w: .6, h: .1, y: FLOOR - .05, z: -.05, trans: .05, ppm: 2400, shadow: false, draw: x => { x.fillStyle = PAPER; x.fillRect(-.3, -.05, .6, .1); } })), '#3a2c24');
  return { S, U, K, ext, ext2, wall, curtains, lampL, lamp, bed, blanket, bia, marta };
}

// ———————————————— C. a rua das lojas ————————————————
export const STREET = -.062;
export function rua() {
  const S = stage({ light: [0, .03, -.16], lightR: .4, lightCol: '#9fb2ea', key: .9, keyCol: '#c8d4ff', amb: .25, ambCol: '#5a6ca8', floor: .35, keyPos: [0, .3, .3], keyTarget: [0, -.03, -.08], keyAngle: 1.1 });
  const { U } = S, R = mulberry(23), g = STREET;
  const K = sky(S, 1.3, .45, .1, .06, -.16, 31);
  const back = rowOf(S, { x0: -.45, x1: .65, g: -.02, z: -.12, wmin: .02, wmax: .04, hmin: .02, hmax: .06, ws: .0075, lit: .5, col: '#1e2f66' }, R);
  const W = 1.2;
  // the facades: padaria, igreja, prefeitura, posto, casas — doors and windows cut, each with its own light
  const SH = [{ id: 'padaria', x: -.2, w: .09, h: .062 }, { id: 'igreja', x: -.07, w: .07, h: .07 }, { id: 'prefeitura', x: .07, w: .11, h: .066 }, { id: 'posto', x: .23, w: .1, h: .045 }, { id: 'casa1', x: .36, w: .05, h: .045 }, { id: 'casa2', x: .43, w: .06, h: .05 }];
  const holes = {
    padaria: [[-.03, .008, .022, .022], [.006, 0, .016, .034], [.03, .008, .018, .022]], igreja: [[-.006, 0, .012, .03], [-.025, .02, .007, .018], [.018, .02, .007, .018], [0, .085, .008, .01]],
    prefeitura: [[-.04, .012, .012, .016], [-.02, .012, .012, .016], [-.007, 0, .014, .028], [.02, .012, .012, .016], [.04, .012, .012, .016], [-.03, .04, .01, .012], [0, .04, .01, .012], [.03, .04, .01, .012]],
    posto: [[.025, 0, .03, .024]], casa1: [[-.012, .01, .012, .014], [.012, 0, .01, .024]], casa2: [[-.016, .012, .014, .016], [.014, .012, .014, .016], [0, 0, .01, .024]] };
  const fac = tint(S.add(sheet({ U, w: W, h: .3, x: .1, z: -.07, trans: .2, ppm: 3600, draw: x => { x.translate(-.1, 0); x.fillStyle = PAPER; x.font = '';
    x.fillRect(-.5, -.15, W, g + .15 + .002);
    for (const s of SH) {
      const L = s.x - s.w / 2;
      if (s.id === 'posto') { x.fillRect(L, g + .05, s.w, .006); x.fillRect(L + .008, g, .003, .05); x.fillRect(L + s.w - .011, g, .003, .05); x.fillRect(s.x + .005, g, .045, .03); x.beginPath(); x.roundRect(s.x - .028, g, .01, .022, .002); x.fill(); x.fillRect(.29, g, .003, .1); }
      else x.fillRect(L, g, s.w, s.h);
      if (s.id === 'igreja') { x.fillRect(s.x - .014, g + s.h, .028, .04); roof(x, s.x - .016, s.x + .016, g + s.h + .04, .022, .001); x.fillRect(s.x - .0008, g + s.h + .062, .0016, .016); x.fillRect(s.x - .005, g + s.h + .072, .01, .0016); roof(x, L, L + s.w, g + s.h, .012); }
      if (s.id === 'padaria') { x.beginPath(); x.moveTo(L - .004, g + .036); x.lineTo(L + s.w + .004, g + .036); x.lineTo(L + s.w, g + .043); x.lineTo(L, g + .043); x.closePath(); x.fill(); }
      if (s.id === 'prefeitura') { x.fillRect(L - .003, g + s.h, s.w + .006, .005); roof(x, L, L + s.w, g + s.h + .005, .01); x.fillRect(s.x - .0006, g + s.h + .015, .0012, .03); }
      if (s.id.startsWith('casa')) roof(x, L, L + s.w, g + s.h, .018);
    }
    cut(x, () => { for (const s of SH) for (const [dx, dy, w, h] of holes[s.id]) { const yy = s.id === 'igreja' && dy > .08 ? g + s.h + .02 : g + dy; if (s.id === 'igreja' && dx === 0 && dy === 0) { x.beginPath(); x.moveTo(s.x - w / 2, g); x.lineTo(s.x - w / 2, g + h - w / 2); x.arc(s.x, g + h - w / 2, w / 2, Math.PI, 0, true); x.lineTo(s.x + w / 2, g); x.closePath(); x.fill(); } else x.fillRect(s.x + dx - w / 2, yy, w, h); } });
  } })), '#1a2a5a');
  // signs: lettering in cream paper on dark boards
  const sign = (s, label, y, w, size) => S.add(sheet({ U, w, h: size * 1.7, x: s.x, y, z: -.0685, trans: .6, ppm: 12000, shadow: false, glow: .5, glowCol: '#ffe2b0', finish: { rim: .2, under: .1 },
    draw: x => { x.fillStyle = '#2a1c14'; x.fillRect(-w / 2, -size * .8, w, size * 1.6); text(x, label, 0, -size * .05, size, '"Cormorant"', { weight: 700, fill: '#f0dcb8' }); },
    glowDraw: x => { x.fillStyle = '#000'; x.fillRect(-w / 2, -size, w, size * 2); text(x, label, 0, -size * .05, size, '"Cormorant"', { weight: 700, fill: '#fff' }); } }));
  const signs = { padaria: sign(SH[0], 'PADARIA', g + .05, .07, .009), prefeitura: sign(SH[2], 'PREFEITURA', g + .056, .074, .0075) };
  const posto = S.add(sheet({ U, w: .05, h: .022, x: .291, y: g + .108, z: -.0685, trans: .9, ppm: 12000, shadow: false, glow: 2.2, glowCol: '#ffd060', finish: { rim: .2, under: .1 },
    draw: x => { x.fillStyle = '#c03020'; x.beginPath(); x.roundRect(-.024, -.01, .048, .02, .003); x.fill(); text(x, 'POSTO', 0, -.0005, .011, '"Cormorant"', { weight: 700, fill: '#ffe9a8' }); },
    glowDraw: x => { x.fillStyle = '#000'; x.fillRect(-.025, -.011, .05, .022); text(x, 'POSTO', 0, -.0005, .011, '"Cormorant"', { weight: 700, fill: '#fff' }); } }));
  const postoGlow = glow(S, .05, '#ffcf60'); postoGlow.position.set(.291, g + .108, -.066);
  const L = {}; for (const s of SH) { L[s.id] = s.id === 'posto' ? winLight(S, s.x + .025, g + .012, -.0712, .032, .025, '#cfdcff', .85, OFF) : winLight(S, s.x, g + s.h / 2 - .001, -.0712, s.w - .003, s.h - .004, '#ffbe6a', 1.5, OFF); L[s.id].userData.set(1); }
  const tower = winLight(S, -.07, g + .07 + .025, -.0712, .02, .03, '#ffbe6a', 1.5, OFF); tower.userData.set(1);
  // paper stars that people put in the windows when they agree
  const starShape = (x, r) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .42 : r; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.closePath(); x.fill(); };
  const mkStar = (px, py) => { const m = S.add(sheet({ U, w: .014, h: .014, x: px, y: py, z: -.0688, trans: .9, ppm: 14000, shadow: false, glow: .9, glowCol: '#fff0b0', finish: { rim: .3, under: .15 }, draw: x => { x.fillStyle = '#f6d670'; starShape(x, .0055); }, glowDraw: x => { x.fillStyle = '#000'; x.fillRect(-.007, -.007, .014, .014); x.fillStyle = '#fff'; starShape(x, .005); } })); m.scale.setScalar(.001); return m; };
  const stars = { padaria: mkStar(-.23, g + .019), igreja: mkStar(-.07, g + .072 + .025), prefeitura: mkStar(.07, g + .046), posto: mkStar(.255, g + .012), casa1: mkStar(.348, g + .017), casa2: mkStar(.414, g + .02) };
  const baker = person(S, 'helper', -.0716, '#0b0806'); baker.k = 1.05;
  const padre = person(S, 'driver', -.0716, '#0b0806'); padre.k = 1.0;
  const lamps = []; for (const u of [-.27, -.135, .0, .145, .33, .47]) { const gl = glow(S, .03, '#ffd08a'); gl.position.set(u, g + .058, -.064); lamps.push(gl); }
  const poles = tint(S.add(sheet({ U, w: W, h: .1, x: .1, y: g + .02, z: -.065, trans: .05, ppm: 5200, draw: x => { x.translate(-.1, 0); x.fillStyle = PAPER; for (const u of [-.27, -.135, .0, .145, .33, .47]) { x.fillRect(u - .0008, -.05, .0016, .088); x.fillRect(u - .004, .036, .008, .002); } } })), '#0a1230');
  const walk = tint(S.add(sheet({ U, w: W, h: .1, x: .1, y: g - .052, z: -.045, trans: .05, ppm: 2400, shadow: false, draw: x => { x.translate(-.1, 0); x.fillStyle = PAPER; x.fillRect(-.6, -.05, W, .05); } })), '#080e26');
  return { S, U, K, back, SH, L, signs, posto, postoGlow, stars, baker, padre, lamps };
}
