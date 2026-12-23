// Cenários 3D das batalhas: um palco comprido com fundo em profundidade.
import * as THREE from 'three';
import { hash, vnoise, smooth, brush, slab, Foliage, treeAt, bush, std, mesh, glow, props, shaft, skyDome, rockT } from './art.js';
import * as L from './lands.js';
import { BIOME } from './world.js';
const T = {
  mundo: { b: 'verde', sky: ['#3f97e0', '#a5dcf5', '#fdf1d6'], fog: '#cfe9ee', g: ['#8fcf5c', '#5fa94c'], path: '#e2c592', hemi: ['#ffffff', '#8fae7a', 1.9], sun: ['#fff0cf', 2.3] },
  norte: { b: 'neve', sky: ['#16305f', '#4a78b8', '#e9c9dc'], fog: '#a9c0e0', g: ['#ffffff', '#dfe9fa'], path: '#c9d5ea', hemi: ['#eef3ff', '#a3b2dc', 2.3], sun: ['#fff0dc', 2.2] },
  sol: { b: 'areia', sky: ['#e0784f', '#f7b46a', '#fff0c4'], fog: '#f6cf94', g: ['#f3cf8c', '#dfae68'], path: '#f7dca6', hemi: ['#fff0d6', '#c98f6a', 1.75], sun: ['#ffd79a', 2.5] },
  santuario: { b: 'mar', sky: ['#061536', '#123a7a', '#2f77b8'], fog: '#164a8c', g: ['#7fb2d8', '#4f82b4'], path: '#a9c9e8', hemi: ['#b9d6ff', '#5b4fa8', 1.9], sun: ['#bfe6ff', 1.7], stone: 1 },
};
export function arena(theme) {
  const t = T[theme] || T.mundo, B = BIOME[t.b], S = new THREE.Scene(), st = new THREE.Group(), anim = [], C = c => new THREE.Color(c); S.background = C(t.sky[1]); S.fog = new THREE.Fog(t.fog, 17, 62);
  S.add(new THREE.HemisphereLight(...t.hemi)); const sun = new THREE.DirectionalLight(...t.sun); sun.position.set(-8, 15, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 1024); const c = sun.shadow.camera; c.left = -15; c.right = 15; c.top = 10; c.bottom = -9; c.far = 45; sun.shadow.bias = -.0009; sun.shadow.normalBias = .03; S.add(sun, sun.target);
  const sky = skyDome(...t.sky, theme !== 'santuario' && theme !== 'norte'); sky.position.y = -4; S.add(sky);
  const leaf = new Foliage('leaf'), tuft = new Foliage('tuft', 1), flor = new Foliage('flower', 1), kelp = new Foliage('kelp', 1), rk = new L.Rocks(B.rock);
  const H = (x, z) => z > -2.6 ? 0 : (smooth(-2.6, -9, z) * 1.1 + smooth(-9, -24, z) * 3.6) * (.45 + vnoise(x * .13 + 7, z * .16) * 1.1) * (t.stone ? .12 : 1);
  const g = new THREE.PlaneGeometry(76, 78, 114, 117).rotateX(-Math.PI / 2).translate(0, 0, 1), p = g.attributes.position, col = [], q = C(), a = C(t.g[0]), b = C(t.g[1]), d = C(t.path); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, H(x, z)); q.copy(a).lerp(b, vnoise(x * .4, z * .4)); q.lerp(d, (1 - smooth(.7, 1.7, Math.abs(z - .1) + (vnoise(x * .9, z * 2) - .5) * .9)) * .85); col.push(q.r, q.g, q.b); g.attributes.uv.setXY(i, x * (t.stone ? .25 : .16), z * (t.stone ? .25 : .16)); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); S.add(mesh(g, new THREE.MeshLambertMaterial({ map: t.stone ? slab() : brush(), vertexColors: true })));
  const put = (o, x, z, s = 1, r = 0, y = 0) => { o.position.set(x, H(x, z) + y, z); o.scale.setScalar(s); o.rotation.y = r; st.add(o); return o; };
  if (!t.stone) {
    for (let i = 0; i < 800; i++) { const x = hash(i, 1) * 36 - 18, z = i % 4 ? hash(i, 2) ** 1.4 * -9 + 3.6 : 3 + hash(i, 2) * 9; if (Math.abs(z - .1) < 1.25 || (theme === 'sol' && i % 5)) continue; tuft.add(x, H(x, z) - .03, z, .13 + hash(i, 3) * .22, B.tuft[i % 3]); if (i % 7 === 0) flor.add(x + .2, H(x, z) - .02, z, .16, B.flowers[i % B.flowers.length]); if (i % 23 === 0) rk.add(x, H(x, z), z, .12 + hash(i, 4) * .22, hash(i, 5)); }
    for (let i = 0; i < 46; i++) { const far = i > 13, x = far ? hash(i, 6) * 54 - 27 : -19 + i * 2.9 + hash(i, 6), z = far ? -11 - hash(i, 7) * 13 : -4.8 - hash(i, 7) * 3.4, s = 1.15 + hash(i, 8) * .6; if (Math.abs(x) < 4.6 && z > -14 && theme !== 'mundo') continue; if (theme === 'norte') L.pine(st, x, H(x, z) - .05, z, s * 1.25, i); else if (theme === 'sol') { if (i % 2) L.palm(leaf, st, x, H(x, z) - .05, z, s * 1.1, i); } else treeAt(leaf, st, x, H(x, z) - .05, z, s * 1.1, i * 3, i % 11 === 5 ? 3 : i % 3); }
    for (let i = 0; i < 16; i++) { const x = -18 + i * 2.4 + hash(i, 9), z = -2.9 - hash(i, 10) * 1.6; if (theme === 'mundo') bush(leaf, x, H(x, z), z, .5 + hash(i) * .4, i); rk.add(x + 1, H(x, z), z - .3, .3 + hash(i, 12) * .5, hash(i, 13)); }
  }
  if (theme === 'mundo') for (let i = 0; i < 7; i++) { const m = mesh(new THREE.ConeGeometry(5 + hash(i) * 4, 7 + hash(i, 2) * 6, 7, 3), std(i % 2 ? '#8fa9bd' : '#7f9cb5', rockT()), -30 + i * 10, 2, -33 - hash(i, 3) * 5); m.castShadow = false; st.add(m); }
  if (theme === 'norte') {
    put(L.longhouse(5, 3.4, 1), -6.5, -9.6, 1.15, .35); put(L.longhouse(4, 3, 3), 8.2, -10.5, 1.15, -.4); put(L.runestone(2.4, 3), -2.7, -4.6, 1.1); put(L.runestone(1.9, 6), 3.3, -4.2, 1.1); put(L.guardian('lobo'), .4, -6.6, 1.5);
    for (let i = 0; i < 7; i++) { const m = mesh(new THREE.ConeGeometry(5 + hash(i) * 4, 9 + hash(i, 2) * 8, 7, 3), std('#8fa6cc', rockT()), -30 + i * 10, 2.5, -34 - hash(i, 3) * 5), s = mesh(new THREE.ConeGeometry(2.6, 4.6, 7, 2), std('#ffffff', rockT()), m.position.x, 7.2 + hash(i, 2) * 4, m.position.z); m.castShadow = s.castShadow = false; st.add(m, s); }
    const au = new THREE.Mesh(new THREE.PlaneGeometry(90, 26), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, uniforms: { T: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float T;varying vec2 u;void main(){vec3 c=vec3(0.);for(int i=0;i<3;i++){float f=float(i);float y=.3+.16*f+.09*sin(u.x*(7.+f*3.)+T*.3+f*2.)+.04*sin(u.x*23.-T*.5+f);float a=smoothstep(y-.015,y+.02,u.y)*smoothstep(y+.42,y,u.y);a*=.6+.4*sin(u.x*90.+f*9.+T);c+=mix(vec3(.15,1.,.62),vec3(.5,.35,1.),smoothstep(y,y+.35,u.y))*a*.42;}gl_FragColor=vec4(c*smoothstep(0.,.12,u.x)*smoothstep(1.,.88,u.x),1.);}' })); au.position.set(0, 17, -44); S.add(au); anim.push((dt, T) => { au.material.uniforms.T.value = T; });
  }
  if (theme === 'sol') {
    put(L.pyramid(15), -11, -29, 1, .4, -1); put(L.pyramid(10), 9, -31, 1, .2, -1); put(L.pyramid(6), 17, -26, 1, .5, -.6); for (const x of [-7.6, -4.4, 4.6, 7.8]) put(L.lotus(Math.abs(x) > 5 ? 3 : 1.4), x, -4.7, 1.15); put(L.obelisk(3.6), -2.2, -6.2, 1.2); put(L.obelisk(3.6), 2.4, -6.2, 1.2); put(L.guardian('esfinge'), .1, -7.2, 1.7); put(L.adobe(4, 3, 1), 12, -8, 1.2, -.4); put(L.adobe(4, 3, 2), -12.5, -8, 1.2, .4);
    const s = glow('#ffd98a', 24, .85); s.position.set(3, 10, -42); s.material.fog = false; S.add(s);
  }
  if (t.stone) {
    for (let i = 0; i < 9; i++) { const x = -16 + i * 4; put(props.pillar(i === 6 ? 1.2 : 3.6), x, -4.6, 1.15); put(props.pillar(3.6), x + 2, -10, 1.4); if (i < 8) { const s = shaft(17, 3.4, '#7fd6ff', .17); s.position.set(x + 1, 5, -7 - i % 3 * 3); s.rotation.z = -.2; S.add(s); } } for (const x of [-10, -2, 6, 14]) put(props.arch(3.4), x, -4.6, 1.15);
    for (let i = 0; i < 15; i++) { const x = -17 + i * 2.4 + hash(i), z = -3 - hash(i, 2) * 2; if (i % 2) put(props.coral(['#ff8296', '#ffb35c', '#b98cff'][i % 3], i), x, z, 1.1 + hash(i, 3) * .7); else put(props.crystal(i, ['#6fe6ff', '#a98cff'][i % 2]), x, z, 1); for (let k = 0; k < 5; k++) kelp.add(x + hash(k, i) * 1.4, 0, z - .5 - hash(i, k), .7 + hash(k) * .8, ['#3fc0a8', '#2f8fae', '#7bd0a0'][k % 3], [0, 1, 0], 1, 0, .5); }
    for (let i = 0; i < 26; i++) { const s = glow('#8fe6ff', .1 + hash(i) * .2, .75), x = hash(i, 5) * 24 - 12, z = 1 - hash(i, 6) * 9, v = .4 + hash(i, 7) * .6; S.add(s); anim.push((dt, T) => s.position.set(x + Math.sin(T + i) * .2, (T * v + i) % 8, z)); }
  }
  if (theme === 'norte' || theme === 'sol') for (let i = 0; i < 80; i++) { const n = theme === 'norte', s = glow(n ? '#ffffff' : '#ffe2a8', .07 + hash(i) * .1, n ? .95 : .6); if (n) s.material.blending = THREE.NormalBlending; S.add(s); const x = hash(i, 5) * 26, z = 3 - hash(i, 6) * 12, v = .6 + hash(i, 7); anim.push((dt, T) => s.position.set((x + T * v * (n ? .5 : 2.4)) % 26 - 13, n ? 8 - (T * v * 1.3 + i) % 8 : .3 + hash(i, 8) * 5 + Math.sin(T + i) * .3, z)); }
  S.add(L.bake(st), rk.mesh()); for (const f of [leaf, tuft, flor, kelp]) if (f.d.p.length) S.add(f.mesh(f === leaf)); S.userData.anim = anim; return S;
}
