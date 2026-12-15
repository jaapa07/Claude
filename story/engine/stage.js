// stage.js: the 3D stage for story videos. Real low-poly sets with real lights and shadows (three.js),
// flat 2D stickmen on camera-facing planes, bloom plus one lens shader, recorded physics, and the 2D overlay.
// Everything is a pure function of time: the film page calls stage.draw(t) from window.seek(t).
import * as THREE from './vendor/three.module.js';
import { EffectComposer } from './vendor/addons/postprocessing/EffectComposer.js';
import { RenderPass } from './vendor/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from './vendor/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from './vendor/addons/postprocessing/ShaderPass.js';
import { OutputPass } from './vendor/addons/postprocessing/OutputPass.js';
import * as CANNON from './vendor/cannon-es.js';
export { THREE, CANNON };
export const W = 1080, H = 1920;

// ---------- small helpers ----------
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
export const spring = x => x <= 0 ? 0 : 1 - Math.exp(-7 * x) * Math.cos(11 * x);
export function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// ---------- the lens: vignette, grain, fisheye, colour fringing (all keyed to t) ----------
const LensShader = {
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, vignette: { value: 0.45 }, grain: { value: 0.045 }, fisheye: { value: 0 }, fringe: { value: 0.0025 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time, vignette, grain, fisheye, fringe; varying vec2 vUv;
    float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + floor(time * 24.0) * 1.618) * 43758.5453); }
    void main(){
      vec2 c = vUv - 0.5; vec2 a = c * vec2(1.0, 1.778);
      float r2 = dot(a, a);
      vec2 uv = 0.5 + c * (1.0 - fisheye * 0.55 + fisheye * 1.4 * r2);
      if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) { gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); return; }
      vec2 d = (uv - 0.5) * fringe * (1.0 + 3.0 * fisheye);
      vec3 col = vec3(texture2D(tDiffuse, uv + d).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - d).b);
      col *= mix(1.0 - vignette, 1.0, smoothstep(0.95, 0.2, length(a) / 1.1));
      if (fisheye > 0.0) col *= smoothstep(0.5, 0.46, length(c * vec2(1.0, 1.778)) * (0.45 + 0.55 * (1.0 - fisheye)) + 0.0);
      col += (rnd(vUv * 900.0) - 0.5) * grain;
      gl_FragColor = vec4(col, 1.0);
    }`
};

// ---------- the stage ----------
export function createStage(canvas2d) {
  const W = canvas2d.width, H = canvas2d.height;                       // 1080x1920 (vertical) or 1920x1080 (horizontal)
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, W / H, 0.05, 300);
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.55, 0.5, 0.82);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const lens = new ShaderPass(LensShader); composer.addPass(lens);
  const ctx = canvas2d.getContext('2d');
  const sets = {};
  return {
    THREE, renderer, scene, camera, composer, bloom, lens, ctx, sets,
    // show only one set (a THREE.Group) at a time
    use(name) { for (const k in sets) sets[k].visible = k === name; },
    // aim the camera: pos and target are [x, y, z]; fov in degrees (indoors use 60-75: a narrow lens sees very little)
    aim(pos, target, fov = 62) { camera.position.set(...pos); camera.fov = fov; camera.updateProjectionMatrix(); camera.lookAt(new THREE.Vector3(...target)); },
    draw(t, { fisheye = 0, vignette = 0.45, bloomStrength = 0.55 } = {}) {
      lens.uniforms.time.value = t; lens.uniforms.fisheye.value = fisheye; lens.uniforms.vignette.value = vignette; bloom.strength = bloomStrength;
      scene.traverse(o => { if (o.userData.billboard && o.visible) o.userData.billboard(camera); });
      composer.render();
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
      ctx.drawImage(renderer.domElement, 0, 0, W, H);
    }
  };
}

// ---------- low-poly set pieces ----------
const matCache = {};
export function mat(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (!matCache[key]) matCache[key] = new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.85, metalness: o.metal ?? 0, flatShading: true, emissive: o.emissive || '#000000', emissiveIntensity: o.glow ?? 1 });
  return matCache[key];
}
export function box(w, h, d, color, x = 0, y = 0, z = 0, o = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, o));
  m.position.set(x, y + h / 2, z); m.castShadow = o.cast ?? true; m.receiveShadow = true; return m;
}
// a wall in the XY plane (facing +z) with real rectangular holes [{x, y, w, h}] (doors, windows): a frame around a real hole
export function wallWithHoles(width, height, holes, color, thick = 0.12) {
  const s = new THREE.Shape(); s.moveTo(-width / 2, 0); s.lineTo(width / 2, 0); s.lineTo(width / 2, height); s.lineTo(-width / 2, height); s.closePath();
  for (const h of holes) { const p = new THREE.Path(); p.moveTo(h.x - h.w / 2, h.y); p.lineTo(h.x + h.w / 2, h.y); p.lineTo(h.x + h.w / 2, h.y + h.h); p.lineTo(h.x - h.w / 2, h.y + h.h); p.closePath(); s.holes.push(p); }
  const g = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false }); g.translate(0, 0, -thick / 2);
  const m = new THREE.Mesh(g, mat(color)); m.castShadow = true; m.receiveShadow = true; return m;
}
// a room: floor, back wall (with holes), left and right walls, optional ceiling; returns a Group, back wall at z = -d/2
export function room({ w = 5, d = 5, h = 2.7, wall = '#8a8378', floor = '#5a4636', ceiling = '#6b665e', holes = [], ceil = true } = {}) {
  const g = new THREE.Group();
  const fl = box(w, 0.05, d, floor, 0, -0.05, 0); fl.castShadow = false; g.add(fl);
  const back = wallWithHoles(w, h, holes, wall); back.position.z = -d / 2; g.add(back);
  const l = box(0.12, h, d, wall, -w / 2, 0, 0); const r = box(0.12, h, d, wall, w / 2, 0, 0); g.add(l, r);
  if (ceil) { const c = box(w, 0.05, d, ceiling, 0, h, 0); c.castShadow = false; g.add(c); }
  return g;
}
// a door in a frame; pivot on its hinge side; set door.userData.open(angle)
export function door({ w = 0.9, h = 2.05, color = '#4a3326', frame = '#2b2522' } = {}) {
  const g = new THREE.Group();
  g.add(box(0.08, h + 0.08, 0.16, frame, -w / 2 - 0.04, 0, 0), box(0.08, h + 0.08, 0.16, frame, w / 2 + 0.04, 0, 0), box(w + 0.16, 0.08, 0.16, frame, 0, h, 0));
  const hinge = new THREE.Group(); hinge.position.set(-w / 2, 0, 0); g.add(hinge);
  const leaf = box(w, h, 0.05, color, w / 2, 0, 0); hinge.add(leaf);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), mat('#c9a35a', { metal: 0.6, rough: 0.4 })); knob.position.set(w - 0.1, 1.0, 0.05); hinge.add(knob);
  g.userData.open = a => { hinge.rotation.y = -a; };
  g.userData.leaf = leaf; return g;
}
// a warm practical lamp (a glowing bulb plus a shadow-casting point light)
export function practical(color = '#ffb46b', intensity = 6, distance = 9) {
  const g = new THREE.Group();
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color })); g.add(bulb);
  const L = new THREE.PointLight(color, intensity, distance, 1.6); L.castShadow = true; L.shadow.mapSize.set(1024, 1024); L.shadow.bias = -0.002; g.add(L);
  g.userData.light = L; g.userData.bulb = bulb; return g;
}
// a cold fill so night shots don't go black after compression, and one strong accent (door gap, screen, siren)
export function coldFill(scene, color = '#5d7bb3', intensity = 0.55) {
  const hemi = new THREE.HemisphereLight(color, '#1b1a22', intensity); scene.add(hemi);
  const dir = new THREE.DirectionalLight(color, intensity * 0.8); dir.position.set(-4, 6, 5); scene.add(dir); return { hemi, dir };
}
export function accent(color = '#ff3b30', intensity = 18, angle = 0.5) {
  const s = new THREE.SpotLight(color, intensity, 14, angle, 0.5, 1.4); s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.bias = -0.002; return s;
}
// a tower block exterior: a box with a grid of window panels, some lit (a seeded pattern)
export function tower({ floors = 12, cols = 5, w = 7, d = 6, floorH = 3, color = '#3b3f4a', lit = '#ffd08a', dark = '#0e1117', seed = 7, litShare = 0.35 } = {}) {
  const g = new THREE.Group(); const R = rng(seed);
  g.add(box(w, floors * floorH, d, color, 0, 0, 0));
  const win = [];
  for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) {
    const on = R() < litShare;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w / cols * 0.55, floorH * 0.45), on ? new THREE.MeshBasicMaterial({ color: lit }) : mat(dark));
    p.position.set(-w / 2 + (c + 0.5) * w / cols, f * floorH + floorH * 0.55, d / 2 + 0.01); g.add(p); win.push({ mesh: p, floor: f + 1, col: c, on });
  }
  g.userData.windows = win; return g;
}

// ---------- the 2D stickman on a camera-facing plane ----------
// Bones in canvas pixels; a pose is joint angles in radians (0 = straight down for limbs, 0 = upright for the torso).
const BONES = { torso: 230, neck: 30, head: 58, upper: 135, fore: 125, thigh: 170, shin: 165 };
export function ik2(hip, foot, l1, l2, bend = 1) {             // 2-bone IK: the knee for a hip and a planted foot
  const dx = foot[0] - hip[0], dy = foot[1] - hip[1]; let d = Math.hypot(dx, dy); d = Math.min(d, l1 + l2 - 0.01);
  const a = Math.atan2(dy, dx), b = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  return [hip[0] + l1 * Math.cos(a - bend * b), hip[1] + l1 * Math.sin(a - bend * b)];
}
export class Stickman {
  // o: {height (m), body, outline, mark: {type: 'cap'|'scarf'|'band', color}, glow}
  constructor(o = {}) {
    this.o = Object.assign({ height: 1.75, body: '#f1ede4', outline: '#15171c', mark: null, glow: 0.18, eyes: true }, o);
    this.cv = document.createElement('canvas'); this.cv.width = 512; this.cv.height = 1024;
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace;
    const g = new THREE.PlaneGeometry(this.o.height * 0.5, this.o.height); g.translate(0, this.o.height / 2, 0);
    this.mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: this.tex, alphaTest: 0.5, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: this.tex, emissiveIntensity: this.o.glow, roughness: 1 }));
    this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.tex, alphaTest: 0.5 });
    this.mesh.userData.billboard = cam => { const p = new THREE.Vector3(); cam.getWorldPosition(p); this.mesh.rotation.y = Math.atan2(p.x - this.mesh.position.x, p.z - this.mesh.position.z); };
    this.pose({});
  }
  // p: {facing: 1 right / -1 left / 0 front, lean, headTilt, armL: [shoulder, elbow], armR, legL: [hip, knee], legR, feet: [[x,y],[x,y]] (IK, canvas px), mood: 'scared'}
  pose(p) {
    if (this.o.style === 'toon') return this.poseToon(p);
    const c = this.cv.getContext('2d'), o = this.o, s = 1;
    c.clearRect(0, 0, 512, 1024);
    const hipY = 1024 - BONES.thigh - BONES.shin - 14, hip = [256, hipY];
    const lean = p.lean || 0, f = p.facing ?? 1;
    const neck = [hip[0] + Math.sin(lean) * BONES.torso, hip[1] - Math.cos(lean) * BONES.torso];
    const head = [neck[0] + Math.sin(lean + (p.headTilt || 0)) * (BONES.neck + BONES.head), neck[1] - Math.cos(lean + (p.headTilt || 0)) * (BONES.neck + BONES.head)];
    const limb = (root, a1, a2, l1, l2) => { const j = [root[0] + Math.sin(a1) * l1, root[1] + Math.cos(a1) * l1]; return [j, [j[0] + Math.sin(a1 + a2) * l2, j[1] + Math.cos(a1 + a2) * l2]]; };
    const sh = [neck[0] + Math.sin(lean) * -24, neck[1] + Math.cos(lean) * 24];
    const aL = p.armL || [0.25, -0.2], aR = p.armR || [-0.25, 0.2];
    const legL = p.legL || [0.12, -0.05], legR = p.legR || [-0.12, 0.05];
    const AL = limb(sh, aL[0] + lean, aL[1], BONES.upper, BONES.fore), AR = limb(sh, aR[0] + lean, aR[1], BONES.upper, BONES.fore);
    let LL, LR;
    if (p.feet) { const k1 = ik2(hip, p.feet[0], BONES.thigh, BONES.shin, -f || -1), k2 = ik2(hip, p.feet[1], BONES.thigh, BONES.shin, -f || -1); LL = [k1, p.feet[0]]; LR = [k2, p.feet[1]]; }
    else { LL = limb(hip, legL[0], legL[1], BONES.thigh, BONES.shin); LR = limb(hip, legR[0], legR[1], BONES.thigh, BONES.shin); }
    const stroke = (pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(...pts[0]); for (const q of pts.slice(1)) c.lineTo(...q); c.stroke(); };
    const parts = [[hip, neck], [sh, ...AL], [sh, ...AR], [hip, ...LL], [hip, ...LR]];
    for (const P of parts) stroke(P, 44, o.outline);                       // thick dark outline
    c.fillStyle = o.outline; c.beginPath(); c.arc(head[0], head[1], BONES.head + 11, 0, 7); c.fill();
    for (const P of parts) stroke(P, 24, o.body);                          // light body
    c.fillStyle = o.body; c.beginPath(); c.arc(head[0], head[1], BONES.head, 0, 7); c.fill();
    if (o.mark) {                                                           // one mark so the hero reads in every shot
      c.fillStyle = o.mark.color;
      if (o.mark.type === 'cap') { c.beginPath(); c.arc(head[0], head[1] - 6, BONES.head + 4, Math.PI, 0); c.fill(); c.fillRect(head[0] + (f >= 0 ? 0 : -BONES.head - 30), head[1] - 12, BONES.head + 30, 14); }
      else if (o.mark.type === 'scarf') { stroke([[neck[0] - 30, neck[1] + 10], [neck[0] + 30, neck[1] + 10]], 26, o.mark.color); stroke([[neck[0] + 10 * f, neck[1] + 10], [neck[0] + 26 * f, neck[1] + 80]], 18, o.mark.color); }
      else if (o.mark.type === 'robe') {                                   // a monk's robe: a grey torso and a sash across it
        stroke([hip, neck], 34, o.mark.color); stroke([[hip[0], hip[1] + 60], [hip[0] - 40, hip[1] + 150], [hip[0] + 40, hip[1] + 150], [hip[0], hip[1] + 60]], 30, o.mark.color);
        if (o.mark.color2) stroke([[neck[0] - 26 * f || neck[0] - 26, neck[1] + 6], [hip[0] + 30, hip[1] - 30]], 20, o.mark.color2); }
      else if (o.mark.type === 'hanbok') {                                 // a long skirt (chima), a jacket colour, hair with a bun
        c.beginPath(); c.moveTo(hip[0] - 30, hip[1] - 90); c.lineTo(hip[0] + 30, hip[1] - 90); c.lineTo(hip[0] + 120, 1010); c.lineTo(hip[0] - 120, 1010); c.closePath(); c.fillStyle = o.outline; c.fill(); c.lineWidth = 20; c.strokeStyle = o.outline; c.stroke();
        c.beginPath(); c.moveTo(hip[0] - 26, hip[1] - 82); c.lineTo(hip[0] + 26, hip[1] - 82); c.lineTo(hip[0] + 108, 1000); c.lineTo(hip[0] - 108, 1000); c.closePath(); c.fillStyle = o.mark.color; c.fill();
        stroke([[neck[0], neck[1] + 10], [hip[0], hip[1] - 90]], 30, o.mark.color2 || '#f1ede4');
        c.fillStyle = '#16120f'; c.beginPath(); c.arc(head[0], head[1] - 8, BONES.head + 3, Math.PI * 1.05, Math.PI * 1.95); c.fill();
        c.beginPath(); c.arc(head[0] - 52 * (f || 1), head[1] - 10, 24, 0, 7); c.fill(); }
      else if (o.mark.type === 'gat') {                                    // a wide black horsehair hat
        c.fillStyle = o.mark.color; c.fillRect(head[0] - 34, head[1] - BONES.head - 64, 68, 62); stroke([[head[0] - 110, head[1] - BONES.head + 2], [head[0] + 110, head[1] - BONES.head + 2]], 14, o.mark.color); }
      else if (o.mark.type === 'stache') {                                 // a shirt colour and a big moustache (and grey hair if color2)
        stroke([hip, neck], 34, o.mark.color);
        stroke([[head[0] - 34 + (f || 0) * 14, head[1] + 20], [head[0] + (f || 0) * 14, head[1] + 12], [head[0] + 34 + (f || 0) * 14, head[1] + 20]], 14, '#2a1f18');
        if (o.mark.color2) { c.fillStyle = o.mark.color2; c.beginPath(); c.arc(head[0], head[1] - 6, BONES.head + 4, Math.PI * 1.1, Math.PI * 1.9); c.fill(); } }
      else if (o.mark.type === 'terno') {                                  // a dark suit with sleeves, white shirt, red tie, a moustache (wet: darker + drips)
        const sc = o.mark.color; stroke([sh, ...AL], 30, sc); stroke([sh, ...AR], 30, sc); stroke([hip, neck], 52, sc);
        stroke([[neck[0] - 16, neck[1] + 6], [neck[0], neck[1] + 70], [neck[0] + 16, neck[1] + 6]], 12, '#f4f1ea');
        stroke([[neck[0], neck[1] + 16], [neck[0], neck[1] + 96]], 12, '#c8372d');
        stroke([[head[0] - 34 + (f || 0) * 14, head[1] + 20], [head[0] + (f || 0) * 14, head[1] + 12], [head[0] + 34 + (f || 0) * 14, head[1] + 20]], 14, '#2a1f18');
        if (o.mark.wet) { c.fillStyle = '#7fc4ff'; for (const [dx, dy] of [[-30, 40], [22, 90], [-12, 150], [30, 200]]) { c.beginPath(); c.arc(neck[0] + dx, neck[1] + dy, 7, 0, 7); c.fill(); } } }
      else if (o.mark.type === 'suit') {                                   // a dark suit, a red tie and a top hat
        stroke([hip, neck], 40, o.mark.color); stroke([[neck[0], neck[1] + 14], [neck[0], neck[1] + 80]], 12, '#c8372d');
        c.fillStyle = o.mark.color; c.fillRect(head[0] - 40, head[1] - BONES.head - 92, 80, 92); stroke([[head[0] - 78, head[1] - BONES.head + 2], [head[0] + 78, head[1] - BONES.head + 2]], 14, o.mark.color); }
      else if (o.mark.type === 'lia') {                                    // black chin-length bob with bangs, wine velvet jacket over a white t-shirt
        stroke([hip, neck], 40, o.mark.color); stroke([[neck[0], neck[1] + 12], [hip[0], hip[1] - 20]], 12, '#f1ede4');
        c.fillStyle = '#121014'; c.beginPath(); c.arc(head[0], head[1] - 4, BONES.head + 6, Math.PI, 0); c.fill();
        c.fillRect(head[0] - BONES.head - 6, head[1] - 4, 18, BONES.head + 10); c.fillRect(head[0] + BONES.head - 12, head[1] - 4, 18, BONES.head + 10);
        c.fillRect(head[0] - BONES.head + 4, head[1] - BONES.head - 2, (BONES.head - 4) * 2, 26); }
      else if (o.mark.type === 'didi') {                                   // Didi Analista: short-sleeve shirt, red tie, a crooked badge, a messy tuft
        const sc = o.mark.color || '#8fc3ea'; stroke([hip, neck], 46, sc); stroke([sh, AL[0]], 30, sc); stroke([sh, AR[0]], 30, sc);
        stroke([[neck[0], neck[1] + 14], [neck[0] + 4, neck[1] + 110]], 13, '#c8372d');
        c.save(); c.translate(neck[0] + 22 * (f || 1), neck[1] + 120); c.rotate(0.35); c.fillStyle = o.outline; c.fillRect(-21, -27, 42, 54); c.fillStyle = '#ffffff'; c.fillRect(-16, -22, 32, 44); c.fillStyle = '#2f6fd6'; c.fillRect(-16, -22, 32, 11); c.restore();
        c.fillStyle = '#3a2a1e'; c.beginPath(); c.arc(head[0], head[1] - 8, BONES.head + 4, Math.PI * 1.08, Math.PI * 1.92); c.fill();
        for (const [dx, h] of [[-22, 30], [2, 42], [24, 28]]) { c.beginPath(); c.moveTo(head[0] + dx - 14, head[1] - BONES.head + 6); c.lineTo(head[0] + dx + 6 * (f || 1), head[1] - BONES.head - h); c.lineTo(head[0] + dx + 14, head[1] - BONES.head + 6); c.fill(); } }
      else if (o.mark.type === 'coord') {                                  // the coordinator: grey blazer with sleeves, white shirt, blue tie, glasses, a receding hairline
        const sc = o.mark.color || '#5b6270'; stroke([sh, ...AL], 30, sc); stroke([sh, ...AR], 30, sc); stroke([hip, neck], 52, sc);
        stroke([[neck[0] - 16, neck[1] + 6], [neck[0], neck[1] + 70], [neck[0] + 16, neck[1] + 6]], 12, '#f4f1ea');
        stroke([[neck[0], neck[1] + 16], [neck[0], neck[1] + 100]], 12, '#2f5fb6');
        c.strokeStyle = '#5a4a3c'; c.lineWidth = 18; c.lineCap = 'round'; c.beginPath(); c.arc(head[0], head[1], BONES.head + 2, Math.PI * 1.02, Math.PI * 1.3); c.stroke(); c.beginPath(); c.arc(head[0], head[1], BONES.head + 2, Math.PI * 1.7, Math.PI * 1.98); c.stroke();
        o.glasses = true; }
      else if (o.mark.type === 'nando') {                                  // Nando: green polo, curly hair
        const sc = o.mark.color || '#3d9a5b'; stroke([hip, neck], 46, sc); stroke([sh, AL[0]], 30, sc); stroke([sh, AR[0]], 30, sc);
        stroke([[neck[0] - 14, neck[1] + 4], [neck[0], neck[1] + 26], [neck[0] + 14, neck[1] + 4]], 10, '#2b7a45');
        c.fillStyle = '#17110d'; for (const [dx, dy, r] of [[-40, -30, 24], [-14, -50, 26], [14, -52, 26], [40, -32, 24], [0, -30, 30]]) { c.beginPath(); c.arc(head[0] + dx, head[1] + dy, r, 0, 7); c.fill(); } }
      else if (o.mark.type === 'band') { stroke([[head[0] - BONES.head, head[1] - 18], [head[0] + BONES.head, head[1] - 18]], 16, o.mark.color); }
      else { stroke([hip, neck], 24, o.mark.color); }
    }
    if (o.eyes) {                                                           // dot eyes, no mouth
      c.fillStyle = o.eyeColor || o.outline; const ex = head[0] + (f === 0 ? 0 : f * 18), ey = head[1] - 6, r = p.mood === 'scared' ? 9 : 7;
      if (f === 0) { c.beginPath(); c.arc(ex - 18, ey, r, 0, 7); c.arc(ex + 18, ey, r, 0, 7); c.fill(); } else { c.beginPath(); c.arc(ex + f * 12, ey, r, 0, 7); c.fill(); }
      if (o.glasses) { c.strokeStyle = o.outline; c.lineWidth = 6;
        if (f === 0) { c.beginPath(); c.arc(ex - 20, ey, 17, 0, 7); c.moveTo(ex + 37, ey); c.arc(ex + 20, ey, 17, 0, 7); c.moveTo(ex - 3, ey); c.lineTo(ex + 3, ey); c.stroke(); }
        else { c.beginPath(); c.arc(ex + f * 12, ey, 17, 0, 7); c.moveTo(ex + f * 12 - f * 17, ey); c.lineTo(head[0] - f * 30, ey - 4); c.stroke(); } }
      if (p.mood === 'pain') { c.strokeStyle = o.outline; c.lineWidth = 6; c.beginPath(); const mx = head[0] + (f || 0) * 16; c.moveTo(mx - 16, head[1] + 26); for (let k = 1; k <= 4; k++) c.lineTo(mx - 16 + k * 8, head[1] + 26 + (k % 2 ? -6 : 0)); c.stroke(); }
      if (p.sweat) { c.fillStyle = '#7fc4ff'; for (const [dx, dy] of [[-62, -30], [60, -10]]) { c.beginPath(); c.moveTo(head[0] + dx, head[1] + dy - 16); c.quadraticCurveTo(head[0] + dx + 10, head[1] + dy + 4, head[0] + dx, head[1] + dy + 8); c.quadraticCurveTo(head[0] + dx - 10, head[1] + dy + 4, head[0] + dx, head[1] + dy - 16); c.fill(); } }
    }
    this.head = head; this.tex.needsUpdate = true; return this;
  }
  // the toon style (style: 'toon'): a big round head with real eyes, brows and a mouth, a capsule body in the shirt colour,
  // thin outlined limbs. Same skeleton (hips, legs) as the classic stickman, so seated heights and walks stay the same.
  // o: {shirt, pants, skin, hair: 'spiky'|'curly'|'bald'|'bob'|'none', hairColor, tie, badge, glasses, blazer, collar, hat}
  // p.mood: 'pain' | 'laugh' | 'smug' | 'shock' | 'angry' | 'sad' (default: a small smile); p.blink, p.look: [-1..1, -1..1]
  poseToon(p) {
    const c = this.cv.getContext('2d'), o = this.o, OL = o.outline;
    c.clearRect(0, 0, 512, 1024);
    const TH = 165, SH = 165, TO = 200, HR = 118, UP = 120, FO = 110;
    const hipY = 1024 - TH - SH - 14, hip = [256, hipY];
    const lean = p.lean || 0, f = p.facing ?? 1, fs = f || 1;
    const neck = [hip[0] + Math.sin(lean) * TO, hip[1] - Math.cos(lean) * TO];
    const tilt = lean + (p.headTilt || 0);
    const head = [neck[0] + Math.sin(tilt) * (HR - 30), neck[1] - Math.cos(tilt) * (HR - 30)];
    const limb = (root, a1, a2, l1, l2) => { const j = [root[0] + Math.sin(a1) * l1, root[1] + Math.cos(a1) * l1]; return [j, [j[0] + Math.sin(a1 + a2) * l2, j[1] + Math.cos(a1 + a2) * l2]]; };
    const shY = [neck[0] + Math.sin(lean) * -40, neck[1] + Math.cos(lean) * 40];
    const shL = [shY[0] - 44 * (f === 0 ? 1 : 0.4), shY[1]], shR = [shY[0] + 44 * (f === 0 ? 1 : 0.4), shY[1]];
    const aL = p.armL || [-0.16, 0.08], aR = p.armR || [0.16, -0.08];
    const legL = p.legL || [0.1, -0.05], legR = p.legR || [-0.1, 0.05];
    const AL = limb(shL, aL[0] + lean, aL[1], UP, FO), AR = limb(shR, aR[0] + lean, aR[1], UP, FO);
    const hipL = [hip[0] - 22, hip[1]], hipR = [hip[0] + 22, hip[1]];
    let LL, LR;
    if (p.feet) { const k1 = ik2(hipL, p.feet[0], TH, SH, -fs), k2 = ik2(hipR, p.feet[1], TH, SH, -fs); LL = [k1, p.feet[0]]; LR = [k2, p.feet[1]]; }
    else { LL = limb(hipL, legL[0], legL[1], TH, SH); LR = limb(hipR, legR[0], legR[1], TH, SH); }
    const stroke = (pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(...pts[0]); for (const q of pts.slice(1)) c.lineTo(...q); c.stroke(); };
    const shirt = o.shirt || '#e9e4da', skin = o.skin || '#fbf4ea', pants = o.pants || '#2b2f3a';
    // legs (pants), shoes
    for (const L of [LL, LR]) { stroke([L === LL ? hipL : hipR, ...L], 34, OL); stroke([L === LL ? hipL : hipR, ...L], 20, pants); c.fillStyle = OL; c.beginPath(); c.ellipse(L[1][0] + 10 * fs, L[1][1] + 2, 24, 13, 0, 0, 7); c.fill(); }
    // the back arm goes behind the body in profile
    const arm = (A, sh) => { stroke([sh, ...A], 30, OL); stroke([sh, ...A], 18, skin); stroke([sh, A[0]], 40, OL); stroke([sh, [lerp(sh[0], A[0][0], 0.65), lerp(sh[1], A[0][1], 0.65)]], 28, o.blazer || shirt);
      c.fillStyle = OL; c.beginPath(); c.arc(A[1][0], A[1][1], 17, 0, 7); c.fill(); c.fillStyle = skin; c.beginPath(); c.arc(A[1][0], A[1][1], 11, 0, 7); c.fill(); };
    const back = f === 1 ? [AL, shL] : f === -1 ? [AR, shR] : null, front = f === 1 ? [AR, shR] : f === -1 ? [AL, shL] : null;
    if (back) arm(...back);
    // the body: a capsule from the hips to the shoulders
    const bodyTop = [neck[0] + Math.sin(lean) * -16, neck[1] + Math.cos(lean) * 16], bodyBot = [hip[0] + Math.sin(lean) * -10, hip[1] + 18];
    stroke([bodyTop, bodyBot], 132, OL); stroke([bodyTop, bodyBot], 114, o.blazer || shirt);
    if (o.blazer) { c.fillStyle = shirt; c.beginPath(); c.moveTo(neck[0] - 26, neck[1] + 12); c.lineTo(neck[0] + 26, neck[1] + 12); c.lineTo(neck[0], neck[1] + 110); c.closePath(); c.fill(); stroke([[neck[0] - 30, neck[1] + 8], [neck[0], neck[1] + 112], [neck[0] + 30, neck[1] + 8]], 6, OL); }
    if (o.collar) { c.fillStyle = o.collar; for (const sgn of [-1, 1]) { c.beginPath(); c.moveTo(neck[0], neck[1] + 26); c.lineTo(neck[0] + sgn * 40, neck[1] + 6); c.lineTo(neck[0] + sgn * 30, neck[1] + 44); c.closePath(); c.fill(); } }
    if (o.tie) { c.fillStyle = o.tie; c.beginPath(); c.moveTo(neck[0] - 9, neck[1] + 24); c.lineTo(neck[0] + 9, neck[1] + 24); c.lineTo(neck[0] + 14, neck[1] + 120); c.lineTo(neck[0], neck[1] + 138); c.lineTo(neck[0] - 14, neck[1] + 120); c.closePath(); c.fill(); c.strokeStyle = OL; c.lineWidth = 4; c.stroke(); }
    if (o.badge) { c.save(); c.translate(neck[0] + 34 * fs, neck[1] + 110); c.rotate(0.32); c.fillStyle = OL; c.fillRect(-24, -30, 48, 60); c.fillStyle = '#ffffff'; c.fillRect(-19, -25, 38, 50); c.fillStyle = o.badge; c.fillRect(-19, -25, 38, 13); c.fillStyle = '#9aa2aa'; c.fillRect(-12, 0, 24, 4); c.fillRect(-12, 9, 18, 4); c.restore(); stroke([[neck[0] + 8 * fs, neck[1] + 20], [neck[0] + 30 * fs, neck[1] + 82]], 4, o.badge); }
    if (o.robe) { stroke([bodyTop, [bodyBot[0], bodyBot[1] + 120]], 150, OL); stroke([bodyTop, [bodyBot[0], bodyBot[1] + 120]], 132, o.robe); c.fillStyle = '#f4f1ea'; c.beginPath(); c.moveTo(neck[0] - 30, neck[1] + 10); c.lineTo(neck[0] + 30, neck[1] + 10); c.lineTo(neck[0], neck[1] + 60); c.closePath(); c.fill(); }
    if (front) arm(...front); else { arm(AL, shL); arm(AR, shR); }
    // the head
    c.fillStyle = OL; c.beginPath(); c.arc(head[0], head[1], HR + 9, 0, 7); c.fill();
    c.fillStyle = skin; c.beginPath(); c.arc(head[0], head[1], HR, 0, 7); c.fill();
    const hc = o.hairColor || '#3a2a1e'; c.fillStyle = hc;
    if (o.hair === 'spiky') { c.beginPath(); c.arc(head[0], head[1] - 4, HR + 4, Math.PI * 1.06, Math.PI * 1.94); c.closePath(); c.fill(); for (const [dx, h] of [[-58, 44], [-18, 66], [24, 58], [62, 40]]) { c.beginPath(); c.moveTo(head[0] + dx - 26, head[1] - HR + 30); c.lineTo(head[0] + dx + 12 * fs, head[1] - HR - h); c.lineTo(head[0] + dx + 26, head[1] - HR + 30); c.fill(); } }
    else if (o.hair === 'curly') { for (const [dx, dy, r] of [[-86, -46, 42], [-50, -92, 46], [0, -110, 48], [50, -92, 46], [86, -46, 42], [-30, -70, 50], [30, -70, 50]]) { c.beginPath(); c.arc(head[0] + dx, head[1] + dy, r, 0, 7); c.fill(); } }
    else if (o.hair === 'bald') { c.strokeStyle = hc; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.arc(head[0], head[1], HR - 6, Math.PI * 0.92, Math.PI * 1.18); c.stroke(); c.beginPath(); c.arc(head[0], head[1], HR - 6, Math.PI * 1.82, Math.PI * 2.08); c.stroke(); }
    else if (o.hair === 'bob') { c.beginPath(); c.arc(head[0], head[1] - 6, HR + 8, Math.PI * 0.95, Math.PI * 2.05); c.closePath(); c.fill(); c.fillRect(head[0] - HR - 8, head[1] - 10, 30, HR * 0.8); c.fillRect(head[0] + HR - 22, head[1] - 10, 30, HR * 0.8); }
    else if (o.hair === 'wig') { c.fillStyle = '#e9e6df'; for (const sgn of [-1, 1]) for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(head[0] + sgn * (HR - 4), head[1] - 40 + k * 40, 26, 0, 7); c.fill(); } c.beginPath(); c.arc(head[0], head[1] - 10, HR + 6, Math.PI * 1.05, Math.PI * 1.95); c.closePath(); c.fill(); }
    if (o.hat) { c.fillStyle = o.hat; c.fillRect(head[0] - 70, head[1] - HR - 60, 140, 70); c.fillRect(head[0] - 120, head[1] - HR + 4, 240, 20); }
    // the face
    const m = p.mood, lk = p.look || [0, 0], ex = head[0] + (f === 0 ? 0 : fs * 38), ey = head[1] + 4;
    const eyes = f === 0 ? [ex - 40, ex + 40] : [ex - 22, ex + 34];
    const er = m === 'shock' ? 30 : 25, pr = m === 'shock' ? 9 : 12;
    for (const x of eyes) {
      if (p.blink) { stroke([[x - 18, ey], [x + 18, ey]], 7, OL); continue; }
      if (m === 'laugh') { c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); c.arc(x, ey + 8, 16, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); continue; }
      c.fillStyle = '#ffffff'; c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.ellipse(x, ey, er * 0.85, er, 0, 0, 7); c.fill(); c.stroke();
      c.fillStyle = OL; c.beginPath(); c.arc(x + (f === 0 ? lk[0] * 8 : fs * 6) , ey + 2 + lk[1] * 6, pr, 0, 7); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x + (f === 0 ? lk[0] * 8 : fs * 6) - 4, ey - 3 + lk[1] * 6, 4, 0, 7); c.fill();
      if (m === 'smug') { c.fillStyle = skin; c.fillRect(x - 24, ey - er - 2, 48, er * 0.9); stroke([[x - 22, ey - er * 0.15], [x + 22, ey - er * 0.15]], 6, OL); }
    }
    if (o.glasses) { c.strokeStyle = OL; c.lineWidth = 5; for (const x of eyes) { c.beginPath(); c.roundRect(x - 36, ey - 30, 72, 60, 16); c.stroke(); } stroke([[eyes[0] + 36, ey - 4], [eyes[1] - 36, ey - 4]], 5, OL); }
    const by = ey - (m === 'shock' ? 50 : 42), bk = { pain: [0.35, -0.35], angry: [-0.4, 0.4], sad: [0.4, -0.4], smug: [0.15, -0.05], shock: [0, 0], laugh: [0, 0] }[m] || [0, 0];
    eyes.forEach((x, i) => { const s2 = i === 0 ? 1 : -1, tlt = (i === 0 ? bk[0] : bk[1]); stroke([[x - 20, by + tlt * 20 * s2], [x + 20, by - tlt * 20 * s2]], 9, OL); });
    const mx = f === 0 ? head[0] : head[0] + fs * 46, my = head[1] + 60;
    c.strokeStyle = OL; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath();
    if (m === 'pain') { c.moveTo(mx - 24, my); for (let k = 1; k <= 6; k++) c.lineTo(mx - 24 + k * 8, my + (k % 2 ? -7 : 0)); c.stroke(); }
    else if (m === 'laugh' || m === 'shock') { c.fillStyle = '#5a1c1c'; c.beginPath(); if (m === 'laugh') { c.moveTo(mx - 30, my - 8); c.quadraticCurveTo(mx, my + 46, mx + 30, my - 8); c.closePath(); } else c.ellipse(mx, my + 6, 14, 20, 0, 0, 7); c.fill(); c.stroke(); }
    else if (m === 'sad' || m === 'angry') { c.arc(mx, my + 18, 18, Math.PI * 1.2, Math.PI * 1.8); c.stroke(); }
    else if (m === 'smug') { c.moveTo(mx - 20, my + 2); c.quadraticCurveTo(mx + 6, my + 12, mx + 24, my - 8); c.stroke(); }
    else if (p.talk) { c.fillStyle = '#5a1c1c'; c.beginPath(); c.ellipse(mx, my + 4, 16, 6 + 12 * Math.abs(p.talk), 0, 0, 7); c.fill(); c.stroke(); }
    else { c.arc(mx, my - 8, 18, Math.PI * 0.25, Math.PI * 0.75); c.stroke(); }
    if (p.sweat) { c.fillStyle = '#7fc4ff'; c.strokeStyle = OL; c.lineWidth = 4; for (const [dx, dy] of [[-HR - 6, -40], [HR + 4, -20]]) { c.beginPath(); c.moveTo(head[0] + dx, head[1] + dy - 24); c.quadraticCurveTo(head[0] + dx + 15, head[1] + dy + 6, head[0] + dx, head[1] + dy + 12); c.quadraticCurveTo(head[0] + dx - 15, head[1] + dy + 6, head[0] + dx, head[1] + dy - 24); c.fill(); c.stroke(); } }
    this.head = head; this.tex.needsUpdate = true; return this;
  }
  // the head centre in world space (canvas head -> plane local -> world)
  headWorld() { const h = this.o.height, w = h * 0.5, hd = this.head || [256, 357]; this.mesh.updateMatrixWorld(true); return this.mesh.localToWorld(new THREE.Vector3((hd[0] - 256) / 512 * w, (1024 - hd[1]) / 1024 * h, 0)); }
  // a walk with planted feet: x0 world start, speed m/s; returns the world x to place the mesh, and poses the legs by IK
  walk(t, { speed = 0.9, stride = 0.55, facing = 1 } = {}) {
    const px = 512 / (this.o.height * 0.5);                                 // canvas px per metre
    const x = speed * t, ph = x / stride;                                   // step phase
    const foot = (k) => { const s = Math.floor(ph + k * 0.5), u = ph + k * 0.5 - s;   // u: 0..1 within this foot's cycle
      const stance = u < 0.5, plant = (s + 0.5) * stride - k * 0.5 * stride;
      const fx = stance ? plant : lerp(plant, plant + stride, ease((u - 0.5) * 2));
      const lift = stance ? 0 : Math.sin((u - 0.5) * 2 * Math.PI) * 40;
      return [256 + (fx - x) * px * facing, 1010 - lift]; };
    this.pose({ facing, feet: [foot(0), foot(1)], armL: [0.35 * Math.sin(ph * Math.PI), -0.3], armR: [-0.35 * Math.sin(ph * Math.PI), 0.3], lean: 0.05 * facing });
    return x * facing;
  }
}

// ---------- physics: simulate once at load, sample by time ----------
export function recordPhysics(build, duration, dt = 1 / 120) {
  const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -9.82, 0) });
  const bodies = build(world, CANNON); const frames = [];
  for (let t = 0; t <= duration + dt; t += dt) { frames.push(bodies.map(b => [b.position.x, b.position.y, b.position.z, b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w])); world.step(dt); }
  return t => frames[Math.min(frames.length - 1, Math.max(0, Math.round(t / dt)))];
}
export function applyPhysics(meshes, state) { meshes.forEach((m, i) => { const s = state[i]; m.position.set(s[0], s[1], s[2]); m.quaternion.set(s[3], s[4], s[5], s[6]); }); }

// ---------- the 2D overlay ----------
// on-screen labels (Portuguese by default for this channel)
export const LABELS = { day: 'DIA', rule: 'REGRA #', comment: 'COMENTE ABAIXO', follow: 'SIGA PARA A PARTE ' };
export const FONTS = ['700 70px Oswald', '700 40px "JetBrains Mono"', '700 120px Oswald'];
export async function loadFonts() { for (const f of FONTS) await document.fonts.load(f); }
function txt(c, s, x, y, font, fill, o = {}) {
  c.font = font; c.textAlign = o.align || 'center'; c.textBaseline = 'middle';
  if (o.stroke) { c.lineJoin = 'round'; c.lineWidth = o.stroke; c.strokeStyle = o.strokeColor || '#0b0c0f'; c.strokeText(s, x, y); }
  c.fillStyle = fill; c.fillText(s, x, y);
}
// the HUD, top-left, monospace: DAY n and a clock
export function hud(c, day, clock, k = 1) {
  c.save(); c.globalAlpha = k; c.fillStyle = 'rgba(8,9,12,0.62)'; c.beginPath(); c.roundRect(40, 120, 330, 108, 18); c.fill();
  txt(c, (LABELS.day ? LABELS.day + ' ' : '') + day, 70, 152, '700 34px "JetBrains Mono"', '#f3eee4', { align: 'left' });
  txt(c, clock, 70, 198, '700 40px "JetBrains Mono"', '#ff5a4f', { align: 'left' }); c.restore();
}
// captions: 1-3 words, chunky, the key word in an accent colour; words = [{w, key}] drawn centred at y
export function caption(c, words, y = 1310, accent = '#ffcc4d') {
  c.save(); c.font = '700 74px Oswald'; const parts = words.map(w => ({ ...w, s: w.w.toUpperCase() }));
  const sp = 22, widths = parts.map(p => c.measureText(p.s).width), total = widths.reduce((a, b) => a + b, 0) + sp * (parts.length - 1);
  let x = 540 - total / 2;
  parts.forEach((p, i) => { txt(c, p.s, x + widths[i] / 2, y, '700 74px Oswald', p.key ? (p.color || accent) : '#ffffff', { stroke: 12 }); x += widths[i] + sp; });
  c.restore();
}
// the rule sticker: tilted, a red tab "RULE #n" and a big condensed title; k = 0..1 pop
export function ruleSticker(c, n, title, k, y = 520) {
  if (k <= 0) return; c.save(); c.translate(540, y); c.rotate(-0.06); c.scale(0.6 + 0.4 * clamp(k, 0, 1.2), 0.6 + 0.4 * clamp(k, 0, 1.2));
  c.fillStyle = '#f4f0e6'; c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = 30; c.beginPath(); c.roundRect(-400, -120, 800, 250, 22); c.fill(); c.shadowBlur = 0;
  c.fillStyle = '#d93b30'; c.beginPath(); c.roundRect(-400, -120, 260, 70, [22, 0, 22, 0]); c.fill();
  txt(c, LABELS.rule + n, -270, -84, '700 44px Oswald', '#ffffff');
  const lines = Array.isArray(title) ? title : [title];
  lines.forEach((s, i) => txt(c, s.toUpperCase(), 0, 0 + i * 80 - (lines.length - 1) * 30 + 10, '700 72px Oswald', '#14161b'));
  c.restore();
}
// the end card: a question and two options, green and red, then COMMENT BELOW and FOLLOW FOR DAY n
export function endCard(c, t0, t, q, optA, optB, nextDay) {
  const k = clamp(spring(t - t0), 0, 1.15);
  c.save(); c.fillStyle = 'rgba(6,7,10,0.86)'; c.fillRect(0, 0, W, H);
  c.translate(540, 900); c.scale(0.85 + 0.15 * k, 0.85 + 0.15 * k); c.translate(-540, -900);
  (Array.isArray(q) ? q : [q]).forEach((s, i) => txt(c, s.toUpperCase(), 540, 560 + i * 110, '700 104px Oswald', '#ffffff', { stroke: 10 }));
  const opt = (s, y, col) => { c.fillStyle = col; c.beginPath(); c.roundRect(170, y - 70, 740, 140, 30); c.fill(); txt(c, s.toUpperCase(), 540, y, '700 64px Oswald', '#ffffff'); };
  opt(optA, 900, '#2e9e57'); opt(optB, 1080, '#c8372d');
  txt(c, LABELS.comment, 540, 1250, '700 56px Oswald', '#ffffff'); txt(c, LABELS.follow + nextDay, 540, 1330, '700 46px Oswald', '#ffcc4d');
  c.restore();
}
// a phone held in POV: a 2D screen with two stick thumbs; draw(c, x, y, w, h) fills the screen
export function phone(c, draw, k = 1) {
  c.save(); c.globalAlpha = k; const x = 260, y = 520, w = 560, h = 1060;
  c.fillStyle = '#0d0e12'; c.beginPath(); c.roundRect(x - 22, y - 22, w + 44, h + 44, 60); c.fill();
  c.save(); c.beginPath(); c.roundRect(x, y, w, h, 44); c.clip(); draw(c, x, y, w, h); c.restore();
  c.strokeStyle = '#15171c'; c.lineWidth = 44; c.lineCap = 'round'; c.beginPath(); c.moveTo(180, 1900); c.lineTo(300, 1500); c.moveTo(900, 1900); c.lineTo(780, 1520); c.stroke();
  c.strokeStyle = '#f1ede4'; c.lineWidth = 24; c.stroke(); c.restore();
}

// ---------- caption chunks, by meaning ----------
// Builds the caption chunks from TIMING (window.TIMING from voice.py): at most 3 words, broken at punctuation and before a
// phrase starts, never ending on a function word ("of", "the", "your"...). A time ("2:14 AM") or a number with its unit
// ("150 liters") stays together. Set window.CHUNKS to the result: render.py refuses a full render if a chunk ends badly.
// keyColor: {red: '#ff4b3e', ...}; each line's `key` ({word: 'red'}) colours that word.
// Portuguese function words: a caption chunk never ends on one of these
export const PT_FUNCTION = 'o os as um uma uns umas de do da dos das em no na nos nas num numa pra pro pras pros para por pelo pela pelos pelas com sem e ou mas nem que se seu sua seus suas meu minha meus minhas teu tua nosso nossa ao aos à às lhe me te não já até sobre entre quando onde como porque mais muito'.split(' ');
export const FUNCTION_WORDS = new Set("a an the to of at for from with by into onto under about after before until behind through and or but nor so if as than that this these those is are was were be been it its it's i i'm you you're they're he she we they me him her us them my your his our their who which what when where while because".split(' ').concat(PT_FUNCTION));
export const PARTICLES = new Set('in on up off out down back away over'.split(' '));
export function chunkCaptions(T, keyColor = { red: '#ff5a4f', yellow: '#ffcc4d', amber: '#ffcc4d', green: '#4fe08a', blue: '#5ab4ff' }) {
  const bare = s => String(s).toLowerCase().replace(/[^\p{L}0-9':]/gu, '');
  const DET = new Set("a an the my your his her their our its this that these those every each some no one two three o os as um uma meu minha seu sua o".split(' '));
  const isF = u => u.f;                                           // marked below: function words, and "in/on/up..." that start a phrase
  const out = [];
  T.lines.forEach((L, li) => {
    if (L.nocap) return;
    const keys = {}; for (const k in (L.key || {})) keys[bare(k)] = L.key[k];
    const raw = L.text.trim().split(/\s+/), same = raw.length === L.words.length, units = [];
    L.words.forEach((x, i) => {
      const brk = /[.,;!:?]$/.test(same ? raw[i] : x.w), d = String(x.w).replace(/[.,;!:?]+$/, ''), k = keys[bare(d)];
      const wd = { w: d, s: x.s, e: x.e, key: !!k, color: k ? (keyColor[k] || k) : undefined }, prev = units[units.length - 1];
      const glue = prev && prev.ws.length === 1 && ((/^(AM|PM)$/i.test(d) && /\d:\d\d$/.test(prev.ws[0].w)) ||
        (/^(liters?|litres?|days?|minutes?|hours?|seconds?|floors?|meters?|metres?|km|miles?|percent|%|litros?|dias?|minutos?|horas?|segundos?|andar|andares|metros?|anos?|vezes)$/i.test(d) && /^\d+([.,]\d+)?[ºª]?$/.test(prev.ws[0].w)));
      if (glue) { prev.ws.push(wd); prev.brk = brk; } else units.push({ ws: [wd], brk });
    });
    units.forEach((u, i) => { const b = bare(u.ws[0].w), nx = units[i + 1];
      u.f = u.ws.length === 1 && (FUNCTION_WORDS.has(b) || (PARTICLES.has(b) && !u.brk && !!nx && (DET.has(bare(nx.ws[0].w)) || /^\d/.test(nx.ws[0].w)))); });
    const segs = [[]]; for (const u of units) { segs[segs.length - 1].push(u); if (u.brk) segs.push([]); }
    for (const sg of segs) {
      let cur = [], n = 0;
      for (const u of sg) {
        if (n && n + u.ws.length > 3) {                          // break before the last phrase start, else after a content word
          let j = -1;
          if (!(isF(u) && !isF(cur[cur.length - 1]))) for (let k = cur.length - 1; k >= 1; k--) if (isF(cur[k]) && !isF(cur[k - 1])) { j = k; break; }
          if (j > 0) { out.push({ li, words: cur.slice(0, j).flatMap(x => x.ws) }); cur = cur.slice(j); }
          else if (!isF(cur[cur.length - 1])) { out.push({ li, words: cur.flatMap(x => x.ws) }); cur = []; }
          n = cur.reduce((a, x) => a + x.ws.length, 0);
        }
        cur.push(u); n += u.ws.length;
      }
      if (cur.length) out.push({ li, words: cur.flatMap(x => x.ws) });
    }
  });
  for (let i = out.length - 1; i > 0; i--) {                     // a lone particle ("snowed / in") joins the words before it
    const a = out[i - 1], b = out[i];
    if (b.words.length === 1 && PARTICLES.has(bare(b.words[0].w)) && a.li === b.li) { a.words.push(b.words[0]); out.splice(i, 1); }
  }
  out.forEach((c, i) => { c.s = c.words[0].s - 0.04; const nx = out[i + 1]; c.e = nx && nx.li === c.li ? nx.words[0].s - 0.04 : Math.min(T.lines[c.li].end + 0.3, nx ? nx.words[0].s - 0.06 : 1e9); });
  return out;
}
// draw the chunk for time t (call it last, on top of everything)
export function drawCaptions(c, chunks, t, y = 1310) { const ch = chunks.find(x => t >= x.s && t < x.e); if (ch) caption(c, ch.words, y); }
