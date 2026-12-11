// Small shared helpers for set building: neutral paper colour + tint, cut-outs, window lights, additive glows.
import * as THREE from 'three';
import { clamp, lerp } from './lib.js';

export const PAPER = '#9a9a9a', BASE = new THREE.Color(PAPER).r;
export const tint = (m, hex, k = 1) => { m.material.color.set(hex).multiplyScalar(k / BASE); return m; };
export const cut = (x, fn) => { x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; x.strokeStyle = '#000'; fn(); x.restore(); };
export const rr = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
export const ell = (x, cx, cy, rx, ry, rot = 0) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2); x.fill(); };
export const poly = (x, pts) => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill(); };

// window light: unlit plane behind a cut hole. set(k 0…1, flicker)
const WOFF = new THREE.Color('#0a1028');
export function winLight(S, x, y, z, w, h, col = '#ffb45a', gain = 2.4, off = WOFF) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: off.clone() }));
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = false;
  const on = new THREE.Color(col).multiplyScalar(gain), off2 = off.clone();
  m.userData.set = (k, fl = 1) => { m.material.color.copy(off2).lerp(on, clamp(k)).multiplyScalar(k > 0 ? lerp(1, fl, clamp(k)) : 1); };
  m.userData.set(0); S.scene.add(m); return m;
}
// soft additive glow disc (lamps, lanterns, the golden water)
export function glow(S, r, col = '#ffd590') {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.ShaderMaterial({ uniforms: { col: { value: new THREE.Color(col) }, k: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 vUv; uniform vec3 col; uniform float k; void main(){ float r = length(vUv - .5) * 2.; gl_FragColor = vec4(col * k * (pow(max(0., 1. - r), 3.) * .8 + pow(max(0., 1. - r * 3.5), 2.) * .9), 1.); }' }));
  m.renderOrder = 12; m.userData.set = k => { m.material.uniforms.k.value = k; m.visible = k > .001; }; m.userData.set(0); (S.scene || S).add(m); return m;
}
