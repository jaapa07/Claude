// Lampiões: o mapa de luz da vila (assado uma vez, vale em qualquer qualidade), o varal de lâmpadas da praça, os globos com halo e as chamas mais próximas.
import * as THREE from 'three';
import { U, GLSL, LUZ_VILA } from './mat.js';
import { amortece } from './ruido.js';

const [CX, CZ, LADO] = LUZ_VILA, S = 256, RAIO = 17, PRACA = [60, 5, 975];
const dentro = f => Math.max(Math.abs(f[0] - CX), Math.abs(f[2] - CZ)) < LADO / 2 - 2;

// lâmpadas penduradas nos oito fios de bandeirinhas (a mesma curva que obras.js usa)
function varal() {
  const L = [], [X, y, Z] = PRACA; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + .2; for (let k = 1; k < 12; k++) { const t = (k + .15) / 12; L.push([X + Math.cos(a) * 19.3 * t, y + 8.4 - 4.2 * t - 3.6 * t * (1 - t) - .2, Z + Math.sin(a) * 19.3 * t, .115]); } } return L;
}
// luz que sai das janelas térreas e molha a parede, o canteiro e a calçada
function janelas(jan) {
  const p = new THREE.Vector3(), n = new THREE.Vector3(), L = []; for (const m of jan) { p.setFromMatrixPosition(m); n.setFromMatrixColumn(m, 2).normalize(); if (p.y < 9) L.push([p.x + n.x * 1.3, p.y + .2, p.z + n.z * 1.3, .3, 8]); } return L;
}
// RG: para que lado está a luz (metros), B: altura dela, A: raiz da força
function assa(focos) {
  const D = new Uint8Array(S * S * 4), F = new Float32Array(S * S * 5), m = LADO / S; for (const [x, y, z, f, R = RAIO] of focos) { const u = (x - CX) / m + S / 2 - .5, v = (z - CZ) / m + S / 2 - .5, k = R / m, R2 = R * R, c = R > 10 ? 9 : 4;
    for (let j = Math.max(0, Math.ceil(v - k)); j <= Math.min(S - 1, v + k); j++) for (let i = Math.max(0, Math.ceil(u - k)); i <= Math.min(S - 1, u + k); i++) { const dx = (u - i) * m, dz = (v - j) * m, d = dx * dx + dz * dz; if (d >= R2) continue; const q = 1 - d / R2, w = f * q * q / (1 + d / c), p = w * w + 1e-7, o = (j * S + i) * 5; F[o] += dx * p; F[o + 1] += dz * p; F[o + 2] += (y - 4) * p; F[o + 3] += p; F[o + 4] += w; } }
  for (let i = 0; i < S * S; i++) { const o = i * 5, p = F[o + 3] || 1, b = v => Math.max(0, Math.min(255, Math.round(v * 255))); D[i * 4] = b(F[o] / p / 32 + .5); D[i * 4 + 1] = b(F[o + 1] / p / 32 + .5); D[i * 4 + 2] = b(F[o + 2] / p / 16); D[i * 4 + 3] = b(Math.sqrt(F[o + 4] / 1.7)); }
  const t = new THREE.DataTexture(D, S, S); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}

export class Luzes {
  constructor(cena, obras) {
    const V = varal(), L = obras.luzes.map(p => [p[0], p[1], p[2], 1]), fogos = (obras.fogos || []).map(p => [p.x, p.y + .8, p.z, 1.5]); U.uLuz.value = assa([...L.filter(dentro), ...V, ...janelas(obras.jan || [])]);
    // o que o mapa não cobre (fogueiras, cabana, jangada) entra aqui e as duas mais perto iluminam de verdade
    this.focos = [...fogos, ...L.filter(f => !dentro(f))]; this.perto = [{ f: 0 }, { f: 0 }]; this.t = 0;
    const lh = new THREE.InstancedMesh(new THREE.SphereGeometry(.15, 8, 6), new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 n; void main(){ n=normal; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'uniform float uLampada; uniform vec3 uHor, uZen, uSol, uSolCor; varying vec3 n; void main(){ vec3 v=(uHor*.34+uZen*(.22+.2*n.y)+uSolCor*(.05+.2*max(dot(n,uSol),0.)))*vec3(1.,.95,.84); gl_FragColor=vec4(v*(1.-uLampada)+vec3(1.,.72,.34)*4.5*uLampada,1.); }' }), L.length + V.length), M = new THREE.Matrix4(); L.forEach((p, i) => lh.setMatrixAt(i, M.makeTranslation(p[0], p[1], p[2]))); V.forEach((p, i) => lh.setMatrixAt(L.length + i, M.makeScale(.5, .62, .5).setPosition(p[0], p[1], p[2]))); lh.frustumCulled = false; cena.add(lh);
    // halo em volta de cada lâmpada, só com elas acesas
    const pl = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry(), H = []; for (const p of L) H.push(p[0], p[1], p[2], 2.6); for (const p of V) H.push(p[0], p[1], p[2], .95); g.index = pl.index; g.setAttribute('position', pl.attributes.position); g.setAttribute('H', new THREE.InstancedBufferAttribute(new Float32Array(H), 4)); g.instanceCount = H.length / 4;
    const h = this.halo = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: `${GLSL} attribute vec4 H; varying vec2 v; void main(){ v=position.xy*2.; vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); gl_Position=projectionMatrix*viewMatrix*vec4(H.xyz+(r*position.x+u*position.y)*H.w,1.); }`, fragmentShader: 'uniform float uLampada; varying vec2 v; void main(){ float d=1.-min(length(v),1.), a=uLampada*d*d*d*.55; if(a<.003) discard; gl_FragColor=vec4(vec3(1.,.62,.26)*a,1.); }' })); h.frustumCulled = false; h.renderOrder = 5; cena.add(h);
  }
  passo(dt, t, P) {
    const l = U.uLampada.value; this.halo.visible = l > .01; if ((this.t -= dt) < 0) { this.t = .4; const L = this.focos.map(f => [Math.hypot(f[0] - P.x, f[1] - P.y, f[2] - P.z), f]).sort((a, b) => a[0] - b[0]).slice(0, 2).map(v => v[0] < 70 ? v[1] : null); this.perto.forEach(p => { p.quer = L.includes(p.q); if (p.quer) L[L.indexOf(p.q)] = null; }); this.perto.forEach(p => { if (p.quer) return; const n = L.find(Boolean); if (n && p.f < .05) { p.q = n; p.quer = true; L[L.indexOf(n)] = null; } }); }
    this.perto.forEach((p, i) => { p.f = amortece(p.f, p.quer ? 1 : 0, p.quer ? 6 : 12, dt); const u = U.uFogo.value[i]; if (p.q) u.set(p.q[0], p.q[1], p.q[2], p.f * p.q[3] * l * 2.3 * (.92 + .08 * Math.sin(t * 13 + i * 4) + (p.q[3] > 1.2 ? .07 * Math.sin(t * 7.3 + i) : 0))); else u.w = 0; });
  }
}
