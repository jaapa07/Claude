// Céu pintado do mapa-múndi: nuvens volumosas, serras em camadas no horizonte e o que cada mundo tem lá no alto.
import * as THREE from 'three';
import { hash, vnoise, smooth, TIME } from './art.js';
import { noiseT } from './post.js';

/*<gera*/
/** ruído que se repete a cada p casas */
const roda = (x, y, p) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v), h = (a, b) => hash((a % p + p) % p + p * 3, (b % p + p) % p), a = h(X, Y), b = h(X, Y + 1); return (a + (h(X + 1, Y) - a) * s) * (1 - t) + (b + (h(X + 1, Y + 1) - b) * s) * t; };
/** montes de bolinhas viram cúmulos: R luz, G altura dentro da nuvem, A cobertura. Repete na horizontal. */
export function nuvens(w = 2048, h = 512) {
  const d = new Uint8Array(w * h * 4), Z = new Float32Array(w * h).fill(-1e9), M = 256, W = [new Float32Array(M * M), new Float32Array(M * M)], K = 1.27;
  // borda ondulada, como pincelada
  for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) W.forEach((q, i) => { q[y * M + x] = (roda(x / 11.13 + i * 5, y / 11.13, 23) - .5) * 9 + (roda(x / 4, y / 4 + i * 9, 64) - .5) * 4.4; });
  const L = [-.56, .66, .5]; let S = 1; const R = () => hash(S++, 7.7);
  const bola = (X, Y, zc, r, n0, base, alt, k) => { const x0 = Math.floor(X - r - 7), x1 = Math.ceil(X + r + 7), y0 = Math.max(0, Math.floor(Y - r * K - 7)), y1 = Math.min(h - 1, Math.ceil(Y + r * K + 7)); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * w + (x % w + w) % w, o = (y & 255) * M + (x & 255), a = (x + W[0][o] - X) / r, b = (y + W[1][o] - Y) / (r * K), q = a * a + b * b; if (q > 1) continue; const j = i * 4, c = Math.sqrt(1 - q), z = zc + c * r; d[j + 3] = Math.max(d[j + 3], 255 * smooth(0, .22, 1 - q) * smooth(-10, 10, y - base + W[0][(x >> 3 & 255) + 9216] * 2.2)); if (z < Z[i]) continue; Z[i] = z; const nx = a * k + n0[0] * (1 - k), ny = b * k + n0[1] * (1 - k), nz = c * k + n0[2] * (1 - k), m = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1, t = smooth(-.05, .8, (y - base) / alt), l = (.47 + .53 * (nx * L[0] + ny * L[1] + nz * L[2]) / m) * (.42 + .58 * t) + (c - .7) * .07; d[j] = Math.max(0, Math.min(255, l * 255)); d[j + 1] = Math.min(255, t * 255); } };
  const cumulo = (cx, base, larg, alt, torres, fundo = 0) => { for (let t = 0; t < torres; t++) { const f = torres > 1 ? t / (torres - 1) * 2 - 1 : 0, tx = cx + f * larg * .4 + (R() - .5) * larg * .12, th = alt * (1 - Math.abs(f) ** 1.6 * .62) * (.72 + R() * .42), rb = larg / torres * (.62 + R() * .3), n = Math.max(2, Math.round(th / (rb * K) * 1.7)); for (let i = 0; i <= n; i++) { const e = i / n, r = rb * (1 - e * .42) * (.85 + R() * .3), X = tx + (R() - .5) * rb * .7 * (1 - e * .4), Y = base + Math.max(r * K * .3, e * (th - r * K)), z0 = -Math.abs(f) * 30 - e * 16 + R() * 14 - fundo, n0 = [(X - cx) / larg * 2.1, .05 + (Y - base) / alt * .7, .5]; bola(X, Y, z0, r, n0, base, alt, .5); for (let q = 0; q < 11; q++) { const a = R() * 6.283, s = r * (.3 + R() * .28), D = r * (.62 + R() * .34), X2 = X + Math.cos(a) * D, Y2 = Y + Math.sin(a) * D * K; if (Y2 < base) continue; const z2 = z0 + r * .4 + R() * r * .3; bola(X2, Y2, z2, s, n0, base, alt, .4); if (q % 2) for (let m = 0; m < 3; m++) { const b = R() * 6.283, s2 = s * (.36 + R() * .2); bola(X2 + Math.cos(b) * s * .85, Y2 + Math.sin(b) * s * .85 * K, z2 + s * .55, s2, n0, base, alt, .36); } } } } };
  // ao fundo as baixinhas, na frente as torres
  for (let i = 0; i < 7; i++) cumulo((i + R() * .7) / 7 * w, 24 + R() * 18, 70 + R() * 90, 18 + R() * 24, 3, 500);
  for (const [x, b, l, a, t] of [[170, 58, 300, 210, 5], [905, 52, 380, 330, 6], [1300, 92, 140, 62, 3], [1600, 60, 240, 160, 5]]) cumulo(x, b, l, a, t);
  for (const [x, b, l, a] of [[420, 250, 110, 36], [660, 330, 150, 44], [1210, 300, 170, 50], [1420, 390, 100, 30], [1760, 330, 130, 40], [30, 400, 120, 34]]) cumulo(x, b, l, a, 4);
  return { d, w, h };
}
/** horizonte em camadas: R luz, G neve ou topo claro, B distância (0 longe, 1 perto), A cobertura. Repete na horizontal. */
export function serras(tipo, w = 2048, h = 192) {
  const d = new Uint8Array(w * h * 4), cr = (x, y, p) => 1 - Math.abs(roda(x, y, p) * 2 - 1), put = (i, l, g, b, a) => { const j = i * 4, k = a / 255; if (!a) return; d[j] = d[j] * (1 - k) + l * k; d[j + 1] = d[j + 1] * (1 - k) + g * k; d[j + 2] = d[j + 2] * (1 - k) + b * k; d[j + 3] = Math.max(d[j + 3], a); }, B = v => Math.max(0, Math.min(255, v));
  /** crista: alturas em pixels, com vincos que descem da ponta e clareiam de um lado só */
  const crista = (o, prof, z, { neve = 0, vinco = 1, f = 90, liso = 0 }) => { const P = new Float32Array(w); for (let x = 0; x < w; x++) P[x] = prof(x / w); const em = (x, r) => (P[(x + r) % w] - P[(x - r + w) % w]) / r / 2; for (let x = 0; x < w; x++) { const H = P[x], sl = em(x, 5), S = Math.max(-1, Math.min(1, em(x, 34) * .8 + em(x, 12) * .5)); for (let y = 0; y < Math.min(h, H + 1); y++) { const q = H - y, e = q / h * 5, u = x / w * f + S * e * 1.5 * (f / 110), F = t => cr(t + o, e * .55 + o * 3, f) * .62 + cr(t * 3 + e * .4, e * 1.7 + o, f * 3) * .38, V = F(u), l = liso ? .55 + sl * .55 : .5 + (V - F(u + .15)) * 1.5 * vinco + sl * .3, n = neve ? smooth(-.03, .05, y / h - neve + (V - .5) * .22) : 0; put(y * w + x, B(l * 255), n * 255, z * 255, B((q + 1) * 255)); } } };
  const pico = (o, n, a, b, asp = .3) => u => { let v = 0, s = 0; for (const [m, k] of [[1, 1], [2.0, .5], [4, .26], [9, .12], [22, .05]]) { v += cr(u * n * m, o + m, n * m) ** 1.5 * k; s += k; } return a + (b - a) * Math.max(0, v / s * 1.5 - asp) / (1.5 - asp) * (.5 + roda(u * 7, o + 5, 7) * .9); };
  const colina = (o, n, a, b) => u => a + (b - a) * (roda(u * n, o, n) * .75 + roda(u * n * 3, o + 4, n * 3) * .25);
  const tri = (cx, base, H, W, z, l1, l2) => { for (let y = 0; y < H; y++) for (let x = Math.floor(cx - W); x <= cx + W; x++) { const t = 1 - y / H, a = cx - W * t, m = cx + W * .28 * t, b = cx + W * t; if (x < a || x > b) continue; const f = Math.min(1, x - a + .3, b - x + .3), deg = (y / 6 | 0) % 2 * 8; put((y + base) * w + (x % w + w) % w, (x < m ? l1 : l2) + deg, 0, z * 255, f * 255); } };
  if (tipo === 'kemet') {
    const mesa = (o, n, a, b) => u => { const v = roda(u * n, o, n) * .8 + roda(u * n * 4, o, n * 4) * .2, k = smooth(.42, .5, v) * .55 + smooth(.62, .66, v) * .45; return a + (b - a) * k + roda(u * n * 9, 3, n * 9) * 3; };
    crista(1, mesa(2, 13, 14, 86), .12, { vinco: .9, f: 160 }); tri(420, 8, 118, 104, .42, 236, 96); tri(560, 8, 84, 76, .46, 232, 90); tri(330, 8, 52, 46, .5, 228, 92); tri(1430, 8, 76, 68, .3, 226, 104);
    crista(4, mesa(9, 9, 10, 46), .5, { vinco: 1, f: 200 }); crista(5, colina(3, 10, 6, 34), .8, { liso: 1 }); crista(7, colina(8, 14, 2, 20), 1, { liso: 1 });
  } else if (tipo === 'partido') {
    crista(1, pico(4, 11, 10, 96, .35), .05, { neve: .3, vinco: 1, f: 80 });
    for (let i = 0; i < 46; i++) { const g = i / 46, X = (i + hash(i, 3)) / 46 * w, H = 26 + hash(i, 4) ** 2 * 130, W = 7 + hash(i, 5) * 13; for (let k = 0; k < 3; k++) tri(X + (k - 1) * W * 1.1, 0, H * [.55, 1, .7][k], W * [.8, 1, .8][k], .35 + hash(i, 6) * .4, 235, 120 + k * 14); }
    for (const [X, Y, R] of [[230, 128, 46], [700, 150, 30], [1010, 104, 58], [1500, 140, 40], [1820, 118, 26]]) for (let y = -R * .9 | 0; y < R * .34; y++) for (let x = -R; x <= R; x++) { const t = x / R, cima = y > 0, k = cima ? 1 - t * t - (y / (R * .34)) * (.7 + .5 * roda(x / 7, X, 64)) : 1 - Math.abs(t) - (-y / (R * .9)) ** 1.3 + (roda(x / 5, y / 9 + X, 64) - .5) * .3; if (k <= 0 || Y + y >= h) continue; put((Y + y) * w + ((X + x) % w + w) % w, B((cima ? 220 : 170) - (t + .4) * 90 + (roda(x / 4, y / 7, 64) - .5) * 70), cima ? 255 : 0, 120, B(k * 9 * 255)); }
    crista(6, colina(3, 15, 1, 15), .9, { liso: 1 });
  } else {
    const N = tipo === 'midgard'; crista(1, pico(N ? 7 : 3, N ? 17 : 13, N ? 30 : 16, N ? 186 : 150, .3), .0, { neve: N ? .16 : .4, f: 110 }); crista(3, pico(N ? 2 : 9, N ? 13 : 11, 12, N ? 122 : 84, .34), .45, { neve: N ? .3 : 0, f: 150 });
    const mata = N ? colina(5, 16, 6, 38) : colina(6, 12, 6, 40); crista(5, u => mata(u) + cr(u * 380, 1, 380) * (N ? 5 : 3), .8, { vinco: .55, f: 260 }); crista(7, u => colina(2, 19, 1, 17)(u) + cr(u * 520, 2, 520) * 3, 1, { vinco: .5, f: 300 });
  }
  return { d, w, h };
}
/*gera>*/

const T = {}, cor = c => { const q = new THREE.Color(c); return new THREE.Vector3(q.r, q.g, q.b); };
const dado = (k, f) => () => { if (T[k]) return T[k]; const { d, w, h } = f(), t = T[k] = new THREE.DataTexture(d, w, h); t.wrapS = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }, nuvemT = dado('nuvem', nuvens), serraT = {}; for (const k of ['mundo', 'midgard', 'kemet', 'partido']) serraT[k] = dado(k, () => serras(k));
/** cores de cada céu: alto, meio, horizonte; nuvem clara, média e sombra; serra longe, perto, luz, sombra e ponta; sol (cor, direção, tamanho) */
export const CEUS = {
  mundo: { alto: '#1c62cf', meio: '#5cb2f2', hor: '#d9f1fb', n1: '#fffdf4', n2: '#dfeaf8', n3: '#86a9dc', longe: '#86acdc', perto: '#54947c', luz: '#fff4da', sombra: '#6d8ecc', ponta: '#ffffff', sol: ['#fff2c4', [-.62, .34, -.7], .9988], extra: [0, 0, 1] },
  midgard: { alto: '#2c5fc0', meio: '#86b9ee', hor: '#f2e6f0', n1: '#fff8f4', n2: '#e6e4f4', n3: '#94a2d8', longe: '#92aade', perto: '#557b9e', luz: '#fff0e6', sombra: '#6a7fc6', ponta: '#ffffff', mar: '#5f9ade', sol: ['#ffe2cc', [.55, .22, -.8], .9988], extra: [1, 0, .8] },
  kemet: { alto: '#3a8fc4', meio: '#f3c58e', hor: '#ffe9c0', n1: '#fff3d8', n2: '#ffd2a4', n3: '#d08a88', longe: '#dca684', perto: '#dda05c', luz: '#fff0c8', sombra: '#a8688c', ponta: '#fff0c0', mar: '#58b8c8', sol: ['#ffd98a', [-.35, .2, -.91], .9958], extra: [0, 0, .62] },
  partido: { alto: '#4a4fc0', meio: '#96b4f6', hor: '#dcdaff', n1: '#fbf6ff', n2: '#d6cdf6', n3: '#8a80d6', longe: '#9c9ce2', perto: '#78a8dc', luz: '#ffffff', sombra: '#8a7cd2', ponta: '#c8fff4', sol: ['#eef4ff', [.45, .3, -.84], .9915], extra: [.35, 1, .75] },
};
export function ceu(tipo) {
  const P = CEUS[tipo] || CEUS.mundo, sol = new THREE.Vector3(...P.sol[1]).normalize(), U = { T: TIME, C: { value: nuvemT() }, H: { value: (serraT[tipo] || serraT.mundo)() }, n: { value: noiseT() }, S: { value: new THREE.Vector4(sol.x, sol.y, sol.z, P.sol[2]) }, X: { value: new THREE.Vector3(...P.extra) } }; for (const k of ['alto', 'meio', 'hor', 'n1', 'n2', 'n3', 'longe', 'perto', 'luz', 'sombra', 'ponta']) U[k] = { value: cor(P[k]) }; U.sol = { value: cor(P.sol[0]) };
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: U, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: `
    uniform sampler2D C,H,n;uniform vec3 alto,meio,hor,n1,n2,n3,longe,perto,luz,sombra,ponta,sol,X;uniform vec4 S;uniform float T;varying vec3 w;
    vec3 nuvem(float l){return mix(mix(n3,n2,smoothstep(.14,.50,l)),n1*1.45,smoothstep(.50,.80,l));}
    void main(){
      vec3 d=normalize(w-cameraPosition);float e=asin(d.y)+.034,az=atan(d.z,d.x)/3.14159;
      vec3 c=mix(hor,meio,smoothstep(0.,.15,e));c=mix(c,alto,smoothstep(.09,.42,e));
      float s=max(0.,dot(d,S.xyz));float fio=textureLod(n,vec2(az*.5+.2+T*.0007,e*1.5-az*.25),0.).r*.65+textureLod(n,vec2(az*1.5,e*7.+az*.5),0.).r*.35;
      c=mix(c,n1*1.15,smoothstep(.5,.78,fio)*.5*smoothstep(.08,.3,e));
      if(X.y>0.){float q=textureLod(n,vec2(az*.5+.13,e*.42+.2),0.).g;c+=vec3(.75,.9,1.)*(pow(q,14.)*.55+pow(q,3.)*.06)*X.y*smoothstep(.1,.3,e);}
      if(X.x>0.){float a=textureLod(n,vec2(az*1.5+T*.0016,e*.12+T*.001),0.).r,b=smoothstep(.5,.62,a)*smoothstep(.75,.6,a),g=textureLod(n,vec2(az*16.+a*2.,e*.3),0.).r;float y=e-.16-a*.16;c+=mix(vec3(.1,.85,.55),vec3(.55,.35,1.),smoothstep(0.,.24,y))*b*(.5+g*.9)*smoothstep(0.,.05,y)*smoothstep(.42,.05,y)*X.x*.9;}
      float dis=smoothstep(S.w-.0005,S.w+.0004,s);if(X.y>0.){float q=textureLod(n,d.xy*2.4,0.).r;c=mix(c,mix(vec3(.62,.66,.95),vec3(1.25,1.28,1.35),smoothstep(.36,.6,q)),dis*.88);}else c=mix(c,sol*2.2,dis);
      vec4 k=textureLod(C,vec2(az*2.+.31+T*.0011,(e-.004)/.36),0.);vec3 q=mix(nuvem(k.r*.9),mix(hor,meio,.35),.45);c=mix(c,q,k.a*.8*X.z);
      k=textureLod(C,vec2(az+T*.0018,e/.62),0.);q=nuvem(k.r);q=mix(q,hor,.5*exp(-e*14.));q+=sol*pow(s,9.)*.28*(1.-k.g*.4);c=mix(c,q,k.a*X.z);
      c+=sol*(pow(s,7.)*.16+pow(s,60.)*.35+pow(s,420.)*.5);
      k=textureLod(H,vec2(az+.18,e/.26),0.);if(e<.255&&k.a>.01){q=mix(longe,perto,k.b);q=mix(q,ponta*1.12,k.g);q*=mix(sombra,luz,k.r)*1.18;float hz=exp(-max(e,0.)*(16.+k.b*16.))*(.9-k.b*.2);q=mix(q,hor,clamp(hz+(1.-k.b)*.08,0.,1.));c=mix(c,q,k.a);}
      c=mix(c,hor,smoothstep(.012,-.004,e));gl_FragColor=vec4(c,1.);}` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(140, 40, 24), m); o.renderOrder = -5; o.frustumCulled = false; return o;
}
