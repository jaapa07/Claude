// Terreno: quadtree com transição contínua (CDLOD). A altura vem de uma textura, no vértice.
import * as THREE from 'three';
import { N, CEL, MEIO, RUAS } from './lugares.js';
import { veste, U, LEVE } from './mat.js';
import { clamp, lerp } from './ruido.js';
import { Neve } from './neve.js';

const Q = 32, FOLHA = 64, NIV = 7, RAIZ = 4096;
const VILA = 'vec2(60.,975.)';

// Praça da vila: rosa dos ventos em volta do chafariz e ondas de calçada portuguesa até a borda.
// pc: posição a partir do chafariz; tom: variação de pedra para pedra; px: tamanho do pixel no chão
const GLSL_PRACA = `vec3 calcadao(vec2 pc, float rq, float tom, float px){
  const vec3 CLARA=vec3(.66,.575,.44), ESCURA=vec3(.215,.205,.21), OCRE=vec3(.56,.27,.13); float e=max(px,.05);
  float y=pc.y+1.05*sin(pc.x*.98), k=abs(fract(y/4.4)-.5)*4.4; float esc=smoothstep(1.1-e,1.1+e,k)*smoothstep(10.6-e,10.6+e,rq)*smoothstep(19.3+e,19.3-e,rq);
  esc=max(esc,max(smoothstep(.17+e,.17-e,abs(rq-10.2)),smoothstep(.2+e,.2-e,abs(rq-19.7)))); vec3 c=mix(CLARA,ESCURA,esc);
  if(rq<10.){ float an=atan(pc.y,pc.x), s=floor(an/.7853982+.5), da=an-s*.7853982, lo=1.-mod(s,2.); vec2 q=rq*vec2(cos(da),sin(da)); float R1=mix(7.4,9.7,lo), l=mix(1.2,1.5,lo)*(R1-q.x)/(R1-3.6);
    vec3 pt=mix(OCRE,ESCURA,smoothstep(-e*.6,e*.6,q.y)); c=mix(c,pt,smoothstep(-e,e,l-abs(q.y))*step(3.3,rq)); c=mix(c,OCRE*1.05,smoothstep(.13+e,.13-e,abs(rq-6.1))*(1.-smoothstep(-e,e,l-abs(q.y)))); }
  return c*(.80+.36*tom); }`;

// Pinta no mapa de cor o chão de cada árvore: sombra rala, que assenta as de longe, e pétalas sob os ipês. O mapa do painel herda as manchas.
const CHAO = [[4.4, .42], [3.2, .2], [3.8, .24], [2.4, .16], [5.6, .26], [0, 0], [0, 0], [1.6, .14]];
function tapete(d) {
  const V = d.veg, C = d.cor, n = V.length / 7; for (let i = 0; i < n; i++) {
    const o = i * 7, e = V[o + 3], [R0, k] = CHAO[e]; if (!R0) continue; const R = R0 * V[o + 4], s = V[o + 6], p = e ? null : s < .62 ? [226, 178, 52] : s < .86 ? [206, 122, 184] : [236, 230, 222], x = (V[o] + MEIO) / CEL, z = (V[o + 2] + MEIO) / CEL, r = R / CEL + .6;
    for (let b = Math.max(0, Math.ceil(z - r)); b <= Math.min(N - 1, z + r); b++) for (let a = Math.max(0, Math.ceil(x - r)); a <= Math.min(N - 1, x + r); a++) { const w = k * clamp(1.5 * (1 - Math.hypot(a - x, b - z) / r)), q = (b * N + a) * 4; for (let c = 0; c < 3; c++) C[q + c] = p ? lerp(C[q + c], p[c], w) : C[q + c] * (1 - w); }
  }
}

// Brilho do chão: neve ao sol; com chuva, um filme d'água na pedra e poças que espelham o céu, o sol e os lampiões, com os anéis dos pingos.
const AGUA_NO_CHAO = aneis => `{ vec3 V=normalize(uCam-vW); if(neve>.01) outgoingLight+=uSolCor*solar(vW)*neve*(.10*pow(max(dot(reflect(-V,nT),uSol),0.),18.)+.8*step(.80,texture2D(uRu,vW.xz*2.3+V.xz*.6).a)*pow(max(dot(normalize(V+uSol),nT),0.),24.));
  float lam=max(poca,pedraria*.30*uMolha*smoothstep(90.,40.,distance(vW,uCam))); if(lam>.01){ vec3 N=normalize(mix(nT,vec3(0.,1.,0.),poca)); vec2 q_=vW.xz;
    ${aneis ? 'if(uChuva>.02&&poca>.05)for(int k=0;k<2;k++) { vec2 c_=(k<1?q_:mat2(.8,.6,-.6,.8)*q_*1.37)*2.6+vec2(0.,float(k)*7.3), g=floor(c_); float h_=fract(sin(dot(g,vec2(12.9,78.2)))*437.5), t_=uT*1.9+h_, i_=floor(t_), ph=t_-i_; vec2 v_=c_-g-.5-(vec2(fract(h_*13.7+i_*.618),fract(h_*7.3+i_*.414))-.5)*.54; float r_=length(v_); N.xz+=v_/max(r_,.05)*.34*uChuva*smoothstep(.06,0.,abs(r_-ph*.23))*(1.-ph)*smoothstep(17.,5.,distance(vW,uCam)); }' : ''}
    N.xz+=(texture2D(uRn,q_*.35+uT*vec2(.03,.021)).rg-.502)*.10*poca; N=normalize(N); float F=.035+.965*pow(1.-max(dot(N,V),0.),5.); vec3 R=reflect(-V,N); R.y=abs(R.y);
    vec3 re=ceuCor(R); re=mix(re,mix(uHor*.75+uZen*.1,uHor*1.1,smoothstep(.36,.66,texture2D(uRu,R.xz/(R.y+.25)*.13+uT*.003).r)),uChuva*.8); re=horizonte(R,re);
    outgoingLight=mix(outgoingLight,re,clamp(F*1.7+.10*poca,0.,.88)*lam); outgoingLight+=uSolCor*solar(vW)*pow(max(dot(R,uSol),0.),220.)*2.2*lam;
    ${U.uLampada ? 'if(uLampada>.02){ vec3 a_=lampioes(vW,R), b_=lampioes(vW,-R); float c_=clamp(((a_.r/max(b_.r,.0005)-1.)*.3514-.2)*1.25,0.,1.); outgoingLight+=b_*3.85*(pow(c_,14.)*.5+pow(c_,90.)*2.)*lam; }' : ''} } }`;

// O que a poça vê rente ao chão: na vila, um anel de casas coloridas, telhados e copas (com as janelas acesas à noite); fora dela, o morro escuro.
const GLSL_REFLEXO = `vec3 horizonte(vec3 R, vec3 ceu){ vec3 L=uHor*.42+uZen*.22+uSolCor*.10; vec2 o=vW.xz-${VILA}; float h=max(length(R.xz),.001), c=dot(o,o)-1850.; vec3 morro=vec3(.10,.17,.07)*L*1.4;
  if(c>0.) return mix(morro,ceu,smoothstep(.04,.20,R.y)); vec2 d=R.xz/h; float b=dot(o,d), t=sqrt(b*b-c)-b, y=R.y/h*t; vec2 q=o+d*t; float an=atan(q.y,q.x)*2.546, s=floor(an), u=abs(fract(an)-.5), k=fract(sin(s*91.7+3.)*437.5), H=6.4+2.*k;
  float copa=3.6+3.4*texture2D(uRu,vec2(an*.07,.3)).g; vec3 r=mix(morro*1.5,ceu,smoothstep(copa-1.,copa+1.,y)); vec3 pa=k<.4?vec3(.62,.58,.50):k<.65?vec3(.22,.42,.47):vec3(.60,.42,.20);
  vec3 casa=mix(pa,vec3(.30,.13,.09),smoothstep(-.7,.7,y-H*.6))*L*1.4; r=mix(r,casa,smoothstep(.06,-.06,u-.34+max(0.,y-H*.6)*.06)*smoothstep(.8,-.8,y-H)*.85);
  float jx=(u-.17)/.045, jy=(y-2.4)/1.7; return r+vec3(1.,.5,.16)*uNoite*step(.3,k)*exp(-jx*jx-jy*jy)*1.1; }`;

export class Terreno {
  constructor(cena, d, q) {
    LEVE.on = !q.ao; this.neve = new Neve(cena, q);
    tapete(d); this.alt = d.alt; this.nor = d.nor; this.R0 = q.terreno; this.max = 1400;
    const g = this.g = new THREE.InstancedBufferGeometry(), P = [], I = [];
    for (let j = 0; j <= Q; j++) for (let i = 0; i <= Q; i++) P.push(i, 0, j);
    for (let j = 0; j < Q; j++) for (let i = 0; i < Q; i++) { const a = j * (Q + 1) + i, b = a + 1, c = a + Q + 1, e = c + 1; (i + j) & 1 ? I.push(a, c, b, b, c, e) : I.push(a, c, e, a, e, b); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
    this.no = new THREE.InstancedBufferAttribute(new Float32Array(this.max * 4), 4); this.no.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iNo', this.no);
    const uni = { uR0: { value: this.R0 }, uCor: U.uCor, uNor: U.uNor, uAlt: U.uAlt };
    const m = veste(new THREE.MeshLambertMaterial(), {
      alt: 1, vida: 1, uni,
      defs: `attribute vec4 iNo; uniform float uR0; vec3 pT; float altM(vec2 p){ return alt(p); }`,
      normalV: `{ vec2 g_=position.xz; float q_=iNo.z/${Q}.; vec2 p_=iNo.xy+g_*q_; float d_=distance(uCam,vec3(p_.x,alt(p_),p_.y)), R_=uR0*exp2(iNo.w);
        float k_=clamp((d_-R_*.72)/(R_*.24),0.,1.); g_-=fract(g_*.5)*2.*k_; p_=iNo.xy+g_*q_; pT=vec3(p_.x,alt(p_),p_.y); } vec3 objectNormal=vec3(0.,1.,0.);`,
      posV: 'vec3 transformed=pT;',
      defsF: `uniform sampler2D uCor, uNor; vec3 nT; float rocha, areia, pedraria=0., neve=0., poca=0.; vec2 bPed=vec2(0.); vec2 uvM(vec2 p){ return ((p+${MEIO}.)/${CEL}.+.5)/${N}.; } ${GLSL_PRACA} ${GLSL_REFLEXO}`,
      frag: `{ vec2 p=vW.xz, gx_=dFdx(p), gy_=dFdy(p); vec4 r1=texture2D(uRu,p*.021), r2=texture2D(uRu,p*.13), r3=texture2D(uRu,p*.0043);
        vec2 u=uvM(p+(r2.rg-.5)*2.6); vec4 c=texture2D(uCor,u), k=texture2D(uNor,uvM(p)); nT.xz=k.rg*2.-1.; nT.y=sqrt(max(0.,1.-dot(nT.xz,nT.xz))); areia=k.a;
        float d=distance(vW,uCam), pt=smoothstep(90.,12.,d);
        vec3 a=c.rgb*(.84+.32*r1.r)*(.9+.2*r3.r); a*=1.+(r2.g-.5)*.42*(1.-areia*.6); a*=1.+(texture2D(uRu,p*.61).a-.5)*.34*pt;
        float inc=1.-nT.y; vec3 w=abs(nT); float l=texture2D(uRu,vW.zy*vec2(.035,.02)).r*w.x+texture2D(uRu,vW.xy*vec2(.035,.02)).r*w.z; l/=max(w.x+w.z,.001);
        float f=texture2D(uRu,vW.zy*vec2(.16,.12)).g*w.x+texture2D(uRu,vW.xy*vec2(.16,.12)).g*w.z; f/=max(w.x+w.z,.001);
        rocha=smoothstep(.24,.36,inc+(l-.5)*.16)*(1.-smoothstep(.4,.9,areia)*step(k.b,.4));
        float y=vW.y+l*13.; vec3 arn=mix(vec3(.50,.17,.085),vec3(.78,.36,.18),smoothstep(.3,.7,fract(y*.052))); arn=mix(arn,vec3(.88,.55,.34),smoothstep(.86,.93,fract(y*.031+.2))*.8); arn=mix(arn,vec3(.33,.10,.07),smoothstep(.9,.96,fract(y*.117))*.6);
        vec3 grn=mix(vec3(.25,.25,.265),vec3(.43,.42,.40),smoothstep(.2,.8,l)); grn=mix(grn,vec3(.29,.33,.19),smoothstep(.52,.7,l)*smoothstep(260.,80.,vW.y)*.6);
        vec3 ro=mix(grn,arn,smoothstep(.35,.6,k.b))*(.72+.56*f); ro=mix(ro,c.rgb,.12);
        // morro baixo mostra barranco de terra, não pedra cinza; de longe, moitas no lugar do capim que não se vê
        ro=mix(ro,mix(c.rgb,vec3(.40,.24,.12),.55)*vec3(.92,.78,.64)*(.62+.72*f),.8*smoothstep(150.,70.,vW.y)*(1.-smoothstep(.35,.6,k.b)));
        { float mo=smoothstep(.485,.605,r1.g*.62+r3.g*.38)*(1.-smoothstep(.2,.5,areia))*smoothstep(.1,.45,c.a); a=mix(a,a*vec3(.60,.74,.50),mo*.75*smoothstep(18.,75.,d)*smoothstep(2400.,900.,d)); }
        a=mix(a,ro,rocha);
        neve=smoothstep(205.,285.,vW.y+(l-.5)*110.+(r1.r-.5)*50.)*smoothstep(.22,.50,nT.y+(mix(f,l,smoothstep(40.,220.,d))-.5)*.34)*(1.-smoothstep(.3,.6,k.b)); a=mix(a,vec3(.86,.91,.97)*(.95+.08*r2.g),neve); rocha*=1.-neve*.85;
        a=mix(a,a*vec3(.62,.6,.6),smoothstep(1.1,.15,vW.y)*areia*.8); 
        { vec2 pv=p-vec2(60.,975.)+(r2.rg-.5)*1.1; float dp=length(pv), cal=0.; if(dp<80.){ cal=max(smoothstep(21.5,20.6,dp),max(smoothstep(2.4,1.9,abs(dp-33.)),smoothstep(5.5,4.7,distance(pv,vec2(10.,-34.))))); ${RUAS.map(([a, b, L]) => `{ float t_=dot(pv,vec2(${a.toFixed(3)},${b.toFixed(3)})); cal=max(cal,step(0.,t_)*smoothstep(2.5,2.05,abs(pv.x*${b.toFixed(3)}-pv.y*(${a.toFixed(3)})))*smoothstep(${L.toFixed(1)},${(L - 7).toFixed(1)},t_)); }`).join(' ')} } if(cal>.01){ vec2 pc=p-${VILA}; float rq=length(pc), pra=step(rq,20.55), esq=mix(.46,.83,pra); vec2 q=p*esq, dx=gx_*esq, dy=gy_*esq; vec4 b0=texture2DGradEXT(uRu,q,dx,dy); float bx=texture2DGradEXT(uRu,q+vec2(.006,0.),dx,dy).b-b0.b, bz=texture2DGradEXT(uRu,q+vec2(0.,.006),dx,dy).b-b0.b, ju=smoothstep(.08,.38,b0.b), px=length(gx_)+length(gy_);
          float tom=texture2D(uRu,floor((p+(b0.rg-.5)*.4)*mix(2.6,4.7,pra))/61.).a; cal=smoothstep(.22,.62,cal+(tom-.5)*.5+(b0.b-.6)*.12);
          vec3 pe=mix(vec3(.44,.335,.225),vec3(.66,.53,.37),tom)*(.82+.3*r2.g); if(pra>.5) pe=calcadao(pc,rq,tom,px)*(.9+.2*r2.g);
          // guia de granito na borda da praça; no rejunte, terra na praça e musgo nas ruas
          pe=mix(pe,vec3(.46,.42,.37)*(.8+.4*tom),smoothstep(.34+px,.34-px,abs(rq-20.75)));
          vec3 rej=mix(mix(vec3(.26,.205,.15),vec3(.40,.35,.29),pra*step(max(pe.r,pe.g),.36)),vec3(.17,.23,.075),(1.-pra)*smoothstep(.42,.62,r1.g+(1.-cal)*.5)); pe=mix(mix(rej,pe,.25),pe,ju); a=mix(a,pe,cal); pedraria=cal; bPed=vec2(bx,bz); } }
        // chuva: poças nas pedras e na terra batida, chão encharcado em volta delas
        if(uMolha>.02){ float n=texture2D(uRu,p*.058+.13).r*.72+r1.g*.28+(r2.g-.5)*.16, base=max(pedraria,(1.-smoothstep(.0,.25,c.a))*(1.-smoothstep(.3,.6,areia))*(1.-rocha)*(1.-neve)*smoothstep(260.,200.,vW.y))*smoothstep(.975,.992,nT.y)*smoothstep(140.,70.,d); poca=smoothstep(.556,.582,n)*base*smoothstep(.15,.7,uMolha); a*=1.-uMolha*base*.26*smoothstep(.47,.555,n)-.42*poca; }
        diffuseColor.rgb=a;
        float lj=smoothstep(320.,30.,d); vec3 pb=vec3(0.); vec4 g1=texture2D(uRn,p*.13)-.502, g2=texture2D(uRn,p*.61)-.502; pb.xz+=(g1.rg*.55+g2.ba*.45*pt)*(1.-rocha)*(1.-areia*.65);
        pb.xz-=vec2(.888,.46)*cos(dot(p,vec2(5.6,2.9))+r2.r*9.)*.26*areia*pt*(1.-rocha);
        vec4 gx=texture2D(uRn,vW.zy*vec2(.16,.12))-.502, gz=texture2D(uRn,vW.xy*vec2(.16,.12))-.502, hx=texture2D(uRn,vW.zy*.035)-.502, hz=texture2D(uRn,vW.xy*.035)-.502; pb+=((vec3(0.,gx.g,gx.r)+vec3(0.,hx.g,hx.r))*w.x+(vec3(gz.r,gz.g,0.)+vec3(hz.r,hz.g,0.))*w.z)*1.25*rocha;
        pb.xz=mix(pb.xz,bPed*.5,pedraria)*(1.-poca)*(1.-.6*neve); nT=normalize(nT-pb*lj); }`,
      fragN: 'normal=normalize((viewMatrix*vec4(nT,0.)).xyz);', brilho: AGUA_NO_CHAO(q.ao > 0),
    });
    this.malha = new THREE.Mesh(g, m); this.malha.frustumCulled = false; this.malha.receiveShadow = true; cena.add(this.malha);
    this.piramide(); this.fr = new THREE.Frustum(); this.mt = new THREE.Matrix4(); this.cx = new THREE.Box3();
  }
  piramide() {
    const n0 = RAIZ / FOLHA; this.mm = []; let mn = new Float32Array(n0 * n0), mx = new Float32Array(n0 * n0);
    for (let j = 0; j < n0; j++) for (let i = 0; i < n0; i++) {
      const x0 = (-RAIZ / 2 + i * FOLHA + MEIO) / CEL, z0 = (-RAIZ / 2 + j * FOLHA + MEIO) / CEL; let a = 1e9, b = -1e9;
      for (let v = 0; v <= Q; v++) for (let u = 0; u <= Q; u++) { const h = this.alt[clamp(z0 + v, 0, N - 1) * N + clamp(x0 + u, 0, N - 1)]; if (h < a) a = h; if (h > b) b = h; }
      mn[j * n0 + i] = a; mx[j * n0 + i] = b;
    }
    this.mm.push([n0, mn, mx]);
    for (let l = 1; l < NIV; l++) { const [n, a, b] = this.mm[l - 1], k = n / 2, c = new Float32Array(k * k), d = new Float32Array(k * k); for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { const o = j * 2 * n + i * 2; c[j * k + i] = Math.min(a[o], a[o + 1], a[o + n], a[o + n + 1]); d[j * k + i] = Math.max(b[o], b[o + 1], b[o + n], b[o + n + 1]); } this.mm.push([k, c, d]); }
  }
  atualiza(cam) {
    this.neve.atualiza(cam.position);
    this.fr.setFromProjectionMatrix(this.mt.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); this.n = 0; const c = cam.position, a = this.no.array;
    const ve = (l, i, j) => {
      const [n, mn, mx] = this.mm[l], s = FOLHA << l, x = -RAIZ / 2 + i * s, z = -RAIZ / 2 + j * s, lo = mn[j * n + i], hi = mx[j * n + i]; if (hi < -13) return;
      this.cx.min.set(x, lo, z); this.cx.max.set(x + s, hi, z + s); if (!this.fr.intersectsBox(this.cx)) return;
      const dx = Math.max(x - c.x, 0, c.x - x - s), dy = Math.max(lo - c.y, 0, c.y - hi), dz = Math.max(z - c.z, 0, c.z - z - s);
      if (l === 0 || Math.hypot(dx, dy, dz) > this.R0 * (1 << (l - 1))) { if (this.n < this.max) { a[this.n * 4] = x; a[this.n * 4 + 1] = z; a[this.n * 4 + 2] = s; a[this.n * 4 + 3] = l; this.n++; } return; }
      for (let v = 0; v < 2; v++) for (let u = 0; u < 2; u++) ve(l - 1, i * 2 + u, j * 2 + v);
    };
    ve(NIV - 1, 0, 0); this.g.instanceCount = this.n; this.no.needsUpdate = true;
  }
  altura(x, z) {
    const fx = clamp((x + MEIO) / CEL, 0, N - 1.001), fz = clamp((z + MEIO) / CEL, 0, N - 1.001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, o = j * N + i, A = this.alt;
    return lerp(lerp(A[o], A[o + 1], u), lerp(A[o + N], A[o + N + 1], u), v);
  }
  normal(x, z, o = new THREE.Vector3()) { const e = 1.2; return o.set(this.altura(x - e, z) - this.altura(x + e, z), 2 * e, this.altura(x, z - e) - this.altura(x, z + e)).normalize(); }
  tipo(x, z) { const o = (clamp(((z + MEIO) / CEL + .5) | 0, 0, N - 1) * N + clamp(((x + MEIO) / CEL + .5) | 0, 0, N - 1)) * 4; return { arenito: this.nor[o + 2] / 255, areia: this.nor[o + 3] / 255 }; }
}
