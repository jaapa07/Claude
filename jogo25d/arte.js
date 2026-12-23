// Kit de arte: malhas com cor por vértice, material pintado com névoa, partículas e pós-processamento.
(function () {
'use strict';
const T = THREE, C = h => new T.Color(h);
const U = { uT: { value: 0 }, uFa: { value: C('#fff') }, uFb: { value: C('#fff') }, uFd: { value: .02 }, uF0: { value: 17 }, uBase: { value: 0 }, uRim: { value: C('#fff') }, uRimK: { value: .35 }, uH: { value: new T.Vector2(-8, 26) }, uAb: { value: 1 } };
let semente = 7;
const rnd = (a = 1, b) => { semente = (semente * 16807) % 2147483647; const u = semente / 2147483647; return b === undefined ? u * a : a + (b - a) * u };
const semeia = n => { semente = n };

/* ---------- acumulador de malhas ---------- */
const cache = {};
const geo = {
  caixa: () => cache.cx || (cache.cx = new T.BoxGeometry(1, 1, 1)),
  bola: (d = 2) => cache['b' + d] || (cache['b' + d] = new T.SphereGeometry(1, d * 6, d * 4)),
  cil: (r = 1, n = 9) => cache['c' + r + n] || (cache['c' + r + n] = new T.CylinderGeometry(r, 1, 1, n, 1)),
  cone: (n = 8) => cache['k' + n] || (cache['k' + n] = new T.ConeGeometry(1, 1, n)),
  toro: (t = .2, a = 6.2832) => cache['t' + t + a] || (cache['t' + t + a] = new T.TorusGeometry(1, t, 8, 22, a)),
  plano: () => cache.pl || (cache.pl = new T.PlaneGeometry(1, 1)),
  // caixa com cantos chanfrados: pega luz nas quinas e tira a cara de "cubo"
  bloco: (c = .12) => { const k = 'bl' + c; if (cache[k]) return cache[k]; const s = new T.Shape(), a = .5 - c; s.moveTo(-a, -a); s.lineTo(a, -a); s.lineTo(a, a); s.lineTo(-a, a);
    const g = new T.ExtrudeGeometry(s, { depth: 1 - 2 * c, bevelEnabled: true, bevelThickness: c, bevelSize: c, bevelSegments: 1 }); g.translate(0, 0, -.5 + c); return cache[k] = g }
};
class Malha {
  constructor() { this.p = []; this.n = []; this.c = []; this.w = []; this.i = [] }
  // c0 embaixo, c1 em cima; sw = quanto balança ao vento
  add(g, m, c0, c1 = c0, sw = 0, ruido = 0) {
    const P = g.attributes.position, N = g.attributes.normal, b = this.p.length / 3, v = new T.Vector3(), nm = new T.Matrix3().getNormalMatrix(m);
    if (!g.boundingBox) g.computeBoundingBox(); const y0 = g.boundingBox.min.y, dy = g.boundingBox.max.y - y0 || 1;
    for (let i = 0; i < P.count; i++) {
      const u = (P.getY(i) - y0) / dy; v.fromBufferAttribute(P, i);
      if (ruido) { const q = 1 + ruido * (Math.sin(v.x * 5.1 + b) + Math.sin(v.y * 6.3 + b * .7) + Math.sin(v.z * 4.7 + b * 1.3)) / 3; v.multiplyScalar(q) }
      v.applyMatrix4(m); this.p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z);
      this.c.push(c0.r + (c1.r - c0.r) * u, c0.g + (c1.g - c0.g) * u, c0.b + (c1.b - c0.b) * u); this.w.push(typeof sw === 'function' ? sw(u) : sw * u);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.i.push(b + g.index.getX(i)); else for (let i = 0; i < P.count; i++) this.i.push(b + i);
    return this;
  }
  tri(a, b, c, n, ca, cb = ca, cc = ca, wa = 0, wb = 0, wc = 0) {
    const k = this.p.length / 3; this.p.push(...a, ...b, ...c); this.n.push(...n, ...n, ...n); this.c.push(ca.r, ca.g, ca.b, cb.r, cb.g, cb.b, cc.r, cc.g, cc.b); this.w.push(wa, wb, wc); this.i.push(k, k + 1, k + 2);
  }
  geo() {
    const g = new T.BufferGeometry(), f = (a, n) => new T.BufferAttribute(new Float32Array(a), n);
    g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('color', f(this.c, 3)); g.setAttribute('sw', f(this.w, 1)); g.setIndex(this.i); g.computeBoundingSphere(); return g;
  }
  malha(mat, sombra) { const m = new T.Mesh(this.geo(), mat); m.castShadow = !!sombra; m.receiveShadow = true; return m }
}
const _e = new T.Euler(), _q = new T.Quaternion();
const mat4 = (x, y, z, rx, ry, rz, sx = 1, sy = sx, sz = sx) => new T.Matrix4().compose(new T.Vector3(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')).clone(), new T.Vector3(sx, sy, sz));

/* ---------- material ---------- */
const NEVOA_V = 'attribute float sw; varying vec3 vW; uniform float uT;';
const NEVOA_F = `varying vec3 vW; uniform vec3 uFa,uFb,uRim; uniform float uFd,uF0,uBase,uRimK,uAb; uniform vec2 uH;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y),f.z);}
vec3 nevoa(vec3 c,float d){float q=max(0.,d-uF0)*uFd;float f=1.-exp(-q*sqrt(q));vec3 fc=mix(uFb,uFa,smoothstep(uH.x,uH.y,vW.y-uBase));
 f=max(f,uAb*smoothstep(-5.,-19.,vW.y-uBase));return mix(c,fc,f);}`;
function pinta(m, op) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, op.u || {});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + NEVOA_V)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        ${op.vento === false ? '' : 'transformed.x+=sin(uT*1.7+position.x*.35+position.z*.4)*sw;transformed.z+=cos(uT*1.3+position.x*.5)*sw*.5;'}
        #ifdef USE_INSTANCING
        vW=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
        #else
        vW=(modelMatrix*vec4(transformed,1.)).xyz;
        #endif`);
    let f = s.fragmentShader.replace('#include <common>', '#include <common>\n' + NEVOA_F);
    if (op.luz) f = f.replace('#include <opaque_fragment>', '#include <opaque_fragment>\n gl_FragColor.rgb=nevoa(gl_FragColor.rgb,-vZ);').replace('varying vec3 vW;', 'varying vec3 vW; varying float vZ;');
    else f = f.replace('#include <color_fragment>', `#include <color_fragment>
        float gr=n3(vW*vec3(1.1,1.6,1.1))*.6+n3(vW*4.3)*.4; diffuseColor.rgb*=${op.liso ? '1.' : '.74+.5*gr'};`)
      .replace('#include <opaque_fragment>', `
        vec3 vd=normalize(vViewPosition); float ri=pow(1.-max(0.,dot(normal,vd)),2.6)*smoothstep(-.3,.7,normal.y+.25);
        outgoingLight+=uRim*ri*uRimK*${op.rim || '1.'};
        #include <opaque_fragment>
        gl_FragColor.rgb=nevoa(gl_FragColor.rgb,length(vViewPosition));`);
    if (op.luz) s.vertexShader = s.vertexShader.replace('varying vec3 vW;', 'varying vec3 vW; varying float vZ;').replace('#include <project_vertex>', '#include <project_vertex>\n vZ=mvPosition.z;');
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => JSON.stringify([op.luz, op.liso, op.rim, op.vento]); return m;
}
const mats = {
  mundo: pinta(new T.MeshLambertMaterial({ vertexColors: true }), {}),
  folha: pinta(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), { rim: '.5' }),
  ator: pinta(new T.MeshLambertMaterial({ vertexColors: true }), { liso: true, rim: '2.2', vento: false }),
  luz: pinta(new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), { luz: true })
};

/* ---------- brilhos (sprites aditivos) ---------- */
const PV = `attribute float tam; attribute vec4 cor; varying vec4 vC; uniform float uPx;`;
function brilhos(max) {
  const g = new T.BufferGeometry(), p = new Float32Array(max * 3), t = new Float32Array(max), c = new Float32Array(max * 4);
  g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('tam', new T.BufferAttribute(t, 1)); g.setAttribute('cor', new T.BufferAttribute(c, 4));
  const m = new T.ShaderMaterial({ uniforms: { uPx: Px }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: PV + 'void main(){vC=cor;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=cor.a<=0.?0.:tam*uPx/-m.z;}',
    fragmentShader: 'varying vec4 vC;void main(){float d=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-d);a=a*a*.55+pow(a,7.)*1.6;gl_FragColor=vec4(vC.rgb*a*vC.a,1.);}' });
  const o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 5;
  o.poe = (i, x, y, z, s, r, gg, b, a) => { p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z; t[i] = s; c[i * 4] = r; c[i * 4 + 1] = gg; c[i * 4 + 2] = b; c[i * 4 + 3] = a };
  o.sobe = () => { for (const k of ['position', 'tam', 'cor']) g.attributes[k].needsUpdate = true }; o.max = max; return o;
}
const Px = { value: 800 };
/* partículas soltas: poeira, faíscas, folhas */
function particulas(max) {
  const o = brilhos(max), v = []; for (let i = 0; i < max; i++) v.push({ a: 0 }); let k = 0;
  o.solta = (x, y, z, n, cor, op = {}) => { const { vel = 4, sobe = 2, vida = .6, tam = .5, g = 8, raio = .1 } = op;
    for (let i = 0; i < n; i++) { const q = v[k = (k + 1) % max], a = Math.random() * 6.283, b = Math.random() * 2 - 1;
      Object.assign(q, { x: x + Math.cos(a) * raio, y: y + b * raio, z: z + Math.sin(a) * raio, vx: Math.cos(a) * vel * Math.random(), vy: b * vel * .6 + sobe, vz: Math.sin(a) * vel * .6 * Math.random(), a: 1, d: 1 / (vida * (.6 + Math.random() * .7)), t: tam * (.5 + Math.random()), g, r: cor.r, gg: cor.g, b: cor.b }) } };
  o.anda = dt => { v.forEach((q, i) => { if (q.a > 0) { q.a -= q.d * dt; q.vy -= q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt } o.poe(i, q.x || 0, q.y || 0, q.z || 0, (q.t || 0) * Math.max(.2, q.a), q.r || 0, q.gg || 0, q.b || 0, Math.max(0, q.a)) }); o.sobe() };
  return o;
}
/* clima: pólen, cinza ou chuva em volta da câmera, tudo no shader */
function clima(tipo, cor, n) {
  const g = new T.BufferGeometry(), chuva = tipo === 'chuva', k = chuva ? 2 : 1, p = new Float32Array(n * 3 * k), e = new Float32Array(n * k);
  for (let i = 0; i < n; i++) { const a = [Math.random(), Math.random(), Math.random()]; for (let j = 0; j < k; j++) { p.set(a, (i * k + j) * 3); e[i * k + j] = j } }
  g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('e', new T.BufferAttribute(e, 1));
  const m = new T.ShaderMaterial({ uniforms: { uT: U.uT, uPx: Px, uC: { value: C(cor) }, uO: { value: new T.Vector3() } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `attribute float e; uniform float uT,uPx; uniform vec3 uO; varying float vA; void main(){ vec3 b=vec3(44.,26.,34.); vec3 q=position*b;
      ${chuva ? 'q.y-=uT*(26.+position.x*9.); q.x-=uT*3.;' : tipo === 'cinza' ? 'q.y-=uT*(.5+position.x*.6); q.x+=sin(uT*.6+position.z*20.)*1.2;' : 'q.y+=uT*(.25+position.x*.4); q.x+=sin(uT*.5+position.z*30.)*1.4;'}
      q=mod(q-uO,b)-b*.5+uO; ${chuva ? 'q.y+=e*.8;q.x+=e*.09;' : ''} vec4 m=viewMatrix*vec4(q,1.); gl_Position=projectionMatrix*m;
      vA=smoothstep(2.,6.,-m.z)*(${chuva ? '.16' : '.35+.65*sin(uT*2.+position.x*60.)'}); gl_PointSize=(.06+position.z*.12)*uPx/-m.z; }`,
    fragmentShader: `uniform vec3 uC; varying float vA; void main(){ ${chuva ? 'float a=1.;' : 'float a=smoothstep(1.,.1,length(gl_PointCoord-.5)*2.);'} gl_FragColor=vec4(uC*a*max(0.,vA),1.);}` });
  const o = chuva ? new T.LineSegments(g, m) : new T.Points(g, m); o.frustumCulled = false; o.centro = v => m.uniforms.uO.value.copy(v); return o;
}
/* céu: degradê, sol difuso e nuvens */
function ceu(c) {
  const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { uT: U.uT, a: { value: C(c.alto) }, b: { value: C(c.meio) }, d: { value: C(c.baixo) }, s: { value: C(c.sol) }, dir: { value: new T.Vector3(...c.dir).normalize() }, k: { value: c.nuvem }, r: { value: c.raio || .03 } },
    vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 v;uniform vec3 a,b,d,s,dir;uniform float uT,k,r;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      void main(){vec3 q=normalize(v);float y=q.y;vec3 c=mix(d,b,smoothstep(-.18,.1,y));c=mix(c,a,smoothstep(.06,.55,y));
      vec2 p=vec2(atan(q.x,-q.z)*3.,y*7.);float f=n(p*1.4+uT*.02)*.5+n(p*3.+uT*.03)*.3+n(p*7.)*.2;c=mix(c,mix(c,s,.6),smoothstep(.45,.8,f)*k);
      float g=max(0.,dot(q,dir));c+=s*(pow(g,6.)*.28+pow(g,40.)*.5+smoothstep(1.-r*.12,1.-r*.1,g)*1.6);gl_FragColor=vec4(c,1.);}` });
  const o = new T.Mesh(new T.SphereGeometry(300, 32, 20), m); o.frustumCulled = false; o.renderOrder = -10; return o;
}
/* silhuetas distantes pintadas num cilindro em volta da câmera */
function anel(raio, alt, pinta2, y, pe) {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 512; const cx = c.getContext('2d'); pinta2(cx, 2048, 512); cx.globalCompositeOperation = 'source-atop'; const gr = cx.createLinearGradient(0, 300, 0, 470); gr.addColorStop(0, pe + '00'); gr.addColorStop(1, pe); cx.fillStyle = gr; cx.fillRect(0, 300, 2048, 212);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.repeat.x = 2;
  const o = new T.Mesh(new T.CylinderGeometry(raio, raio, alt, 40, 1, true), new T.MeshBasicMaterial({ map: t, transparent: true, side: T.BackSide, depthWrite: false, fog: false }));
  o.frustumCulled = false; o.renderOrder = -9 + (200 - raio) / 200; o.userData.y = y; return o;
}

/* ---------- pós: brilho, cor, vinheta ---------- */
function pos(R) {
  const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const cam = new T.OrthographicCamera(), cena = new T.Scene(), q = new T.Mesh(tri); q.frustumCulled = false; cena.add(q);
  const sh = (f, u) => new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;' + f });
  const val = v => ({ value: v });
  const claro = sh('uniform sampler2D t;uniform float k;void main(){vec3 c=min(texture2D(t,v).rgb,vec3(8.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(k,k+.7,l),1.);}', { t: val(null), k: val(.9) });
  const borra = sh('uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;c+=(texture2D(t,v+d*3.23).rgb+texture2D(t,v-d*3.23).rgb)*.07;gl_FragColor=vec4(c,1.);}', { t: val(null), d: val(new T.Vector2()) });
  const fim = sh(`uniform sampler2D t,b1,b2;uniform float k,ex,sat,uT,dano,pb,esc;uniform vec3 som,luz;
    vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    void main(){vec2 p=v-.5;vec3 c=texture2D(t,v).rgb;c+=(texture2D(b1,v).rgb*.55+texture2D(b2,v).rgb*.8)*k;c=aces(c*ex);
     float l=dot(c,vec3(.3,.59,.11));float verm=smoothstep(.10,.3,c.r-max(c.g,c.b)*1.02);c=mix(vec3(l),c,sat*mix(1.,mix(.08,1.6,verm),pb));
     c=mix(c*som,c*luz,smoothstep(.0,.8,l));float vg=1.-dot(p,p)*.75;c*=vg;c=mix(c,vec3(.75,.05,.05),dano*dot(p,p)*1.3);
     c=pow(c,vec3(1./2.2));c+=(fract(sin(dot(v*917.+uT,vec2(12.9,78.2)))*43758.5)-.5)*.022;gl_FragColor=vec4(c*esc,1.);}`,
    { t: val(null), b1: val(null), b2: val(null), k: val(1), ex: val(1), sat: val(1.1), uT: U.uT, dano: val(0), pb: val(0), esc: val(1), som: val(C('#fff')), luz: val(C('#fff')) });
  let A, b = []; const alvo = (w, h, o) => new T.WebGLRenderTarget(Math.max(2, w | 0), Math.max(2, h | 0), Object.assign({ type: T.HalfFloatType, depthBuffer: false }, o));
  const P = { fim: fim.uniforms, brilho: true,
    tam(w, h, am) { [A, ...b].forEach(x => x && x.dispose()); A = alvo(w, h, { samples: am, depthBuffer: true }); b = [alvo(w / 4, h / 4), alvo(w / 4, h / 4), alvo(w / 10, h / 10), alvo(w / 10, h / 10)] },
    desenha(cn, cm) {
      const vai = (m, d) => { q.material = m; R.setRenderTarget(d); R.render(cena, cam) }; R.setRenderTarget(A); R.render(cn, cm);
      if (P.brilho) {
        claro.uniforms.t.value = A.texture; vai(claro, b[0]);
        const bl = (de, por, para) => { borra.uniforms.t.value = de.texture; borra.uniforms.d.value.set(1 / por.width, 0); vai(borra, por); borra.uniforms.t.value = por.texture; borra.uniforms.d.value.set(0, 1 / por.height); vai(borra, para) };
        bl(b[0], b[1], b[0]); bl(b[0], b[3], b[2]); bl(b[2], b[3], b[2]);
      }
      fim.uniforms.t.value = A.texture; fim.uniforms.b1.value = b[0].texture; fim.uniforms.b2.value = b[2].texture; vai(fim, null);
    } };
  return P;
}
window.Arte = { C, U, Px, rnd, semeia, geo, Malha, mat4, mats, brilhos, particulas, clima, ceu, anel, pos };
})();
