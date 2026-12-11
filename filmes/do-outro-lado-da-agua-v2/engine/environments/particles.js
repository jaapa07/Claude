// GPU particles (deterministic: every position is a pure function of the time uniform).
// kinds: 'rain' (streaks), 'dot' (dust / fireflies / sparkles, twinkling), 'lantern' (warm sky lanterns rising, sway).
// box: [x0, x1, y0, y1, z0, z1]; vel: [vx, vy] m/s; the y range wraps so the field never runs out.
import * as THREE from 'three';
import { mulberry } from '../core/lib.js';
export function particles(S, o = {}) {
  const n = o.n ?? 300, R = mulberry(o.seed ?? 7), box = o.box ?? [-.15, .15, 0, .2, -.08, 0];
  const pos = new Float32Array(n * 3), rnd = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { for (let j = 0; j < 4; j++) rnd[i * 4 + j] = R(); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('rnd', new THREE.BufferAttribute(rnd, 4));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 10);
  const kind = { rain: 0, dot: 1, lantern: 2 }[o.kind ?? 'dot'];
  const U = { t: { value: 0 }, k: { value: 1 }, px: { value: globalThis.__PX ?? 1 }, size: { value: o.size ?? 6 }, col: { value: new THREE.Color(o.col ?? '#dfefff').multiplyScalar(o.gain ?? 1) },
    b0: { value: new THREE.Vector3(box[0], box[2], box[4]) }, b1: { value: new THREE.Vector3(box[1], box[3], box[5]) }, vel: { value: new THREE.Vector2(...(o.vel ?? [0, -.3])) },
    attract: { value: new THREE.Vector4(0, 0, 0, 0) } };
  const m = new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: o.blend === 'normal' ? THREE.NormalBlending : THREE.AdditiveBlending,
    vertexShader: `attribute vec4 rnd; uniform float t, px, size; uniform vec3 b0, b1; uniform vec2 vel; uniform vec4 attract; varying vec4 vR; varying float vTw;
      void main(){ vR = rnd; vec3 s = b1 - b0; float sp = .7 + .6 * rnd.w; vec3 p = b0 + rnd.xyz * s;
        p.xy += vel * t * sp;
        ${kind === 2 ? 'p.x += .004 * sin(t * .8 + rnd.x * 30.);' : kind === 1 ? 'p.x += .003 * sin(t * (.5 + rnd.y) + rnd.z * 40.); p.y += .002 * sin(t * (.4 + rnd.x) + rnd.w * 20.);' : ''}
        p.y = b0.y + mod(p.y - b0.y, s.y); p.x = b0.x + mod(p.x - b0.x, s.x);
        if (attract.w > 0.) p.xy = mix(p.xy, attract.xy + (p.xy - attract.xy) * .15, attract.w * smoothstep(0., 1., rnd.w));
        vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
        vTw = ${kind === 1 ? '.35 + .65 * pow(.5 + .5 * sin(t * (1.5 + 3. * rnd.y) + rnd.x * 60.), 3.)' : '1.'};
        gl_PointSize = size * px * (.6 + .8 * rnd.y) * .1 / -mv.z; }`,
    fragmentShader: `uniform vec3 col; uniform float k; varying vec4 vR; varying float vTw;
      void main(){ vec2 c = gl_PointCoord - .5; float a;
        ${kind === 0 ? 'a = smoothstep(.5, 0., abs(c.x) * 9.) * smoothstep(.5, .1, abs(c.y)) * .55;' : kind === 2 ? 'float r = length(c * vec2(1.25, 1.)); a = smoothstep(.5, .2, r) + .5 * smoothstep(.5, 0., r);' : 'float r = length(c); a = pow(max(0., 1. - r * 2.), 2.);'}
        vec3 cc = col ${kind === 2 ? '* mix(vec3(1., .55, .25), vec3(1., .85, .5), smoothstep(.3, -.2, c.y))' : ''};
        gl_FragColor = vec4(cc * a * k * vTw, ${o.blend === 'normal' ? 'a * k' : '1.'}); }` }));
  m.frustumCulled = false; m.renderOrder = o.order ?? 14; (o.parent || S.scene).add(m);
  m.userData = { set(t, k = 1) { U.t.value = t; U.k.value = k; m.visible = k > .001; }, attract(x, y, k) { U.attract.value.set(x, y, 0, k); }, U };
  return m;
}
