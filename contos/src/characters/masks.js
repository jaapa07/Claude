import * as THREE from 'three';
import { rng, TAU } from '../timeline/util.js';

// Máscaras de Neo-Kagami: casca sobre o rosto com textura pintada em canvas (motivo, buracos dos olhos,
// rachaduras que brilham e as marcas que a máscara do Kaito ganha). As texturas são cacheadas por estado,
// então a mesma combinação sempre gera o mesmo quadro.
const W = 512, EYE = [[0.339, 0.53], [0.662, 0.53]];
const P0 = Math.PI / 2 - 1.15, PL = 2.3, T0 = 0.75, TL = 1.55;
const KINDS = {
  blank: { base: '#f3f0ea', ink: '#d8d2c6' },
  tiger: { base: '#f4f4f6', ink: '#16161c', accent: '#2a6ad8' },
  fox: { base: '#f6f1ea', ink: '#c8202a', accent: '#1a1a22' },
  goda: { base: '#c89a2a', ink: '#1a1208', accent: '#7a1a10' },
  guard: { base: '#5a6270', ink: '#1a1e26', accent: '#5ac8ff' },
  civ: { base: '#e8d0b0', ink: '#6a3a2a', accent: '#3a6a8a' },
  oni: { base: '#a8241e', ink: '#1a0a08', accent: '#f0d070' },
  hollow: { base: '#2a2228', ink: '#0a0608', accent: '#ff3020' },
};

function crackPaths(seed) {
  const r = rng(seed), paths = [];
  for (let k = 0; k < 7; k++) {
    let x = 0.2 + r() * 0.6, y = k < 3 ? 0.02 : 0.15 + r() * 0.7, a = Math.PI / 2 + (r() - 0.5) * 1.6; const pts = [[x, y]];
    for (let i = 0; i < 9; i++) { a += (r() - 0.5) * 1.1; x += Math.cos(a) * 0.06; y += Math.sin(a) * 0.06; pts.push([x, y]); }
    paths.push(pts);
  }
  return paths;
}
function paint(o) {
  const K = KINDS[o.kind] ?? KINDS.blank, c = document.createElement('canvas'), e = document.createElement('canvas'); c.width = c.height = e.width = e.height = W;
  const g = c.getContext('2d'), h = e.getContext('2d'), r = rng(o.seed ?? 3);
  g.fillStyle = K.base; g.fillRect(0, 0, W, W); h.fillStyle = '#000'; h.fillRect(0, 0, W, W);
  const grad = g.createRadialGradient(W / 2, W * 0.45, W * 0.1, W / 2, W * 0.5, W * 0.7); grad.addColorStop(0, 'rgba(255,255,255,0.18)'); grad.addColorStop(1, 'rgba(0,0,0,0.22)'); g.fillStyle = grad; g.fillRect(0, 0, W, W);
  g.lineCap = h.lineCap = 'round';
  const stroke = (ctx, col, w, pts) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x * W, y * W) : ctx.moveTo(x * W, y * W))); ctx.stroke(); };
  const fillPoly = (ctx, col, pts) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x * W, y * W) : ctx.moveTo(x * W, y * W))); ctx.closePath(); ctx.fill(); };
  if (o.kind === 'tiger') {
    for (const s of [1, -1]) for (let i = 0; i < 3; i++) { const x0 = 0.5 + s * (0.3 + i * 0.06); fillPoly(g, K.ink, [[x0, 0.62 + i * 0.07], [0.5 + s * 0.12, 0.66 + i * 0.05], [x0 - s * 0.02, 0.68 + i * 0.07]]); }
    for (let i = 0; i < 3; i++) fillPoly(g, K.ink, [[0.44 + i * 0.06, 0.04], [0.47 + i * 0.06, 0.24 - (i === 1 ? 0.06 : 0)], [0.5 + i * 0.06 - 0.02, 0.04]]);
    for (const [x, y] of EYE) { stroke(g, K.accent, 8, [[x - 0.09, y - 0.02], [x + 0.09, y - 0.07]]); }
  } else if (o.kind === 'fox') {
    for (const [x, y] of EYE) { fillPoly(g, K.ink, [[x - 0.1, y + 0.02], [x + 0.1, y - 0.08], [x + 0.06, y + 0.04]]); }
    fillPoly(g, K.ink, [[0.47, 0.1], [0.5, 0.3], [0.53, 0.1]]); for (const s of [1, -1]) stroke(g, K.ink, 7, [[0.5 + s * 0.1, 0.8], [0.5 + s * 0.3, 0.75]]);
  } else if (o.kind === 'goda') {
    for (const s of [1, -1]) { fillPoly(g, K.ink, [[0.5 + s * 0.05, 0.42], [0.5 + s * 0.32, 0.3], [0.5 + s * 0.3, 0.38]]); stroke(g, K.accent, 9, [[0.5 + s * 0.08, 0.86], [0.5 + s * 0.22, 0.7]]); }
    stroke(g, '#f8e2a0', 5, [[0.5, 0.05], [0.5, 0.34]]);
  } else if (o.kind === 'guard') {
    fillPoly(g, K.ink, [[0.18, 0.46], [0.82, 0.46], [0.8, 0.6], [0.2, 0.6]]); h.fillStyle = K.accent; h.fillRect(0.2 * W, 0.51 * W, 0.6 * W, 0.035 * W);
  } else if (o.kind === 'civ') {
    const ink = ['#6a3a2a', '#2a4a7a', '#7a2a5a', '#2a6a4a'][o.seed % 4]; for (const [x, y] of EYE) stroke(g, ink, 6, [[x - 0.08, y - 0.09], [x + 0.08, y - 0.09]]); stroke(g, ink, 5, [[0.42, 0.85], [0.5, 0.88], [0.58, 0.85]]);
  } else if (o.kind === 'oni') {
    for (const s of [1, -1]) fillPoly(g, K.ink, [[0.5 + s * 0.06, 0.4], [0.5 + s * 0.34, 0.28], [0.5 + s * 0.3, 0.42]]); fillPoly(g, K.accent, [[0.38, 0.84], [0.62, 0.84], [0.56, 0.92], [0.44, 0.92]]);
  } else if (o.kind === 'hollow') {
    for (const [x, y] of EYE) { h.fillStyle = K.accent; h.beginPath(); h.ellipse(x * W, y * W, 0.1 * W, 0.07 * W, 0, 0, TAU); h.fill(); }
  }
  // marcas do Kaito (cada uma brilha um pouco)
  const marks = o.marks ?? [];
  if (marks.includes('gold')) { stroke(g, '#d8a83a', 9, [[0.28, 0.64], [0.36, 0.75], [0.34, 0.86]]); stroke(h, '#ffc860', 9, [[0.28, 0.64], [0.36, 0.75], [0.34, 0.86]]); }
  if (marks.includes('wave')) { for (const off of [0, 0.05]) { const pts = []; for (let i = 0; i <= 12; i++) pts.push([0.3 + i * 0.033, 0.2 + off + Math.sin(i * 1.1) * 0.025]); stroke(g, '#3a8ad8', 6, pts); stroke(h, '#2a6ab8', 4, pts); } }
  if (marks.includes('tiger')) { for (const s of [1, -1]) for (let i = 0; i < 3; i++) { const x0 = 0.5 + s * (0.33 + i * 0.05); fillPoly(g, '#1a1a22', [[x0, 0.66 + i * 0.07], [0.5 + s * 0.18, 0.69 + i * 0.05], [x0 - s * 0.02, 0.71 + i * 0.07]]); } }
  if (marks.includes('fox')) { for (const [x, y] of EYE) { fillPoly(g, '#c8202a', [[x - 0.09, y + 0.05], [x + 0.09, y - 0.07], [x + 0.05, y + 0.06]]); } }
  if (marks.includes('crown')) { for (let i = -2; i <= 2; i++) { fillPoly(g, '#e8b84a', [[0.5 + i * 0.07 - 0.025, 0.14], [0.5 + i * 0.07, 0.02 + Math.abs(i) * 0.03], [0.5 + i * 0.07 + 0.025, 0.14]]); fillPoly(h, '#ffd070', [[0.5 + i * 0.07 - 0.025, 0.14], [0.5 + i * 0.07, 0.02 + Math.abs(i) * 0.03], [0.5 + i * 0.07 + 0.025, 0.14]]); } }
  if (marks.includes('scar')) { stroke(g, '#8a1a1a', 7, [[0.6, 0.3], [0.66, 0.42], [0.63, 0.47], [0.7, 0.58]]); stroke(h, '#ff2a1a', 6, [[0.6, 0.3], [0.66, 0.42], [0.63, 0.47], [0.7, 0.58]]); }
  // rachaduras: a fração "crack" dos caminhos aparece, escura no corpo e vermelha no brilho
  const ck = o.crack ?? 0;
  if (ck > 0) for (const [i, pts] of crackPaths(o.seed ?? 3).entries()) {
    const n = Math.floor(clamp01(ck * 7 - i) * pts.length); if (n < 2) continue; const sub = pts.slice(0, n);
    stroke(g, o.paintOver ? K.base : '#2a0a0a', 7, sub); stroke(h, '#ff2a14', 5, sub);
  }
  // olhos vazados
  for (const [x, y] of EYE) { g.fillStyle = 'rgba(20,14,18,0.55)'; g.beginPath(); g.ellipse(x * W, y * W, 0.092 * W, 0.064 * W, 0, 0, TAU); g.fill(); }
  g.fillStyle = '#07060a'; for (const [x, y] of EYE) { g.beginPath(); g.ellipse(x * W, y * W, 0.075 * W, 0.048 * W, 0, 0, TAU); g.fill(); }
  const tex = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  return { map: tex(c), emissiveMap: tex(e) };
}
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const CACHE = new Map();
function textures(o) { const key = JSON.stringify([o.kind, o.seed ?? 3, (o.marks ?? []).join(), Math.round((o.crack ?? 0) * 20), !!o.paintOver]); if (!CACHE.has(key)) CACHE.set(key, paint(o)); return CACHE.get(key); }

const SHELL = new THREE.SphereGeometry(0.215, 28, 18, P0, PL, T0, TL);
/** Máscara presa à cabeça do ator. opts: { kind, seed, marks, crack, paintOver, ears, horns } */
export function makeMask(actor, opts = {}) {
  const head = actor.j.head, root = new THREE.Group(); head.add(root);
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.32, metalness: 0.08, emissive: 0xffffff, emissiveIntensity: 1, alphaTest: 0.5, side: THREE.DoubleSide });
  const shell = new THREE.Mesh(SHELL, mat); shell.position.set(0, 0.165, 0.004); shell.scale.set(1.0, 1.04, 1.05); shell.castShadow = true; root.add(shell);
  const K = KINDS[opts.kind] ?? KINDS.blank, extraM = new THREE.MeshStandardMaterial({ color: new THREE.Color(K.base), roughness: 0.4, metalness: opts.kind === 'goda' ? 0.6 : 0.1 });
  if (opts.ears) for (const s of [1, -1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 4), extraM); e.position.set(0.11 * s, 0.38, 0.05); e.rotation.z = -0.35 * s; root.add(e); }
  if (opts.horns) for (const s of [1, -1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.22, 6), new THREE.MeshStandardMaterial({ color: 0x1a1208, roughness: 0.4 })); e.position.set(0.1 * s, 0.37, 0.1); e.rotation.set(-0.4, 0, -0.35 * s); root.add(e); }
  const glowEyes = [1, -1].map((s) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff3a1a, toneMapped: false })); m.position.set(0.078 * s, 0.176, 0.18); m.scale.set(1.3, 0.7, 0.5); m.visible = false; root.add(m); return m; });
  const state = { ...opts };
  const api = {
    root, shell, mat, glowEyes, state,
    /** atualiza o estado visual (só redesenha se mudar) */
    set(o = {}) { Object.assign(state, o); const t = textures(state); if (mat.map !== t.map) { mat.map = t.map; mat.emissiveMap = t.emissiveMap; mat.needsUpdate = true; } return api; },
    glow(k) { mat.emissiveIntensity = k; return api; },
    eyes(k, color = 0xff3a1a) { for (const e of glowEyes) { e.visible = k > 0.01; e.material.color.setHex(color).multiplyScalar(k); } return api; },
    /** 'face' no rosto · 'side' de lado na cabeça · 'up' na testa · 'off' escondida */
    wear(mode = 'face') {
      root.visible = mode !== 'off'; root.position.set(0, 0, 0); root.rotation.set(0, 0, 0);
      if (mode === 'side') { root.rotation.set(0, 1.25, 0.15); root.position.set(0.02, 0.03, -0.03); }
      if (mode === 'up') { root.rotation.set(-1.05, 0, 0); root.position.set(0, 0.06, -0.06); }
      return api;
    },
  };
  api.set(); api.wear('face'); api.glow(1);
  return api;
}

// Espírito (Kagetsu): fresnel aditivo azul com ruído que sobe.
const gv = /* glsl */`uniform float uTime; varying vec3 vN, vV, vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }`;
const gf = /* glsl */`precision highp float; uniform float uTime, uK; uniform vec3 uCol; varying vec3 vN, vV, vP;
  float h(vec3 p){ p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f); return mix(mix(mix(h(i), h(i+vec3(1,0,0)), f.x), mix(h(i+vec3(0,1,0)), h(i+vec3(1,1,0)), f.x), f.y), mix(mix(h(i+vec3(0,0,1)), h(i+vec3(1,0,1)), f.x), mix(h(i+vec3(0,1,1)), h(i+vec3(1,1,1)), f.x), f.y), f.z); }
  void main(){ float fr = 1.0 - abs(dot(normalize(vN), normalize(vV))); float n = n3(vP * 9.0 - vec3(0.0, uTime * 2.0, 0.0));
    float a = (0.1 + 0.85 * pow(fr, 1.8)) * (0.6 + 0.6 * n) * uK; gl_FragColor = vec4(uCol * a * 0.9, a); }`;
export function ghostMaterial(color = 0x58a8ff) {
  return new THREE.ShaderMaterial({ uniforms: { uTime: { value: 0 }, uK: { value: 1 }, uCol: { value: new THREE.Color(color) } }, vertexShader: gv, fragmentShader: gf, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
}

/** Máscara solta (na mão, no chão, num altar). Mesma pintura das máscaras usadas. */
export function makeMaskProp(opts = {}) {
  const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.32, metalness: 0.08, emissive: 0xffffff, emissiveIntensity: 0.3, alphaTest: 0.5, side: THREE.DoubleSide });
  const shell = new THREE.Mesh(SHELL, mat); shell.position.set(0, -0.165, 0); shell.castShadow = true; g.add(shell);
  const eyeM = new THREE.MeshBasicMaterial({ color: 0x5ab8ff, toneMapped: false, transparent: true, opacity: 0 });
  const eyes = EYE.map((_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), eyeM); m.position.set(0.078 * (i ? -1 : 1), 0.011, 0.19); m.scale.set(1.4, 0.8, 0.3); g.add(m); return m; });
  const state = { ...opts };
  const api = { group: g, mat, set(o = {}) { Object.assign(state, o); const t = textures(state); if (mat.map !== t.map) { mat.map = t.map; mat.emissiveMap = t.emissiveMap; mat.needsUpdate = true; } return api; },
    glow(k) { mat.emissiveIntensity = k; return api; }, eyes(k) { eyeM.opacity = k; for (const e of eyes) e.visible = k > 0.01; return api; } };
  return api.set().eyes(0);
}

/** cartaz de PROCURADO do Kaito (canvas) */
export function wantedTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 768; const g = c.getContext('2d');
  g.fillStyle = '#1a0204'; g.fillRect(0, 0, 512, 768); g.strokeStyle = '#ff2a1a'; g.lineWidth = 14; g.strokeRect(20, 20, 472, 728);
  g.fillStyle = '#ff3a24'; g.font = 'bold 84px sans-serif'; g.textAlign = 'center'; g.fillText('PROCURADO', 256, 130);
  g.fillStyle = '#f3f0ea'; g.beginPath(); g.ellipse(256, 380, 130, 165, 0, 0, TAU); g.fill();
  g.fillStyle = '#07060a'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(256 + s * 52, 370, 30, 19, 0, 0, TAU); g.fill(); }
  g.strokeStyle = '#d8a83a'; g.lineWidth = 9; g.beginPath(); g.moveTo(190, 420); g.lineTo(206, 452); g.lineTo(202, 480); g.stroke();
  g.fillStyle = '#ff3a24'; g.font = 'bold 92px sans-serif'; g.fillText('KAITO', 256, 650); g.font = 'bold 34px sans-serif'; g.fillStyle = '#ffb0a0'; g.fillText('CÚMPLICE DE DEVORADO', 256, 712);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

