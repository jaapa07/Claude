// Planeta esférico: esfera-cubo com relevo, consulta de chão, água, nuvens e céu.
import * as T from 'three';
import { G, newAir, toon, NOISE, AIR } from './glsl.js';
import { smooth } from './noise.js';

const V = (x, y, z) => new T.Vector3(x, y, z);
// normal, u, v de cada face (u x v = normal)
const F = [[1, 0, 0, 0, 1, 0, 0, 0, 1], [-1, 0, 0, 0, 0, 1, 0, 1, 0], [0, 1, 0, 0, 0, 1, 1, 0, 0], [0, -1, 0, 1, 0, 0, 0, 0, 1], [0, 0, 1, 1, 0, 0, 0, 1, 0], [0, 0, -1, 0, 1, 0, 1, 0, 0]];
const Q = Math.PI / 4;
export function faceDir(f, a, b, o) {
  const m = F[f], s = Math.tan(a * Q), t = Math.tan(b * Q);
  const x = m[0] + m[3] * s + m[6] * t, y = m[1] + m[4] * s + m[7] * t, z = m[2] + m[5] * s + m[8] * t, l = 1 / Math.sqrt(x * x + y * y + z * z);
  o.x = x * l; o.y = y * l; o.z = z * l; return o;
}
export function dirFace(d, o, force = -1) {
  let f = force;
  if (f < 0) { const x = Math.abs(d.x), y = Math.abs(d.y), z = Math.abs(d.z); f = x >= y && x >= z ? (d.x > 0 ? 0 : 1) : y >= z ? (d.y > 0 ? 2 : 3) : (d.z > 0 ? 4 : 5); }
  const m = F[f], n = d.x * m[0] + d.y * m[1] + d.z * m[2];
  o.f = f; o.n = n; o.a = Math.atan((d.x * m[3] + d.y * m[4] + d.z * m[5]) / n) / Q; o.b = Math.atan((d.x * m[6] + d.y * m[7] + d.z * m[8]) / n) / Q; return o;
}
const _d = V(), _e = V(), _f = {}, _p = V(), _q = V();

export class Planet {
  constructor(o) {
    Object.assign(this, { N: 128, C: 4, sea: null, atmo: 0, g: 24, flats: [], colliders: [], sites: {} }, o);
    this.air = newAir(); const a = this.air;
    a.uPc.value.copy(this.pos); a.uPr.value = this.R; a.uAh.value = this.atmo || 1; a.uAk.value = this.atmo ? this.haze ?? .012 : 0;
    a.uAcol.value.set(o.sky || '#000'); a.uAset.value.set(o.dusk || '#000');
    a.uDay.value.set(o.day || '#56616f'); a.uNight.value.set(o.night || '#101d29');
    this.group = new T.Group(); this.group.position.copy(this.pos);
    this.influence = this.R + (o.reach ?? Math.max(this.R * .9, 130));
  }
  // aplaina o terreno num plano de verdade em volta de um ponto (castelo, altares)
  flat(dir, r, blend, h = null) { this.flats.push({ d: dir.clone().normalize(), r, blend, h: h ?? this.height(dir.clone().normalize()) }); return this; }
  raw(d) {
    let h = this.height(d);
    for (const s of this.flats) {
      const c = d.dot(s.d); if (c < .7) continue;
      const w = Math.acos(Math.min(c, 1)) * this.R; if (w > s.r + s.blend) continue;
      h += ((this.R + s.h) / c - this.R - h) * (1 - smooth(s.r, s.r + s.blend, w));
    }
    return h;
  }
  async build(tick) {
    const { N, C, R } = this, M = N + 3; this.M = M; this.H = [];
    const terr = toon(this.air, {
      uniforms: { uSea: { value: this.sea ?? -999 }, ...(this.uni || {}) },
      fpars: `uniform float uSea;${this.fpars || ''}`,
      frag: `vec3 p=vW-uPc;float h=length(p)-uPr;float slope=1.-dot(N,up);float n1=fbm(p*.045),n2=fbm(p*.35+9.),n3=vnoise(p*1.7);float gloss=0.;${this.ground}`,
      post: `if(gloss>0.){vec3 H=normalize(V+normalize(uSun-vW));col+=uSunCol*gloss*smoothstep(.93,.985,dot(N,H))*sh;}`,
    });
    this.terr = terr; this.near = new T.Group(); this.group.add(this.near); this.chunks = [];
    const S = N / C, idx = (st, w) => { const q = []; for (let j = 0; j < w; j += st) for (let i = 0; i < w; i += st) { const a = i + j * (w + 1), b = a + st, c = a + st * (w + 1), d = c + st; q.push(a, b, d, a, d, c); } return q; };
    const share = new T.BufferAttribute(new Uint16Array(idx(1, S)), 1), farP = [], farN = [], farI = []; const st = 4, W = N / st;
    for (let f = 0; f < 6; f++) {
      const H = new Float32Array(M * M), P = new Float32Array(M * M * 3), Nn = new Float32Array(M * M * 3); this.H.push(H);
      for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
        faceDir(f, (i - 1) / N * 2 - 1, (j - 1) / N * 2 - 1, _d); const k = i + j * M, h = H[k] = this.raw(_d), r = R + h;
        P[k * 3] = _d.x * r; P[k * 3 + 1] = _d.y * r; P[k * 3 + 2] = _d.z * r;
      }
      for (let j = 1; j < M - 1; j++) for (let i = 1; i < M - 1; i++) {
        const k = (i + j * M) * 3, a = k + 3, b = k - 3, c = k + M * 3, d = k - M * 3;
        const ux = P[a] - P[b], uy = P[a + 1] - P[b + 1], uz = P[a + 2] - P[b + 2], vx = P[c] - P[d], vy = P[c + 1] - P[d + 1], vz = P[c + 2] - P[d + 2];
        let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = 1 / Math.hypot(x, y, z);
        Nn[k] = x * l; Nn[k + 1] = y * l; Nn[k + 2] = z * l;
      }
      for (let cj = 0; cj < C; cj++) for (let ci = 0; ci < C; ci++) {
        const w = S + 1, p = new Float32Array(w * w * 3), n = new Float32Array(w * w * 3), uv = new Float32Array(w * w * 2);
        for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) { const s = (i + 1 + ci * S + (j + 1 + cj * S) * M) * 3, t = (i + j * w) * 3; for (let q = 0; q < 3; q++) { p[t + q] = P[s + q]; n[t + q] = Nn[s + q]; } }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(share); g.computeBoundingSphere();
        const m = new T.Mesh(g, terr); m.receiveShadow = true; m.userData.dir = faceDir(f, (ci + .5) / C * 2 - 1, (cj + .5) / C * 2 - 1, V()).clone(); m.matrixAutoUpdate = false; this.near.add(m); this.chunks.push(m);
      }
      const base = farP.length / 3;
      for (let j = 0; j <= W; j++) for (let i = 0; i <= W; i++) { const s = (i * st + 1 + (j * st + 1) * M) * 3; for (let q = 0; q < 3; q++) { farP.push(P[s + q]); farN.push(Nn[s + q]); } }
      for (const q of idx(1, W)) farI.push(base + q);
      if (tick && f % 2) await tick();
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(farP, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(farN, 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(farP.length / 3 * 2), 2)); g.setIndex(farI);
    this.far = new T.Mesh(g, terr); this.group.add(this.far);
    if (this.sea != null) this.water();
    if (this.atmo) this.skyShell();
    if (this.clouds) this.cloudShell();
    return this;
  }
  // altura do chão (malha exata) numa direção unitária
  h(d) {
    const { N, M } = this; dirFace(d, _f); const H = this.H[_f.f];
    const x = Math.min(Math.max((_f.a + 1) / 2 * N, 0), N - 1e-4), y = Math.min(Math.max((_f.b + 1) / 2 * N, 0), N - 1e-4), i = x | 0, j = y | 0, fx = x - i, fy = y - j, k = i + 1 + (j + 1) * M;
    const a = H[k], b = H[k + 1], c = H[k + M], e = H[k + M + 1];
    return fx >= fy ? a + fx * (b - a) + fy * (e - b) : a + fy * (c - a) + fx * (e - c);
  }
  normal(d, o) {
    const e = 1.2 / this.R; _p.set(d.y, d.z, -d.x).cross(d).normalize(); _q.crossVectors(d, _p);
    const h = this.h(d), h1 = this.h(_d.copy(d).addScaledVector(_p, e).normalize()), h2 = this.h(_d.copy(d).addScaledVector(_q, e).normalize());
    return o.copy(d).addScaledVector(_p, -(h1 - h) / 1.2).addScaledVector(_q, -(h2 - h) / 1.2).normalize();
  }
  // ponto do mundo na superfície
  at(d, lift = 0, o = V()) { return o.copy(d).multiplyScalar(this.R + this.h(d) + lift).add(this.pos); }
  // matriz de um local: origem no chão, +Y para cima, +Z na direção "face"
  frame(d, face, lift = 0) {
    const y = d.clone().normalize(), z = face.clone().addScaledVector(y, -face.dot(y)).normalize(), x = V().crossVectors(y, z);
    return new T.Matrix4().makeBasis(x, y, z).setPosition(this.at(y, lift));
  }
  water() {
    const n = 72, r = this.R + this.sea, p = [], dep = [], ix = [];
    for (let f = 0; f < 6; f++) { const b = p.length / 3; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { faceDir(f, i / n * 2 - 1, j / n * 2 - 1, _d); p.push(_d.x * r, _d.y * r, _d.z * r); dep.push(this.sea - this.h(_d)); } for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = b + i + j * (n + 1), c = a + n + 1; ix.push(a, a + 1, c + 1, a, c + 1, c); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(p.map(v => v / r), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setAttribute('aDep', new T.Float32BufferAttribute(dep, 1)); g.setIndex(ix);
    const m = toon(this.air, {
      transparent: true, uniforms: { uShal: { value: new T.Color(this.shallow) }, uDeep: { value: new T.Color(this.deep) } },
      vpars: 'attribute float aDep;varying float vD;', vlocal: 'vD=aDep;',
      fpars: 'varying float vD;uniform vec3 uShal,uDeep;',
      frag: `vec3 p=vW-uPc;float t=uTime*.35;
        float w1=vnoise(p*.55+vec3(t,0,t)),w2=vnoise(p*1.3-vec3(0,t*1.4,t));
        N=normalize(up+(vec3(w1,w2,vnoise(p*.9+t))-.5)*.22);
        alb=mix(uShal,uDeep,smoothstep(.1,5.5,vD+w1*1.2));
        float foam=smoothstep(.62,.70,vnoise(p*1.1+t*.8)+.55*(1.-smoothstep(0.,1.1,vD)));foam*=1.-smoothstep(.5,1.5,vD);
        foam=max(foam,smoothstep(.80,.83,w1*.62+w2*.42)*.35);
        alb=mix(alb,vec3(.95,.97,.92),foam);alpha=mix(.80,.97,smoothstep(0.,3.,vD));`,
      post: `float fr=pow(1.-max(dot(up,V),0.),4.);col=mix(col,uAcol*(.25+.9*smoothstep(-.2,.3,dot(up,normalize(uSun-vW)))),fr*.55*life);
        vec3 Hh=normalize(V+normalize(uSun-vW));col+=uSunCol*smoothstep(.975,.992,dot(N,Hh))*.9*sh;`,
    });
    const w = new T.Mesh(g, m); w.receiveShadow = true; w.renderOrder = 2; this.group.add(w); this.waterMesh = w;
  }
  skyShell() {
    const m = new T.ShaderMaterial({
      side: T.BackSide, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
      uniforms: { ...G, ...this.air, uK: { value: this.dense ?? .075 } },
      vertexShader: `varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader: `#define AIR_STEPS 12\nvarying vec3 vW;uniform float uK;${NOISE}${AIR}
        void main(){vec3 rd=normalize(vW-cameraPosition);vec3 oc=cameraPosition-uPc;float b=dot(oc,rd),c=dot(oc,oc)-uPr*uPr*.985,h=b*b-c;
        float tm=1e6;if(h>0.&&-b-sqrt(h)>0.)tm=-b-sqrt(h);
        vec4 a=air(cameraPosition,rd,tm,uK);float n=hash13(vec3(gl_FragCoord.xy,uTime));gl_FragColor=vec4(a.rgb+(n-.5)*.006,pow(1.-a.a,1.3)*.84);}`,
    });
    const s = new T.Mesh(new T.SphereGeometry(this.R + this.atmo, 64, 48), m); s.renderOrder = 1; this.group.add(s); this.sky3 = s;
  }
  cloudShell() {
    const c = this.clouds, m = new T.ShaderMaterial({
      side: T.DoubleSide, transparent: true, depthWrite: false,
      uniforms: { ...G, ...this.air, uCov: { value: c.cover }, uTint: { value: new T.Color(c.color || '#fff') } },
      vertexShader: `varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader: `#define AIR_STEPS 4\nvarying vec3 vW;uniform float uCov;uniform vec3 uTint;${NOISE}${AIR}
        float cl(vec3 p){float t=uTime*.006;vec3 q=p*.020;q+=vec3(t,0,-t);q.y*=1.5;float w=vnoise(q*2.1+3.)*.6;return fbm(q*1.7+w)+.16*vnoise(q*11.);}
        float fine(vec3 p){float t=uTime*.012;return .10*(vnoise(p*.16+t)-.5)+.075*(vnoise(p*.41-t)-.5)+.045*(vnoise(p*1.05)-.5);}
        void main(){vec3 p=vW-uPc,up=normalize(p),S=normalize(uSun-vW),rd=vW-cameraPosition;float dl=length(rd);rd/=dl;
        float d=cl(p)+fine(p)*(1.-smoothstep(120.,420.,dl));float a=smoothstep(uCov,uCov+.09,d);if(a<.01)discard;
        float el=dot(up,S),s=clamp((d-cl(p+S*7.))*4.+.55,0.,1.);
        s=s*.8+.2*smoothstep(0.,.25,d-uCov);vec3 lit=mix(uAset*1.1,vec3(1.02,.98,.92),smoothstep(-.05,.4,el))*uSunCol*.52;
        vec3 col=uTint*(mix(uNight*1.5,uDay*1.15,smoothstep(-.3,.25,el))+lit*(.35+.75*s)*smoothstep(-.22,.12,el));
        col+=uAset*uSunCol*.35*pow(max(dot(rd,S),0.),10.)*(1.-a*.6);
        vec4 k=air(cameraPosition,rd,dl,uAk);col=col*k.a+k.rgb;
        a*=smoothstep(2.,16.,dl)*.93;gl_FragColor=vec4(faded(col,.35+.65*lifeAt(up)),a);}`,
    });
    const s = new T.Mesh(new T.SphereGeometry(this.R + c.alt, 72, 48), m); s.renderOrder = 3; this.group.add(s); this.cloudMesh = s;
  }
  // esconde o que está longe ou atrás do horizonte
  update(cam) {
    _e.subVectors(cam, this.pos); const d = _e.length(), near = d < this.R * 3.2;
    this.dist = d - this.R; this.near.visible = near; this.far.visible = !near; if (this.detail) this.detail.visible = d < this.R * 4.5;
    if (near) { _e.divideScalar(d); const hz = Math.acos(Math.min(1, this.R / Math.max(d, this.R))) + .62; for (const c of this.chunks) c.visible = Math.acos(Math.max(-1, Math.min(1, c.userData.dir.dot(_e)))) < hz; }
  }
}
