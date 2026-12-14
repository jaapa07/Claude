import * as THREE from 'three';
import { PLAYERS } from '../data/content';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { Assets } from '../core/assets';
import { makeOutfitMaterial } from '../game/athlete';

// Spectators: real character meshes (low-poly variant of the athlete models) posed with real animation frames,
// baked once to static geometry and drawn with instancing.  A vertex shader adds idle sway, clapping bounce and
// standing ovations driven by the match excitement level.

const SHIRTS = ['#e63946', '#f1faee', '#a8dadc', '#457b9d', '#1d3557', '#ffb703', '#fb8500', '#2a9d8f', '#e9c46a', '#264653', '#ffffff', '#8338ec', '#3a86ff', '#ff006e', '#06d6a0', '#d62828', '#f4a261', '#adb5bd'];
const PANTS = ['#1d3557', '#2b2d42', '#6c757d', '#e9ecef', '#3d405b', '#5e503f', '#0b090a'];
const SKINS = ['#f2d0b5', '#e0ac69', '#c68642', '#8d5524', '#ffdbac', '#a0673e'];

export interface Seat { pos: THREE.Vector3; ry: number; }

function bakePose(gltfPath: string, clip: string, t: number): { geom: THREE.BufferGeometry; mat: THREE.MeshStandardMaterial; pivot: THREE.Vector3 } {
  const src = Assets.g(gltfPath);
  const model = SkeletonUtils.clone(src.scene);
  const mixer = new THREE.AnimationMixer(model);
  const c = Assets.g('models/anims.glb').animations.find((a) => a.name === clip)!;
  const act = mixer.clipAction(c);
  act.play();
  mixer.setTime(t * c.duration);
  model.updateMatrixWorld(true);
  let out: THREE.BufferGeometry | null = null;
  let mat: THREE.MeshStandardMaterial | null = null;
  const pivot = new THREE.Vector3(0, 1.1, 0);
  model.getObjectByName('neck_01')?.getWorldPosition(pivot);
  model.traverse((o) => {
    const sm = o as THREE.SkinnedMesh;
    if (!sm.isSkinnedMesh || out) return;
    sm.skeleton.update();
    const g = sm.geometry.clone();
    const pos = g.getAttribute('position');
    const nrm = g.getAttribute('normal');
    void nrm;
    const bind = new Float32Array(pos.count * 3);
    const posed = new Float32Array(pos.count * 3);
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      bind.set([v.x, v.y, v.z], i * 3);
      sm.applyBoneTransform(i, v);
      v.applyMatrix4(sm.matrixWorld);
      posed.set([v.x, v.y, v.z], i * 3);
    }
    g.setAttribute('position', new THREE.BufferAttribute(posed, 3));
    g.deleteAttribute('color');
    // recompute normals from posed mesh
    g.deleteAttribute('skinIndex');
    g.deleteAttribute('skinWeight');
    g.computeVertexNormals();
    // keep bind-pose position for the outfit shader (it reads `position` as bind pose; give it a separate attribute)
    g.setAttribute('aBind', new THREE.BufferAttribute(bind, 3));
    out = g;
    mat = sm.material as THREE.MeshStandardMaterial;
  });
  return { geom: out!, mat: mat!, pivot };
}

export class Crowd {
  /** Unlit flags: scaled down at night so they do not glow. */
  static flagBrightness = 1;
  group = new THREE.Group();
  private meshes: THREE.InstancedMesh[] = [];
  private uniforms = { uTime: { value: 0 }, uExcite: { value: 0 }, uStand: { value: 0 }, uWave: { value: -100 }, uBall: { value: new THREE.Vector3(0, 1, 0) } };
  /** World point the spectators watch (the ball). */
  watch = new THREE.Vector3(0, 1, 0);
  excitement = 0;
  standing = 0;

  constructor(seats: Seat[], density = 0.85) {
    const poses = [
      bakePose('models/crowd_m.glb', 'sit', 0.2),
      bakePose('models/crowd_f.glb', 'sit', 0.6),
      bakePose('models/crowd_m.glb', 'sit_talk', 0.35),
      bakePose('models/crowd_f.glb', 'sit_talk', 0.7),
    ];
    const used = seats.filter(() => Math.random() < density);
    const buckets: Seat[][] = poses.map(() => []);
    used.forEach((s, i) => buckets[(i * 7 + Math.floor(Math.random() * 4)) % poses.length].push(s));
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    poses.forEach((p, pi) => {
      const seatsB = buckets[pi];
      if (!seatsB.length) return;
      const female = pi % 2 === 1;
      const mat = makeOutfitMaterial(p.mat, { shirt: '#fff', accent: '#e8e8e8', shorts: '#333', socks: '#ddd', shoes: '#2a2a2a', skin: '#d9a27a', sponsor: 0, female, plain: true }, true);
      // crowd: no shoes/socks accents needed; patch the vertex shader so the outfit uses aBind and adds motion
      mat.vertexColors = false;
      const prev = mat.onBeforeCompile;
      mat.onBeforeCompile = (shader, r) => {
        prev.call(mat, shader, r);
        Object.assign(shader.uniforms, this.uniforms, { uPivot: { value: p.pivot } });
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', `#include <common>
            attribute vec3 aBind; attribute float aPhase; attribute vec3 aSkin;
            uniform float uTime, uExcite, uStand, uWave; uniform vec3 uBall, uPivot; varying vec3 vSkinI;`)
          .replace('vBind = position;', 'vBind = aBind; vSkinI = aSkin;')
          .replace('transformed += objectNormal * puffAmt(position);', `transformed += objectNormal * puffAmt(aBind);
            {
              // heads follow the ball (yaw about the neck, toward the ball in this spectator's local frame)
              float headW = smoothstep(1.4, 1.56, aBind.y);
              if (headW > 0.0) {
                vec3 xa = normalize(instanceMatrix[0].xyz), za = normalize(instanceMatrix[2].xyz);
                vec3 d = uBall - instanceMatrix[3].xyz;
                float yaw = clamp(atan(dot(d, xa), dot(d, za)), -1.1, 1.1) * headW;
                yaw += sin(uTime * 0.7 + aPhase * 40.0) * 0.08 * headW;
                vec3 q = transformed - uPivot;
                float c = cos(yaw), sn = sin(yaw);
                transformed = uPivot + vec3(c * q.x + sn * q.z, q.y, -sn * q.x + c * q.z);
              }
              float ph = aPhase * 6.2831;
              float upper = smoothstep(0.75, 1.3, transformed.y);
              float sway = sin(uTime * (0.8 + aPhase) + ph) * 0.03 * upper;
              transformed.x += sway;
              // clapping / bouncing when excited
              float bounce = max(0.0, sin(uTime * 9.0 + ph * 3.0)) * 0.05 * uExcite;
              transformed.y += bounce * upper;
              // arms raise when cheering: lift points far from the body centre line
              float arm = smoothstep(0.25, 0.55, abs(aBind.x)) * smoothstep(1.2, 1.4, aBind.y);
              transformed.y += arm * uExcite * (0.25 + 0.2 * sin(uTime * 7.0 + ph));
              // standing ovation and mexican wave
              float waveAmt = exp(-pow((instanceMatrix[3].x - uWave) * 0.15, 2.0));
              float st = clamp(uStand * step(0.35, fract(aPhase * 7.31)) + waveAmt, 0.0, 1.0);
              transformed.y += st * 0.45 * smoothstep(0.3, 0.9, transformed.y);
              transformed.y += arm * waveAmt * 0.5;
            }`);
        shader.fragmentShader = shader.fragmentShader
          .replace('varying vec3 vBind;', 'varying vec3 vBind; varying vec3 vSkinI;')
          .replace('vec3 base = diffuseColor.rgb * uSkinTint;', 'vec3 base = diffuseColor.rgb * vSkinI;');
      };
      mat.customProgramCacheKey = () => 'crowd';
      const geom = p.geom;
      const n = seatsB.length;
      const shirt = new Float32Array(n * 3), shorts = new Float32Array(n * 3), skin = new Float32Array(n * 3), phase = new Float32Array(n);
      const c = new THREE.Color();
      const ref = new THREE.Color('#d9a27a');
      const im = new THREE.InstancedMesh(geom, mat, n);
      seatsB.forEach((s, i) => {
        q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), s.ry + (Math.random() - 0.5) * 0.4);
        const sc = 0.93 + Math.random() * 0.12;
        m4.compose(s.pos, q, new THREE.Vector3(sc, sc, sc));
        im.setMatrixAt(i, m4);
        c.set(SHIRTS[(Math.random() * SHIRTS.length) | 0]).toArray(shirt, i * 3);
        c.set(PANTS[(Math.random() * PANTS.length) | 0]).toArray(shorts, i * 3);
        const sk = new THREE.Color(SKINS[(Math.random() * SKINS.length) | 0]);
        skin.set([sk.r / ref.r, sk.g / ref.g, sk.b / ref.b], i * 3);
        phase[i] = Math.random();
      });
      geom.setAttribute('aShirt', new THREE.InstancedBufferAttribute(shirt, 3));
      geom.setAttribute('aShorts', new THREE.InstancedBufferAttribute(shorts, 3));
      geom.setAttribute('aSkin', new THREE.InstancedBufferAttribute(skin, 3));
      geom.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phase, 1));
      im.instanceMatrix.needsUpdate = true;
      im.castShadow = false;
      im.receiveShadow = true;
      im.frustumCulled = false;
      this.meshes.push(im);
      this.group.add(im);
    });
    this.addFlags(used);
  }

  /** Hand-held flags waved by some spectators (country colours of the players). */
  private addFlags(seats: Seat[]) {
    const holders = seats.filter(() => Math.random() < 0.085);
    if (!holders.length) return;
    const W = 0.74, H = 0.48;
    const cloth = new THREE.PlaneGeometry(W, H, 10, 3);
    cloth.translate(W / 2, 0, 0); // left edge on the stick
    const n = holders.length;
    const c1 = new Float32Array(n * 3), c2 = new Float32Array(n * 3), c3 = new Float32Array(n * 3), ph = new Float32Array(n);
    const palettes = [...new Set(PLAYERS.map((p) => p.flagColors.join(',')))].map((x) => x.split(','));
    const col = new THREE.Color();
    const flagM = new THREE.InstancedMesh(cloth, new THREE.ShaderMaterial({
      uniforms: { uTime: this.uniforms.uTime, uExcite: this.uniforms.uExcite, uStand: this.uniforms.uStand, uBright: { value: Crowd.flagBrightness } },
      vertexShader: `attribute vec3 aC1; attribute vec3 aC2; attribute vec3 aC3; attribute float aPh;
        uniform float uTime, uExcite, uStand; varying vec3 vC; varying float vShade; varying vec2 vUv;
        void main() {
          vUv = uv; float u = uv.x;
          vC = u < 0.333 ? aC1 : u < 0.667 ? aC2 : aC3;
          vec3 p = position;
          float amp = (0.035 + 0.09 * uExcite) * u;
          float w = sin(u * 9.0 - uTime * (6.0 + 6.0 * uExcite) + aPh * 6.28);
          p.z += w * amp; p.y += cos(u * 7.0 - uTime * 5.0 + aPh * 3.0) * amp * 0.35;
          vShade = 0.72 + 0.28 * w;
          // the arm swings the whole flag more when the crowd is excited; raised when standing
          float sw = sin(uTime * (2.2 + 3.0 * uExcite) + aPh * 6.28) * (0.15 + 0.55 * uExcite);
          float c = cos(sw), s = sin(sw);
          p = vec3(c * p.x - s * p.y, s * p.x + c * p.y, p.z);
          p.y += 0.25 * uStand;
          gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: `uniform float uBright; varying vec3 vC; varying float vShade; varying vec2 vUv;
        void main() { float hem = smoothstep(0.0, 0.04, vUv.y) * smoothstep(1.0, 0.96, vUv.y); gl_FragColor = vec4(vC * vShade * (0.8 + 0.2 * hem) * uBright, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      side: THREE.DoubleSide,
    }), n);
    const stick = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.012, 0.012, 0.9, 5).translate(0, -0.25, 0), new THREE.MeshStandardMaterial({ color: '#d8d2c4', roughness: 0.7 }), n);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    holders.forEach((s, i) => {
      // above the spectator's hand, facing the court
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), s.ry + (Math.random() - 0.5) * 0.5);
      const at = s.pos.clone().add(new THREE.Vector3(0, 1.55, 0));
      m4.compose(at, q, new THREE.Vector3(1, 1, 1));
      flagM.setMatrixAt(i, m4);
      stick.setMatrixAt(i, m4);
      const pal = palettes[(Math.random() * palettes.length) | 0];
      col.set(pal[0]).toArray(c1, i * 3); col.set(pal[1]).toArray(c2, i * 3); col.set(pal[2]).toArray(c3, i * 3);
      ph[i] = Math.random();
    });
    cloth.setAttribute('aC1', new THREE.InstancedBufferAttribute(c1, 3));
    cloth.setAttribute('aC2', new THREE.InstancedBufferAttribute(c2, 3));
    cloth.setAttribute('aC3', new THREE.InstancedBufferAttribute(c3, 3));
    cloth.setAttribute('aPh', new THREE.InstancedBufferAttribute(ph, 1));
    for (const m of [flagM, stick]) { m.frustumCulled = false; m.instanceMatrix.needsUpdate = true; this.group.add(m); }
  }

  private waveT = -1;
  startWave() { this.waveT = 0; }

  update(dt: number, t: number) {
    this.uniforms.uTime.value = t;
    this.uniforms.uBall.value.lerp(this.watch, Math.min(1, dt * 6));
    this.excitement = Math.max(0, this.excitement - dt * 0.35);
    this.uniforms.uExcite.value = THREE.MathUtils.lerp(this.uniforms.uExcite.value, Math.min(1, this.excitement), Math.min(1, dt * 6));
    this.uniforms.uStand.value = THREE.MathUtils.lerp(this.uniforms.uStand.value, this.standing, Math.min(1, dt * 3));
    if (this.waveT >= 0) {
      this.waveT += dt;
      this.uniforms.uWave.value = -40 + this.waveT * 18;
      if (this.waveT > 5) { this.waveT = -1; this.uniforms.uWave.value = -100; }
    }
  }
}
