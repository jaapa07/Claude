// Kit de arte: malhas com cor por vértice, material pintado com névoa, partículas e pós-processamento.
(function () {
'use strict';
const T = THREE, C = h => new T.Color(h);
const U = { uT: { value: 0 }, uFa: { value: C('#fff') }, uFb: { value: C('#fff') }, uFd: { value: .02 }, uF0: { value: 17 }, uBase: { value: 0 }, uRim: { value: C('#fff') }, uRimK: { value: .35 }, uH: { value: new T.Vector2(-8, 26) }, uAb: { value: 1 }, uTopo: { value: C('#fff') }, uBump: { value: 1 }, uTopoK: { value: 0 },
  // fases escuras: mapa do que já recuperou a cor, luz do Caju e escuridão em volta (ver tinta.js)
  uPin: { value: 0 }, uMapa: { value: null }, uVia: { value: null }, uMapaR: { value: new T.Vector4(0, 0, 1, 1) }, uHe: { value: new T.Vector3() }, uLan: { value: new T.Vector2(8, 0) }, uEsc: { value: 1 }, uCa: { value: C('#ffd9a0') }, uCb: { value: C('#3d9a8f') } };
U.uMapa.value = U.uVia.value = new T.DataTexture(new Uint8Array(4), 1, 1); U.uMapa.value.needsUpdate = true;
const ADD = { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor };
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
// desfaz a curva do caminho: devolve (posição ao longo dele, altura) para ler o mapa de cor
const VIA = `uniform float uPin; uniform sampler2D uVia; uniform vec4 uMapaR; varying vec2 vTin;
vec2 via(vec3 w){ if(uPin<.5) return vec2(0.); float x=w.x,d=0.; vec4 q; for(int i=0;i<4;i++){ q=texture2D(uVia,vec2((x-uMapaR.x)/uMapaR.z,.5)); d=(w.z-q.r)/cos(q.g); x=mix(x,w.x-sin(q.g)*d,.65); } return vec2(x,mix(w.y,clamp(w.y,q.b-.5,q.b+4.5),smoothstep(-5.,-12.,d))); }`;
const NEVOA_V = 'attribute float sw; varying vec3 vW; varying vec2 vNS; uniform float uT;' + VIA;
const NEVOA_F = `varying vec3 vW; varying vec2 vNS; uniform vec3 uFa,uFb,uRim,uTopo; uniform float uFd,uF0,uBase,uRimK,uAb,uTopoK,uBump; uniform vec2 uH;
varying vec2 vTin; uniform float uPin,uEsc; uniform sampler2D uMapa; uniform vec4 uMapaR; uniform vec3 uHe,uCa,uCb; uniform vec2 uLan; float gP=-1.;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y),f.z);}
vec4 n3d(vec3 x){vec3 i=floor(x),w=fract(x),u=w*w*(3.-2.*w),du=6.*w*(1.-w);float a=h3(i),b=h3(i+vec3(1,0,0)),c=h3(i+vec3(0,1,0)),d=h3(i+vec3(1,1,0)),e=h3(i+vec3(0,0,1)),f=h3(i+vec3(1,0,1)),g=h3(i+vec3(0,1,1)),h=h3(i+1.);
float k1=b-a,k2=c-a,k3=e-a,k4=a-b-c+d,k5=a-c-e+g,k6=a-b-e+f,k7=-a+b+c-d+e-f-g+h;return vec4(a+k1*u.x+k2*u.y+k3*u.z+k4*u.x*u.y+k5*u.y*u.z+k6*u.z*u.x+k7*u.x*u.y*u.z,du*vec3(k1+k4*u.y+k6*u.z+k7*u.y*u.z,k2+k5*u.z+k4*u.x+k7*u.z*u.x,k3+k6*u.x+k5*u.y+k7*u.x*u.y));}
float lanterna(){return uPin<.5?0.:1.-smoothstep(uLan.x*.4,uLan.x,length(vW-uHe));}
float tinta(){if(uPin<.5) return 0.; float m=texture2D(uMapa,(vTin-uMapaR.xy)/uMapaR.zw).r; return smoothstep(.34,.62,m+(n3(vW*1.3)-.5)*.42*step(.02,m));}
vec3 nevoa(vec3 c,float d){float q=max(0.,d-uF0)*uFd;float f=1.-exp(-q*sqrt(q));vec3 fc=mix(uFb,uFa,smoothstep(uH.x,uH.y,vW.y-uBase));
 f=max(f,uAb*smoothstep(-5.,-19.,vW.y-uBase));if(uPin<.5) return mix(c,fc,f);
 if(gP<0.) gP=tinta(); fc=mix(fc,mix(uCb,uCa,smoothstep(uH.x,uH.y,vW.y-uBase)),gP); float e=mix(uEsc,1.,max(gP,lanterna()));
 #ifdef ATOR
 e=max(e,.72);
 #endif
 return mix(c,fc,f)*e;}`;
function pinta(m, op) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, op.u || {});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + NEVOA_V)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vNS=vec2(${op.luz ? '0.' : '(mat3(modelMatrix)*objectNormal).y'},sw<-.5?0.:1.);
        ${op.vento === false ? '' : 'float bal=max(sw,0.);transformed.x+=sin(uT*1.7+position.x*.35+position.z*.4)*bal;transformed.z+=cos(uT*1.3+position.x*.5)*bal*.5;'}
        #ifdef USE_INSTANCING
        vW=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
        #else
        vW=(modelMatrix*vec4(transformed,1.)).xyz;
        #endif
        vTin=via(vW);`);
    let f = s.fragmentShader.replace('#include <common>', '#include <common>\n' + (op.liso ? '#define ATOR\n' : '') + NEVOA_F);
    if (op.luz) f = f.replace('#include <opaque_fragment>', '#include <opaque_fragment>\n gl_FragColor.rgb=nevoa(gl_FragColor.rgb,-vZ); if(gP>0.) gl_FragColor=vec4(gl_FragColor.rgb*mix(vec3(1.),vec3(1.5,1.05,.5),gP),1.+.7*gP);' + (op.liso ? ' gl_FragColor.a=2.;' : '')).replace('varying vec3 vW;', 'varying vec3 vW; varying float vZ;');
    else f = f.replace('#include <color_fragment>', `#include <color_fragment>
        ${op.liso ? '' : `${op.folha ? 'float gr=n3(vW*vec3(1.1,1.7,1.1))*.6+n3(vW*4.3)*.4;' : `float pt=smoothstep(60.,16.,length(vViewPosition)); vec4 ra=n3d(vW*vec3(1.1,1.7,1.1)),rb=n3d(vW*vec3(3.7,5.2,3.7)+3.); float gr=ra.x*.6+rb.x*.4; vec3 gw=ra.yzw*vec3(1.1,1.7,1.1)*.6+rb.yzw*vec3(3.7,5.2,3.7)*.4*pt;`}
        diffuseColor.rgb*=.7+.58*gr; ${op.folha ? '' : `float est=smoothstep(.35,.75,sin(vW.y*2.1+gr*6.+sin(vW.x*.4)*1.5)*.5+.5)*(1.-abs(vNS.x))*vNS.y; diffuseColor.rgb*=1.-.2*est;
        float topo=smoothstep(.42,.8,vNS.x+(gr-.5)*.7)*uTopoK*vNS.y; diffuseColor.rgb=mix(diffuseColor.rgb,uTopo*(.8+.35*gr),topo);
        gP=tinta(); if(gP>0.){ float ca=n3(vW*.17+7.); vec3 pal=mix(vec3(2.3,1.02,.46),vec3(.42,1.5,1.5),smoothstep(.45,.55,ca)); pal=mix(pal,vec3(2.1,1.5,.62),smoothstep(.6,.68,n3(vW*.13+31.)));
          vec3 cp=(diffuseColor.rgb*1.5+.03)*pal; cp=mix(cp,vec3(.1,.34,.05)*(.45+1.3*gr),smoothstep(.55,.85,vNS.x+(gr-.5)*.7)*vNS.y); diffuseColor.rgb=mix(diffuseColor.rgb,cp,gP); }`}`}`)
      .replace('#include <normal_fragment_maps>', op.liso || op.folha ? '#include <normal_fragment_maps>' : '#include <normal_fragment_maps>\n { vec3 gv=(viewMatrix*vec4(gw,0.)).xyz; gv-=normal*dot(gv,normal); normal=normalize(normal-gv*.3*uBump); }')
      .replace('#include <opaque_fragment>', `
        vec3 vd=normalize(vViewPosition); float ri=pow(1.-max(0.,dot(normal,vd)),2.6)*smoothstep(-.3,.7,normal.y+.25);
        outgoingLight+=uRim*ri*uRimK*${op.rim || '1.'};
        if(uPin>.5){ vec3 lh=uHe-vW; float la=lanterna(); outgoingLight+=diffuseColor.rgb*vec3(1.,.7,.38)*la*uLan.y*(.4+.6*max(0.,dot(normal,normalize((viewMatrix*vec4(lh,0.)).xyz)))); }
        #include <opaque_fragment>
        gl_FragColor.rgb=nevoa(gl_FragColor.rgb,length(vViewPosition)); ${op.liso ? 'gl_FragColor.a=2.;' : 'gl_FragColor.a=1.+.7*max(gP,0.);'}`);
    if (op.luz) s.vertexShader = s.vertexShader.replace('varying vec3 vW;', 'varying vec3 vW; varying float vZ;').replace('#include <project_vertex>', '#include <project_vertex>\n vZ=mvPosition.z;');
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => JSON.stringify([op.luz, op.liso, op.rim, op.vento, op.folha]); return m;
}
const mats = {
  mundo: pinta(new T.MeshLambertMaterial({ vertexColors: true }), {}),
  folha: pinta(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), { rim: '.5', folha: true }),
  ator: pinta(new T.MeshLambertMaterial({ vertexColors: true }), { liso: true, rim: '2.2', vento: false }),
  luz: pinta(new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), { luz: true }),
  viva: pinta(new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), { luz: true, liso: true }) // luz que nunca perde a cor no preto e branco
};

/* ---------- brilhos (sprites aditivos) ---------- */
const PV = `attribute float tam; attribute vec4 cor; varying vec4 vC; uniform float uPx;`;
function brilhos(max) {
  const g = new T.BufferGeometry(), p = new Float32Array(max * 3), t = new Float32Array(max), c = new Float32Array(max * 4);
  g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('tam', new T.BufferAttribute(t, 1)); g.setAttribute('cor', new T.BufferAttribute(c, 4));
  const m = new T.ShaderMaterial({ uniforms: { uPx: Px }, transparent: true, depthWrite: false, ...ADD,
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
  const m = new T.ShaderMaterial({ uniforms: { uT: U.uT, uPx: Px, uC: { value: C(cor) }, uO: { value: new T.Vector3() } }, transparent: true, depthWrite: false, ...ADD,
    vertexShader: `attribute float e; uniform float uT,uPx; uniform vec3 uO; varying float vA; void main(){ vec3 b=vec3(44.,26.,34.); vec3 q=position*b;
      ${chuva ? 'q.y-=uT*(26.+position.x*9.); q.x-=uT*3.;' : tipo === 'neve' ? 'q.y-=uT*(1.6+position.x*1.4); q.x-=uT*1.2+sin(uT*.9+position.z*25.)*.9;' : tipo === 'areia' ? 'q.x+=uT*(3.+position.y*4.); q.y+=sin(uT*.8+position.z*25.)*.7;' : tipo === 'cinza' ? 'q.y-=uT*(.5+position.x*.6); q.x+=sin(uT*.6+position.z*20.)*1.2;' : 'q.y+=uT*(.25+position.x*.4); q.x+=sin(uT*.5+position.z*30.)*1.4;'}
      q=mod(q-uO,b)-b*.5+uO; ${chuva ? 'q.y+=e*.8;q.x+=e*.09;' : ''} vec4 m=viewMatrix*vec4(q,1.); gl_Position=projectionMatrix*m;
      vA=smoothstep(2.,6.,-m.z)*(${chuva ? '.16' : '.35+.65*sin(uT*2.+position.x*60.)'}); gl_PointSize=(.06+position.z*.12)*uPx/-m.z; }`,
    fragmentShader: `uniform vec3 uC; varying float vA; void main(){ ${chuva ? 'float a=1.;' : 'float a=smoothstep(1.,.1,length(gl_PointCoord-.5)*2.);'} gl_FragColor=vec4(uC*a*max(0.,vA),1.);}` });
  const o = chuva ? new T.LineSegments(g, m) : new T.Points(g, m); o.frustumCulled = false; o.centro = v => m.uniforms.uO.value.copy(v); return o;
}
/* céu: degradê, sol difuso e nuvens */
function ceu(c) {
  const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { uT: U.uT, a: { value: C(c.alto) }, b: { value: C(c.meio) }, d: { value: C(c.baixo) }, s: { value: C(c.sol) }, dir: { value: new T.Vector3(...c.dir).normalize() }, k: { value: c.nuvem }, r: { value: c.raio || .03 }, au: { value: c.aurora || 0 }, es: { value: c.estrela || 0 }, bri: { value: new T.Vector2(1, 1) } },
    vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 v;uniform vec3 a,b,d,s,dir;uniform vec2 bri;uniform float uT,k,r,au,es;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      void main(){vec3 q=normalize(v);float y=q.y;vec3 c=mix(d,b,smoothstep(-.18,.1,y));c=mix(c,a,smoothstep(.04,.42,y));
      vec2 p=vec2(atan(q.x,-q.z)*3.,y*7.);float f=n(p*1.4+uT*.02)*.5+n(p*3.+uT*.03)*.3+n(p*7.)*.2;c=mix(c,mix(c,s,.6),smoothstep(.45,.8,f)*k);
      float g=max(0.,dot(q,dir));c+=s*(pow(g,6.)*.28+pow(g,40.)*.5+smoothstep(1.-r*.12,1.-r*.1,g)*1.6);
      if(es>0.){vec2 g2=vec2(atan(q.x,-q.z)*60.,y*90.),ic=floor(g2);float hh=h(ic);c+=vec3(.9,.95,1.)*step(.965,hh)*smoothstep(.45,.05,length(fract(g2)-.5))*(.6+.4*sin(uT*2.+hh*90.))*smoothstep(.05,.3,y)*es;}
      if(au>0.){float an=atan(q.x,-q.z);for(int i=0;i<3;i++){float fi=float(i);float ln=.085+fi*.06+.07*sin(an*2.3+uT*.12+fi*2.)+.05*n(vec2(an*3.+uT*.1,fi*7.));float dy=y-ln;float cort=n(vec2(an*26.+uT*.5+fi*9.,uT*.25))*.65+.35;float al=smoothstep(-.012,.012,dy)*exp(-max(dy,0.)*(9.-fi*1.5))*cort;c+=mix(vec3(.12,1.,.55),vec3(.35,.45,1.),clamp(dy*5.,0.,1.))*al*au*(.8-fi*.18);}}
      gl_FragColor=vec4(c*bri.x,bri.y);}` });
  const o = new T.Mesh(new T.SphereGeometry(300, 32, 20), m); o.frustumCulled = false; o.renderOrder = -10; return o;
}
/* água estilizada: ondas em duas camadas, brilho no horizonte e espuma nas quedas */
function agua(c) {
  return new T.ShaderMaterial({ uniforms: Object.assign({ fu: { value: C(c.fundo) }, ra: { value: C(c.raso) }, re: { value: C(c.reflexo) }, r2: { value: C(c.reflexo2 || c.reflexo) }, es: { value: c.espuma } }, U),
    vertexShader: 'attribute float inc;varying vec3 vW;varying vec2 vNS;varying vec3 vP;varying float vI;uniform float uT;' + VIA + 'void main(){vI=inc;vNS=vec2(1.,1.);vec3 p=position;p.y+=sin(uT*1.1+p.x*.5)*.09+sin(uT*.8+p.z*.7)*.07;vW=p;vTin=via(p);vec4 m=viewMatrix*vec4(p,1.);vP=m.xyz;gl_Position=projectionMatrix*m;}',
    fragmentShader: `uniform float uT,es;uniform vec3 fu,ra,re,r2;varying vec3 vP;varying float vI;${NEVOA_F}
      void main(){float X=vW.x+vW.y*.8+uT*vI*3.;float a=n3(vec3(X*.55+uT*.5,uT*.35,vW.z*1.1)),b=n3(vec3(X*1.5-uT*.6,uT*.6+4.,vW.z*2.6)),w=a*.6+b*.4;float d=length(vP);
      vec3 vd=normalize(cameraPosition-vW);float fr=pow(1.-clamp(vd.y,0.,1.),2.6);vec3 rf=mix(re,r2,smoothstep(.35,.65,n3(vec3(vW.x*.12,1.,vW.z*.05))));
      vec3 c=mix(fu,ra,w*.7);c=mix(c,rf,clamp(fr*(.12+w*.62),0.,.6));c+=rf*pow(smoothstep(.56,.88,w),2.)*1.1;
      float ln=smoothstep(.035,.0,abs(w-.5))*.3+smoothstep(.62,.7,n3(vec3(vW.x*.9+uT*2.5,vW.y*.6+uT*3.,vW.z*.9)))*clamp(vI*1.6,0.,1.);c=mix(c,vec3(.95),clamp(ln*es,0.,.8));gP=tinta();c=mix(c,c*vec3(.25,1.25,1.35)*1.7+vec3(0.,.05,.06),gP);gl_FragColor=vec4(nevoa(c,d),1.+.7*gP);}` });
}
/* fumaça preta do Breu: massa de ruído que ferve, virada para a câmera */
const breu = () => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor, uniforms: { uT: U.uT, f: { value: 0 }, som: { value: 1 } }, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec2 v;uniform float uT,f,som;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 x){vec2 i=floor(x),q=fract(x);q=q*q*(3.-2.*q);return mix(mix(h(i),h(i+vec2(1,0)),q.x),mix(h(i+vec2(0,1)),h(i+1.),q.x),q.y);}
  float fb(vec2 p){return n(p)*.5+n(p*2.1+3.)*.28+n(p*4.3+9.)*.15+n(p*8.7)*.07;}
  void main(){vec2 p=v*vec2(3.,2.6)+f;vec2 w=vec2(fb(p+vec2(-uT*.9,uT*.35)),fb(p+vec2(uT*.3,-uT*.8)+7.));float m=fb(p*1.1+w*2.4+vec2(-uT*1.1,0.));
  float d=length(v*vec2(1.05,.95)+vec2(.12,.1));float a=smoothstep(.42,.6,m+.62-d*.92);a*=smoothstep(1.,.86,abs(v.x))*smoothstep(1.,.86,v.y);
  float bo=smoothstep(.95,.35,a)*a;vec3 c=mix(vec3(.004,.002,.008),vec3(.05,.012,.09),m*m*2.)+vec3(.5,.04,.12)*bo*.55*smoothstep(.3,.75,w.x);gl_FragColor=vec4(c,a*som);}` });
/* coluna de vento */
const vento = () => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, ...ADD, uniforms: { uT: U.uT, h: { value: 1 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'varying vec2 v;uniform float uT,h;float q(float n){return fract(sin(n)*43758.5);}void main(){float s=0.;for(int i=0;i<9;i++){float f=float(i),x=q(f*7.1)+.05*sin(v.y*h*.6+uT*1.5+f),y=fract(q(f*3.3)+uT*(.28+.2*q(f))-v.y*(h/12.));s+=smoothstep(.022,.0,abs(v.x-x))*smoothstep(0.,.1,y)*smoothstep(.55,.1,y);}float b=smoothstep(0.,.15,v.x)*smoothstep(1.,.85,v.x)*smoothstep(0.,.1,v.y)*smoothstep(1.,.75,v.y);gl_FragColor=vec4(vec3(.75,.95,1.)*(s*.5+.07)*b,1.);}' });
/* silhuetas distantes pintadas num cilindro em volta da câmera */
function anel(raio, alt, pinta2, y, pe) {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 512; const cx = c.getContext('2d'); pinta2(cx, 2048, 512); cx.globalCompositeOperation = 'source-atop'; const gr = cx.createLinearGradient(0, 300, 0, 470); gr.addColorStop(0, pe + '00'); gr.addColorStop(1, pe); cx.fillStyle = gr; cx.fillRect(0, 300, 2048, 212);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.repeat.x = 2;
  const o = new T.Mesh(new T.CylinderGeometry(raio, raio, alt, 40, 1, true), new T.MeshBasicMaterial({ map: t, transparent: true, side: T.BackSide, depthWrite: false, fog: false, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor }));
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
  const raio = sh('uniform sampler2D t;uniform vec2 c;void main(){vec2 d=(c-v)/16.;vec2 p=v;vec3 s=vec3(0.);float w=1.;for(int i=0;i<16;i++){p+=d;s+=texture2D(t,p).rgb*w;w*=.93;}gl_FragColor=vec4(s/16.,1.);}', { t: val(null), c: val(new T.Vector2()) });
  const fim = sh(`uniform sampler2D t,b1,b2,b3;uniform float k,ex,sat,uT,dano,pb,esc,kr,br,asp;uniform vec2 hc;uniform vec3 som,luz;
    vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    void main(){vec2 p=v-.5;vec4 cc=texture2D(t,v);vec3 c=cc.rgb;c+=texture2D(b3,v).rgb*kr;c+=(texture2D(b1,v).rgb*.55+texture2D(b2,v).rgb*.8)*k;c=aces(c*ex);
     float l=dot(c,vec3(.3,.59,.11));float verm=smoothstep(.10,.3,c.r-max(c.g,c.b)*1.02);c=mix(vec3(l),c,sat*mix(1.,mix(mix(.04,1.6,verm),1.08,smoothstep(1.15,1.7,cc.a)),pb));
     c=mix(c*som,c*luz,smoothstep(.0,.8,l));float vg=1.-dot(p,p)*.75;c*=vg;c=mix(c,vec3(.75,.05,.05),dano*dot(p,p)*1.3);if(br>0.){vec2 q=(v-hc)*vec2(asp,1.);float a=atan(q.y,q.x);c*=1.-min(1.,br*1.1)*smoothstep(.62-.5*br,.95-.62*br,length(q)+.035*sin(a*7.+uT*3.)+.025*sin(a*13.-uT*4.));}
     c=pow(c,vec3(1./2.2));c+=(fract(sin(dot(v*917.+uT,vec2(12.9,78.2)))*43758.5)-.5)*.022;gl_FragColor=vec4(c*esc,1.);}`,
    { t: val(null), b1: val(null), b2: val(null), b3: val(null), kr: val(0), k: val(1), ex: val(1), sat: val(1.1), uT: U.uT, dano: val(0), pb: val(0), esc: val(1), br: val(0), asp: val(1), hc: val(new T.Vector2(.5, .5)), som: val(C('#fff')), luz: val(C('#fff')) });
  let A, b = []; const alvo = (w, h, o) => new T.WebGLRenderTarget(Math.max(2, w | 0), Math.max(2, h | 0), Object.assign({ type: T.HalfFloatType, depthBuffer: false }, o));
  const P = { fim: fim.uniforms, brilho: true,
    tam(w, h, am) { [A, ...b].forEach(x => x && x.dispose()); A = alvo(w, h, { samples: am, depthBuffer: true }); b = [alvo(w / 4, h / 4), alvo(w / 4, h / 4), alvo(w / 10, h / 10), alvo(w / 10, h / 10), alvo(w / 6, h / 6)] },
    sol: new T.Vector2(.5, .5), forca: 0,
    desenha(cn, cm) {
      const vai = (m, d) => { q.material = m; R.setRenderTarget(d); R.render(cena, cam) }; R.setRenderTarget(A); R.render(cn, cm);
      if (P.brilho) {
        claro.uniforms.t.value = A.texture; vai(claro, b[0]);
        const bl = (de, por, para) => { borra.uniforms.t.value = de.texture; borra.uniforms.d.value.set(1 / por.width, 0); vai(borra, por); borra.uniforms.t.value = por.texture; borra.uniforms.d.value.set(0, 1 / por.height); vai(borra, para) };
        bl(b[0], b[1], b[0]); bl(b[0], b[3], b[2]); bl(b[2], b[3], b[2]);
        if (P.forca > .01) { raio.uniforms.t.value = b[0].texture; raio.uniforms.c.value.copy(P.sol); vai(raio, b[4]) }
      }
      fim.uniforms.t.value = A.texture; fim.uniforms.b1.value = b[0].texture; fim.uniforms.b2.value = b[2].texture; fim.uniforms.b3.value = b[4].texture; fim.uniforms.kr.value = P.brilho ? P.forca : 0; vai(fim, null);
    } };
  return P;
}
window.Arte = { C, U, Px, rnd, semeia, geo, Malha, mat4, mats, brilhos, particulas, clima, ceu, anel, pos, agua, vento, breu, ADD };
})();
