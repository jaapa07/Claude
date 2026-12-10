// The paper worlds of "A Última Sessão": the façade of the Cine Estrela on the square, the dark hall with the projector beam,
// the projection booth, and the film can seen from above.
import * as THREE from 'three';
import { sheet, skyPanel, moon, text } from './paper.js';
import { stage } from './stage.js';
import { mulberry, TAU, lerp } from './lib.js';
import { PAPER, tint, cut, winLight, glow, person } from './kit.js';

const band = (x, x0, x1, f, bottom = -.3) => { x.beginPath(); x.moveTo(x0, bottom); for (let u = x0; u <= x1 + .001; u += .002) x.lineTo(u, f(u)); x.lineTo(x1, bottom); x.closePath(); x.fill(); };
function star(x, cx, cy, r, ri = .45) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * ri : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); }
function tree(x, px, py, s, R) { x.fillRect(px - .002 * s, py, .004 * s, .03 * s); for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(px + (R() - .5) * .03 * s, py + .03 * s + R() * .028 * s, (.01 + R() * .008) * s, 0, TAU); x.fill(); } }
function lampPost(x, px, py, h) { x.fillRect(px - .0012, py, .0024, h); x.fillRect(px - .004, py, .008, .004); x.beginPath(); x.moveTo(px - .005, py + h); x.lineTo(px + .005, py + h); x.lineTo(px + .003, py + h + .009); x.lineTo(px - .003, py + h + .009); x.closePath(); x.fill(); x.beginPath(); x.moveTo(px - .004, py + h + .009); x.lineTo(px, py + h + .013); x.lineTo(px + .004, py + h + .009); x.fill(); }

// ———————————————— A. the façade of the Cine Estrela, at night ————————————————
export const G0 = -.085;                  // the sidewalk line
export const MQ = { y0: -.03, y1: .006, x0: -.105, x1: .105 };   // the marquee board
export function fachada(mode) {
  const S = stage({ light: [0, .02, -.15], lightR: .2, lightCol: '#ffd59a', key: .9, keyCol: '#c8d4ff', amb: .35, ambCol: '#7080c0', floor: .3, keyPos: [0, .3, .3], keyTarget: [0, 0, -.1], keyAngle: 1.0 });
  const { U } = S, R = mulberry(4);
  const sky = S.add(skyPanel({ w: 1.1, h: .6, z: -.17, y: .05, stops: [[0, '#0a1440'], [.55, '#1a2c6a'], [1, '#33427e']], stars: 260, seed: 8, gain: 1.05, starMinY: -.05 }));
  const mn = S.add(moon({ r: .014, x: -.15, y: .095, z: -.165, gain: 2.0, haloGain: .3 }));
  // the square behind: roofs, a church tower, trees
  tint(S.add(sheet({ U, w: 1.1, h: .4, z: -.14, trans: .2, ppm: 2600, draw: x => { x.fillStyle = PAPER;
    band(x, -.55, .55, u => -.035 + .012 * Math.sin(u * 13) + .006 * Math.sin(u * 41), -.2);
    x.fillRect(.19, -.05, .028, .12); x.beginPath(); x.moveTo(.186, .07); x.lineTo(.204, .1); x.lineTo(.222, .07); x.fill(); x.fillRect(.2025, .1, .003, .012); x.fillRect(.198, .106, .012, .003);
    for (const [px, w, h] of [[-.3, .07, .05], [-.22, .06, .04], [.26, .08, .045], [.34, .06, .055]]) { x.fillRect(px - w / 2, -.05, w, h); x.beginPath(); x.moveTo(px - w / 2 - .004, -.05 + h); x.lineTo(px, -.05 + h + .02); x.lineTo(px + w / 2 + .004, -.05 + h); x.fill(); }
    cut(x, () => { for (const [px, py] of [[-.31, -.025], [-.29, -.025], [-.23, -.03], [.25, -.03], [.27, -.03], [.33, -.02], [.205, .04]]) x.fillRect(px - .003, py, .006, .008); }); } })), '#16224e');
  const far = winLight(S, 0, -.01, -.142, .8, .1, '#ffb45a', 1.2, new THREE.Color('#0a1028')); far.userData.set(.55);
  // the building: art-deco, stepped crown with a cut-out star
  const fac = tint(S.add(sheet({ U, w: .32, h: .26, z: -.1, trans: .35, ppm: 5200, finish: { rim: .4 }, draw: x => { x.fillStyle = PAPER;
    x.fillRect(-.13, G0, .26, .155); x.fillRect(-.1, .07, .2, .02); x.fillRect(-.07, .09, .14, .015); x.fillRect(-.03, .105, .06, .012);
    for (const px of [-.125, -.06, .06, .125]) x.fillRect(px - .006, G0, .012, .17);
    cut(x, () => { star(x, 0, .099, .0075);
      for (const px of [-.08, 0, .08]) x.fillRect(px - .017, G0, .034, .052);              // the three doors
      for (const px of [-.112, .112]) x.fillRect(px - .009, -.065, .018, .025);              // poster frames
      for (let i = 0; i < 6; i++) x.fillRect(-.09 + i * .036 - .006, .03, .012, .025); }); } })), '#d9b88a');
  const lobby = winLight(S, 0, G0 + .026, -.103, .23, .052, '#ffc070', 2.2); lobby.userData.set(1);
  const upper = winLight(S, 0, .042, -.103, .22, .03, '#ffb45a', 1.4); upper.userData.set(.5);
  const starL = winLight(S, 0, .099, -.103, .02, .02, '#fff0c0', 3); starL.userData.set(1);
  // posters in their frames (real colours)
  S.add(sheet({ U, w: .04, h: .03, z: -.1015, trans: .6, shadow: false, ppm: 9000, draw: x => { for (const px of [-.112, .112]) { x.fillStyle = px < 0 ? '#b83a2a' : '#2a5aa0'; x.fillRect(px - .009, -.065, .018, .025); x.fillStyle = '#f2d8a0'; x.beginPath(); x.arc(px, -.05, .005, 0, TAU); x.fill(); x.fillRect(px - .006, -.062, .012, .003); } }, x: 0 }));
  // the sign on top
  S.add(sheet({ U, w: .2, h: .03, x: 0, y: .079, z: -.098, trans: .3, shadow: true, ppm: 9000, glow: 2.2, glowCol: '#ffd080', finish: { rim: .3 },
    draw: x => { x.fillStyle = '#2a1408'; x.fillRect(-.09, -.008, .18, .016); text(x, 'CINE ESTRELA', 0, -.0003, .0115, '"Cormorant"', { fill: '#ffe2a8', weight: 700 }); },
    glowDraw: g => { g.fillStyle = '#000'; g.fillRect(-.1, -.015, .2, .03); text(g, 'CINE ESTRELA', 0, -.0003, .0115, '"Cormorant"', { fill: '#fff', weight: 700 }); } }));
  // the marquee: a cream board under a dark canopy, bulbs around it
  const board = S.add(sheet({ U, w: .24, h: .05, x: 0, y: (MQ.y0 + MQ.y1) / 2, z: -.085, trans: .8, ppm: 7000, finish: { rim: .35, under: .3 }, draw: x => {
    const h = MQ.y1 - MQ.y0; x.fillStyle = '#1e0e08'; x.fillRect(-.112, -h / 2 - .005, .224, h + .01); x.fillStyle = '#f4e6c6'; x.fillRect(-.104, -h / 2, .208, h);
    x.strokeStyle = 'rgba(80,50,20,.25)'; x.lineWidth = .0004; for (const yy of [-h / 6, h / 6]) { x.beginPath(); x.moveTo(-.104, yy); x.lineTo(.104, yy); x.stroke(); } } }));
  const boardLight = glow(S, .16, '#ffd8a0'); boardLight.position.set(0, (MQ.y0 + MQ.y1) / 2, -.083); boardLight.userData.set(.18);
  const bulbs = [];
  for (let i = 0; i < 26; i++) { const top = i < 13, k = i % 13, b = glow(S, .006, '#ffe0a0'); b.position.set(-.108 + k * .018, top ? MQ.y1 + .0035 : MQ.y0 - .0035, -.082); bulbs.push(b); }
  const strips = [];
  const strip = (s, y, size, w, o = {}) => { const h = size * 1.4, m = S.add(sheet({ U, w, h, ax: -w / 2, z: -.0835, trans: .6, shadow: false, recv: false, ppm: 12000, finish: { rim: .15, under: .1 }, draw: x => {
      x.fillStyle = '#f4e6c6'; x.fillRect(-w / 2, -h / 2, w, h); text(x, s, 0, -size * .02, size, '"Cormorant"', { fill: o.fill || '#1a0c06', weight: 700 }); } }));
    m.position.set(-w / 2 + (o.x || 0), y, -.0835); strips.push(m); return m; };
  if (mode === 'cover') { strip('A ÚLTIMA SESSÃO', -.0085, .0155, .19); }
  else { strip('ÚLTIMA', -.0055, .015, .085, { x: -.045 }); strip('SESSÃO', -.0055, .015, .085, { x: .045 }); }
  // the square in front: pavement, lamp posts, a tree, a bench
  tint(S.add(sheet({ U, w: 1.1, h: .3, z: -.05, trans: .05, ppm: 3200, draw: x => { x.fillStyle = PAPER;
    band(x, -.55, .55, u => G0 - .012 + .0006 * Math.sin(u * 90), -.2); tree(x, -.19, G0 - .012, 1.25, R); tree(x, .21, G0 - .012, 1.1, R);
    lampPost(x, -.15, G0 - .012, .075); lampPost(x, .155, G0 - .012, .075);
    x.fillRect(-.27, G0 - .004, .05, .004); x.fillRect(-.268, G0 - .012, .003, .008); x.fillRect(-.225, G0 - .012, .003, .008); x.fillRect(-.27, G0 + .002, .05, .002); } })), '#0b1230');
  const lamps = [[-.15, G0 + .072], [.155, G0 + .072]].map(([px, py]) => { const g = glow(S, .03, '#ffcf88'); g.position.set(px, py, -.048); g.userData.set(.55); return g; });
  let tiao = null, ladder = null, sold = null;
  if (mode !== 'cover') {
    ladder = tint(S.add(sheet({ U, w: .04, h: .1, x: .06, y: G0 + .04, z: -.075, trans: .05, ppm: 9000, draw: x => { x.fillStyle = PAPER; x.save(); x.rotate(.12); x.fillRect(-.012, -.05, .0025, .1); x.fillRect(.008, -.05, .0025, .1); for (let k = 0; k < 8; k++) x.fillRect(-.012, -.045 + k * .012, .022, .0018); x.restore(); } })), '#1a1208');
    tiao = person(S, 'driver', -.07, '#120a06'); tiao.k = 1.25;
    sold = S.add(sheet({ U, w: .04, h: .02, x: -.112, y: -.053, z: -.1005, trans: .6, shadow: false, ppm: 12000, finish: { rim: .2 }, draw: x => { x.rotate(.35); x.fillStyle = '#d8302a'; x.fillRect(-.016, -.0042, .032, .0084); text(x, 'VENDIDO', 0, -.0002, .0055, '"Cormorant"', { fill: '#fff4e0', weight: 700 }); } }));
  }
  return { S, U, sky, mn, bulbs, strips, board, tiao, ladder, sold, lamps, lobby };
}
export function chase(bulbs, t, k = 1) { bulbs.forEach((b, i) => { const ph = (i % 13 + (i >= 13 ? 0 : 6)) % 3; b.userData.set(k * (Math.floor(t * 6) % 3 === ph ? 1.4 : .55)); }); }

// ———————————————— B. the hall: rows from behind, the screen, the beam ————————————————
export const SCR = { x: 0, y: .024, z: -.16, w: .2, h: .11 };
export const ROWS = 8, CEL_ROW = 4, AISLE = .02;
export const rowZ = r => -.135 + r * .016, rowY = r => -.045 + r * .0035;
// screen content: 'flicker' (a silvery film), 'praca' (sepia: the square, years ago)
function screenTex(kind) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 564; const x = c.getContext('2d'), W = c.width, H = c.height, R = mulberry(kind === 'praca' ? 21 : 5);
  if (kind === 'praca') {
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#e9d2a2'); g.addColorStop(1, '#b98d58'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(90,60,30,.55)';
    for (let i = 0; i < 6; i++) { const px = 60 + i * 180 + R() * 40; x.fillRect(px - 5, H * .45, 10, H * .3); for (let k = 0; k < 7; k++) { x.beginPath(); x.arc(px + (R() - .5) * 90, H * .4 - R() * 80, 30 + R() * 25, 0, TAU); x.fill(); } }
    x.fillStyle = 'rgba(70,45,20,.7)'; x.fillRect(0, H * .74, W, H * .26);                  // ground
    x.fillRect(W * .66, H * .45, 150, 12); x.beginPath(); x.moveTo(W * .66 - 15, H * .45); x.lineTo(W * .66 + 75, H * .3); x.lineTo(W * .66 + 165, H * .45); x.fill();   // the bandstand roof
    for (let k = 0; k < 4; k++) x.fillRect(W * .66 + k * 48, H * .45, 6, H * .29);
    x.drawImage(girlCanvas(false), 691 - 92, 343 - 184, 184, 369);   // the young Celeste, laughing
  } else {
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#c8cfd8'); g.addColorStop(1, '#7c8694'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(40,48,60,.55)'; x.beginPath(); x.moveTo(0, H); for (let u = 0; u <= W; u += 16) x.lineTo(u, H * .62 - 60 * Math.sin(u / 150) - 30 * Math.sin(u / 47)); x.lineTo(W, H); x.fill();
    x.fillStyle = 'rgba(250,250,240,.8)'; x.beginPath(); x.arc(W * .7, H * .3, 40, 0, TAU); x.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function girlTex(arm) { const t = new THREE.CanvasTexture(girlCanvas(arm)); t.colorSpace = THREE.SRGBColorSpace; return t; }
function girlCanvas(arm) {   // the young Celeste: a sepia silhouette, hair loose to the shoulders, a full skirt; the waving arm is its own piece
  const c = document.createElement('canvas'); c.width = arm ? 64 : 256; c.height = arm ? 256 : 512; const x = c.getContext('2d'); x.fillStyle = 'rgb(58,34,14)';
  if (arm) { x.beginPath(); x.roundRect(20, 26, 24, 226, 12); x.fill(); x.beginPath(); x.ellipse(32, 26, 17, 22, 0, 0, TAU); x.fill(); return c; }
  x.beginPath(); x.ellipse(128, 114, 36, 54, 0, 0, TAU); x.fill();                                    // hair, falling to the shoulders
  x.beginPath(); x.arc(128, 92, 31, 0, TAU); x.fill();                                                  // head
  x.beginPath(); x.moveTo(90, 160); x.quadraticCurveTo(128, 150, 166, 160); x.lineTo(172, 178); x.lineTo(152, 262); x.lineTo(104, 262); x.lineTo(84, 178); x.closePath(); x.fill();   // shoulders, bodice
  x.save(); x.translate(88, 170); x.rotate(.12); x.beginPath(); x.roundRect(-9, 0, 18, 112, 9); x.fill(); x.restore();   // the arm that stays down
  x.beginPath(); x.moveTo(104, 255); x.quadraticCurveTo(50, 330, 38, 420); x.quadraticCurveTo(128, 432, 218, 420); x.quadraticCurveTo(206, 330, 152, 255); x.closePath(); x.fill();   // skirt
  x.fillRect(104, 418, 14, 72); x.fillRect(138, 418, 14, 72);
  return c;
}
const beamShader = {
  uniforms: { k: { value: 0 }, time: { value: 0 }, top: { value: new THREE.Vector3(0, .3, .02) }, scr: { value: new THREE.Vector4(.1, .09, -.02, 0) }, col: { value: new THREE.Color('#e9e4d2') } },
  vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec2 vP; uniform float k, time; uniform vec3 top, col; uniform vec4 scr;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    void main(){
      // top: (x, y, half width) of where the beam enters; scr: (half width, top y, bottom y, x) of the screen
      float y = vP.y, x = vP.x - scr.w; if (y > top.y || y < scr.z) discard;
      float u = clamp((top.y - y) / (top.y - scr.y), 0., 1.);
      float hw = y > scr.y ? mix(top.z, scr.x, u) : scr.x;
      float edge = smoothstep(hw, hw * .82, abs(x));
      float along = y > scr.y ? 1. - .55 * u : .45 * smoothstep(scr.z, scr.y, y) * .3;
      float rays = .75 + .25 * sin(atan(x, top.y - y) * 140. + time * .7) * sin(atan(x, top.y - y) * 57. - time * .4);
      vec2 q = vP * 900. + vec2(time * 6., -time * 9.); vec2 cell = floor(q); vec2 f = fract(q) - .5; float r = h(cell);
      float mote = r > .985 ? smoothstep(.22, .0, length(f)) * (.5 + .5 * sin(time * 3. + r * 40.)) : 0.;
      float a = edge * along * (rays * .36 + mote * .9);
      gl_FragColor = vec4(col * a * k, 1.);
    }`,
};
function headShape(x, kind, s = 1.3) {   // a seated head and shoulders seen from behind; origin at the shoulder line
  x.save(); x.scale(s, s); const r = .0055;
  x.beginPath(); x.moveTo(-.012, -.01); x.quadraticCurveTo(-.012, .003, -.004, .004); x.lineTo(.004, .004); x.quadraticCurveTo(.012, .003, .012, -.01); x.closePath(); x.fill();
  x.fillRect(-.0025, .002, .005, .005); x.beginPath(); x.arc(0, .0105, r, 0, TAU); x.fill();
  if (kind === 'bun') { x.beginPath(); x.arc(0, .0165, .0032, 0, TAU); x.fill(); }
  if (kind === 'cap') { x.beginPath(); x.ellipse(0, .0135, .007, .0022, 0, 0, TAU); x.fill(); }
  if (kind === 'hat') { x.beginPath(); x.ellipse(0, .013, .0095, .0016, 0, 0, TAU); x.fill(); x.fillRect(-.0045, .013, .009, .004); }
  if (kind === 'long') { x.beginPath(); x.moveTo(-.006, .012); x.quadraticCurveTo(-.008, .0, -.006, -.002); x.lineTo(.006, -.002); x.quadraticCurveTo(.008, .0, .006, .012); x.fill(); }
  if (kind === 'curly') for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; x.beginPath(); x.arc(Math.cos(a) * .005, .0105 + Math.sin(a) * .005, .0024, 0, TAU); x.fill(); }
  x.restore();
}
export function sala() {
  const S = stage({ light: [SCR.x, SCR.y, SCR.z], lightR: .12, lightCol: '#c8d0e0', key: .5, keyCol: '#d8dcff', amb: .18, ambCol: '#6a4a6a', floor: .15, keyPos: [0, .25, .25], keyTarget: [0, 0, -.1], keyAngle: .9 });
  const { U } = S;
  S.scene.background = new THREE.Color('#030306');
  // back wall: deep wine, sconces; the proscenium with red curtains around the screen
  tint(S.add(sheet({ U, w: .9, h: .5, z: -.17, trans: .2, ppm: 2200, draw: x => { x.fillStyle = PAPER; x.fillRect(-.45, -.25, .9, .5); cut(x, () => x.fillRect(SCR.x - SCR.w / 2, SCR.y - SCR.h / 2, SCR.w, SCR.h)); } })), '#2a0e16');
  const scrBase = new THREE.MeshBasicMaterial({ map: screenTex('flicker'), color: new THREE.Color(0, 0, 0) });
  const scrOld = new THREE.MeshBasicMaterial({ map: screenTex('praca'), color: new THREE.Color(0, 0, 0), transparent: true, opacity: 0 });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCR.w, SCR.h), scrBase); screen.position.set(SCR.x, SCR.y, SCR.z - .002); S.scene.add(screen);
  const old = new THREE.Mesh(new THREE.PlaneGeometry(SCR.w, SCR.h), scrOld); old.position.set(SCR.x, SCR.y, SCR.z - .0015); S.scene.add(old);
  const girlM = new THREE.MeshBasicMaterial({ map: girlTex(false), transparent: true, opacity: 0, depthWrite: false });
  const armM = new THREE.MeshBasicMaterial({ map: girlTex(true), transparent: true, opacity: 0, depthWrite: false });
  const girl = new THREE.Mesh(new THREE.PlaneGeometry(.036, .072), girlM); girl.visible = false; girl.position.set(SCR.x + .035, SCR.y - .012, SCR.z - .0012); S.scene.add(girl);
  const armG = new THREE.PlaneGeometry(.0062, .019); armG.translate(0, .0085, 0);   // pivot at the shoulder
  const arm = new THREE.Mesh(armG, armM); arm.position.set(SCR.x - .03 + .005, SCR.y - .012 + .015, SCR.z - .001); arm.rotation.z = -2.6; S.scene.add(arm);
  const curt = tint(S.add(sheet({ U, w: .5, h: .26, z: -.155, trans: .35, ppm: 3200, finish: { rim: .3 }, draw: x => { x.fillStyle = PAPER;
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * .25, -.13); x.lineTo(s * (SCR.w / 2 + .006), -.13); x.quadraticCurveTo(s * (SCR.w / 2 + .012), .0, s * (SCR.w / 2 + .004), .13); x.lineTo(s * .25, .13); x.fill(); }
    x.fillRect(-.25, SCR.y + SCR.h / 2 + .002, .5, .05); x.beginPath(); for (let u = -.25; u <= .25; u += .025) { x.moveTo(u, SCR.y + SCR.h / 2 + .003); x.quadraticCurveTo(u + .0125, SCR.y + SCR.h / 2 - .008, u + .025, SCR.y + SCR.h / 2 + .003); } x.fill();
    x.fillStyle = 'rgba(0,0,0,.35)'; for (let k = 0; k < 14; k++) for (const s of [-1, 1]) x.fillRect(s * (SCR.w / 2 + .012 + k * .0095), -.13, .003, .26); } })), '#8a1a22');
  const sconces = [-.2, .2].map(px => { const g = glow(S, .04, '#ffb870'); g.position.set(px, .03, -.15); return g; });
  // the rows, front (near the screen) to back; heads behind each seat-back
  const rows = [], heads = [], VAR = ['cap', 'long', 'plain', 'hat', 'curly', 'plain', 'long', 'cap'];
  const variants = {};
  for (const v of [...new Set(VAR), 'bun']) variants[v] = tint(sheet({ U, w: .04, h: .06, ay: 0, trans: .05, ppm: 12000, finish: { rim: .5, rimCol: 'rgba(220,226,255,.6)', rimPx: 2, under: .1 }, draw: x => { x.fillStyle = PAPER; headShape(x, v); } }), '#0c0710');
  const R = mulberry(31);
  for (let r = 0; r < ROWS; r++) {
    const z = rowZ(r), y = rowY(r);
    rows.push(tint(S.add(sheet({ U, w: .96, h: .2, z, trans: .04, ppm: 3800, finish: { rim: .35, rimCol: 'rgba(200,170,190,.5)' }, draw: x => { x.fillStyle = PAPER;
      x.beginPath(); x.moveTo(-.48, -.1); for (let k = 0; k < 37; k++) { const cx = -.468 + k * .026; x.lineTo(cx - .009, y - .006); x.quadraticCurveTo(cx - .012, y + .002, cx, y + .002); x.quadraticCurveTo(cx + .012, y + .002, cx + .012, y - .006); } x.lineTo(.48, -.1); x.closePath(); x.fill(); if (r > CEL_ROW) cut(x, () => x.fillRect(-AISLE, -.1, AISLE * 2, .2)); } })), r % 2 ? '#2a0c14' : '#240a12'));
    for (let k = 0; k < 17; k++) {
      const cx = -.208 + k * .026 + .013 * (r % 2), cel = r === CEL_ROW && k === 8;
      if (r > CEL_ROW && Math.abs(cx) < AISLE + .004) continue;   // the aisle behind her: from the back you can always see her
      const src = variants[cel ? 'bun' : VAR[(k * 3 + r) % VAR.length]], m = src.clone(); m.customDepthMaterial = src.customDepthMaterial;
      m.position.set(cel ? 0 : cx + (R() - .5) * .003, y - .0035 + (R() - .5) * .0015, z - .004); m.scale.setScalar(cel ? 1 : .94 + R() * .12); S.scene.add(m);
      heads.push({ m, r, k, cel, order: cel ? -1 : R() });
    }
  }
  // the order in which the town arrives: back rows first, then fill toward the front, a little random
  const crowd = heads.filter(h => !h.cel).sort((a, b) => (b.r + b.order * 3) - (a.r + a.order * 3)); crowd.forEach((h, i) => { h.i = i; });
  const cel = heads.find(h => h.cel);
  // Celeste's raised hand (for the wave), pivot at her shoulder
  const hand = tint(S.add(sheet({ U, w: .008, h: .032, ax: 0, ay: -.014, trans: .05, ppm: 14000, finish: { rim: .5, rimCol: 'rgba(230,230,255,.7)' }, draw: x => { x.fillStyle = PAPER; x.beginPath(); x.roundRect(-.0013, -.014, .0026, .024, .0013); x.fill(); x.beginPath(); x.ellipse(0, .0105, .0019, .0027, 0, 0, TAU); x.fill(); x.fillRect(-.0026, .0105, .0011, .0032); } })), '#0c0710');
  hand.scale.setScalar(1.25); const halo = glow(S, .045, '#fff0d0'); halo.position.set(cel.m.position.x, cel.m.position.y + .018, cel.m.position.z - .004); halo.userData.set(0);
  hand.position.set(cel.m.position.x + .008, cel.m.position.y - .002, cel.m.position.z + .0005); hand.visible = false;
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(.9, .6), new THREE.ShaderMaterial({ ...beamShader, uniforms: THREE.UniformsUtils.clone(beamShader.uniforms), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  beam.position.set(0, 0, -.145); beam.renderOrder = 11; S.scene.add(beam);
  beam.material.uniforms.scr.value.set(SCR.w / 2, SCR.y + SCR.h / 2, SCR.y - SCR.h / 2, SCR.x);
  beam.material.uniforms.top.value.set(0, .19, .028);
  const spill = glow(S, .3, '#c8d2e8'); spill.position.set(SCR.x, SCR.y, SCR.z + .006);
  return { S, U, screen, old, girl, arm, halo, beam, spill, heads, crowd, cel, hand, sconces, rows,
    setScreen(k, oldK, fl) { scrBase.color.setScalar(2.1 * k * fl); scrOld.color.setScalar(2.1 * k * fl); scrOld.opacity = oldK; girlM.opacity = armM.opacity = oldK; girlM.color.setScalar(fl); armM.color.setScalar(fl);
      spill.userData.set(.35 * k * fl); U.uLit.value = .25 + .75 * k * fl; } };
}

// ———————————————— C. the projection booth ————————————————
export const BF = -.1;   // booth floor
export const PORT = { x: -.15, y: .025, w: .034, h: .026 };
export function cabine() {
  const S = stage({ light: [.05, .02, -.14], lightR: .2, lightCol: '#ffc890', key: .9, keyCol: '#ffe6c8', amb: .22, ambCol: '#906040', floor: .3, keyPos: [.02, .3, .3], keyTarget: [0, -.04, -.09], keyAngle: 1.05 });
  const { U } = S, W = .7;
  tint(S.add(sheet({ U, w: W, h: .36, z: -.135, trans: .9, ppm: 2600, draw: x => { x.fillStyle = PAPER; x.fillRect(-W / 2, -.18, W, .36); cut(x, () => { x.fillRect(PORT.x - PORT.w / 2, PORT.y - PORT.h / 2, PORT.w, PORT.h); x.fillRect(-.06 - .01, .07, .02, .02); }); } })), '#8a5a36');
  const port = winLight(S, PORT.x, PORT.y, -.138, PORT.w, PORT.h, '#aeb8d8', 1.4, new THREE.Color('#0a0c18')); port.userData.set(.8);
  // the photo of Osvaldo on the wall: an oval frame, sepia, a man with a cap and a moustache
  const photo = S.add(sheet({ U, w: .05, h: .062, x: .175, y: .065, z: -.12, trans: .4, ppm: 12000, finish: { rim: .35, under: .3 }, draw: x => {
    x.fillStyle = '#3a2010'; x.beginPath(); x.ellipse(0, 0, .021, .027, 0, 0, TAU); x.fill(); x.fillStyle = '#d9b98a'; x.beginPath(); x.ellipse(0, 0, .017, .023, 0, 0, TAU); x.fill();
    x.fillStyle = '#4a2e16'; x.beginPath(); x.ellipse(0, -.022, .015, .012, 0, Math.PI, 0); x.fill(); x.fillRect(-.003, -.012, .0065, .006);   // shoulders, neck
    x.beginPath(); x.arc(0, .0, .0078, 0, TAU); x.fill(); x.beginPath(); x.moveTo(.0072, .002); x.lineTo(.0105, -.001); x.lineTo(.0074, -.0025); x.fill();   // head in profile, the nose
    x.beginPath(); x.ellipse(-.0005, .0062, .0088, .0034, 0, 0, TAU); x.fill(); x.fillRect(.002, .0042, .0105, .0018);   // cap and its peak
    x.fillRect(.0045, -.0048, .004, .0016); } }));   // moustache
  // shelves with film cans; the forgotten can is its own sheet
  const R = mulberry(9);
  tint(S.add(sheet({ U, w: .2, h: .2, x: .2, y: -.02, z: -.118, trans: .2, ppm: 5200, draw: x => { x.fillStyle = PAPER; for (const yy of [-.06, -.015, .03]) x.fillRect(-.075, yy, .15, .004); x.fillRect(-.075, -.1, .004, .135); x.fillRect(.071, -.1, .004, .135);
    for (const yy of [-.06, -.015]) for (let i = 0; i < 6; i++) { if (yy === -.06 && i === 4) continue; const cx = -.06 + i * .024; x.fillRect(cx - .01, yy + .004, .02, .006 + R() * .004); } } })), '#4a2a14');
  const can = S.add(sheet({ U, w: .026, h: .014, x: .2 - .06 + 4 * .024, y: -.02 - .06 + .008, z: -.1165, trans: .3, ppm: 12000, finish: { rim: .4 }, draw: x => { x.fillStyle = '#7d8590'; x.fillRect(-.01, -.004, .02, .008); x.fillStyle = '#e8dcbc'; x.fillRect(-.006, -.002, .012, .004); } }));
  const glint = glow(S, .02, '#ffe8b0'); glint.position.set(can.position.x, can.position.y, -.114);
  // the projector: lamp house with glowing vents, the lens toward the port, two reels on arms
  const PJ = { x: -.02, y: -.03 };
  const body = tint(S.add(sheet({ U, w: .16, h: .16, x: PJ.x, y: PJ.y, z: -.095, trans: .1, ppm: 6000, glow: 1.6, glowCol: '#ffb060', draw: x => { x.fillStyle = PAPER;
      x.fillRect(-.012, -.07, .024, .045); x.fillRect(-.03, -.075, .06, .008);                       // pedestal
      x.beginPath(); x.roundRect(-.035, -.025, .07, .04, .004); x.fill(); x.fillRect(-.06, -.012, .028, .014);   // mechanism, lens barrel
      x.beginPath(); x.roundRect(.02, -.03, .035, .05, .006); x.fill(); x.fillRect(.03, .02, .012, .014);   // lamp house + chimney
      x.fillRect(-.024, .012, .003, .04); x.fillRect(.014, .012, .003, .04);                           // reel arms
      cut(x, () => { for (let k = 0; k < 4; k++) x.fillRect(.026 + k * .007, -.015, .0035, .02); }); },
    glowDraw: g => { g.fillStyle = '#000'; g.fillRect(-.08, -.08, .16, .16); g.fillStyle = '#fff'; for (let k = 0; k < 4; k++) g.fillRect(.026 + k * .007, -.015, .0035, .02); } })), '#2a2420');
  const vents = winLight(S, PJ.x + .0375, PJ.y - .005, -.0965, .03, .022, '#ffb060', 2.4, new THREE.Color('#1a0a04')); vents.userData.set(1);
  const reel = (px, py) => { const m = tint(S.add(sheet({ U, w: .05, h: .05, x: px, y: py, z: -.093, trans: .08, ppm: 9000, draw: x => { x.fillStyle = PAPER; x.beginPath(); x.arc(0, 0, .022, 0, TAU); x.fill();
      cut(x, () => { for (let k = 0; k < 3; k++) { const a = k * TAU / 3; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, .018, a + .25, a + 1.75); x.closePath(); x.fill(); } x.beginPath(); x.arc(0, 0, .0025, 0, TAU); x.fill(); }); } })), '#3a3230'); return m; };
  const reels = [reel(PJ.x - .0225, PJ.y + .074), reel(PJ.x + .0155, PJ.y + .074)];
  // the beam from the lens to the port: a thin additive wedge
  const beamG = new THREE.PlaneGeometry(1, 1); beamG.translate(.5, 0, 0);
  const lbeam = new THREE.Mesh(beamG, new THREE.ShaderMaterial({ uniforms: { k: { value: 0 }, time: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 vUv; uniform float k, time; void main(){ float w = .2 + .8 * vUv.x; float a = smoothstep(w * .5, w * .32, abs(vUv.y - .5)); float d = fract(sin(dot(floor(vUv * vec2(160., 30.) + vec2(time * 3., 0.)), vec2(12.9, 78.2))) * 43758.5); a *= .5 + .3 * step(.97, d) + .2 * sin(time * 20.); gl_FragColor = vec4(vec3(1., .94, .8) * a * k * (1. - .4 * vUv.x), 1.); }' }));
  lbeam.renderOrder = 11; S.scene.add(lbeam);
  const lens = [PJ.x - .06, PJ.y - .005], dx = PORT.x - lens[0], dy = PORT.y - lens[1];
  lbeam.position.set(lens[0], lens[1], -.094); lbeam.scale.set(Math.hypot(dx, dy), .022, 1); lbeam.rotation.z = Math.atan2(dy, dx);
  const lensG = glow(S, .02, '#fff0d0'); lensG.position.set(lens[0], lens[1], -.093);
  const bulb = glow(S, .05, '#ffc888'); bulb.position.set(-.06, .08, -.13);
  const tiao = person(S, 'driver', -.078, '#140a06'); tiao.k = 1.4;
  tint(S.add(sheet({ U, w: W, h: .36, z: -.03, trans: .04, ppm: 3000, draw: x => { x.fillStyle = PAPER; band(x, -W / 2, W / 2, u => BF - .016 + .001 * Math.sin(u * 60), -.18);
    for (const [px, s] of [[-.27, 1], [-.24, .8]]) { x.beginPath(); x.arc(px, BF - .016 + .012 * s, .012 * s, Math.PI, 0); x.fill(); } } })), '#120804');
  return { S, U, reels, can, glint, lbeam, lensG, tiao, photo, port, vents, bulb, PJ };
}

// ———————————————— D. the forgotten can, from above ————————————————
export function lata() {
  const S = stage({ light: [.02, .02, -.13], lightR: .22, lightCol: '#ffd9a0', key: 1.2, keyCol: '#fff0d8', amb: .3, ambCol: '#b08060', floor: .4, keyPos: [-.08, .28, .34], keyTarget: [0, -.01, -.1], keyAngle: 1.0 });
  const { U } = S;
  tint(S.add(sheet({ U, w: .8, h: .46, z: -.14, trans: .25, ppm: 2400, draw: x => { x.fillStyle = PAPER; x.fillRect(-.4, -.23, .8, .46);
    cut(x, () => { x.lineWidth = .0006; for (let i = 0; i < 9; i++) { const y = -.2 + i * .05; x.beginPath(); x.moveTo(-.4, y); for (let u = -.4; u <= .4; u += .02) x.lineTo(u, y + .003 * Math.sin(u * 30 + i)); x.stroke(); } }); } })), '#4a2412');
  // a curl of old film on the desk, frames with tiny sepia pictures
  S.add(sheet({ U, w: .4, h: .2, z: -.118, trans: .5, ppm: 5200, finish: { rim: .3, under: .3 }, draw: x => {
    const P = u => [-.19 + u * .14, -.08 + .05 * Math.sin(u * 4.2) + u * .02];
    for (let i = 0; i < 16; i++) { const [px, py] = P(i / 16), [qx, qy] = P((i + 1) / 16), a = Math.atan2(qy - py, qx - px);
      x.save(); x.translate(px, py); x.rotate(a); x.fillStyle = '#2a1c12'; x.fillRect(0, -.008, Math.hypot(qx - px, qy - py) + .0005, .016); x.fillStyle = '#c8a26a'; x.fillRect(.001, -.005, Math.hypot(qx - px, qy - py) - .002, .01);
      x.fillStyle = '#2a1c12'; x.beginPath(); x.arc(Math.hypot(qx - px, qy - py) * .5, -.001, .0025, 0, TAU); x.fill(); x.restore(); } } }));
  const can = S.add(sheet({ U, w: .2, h: .2, z: -.11, trans: .3, ppm: 6000, metal: .2, rough: .6, finish: { rim: .45, under: .35 }, draw: x => {
    const g = x.createRadialGradient(-.02, .03, 0, 0, 0, .09); g.addColorStop(0, '#b9c0c8'); g.addColorStop(1, '#69717c'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, .085, 0, TAU); x.fill();
    x.strokeStyle = 'rgba(30,34,40,.5)'; x.lineWidth = .0012; for (const r of [.08, .074, .03]) { x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke(); }
    x.fillStyle = 'rgba(120,70,30,.25)'; for (let i = 0; i < 18; i++) { const a = i * 2.3, r = .03 + (i * 37 % 50) / 1000; x.beginPath(); x.arc(Math.cos(a) * r, Math.sin(a) * r, .003 + (i % 4) * .002, 0, TAU); x.fill(); } } }));
  const strips = [];
  const label = S.add(sheet({ U, w: .13, h: .034, x: 0, y: .004, z: -.106, trans: .6, ppm: 9000, finish: { rim: .3, under: .25 }, draw: x => { x.fillStyle = '#efe0b8'; x.beginPath(); x.moveTo(-.062, -.015); for (let u = -.062; u <= .062; u += .01) x.lineTo(u, -.015 + .0012 * Math.sin(u * 300)); x.lineTo(.062, .015); for (let u = .062; u >= -.062; u -= .01) x.lineTo(u, .015 + .0012 * Math.sin(u * 270)); x.closePath(); x.fill(); } }));
  const word = (s, w, y, size, o = {}) => { const h = size * 1.6, m = S.add(sheet({ U, w, h, ax: -w / 2, z: -.1045, trans: .6, shadow: false, recv: false, ppm: 12000, finish: { rim: 0, under: 0 }, draw: x => { text(x, s, 0, 0, size, '"Cormorant"', { fill: o.fill || '#1a2a5a', weight: o.weight || 600 }); } }));
    m.position.set(-w / 2 + (o.x || 0), y, -.1045); strips.push(m); return m; };
  word('Celeste', .1, .003, .028, { weight: 700 });
  word('O.', .02, -.032, .012, { x: .045, fill: '#3a3a5a' });
  return { S, U, can, label, strips };
}
