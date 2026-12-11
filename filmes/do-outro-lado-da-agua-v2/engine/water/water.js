// The water between the worlds: a shimmering surface line (moving highlights), a deep veil over the mirrored side with
// slow caustic bands, ripple rings, a golden mode (the "connection"), a drying mode (dry earth closes in from the sides),
// and a whirl mode (the water spins). All driven by time → deterministic.
import * as THREE from 'three';
const V = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
export function water(S, o = {}) {
  const W = o.w ?? 1.4;
  // surface: bright thin band with travelling glints; gold mixes the colour and widens it
  const surfU = { t: { value: 0 }, gold: { value: 0 }, k: { value: o.k ?? 1 }, dry: { value: 0 }, whirl: { value: 0 } };
  const surf = new THREE.Mesh(new THREE.PlaneGeometry(W, .012), new THREE.ShaderMaterial({ uniforms: surfU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: V,
    fragmentShader: `varying vec2 vUv; uniform float t, gold, k, dry, whirl;
      void main(){ float x = (vUv.x - .5) * ${W.toFixed(3)}; float y = (vUv.y - .5) * .012;
        float wv = .0006 * sin(x * 180. + t * 2.3) + .0004 * sin(x * 410. - t * 3.1);
        float w = .0011 + gold * .0011; float band = exp(-pow((y - wv) / w, 2.));
        float gl = pow(max(0., sin(x * 90. - t * 1.7) * sin(x * 37. + t * .9)), 4.) * 1.6;
        float open = 1. - smoothstep(dry * .09 - .004, dry * .09, abs(x)) * step(.001, dry);
        vec3 c = mix(vec3(.85, .95, 1.), vec3(1., .78, .35), gold);
        gl_FragColor = vec4(c * band * (1. + gl + gold * 1.1) * k * (1. - (1. - open) * step(.001, dry)) , 1.); }` }));
  surf.position.set(0, 0, -.019); surf.renderOrder = 11; S.scene.add(surf);
  // veil over the night side: tinted, with soft horizontal caustic bands that slide; gold warms it; whirl swirls it
  const veilU = { t: { value: 0 }, gold: { value: 0 }, op: { value: o.veil ?? .16 }, whirl: { value: 0 }, c0: { value: new THREE.Vector2(0, 0) } };
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(W, .5), new THREE.ShaderMaterial({ uniforms: veilU, transparent: true, depthWrite: false, vertexShader: V,
    fragmentShader: `varying vec2 vUv; uniform float t, gold, op, whirl; uniform vec2 c0;
      void main(){ vec2 p = vec2((vUv.x - .5) * ${W.toFixed(3)}, (vUv.y - 1.) * .5); vec2 d = p - c0; float r = length(d);
        float a = atan(d.y, d.x) + whirl * 6. / (1. + r * 40.); vec2 q = c0 + r * vec2(cos(a), sin(a));
        float b = .5 + .5 * sin(q.y * 700. + sin(q.x * 60. + t * .8) * 2.5 + t * 1.2); b = pow(b, 10.) * exp(q.y * 45.) * (.6 + .4 * sin(q.x * 23. - t * .5));
        float spiral = whirl * pow(.5 + .5 * sin(a * 5. - r * 300. + t * 4.), 6.) * exp(-r * 18.);
        vec3 deep = mix(vec3(.04, .16, .32), vec3(.45, .3, .08), gold);
        gl_FragColor = vec4(deep + vec3(.6, .8, 1.) * (b * .35 + spiral) + vec3(1., .8, .4) * gold * .14 * exp(p.y * 25.), op * (1. - .5 * exp(p.y * 60.)) + b * .06 + spiral * .4 + gold * .05 * exp(p.y * 25.)); }` }));
  veil.position.set(0, -.25, -.021); veil.renderOrder = 9; S.scene.add(veil);
  // dry earth that closes in from both sides (shader: cracked clay, hole of half-width hw centred at x0)
  const dryU = { hw: { value: 1 }, x0: { value: 0 } };
  const dry = new THREE.Mesh(new THREE.PlaneGeometry(W, .3), new THREE.ShaderMaterial({ uniforms: dryU, transparent: true, depthWrite: false, vertexShader: V,
    fragmentShader: `varying vec2 vUv; uniform float hw, x0;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main(){ vec2 p = vec2((vUv.x - .5) * ${W.toFixed(3)}, (vUv.y - 1.) * .3); float dx = abs(p.x - x0);
        float edge = hw * (1. + .15 * sin(p.y * 300.) + .1 * sin(p.y * 77.)) * smoothstep(-.3, -.002, p.y * 1.) ;
        float a = smoothstep(edge, edge + .003, dx); if (a < .01) discard;
        vec2 g = p * 160.; vec2 i = floor(g), f = fract(g); float m = 1.;
        for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = vec2(x, y); vec2 r = o + vec2(h(i + o), h(i + o + 7.)) - f; m = min(m, dot(r, r)); }
        float crack = smoothstep(.0, .08, m);
        vec3 c = mix(vec3(.36, .25, .16), vec3(.62, .47, .32), crack) * (.9 + .2 * h(i));
        gl_FragColor = vec4(c, a); }` }));
  dry.position.set(0, -.15, -.0185); dry.renderOrder = 13; dry.visible = false; S.scene.add(dry);
  // ripple rings
  const rings = [];
  for (let k = 0; k < 4; k++) { const r = new THREE.Mesh(new THREE.RingGeometry(.96, 1, 96), new THREE.MeshBasicMaterial({ color: '#e8f7ff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); r.position.z = -.018; r.renderOrder = 12; S.scene.add(r); rings.push(r); }
  const drops = [];   // ripple events [x0, t0, strength]
  return {
    surf, veil, dry, rings,
    drop(x0, t0, k = 1) { drops.push([x0, t0, k]); },
    gold(k) { surfU.gold.value = k; veilU.gold.value = k; },
    setDry(k, x0 = 0) { dry.visible = k > .001; dryU.hw.value = .7 * (1 - k) + .003; dryU.x0.value = x0; surfU.dry.value = k > .001 ? Math.max(.02, (1 - k) * 7.8) : 0; },
    whirl(k, c = [0, -.04]) { veilU.whirl.value = k; veilU.c0.value.set(...c); },
    tick(t) {
      surfU.t.value = t; veilU.t.value = t;
      let ri = 0;
      for (const [x0, t0, k] of drops) for (let j = 0; j < 2 && ri < rings.length; j++) {
        const u = (t - t0 - j * .45) / 2.2; if (u < 0 || u > 1) continue;
        const r = rings[ri++], s = .006 + .06 * u; r.position.x = x0; r.scale.set(s, s * .14, 1); r.material.opacity = .75 * (1 - u) * k;
      }
      for (; ri < rings.length; ri++) rings[ri].material.opacity = 0;
    },
  };
}
