// mundo.js: the sets of "E se o Sol sumisse?" — everything is a pure function of t.
// sky dome + ocean share one set of uniforms (U), so the sea always reflects the sky it sits under.
import * as S from '../../engine/stage.js';
const { THREE, clamp, lerp, rng } = S;

const NOISE = `
float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++){ s += a * noise(p); p *= 2.03; a *= 0.5; } return s; }`;

const SKY = `
uniform vec3 sunDir, moonDir, topCol, horCol, sunCol;
uniform float sunAmt, stars, aurora, moonAmt, time;
vec3 skyCol(vec3 d, bool withSun){
  float h = d.y;
  vec3 col = mix(horCol, topCol, pow(clamp(h, 0.0, 1.0), 0.45));
  if (h < 0.0) col = horCol * 0.35;
  float sd = max(dot(d, sunDir), 0.0);
  col += sunCol * sunAmt * (pow(sd, 14.0) * 0.22 + pow(sd, 160.0) * 0.45);
  if (withSun) col += sunCol * sunAmt * smoothstep(0.99955, 0.9998, sd) * 9.0;
  if (stars > 0.0 && h > -0.02) {
    vec3 p = d * 260.0; vec3 c = floor(p); float r = hash(c);
    if (r > 0.9965) { vec3 f = fract(p) - 0.5; float s = smoothstep(0.32, 0.0, length(f)); float tw = 0.65 + 0.35 * sin(time * 3.0 + r * 80.0);
      col += vec3(0.85, 0.9, 1.0) * s * tw * stars * (r > 0.999 ? 3.0 : 1.4); }
  }
  if (moonAmt > 0.0) { float md = dot(d, moonDir); col += vec3(0.85, 0.9, 1.0) * moonAmt * (smoothstep(0.99935, 0.99955, md) * 1.6 * (0.75 + 0.25 * noise(d * 900.0)) + pow(max(md, 0.0), 1500.0) * 0.12); }
  if (aurora > 0.0 && h > 0.0) {
    float w = sin(d.x * 6.0 + time * 0.35 + 2.0 * sin(d.z * 4.0 + time * 0.2)) * 0.5 + 0.5;
    float band = smoothstep(0.04, 0.18, h) * smoothstep(0.75, 0.25, h);
    float rays = 0.6 + 0.4 * noise(vec3(d.x * 40.0, time * 0.6, d.z * 40.0));
    col += mix(vec3(0.1, 1.0, 0.45), vec3(0.6, 0.2, 0.9), smoothstep(0.2, 0.6, h)) * pow(w, 3.0) * band * rays * aurora * 1.6;
  }
  return col;
}`;

export function buildWorld(stage) {
  const { scene } = stage;
  const U = {
    sunDir: { value: new THREE.Vector3(0, 0.08, -1).normalize() }, moonDir: { value: new THREE.Vector3(0.3, 0.45, -1).normalize() },
    topCol: { value: new THREE.Color('#1c3a7a') }, horCol: { value: new THREE.Color('#ff8a4a') }, sunCol: { value: new THREE.Color('#ffc477') },
    sunAmt: { value: 1 }, stars: { value: 0 }, aurora: { value: 0 }, moonAmt: { value: 0 }, time: { value: 0 }, ice: { value: 0 }
  };
  const sets = stage.sets;
  const add = name => { const g = new THREE.Group(); scene.add(g); sets[name] = g; return g; };

  // ---------- sky dome (used by every outdoor set) ----------
  const sky = new THREE.Mesh(new THREE.SphereGeometry(250, 48, 24), new THREE.ShaderMaterial({
    uniforms: U, side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: NOISE + SKY + 'varying vec3 vP; void main(){ gl_FragColor = vec4(skyCol(normalize(vP), true), 1.0); }'
  }));
  sky.renderOrder = -10; scene.add(sky);

  // ---------- ocean (water, or frozen sea when U.ice = 1) ----------
  const ocean = new THREE.Mesh(new THREE.PlaneGeometry(600, 600, 1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: NOISE + SKY + `uniform float ice; varying vec3 vW;
      vec2 vor(vec2 p){ vec2 i = floor(p), f = fract(p); float a = 8.0, b = 8.0;
        for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++){ vec2 g = vec2(x, y); vec2 o = vec2(hash(vec3(i + g, 1.0)), hash(vec3(i + g, 7.0)));
          float d = length(g + o - f); if (d < a){ b = a; a = d; } else if (d < b) b = d; } return vec2(a, b); }
      void main(){
        vec3 V = normalize(vW - cameraPosition); float dist = length(vW.xz - cameraPosition.xz);
        vec2 p = vW.xz; float t = time;
        vec3 n = vec3(0.0, 1.0, 0.0);
        float amp = (1.0 - ice) * 0.09 / (1.0 + dist * 0.02);
        n.x += amp * (sin(p.x * 0.9 + t * 1.3) + 0.6 * sin(p.x * 2.3 - p.y * 1.1 + t * 2.1) + 0.3 * sin(p.y * 4.7 + t * 2.9 + p.x));
        n.z += amp * (sin(p.y * 1.1 + t * 1.1) + 0.6 * sin(p.y * 2.7 + p.x * 0.7 - t * 1.7) + 0.3 * sin(p.x * 5.1 - t * 3.3));
        n = normalize(n);
        vec3 R = reflect(V, n); R.y = abs(R.y);
        float fres = 0.04 + 0.96 * pow(1.0 - max(dot(-V, n), 0.0), 5.0);
        vec3 deep = mix(vec3(0.0, 0.03, 0.06), horCol * 0.12, 0.5);
        vec3 col = mix(deep, skyCol(R, false), fres);
        float gl = pow(max(dot(R, sunDir), 0.0), 900.0) * 40.0 + pow(max(dot(R, sunDir), 0.0), 90.0) * 1.2;
        col += sunCol * sunAmt * gl * (1.0 - ice);
        // ice: a pale crust with crack lines and frost noise
        vec2 v = vor(p * 0.35); float crack = smoothstep(0.06, 0.0, v.y - v.x);
        vec3 iceC = mix(vec3(0.55, 0.7, 0.85), vec3(0.85, 0.93, 1.0), fbm(vec3(p * 0.6, 1.0))) * (0.35 + 0.65 * max(topCol.b * 3.0, 0.12));
        iceC = mix(iceC, skyCol(R, false), 0.25) - crack * 0.35;
        col = mix(col, iceC, ice);
        col = mix(col, skyCol(normalize(vec3(V.x, 0.0, V.z)), false), smoothstep(80.0, 260.0, dist));
        gl_FragColor = vec4(col, 1.0);
      }`
  }));
  scene.add(ocean);

  // ---------- beach set: sand, palms and three silhouettes ----------
  const beach = add('beach');
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(80, 30).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#1a0f0a' }));
  sand.position.set(0, 0.06, 13); beach.add(sand);
  const black = new THREE.MeshBasicMaterial({ color: '#070404' });
  function palm(x, z, h, lean) {
    const g = new THREE.Group(); const pts = []; for (let i = 0; i <= 10; i++) { const k = i / 10; pts.push(new THREE.Vector3(lean * k * k * h * 0.35, k * h, 0)); }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.09, 6), black));
    const top = pts[10];
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.22, 2.4, 3), black);
      leaf.scale.set(1, 1, 0.12); leaf.position.set(top.x + Math.cos(a) * 1.0, top.y - 0.35, Math.sin(a) * 1.0); leaf.rotation.set(Math.sin(a) * 1.25, 0, -Math.cos(a) * 1.25); g.add(leaf); }
    g.position.set(x, 0, z); beach.add(g); return g;
  }
  palm(-5.2, 6, 6.5, 1.0); palm(-6.8, 8, 5.2, 1.4); palm(6.0, 7, 6.0, -1.1);
  const people = new THREE.Group(); beach.add(people);
  [[-0.9, 1.75], [0.0, 1.62], [0.75, 1.1]].forEach(([x, h]) => {
    const p = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.17 * h / 1.7, h * 0.42, 4, 8), black); body.position.y = h * 0.52; p.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.13 * h / 1.7, 12, 10), black); head.position.y = h * 0.93; p.add(head);
    for (const s of [-1, 1]) { const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, h * 0.32, 3, 6), black); leg.position.set(s * 0.07, h * 0.2, 0); p.add(leg); }
    p.position.set(x, 0.06, 2.4); people.add(p);
  });

  // ---------- space set: stars, the Sun, the Earth, its orbit and a light pulse ----------
  const space = add('space');
  const starG = new THREE.BufferGeometry(); const R = rng(11); const sp = [];
  for (let i = 0; i < 6000; i++) { const u = R() * 2 - 1, a = R() * Math.PI * 2, r = 160; sp.push(r * Math.sqrt(1 - u * u) * Math.cos(a), r * u, r * Math.sqrt(1 - u * u) * Math.sin(a)); }
  starG.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  space.add(new THREE.Points(starG, new THREE.PointsMaterial({ color: '#cfd8ff', size: 0.55, sizeAttenuation: true })));
  const sunU = { time: U.time, amt: { value: 1 } };
  const sun = new THREE.Mesh(new THREE.SphereGeometry(6, 64, 48), new THREE.ShaderMaterial({
    uniforms: sunU,
    vertexShader: 'varying vec3 vN, vP; void main(){ vN = normalize(normalMatrix * normal); vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: NOISE + `uniform float time, amt; varying vec3 vN, vP;
      void main(){ float g = fbm(vP * 0.9 + vec3(0.0, time * 0.15, 0.0)); float limb = pow(max(vN.z, 0.0), 0.5);
        vec3 c = mix(vec3(1.0, 0.35, 0.05), vec3(1.0, 0.85, 0.45), g) * (0.6 + 0.8 * limb) * 2.2; gl_FragColor = vec4(c * amt, 1.0); }`
  }));
  sun.position.set(-26, 0, 0); space.add(sun);
  const glowTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, 'rgba(255,220,150,1)'); gr.addColorStop(0.25, 'rgba(255,160,60,0.55)'); gr.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  sunGlow.scale.set(26, 26, 1); sunGlow.position.copy(sun.position); space.add(sunGlow);
  const earthU = { time: U.time, light: { value: new THREE.Vector3(-1, 0, 0) }, lit: { value: 1 } };
  const earth = new THREE.Mesh(new THREE.SphereGeometry(1.2, 96, 64), new THREE.ShaderMaterial({
    uniforms: earthU,
    vertexShader: 'varying vec3 vN, vP, vW; void main(){ vN = normalize(mat3(modelMatrix) * normal); vP = position; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: NOISE + `uniform float time, lit; uniform vec3 light; varying vec3 vN, vP, vW;
      void main(){ vec3 p = normalize(vP);
        float land = smoothstep(0.52, 0.56, fbm(p * 2.2 + 3.0));
        float ice = smoothstep(0.78, 0.9, abs(p.y));
        vec3 c = mix(vec3(0.02, 0.12, 0.35), mix(vec3(0.12, 0.35, 0.12), vec3(0.55, 0.45, 0.3), fbm(p * 6.0)), land);
        c = mix(c, vec3(0.9, 0.95, 1.0), ice);
        float cl = smoothstep(0.55, 0.75, fbm(p * 3.5 + vec3(time * 0.02, 0.0, 0.0) + 9.0));
        c = mix(c, vec3(1.0), cl * 0.85);
        float d = max(dot(normalize(vN), normalize(light)), 0.0) * lit;
        vec3 col = c * (0.03 + 1.3 * d);
        float city = land * (1.0 - ice) * step(0.86, hash(floor(p * 140.0))) * (1.0 - cl);
        col += vec3(1.0, 0.7, 0.3) * city * (1.0 - smoothstep(0.0, 0.15, d)) * 1.8;
        vec3 V = normalize(cameraPosition - vW); float rim = pow(1.0 - max(dot(V, normalize(vN)), 0.0), 3.0);
        col += vec3(0.3, 0.6, 1.0) * rim * (0.15 + 0.85 * lit * (0.3 + 0.7 * max(dot(normalize(vN), normalize(light)) + 0.4, 0.0)));
        gl_FragColor = vec4(col, 1.0); }`
  }));
  space.add(earth);
  const orbitPts = []; for (let i = 0; i <= 256; i++) { const a = i / 256 * Math.PI * 2; orbitPts.push(new THREE.Vector3(sun.position.x + Math.cos(a) * 26, 0, Math.sin(a) * 26)); }
  const orbit = new THREE.Line(new THREE.BufferGeometry().setFromPoints(orbitPts), new THREE.LineDashedMaterial({ color: '#8fb0ff', dashSize: 0.6, gapSize: 0.5, transparent: true, opacity: 0.9 }));
  orbit.computeLineDistances(); space.add(orbit);
  const pathLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -60)]), new THREE.LineDashedMaterial({ color: '#ff5a4f', dashSize: 0.5, gapSize: 0.35, transparent: true, opacity: 0.9 }));
  pathLine.computeLineDistances(); space.add(pathLine);
  const pulse = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: '#fff2c0' }));
  pulse.scale.set(2.2, 2.2, 1); space.add(pulse);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1, 8).rotateZ(Math.PI / 2).translate(0.5, 0, 0), new THREE.MeshBasicMaterial({ color: '#ffe9a8', transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending }));
  space.add(beam);

  // ---------- city set: towers in the cold, falling snow ----------
  const city = add('city');
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#2a2f3a', roughness: 0.9 }));
  city.add(ground);
  const snowCover = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#dfe8f5', roughness: 1, transparent: true, opacity: 0 }));
  snowCover.position.y = 0.02; city.add(snowCover);
  const towers = [];
  for (let i = 0; i < 14; i++) { const side = i % 2 ? 1 : -1, k = Math.floor(i / 2);
    const tw = S.tower({ floors: 8 + ((i * 7) % 9), cols: 4, w: 7, d: 7, floorH: 3, color: '#3a404d', lit: '#ffc985', seed: 3 + i, litShare: 0.45 });
    tw.position.set(side * 9, 0, -k * 10); tw.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2; city.add(tw); towers.push(tw); }
  const lamps = [];
  for (let k = 0; k < 6; k++) for (const s of [-1, 1]) { const L = new THREE.PointLight('#ffb36b', 14, 16, 1.6); L.position.set(s * 4.5, 4.5, -k * 12 + 4); city.add(L); lamps.push(L);
    const pole = S.box(0.12, 4.5, 0.12, '#15171c', s * 4.6, 0, -k * 12 + 4); city.add(pole); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd6a0' })); bulb.position.set(s * 4.5, 4.5, -k * 12 + 4); city.add(bulb); lamps.push(bulb); }
  const cityFill = new THREE.HemisphereLight('#5b6f99', '#0c0e14', 0.5); city.add(cityFill);

  // falling snow (shared by city, dome and aurora sets): a box of points that wraps with time
  function snowfall(n, box, seed) {
    const g = new THREE.BufferGeometry(), R = rng(seed), base = [];
    for (let i = 0; i < n; i++) base.push(R() * box[0] - box[0] / 2, R() * box[1], R() * box[2] - box[2] / 2);
    g.setAttribute('position', new THREE.Float32BufferAttribute(base.slice(), 3));
    const p = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 0.09, transparent: true, opacity: 0.9, depthWrite: false }));
    p.userData.step = (t, speed = 1.2, wind = 0.4) => { const a = g.attributes.position.array;
      for (let i = 0; i < n; i++) { const y = ((base[i * 3 + 1] - t * speed) % box[1] + box[1]) % box[1];
        a[i * 3] = base[i * 3] + Math.sin(t * 0.7 + i) * 0.3 + t * wind % box[0] * 0; a[i * 3 + 1] = y; a[i * 3 + 2] = base[i * 3 + 2]; }
      g.attributes.position.needsUpdate = true; };
    return p;
  }
  const snowCity = snowfall(5000, [24, 18, 60], 5); snowCity.position.set(0, 0, -20); city.add(snowCity);

  // ---------- deep sea: under the ice, then a hydrothermal vent ----------
  const deep = add('deep');
  const iceTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 512; const g = cv.getContext('2d'); g.fillStyle = '#5f86a8'; g.fillRect(0, 0, 512, 512);
    const r = rng(4); g.strokeStyle = 'rgba(230,245,255,0.8)'; g.lineWidth = 2; for (let i = 0; i < 70; i++) { g.beginPath(); let x = r() * 512, y = r() * 512; g.moveTo(x, y); for (let j = 0; j < 6; j++) { x += (r() - 0.5) * 120; y += (r() - 0.5) * 120; g.lineTo(x, y); } g.stroke(); }
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 6); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const iceCeil = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ map: iceTex, color: '#7fa8cc' }));
  iceCeil.position.y = 14; deep.add(iceCeil);
  const seabed = new THREE.Mesh(new THREE.PlaneGeometry(200, 200, 80, 80).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#2b2622', roughness: 1, flatShading: true }));
  { const a = seabed.geometry.attributes.position; const r = rng(9); for (let i = 0; i < a.count; i++) a.setY(i, (r() - 0.5) * 0.6 + Math.sin(a.getX(i) * 0.3) * 0.4); seabed.geometry.computeVertexNormals(); }
  seabed.position.y = -20; deep.add(seabed);
  const vent = new THREE.Group(); vent.position.set(0, -20, -6); deep.add(vent);
  const rockM = new THREE.MeshStandardMaterial({ color: '#3a302a', roughness: 1, flatShading: true });
  [[0, 0, 0, 1.6, 5], [-2.3, 0, 1, 1.1, 3.2], [2.0, 0, -0.5, 1.0, 3.8], [3.6, 0, 1.8, 0.7, 2.0]].forEach(([x, y, z, r, h]) => {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.35, r, h, 9, 4), rockM); c.position.set(x, h / 2, z); vent.add(c);
    const mouth = new THREE.Mesh(new THREE.CircleGeometry(r * 0.32, 12).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ff8a2a' })); mouth.position.set(x, h + 0.01, z); vent.add(mouth); });
  const ventLight = new THREE.PointLight('#ff7a2a', 60, 22, 1.4); ventLight.position.set(0, 6, 0); vent.add(ventLight);
  const ventFill = new THREE.PointLight('#2a8cff', 8, 30, 1.2); ventFill.position.set(-6, 4, 8); vent.add(ventFill);
  const worms = new THREE.Group(); vent.add(worms); const wr = rng(21);
  for (let i = 0; i < 70; i++) { const a = wr() * Math.PI * 2, d = 1.8 + wr() * 3.5, h = 0.8 + wr() * 1.6; const w = new THREE.Group();
    w.add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, h, 6).translate(0, h / 2, 0), new THREE.MeshStandardMaterial({ color: '#e8e2d6', roughness: 0.6 })));
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshStandardMaterial({ color: '#e0202a', emissive: '#9a0a10', emissiveIntensity: 0.6, roughness: 0.4 })); tip.position.y = h; w.add(tip);
    w.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); w.userData.ph = wr() * 6; worms.add(w); }
  const smokeG = new THREE.BufferGeometry(); const smB = []; const smR = rng(13); for (let i = 0; i < 900; i++) smB.push((smR() - 0.5) * 0.6, smR() * 12, (smR() - 0.5) * 0.6, smR());
  smokeG.setAttribute('position', new THREE.Float32BufferAttribute(new Array(900 * 3).fill(0), 3));
  const smoke = new THREE.Points(smokeG, new THREE.PointsMaterial({ color: '#ffb070', size: 0.16, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
  smoke.position.set(0, 5, 0); vent.add(smoke);
  const marine = snowfall(2500, [40, 34, 40], 17); marine.material.size = 0.06; marine.material.color.set('#9fd8ff'); marine.material.opacity = 0.55; marine.position.set(0, -20, -5); deep.add(marine);

  // ---------- frozen world at night: snow ground, mountains, domes, greenhouse ----------
  const north = add('north');
  const snowGround = new THREE.Mesh(new THREE.PlaneGeometry(400, 400, 60, 60).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#cfdbe8', roughness: 1, flatShading: true }));
  { const a = snowGround.geometry.attributes.position; const r = rng(3); for (let i = 0; i < a.count; i++) a.setY(i, (r() - 0.5) * 0.35); snowGround.geometry.computeVertexNormals(); }
  north.add(snowGround);
  const mtM = new THREE.MeshStandardMaterial({ color: '#1a2230', roughness: 1, flatShading: true });
  const mr = rng(31); for (let i = 0; i < 16; i++) { const h = 14 + mr() * 22; const m = new THREE.Mesh(new THREE.ConeGeometry(h * 0.9, h, 6 + Math.floor(mr() * 3)), mtM); m.position.set(-120 + i * 16 + mr() * 6, h / 2 - 1, -110 - mr() * 30); north.add(m);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(h * 0.27, h * 0.3, 6), new THREE.MeshStandardMaterial({ color: '#dde6f2', roughness: 1, flatShading: true })); cap.position.set(m.position.x, h - 1 - h * 0.15, m.position.z); north.add(cap); }
  const northFill = new THREE.HemisphereLight('#3c4f7a', '#0a0c12', 0.35); north.add(northFill);
  const domes = new THREE.Group(); north.add(domes);
  const domeLights = [];
  [[0, 0, -16, 9], [-17, 0, -26, 6.5], [15, 0, -30, 7], [-4, 0, -44, 5]].forEach(([x, y, z, r], di) => {
    const d = new THREE.Group(); d.position.set(x, 0, z);
    const glass = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#bfe2ff', transparent: true, opacity: 0.22, roughness: 0.1, metalness: 0.1, emissive: '#ffb066', emissiveIntensity: 0.18, side: THREE.DoubleSide, depthWrite: false }));
    d.add(glass);
    const ribs = new THREE.Mesh(new THREE.SphereGeometry(r * 1.002, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd9a8', wireframe: true, transparent: true, opacity: 0.35 })); d.add(ribs);
    const hr = rng(40 + di);
    for (let i = 0; i < Math.round(r * 2.2); i++) { const a = hr() * Math.PI * 2, rr = hr() * r * 0.6, h = 1.2 + hr() * 2.5; const b = S.box(1.4 + hr(), h, 1.4 + hr(), '#4a4038', Math.cos(a) * rr, 0, Math.sin(a) * rr); d.add(b);
      const w = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ color: '#ffcf8a' })); w.position.set(Math.cos(a) * rr, h * 0.6, Math.sin(a) * rr + 0.76); d.add(w); }
    const L = new THREE.PointLight('#ffae5e', 40 * r / 9, r * 3.2, 1.3); L.position.set(0, r * 0.45, 0); d.add(L); domeLights.push(L);
    domes.add(d); });
  const plant = new THREE.Group(); plant.position.set(26, 0, -14); north.add(plant);
  plant.add(S.box(6, 4, 5, '#3c434f', 0, 0, 0)); [[-1.6, 7], [0, 9], [1.6, 7.5]].forEach(([x, h]) => plant.add(S.box(0.7, h, 0.7, '#5a6270', x, 0, 0)));
  const steamG = new THREE.BufferGeometry(); const stB = []; const stR = rng(19); for (let i = 0; i < 1200; i++) stB.push((stR() - 0.5) * 1.2, stR(), (stR() - 0.5) * 1.2, Math.floor(stR() * 3));
  steamG.setAttribute('position', new THREE.Float32BufferAttribute(new Array(1200 * 3).fill(0), 3));
  const steam = new THREE.Points(steamG, new THREE.PointsMaterial({ color: '#e8eef6', size: 0.5, transparent: true, opacity: 0.25, depthWrite: false })); plant.add(steam);
  const snowNorth = snowfall(4000, [50, 20, 50], 23); snowNorth.position.set(0, 0, -15); north.add(snowNorth);

  const green = add('green');
  green.add(S.box(30, 0.05, 12, '#2a2420', 0, -0.05, 0));
  const rowR = rng(51); const leafM = new THREE.MeshStandardMaterial({ color: '#3fae4a', roughness: 0.6, flatShading: true });
  for (let r = -2; r <= 2; r++) { green.add(S.box(28, 0.5, 0.9, '#5a4a3c', 0, 0, r * 2.2));
    for (let i = 0; i < 40; i++) { const pl = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28 + rowR() * 0.12, 0), leafM); pl.position.set(-13.5 + i * 0.7, 0.75, r * 2.2 + (rowR() - 0.5) * 0.3); pl.scale.y = 1.3; green.add(pl); }
    const bar = new THREE.Mesh(new THREE.BoxGeometry(28, 0.08, 0.25), new THREE.MeshBasicMaterial({ color: '#ff5ad8' })); bar.position.set(0, 2.6, r * 2.2); green.add(bar);
    const L = new THREE.PointLight('#ff4fd0', 25, 8, 1.4); L.position.set(-6, 2.4, r * 2.2); green.add(L); const L2 = L.clone(); L2.position.x = 6; green.add(L2); }
  green.add(new THREE.HemisphereLight('#6a3a8a', '#100a14', 0.5));

  function use(name) { for (const k in sets) sets[k].visible = k === name; const outdoor = name !== 'deep' && name !== 'green'; sky.visible = outdoor && name !== 'space'; ocean.visible = name === 'beach' || name === 'sea'; if (name === 'sea') sets.beach.visible = false; }

  return {
    U, sky, ocean, sun, sunU, sunGlow, earth, earthU, orbit, pathLine, pulse, beam, people, snowCover, lamps, towers, snowCity, snowNorth,
    vent, worms, smoke, smB, marine, domes, domeLights, steam, stB, plant, use,
    stepSmoke(t) { const a = smoke.geometry.attributes.position.array; for (let i = 0; i < 900; i++) { const k = ((smB[i * 4 + 1] / 12 + t * 0.12 + smB[i * 4 + 3]) % 1); a[i * 3] = smB[i * 4] * (1 + k * 5) + Math.sin(t + i) * 0.2 * k; a[i * 3 + 1] = k * 12; a[i * 3 + 2] = smB[i * 4 + 2] * (1 + k * 5); } smoke.geometry.attributes.position.needsUpdate = true; },
    stepSteam(t) { const a = steam.geometry.attributes.position.array; const xs = [-1.6, 0, 1.6], hs = [7, 9, 7.5]; for (let i = 0; i < 1200; i++) { const s = stB[i * 4 + 3], k = ((stB[i * 4 + 1] + t * 0.15) % 1); a[i * 3] = xs[s] + stB[i * 4] * (1 + k * 6) + k * 3; a[i * 3 + 1] = hs[s] + k * 14; a[i * 3 + 2] = stB[i * 4 + 2] * (1 + k * 6); } steam.geometry.attributes.position.needsUpdate = true; },
    swayWorms(t) { worms.children.forEach(w => { w.rotation.z = Math.sin(t * 0.9 + w.userData.ph) * 0.12; w.rotation.x = Math.cos(t * 0.7 + w.userData.ph) * 0.1; }); }
  };
}
