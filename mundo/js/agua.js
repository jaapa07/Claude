// Mar, rio, lagoas, o lago da chapada e a cachoeira.
import * as THREE from 'three';
import { U, GLSL } from './mat.js';
import { MEIO, LAGO } from './lugares.js';
import { lerp, sorte, ss } from './ruido.js';
import { fazQueda } from './queda.js';

// Ondas de verdade: a mesma soma de senos no vértice, no fragmento e aqui, para barco e nado acompanharem o que se vê.
const ONDAS = [[.90, .436, 70, 1.05, 0], [.56, .829, 43, .58, 1.7], [.985, -.174, 25, .27, 4.1], [.26, .966, 15, .12, 2.6]].map(([x, z, l, a, f]) => { const k = 6.2832 / l; return { x, z, k, a, f, w: Math.sqrt(9.8 * k) }; });
const GLSL_ONDA = `uniform float uOnda; vec3 onda(vec2 p){ vec3 r=vec3(0.); float f; ${ONDAS.map(o => `f=dot(p,vec2(${o.x},${o.z}))*${o.k.toFixed(6)}-uT*${o.w.toFixed(6)}+${o.f.toFixed(2)}; r+=vec3(sin(f),cos(f)*${(o.k * o.x).toFixed(6)},cos(f)*${(o.k * o.z).toFixed(6)})*${o.a.toFixed(3)};`).join(' ')} return r*uOnda; }`;
export function ondaEm(ter, x, z) { const p = -ter.altura(x, z); if (p < 3.5) return 0; let h = 0; for (const o of ONDAS) h += o.a * Math.sin((x * o.x + z * o.z) * o.k - U.uT.value * o.w + o.f); return h * U.uOnda.value * ss(3.5, 11, p); }

function ondulacao() {
  const S = 256, H = new Float32Array(S * S), r = sorte(3), L = []; for (let i = 0; i < 46; i++) { const k = 2 + (r() ** 1.5) * 22, a = r() * 6.283; L.push([Math.round(Math.cos(a) * k), Math.round(Math.sin(a) * k), r() * 6.283, 1 / (k + 2) ** .9]); }
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { let s = 0; for (const l of L) s += Math.sin((l[0] * i + l[1] * j) / S * 6.2832 + l[2]) * l[3]; H[j * S + i] = s; }
  const d = new Uint8Array(S * S * 4), g = (i, j) => H[((j + S) % S) * S + (i + S) % S];
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = (j * S + i) * 4; d[o] = 128 + (g(i + 1, j) - g(i - 1, j)) * 190; d[o + 1] = 128 + (g(i, j + 1) - g(i, j - 1)) * 190; d[o + 2] = 128 + g(i, j) * 50; d[o + 3] = 255; }
  const t = new THREE.DataTexture(d, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}

export class Agua {
  constructor(cena, ter, d) {
    const on = { value: ondulacao() }, queda = { value: new THREE.Vector2(9e3, 9e3) };
    const mk = (nivel, lago) => new THREE.ShaderMaterial({ uniforms: { ...U, on, uQueda: queda, niv: { value: nivel } }, transparent: true, depthWrite: true,
      vertexShader: `varying vec3 w; varying float vv; ${GLSL} ${lago ? '' : `uniform sampler2D uAltF; ${GLSL_ONDA}`} void main(){ vec4 p=modelMatrix*vec4(position,1.); vv=vento(p.xz); ${lago ? '' : `float k=smoothstep(306.,170.,distance(p.xz,uCam.xz)); if(k>0.){ vec2 u=p.xz/${(MEIO * 2).toFixed(1)}+.5; float f=max(abs(u.x-.5),abs(u.y-.5))<.499?-texture2D(uAltF,u).r:34.; p.y+=onda(p.xz).x*k*smoothstep(3.5,11.,f); }`} w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }`,
      fragmentShader: `${GLSL} ${lago ? '' : GLSL_ONDA} uniform sampler2D on, uAltF; uniform float niv; uniform vec2 uQueda; varying vec3 w; varying float vv;
      void main(){ vec2 u=w.xz/${(MEIO * 2).toFixed(1)}+.5; float dentro=step(max(abs(u.x-.5),abs(u.y-.5)),.499); float p=mix(34.,w.y-texture2D(uAltF,u).r,dentro); if(p<-.25) discard;
        float d=distance(w,uCam), a=.35+.65*vv; vec2 q=w.xz; float t=uT;
        vec2 n=(texture2D(on,q*.055+vec2(t*.018,t*.011)).rg-.502)*.8+(texture2D(on,q*.021-vec2(t*.009,-t*.007)).rg-.502)+(texture2D(on,q*.0047+vec2(t*.003,0.)).rg-.502)*.9*step(5.,p);
        n*=(a+uChuva*.5)*.55*mix(1.,.4,smoothstep(200.,2200.,d)); vec3 on3=vec3(0.); ${lago ? '' : 'on3=onda(w.xz)*smoothstep(3.5,11.,p)*mix(1.,.25,smoothstep(150.,1400.,d));'} vec3 N=normalize(vec3(-n.x-on3.y,1.,-n.y-on3.z)), V=normalize(uCam-w); float s=solar(w+vec3(0.,2.,0.));
        float F=.02+.98*pow(1.-max(dot(vec3(N.x*.5,N.y,N.z*.5),V),0.),5.); vec3 R=reflect(-V,N); R.y=abs(R.y); vec3 ref=ceuCor(R);
        float nb=texture2D(uRu,R.xz/(R.y+.25)*.11+vec2(t*.0004,.2)).r; ref=mix(ref,uSolCor*.2+uHor*.5,smoothstep(.5,.7,nb)*.4*(1.-uNoite*.7));
        vec3 raso=vec3(.11,.62,.60), med=vec3(.02,.33,.46), fun=vec3(.008,.13,.26); vec3 c=mix(raso,med,smoothstep(.3,5.5,p)); c=mix(c,fun,smoothstep(4.,24.,p));
        vec3 luz=uSolCor*max(uSol.y,.12)*.27*(.35+.65*s)*(1.-uNoite*.7)+uZen*.34+uHor*.16; c*=luz*1.15;
        c+=raso*uSolCor*s*.05*pow(max(dot(-V,uSol),0.),2.)*(1.-uNoite);
        vec3 L=mix(uSol,uLua,uNoite), Hh=normalize(L+V); vec2 mi=(texture2D(uRu,q*.31+vec2(t*.021,t*.013)).rg+texture2D(uRu,q*.83-vec2(t*.017,-t*.026)).gr-1.)*.62*smoothstep(150.,3.,d); float sp=pow(max(dot(normalize(N+vec3(mi.x,0.,mi.y)),Hh),0.),mix(520.,160.,smoothstep(40.,900.,d)));
        vec3 o=mix(c,ref,clamp(F,0.,1.)); o+=uSolCor*sp*s*(1.4+uNoite)*smoothstep(0.,.15,L.y);
        float e=texture2D(uRu,q*.06+n*.3).g, b=p+(e-.5)*1.1; float on1=fract(b*.42-t*.11*(.4+.6*vv)); float esp=(smoothstep(.0,.08,on1)*smoothstep(.42,.1,on1))*smoothstep(2.6,.3,p)*smoothstep(.38,.6,texture2D(uRu,q*.17+t*.012).g+.12*on1); esp=max(esp,smoothstep(.26,.02,p+(e-.5)*.5)*smoothstep(-.12,.04,p)*.8);
        ${lago ? 'esp*=.25;' : 'esp*=mix(.35,1.,smoothstep(3.,12.,texture2D(uAltF,u,5.).r<0.?20.:4.));'}
        esp=max(esp,smoothstep(.62,1.5,on3.x)*smoothstep(.42,.66,texture2D(uRu,q*vec2(.05,.09)+n*.2+t*.02).g+on3.x*.08)*.85); if(uChuva>.02){ for(int k=0;k<2;k++) { vec2 c_=(k<1?q:mat2(.8,.6,-.6,.8)*q*1.37)*2.6+vec2(0.,float(k)*7.3), g=floor(c_); float h_=fract(sin(dot(g,vec2(12.9,78.2)))*437.5), t_=t*1.9+h_, i_=floor(t_), ph=t_-i_; vec2 v_=c_-g-.5-(vec2(fract(h_*13.7+i_*.618),fract(h_*7.3+i_*.414))-.5)*.54; float r_=length(v_); o+=uHor*.55*uChuva*smoothstep(.045,.0,abs(r_-ph*.23))*(1.-ph)*smoothstep(38.,6.,d); } }
        ${lago ? '' : `{ vec2 e_=w.xz-uQueda; float r=length(e_); if(r<62.){ vec2 u_=e_/max(r,.1); float a_=texture2D(uRu,q*.075-u_*t*.10).g, b_=texture2D(uRu,q*.19-u_*t*.16+.4).r, m_=a_*.6+b_*.4, f_=smoothstep(20.,4.,r+(m_-.5)*16.); // espuma que ferve no pé da queda e anéis que se abrem na lagoa
          f_=max(f_,smoothstep(.55,.70,m_+.16*smoothstep(38.,10.,r))*smoothstep(44.,14.,r)*.75); float an_=sin(r*1.15-t*3.2+(a_-.5)*7.); f_=max(f_,smoothstep(.72,1.,an_)*smoothstep(58.,22.,r)*smoothstep(9.,16.,r)*smoothstep(.40,.62,b_)*.55); esp=max(esp,f_); } }`}
        o=mix(o,(uSolCor*.27*(.3+.7*s)*(1.-uNoite*.5)+uZen*.4+uHor*.22),esp*.85); float al=max(max(smoothstep(-.02,3.6,p)*.78+smoothstep(2.,10.,p)*.22,F),max(esp*.9*smoothstep(-.16,.06,p),.2*smoothstep(-.02,.2,p)));
        gl_FragColor=vec4(nevoa(o,w),clamp(al,0.,1.)); }` });
    // malha fina perto da câmera, onde a onda sobe; molduras lisas até o horizonte
    const P0 = [], I0 = [], n0 = 160; for (let j = 0; j <= n0; j++) for (let i = 0; i <= n0; i++) P0.push(i * 4 - 320, 0, j * 4 - 320); for (let j = 0; j < n0; j++) for (let i = 0; i < n0; i++) { const a = j * (n0 + 1) + i, b = a + n0 + 1; (i + j) & 1 ? I0.push(a, b, a + 1, a + 1, b, b + 1) : I0.push(a, b, b + 1, a, b + 1, a + 1); }
    const R0 = [319, 900, 2600, 9000], K0 = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (let r = 0; r < 3; r++) for (let l = 0; l < 4; l++) { const o = P0.length / 3, A = K0[l], B = K0[(l + 1) % 4], S = 10; for (let i = 0; i <= S; i++) for (const q of [R0[r], R0[r + 1]]) P0.push(lerp(A[0], B[0], i / S) * q, 0, lerp(A[1], B[1], i / S) * q); for (let i = 0; i < S; i++) { const a = o + i * 2; I0.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P0, 3)); g.setIndex(I0); this.mar = new THREE.Mesh(g, mk(0, 0)); this.mar.material.side = THREE.DoubleSide; this.mar.frustumCulled = false; this.mar.renderOrder = 2; cena.add(this.mar);
    // fundo escuro: o relevo abaixo de 13 m não é desenhado, e sem isto o céu apareceria por baixo da água rasa
    const fg = new THREE.PlaneGeometry(16000, 16000, 8, 8); fg.rotateX(-Math.PI / 2); const fu = new THREE.Mesh(fg, new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 w; void main(){ w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }', fragmentShader: `${GLSL} varying vec3 w; void main(){ gl_FragColor=vec4(nevoa(vec3(.05,.16,.2)*(uSolCor*max(uSol.y,.12)*.2*(1.-uNoite*.7)+uZen*.34+uHor*.16),w),1.); }` })); fu.position.y = -12.9; fu.frustumCulled = false; cena.add(fu); this.fundo = fu;
    const gl = new THREE.CircleGeometry(LAGO.r + 24, 40); gl.rotateX(-Math.PI / 2); const lago = new THREE.Mesh(gl, mk(d.nivelLago, 1)); lago.position.set(LAGO.x, d.nivelLago, LAGO.z); lago.renderOrder = 2; cena.add(lago);
    // canal e cachoeira: o caminho do leito, do lago ao pé do penhasco; a água em si é feita em queda.js
    const eixo = [[LAGO.x + 34, LAGO.z + 13], [-660, -22], [-600, 0], [-548, 18], [-500, 34]], T = []; let topo = null, base = null, yA = d.nivelLago;
    for (let i = 0; i < eixo.length - 1 && !base; i++) { const [ax, az] = eixo[i], [bx, bz] = eixo[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 1.5), fx = (bx - ax) / L, fz = (bz - az) / L;
      for (let j = 0; j < n && !base; j++) { const x = lerp(ax, bx, j / n), z = lerp(az, bz, j / n); let h = -9; for (let w = -4; w <= 4; w += 2) h = Math.max(h, ter.altura(x - fz * w, z + fx * w)); if (!topo && ter.altura(x, z) < d.nivelLago - 7) topo = [x, d.nivelLago, z];
        yA = topo ? Math.min(yA, Math.max(h + 1.3, .05)) : yA; T.push([x, z, -fz, fx, fx, fz, topo ? 1 : 0]); if (topo && yA < .2) base = [x + fx * 2, 0, z + fz * 2]; } }
    this.topo = topo; this.base = base || [-512, 0, 26]; queda.value.set(this.base[0], this.base[2]); this.pedras = fazQueda(cena, ter, d.nivelLago, T, topo, this.base);
  }
  atualiza(cam) { this.mar.position.set(Math.round(cam.position.x / 4) * 4, 0, Math.round(cam.position.z / 4) * 4); this.fundo.position.set(Math.round(cam.position.x / 100) * 100, -12.9, Math.round(cam.position.z / 100) * 100); }
}
