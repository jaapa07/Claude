// Mar, rio, lagoas, o lago da chapada e a cachoeira.
import * as THREE from 'three';
import { U, GLSL } from './mat.js';
import { MEIO, LAGO } from './lugares.js';
import { lerp, sorte, ss } from './ruido.js';

function ondulacao() {
  const S = 256, H = new Float32Array(S * S), r = sorte(3), L = []; for (let i = 0; i < 46; i++) { const k = 2 + (r() ** 1.5) * 22, a = r() * 6.283; L.push([Math.round(Math.cos(a) * k), Math.round(Math.sin(a) * k), r() * 6.283, 1 / (k + 2) ** .9]); }
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { let s = 0; for (const l of L) s += Math.sin((l[0] * i + l[1] * j) / S * 6.2832 + l[2]) * l[3]; H[j * S + i] = s; }
  const d = new Uint8Array(S * S * 4), g = (i, j) => H[((j + S) % S) * S + (i + S) % S];
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = (j * S + i) * 4; d[o] = 128 + (g(i + 1, j) - g(i - 1, j)) * 190; d[o + 1] = 128 + (g(i, j + 1) - g(i, j - 1)) * 190; d[o + 2] = 128 + g(i, j) * 50; d[o + 3] = 255; }
  const t = new THREE.DataTexture(d, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}

export class Agua {
  constructor(cena, ter, d) {
    const on = { value: ondulacao() };
    const mk = (nivel, lago) => new THREE.ShaderMaterial({ uniforms: { ...U, on, niv: { value: nivel } }, transparent: true, depthWrite: true,
      vertexShader: `varying vec3 w; varying float vv; ${GLSL} void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; vv=vento(w.xz); gl_Position=projectionMatrix*viewMatrix*p; }`,
      fragmentShader: `${GLSL} uniform sampler2D on, uAltF; uniform float niv; varying vec3 w; varying float vv;
      void main(){ vec2 u=w.xz/${(MEIO * 2).toFixed(1)}+.5; float dentro=step(max(abs(u.x-.5),abs(u.y-.5)),.499); float p=mix(34.,niv-texture2D(uAltF,u).r,dentro); if(p<-.25) discard;
        float d=distance(w,uCam), a=.35+.65*vv; vec2 q=w.xz; float t=uT;
        vec2 n=(texture2D(on,q*.055+vec2(t*.018,t*.011)).rg-.502)*.8+(texture2D(on,q*.021-vec2(t*.009,-t*.007)).rg-.502)+(texture2D(on,q*.0047+vec2(t*.003,0.)).rg-.502)*.9*step(5.,p);
        n*=a*.55*mix(1.,.4,smoothstep(200.,2200.,d)); vec3 N=normalize(vec3(-n.x,1.,-n.y)), V=normalize(uCam-w); float s=solar(w+vec3(0.,2.,0.));
        float F=.02+.98*pow(1.-max(dot(vec3(N.x*.5,N.y,N.z*.5),V),0.),5.); vec3 R=reflect(-V,N); R.y=abs(R.y); vec3 ref=ceuCor(R);
        float nb=texture2D(uRu,R.xz/(R.y+.25)*.11+vec2(t*.0004,.2)).r; ref=mix(ref,uSolCor*.2+uHor*.5,smoothstep(.5,.7,nb)*.4*(1.-uNoite*.7));
        vec3 raso=vec3(.11,.62,.60), med=vec3(.02,.33,.46), fun=vec3(.008,.13,.26); vec3 c=mix(raso,med,smoothstep(.3,5.5,p)); c=mix(c,fun,smoothstep(4.,24.,p));
        vec3 luz=uSolCor*max(uSol.y,.12)*.27*(.35+.65*s)*(1.-uNoite*.7)+uZen*.34+uHor*.16; c*=luz*1.15;
        c+=raso*uSolCor*s*.05*pow(max(dot(-V,uSol),0.),2.)*(1.-uNoite);
        vec3 L=mix(uSol,uLua,uNoite), Hh=normalize(L+V); float sp=pow(max(dot(N,Hh),0.),mix(520.,160.,smoothstep(40.,900.,d)));
        vec3 o=mix(c,ref,clamp(F,0.,1.)); o+=uSolCor*sp*s*(1.4+uNoite)*smoothstep(0.,.15,L.y);
        float e=texture2D(uRu,q*.06+n*.3).g, b=p+(e-.5)*1.1; float on1=fract(b*.42-t*.11*(.4+.6*vv)); float esp=(smoothstep(.0,.08,on1)*smoothstep(.42,.1,on1))*smoothstep(2.6,.3,p)*smoothstep(.38,.6,texture2D(uRu,q*.17+t*.012).g+.12*on1); esp=max(esp,smoothstep(.26,.02,p+(e-.5)*.5)*smoothstep(-.12,.04,p)*.8);
        ${lago ? 'esp*=.25;' : 'esp*=mix(.35,1.,smoothstep(3.,12.,texture2D(uAltF,u,5.).r<0.?20.:4.));'}
        o=mix(o,(uSolCor*.27*(.3+.7*s)*(1.-uNoite*.5)+uZen*.4+uHor*.22),esp*.85); float al=max(max(smoothstep(-.02,3.6,p)*.78+smoothstep(2.,10.,p)*.22,F),max(esp*.9*smoothstep(-.16,.06,p),.2*smoothstep(-.02,.2,p)));
        gl_FragColor=vec4(nevoa(o,w),clamp(al,0.,1.)); }` });
    const g = new THREE.PlaneGeometry(16000, 16000, 24, 24); g.rotateX(-Math.PI / 2); this.mar = new THREE.Mesh(g, mk(0, 0)); this.mar.frustumCulled = false; this.mar.renderOrder = 2; cena.add(this.mar);
    const gl = new THREE.CircleGeometry(LAGO.r + 24, 40); gl.rotateX(-Math.PI / 2); const lago = new THREE.Mesh(gl, mk(d.nivelLago, 1)); lago.position.set(LAGO.x, d.nivelLago, LAGO.z); lago.renderOrder = 2; cena.add(lago);
    // canal e cachoeira: uma fita que segue o leito e depois cola no penhasco
    const eixo = [[LAGO.x + 34, LAGO.z + 13], [-660, -22], [-600, 0], [-548, 18], [-500, 34]], P = [], UV = [], I = []; let s = 0, topo = null, base = null, ant = null, yA = d.nivelLago, k = 0;
    for (let i = 0; i < eixo.length - 1; i++) { const [ax, az] = eixo[i], [bx, bz] = eixo[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 1.5);
      for (let j = 0; j < n; j++) { const x = lerp(ax, bx, j / n), z = lerp(az, bz, j / n), nx = -(bz - az) / L, nz = (bx - ax) / L, fx = (bx - ax) / L, fz = (bz - az) / L;
        let h = -9; for (let w = -4; w <= 4; w += 2) h = Math.max(h, ter.altura(x + nx * w, z + nz * w)); const leito = ter.altura(x, z);
        let y = topo ? Math.min(yA, Math.max(h + 1.1, 0)) : Math.min(yA, d.nivelLago - .05); if (!topo && leito < d.nivelLago - 7) { topo = [x, d.nivelLago, z]; }
        if (topo) y = Math.min(yA, Math.max(h + 1.3, .05)); if (ant) s += Math.hypot(x - ant[0], y - ant[1], z - ant[2]); ant = [x, y, z];
        const la = topo ? 5.2 + ss(140, 0, y) * 3 : 5, ex = topo ? 2.2 : 0; for (const v of [-1, -.33, .33, 1]) { P.push(x + nx * la * v + fx * ex, y - (topo ? Math.abs(v) ** 2 * .4 : 0), z + nz * la * v + fz * ex); UV.push(v * .5 + .5, s); }
        if (k) for (let w = 0; w < 3; w++) { const o = (k - 1) * 4 + w; I.push(o, o + 4, o + 1, o + 1, o + 4, o + 5); } k++; yA = y; if (topo && y < .2 && !base) { base = [x + fx * 2, 0, z + fz * 2]; } if (base) break; } if (base) break; }
    const gq = new THREE.BufferGeometry(); gq.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); gq.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); gq.setIndex(I);
    const mq = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec3 w; varying vec2 v; void main(){ v=uv; w=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }',
      fragmentShader: `${GLSL} varying vec3 w; varying vec2 v; void main(){ float q=smoothstep(${(d.nivelLago - 1).toFixed(1)},${(d.nivelLago - 9).toFixed(1)},w.y); float vel=mix(.05,.30,q); float a=texture2D(uRu,vec2(v.x*.55,v.y*.012-uT*vel*.5)).g, b=texture2D(uRu,vec2(v.x*1.3+.3,v.y*.03-uT*vel*1.15)).r; float f=mix(a*b*1.5,smoothstep(.25,.75,a*.6+b*.5),q);
        float br=smoothstep(0.,.18+.2*b,v.x)*smoothstep(1.,.82-.2*a,v.x); vec3 L=uSolCor*(.09+.2*solar(w))*(1.-uNoite*.6)+uZen*.35+uHor*.2; vec3 c=mix(vec3(.12,.5,.55),vec3(1.),f)*L; gl_FragColor=vec4(nevoa(c,w),br*mix(.55,.62+.38*f,q)); }` });
    const mal = new THREE.Mesh(gq, mq); mal.renderOrder = 3; cena.add(mal); this.topo = topo; this.base = base || [-512, 0, 26];
  }
  atualiza(cam) { this.mar.position.set(Math.round(cam.position.x / 50) * 50, 0, Math.round(cam.position.z / 50) * 50); }
}
