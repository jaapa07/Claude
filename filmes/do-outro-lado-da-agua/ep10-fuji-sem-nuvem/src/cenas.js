// Extras for episodes 9 and 10: alternate skies, storm clouds, drying-puddle panels, the fading reflection, rain, hose, bucket, floating lanterns.
import * as THREE from 'three';
import { sheet, skyPanel } from './paper.js';
import { PAPER, tint, glow, person } from './kit.js';
import { mulberry, TAU, clamp, lerp } from './lib.js';

// a second sky in front of the day sky; fade it in with k
export function overSky(A, stops, z = -.2095) {
  const m = skyPanel({ w: 1.2, h: .5, z, y: .25, stops, gain: 1 });
  m.material.transparent = true; m.material.opacity = 0; m.material.depthWrite = false; A.S.scene.add(m);
  return { m, set(k) { m.material.opacity = clamp(k); m.visible = k > .001; } };
}
// dark storm clouds that roll in over the Brazilian sky
export function storm(A) {
  const R = mulberry(31), mk = (z, y, col, seed) => {
    const Rr = mulberry(seed), m = sheet({ U: A.S.U, w: .6, h: .09, z, y, trans: .25, finish: { rim: .3, under: .3 }, draw: x => {
      x.fillStyle = PAPER; x.fillRect(-.3, .005, .6, .04);
      for (let k = 0; k < 12; k++) { const cx = -.29 + k * .053 + Rr() * .02; x.beginPath(); x.ellipse(cx, .004 + Rr() * .006, .03 + Rr() * .02, .012 + Rr() * .008, 0, 0, TAU); x.fill(); } } });
    tint(m, col); A.S.scene.add(m); return m; };
  const a = mk(-.19, .2, '#4a4f66', 5), b = mk(-.185, .17, '#3a3e55', 9);
  return { a, b, set(k) { a.position.x = lerp(-.7, 0, k); b.position.x = lerp(.7, .02, k); a.visible = b.visible = k > .001; } };
}
// two asphalt panels covering the reflection from the sides: the puddle is the gap between them
export function dry(A) {
  const mk = side => {   // side +1: left panel (wet edge on its right), -1: right panel
    const m = sheet({ U: A.S.U, w: .4, h: .31, ax: .2 * side, ay: .155, z: -.015 - (side < 0 ? .0001 : 0), trans: .02, shadow: false, recv: false, finish: { rim: .2 }, draw: x => {
      const R = mulberry(side > 0 ? 3 : 4), ex = k => side * (.2 - .003 * (1 + Math.sin(k * 1.7) + .6 * Math.sin(k * 4.1)));
      x.fillStyle = '#7a7065'; x.beginPath(); x.moveTo(-.2 * side, .155);
      for (let k = 0; k <= 40; k++) x.lineTo(ex(k), .155 - k * .00775); x.lineTo(-.2 * side, -.155); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(45,35,30,.7)'; x.lineWidth = .0025; x.beginPath(); for (let k = 0; k <= 40; k++) x.lineTo(ex(k) - side * .002, .155 - k * .00775); x.stroke();   // damp rim
      x.lineWidth = .0009; x.strokeStyle = 'rgba(40,30,25,.6)';
      for (let k = 0; k < 22; k++) { let px = (R() - .5) * .38, py = .15 - R() * .3; x.beginPath(); x.moveTo(px, py); for (let j = 0; j < 4; j++) { px += (R() - .5) * .016; py -= .004 + R() * .006; x.lineTo(px, py); } x.stroke(); }   // cracks
      for (let k = 0; k < 260; k++) { x.fillStyle = R() < .5 ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.12)'; x.fillRect((R() - .5) * .4, (R() - .5) * .31, .0012, .0012); }
    } });
    A.S.scene.add(m); m.position.y = .0005; return m; };
  const L = mk(1), Rr = mk(-1);
  return { L, R: Rr, set(cx, half) { L.position.x = cx - half; Rr.position.x = cx + half; } };
}
// the reflection fades: lerp his paper towards the night sky
const C0 = new THREE.Color('#0b1230'), C1 = new THREE.Color('#9fb3f0');
export function fade(P, k) { for (const m of [P.body, P.lb, P.lf, P.ab, P.af]) { m.material.color.copy(C0).lerp(C1, clamp(k)).multiplyScalar(1 / new THREE.Color(PAPER).r); } }
// rain over the Brazilian half: procedural streaks, additive
export function rain(A, o = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .5), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { t: { value: 0 }, k: { value: 0 } },
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vP; uniform float t, k;
      float h(float n){ return fract(sin(n * 127.1) * 43758.5453); }
      void main(){ float a = 0.; for (int L = 0; L < 3; L++) { float s = 260. + float(L) * 170.; vec2 q = vec2(vP.x * s + vP.y * s * .12, vP.y * s * .08 + t * (9. + float(L) * 3.));
        float c = floor(q.x); float r = h(c + float(L) * 17.); float y = fract(q.y + r * 7.); float w = smoothstep(.5, .0, abs(fract(q.x) - .5) * 2.4);
        a += w * smoothstep(.0, .05, y) * smoothstep(.35, .05, y) * step(.55, r) * (.5 + .2 * float(L)); }
        gl_FragColor = vec4(vec3(.75, .85, 1.) * a * k * .55 * smoothstep(-.001, .01, vP.y + .25), 1.); }` }));
  m.position.set(0, .25, -.012); m.renderOrder = 15; A.S.scene.add(m);
  return { m, set(t, k) { m.material.uniforms.t.value = t; m.material.uniforms.k.value = k; m.visible = k > .001; } };
}
// a water jet from a hose; set(k) grows it from the nozzle
export function jet(A, x0, y0, x1, y1, z = -.028) {
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = Math.abs(x1 - x0) + .01, h = Math.abs(y1 - y0) + .03;
  const arc = (x, lw) => { x.lineWidth = lw; x.lineCap = 'round'; x.beginPath(); x.moveTo(x0 - cx, y0 - cy); x.quadraticCurveTo(0, Math.max(y0, y1) - cy + .012, x1 - cx, y1 - cy); x.stroke(); };
  const m = sheet({ U: A.S.U, w, h, ax: x0 - cx, ay: y0 - cy, x: cx, y: cy, z, trans: .6, shadow: false, glow: .6, glowCol: '#bfe8ff',
    draw: x => { x.strokeStyle = '#cfeeff'; arc(x, .0024); }, glowDraw: x => { x.strokeStyle = '#ffffff'; arc(x, .0012); } });
  m.material.emissiveIntensity = .6; A.S.scene.add(m);
  return { m, set(k) { m.visible = k > .001; m.scale.x = Math.max(.001, k); } };
}
export function bucket(A, z = -.029) {
  const m = sheet({ U: A.S.U, w: .014, h: .014, ay: -.006, z, draw: x => { x.fillStyle = '#d95b43'; x.translate(0, -.006); x.beginPath(); x.moveTo(-.005, .009); x.lineTo(.005, .009); x.lineTo(.0038, 0); x.lineTo(-.0038, 0); x.closePath(); x.fill();
    x.strokeStyle = '#d95b43'; x.lineWidth = .0008; x.beginPath(); x.arc(0, .009, .005, 0, Math.PI); x.stroke(); x.fillStyle = '#9fd7ff'; x.fillRect(-.0045, .0078, .009, .0012); } });
  A.S.scene.add(m); return m;
}
// a splash: droplets thrown up in arcs from (x, y)
export function splash(A, n = 14, z = -.026) {
  const R = mulberry(77), ds = [];
  for (let i = 0; i < n; i++) { const g = glow({ scene: A.S.scene }, .0025 + R() * .002, '#cfeeff'); g.position.z = z; ds.push({ g, vx: (R() - .5) * .06, vy: .03 + R() * .04 }); }
  return { set(x, y, t) { for (const d of ds) { const on = t > 0 && t < 1.1; d.g.visible = on; if (!on) continue; d.g.position.set(x + d.vx * t, y + d.vy * t - .09 * t * t, z); d.g.userData.set(1.4 * (1 - t / 1.1)); } } };
}
// floating paper lanterns on the Japanese side (inside the mirrored group, local y-up)
export function floaters(A, n = 16, seed = 5) {
  const R = mulberry(seed), J = { U: A.U2, scene: A.G }, L = [];
  for (let i = 0; i < n; i++) {
    const px = -.2 + R() * .4, z = -.045 + R() * .02, s = .7 + R() * .5;
    const m = sheet({ U: A.U2, w: .012 * s, h: .014 * s, x: px, y: .006 * s, z, trans: .9, glow: 2.4, glowCol: '#ffbf70', draw: x => { x.fillStyle = '#f2c27a'; x.beginPath(); x.roundRect(-.004 * s, -.005 * s, .008 * s, .01 * s, .002 * s); x.fill(); x.fillStyle = '#7a3b22'; x.fillRect(-.0045 * s, .004 * s, .009 * s, .0015 * s); x.fillRect(-.0045 * s, -.0055 * s, .009 * s, .0015 * s); },
      glowDraw: x => { x.fillStyle = '#ffd08a'; x.beginPath(); x.roundRect(-.0035 * s, -.004 * s, .007 * s, .008 * s, .002 * s); x.fill(); } });
    m.material.emissiveIntensity = 0; A.G.add(m);
    const g = glow(J, .014 * s, '#ffb860'); g.position.set(px, .006 * s, z + .002); g.userData.set(0);
    L.push({ m, g, px, ph: R() * TAU, s });
  }
  return { L, set(t, k) { L.forEach((l, i) => { const kk = clamp(k * 1.6 - i / L.length * .6); l.m.visible = kk > .001; l.m.material.emissiveIntensity = 2.4 * kk; l.g.userData.set(.7 * kk); l.m.position.y = .006 * l.s + .0015 * Math.sin(t * 1.3 + l.ph); l.g.position.y = l.m.position.y; }); } };
}
// a pot of ferns (Dona Cida's samambaias)
export function fern(A, px, z, k = 1) {
  const m = sheet({ U: A.S.U, w: .03 * k, h: .03 * k, x: px, y: .015 * k, z, trans: .08, draw: x => {
    x.fillStyle = '#c96a3a'; x.beginPath(); x.moveTo(-.006 * k, -.015 * k); x.lineTo(.006 * k, -.015 * k); x.lineTo(.008 * k, -.004 * k); x.lineTo(-.008 * k, -.004 * k); x.closePath(); x.fill();
    x.strokeStyle = '#3f8a3a'; x.lineCap = 'round';
    for (let a = 0; a < 9; a++) { const an = Math.PI * (.08 + a * .105), l = .013 * k; x.lineWidth = .0016 * k; x.beginPath(); x.moveTo(0, -.004 * k); x.quadraticCurveTo(Math.cos(an) * l * .5, -.004 * k + Math.sin(an) * l * 1.1, Math.cos(an) * l, -.004 * k + Math.sin(an) * l * .7); x.stroke();
      x.lineWidth = .0008 * k; for (let j = 1; j < 6; j++) { const u = j / 6, px = Math.cos(an) * l * u, py = -.004 * k + Math.sin(an) * l * (1.1 * u - .4 * u * u); x.beginPath(); x.moveTo(px, py); x.lineTo(px + .002 * k, py + .0025 * k); x.moveTo(px, py); x.lineTo(px - .002 * k, py + .0025 * k); x.stroke(); } }
  } });
  A.S.scene.add(m); return m;
}
export { person };
// raindrop rings scattered over the water (a pool of rings that respawn)
import * as THREE3 from 'three';
export function drops(A, n = 14, seed = 9) {
  const R = mulberry(seed), rs = [];
  for (let i = 0; i < n; i++) { const r = new THREE3.Mesh(new THREE3.RingGeometry(.97, 1, 48), new THREE3.MeshBasicMaterial({ color: '#e8f7ff', transparent: true, opacity: 0, depthWrite: false, blending: THREE3.AdditiveBlending }));
    r.position.set(0, 0, -.0185); A.S.scene.add(r); rs.push({ r, ph: R(), x: (R() - .5) * .3, sp: .7 + R() * .6 }); }
  return { set(t, k, cx = 0) { for (const d of rs) { const u = (t * d.sp + d.ph) % 1, cyc = Math.floor(t * d.sp + d.ph); const x = cx + d.x + .06 * Math.sin(cyc * 7.3 + d.ph * 20);
    d.r.position.x = x; d.r.scale.set(.002 + .022 * u, (.002 + .022 * u) * .14, 1); d.r.material.opacity = .6 * (1 - u) * k; d.r.visible = k > .01; } } };
}
