// core.js — the Engine: renderer, world lighting, post-processing, deterministic seek(t), motion-blur accumulation.
// Everything visible is a pure function of the episode time t, so any frame can be rendered alone, in any order.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { FUR } from './fur.js';
import { tex } from './util.js';

export const QUALITY = {
  preview: { shells: 6, shadow: 2048, samples: 0, bloom: true, dof: 16, mb: 1, scale: 1 },
  final: { shells: 16, shadow: 4096, samples: 4, bloom: true, dof: 32, mb: 3, scale: 1 },
  uhd: { shells: 14, shadow: 4096, samples: 2, bloom: true, dof: 24, mb: 2, scale: 1 },   // 4K delivery: MSAA x2 is plenty at this pixel density
};

const DOF_SHADER = {
  uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, focus: { value: 3 }, aperture: { value: 0.02 }, maxBlur: { value: 0.012 },
    near: { value: 0.1 }, far: { value: 200 }, aspect: { value: 9 / 16 }, taps: { value: 24 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse, tDepth; uniform float focus, aperture, maxBlur, near, far, aspect; uniform int taps; varying vec2 vUv;
    float lin(float d){ float z = d*2.0-1.0; return 2.0*near*far/(far+near-z*(far-near)); }
    float cocZ(float z){ return clamp(aperture * abs(z - focus) / max(z, 0.001), 0.0, maxBlur); }
    void main(){
      float z0 = lin(texture2D(tDepth, vUv).x); float c0 = cocZ(z0);
      vec3 acc = texture2D(tDiffuse, vUv).rgb; float wsum = 1.0;
      const float GA = 2.39996323;
      for (int i = 1; i < 48; i++) {
        if (i >= taps) break;
        float r = sqrt(float(i) / float(taps)) * max(c0, maxBlur * 0.999);
        float a = float(i) * GA; vec2 uv = vUv + vec2(cos(a) * aspect, sin(a)) * r;
        float zs = lin(texture2D(tDepth, uv).x); float cs = cocZ(zs);
        float w = smoothstep(r * 0.85, r, cs);
        if (zs > z0 + 0.03) w *= smoothstep(r * 0.85, r, c0);
        acc += texture2D(tDiffuse, uv).rgb * w; wsum += w;
      }
      gl_FragColor = vec4(acc / wsum, 1.0);
    }`,
};

const GRADE_SHADER = {
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, vignette: { value: 0.32 }, grain: { value: 0.035 }, warm: { value: 0.06 }, fade: { value: 0 }, flash: { value: 0 }, sat: { value: 1.08 }, aspect: { value: 9 / 16 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float time, vignette, grain, warm, fade, flash, sat, aspect; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
    void main(){
      vec2 d = vUv - 0.5;
      // subtle lens chroma toward the corners
      float k = dot(d,d) * 0.006;
      vec3 c = vec3(texture2D(tDiffuse, vUv + d*k).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - d*k).b);
      float l = dot(c, vec3(0.2126,0.7152,0.0722));
      c = mix(vec3(l), c, sat);
      c *= vec3(1.0 + warm, 1.0 + warm*0.35, 1.0 - warm*0.6);            // warm grade (linear space)
      c = mix(c, c * vec3(0.92,0.96,1.08), smoothstep(0.4, 0.0, l) * 0.35); // cool shadows
      float v = smoothstep(0.85, 0.2, length(d * vec2(aspect*1.25, 1.0)));
      c *= mix(1.0 - vignette, 1.0, v);
      c += (h(vUv * 1000.0 + time) - 0.5) * grain * (0.35 + l);
      c = mix(c, vec3(0.0), fade); c += flash;
      gl_FragColor = vec4(c, 1.0);
    }`,
};

const ACC_SHADER = {
  uniforms: { tDiffuse: { value: null }, w: { value: 1 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float w; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(tDiffuse, vUv).rgb * w, 1.0); }`,
};

export class Engine {
  constructor({ width = 1080, height = 1920, quality = 'preview', canvas } = {}) {
    this.W = width; this.H = height; this.Q = QUALITY[quality] || QUALITY.preview; this.qualityName = quality;
    FUR.shells = this.Q.shells;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    r.setPixelRatio(1); r.setSize(width, height, false);
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0; r.outputColorSpace = THREE.SRGBColorSpace;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(35, width / height, 0.05, 200);
    this.updaters = [];       // (t) => void, called in order every frame
    this.view = { focus: 3, aperture: 0.0, mb: 1, shutter: 0.5, fade: 0, flash: 0, exposure: 1 };
    this.hud = new THREE.Scene(); this.hudCam = new THREE.OrthographicCamera(-1, 1, 1, -1, -1, 1);
    this.buildLights(); this.buildPost();
  }
  add(o) { this.scene.add(o); return o; }
  on(fn) { this.updaters.push(fn); return fn; }

  buildLights() {
    const s = this.scene;
    s.fog = new THREE.FogExp2(0xf3dcc0, 0.028);
    const sun = this.sun = new THREE.DirectionalLight(0xfff0d8, 3.4);
    sun.castShadow = true; sun.shadow.mapSize.set(this.Q.shadow, this.Q.shadow);
    const sc = sun.shadow.camera; sc.left = -4.5; sc.right = 4.5; sc.top = 4.5; sc.bottom = -4.5; sc.near = 0.5; sc.far = 40;
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.012; sun.shadow.radius = 4;
    this.sunDir = new THREE.Vector3(-0.55, 1.0, 0.45).normalize();
    s.add(sun, sun.target);
    this.hemi = new THREE.HemisphereLight(0xcfe4ff, 0x8a6a48, 0.9); s.add(this.hemi);
    // sky dome
    const sky = new THREE.Mesh(new THREE.SphereGeometry(120, 32, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color('#7fb4ea') }, mid: { value: new THREE.Color('#cfe3f2') }, bot: { value: new THREE.Color('#f6dcb8') }, stars: { value: 0 }, clouds: { value: 1 }, cloudCol: { value: new THREE.Color('#ffffff') } },
      vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `uniform vec3 top, mid, bot, cloudCol; uniform float stars, clouds; varying vec3 vP;
        float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
        void main(){ float y = vP.y; vec3 c = y > 0.15 ? mix(mid, top, smoothstep(0.15, 0.7, y)) : mix(bot, mid, smoothstep(-0.05, 0.15, y));
          vec2 q = vP.xz / max(0.2, vP.y) * 1.5; float cl = n(q) * 0.6 + n(q * 2.3) * 0.3 + n(q * 5.1) * 0.1; c = mix(c, cloudCol, smoothstep(0.55 - 0.35 * max(clouds - 1.0, 0.0), 0.85, cl) * smoothstep(0.1, 0.4, y) * 0.8 * min(clouds, 1.0));
          vec2 sq = floor(vP.xz / max(0.15, vP.y) * 90.0); float st = step(0.996, h(sq)) * (0.5 + 0.5 * h(sq + 3.1)); c += vec3(1.0, 0.95, 0.85) * st * stars * smoothstep(0.12, 0.45, y);
          gl_FragColor = vec4(c, 1.0); }` }));
    sky.renderOrder = -10; s.add(sky); this.sky = sky;
  }

  async loadEnv(path = '/assets/hdri/chinese_garden_1k.hdr') {
    const hdr = await new RGBELoader().loadAsync(path);
    const pm = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pm.fromEquirectangular(hdr).texture; this.scene.environmentIntensity = 0.55;
    hdr.dispose(); pm.dispose();
  }

  buildPost() {
    const { W, H } = this;
    const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: this.Q.samples });
    rt.depthTexture = new THREE.DepthTexture(W, H); rt.depthTexture.type = THREE.UnsignedIntType;
    const comp = this.composer = new EffectComposer(this.renderer, rt);
    comp.setPixelRatio(1); comp.setSize(W, H);
    // the clone shares the depth texture's source; give the second buffer its own so reading one while writing the other is legal
    comp.renderTarget2.depthTexture = new THREE.DepthTexture(W, H); comp.renderTarget2.depthTexture.type = THREE.UnsignedIntType;
    comp.addPass(new RenderPass(this.scene, this.camera));
    const dof = this.dof = new ShaderPass(DOF_SHADER); const cam = this.camera;
    const baseRender = dof.render.bind(dof);
    dof.render = (r, w, read, dt, m) => { dof.uniforms.tDepth.value = read.depthTexture; dof.uniforms.near.value = cam.near; dof.uniforms.far.value = cam.far; baseRender(r, w, read, dt, m); };
    dof.uniforms.aspect.value = H / W; dof.uniforms.taps.value = this.Q.dof;
    comp.addPass(dof);
    if (this.Q.bloom) { this.bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.35, 0.55, 0.85); comp.addPass(this.bloom); }
    this.grade = new ShaderPass(GRADE_SHADER); this.grade.uniforms.aspect.value = W / H; comp.addPass(this.grade);
    comp.addPass(new OutputPass());
    // motion blur accumulation
    this.acc = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
    this.accQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ ...ACC_SHADER, uniforms: THREE.UniformsUtils.clone(ACC_SHADER.uniforms), blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true }));
    this.copyQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ ...ACC_SHADER, uniforms: THREE.UniformsUtils.clone(ACC_SHADER.uniforms), depthTest: false, depthWrite: false }));
    this.quadScene = new THREE.Scene(); this.quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  }

  /** set every object to time t */
  seek(t) {
    this.t = t;
    for (const u of this.updaters) u(t);
    // keep the shadow frustum around what the camera looks at (sharp shadows on a long street)
    const c = this.view.center || new THREE.Vector3(0, 0, 0);
    this.sun.position.copy(c).addScaledVector(this.sunDir, 18); this.sun.target.position.copy(c); this.sun.target.updateMatrixWorld();
    const d = this.dof.uniforms; d.focus.value = this.view.focus; d.aperture.value = this.view.aperture; d.maxBlur.value = this.view.maxBlur ?? 0.012;
    const g = this.grade.uniforms; g.time.value = (t * 30) % 1000; g.fade.value = this.view.fade; g.flash.value = this.view.flash;
    this.renderer.toneMappingExposure = this.view.exposure * (this.view.moodExposure ?? 1);
  }

  /** render the frame at t (with motion blur when the current shot asks for it) */
  renderFrame(t, fps = 30) {
    this.seek(t);
    const n = Math.min(this.view.mb || 1, this.Q.mb);
    if (n <= 1) { this.composer.renderToScreen = true; this.composer.render(); this.renderHud(); return; }
    const r = this.renderer, shutter = this.view.shutter / fps;
    this.composer.renderToScreen = false;
    this.quadScene.clear(); this.quadScene.add(this.accQuad);
    r.setRenderTarget(this.acc); r.setClearColor(0x000000, 1); r.clear();
    for (let k = 0; k < n; k++) {
      this.seek(t + shutter * (k / (n - 1) - 0.5));
      this.composer.render();
      this.accQuad.material.uniforms.tDiffuse.value = this.composer.readBuffer.texture; this.accQuad.material.uniforms.w.value = 1 / n;
      r.setRenderTarget(this.acc); r.autoClear = false; r.render(this.quadScene, this.quadCam); r.autoClear = true;
    }
    this.seek(t);
    this.quadScene.clear(); this.quadScene.add(this.copyQuad); this.copyQuad.material.uniforms.tDiffuse.value = this.acc.texture; this.copyQuad.material.uniforms.w.value = 1;
    const tm = r.toneMapping; r.toneMapping = THREE.NoToneMapping; r.setRenderTarget(null); r.render(this.quadScene, this.quadCam); r.toneMapping = tm;
    this.renderHud();
  }
  renderHud() { if (!this.hud.children.some(c => c.visible)) return; const r = this.renderer; r.setRenderTarget(null); r.autoClear = false; r.render(this.hud, this.hudCam); r.autoClear = true; }

  /** wait until every texture has loaded */
  async ready() { await this.loadEnv(); for (let i = 0; i < 600 && tex.pending > 0; i++) await new Promise(r => setTimeout(r, 50)); }
}
