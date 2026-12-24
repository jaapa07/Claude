// Terreno: quadtree com transição contínua (CDLOD). A altura vem de uma textura, no vértice.
import * as THREE from 'three';
import { N, CEL, MEIO, RUAS } from './lugares.js';
import { veste, U } from './mat.js';
import { clamp, lerp } from './ruido.js';

const Q = 32, FOLHA = 64, NIV = 7, RAIZ = 4096;

export class Terreno {
  constructor(cena, d, q) {
    this.alt = d.alt; this.nor = d.nor; this.R0 = q.terreno; this.max = 1400;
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
      defsF: `uniform sampler2D uCor, uNor; vec3 nT; float rocha, areia, pedraria=0.; vec2 bPed=vec2(0.); vec2 uvM(vec2 p){ return ((p+${MEIO}.)/${CEL}.+.5)/${N}.; }`,
      frag: `{ vec2 p=vW.xz; vec4 r1=texture2D(uRu,p*.021), r2=texture2D(uRu,p*.13), r3=texture2D(uRu,p*.0043);
        vec2 u=uvM(p+(r2.rg-.5)*2.6); vec4 c=texture2D(uCor,u), k=texture2D(uNor,uvM(p)); nT.xz=k.rg*2.-1.; nT.y=sqrt(max(0.,1.-dot(nT.xz,nT.xz))); areia=k.a;
        float d=distance(vW,uCam), pt=smoothstep(90.,12.,d);
        vec3 a=c.rgb*(.84+.32*r1.r)*(.9+.2*r3.r); a*=1.+(r2.g-.5)*.42*(1.-areia*.6); a*=1.+(texture2D(uRu,p*.61).a-.5)*.34*pt;
        float inc=1.-nT.y; vec3 w=abs(nT); float l=texture2D(uRu,vW.zy*vec2(.035,.02)).r*w.x+texture2D(uRu,vW.xy*vec2(.035,.02)).r*w.z; l/=max(w.x+w.z,.001);
        float f=texture2D(uRu,vW.zy*vec2(.16,.12)).g*w.x+texture2D(uRu,vW.xy*vec2(.16,.12)).g*w.z; f/=max(w.x+w.z,.001);
        rocha=smoothstep(.24,.36,inc+(l-.5)*.16)*(1.-smoothstep(.4,.9,areia)*step(k.b,.4));
        float y=vW.y+l*13.; vec3 arn=mix(vec3(.50,.17,.085),vec3(.78,.36,.18),smoothstep(.3,.7,fract(y*.052))); arn=mix(arn,vec3(.88,.55,.34),smoothstep(.86,.93,fract(y*.031+.2))*.8); arn=mix(arn,vec3(.33,.10,.07),smoothstep(.9,.96,fract(y*.117))*.6);
        vec3 grn=mix(vec3(.25,.25,.265),vec3(.43,.42,.40),smoothstep(.2,.8,l)); grn=mix(grn,vec3(.29,.33,.19),smoothstep(.52,.7,l)*smoothstep(260.,80.,vW.y)*.6);
        vec3 ro=mix(grn,arn,smoothstep(.35,.6,k.b))*(.72+.56*f); ro=mix(ro,c.rgb,.12); a=mix(a,ro,rocha);
        a=mix(a,a*vec3(.62,.6,.6),smoothstep(1.1,.15,vW.y)*areia*.8); 
        { vec2 pv=p-vec2(60.,975.)+(r2.rg-.5)*1.1; float dp=length(pv), cal=0.; if(dp<80.){ cal=max(smoothstep(21.5,20.6,dp),max(smoothstep(2.4,1.9,abs(dp-33.)),smoothstep(5.5,4.7,distance(pv,vec2(10.,-34.))))); ${RUAS.map(([a, b, L]) => `{ float t_=dot(pv,vec2(${a.toFixed(3)},${b.toFixed(3)})); cal=max(cal,step(0.,t_)*smoothstep(2.5,2.05,abs(pv.x*${b.toFixed(3)}-pv.y*(${a.toFixed(3)})))*smoothstep(${L.toFixed(1)},${(L - 7).toFixed(1)},t_)); }`).join(' ')} } if(cal>.01){ vec2 q=p*.31; vec4 b0=texture2D(uRu,q); float bx=texture2D(uRu,q+vec2(.006,0.)).b-b0.b, bz=texture2D(uRu,q+vec2(0.,.006)).b-b0.b, ju=smoothstep(.08,.38,b0.b); float tom=texture2D(uRu,floor(p*1.7)/61.).a;
          vec3 pe=mix(vec3(.47,.38,.29),vec3(.66,.57,.45),tom)*(.82+.3*r2.g); float an=max(smoothstep(.55,.35,abs(dp-20.1)),max(smoothstep(.5,.3,abs(dp-12.2)),smoothstep(.5,.3,abs(dp-4.3)))), ra=abs(fract(atan(pv.y,pv.x)*2.5464791)-.5)*dp; an=max(an,smoothstep(.3,.16,ra)*step(4.3,dp)*step(dp,20.1)*.8); pe=mix(pe,vec3(.60,.33,.23)*(.8+.4*tom),an*.75); pe=mix(vec3(.30,.24,.18),pe,ju); a=mix(a,pe,cal); pedraria=cal; bPed=vec2(bx,bz); } }
        diffuseColor.rgb=a;
        float lj=smoothstep(320.,30.,d); vec3 pb=vec3(0.); vec4 g1=texture2D(uRn,p*.13)-.502, g2=texture2D(uRn,p*.61)-.502; pb.xz+=(g1.rg*.55+g2.ba*.45*pt)*(1.-rocha)*(1.-areia*.65);
        pb.xz-=vec2(.888,.46)*cos(dot(p,vec2(5.6,2.9))+r2.r*9.)*.26*areia*pt*(1.-rocha);
        vec4 gx=texture2D(uRn,vW.zy*vec2(.16,.12))-.502, gz=texture2D(uRn,vW.xy*vec2(.16,.12))-.502, hx=texture2D(uRn,vW.zy*.035)-.502, hz=texture2D(uRn,vW.xy*.035)-.502; pb+=((vec3(0.,gx.g,gx.r)+vec3(0.,hx.g,hx.r))*w.x+(vec3(gz.r,gz.g,0.)+vec3(hz.r,hz.g,0.))*w.z)*1.25*rocha;
        pb.xz=mix(pb.xz,bPed*.55,pedraria); nT=normalize(nT-pb*lj); }`,
      fragN: 'normal=normalize((viewMatrix*vec4(nT,0.)).xyz);',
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
