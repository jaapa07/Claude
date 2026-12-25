// Faíscas, ondas, clarões, raios, aura e números de dano.
import * as T from 'three';
const { random, PI, sin, cos, max, min } = Math, rnd = (a, b) => a + random() * (b - a), v = new T.Vector3(), c = new T.Color();
let brilhoTex; export function texBrilho() { if (brilhoTex) return brilhoTex; const k = document.createElement('canvas'); k.width = k.height = 64; const g = k.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.25, 'rgba(255,255,255,.75)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return brilhoTex = new T.CanvasTexture(k); }
export const luz = (cor, o = 1) => new T.MeshBasicMaterial({ color: cor, transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide, fog: false });
const gEsf = new T.SphereGeometry(1, 14, 10), gAnel = new T.RingGeometry(.82, 1, 40), gCil = new T.CylinderGeometry(1, 1, 1, 18, 1, true).translate(0, .5, 0), gDisco = new T.CircleGeometry(1, 32);
export class Efeitos {
  constructor(cena, camera, caixa) {
    this.cena = cena; this.cam = camera; this.caixa = caixa; this.lista = []; const N = this.N = 1400; this.n = 0;
    this.p = new Float32Array(N * 3).fill(-999); this.vel = new Float32Array(N * 3); this.c = new Float32Array(N * 3); this.s = new Float32Array(N); this.a = new Float32Array(N); this.vida = new Float32Array(N); this.tot = new Float32Array(N).fill(1); this.gr = new Float32Array(N); this.s0 = new Float32Array(N);
    const g = this.g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(this.p, 3)); g.setAttribute('cor', new T.BufferAttribute(this.c, 3)); g.setAttribute('tam', new T.BufferAttribute(this.s, 1)); g.setAttribute('alfa', new T.BufferAttribute(this.a, 1));
    this.m = new T.ShaderMaterial({ uniforms: { t: { value: texBrilho() }, h: { value: 500 } }, transparent: true, depthWrite: false, vertexShader: 'attribute vec3 cor;attribute float tam,alfa;varying vec4 v;uniform float h;void main(){v=vec4(cor,alfa);vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(tam*h/-p.z,180.);}', fragmentShader: 'uniform sampler2D t;varying vec4 v;void main(){float a=texture2D(t,gl_PointCoord).a;gl_FragColor=vec4(mix(v.rgb,vec3(1.),smoothstep(.55,.95,a)),a*v.a);\n#include <colorspace_fragment>\n}' });
    const pts = new T.Points(g, this.m); pts.frustumCulled = false; pts.renderOrder = 5; cena.add(pts);
    this.num = []; this.iNum = 0; for (let i = 0; i < 28; i++) { const d = document.createElement('i'); caixa.append(d); this.num.push({ d, t: 9, p: new T.Vector3() }); }
  }
  faisca(p, cor, n = 12, o = {}) {
    const { f = 5, tam = .35, vida = .45, sobe = 0, g = 0, raio = 0 } = o; c.set(cor);
    for (let k = 0; k < n; k++) { const i = this.n = (this.n + 1) % this.N, i3 = i * 3, a = random() * PI * 2, u = rnd(-1, 1), r = Math.sqrt(1 - u * u), q = rnd(.3, 1) * f; const dx = cos(a) * r, dz = sin(a) * r; this.p[i3] = p.x + dx * raio; this.p[i3 + 1] = p.y + u * raio * .6; this.p[i3 + 2] = p.z + dz * raio; this.vel[i3] = dx * q; this.vel[i3 + 1] = u * q + sobe; this.vel[i3 + 2] = dz * q; this.c[i3] = c.r; this.c[i3 + 1] = c.g; this.c[i3 + 2] = c.b; this.s0[i] = tam * rnd(.5, 1.2); this.vida[i] = this.tot[i] = vida * rnd(.6, 1.2); this.gr[i] = g; }
  }
  add(malha, dur, passo) { this.cena.add(malha); const e = { malha, t: 0, dur, passo }; passo(0, malha); this.lista.push(e); return e; }
  tira(e) { this.cena.remove(e.malha); e.malha.traverse((o) => { o.material?.dispose(); if (o.userData.propria) o.geometry.dispose(); }); }
  onda(p, cor, r = 3, dur = .4, chao = true) { const m = new T.Mesh(gAnel, luz(cor)); m.position.copy(p); if (chao) m.rotation.x = -PI / 2; else m.quaternion.copy(this.cam.quaternion); this.add(m, dur, (k) => { m.scale.setScalar(.2 + r * (1 - (1 - k) ** 3)); m.material.opacity = 1 - k; }); }
  clarao(p, cor, r = 1, dur = .18) { const m = new T.Mesh(gEsf, luz(cor, .5)); m.position.copy(p); this.add(m, dur, (k) => { m.scale.setScalar(r * (.4 + k * .8)); m.material.opacity = .55 * (1 - k); }); }
  marca(p, cor, r, dur) { const m = new T.Mesh(gDisco, luz(cor, .35)); m.rotation.x = -PI / 2; m.position.set(p.x, p.y + .08, p.z); this.add(m, dur, (k) => { m.scale.setScalar(r * (.3 + .7 * k)); m.material.opacity = .15 + .35 * k; }); }
  coluna(p, cor, r, h, dur) { const g = new T.Group(); for (const [f, q, o] of [[1, cor, .55], [.5, '#ffffff', .8]]) { const m = new T.Mesh(gCil, luz(q, o)); m.userData.o = o; m.userData.f = f; g.add(m); } g.position.copy(p); this.add(g, dur, (k) => { const a = min(1, k * 6); g.children.forEach((m) => { m.scale.set(r * m.userData.f * (1 - k * .6), h * a, r * m.userData.f * (1 - k * .6)); m.material.opacity = m.userData.o * (1 - k * k); }); }); }
  raio(p, cor, h = 16) { const g = new T.Group(); for (let b = 0; b < 3; b++) { const pts = []; let x = 0, z = 0; const n = 12; for (let i = 0; i <= n; i++) { pts.push(new T.Vector3(x, h * i / n, z)); x += rnd(-.8, .8); z += rnd(-.8, .8); } const w = b ? .05 : .13, pos = [], id = []; pts.forEach((q, i) => { pos.push(q.x - w, q.y, q.z, q.x + w, q.y, q.z, q.x, q.y, q.z - w, q.x, q.y, q.z + w); if (i) { const a = i * 4, d = a - 4; id.push(d, d + 1, a, a, d + 1, a + 1, d + 2, d + 3, a + 2, a + 2, d + 3, a + 3); } }); const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); ge.setIndex(id); const m = new T.Mesh(ge, luz(b ? cor : '#ffffff')); m.userData.propria = true; m.frustumCulled = false; g.add(m); } g.position.copy(p); this.add(g, .28, (k) => { g.children.forEach((m) => m.material.opacity = (1 - k) * (random() < .8 ? 1 : .2)); }); }
  dano(p, n, cor = '#fff', grande) { const e = this.num[this.iNum = (this.iNum + 1) % this.num.length]; e.t = 0; e.p.copy(p); e.p.x += rnd(-.3, .3); e.d.textContent = n; e.d.style.color = cor; e.d.style.fontSize = grande ? '34px' : '22px'; }
  atualiza(dt) {
    const { p, vel, a, s } = this; for (let i = 0; i < this.N; i++) { if (this.vida[i] <= 0) { if (a[i]) { a[i] = 0; p[i * 3 + 1] = -999; } continue; } this.vida[i] -= dt; const k = max(0, this.vida[i] / this.tot[i]), i3 = i * 3; vel[i3 + 1] -= this.gr[i] * dt; const f = 1 - 2.5 * dt; vel[i3] *= f; vel[i3 + 2] *= f; p[i3] += vel[i3] * dt; p[i3 + 1] += vel[i3 + 1] * dt; p[i3 + 2] += vel[i3 + 2] * dt; a[i] = min(1, k * 1.6); s[i] = this.s0[i] * (.35 + .65 * k); }
    for (const n in this.g.attributes) this.g.attributes[n].needsUpdate = true;
    this.lista = this.lista.filter((e) => { e.t += dt; if (e.t >= e.dur) { this.tira(e); return false; } e.passo(e.t / e.dur, e.malha); return true; });
    const W = innerWidth, H = innerHeight; for (const e of this.num) { if (e.t > .8) { if (e.d.style.opacity !== '0') e.d.style.opacity = '0'; continue; } e.t += dt; v.copy(e.p); v.y += .3 + e.t * 1.2; v.project(this.cam); e.d.style.opacity = v.z > 1 ? 0 : min(1, (.8 - e.t) * 4); e.d.style.transform = `translate(${(v.x * .5 + .5) * W}px,${(-v.y * .5 + .5) * H}px) translate(-50%,-50%) scale(${1 + max(0, .12 - e.t) * 6})`; }
  }
}
// chama que envolve o personagem ao carregar ou voar
const gAura = new T.CylinderGeometry(.5, .72, 2.7, 28, 14, true).translate(0, 1.2, 0);
export function aura(cor) {
  const m = new T.Mesh(gAura, new T.ShaderMaterial({ uniforms: { t: { value: 0 }, k: { value: 0 }, cor: { value: new T.Color(cor) } }, transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: 'varying vec2 u;varying float f;uniform float t;void main(){u=uv;vec3 p=position;float s=sin(uv.y*9.-t*14.+uv.x*25.)*.07;p.xz*=1.+s+sin(uv.y*3.1416)*.22;vec4 q=modelViewMatrix*vec4(p,1.);f=abs(dot(normalize(normalMatrix*normal),normalize(-q.xyz)));gl_Position=projectionMatrix*q;}',
    fragmentShader: 'varying vec2 u;varying float f;uniform float t,k;uniform vec3 cor;void main(){float n=sin(u.x*37.7+t*5.)*.5+sin(u.x*62.8-t*9.+u.y*4.)*.3+sin(u.x*100.5+t*13.)*.2;float topo=1.-smoothstep(.5+n*.28,.72+n*.28,u.y);float a=(pow(1.-f,1.6)*.95+.1)*topo*smoothstep(0.,.08,u.y);gl_FragColor=vec4(mix(cor,vec3(1.),pow(1.-f,5.)*.6),a*k);\n#include <colorspace_fragment>\n}' }));
  m.visible = false; m.renderOrder = 4; m.frustumCulled = false; return m;
}
