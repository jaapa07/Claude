import * as THREE from 'three';
import { rng, TAU, lerp, fbm2 } from '../timeline/util.js';
import { makeHouse } from './village.js';
import { PX } from '../particles/particles.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
const NOISE = /* glsl */`float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
  float fbm(vec2 p){ float a = 0.5, s = 0.0; for(int i=0;i<4;i++){ s += a*noise(p); p = p*2.07 + 3.1; a *= 0.5; } return s; }
  vec2 vor(vec2 p){ vec2 i = floor(p), f = fract(p); float d = 9.0, d2 = 9.0; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g = vec2(float(x), float(y)); vec2 o = vec2(hash(i+g), hash(i+g+7.7)); float dd = length(g + o - f); if(dd<d){ d2=d; d=dd; } else if(dd<d2) d2=dd; } return vec2(d, d2); }`;

/** A terra seca: chão rachado (que fica verde quando a onda de vida passa), árvore morta que floresce,
 *  casas da vila ao redor. A gota cai em DROP_HIT (raízes da árvore). */
export const DROP_HIT = new THREE.Vector3(0.7, 0.02, 1.1);
export class DryLand {
  constructor() {
    const g = (this.group = new THREE.Group()), r = rng(606);
    this.u = { uLife: { value: 0 }, uWet: { value: 0 }, uTime: { value: 0 }, uSun: { value: new THREE.Vector3(0.4, 0.8, 0.3) }, uSunCol: { value: new THREE.Color() }, uSky: { value: new THREE.Color() }, uFog: { value: new THREE.Color() }, uFogD: { value: 0.004 }, uRoots: { value: 0 } };
    const gg = new THREE.PlaneGeometry(900, 900, 120, 120); gg.rotateX(-Math.PI / 2); const p = gg.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z); p.setY(i, Math.max(0, d - 40) / 60 * fbm2(x * 0.01, z * 0.01) * 18 + fbm2(x * 0.08, z * 0.08) * 0.25 * Math.min(1, d / 6)); }
    gg.computeVertexNormals();
    this.ground = new THREE.Mesh(gg, new THREE.ShaderMaterial({ uniforms: this.u,
      vertexShader: 'varying vec3 vW; varying vec3 vN; varying float vD; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normal; vD = distance(w.xyz, cameraPosition); gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `precision highp float; uniform float uLife, uWet, uTime, uFogD, uRoots; uniform vec3 uSun, uSunCol, uSky, uFog; varying vec3 vW; varying vec3 vN; varying float vD; ${NOISE}
        void main(){ vec2 c = vor(vW.xz * 0.9); float crack = smoothstep(0.06, 0.0, c.y - c.x);                       // barro rachado
          vec3 dry = mix(vec3(0.55, 0.4, 0.26), vec3(0.72, 0.56, 0.36), fbm(vW.xz * 0.3)) * (1.0 - crack * 0.6);
          float r = length(vW.xz - vec2(${DROP_HIT.x.toFixed(2)}, ${DROP_HIT.z.toFixed(2)}));
          float front = smoothstep(uLife * 160.0, uLife * 160.0 - 6.0, r);                                      // a vida se espalha a partir da gota
          vec3 grass = mix(vec3(0.24, 0.5, 0.2), vec3(0.42, 0.66, 0.26), fbm(vW.xz * 0.5)) ;
          float flower = step(0.985, hash(floor(vW.xz * 3.0))) * front; vec3 fc = mix(vec3(1.0, 0.7, 0.8), vec3(1.0, 0.95, 0.6), hash(floor(vW.xz * 3.0) + 3.0));
          vec3 base = mix(dry, grass, front); base = mix(base, fc, flower);
          float ring = smoothstep(4.0, 0.0, abs(r - uLife * 160.0)) * uLife * (1.0 - uLife);
          float roots = smoothstep(0.08, 0.0, abs(fbm(vec2(atan(vW.z - ${DROP_HIT.z.toFixed(2)}, vW.x - ${DROP_HIT.x.toFixed(2)}) * 4.0, r * 0.4)) - 0.5)) * smoothstep(uRoots * 9.0, uRoots * 9.0 - 2.0, r) * smoothstep(0.0, 0.3, uRoots) * (1.0 - smoothstep(0.7, 1.0, uRoots));
          float d = max(dot(normalize(vN), normalize(uSun)), 0.0);
          vec3 col = base * (0.42 * uSky + uSunCol * d * 0.8) * (1.0 - uWet * 0.25) + vec3(0.5, 0.9, 1.0) * (ring * 1.5 + roots * 2.0);
          col += vec3(0.6, 0.7, 0.8) * uWet * 0.08 * pow(d, 8.0);
          float f = 1.0 - exp(-uFogD * uFogD * vD * vD); gl_FragColor = vec4(mix(col, uFog, f), 1.0); }` }));
    g.add(this.ground);
    // árvore (sakura velha): tronco e galhos instanciados, flores que nascem
    const bark = std(0x4a3628, { roughness: 0.95 }); this.barkMat = bark;
    const branches = []; const grow = (x, y, z, dx, dy, dz, len, rad, depth) => {
      const ex = x + dx * len, ey = y + dy * len, ez = z + dz * len; branches.push([x, y, z, ex, ey, ez, rad]);
      if (depth <= 0) return;
      for (let k = 0; k < (depth > 2 ? 2 : 3); k++) { const a = r() * TAU; let nx = dx + Math.cos(a) * 0.75, ny = dy + 0.25 + r() * 0.3, nz = dz + Math.sin(a) * 0.75; const l = Math.hypot(nx, ny, nz); grow(ex, ey, ez, nx / l, ny / l, nz / l, len * (0.62 + r() * 0.12), rad * 0.62, depth - 1); }
    };
    grow(0, 0, 0, 0.05, 1, 0.02, 2.6, 0.42, 4);
    const cyl = new THREE.CylinderGeometry(0.7, 1, 1, 7); cyl.translate(0, 0.5, 0);
    const im = new THREE.InstancedMesh(cyl, bark, branches.length); const d = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3();
    branches.forEach(([x, y, z, ex, ey, ez, rad], i) => { v.set(ex - x, ey - y, ez - z); const len = v.length(); d.position.set(x, y, z); d.quaternion.setFromUnitVectors(up, v.normalize()); d.scale.set(rad, len, rad); d.updateMatrix(); im.setMatrixAt(i, d.matrix); });
    im.castShadow = true; g.add(im);
    this.tips = branches.filter((b) => b[6] < 0.12).map((b) => new THREE.Vector3(b[3], b[4], b[5]));
    this.blossomMat = std(0xffb8d0, { flatShading: true, emissive: 0xff8ab8, emissiveIntensity: 0.25 });
    this.blossoms = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), this.blossomMat, this.tips.length * 3); this.blossoms.castShadow = true; this.bl = [];
    this.tips.forEach((tp, i) => { for (let k = 0; k < 3; k++) this.bl.push([tp.x + (r() - 0.5) * 0.9, tp.y + (r() - 0.3) * 0.6, tp.z + (r() - 0.5) * 0.9, 0.45 + r() * 0.4, r()]); });
    g.add(this.blossoms); this.d = d;
    // vila ao redor
    const M = { wall: std(0xdcd0b8), wood: std(0x4a2c1c), roof: std(0x5a4a3a, { flatShading: true, side: THREE.DoubleSide, roughness: 0.7 }), paper: std(0xffe2b0, { emissive: 0xffb860, emissiveIntensity: 0.2 }), stone: std(0x8a8478), red: std(0xb8262c) };
    for (const [x, z, ry] of [[-14, -10, 0.6], [12, -14, -0.5], [-20, 8, 1.4], [18, 6, -1.3], [-6, -24, 0.1], [7, -26, -0.2], [26, -8, -1.0], [-28, -6, 1.1]]) { const h = makeHouse(5.5, 4.6, 2.6, M); h.position.set(x, 0, z); h.rotation.y = ry; g.add(h); }
    this.treeTop = new THREE.Vector3(0, 7.5, 0);
  }
  /** life 0..1 (onda verde), bloom 0..1 (flores), roots 0..1 (luz nas raízes), wet 0..1 */
  update(t, atmo, o = {}) {
    const u = this.u; u.uLife.value = o.life ?? 0; u.uWet.value = o.wet ?? 0; u.uRoots.value = o.roots ?? 0; u.uTime.value = t; u.uSun.value.copy(atmo.sunDir); u.uSunCol.value.copy(atmo.sun.color).multiplyScalar(atmo.sun.intensity / 3); u.uSky.value.copy(atmo.hemi.color).multiplyScalar(atmo.hemi.intensity); u.uFog.value.copy(atmo.scene.fog.color); u.uFogD.value = atmo.scene.fog.density;
    const bloom = o.bloom ?? 0, d = this.d;
    const cl = o.clear; this.bl.forEach(([x, y, z, s, k], i) => { let b = THREE.MathUtils.smoothstep(bloom * 1.6 - k * 0.6, 0, 1); if (cl && i !== cl.keep && Math.hypot(x - cl.p.x, y - cl.p.y, z - cl.p.z) < cl.r + s) b = 0; d.position.set(x, y, z); d.rotation.set(k * 3, k * 5, 0); d.scale.set(s * b, s * b * 0.75, s * b); d.updateMatrix(); this.blossoms.setMatrixAt(i, d.matrix); });
    this.blossoms.instanceMatrix.needsUpdate = true; this.blossoms.visible = bloom > 0.001;
    this.barkMat.emissive.setHex(0x6ad8ff); this.barkMat.emissiveIntensity = (o.trunkGlow ?? 0) * 0.9;
  }
}

/** A gota vista de fora: esfera de água com reflexo, bordas brilhantes e as luzinhas do reino lá dentro. */
export class RainDrop {
  constructor(radius = 0.3) {
    const g = (this.group = new THREE.Group());
    this.u = { uTime: { value: 0 }, uGlow: { value: 1 } };
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 32), new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false,
      vertexShader: 'varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vP = position; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `precision highp float; uniform float uTime, uGlow; varying vec3 vN; varying vec3 vV; varying vec3 vP; ${NOISE}
        void main(){ vec3 n = normalize(vN), v = normalize(vV); float f = pow(1.0 - max(dot(n, v), 0.0), 2.5);
          vec2 q = vec2(atan(vP.z, vP.x) * 3.0, vP.y * 18.0); float c = smoothstep(0.06, 0.0, abs(fbm(q + uTime * 0.3) - fbm(q * 1.7 - uTime * 0.2)));
          float spec = pow(max(dot(reflect(-v, n), normalize(vec3(-0.4, 0.8, 0.5))), 0.0), 40.0);
          vec3 col = mix(vec3(0.15, 0.45, 0.62), vec3(0.75, 0.95, 1.0), f) + vec3(0.7, 0.95, 1.0) * c * 0.6 * uGlow + vec3(1.0) * spec * 1.6;
          gl_FragColor = vec4(col, 0.35 + f * 0.6 + c * 0.2); }` }));
    g.add(this.mesh);
    const r = rng(9), N = 160, pos = new Float32Array(N * 3), sd = new Float32Array(N);
    for (let i = 0; i < N; i++) { const a = r() * TAU, rr = Math.sqrt(r()) * radius * 0.6; pos.set([Math.cos(a) * rr, (r() - 0.6) * radius * 0.9, Math.sin(a) * rr], i * 3); sd[i] = r(); }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pg.setAttribute('aS', new THREE.BufferAttribute(sd, 1));
    this.lightsU = { uTime: { value: 0 }, uPx: PX, uK: { value: 1 } };
    this.lights = new THREE.Points(pg, new THREE.ShaderMaterial({ uniforms: this.lightsU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute float aS; uniform float uTime, uPx, uK; varying float vA; varying float vS; void main(){ vS = aS; vA = uK * (0.5 + 0.5 * sin(uTime * 3.0 + aS * 40.0)); vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = max(1.0, (0.006 + aS * 0.01) * uPx * 2.4 / -mv.z); }',
      fragmentShader: 'varying float vA; varying float vS; void main(){ vec2 p = gl_PointCoord - 0.5; float d = length(p); if (d > 0.5) discard; float a = smoothstep(0.5, 0.0, d); gl_FragColor = vec4(mix(vec3(1.0, 0.85, 0.5), vec3(0.6, 0.95, 1.0), vS) * a * a * vA * 1.6, 1.0); }' }));
    g.add(this.lights); this.lights.frustumCulled = false;
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(220,245,255,0.9)'); gr.addColorStop(0.25, 'rgba(150,220,255,0.35)'); gr.addColorStop(1, 'rgba(120,200,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); g.add(this.halo); this.halo.scale.setScalar(0);
    this.radius = radius;
  }
  update(t, glow = 1, squash = 0, halo = 0) { this.halo.scale.setScalar(halo); this.halo.visible = halo > 0; this.u.uTime.value = t; this.u.uGlow.value = glow; this.lightsU.uTime.value = t; this.lightsU.uK.value = glow; this.group.scale.set(1 + squash * 0.25, 1.08 - squash * 0.6, 1 + squash * 0.25); this.group.visible = true; }
}

/** Coroa de respingo (instanciada): gotinhas em voo balístico a partir do ponto de impacto. */
export class Splash {
  constructor(n = 90) {
    const r = rng(77); this.sd = [...Array(n)].map(() => ({ a: r() * TAU, v: 1.2 + r() * 2.2, up: 1.8 + r() * 2.6, s: 0.02 + r() * 0.04 }));
    this.mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({ color: 0xbfeaff, emissive: 0x6ad8ff, emissiveIntensity: 0.8, roughness: 0.1, transparent: true, opacity: 0.85 }), n); this.mesh.frustumCulled = false; this.d = new THREE.Object3D();
  }
  update(age, at, k = 1) {
    const d = this.d; this.mesh.visible = age > 0 && age < 1.6;
    this.sd.forEach((p, i) => { const tt = Math.max(0, age) * k, y = p.up * tt - 4.9 * tt * tt; d.position.set(at.x + Math.cos(p.a) * p.v * tt, at.y + Math.max(0, y), at.z + Math.sin(p.a) * p.v * tt); d.scale.setScalar(y > 0 ? p.s : 0); d.updateMatrix(); this.mesh.setMatrixAt(i, d.matrix); });
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
