// Árvores, arbustos e pedras. Perto: malha completa. Longe: retrato de 2 triângulos que ainda recebe a luz do sol.
import * as THREE from 'three';
import { Geo, corL } from './geo.js';
import { veste, U, GLSL } from './mat.js';
import { sorte, lerp, clamp, ruido } from './ruido.js';

const TAU = Math.PI * 2;
function atlasFolhas() {
  const S = 1024, h = S / 2, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d', { willReadFrequently: true }), r = sorte(12);
  const folha = (x, y, a, c, l, k) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = `rgb(${k},${k},${k})`; g.beginPath(); g.moveTo(-c / 2, 0); g.quadraticCurveTo(0, -l, c / 2, 0); g.quadraticCurveTo(0, l, -c / 2, 0); g.fill(); g.restore(); };
  // 0: folhas largas
  g.save(); g.beginPath(); g.rect(0, 0, h, h); g.clip(); for (let i = 0; i < 240; i++) { const a = r() * TAU, d = Math.sqrt(r()) * .39 * h; folha(h / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d, a + (r() - .5) * 2.2, 46 + r() * 34, 11 + r() * 9, 150 + i / 240 * 80 + r() * 25); } g.restore();
  // 1: agulhas
  g.save(); g.translate(h, 0); g.beginPath(); g.rect(0, 0, h, h); g.clip(); g.lineCap = 'round'; for (let i = 0; i < 520; i++) { const a = r() * TAU, d = Math.sqrt(r()) * .24 * h, x = h / 2 + Math.cos(a) * d, y = h / 2 + Math.sin(a) * d, b = a + (r() - .5) * 1.1, l = 40 + r() * 66, k = 120 + i / 520 * 110 + r() * 25; g.strokeStyle = `rgb(${k},${k},${k})`; g.lineWidth = 6 + r() * 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(b) * l, y + Math.sin(b) * l); g.stroke(); } g.restore();
  // 2: palma de coqueiro (u = largura, v = comprimento)   3: samambaia
  for (const [ox, n, amp, inc, esp] of [[0, 46, .46, 46, 9], [h, 30, .40, 22, 13]]) { g.save(); g.translate(ox, h); g.beginPath(); g.rect(0, 0, h, h); g.clip(); g.fillStyle = 'rgb(205,205,205)'; g.fillRect(h / 2 - 5, 8, 10, h - 8); for (let i = 0; i < n; i++) for (const l of [-1, 1]) { const t = i / n, y = h - 12 - t * (h - 40), w = amp * h * Math.sin(Math.PI * Math.min(1, .16 + t * .86)) ** .7, k = 165 + r() * 80; g.fillStyle = `rgb(${k},${k},${k})`; g.beginPath(); g.moveTo(h / 2, y + esp); g.quadraticCurveTo(h / 2 + l * w * .5, y - inc * .4, h / 2 + l * w, y - inc - r() * 8); g.quadraticCurveTo(h / 2 + l * w * .45, y - inc * .5 - esp, h / 2, y - esp); g.fill(); } g.restore(); }
  g.fillStyle = '#fff'; g.fillRect(S - 34, 0, 34, 34);
  const d = g.getImageData(0, 0, S, S), D = new Uint8Array(S * S * 4); for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = (j * S + i) * 4, q = ((S - 1 - j) * S + i) * 4, a = d.data[o + 3]; for (let c = 0; c < 3; c++) D[q + c] = a > 8 ? d.data[o + c] : 185; D[q + 3] = a; }
  const t = new THREE.DataTexture(D, S, S); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}

const branco = corL('#ffffff');
function copa(g, r, centros, n, t, cel, c, bal, C) { // C: centro da copa inteira
  for (const [x, y, z, R] of centros) for (let i = 0; i < n; i++) {
    const a = r() * TAU, w = r() * 2 - .75, q = Math.sqrt(Math.max(0, 1 - Math.min(1, w * w))), k = R * (.55 + .5 * r()), X = x + Math.cos(a) * q * k, Y = y + w * k * .72, Z = z + Math.sin(a) * q * k;
    const luz = clamp(.62 + .30 * (Y - C[1]) / C[3] + .22 * Math.hypot(X - C[0], Z - C[2]) / C[3], .42, 1.12), cc = c.clone().multiplyScalar(luz * (.88 + .24 * r()));
    g.carta(X, Y, Z, t * (.75 + .5 * r()), lerp(x, C[0], .45), lerp(y, C[1], .45) - R * .3, lerp(z, C[2], .45), r() * TAU, [(r() - .5) * 1.1, (r() - .5) * 1.1], cel, cc, bal * (.7 + .6 * r()));
  }
}
function fronde(g, r, x, y, z, a, L, larg, sobe, cai, cel, c, bal, seg = 5) {
  const dx = Math.cos(a), dz = Math.sin(a), u0 = (cel % 2) * .5, v0 = .5 - (cel / 2 | 0) * .5; let b0 = -1;
  for (let i = 0; i <= seg; i++) { const t = i / seg, X = x + dx * L * t * (1 - .15 * t), Y = y + sobe * t - cai * t * t, Z = z + dz * L * t * (1 - .15 * t), cc = c.clone().multiplyScalar(.62 + .5 * t), w = larg, dob = .32 * w; const b = g.p.length / 3; for (const s of [-1, 0, 1]) g.vert(X - dz * w * s, Y - Math.abs(s) * dob, Z + dx * w * s, -dz * s * .4 + dx * .2, 1, dx * s * .4 + dz * .2, cc, u0 + (s * .5 + .5) * .49 + .004, v0 + t * .485 + .006, bal * t * t); if (i) for (const k of [0, 1]) g.i.push(b0 + k, b0 + k + 1, b + k, b + k, b0 + k + 1, b + k + 1); b0 = b; }
}
const ESPECIES = [
  { nome: 'ipe', far: 1, col: .34, f() { const g = new Geo(), r = sorte(1), c = []; g.tubo([[0, -.3, 0], [.1, 1.2, .05], [-.05, 2.6, .12], [.12, 3.7, 0]], [.36, .24, .2, .16], '#6a5646', 8, .02); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + r() * .5, R = 1.5 + r() * 1.3, y = 5 + r() * 1.3; g.tubo([[.05, 2.5 + r(), .05], [Math.cos(a) * R * .5, y - 1.2, Math.sin(a) * R * .5], [Math.cos(a) * R, y, Math.sin(a) * R]], [.13, .08, .03], '#6a5646', 5, .1); c.push([Math.cos(a) * R, y + .2, Math.sin(a) * R, 1.35]); } c.push([0, 6.5, 0, 1.6], [.6, 5.6, -.4, 1.4]); copa(g, r, c, 15, .78, 0, branco, .17, [0, 5.2, 0, 3]); return g; } },
  { nome: 'cerrado', far: 1, col: .3, f() { const g = new Geo(), r = sorte(22), c = []; g.tubo([[0, -.3, 0], [.25, .7, .1], [-.1, 1.4, .2], [.35, 2.1, -.05]], [.28, .21, .18, .14], '#4a3a30', 7, .02); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + r() * .7, R = 1 + r() * 1.1, y = 2.8 + r() * 1.1; g.tubo([[.2, 1.6 + r() * .4, .05], [Math.cos(a + .5) * R * .6, y - .9, Math.sin(a + .5) * R * .6], [Math.cos(a) * R, y, Math.sin(a) * R]], [.12, .08, .04], '#4a3a30', 5, .05); c.push([Math.cos(a) * R, y + .1, Math.sin(a) * R, .95]); } copa(g, r, c, 13, .58, 0, corL('#9aa646'), .1, [0, 2.8, 0, 2.1]); return g; } },
  { nome: 'araucaria', far: 1, col: .4, f() { const g = new Geo(), r = sorte(33); g.tubo([[0, -.4, 0], [0, 4, .05], [.06, 9, 0], [0, 14.6, 0]], [.5, .36, .28, .12], '#5b4b42', 8, .12); const v1 = corL('#4b7a50'), P = [[9.4, 3.6, 7, 1.3], [11, 4.3, 8, 1.6], [12.5, 4.1, 8, 1.9], [13.8, 3.1, 7, 2], [14.6, 1.6, 5, 1.6]]; for (const [y, R, n, s] of P) for (let i = 0; i < n; i++) { const a = i / n * TAU + y + r() * .3, X = Math.cos(a), Z = Math.sin(a), q = R * (.88 + .2 * r()); g.tubo([[0, y - .5, 0], [X * q * .55, y - .55, Z * q * .55], [X * q, y + s * .45, Z * q]], [.1, .07, .04], '#54463c', 4, .14); for (const [t, dy, k] of [[1.02, .5 * s, 1.02], [.8, .12 * s, .8], [.98, .5 * s + .35, .8]]) for (let j = 0; j < 2; j++) { const lz = .72 + .3 * (y - 9) / 6 + .14 * (t - .8) * 4 + dy * .06; g.carta(X * q * t + (r() - .5) * .3, y + dy, Z * q * t + (r() - .5) * .3, k * (.8 + .3 * r()), X * q * .3, y - 1.4, Z * q * .3, r() * TAU, [1.0 + (r() - .5) * .7, (r() - .5) * .7], 1, v1.clone().multiplyScalar(lz * (.9 + .2 * r())), .2); } } return g; } },
  { nome: 'coqueiro', far: 1, col: .24, f() { const g = new Geo(), r = sorte(44), pt = [], rs = []; for (let i = 0; i <= 7; i++) { const t = i / 7; pt.push([1.5 * t * t, -.3 + 7.8 * t, .2 * t]); rs.push(lerp(.25, .13, t) + (i === 0 ? .1 : 0)); } g.tubo(pt, rs, '#8a7560', 8, .25, '#a89272'); const c = corL('#6fae4a'); for (let i = 0; i < 15; i++) { const a = i / 15 * TAU * 2.02 + r() * .2, k = i / 15; fronde(g, r, 1.5, 7.5, .2, a, 3.1 + r() * .8, .62, 1.9 - k * 2.2, 1.6 + k * .9, 2, c.clone().multiplyScalar(.85 + .25 * r()), .55); } for (let i = 0; i < 4; i++) g.bola(.16, '#7c5a30', 1.5 + Math.cos(i * 1.7) * .22, 7.3, .2 + Math.sin(i * 1.7) * .22, [1, 1.15, 1], 7); return g; } },
  { nome: 'mata', far: 1, col: .5, f() { const g = new Geo(), r = sorte(55), c = []; g.tubo([[0, -.5, 0], [.05, .8, 0], [.2, 4, .1], [0, 8.5, .1]], [.95, .5, .38, .24], '#5a4a3c', 9, .06); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + r() * .5, R = 2.6 + r() * 2.2, y = 7.6 + r() * 2.8; g.tubo([[.1, 5.5 + r() * 2, .1], [Math.cos(a) * R * .6, y - 1, Math.sin(a) * R * .6], [Math.cos(a) * R, y, Math.sin(a) * R]], [.18, .11, .05], '#5a4a3c', 5, .1); c.push([Math.cos(a) * R, y + .2, Math.sin(a) * R, 2.15]); } c.push([0, 11.6, 0, 2.5], [1, 10, .7, 2], [-1, 9.5, -.6, 2], [.4, 7.4, -1.6, 1.4]); copa(g, r, c, 15, 1.28, 0, corL('#5c9446'), .22, [0, 9, 0, 5.4]); return g; } },
  { nome: 'arbusto', col: 0, perto: .62, f() { const g = new Geo(), r = sorte(66); copa(g, r, [[0, .35, 0, .6], [.5, .3, .25, .5], [-.4, .28, .35, .48]], 9, .4, 0, corL('#7ea246'), .07, [0, .1, 0, 1]); return g; } },
  { nome: 'samambaia', col: 0, perto: .5, f() { const g = new Geo(), r = sorte(67); for (let i = 0; i < 10; i++) fronde(g, r, 0, .05, 0, i / 10 * TAU + r() * .4, 1 + r() * .5, .27, 1.15 - (i % 3) * .3, .85, 3, corL('#5fae48').clone().multiplyScalar(.8 + .3 * r()), .12, 4); return g; } },
  { nome: 'mandacaru', far: 1, col: .3, f() { const g = new Geo(), col = (x, z, y0, y1, r) => { const L = 14, b0 = g.p.length / 3, N = 9; for (let k = 0; k <= N; k++) { const t = k / N, R = r * (k === N ? .02 : t > .82 ? Math.sqrt(1 - ((t - .82) / .18) ** 2 * .96) : .86 + .14 * Math.min(1, t * 5)); for (let s = 0; s <= L * 2; s++) { const a = s / (L * 2) * TAU, q = R * (s % 2 ? 1 : .74); g.vert(x + Math.cos(a) * q, lerp(y0, y1, t), z + Math.sin(a) * q, Math.cos(a), t > .85 ? .8 : 0, Math.sin(a), corL(s % 2 ? '#7fae62' : '#3f7a4e'), .985, .985, .01 * t); } if (k) for (let s = 0; s < L * 2; s++) { const a = b0 + (k - 1) * (L * 2 + 1) + s, b = a + L * 2 + 1; g.i.push(a, b, a + 1, a + 1, b, b + 1); } } }; col(0, 0, -.2, 4.4, .3); for (const [a, h0, h1, d] of [[.4, 1.5, 3.7, .8], [2.6, 1.1, 3.2, .85], [4.4, 1.9, 4.1, .7]]) { const x = Math.cos(a) * d, z = Math.sin(a) * d; g.tubo([[0, h0 - .1, 0], [x * .7, h0, z * .7], [x, h0 + .35, z]], [.17, .19, .2], '#5b9458', 9); col(x, z, h0 + .1, h1, .21); g.bola(.09, '#e8468f', x, h1 + .02, z, [1, 1.2, 1], 7); } return g; } },
];
const tons = (e, s) => e === 0 ? (s < .62 ? [1, .72 + .1 * s, .035] : s < .86 ? [.86, .22 + .1 * s, .66] : [1, .93, .86]) : e === 7 ? [1, 1, 1] : [.84 + .34 * s, .9 + .18 * ((s * 7) % 1), .78 + .3 * ((s * 3) % 1)];
const LADO = 96, NC = 32;

export class Arvores {
  constructor(cena, ren, d, q) {
    this.q = q; const map = atlasFolhas(), R = q.arvoreR; this.R = R; this.veg = d.veg; const n = d.veg.length / 7, V = d.veg;
    const defs = 'attribute vec3 aTom; varying vec3 vT;', geos = ESPECIES.map(e => e.f().fim());
    // retratos
    const far = ESPECIES.map((e, i) => e.far ? i : -1).filter(i => i >= 0), C = 256, op = { minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true }, A = new THREE.WebGLRenderTarget(C * 4, C * far.length, op), B = new THREE.WebGLRenderTarget(C * 4, C * far.length, op);
    const ms = new THREE.ShaderMaterial({ uniforms: { map: { value: map }, modo: { value: 0 } }, side: THREE.DoubleSide, vertexShader: 'attribute vec3 color; varying vec3 c,n; varying vec2 v; void main(){ c=color; v=uv; n=normalize(mat3(modelViewMatrix)*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform sampler2D map; uniform float modo; varying vec3 c,n; varying vec2 v; void main(){ vec4 t=texture2D(map,v); if(t.a<.42) discard; float fo=1.-step(1.93,v.x+v.y); gl_FragColor=modo<.5?vec4(sqrt(c*t.rgb*t.rgb),1.):vec4(normalize(n)*.5+.5,mix(.02,1.,fo)); }' });
    const cS = new THREE.Scene(), cam = new THREE.OrthographicCamera(), tam = [], ac = ren.autoClear, cc = new THREE.Color(); ren.getClearColor(cc); const ca = ren.getClearAlpha(); ren.setClearColor(0, 0);
    for (const [k, rt] of [[0, A], [1, B]]) { ms.uniforms.modo.value = k; ren.setRenderTarget(rt); ren.clear(); ren.autoClear = false; far.forEach((e, l) => { const g = geos[e], bb = g.boundingBox, H = bb.max.y + .2, W = Math.max(-bb.min.x, bb.max.x, -bb.min.z, bb.max.z) + .1, S = Math.max(H, W * 2); tam[l] = S; const m = new THREE.Mesh(g, ms); cS.add(m); for (let v = 0; v < 4; v++) { m.rotation.y = -v * Math.PI / 2; Object.assign(cam, { left: -S / 2, right: S / 2, top: S, bottom: 0, near: -30, far: 30 }); cam.updateProjectionMatrix(); rt.viewport.set(v * C, l * C, C, C); ren.setRenderTarget(rt); ren.render(cS, cam); } cS.remove(m); }); ren.autoClear = ac; }
    ren.setRenderTarget(null); ren.setClearColor(cc, ca);
    // longe: um desenho só para a ilha inteira
    const ids = []; for (let i = 0; i < n; i++) if (far.includes(V[i * 7 + 3])) ids.push(i);
    const g = new THREE.InstancedBufferGeometry(), pl = new THREE.PlaneGeometry(1, 1); g.index = pl.index; g.setAttribute('position', pl.attributes.position); const a1 = new Float32Array(ids.length * 4), a2 = new Float32Array(ids.length * 2), a3 = new Float32Array(ids.length * 3);
    ids.forEach((i, k) => { const o = i * 7, l = far.indexOf(V[o + 3]); a1.set([V[o], V[o + 1], V[o + 2], V[o + 4] * tam[l]], k * 4); a2.set([V[o + 5], l], k * 2); a3.set(tons(V[o + 3], V[o + 6]), k * 3); });
    g.setAttribute('iP', new THREE.InstancedBufferAttribute(a1, 4)); g.setAttribute('iE', new THREE.InstancedBufferAttribute(a2, 2)); g.setAttribute('aTom', new THREE.InstancedBufferAttribute(a3, 3)); g.instanceCount = ids.length;
    const mf = veste(new THREE.MeshLambertMaterial(), { vida: 1, folha: .7, uni: { tA: { value: A.texture }, tB: { value: B.texture } },
      defs: `attribute vec4 iP; attribute vec2 iE; attribute vec3 aTom; varying vec3 vT, bR, bF; varying vec2 vU; vec3 pI;`,
      normalV: `vec3 objectNormal=vec3(0.,1.,0.); { vec3 f=normalize(vec3(uCam.x-iP.x,0.,uCam.z-iP.z)); vec3 r=vec3(f.z,0.,-f.x); float d=distance(uCam,iP.xyz); float vis=step(${(R - 16).toFixed(1)},d+iP.w); pI=iP.xyz+(r*position.x+vec3(0.,position.y+.5,0.))*iP.w*vis; float an=atan(f.x,f.z)-iE.x; float v=mod(floor(an/1.5707963+.5),4.); vU=vec2((v+position.x*.985+.5)/4.,(iE.y+(position.y+.5)*.985+.0075)/${far.length}.); vT=aTom; bR=r; bF=f; }`,
      posV: 'vec3 transformed=pI;', defsF: 'uniform sampler2D tA,tB; varying vec3 vT,bR,bF; varying vec2 vU; vec3 nI;',
      frag: `{ vec4 a=texture2D(tA,vU), b=texture2D(tB,vU); if(a.a<.38) discard; float d_=distance(vW,uCam); if(1.-smoothstep(${R.toFixed(1)},${(R - 14).toFixed(1)},d_)<=xadrez(gl_FragCoord.xy)) discard; vec3 c=a.rgb/a.a; c*=c; diffuseColor.rgb=c*mix(vec3(1.),vT,clamp(b.a/a.a,0.,1.)); vec3 n=normalize(b.rgb/a.a*2.-1.); nI=bR*n.x+vec3(0.,1.,0.)*n.y+bF*n.z; }`,
      fragN: '' });
    const ob = mf.onBeforeCompile; mf.onBeforeCompile = s => { ob(s); s.fragmentShader = s.fragmentShader.replace('normal=normalize(vNormal);', 'normal=normalize((viewMatrix*vec4(nI,0.)).xyz);'); };
    this.longe = new THREE.Mesh(g, mf); this.longe.frustumCulled = false; cena.add(this.longe);
    // perto: listas refeitas quando a câmera anda
    this.cel = [...Array(NC * NC)].map(() => []); const M = this.M = new Float32Array(n * 16), T = this.T = new Float32Array(n * 3), mt = new THREE.Matrix4(), qt = new THREE.Quaternion(), ey = new THREE.Euler();
    for (let i = 0; i < n; i++) { const o = i * 7, s = V[o + 4]; ey.set(0, V[o + 5], 0); mt.compose(new THREE.Vector3(V[o], V[o + 1], V[o + 2]), qt.setFromEuler(ey), new THREE.Vector3(s, s, s)); mt.toArray(M, i * 16); T.set(tons(V[o + 3], V[o + 6]), i * 3); this.cel[this.ic(V[o], V[o + 2])].push(i); }
    this.perto = ESPECIES.map((e, i) => {
      const r = R * (e.perto || 1), m = veste(new THREE.MeshLambertMaterial({ map, alphaTest: .42, vertexColors: true, side: THREE.DoubleSide }), { vida: 1, folha: .7, balanco: 1, defs, defsF: 'varying vec3 vT; varying vec2 vMapa;', some: [r - 14, r], frag: 'diffuseColor.rgb*=vT;' }); if (q.msaa) m.alphaToCoverage = true;
      const oc = m.onBeforeCompile; m.onBeforeCompile = s => { oc(s); if (q.msaa) s.fragmentShader = s.fragmentShader.replace('#include <alphatest_fragment>', '{ float w_=max(fwidth(diffuseColor.a),.002); diffuseColor.a=clamp((diffuseColor.a-.42)/w_+.5,0.,1.); if(diffuseColor.a<.02) discard; }'); s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vT=mix(aTom,vec3(1.),step(1.93,uv.x+uv.y));'); };
      const cap = q.arvoreMax, im = new THREE.InstancedMesh(geos[i], m, cap); im.geometry.setAttribute('aTom', new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3)); im.castShadow = i !== 6; im.receiveShadow = true; im.frustumCulled = false; im.count = 0; cena.add(im); return { im, r, cap };
    });
    this.pedras(cena, d, q); this.ux = 1e9; this.uz = 1e9;
  }
  ic(x, z) { return clamp(((z + 1536) / LADO) | 0, 0, NC - 1) * NC + clamp(((x + 1536) / LADO) | 0, 0, NC - 1); }
  pedras(cena, d, q) {
    const nz = ruido(4), P = d.ped, n = P.length / 7; this.ped = P; this.celP = [...Array(NC * NC)].map(() => []); this.MP = new Float32Array(n * 16); const mt = new THREE.Matrix4(), qt = new THREE.Quaternion();
    for (let i = 0; i < n; i++) { const o = i * 7, s = P[o + 4]; qt.setFromEuler(new THREE.Euler(Math.sin(P[o + 5] * 3) * .25, P[o + 5], Math.cos(P[o + 5] * 5) * .25)); mt.compose(new THREE.Vector3(P[o], P[o + 1] + s * .12, P[o + 2]), qt, new THREE.Vector3(s, s * (.72 + .3 * Math.sin(P[o + 5] * 9)), s)); mt.toArray(this.MP, i * 16); this.celP[this.ic(P[o], P[o + 2])].push(i); }
    const mat = matPedra({ some: [q.pedraR - 26, q.pedraR], tom: 1 });
    this.pp = [0, 1, 2, 3].map(k => { const g = new THREE.IcosahedronGeometry(1, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); let f = 1 + .3 * nz(x * 1.1 + k * 9, z * 1.1 + y) + .12 * nz(x * 3 + k, y * 3 + z * 2); for (let c = 0; c < 5; c++) { const a = c * 1.9 + k * 2.3, b = Math.sin(c * 2.7 + k) * .7, L = Math.hypot(1, b), dd = (x * Math.cos(a) + y * b + z * Math.sin(a)) / L * f; if (dd > .74) f *= .74 / dd * .75 + .25; } p.setXYZ(i, x * f, y * f, z * f); } g.deleteAttribute('uv'); g.deleteAttribute('normal'); const h = junta(g); h.computeVertexNormals(); const im = new THREE.InstancedMesh(h, mat, 500); h.setAttribute('aTom', new THREE.InstancedBufferAttribute(new Float32Array(500 * 3), 3)); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; im.count = 0; cena.add(im); return im; });
  }
  atualiza(c, forca) {
    if (!forca && Math.hypot(c.x - this.ux, c.z - this.uz) < 7) return; this.ux = c.x; this.uz = c.z; const cont = this.perto.map(() => 0), V = this.veg, k = Math.ceil(Math.max(this.R, this.q.pedraR) / LADO), ci = ((c.x + 1536) / LADO) | 0, cj = ((c.z + 1536) / LADO) | 0, cp = [0, 0, 0, 0], P = this.ped, RP = this.q.pedraR + 8;
    for (let j = cj - k; j <= cj + k; j++) for (let i = ci - k; i <= ci + k; i++) { if (i < 0 || j < 0 || i >= NC || j >= NC) continue;
      for (const id of this.cel[j * NC + i]) { const o = id * 7, e = V[o + 3], p = this.perto[e]; if (Math.hypot(V[o] - c.x, V[o + 2] - c.z) > p.r + 8 || cont[e] >= p.cap) continue; const m = cont[e]++; p.im.instanceMatrix.array.set(this.M.subarray(id * 16, id * 16 + 16), m * 16); p.im.geometry.attributes.aTom.array.set(this.T.subarray(id * 3, id * 3 + 3), m * 3); }
      for (const id of this.celP[j * NC + i]) { const o = id * 7, e = P[o + 3]; if (Math.hypot(P[o] - c.x, P[o + 2] - c.z) > RP || cp[e] >= 500) continue; const m = cp[e]++; this.pp[e].instanceMatrix.array.set(this.MP.subarray(id * 16, id * 16 + 16), m * 16); this.pp[e].geometry.attributes.aTom.setXYZ(m, P[o + 6], 0, 0); } }
    this.perto.forEach((p, e) => { p.im.count = cont[e]; p.im.instanceMatrix.needsUpdate = true; p.im.geometry.attributes.aTom.needsUpdate = true; }); this.pp.forEach((p, e) => { p.count = cp[e]; p.instanceMatrix.needsUpdate = true; p.geometry.attributes.aTom.needsUpdate = true; });
  }
  // troncos e pedras perto de um ponto, para colisão: [x, z, raio, base, topo]
  colisores(x, z, saida) {
    const V = this.veg, P = this.ped; for (const dj of [-1, 0, 1]) for (const di of [-1, 0, 1]) { const i = (((x + di * 6 + 1536) / LADO) | 0), j = (((z + dj * 6 + 1536) / LADO) | 0); if ((di && i === (((x + 1536) / LADO) | 0)) || (dj && j === (((z + 1536) / LADO) | 0)) || i < 0 || j < 0 || i >= NC || j >= NC) continue;
      for (const id of this.cel[j * NC + i]) { const o = id * 7, r = ESPECIES[V[o + 3]].col; if (r && Math.abs(V[o] - x) < 4 && Math.abs(V[o + 2] - z) < 4) saida.push([V[o], V[o + 2], r * V[o + 4], V[o + 1] - 1, V[o + 1] + 5]); }
      for (const id of this.celP[j * NC + i]) { const o = id * 7, s = P[o + 4]; if (s > .45 && Math.abs(P[o] - x) < 7 && Math.abs(P[o + 2] - z) < 7) saida.push([P[o], P[o + 2], s * .82, P[o + 1] - 2, P[o + 1] + s * .66, 1]); } }
    return saida;
  }
}
// solda vértices iguais (o icosaedro vem solto)
function junta(g) { const p = g.attributes.position, m = new Map(), P = [], I = []; for (let i = 0; i < p.count; i++) { const k = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`; let j = m.get(k); if (j == null) { j = P.length / 3; P.push(p.getX(i), p.getY(i), p.getZ(i)); m.set(k, j); } I.push(j); } const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); h.setIndex(I); return h; }
export { junta };
export function matPedra(o = {}) {
  return veste(new THREE.MeshLambertMaterial(), { some: o.some, defs: `varying vec3 vN2; ${o.tom ? 'attribute vec3 aTom; varying float vTo;' : ''}`, defsF: `varying vec3 vN2; ${o.tom ? 'varying float vTo;' : ''}`,
    posV: `#include <begin_vertex>\n vN2=normalize(mat3(modelMatrix)*${'mat3(\n#ifdef USE_INSTANCING\n instanceMatrix\n#else\n mat4(1.)\n#endif\n)'}*normal); ${o.tom ? 'vTo=aTom.x;' : ''}`,
    frag: `{ vec3 w=abs(normalize(vN2)); w/=w.x+w.y+w.z; float a=texture2D(uRu,vW.zy*.11).g*w.x+texture2D(uRu,vW.xz*.11).g*w.y+texture2D(uRu,vW.xy*.11).g*w.z; float b=texture2D(uRu,vW.zy*.4).b*w.x+texture2D(uRu,vW.xz*.4).b*w.y+texture2D(uRu,vW.xy*.4).b*w.z; float to=${o.tom ? 'vTo' : (o.arenito || 0).toFixed(1)};
      vec3 g=mix(vec3(.2,.21,.235),vec3(.5,.49,.47),smoothstep(.3,.7,a)); vec3 r=mix(vec3(.46,.17,.09),vec3(.82,.44,.24),smoothstep(.3,.7,a+.15*sin(vW.y*2.4))); vec3 c=mix(g,r,to)*(.78+.22*b); float mu=smoothstep(.5,.9,vN2.y+(a-.5)*.8)*(1.-to)*smoothstep(330.,220.,vW.y); c=mix(c,vec3(.27,.36,.12),mu*.8); c=mix(c,vec3(.9,.93,1.),smoothstep(.35,.75,vN2.y)*smoothstep(270.,320.,vW.y)); diffuseColor.rgb=c; }` });
}
