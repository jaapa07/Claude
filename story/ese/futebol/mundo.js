// mundo.js: the sets of "E se o futebol acabasse?" — cartoon capsule people in small low-poly sets.
// Everything is a pure function of t (the film calls the step functions from seek).
import * as S from '../../engine/stage.js';
const { THREE, clamp, lerp, rng } = S;

const SKYF = `uniform vec3 topCol, horCol, sunCol, sunDir; uniform float sunAmt, stars; varying vec3 vP;
  float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  void main(){ vec3 d = normalize(vP); float h = d.y;
    vec3 col = mix(horCol, topCol, pow(clamp(h, 0.0, 1.0), 0.5)); if (h < 0.0) col = horCol * 0.5;
    float sd = max(dot(d, sunDir), 0.0); col += sunCol * sunAmt * (pow(sd, 10.0) * 0.3 + smoothstep(0.9993, 0.9997, sd) * 6.0);
    if (stars > 0.0 && h > 0.0) { vec3 p = d * 240.0; float r = h3(floor(p)); if (r > 0.997) col += vec3(0.9) * smoothstep(0.35, 0.0, length(fract(p) - 0.5)) * stars * 1.5; }
    gl_FragColor = vec4(col, 1.0); }`;

export const SKIN = ['#f1c9a0', '#d9a273', '#a8704a', '#7a4a2c', '#f3d2b5', '#c68a5e'];
export const JERSEY = ['#e53935', '#1e88e5', '#43a047', '#fdd835', '#ffffff', '#111111', '#8e24aa', '#fb8c00'];

function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const M = {}; const mat = (c, o = {}) => (M[c + JSON.stringify(o)] ||= new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? 0.6, metalness: o.m ?? 0, emissive: o.e || '#000', emissiveIntensity: o.ei ?? 1, transparent: !!o.op, opacity: o.op ?? 1 }));
const blobTex = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const blobM = new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false });

// ---------- a capsule person: body = jersey, round head, dot eyes, arms that move ----------
export function pill({ jersey = '#e53935', skin = '#f1c9a0', h = 1.0, num = null, suit = false, hair = null } = {}) {
  const g = new THREE.Group(); const s = h;
  const bodyM = suit ? mat('#23262e') : mat(jersey);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.3 * s, 0.45 * s, 6, 14), bodyM); body.position.y = 0.62 * s; g.add(body);
  if (suit) { const shirt = new THREE.Mesh(new THREE.PlaneGeometry(0.16 * s, 0.4 * s), mat('#f4f4f4')); shirt.position.set(0, 0.78 * s, 0.295 * s); g.add(shirt);
    const tie = new THREE.Mesh(new THREE.PlaneGeometry(0.06 * s, 0.32 * s), mat('#c62828')); tie.position.set(0, 0.76 * s, 0.3 * s); g.add(tie); }
  if (num != null) { const tx = canvasTex(128, 128, (c) => { c.fillStyle = '#fff'; c.font = '700 96px Oswald, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(num), 64, 70); });
    const n = new THREE.Mesh(new THREE.PlaneGeometry(0.26 * s, 0.26 * s), new THREE.MeshBasicMaterial({ map: tx, transparent: true })); n.position.set(0, 0.62 * s, 0.305 * s); g.add(n); }
  const head = new THREE.Group(); head.position.y = 1.22 * s; g.add(head);
  head.add(new THREE.Mesh(new THREE.SphereGeometry(0.25 * s, 20, 16), mat(skin, { r: 0.7 })));
  if (hair) { const hm = new THREE.Mesh(new THREE.SphereGeometry(0.262 * s, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.45), mat(hair)); head.add(hm); }
  const eyeM = new THREE.MeshBasicMaterial({ color: '#111' });
  const eyes = [];
  for (const x of [-0.085, 0.085]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.038 * s, 10, 8), eyeM); e.position.set(x * s, 0.04 * s, 0.235 * s); head.add(e); eyes.push(e); }
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.05 * s, 12, 8), new THREE.MeshBasicMaterial({ color: '#5a1414' })); mouth.position.set(0, -0.09 * s, 0.232 * s); mouth.scale.set(1.4, 0.25, 0.4); head.add(mouth);
  const arm = side => { const p = new THREE.Group(); p.position.set(side * 0.31 * s, 0.9 * s, 0); const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.075 * s, 0.38 * s, 4, 8), bodyM); a.position.y = -0.24 * s; p.add(a);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.085 * s, 10, 8), mat(skin, { r: 0.7 })); hand.position.y = -0.5 * s; p.add(hand); p.rotation.z = side * 0.18; g.add(p); return p; };
  const armL = arm(1), armR = arm(-1);
  for (const x of [-0.13, 0.13]) { const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.08 * s, 0.18 * s, 4, 8), mat('#2b2b33')); l.position.set(x * s, 0.13 * s, 0); g.add(l); }
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(0.9 * s, 0.9 * s).rotateX(-Math.PI / 2), blobM); blob.position.y = 0.01; g.add(blob);
  g.userData = { head, armL, armR, mouth, eyes, body, s };
  return g;
}
// poses: all take a time and an amount
export const P = {
  idle(p, t, ph = 0) { const u = p.userData; u.armL.rotation.set(0, 0, 0.18 + 0.04 * Math.sin(t * 2 + ph)); u.armR.rotation.set(0, 0, -0.18 - 0.04 * Math.sin(t * 2 + ph)); u.mouth.scale.y = 0.25; u.head.rotation.set(0, 0, 0); p.position.y = p.userData.y0 ?? p.position.y; },
  shout(p, t, ph = 0, k = 1) { const u = p.userData; const w = Math.sin(t * 9 + ph); u.armL.rotation.set(0, 0, lerp(0.18, 2.6 + 0.3 * w, k)); u.armR.rotation.set(0, 0, -lerp(0.18, 2.6 - 0.3 * w, k)); u.mouth.scale.y = lerp(0.25, 1.2 + 0.4 * Math.abs(w), k); u.head.rotation.z = 0.08 * w * k; },
  point(p, t, ph = 0) { const u = p.userData; u.armR.rotation.set(-1.4, 0, -0.2 + 0.15 * Math.sin(t * 8 + ph)); u.armL.rotation.set(0, 0, 0.5); u.mouth.scale.y = 0.9 + 0.4 * Math.abs(Math.sin(t * 10 + ph)); },
  cross(p) { const u = p.userData; u.armL.rotation.set(-1.2, 0, -0.9); u.armR.rotation.set(-1.2, 0, 0.9); u.mouth.scale.y = 0.2; },
  hop(p, t, ph = 0, amp = 0.15) { p.position.y = (p.userData.y0 ?? 0) + Math.abs(Math.sin(t * 7 + ph)) * amp; }
};

export function buildWorld(stage) {
  const { scene } = stage; const sets = stage.sets;
  const add = n => { const g = new THREE.Group(); scene.add(g); sets[n] = g; return g; };
  const U = { topCol: { value: new THREE.Color('#2a6ad0') }, horCol: { value: new THREE.Color('#bfe0ff') }, sunCol: { value: new THREE.Color('#fff2c4') }, sunDir: { value: new THREE.Vector3(0.4, 0.5, -1).normalize() }, sunAmt: { value: 1 }, stars: { value: 0 } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(260, 32, 16), new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: SKYF }));
  sky.renderOrder = -10; scene.add(sky);
  const R = rng(5);
  const people = [];
  const person = (parent, o, x, z, ry = 0) => { const p = pill(Object.assign({ jersey: JERSEY[Math.floor(R() * JERSEY.length)], skin: SKIN[Math.floor(R() * SKIN.length)] }, o)); p.position.set(x, o.y || 0, z); p.userData.y0 = o.y || 0; p.rotation.y = ry; parent.add(p); people.push(p); return p; };
  const sun = new THREE.DirectionalLight('#fff1d6', 2.2); sun.position.set(20, 30, 15); scene.add(sun);
  const hemi = new THREE.HemisphereLight('#cfe6ff', '#5a4a3a', 1.0); scene.add(hemi);

  // ---------- stadium: bowl of seats, crowd, floodlights, pitch ----------
  const stadium = add('stadium');
  const pitchTex = canvasTex(1024, 1536, (g, w, h) => { for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#2f8f3a' : '#37a043'; g.fillRect(0, i * h / 12, w, h / 12); }
    g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 8; g.strokeRect(40, 40, w - 80, h - 80); g.beginPath(); g.moveTo(40, h / 2); g.lineTo(w - 40, h / 2); g.stroke(); g.beginPath(); g.arc(w / 2, h / 2, 120, 0, Math.PI * 2); g.stroke();
    g.strokeRect(w / 2 - 220, 40, 440, 220); g.strokeRect(w / 2 - 220, h - 260, 440, 220); });
  const pitch = new THREE.Mesh(new THREE.PlaneGeometry(68, 102).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: pitchTex, roughness: 0.9 })); stadium.add(pitch);
  const ring = new THREE.Mesh(new THREE.PlaneGeometry(110, 150).rotateX(-Math.PI / 2), mat('#2a5d2f')); ring.position.y = -0.02; stadium.add(ring);
  const seatPts = []; const tiers = 16;
  for (let k = 0; k < tiers; k++) { const rx = 46 + k * 2.2, rz = 64 + k * 2.2, y = 1 + k * 1.4; const n = Math.round(260 + k * 14);
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; seatPts.push([Math.cos(a) * rx, y, Math.sin(a) * rz, a]); } }
  const crowd = new THREE.InstancedMesh(new THREE.BoxGeometry(1.0, 1.1, 0.6), new THREE.MeshStandardMaterial({ roughness: 0.8 }), seatPts.length);
  const dm = new THREE.Object3D(), cc = new THREE.Color();
  seatPts.forEach(([x, y, z, a], i) => { dm.position.set(x, y + 0.5, z); dm.rotation.y = -a + Math.PI / 2; dm.updateMatrix(); crowd.setMatrixAt(i, dm.matrix); cc.set(Math.sin(a * 2) > 0 ? (R() < 0.75 ? '#e53935' : '#ffffff') : (R() < 0.75 ? '#1e88e5' : '#ffffff')); cc.multiplyScalar(0.7 + R() * 0.4); crowd.setColorAt(i, cc); });
  stadium.add(crowd);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(84, 80, 26, 64, 1, true), mat('#3a3f4a', { r: 0.9 })); bowl.scale.z = 1.32; bowl.position.y = 12; bowl.material.side = THREE.BackSide; stadium.add(bowl);
  const roof = new THREE.Mesh(new THREE.TorusGeometry(80, 3, 6, 64), mat('#d8dde6')); roof.rotation.x = Math.PI / 2; roof.scale.y = 1.32; roof.position.y = 26; stadium.add(roof);
  const flood = []; const glowTex = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,240,1)'); gr.addColorStop(0.3, 'rgba(255,250,220,0.5)'); gr.addColorStop(1, 'rgba(255,250,220,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
  [[-60, -80], [60, -80], [-60, 80], [60, 80]].forEach(([x, z]) => { const tw = S.box(1.2, 40, 1.2, '#4a4f5a', x, 0, z); stadium.add(tw);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(8, 4, 0.5), new THREE.MeshBasicMaterial({ color: '#fffbe8' })); panel.position.set(x, 42, z); panel.lookAt(0, 0, 0); stadium.add(panel);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); gl.scale.set(30, 30, 1); gl.position.set(x, 42, z); stadium.add(gl);
    const L = new THREE.SpotLight('#fff6e0', 9000, 220, 0.6, 0.6, 1.6); L.position.set(x, 42, z); L.target.position.set(0, 0, 0); stadium.add(L, L.target); flood.push({ panel, gl, L }); });
  const goals = [];
  for (const z of [-50, 50]) { const gp = new THREE.Group(); const wm = mat('#ffffff'); gp.add(S.box(0.25, 2.44, 0.25, '#fff', -3.66, 0, 0), S.box(0.25, 2.44, 0.25, '#fff', 3.66, 0, 0), S.box(7.6, 0.25, 0.25, '#fff', 0, 2.44, 0)); gp.position.z = z; stadium.add(gp); goals.push(gp); }
  const players = []; for (let i = 0; i < 10; i++) { const p = person(stadium, { h: 1.9, jersey: i < 5 ? '#e53935' : '#1e88e5', num: 2 + i }, (R() - 0.5) * 40, (R() - 0.5) * 60, R() * 6); players.push(p); }
  const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.4, 1), new THREE.MeshStandardMaterial({ color: '#fff', flatShading: true, roughness: 0.5 })); ball.position.set(0, 0.4, 0); stadium.add(ball);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(60, 10), new THREE.MeshBasicMaterial({ map: canvasTex(1536, 256, (g, w, h) => { g.fillStyle = '#ff2d78'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '700 170px Oswald, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ARENA SHOPPING', w / 2, h / 2 + 8); }) }));
  sign.position.set(0, 34, -82); stadium.add(sign);
  const shops = new THREE.Group(); stadium.add(shops);
  const shopCols = ['#ff7043', '#29b6f6', '#ab47bc', '#ffca28', '#66bb6a', '#ec407a'];
  for (let i = 0; i < 12; i++) { const x = -27 + (i % 6) * 10.8, z = i < 6 ? -30 : 30; const b = S.box(9, 5, 7, shopCols[i % 6], x, 0, z); shops.add(b);
    const aw = S.box(9.4, 0.4, 1.6, '#ffffff', x, 5, z + (z < 0 ? 4 : -4)); shops.add(aw); }
  const shoppers = []; for (let i = 0; i < 18; i++) { const p = person(shops, { h: 1.8 }, (R() - 0.5) * 50, (R() - 0.5) * 36, R() * 6); const bag = S.box(0.35, 0.45, 0.15, shopCols[i % 6], 0.42, 0.25, 0); p.add(bag); shoppers.push(p); }

  // ---------- living room: a sofa full of coaches; then the endless field of sofas ----------
  const room = add('room');
  room.add(S.box(12, 0.1, 10, '#8a6a4a', 0, -0.1, 0), S.box(12, 4, 0.2, '#cfc4b0', 0, 0, -5), S.box(0.2, 4, 10, '#c3b7a2', -6, 0, 0), S.box(0.2, 4, 10, '#c3b7a2', 6, 0, 0));
  room.add(S.box(3.2, 0.9, 0.6, '#3a2f28', 0, 0, -4.2));
  const tv = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.7, 0.12), new THREE.MeshStandardMaterial({ color: '#0d1a12', emissive: '#2f9a45', emissiveIntensity: 0.9 })); tv.position.set(0, 1.9, -4.2); room.add(tv);
  const tvL = new THREE.PointLight('#7ff0a0', 18, 9, 1.5); tvL.position.set(0, 1.9, -3.2); room.add(tvL);
  const lamp = new THREE.PointLight('#ffd7a0', 40, 16, 1.2); lamp.position.set(-2, 3.2, -1.5); room.add(lamp);
  function sofa(parent, x, z, w = 4.6) { const g = new THREE.Group(); g.add(S.box(w, 0.55, 1.1, '#7a3b3b', 0, 0, 0), S.box(w, 0.9, 0.3, '#6a3030', 0, 0.4, -0.45), S.box(0.3, 0.75, 1.1, '#6a3030', -w / 2, 0, 0), S.box(0.3, 0.75, 1.1, '#6a3030', w / 2, 0, 0)); g.position.set(x, 0, z); parent.add(g); return g; }
  sofa(room, 0, 1.2).rotation.y = Math.PI;
  const coaches = [];
  for (let i = 0; i < 7; i++) { const p = person(room, { h: 0.82, y: 0.35, hair: i % 3 ? '#2a1d15' : null }, -1.9 + i * 0.63, 1.25 + (i % 2) * 0.12, Math.PI); coaches.push(p);
    const clip = new THREE.Group(); clip.add(S.box(0.28, 0.36, 0.03, '#8a5a2a', 0, 0, 0), S.box(0.24, 0.3, 0.035, '#ffffff', 0, 0.02, 0)); clip.position.set(-0.33, -0.48, 0.1); clip.rotation.x = -0.5; p.userData.armR.add(clip); }
  const field = add('field');
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), mat('#4f8a3c', { r: 1 })); field.add(grass);
  { const n = 900, sofaG = new THREE.BoxGeometry(4.6, 0.9, 1.2).translate(0, 0.45, 0), headG = new THREE.SphereGeometry(0.22, 10, 8), bodyG = new THREE.CapsuleGeometry(0.26, 0.4, 4, 8);
    const sofas = new THREE.InstancedMesh(sofaG, mat('#7a3b3b'), n), bodies = new THREE.InstancedMesh(bodyG, new THREE.MeshStandardMaterial({ roughness: 0.6 }), n * 5), heads = new THREE.InstancedMesh(headG, new THREE.MeshStandardMaterial({ roughness: 0.7 }), n * 5);
    let k = 0; for (let i = 0; i < n; i++) { const x = (i % 30 - 15) * 6.5, z = -Math.floor(i / 30) * 4 + 6; dm.position.set(x, 0, z); dm.rotation.set(0, 0, 0); dm.scale.set(1, 1, 1); dm.updateMatrix(); sofas.setMatrixAt(i, dm.matrix);
      for (let j = 0; j < 5; j++, k++) { dm.position.set(x - 1.8 + j * 0.9, 0.95, z + 0.1); dm.updateMatrix(); bodies.setMatrixAt(k, dm.matrix); bodies.setColorAt(k, cc.set(JERSEY[(i * 5 + j) % JERSEY.length]));
        dm.position.y = 1.62; dm.updateMatrix(); heads.setMatrixAt(k, dm.matrix); heads.setColorAt(k, cc.set(SKIN[(i + j * 3) % SKIN.length])); } }
    field.add(sofas, bodies, heads); }

  // ---------- street: houses, a balcony with a man and his plant, a tumbleweed ----------
  const street = add('street');
  street.add(S.box(200, 0.05, 12, '#55585e', 0, -0.05, 0), S.box(200, 0.15, 4, '#b9b1a3', 0, 0, -8), S.box(200, 0.15, 4, '#b9b1a3', 0, 0, 8));
  const houseCols = ['#f2b84b', '#e57373', '#7fb3d5', '#a5d6a7', '#ce93d8', '#ffcc80', '#90caf9', '#f48fb1'];
  for (let i = 0; i < 16; i++) { const x = -40 + i * 5.4, h = 4 + (i * 37 % 5) * 0.8; const hc = houseCols[i % 8]; street.add(S.box(5.2, h, 6, hc, x, 0, -13));
    street.add(S.box(1.1, 2.0, 0.1, '#5a3a2a', x - 1, 0, -9.95)); street.add(S.box(1.4, 1.1, 0.1, '#bfe3ff', x + 1.2, 1.4, -9.95));
    const rf = new THREE.Mesh(new THREE.ConeGeometry(4.2, 1.6, 4), mat('#a0522d')); rf.rotation.y = Math.PI / 4; rf.scale.set(1, 1, 1.15); rf.position.set(x, h + 0.8, -13); street.add(rf); }
  const balcony = new THREE.Group(); balcony.position.set(2.6, 3.4, -9.6); street.add(balcony);
  balcony.add(S.box(3.2, 0.15, 1.4, '#ddd', 0, 0, 0.6)); for (let i = 0; i < 9; i++) balcony.add(S.box(0.06, 0.9, 0.06, '#eee', -1.5 + i * 0.375, 0.15, 1.25)); balcony.add(S.box(3.2, 0.08, 0.08, '#eee', 0, 1.05, 1.25));
  const neighbor = person(balcony, { h: 0.95, y: 0.15, jersey: '#ffffff', hair: '#555' }, -0.5, 0.5, 0.5);
  const pot = new THREE.Group(); pot.add(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.35, 12).translate(0, 0.175, 0), mat('#b5562a')));
  for (let i = 0; i < 7; i++) { const lf = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), mat('#3fa34d')); lf.scale.set(0.6, 1.6, 0.3); lf.position.set(Math.cos(i) * 0.12, 0.6, Math.sin(i) * 0.12); lf.rotation.set(Math.sin(i) * 0.6, i, Math.cos(i) * 0.6); pot.add(lf); }
  pot.position.set(0.8, 0.15, 0.6); balcony.add(pot);
  const tumble = new THREE.Mesh(new THREE.IcosahedronGeometry(0.6, 1), new THREE.MeshBasicMaterial({ color: '#a07a4a', wireframe: true })); street.add(tumble);
  const kids = [], adults = [];
  const flip = []; for (const x of [-2.6, 2.6]) { const f = S.box(0.22, 0.06, 0.5, '#2a7de1', x, 0, 2.5); street.add(f); flip.push(f); }
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 16), mat('#e53935', { m: 0.6, r: 0.3 })); street.add(cap);
  for (let i = 0; i < 4; i++) kids.push(person(street, { h: 0.7 }, -1.5 + i, 3 + (i % 2) * 0.6, 0));
  for (let i = 0; i < 9; i++) adults.push(person(street, { h: 1.0, hair: i % 2 ? '#222' : null }, -6 + i * 1.5, 6.4 + (i % 3) * 0.6, (i - 4) * -0.08));
  const uncle = person(street, { h: 1.05, jersey: '#fdd835', hair: '#bbb' }, 5.2, 7.2, -0.4);

  // ---------- supermarket aisle, a player who falls without contact ----------
  const market = add('market');
  market.add(S.box(16, 0.05, 40, '#e9ecef', 0, -0.05, -10), S.box(16, 0.1, 40, '#f8f9fa', 0, 4.5, -10));
  const prodCols = ['#e53935', '#fdd835', '#1e88e5', '#43a047', '#fb8c00', '#8e24aa', '#ffffff', '#795548'];
  for (const sx of [-3.2, 3.2]) { market.add(S.box(1.4, 3, 36, '#cfd4da', sx, 0, -10));
    const n = 3 * 60; const prods = new THREE.InstancedMesh(new THREE.BoxGeometry(0.3, 0.42, 0.25), new THREE.MeshStandardMaterial({ roughness: 0.5 }), n);
    for (let i = 0; i < n; i++) { const lvl = i % 3, j = Math.floor(i / 3); dm.position.set(sx + (sx < 0 ? 0.75 : -0.75), 0.5 + lvl * 0.95, -27 + j * 0.58); dm.rotation.set(0, 0, 0); dm.scale.set(1, 0.8 + (i * 13 % 5) * 0.1, 1); dm.updateMatrix(); prods.setMatrixAt(i, dm.matrix); prods.setColorAt(i, cc.set(prodCols[(i * 7) % 8])); }
    market.add(prods); }
  for (let z = 4; z > -26; z -= 6) { const L = S.box(0.4, 0.06, 3, '#ffffff', 0, 4.4, z); L.material = new THREE.MeshBasicMaterial({ color: '#ffffff' }); market.add(L); }
  const marketL = new THREE.PointLight('#ffffff', 12, 30, 1.2); marketL.position.set(0, 4, -4); market.add(marketL);
  const star = person(market, { h: 1.0, jersey: '#fdd835', num: 10, hair: '#111' }, 0, -2, 0);
  const clerk = person(market, { h: 0.95, jersey: '#2e7d32' }, 1.5, -5, -0.5);
  const cart = new THREE.Group(); cart.add(new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.9), new THREE.MeshBasicMaterial({ color: '#9aa3ad', wireframe: true }))); cart.children[0].position.y = 0.75; cart.position.set(-1.2, 0, -2.6); market.add(cart);

  // ---------- plenary: suits arguing, a giant VAR screen ----------
  const plen = add('plenary');
  plen.add(S.box(40, 0.05, 30, '#2a2f6a', 0, -0.05, 0), S.box(40, 14, 0.3, '#5a3a2a', 0, 0, -10));
  const screenTex = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#0a0f1a'; g.fillRect(0, 0, w, h); });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(9, 4.5), new THREE.MeshBasicMaterial({ map: screenTex })); screen.position.set(0, 6.2, -9.8); plen.add(screen);
  const suits = [];
  for (let r = 0; r < 4; r++) { const n = 9 + r * 2, rad = 5 + r * 1.6; for (let i = 0; i < n; i++) { const a = Math.PI * (0.15 + 0.7 * i / (n - 1)); const p = person(plen, { h: 0.95, suit: true, y: r * 0.5, hair: R() < 0.5 ? '#333' : '#999' }, Math.cos(a) * rad, 4 - Math.sin(a) * rad * 0.2 + r * 1.4, Math.PI); suits.push(p); }
    plen.add(S.box(2 * (5 + r * 1.6) + 2, 0.5 * r + 0.01, 1.2, '#7a4a30', 0, 0, 4 + r * 1.4)); }
  const plenL = new THREE.PointLight('#ffe6c0', 40, 40, 1.2); plenL.position.set(0, 8, -4); plen.add(plenL);

  // ---------- office: two desks, an awkward conversation ----------
  const office = add('office');
  office.add(S.box(14, 0.05, 12, '#9aa3ad', 0, -0.05, 0), S.box(14, 4, 0.2, '#e8ecef', 0, 0, -4));
  for (const x of [-1.6, 1.6]) { office.add(S.box(2.2, 0.08, 1.1, '#d7ccc8', x, 0.75, -1.2), S.box(0.08, 0.75, 1.0, '#8d8d8d', x - 1, 0, -1.2), S.box(0.08, 0.75, 1.0, '#8d8d8d', x + 1, 0, -1.2));
    const mon = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.55, 0.05), new THREE.MeshStandardMaterial({ color: '#111', emissive: '#4a90e2', emissiveIntensity: 0.5 })); mon.position.set(x, 1.15, -1.5); office.add(mon); }
  office.add(S.box(0.5, 1.6, 0.5, '#26a69a', 4.5, 0, -3), S.box(1.2, 1.9, 0.6, '#ffffff', -4.5, 0, -3.6));
  const coA = person(office, { h: 1.0, jersey: '#5c6bc0' }, -0.7, 0.3, 0.9), coB = person(office, { h: 1.0, jersey: '#ef6c00', hair: '#3b2a20' }, 0.7, 0.3, -0.9);
  const offL = new THREE.PointLight('#ffffff', 10, 20, 1.2); offL.position.set(0, 3.5, 1); office.add(offL);

  // ---------- pool: a top hat (a "cartola") relaxing among floating money ----------
  const pool = add('pool');
  pool.add(S.box(30, 0.05, 30, '#f0e2c8', 0, -0.06, 0));
  const water = new THREE.Mesh(new THREE.PlaneGeometry(12, 8).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#29b6f6', roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.9 })); water.position.y = 0.02; pool.add(water);
  const boss = person(pool, { h: 1.0, suit: true, hair: '#888' }, 0, -0.55, 0);
  const hat = new THREE.Group(); hat.add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.36, 20).translate(0, 0.2, 0), mat('#111', { r: 0.3 })), new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 24), mat('#111', { r: 0.3 })), new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.06, 20).translate(0, 0.06, 0), mat('#c62828')));
  hat.position.y = 0.2; boss.userData.head.add(hat);
  const glasses = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, 0.02), new THREE.MeshBasicMaterial({ color: '#000' })); glasses.position.set(0, 0.05, 0.245); boss.userData.head.add(glasses);
  const floatie = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.16, 10, 24), mat('#ff5252')); floatie.rotation.x = Math.PI / 2; floatie.position.y = 0.55; boss.add(floatie);
  const billTex = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#7cc47a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2e6b2d'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#2e6b2d'; g.font = '700 70px Oswald, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('R$', w / 2, h / 2 + 4); });
  const bills = []; for (let i = 0; i < 40; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), new THREE.MeshStandardMaterial({ map: billTex, side: THREE.DoubleSide })); b.userData = { x: (R() - 0.5) * 10, z: (R() - 0.5) * 6, h: R() * 5, ph: R() * 6 }; pool.add(b); bills.push(b); }
  for (const x of [-7, 7]) { const tr = S.box(0.4, 4, 0.4, '#8d6e63', x, 0, -5); pool.add(tr); for (let i = 0; i < 6; i++) { const lf = new THREE.Mesh(new THREE.ConeGeometry(0.4, 2.5, 3), mat('#2e7d32')); lf.scale.z = 0.2; const a = i / 6 * Math.PI * 2; lf.position.set(x + Math.cos(a) * 0.9, 3.8, -5 + Math.sin(a) * 0.9); lf.rotation.set(Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2); pool.add(lf); } }

  // ---------- bedroom: the 800-reais jersey as pajamas ----------
  const bed = add('bed');
  bed.add(S.box(12, 0.05, 10, '#6d4c41', 0, -0.05, 0), S.box(12, 4, 0.2, '#3949ab', 0, 0, -3), S.box(2.4, 0.5, 3.4, '#5d4037', 0, 0, -1), S.box(2.2, 0.25, 3.2, '#eceff1', 0, 0.5, -1), S.box(1.4, 0.2, 0.6, '#ffffff', 0, 0.75, -2.3));
  const blanket = S.box(2.26, 0.2, 2.0, '#e53935', 0, 0.72, -0.4); bed.add(blanket);
  const sleeper = person(bed, { h: 0.95, jersey: '#e53935', num: 10 }, 0, 0.82, -1.15); sleeper.rotation.x = -Math.PI / 2; sleeper.position.y = 0.88; sleeper.position.z = -0.95; sleeper.userData.y0 = 0.88;
  sleeper.userData.eyes.forEach(e => e.scale.set(1.3, 0.25, 1));
  const nightL = new THREE.PointLight('#9fb6ff', 14, 10, 1.4); nightL.position.set(2, 3, 1); bed.add(nightL);

  function use(name, mode = 'day') {
    for (const k in sets) sets[k].visible = k === name;
    const outdoor = ['stadium', 'field', 'street', 'pool'].includes(name); sky.visible = outdoor;
    const sk = { day: ['#2a6ad0', '#cfe8ff', 1, 0, '#fff1d6', 2.2, 1.0], night: ['#020510', '#0a1530', 0, 1, '#6a7ab0', 0.15, 0.25], sunset: ['#3a3f8f', '#ff9a5a', 1, 0, '#ffb070', 1.6, 0.8], dusk: ['#141a3a', '#d06a4a', 0.4, 0.4, '#ff9060', 0.7, 0.45] }[mode];
    U.topCol.value.set(sk[0]); U.horCol.value.set(sk[1]); U.sunAmt.value = sk[2]; U.stars.value = sk[3]; sun.color.set(sk[4]); sun.intensity = outdoor ? sk[5] : 0.35; hemi.intensity = outdoor ? sk[6] : 0.55;
    U.sunDir.value.set(...(mode === 'sunset' || mode === 'dusk' ? [0.2, 0.06, -1] : [0.4, 0.5, -1])).normalize();
    if (mode === 'sunset' || mode === 'dusk') sun.position.set(10, 6, -40); else sun.position.set(20, 30, 15);
  }
  const screenDraw = (txt, sub, col = '#4fc3f7') => { const cv = screenTex.image, g = cv.getContext('2d'); g.fillStyle = '#0a0f1a'; g.fillRect(0, 0, 1024, 512); g.fillStyle = col; g.font = '700 200px Oswald, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 512, 200); g.fillStyle = '#fff'; g.font = '700 110px "JetBrains Mono", monospace'; g.fillText(sub, 512, 400); screenTex.needsUpdate = true; };

  return { U, use, sky, flood, players, ball, sign, shops, shoppers, crowd, coaches, neighbor, pot, tumble, kids, adults, uncle, flip, cap, star, clerk, cart, suits, screenDraw, coA, coB, boss, bills, water, sleeper, people, goals, pitch, tv };
}
