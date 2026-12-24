// Cachoeira do Véu: a fita d'água, os fios soltos dos lados, a névoa que sobe, o arco-íris dentro dela e as pedras molhadas do pé.
// A espuma na água fica no material do mar (agua.js), em volta de uQueda.
import * as THREE from 'three';
import { U, GLSL, veste } from './mat.js';
import { Geo, corL } from './geo.js';
import { sorte, lerp, ss, ruido } from './ruido.js';

export function fazQueda(cena, ter, nivel, trilha, topo, base) {
  // trilha: por onde o canal passa, [x, z, largura do leito, normal x, z, direção x, z]; já vem do lago até o mar
  const P = [], UV = [], K = [], I = [], fita = (off, y0, l0, l1, fio) => {
    let yA = y0, caiu = false, ant = null, s = 0, k = 0; for (const [x0, z0, nx, nz, fx, fz, no] of trilha) {
      const x = x0 + nx * off, z = z0 + nz * off; if (fio && !no) continue; let h = -9; for (const w of fio ? [-1, 0, 1] : [-6, -4, -2, 0, 2, 4, 6]) h = Math.max(h, ter.altura(x + nx * w, z + nz * w));
      if (fio && !caiu) { if (h > y0) continue; caiu = true; } const y = fio || no ? Math.min(yA, Math.max(h + (fio ? .7 : 1.3), .05)) : Math.min(yA, nivel - .05); if (ant) s += Math.hypot(x - ant[0], y - ant[1], z - ant[2]); ant = [x, y, z];
      const la = no ? lerp(l1, l0, ss(0, nivel * .9, y)) : 5, ex = no ? 2.2 : 0; for (const v of [-1, -.33, .33, 1]) { P.push(x + nx * la * v + fx * ex, y - (no ? v * v * .4 : 0), z + nz * la * v + fz * ex); UV.push(v * .5 + .5, s); K.push(fio); }
      if (k) for (let w = 0; w < 3; w++) { const o = P.length / 3 - 8 + w; I.push(o, o + 4, o + 1, o + 1, o + 4, o + 5); } k++; yA = y; if (y < .2) break;
    }
  };
  fita(0, nivel, 6, 11.5, 0); fita(-13.5, nivel * .80, 1.3, 2.6, .37); fita(14, nivel * .62, 1.0, 2.2, .71); fita(-19.5, nivel * .47, .7, 1.5, .13);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setAttribute('fio', new THREE.Float32BufferAttribute(K, 1)); g.setIndex(I);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'attribute float fio; varying vec3 w; varying vec2 v; varying float fi; void main(){ v=uv; fi=fio; w=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }',
    // línguas de água que descem cada vez mais depressa e se desfiam embaixo
    fragmentShader: `${GLSL} varying vec3 w; varying vec2 v; varying float fi; void main(){ float q=fi>0.?1.:smoothstep(${(nivel - 1).toFixed(1)},${(nivel - 9).toFixed(1)},w.y), emb=1.-clamp(w.y/${nivel.toFixed(1)},0.,1.), vel=mix(.05,.30,q), x=v.x*(fi>0.?.35:1.)+fi*3.;
      float a=texture2D(uRu,vec2(x*.75,v.y*.012-uT*vel*.5)).g, b=texture2D(uRu,vec2(x*1.9+.3,v.y*.03-uT*vel*1.15)).r, c=texture2D(uRu,vec2(x*3.7,v.y*.017-uT*vel*.8)).a; float f=mix(a*b*1.5,smoothstep(.28,.72,a*.45+b*.35+c*.25),q);
      float bo=.16+.26*b+.10*emb, br=smoothstep(0.,bo,v.x)*smoothstep(1.,1.-bo-.1*a,v.x); if(fi>0.) br*=.75*smoothstep(.38,.62,a*.5+c*.5+.12); vec3 L=uSolCor*(.10+.21*solar(w))*(1.-uNoite*.6)+uZen*.38+uHor*.24; vec3 k=mix(vec3(.10,.46,.52),vec3(1.),f)*L; k*=mix(1.,.80+.4*f,q);
      gl_FragColor=vec4(nevoa(k,w),br*mix(.55,.60+.40*f,q)*smoothstep(-.1,1.6,w.y+q*1.4)); }` })); m.renderOrder = 3; cena.add(m);
  nevoeiro(cena, topo, base); return pedras(cena, ter, topo, base);
}

// névoa em flocos grandes que sobem devagar; o último quadro é o arco-íris, preso ao ângulo certo com o sol
function nevoeiro(cena, topo, base) {
  const r = sorte(47), R = [], n = 30, g = new THREE.InstancedBufferGeometry(), pl = new THREE.PlaneGeometry(1, 1), d = Math.hypot(base[0] - topo[0], base[2] - topo[2]) || 1; for (let i = 0; i < n * 4; i++) R.push(r()); R.push(0, 0, 0, -1); g.index = pl.index; g.setAttribute('position', pl.attributes.position); g.setAttribute('R', new THREE.InstancedBufferAttribute(new Float32Array(R), 4)); g.instanceCount = n + 1;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...U, B: { value: new THREE.Vector3(base[0], 0, base[2]) }, F: { value: new THREE.Vector2((base[0] - topo[0]) / d, (base[2] - topo[2]) / d) } }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `${GLSL} attribute vec4 R; uniform vec3 B; uniform vec2 F; varying vec2 v; varying vec3 w; varying vec3 k; void main(){ vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); v=position.xy*2.; float D=distance(B,uCam), vi=smoothstep(560.,420.,D);
      if(R.w<0.){ w=B+vec3(F.x,0.,F.y)*7.+vec3(0.,13.,0.)+r*position.x*66.+u*position.y*40.; k=vec3(vi,0.,-1.); } else { float f=fract(R.x+uT*(.035+.03*R.w)), t=9.+7.*R.z+9.*f, l=(R.y-.5)*2.; w=B+vec3(F.x,0.,F.y)*(3.+13.*R.z*(.4+f)+7.*f)+vec3(-F.y,0.,F.x)*l*(8.+12.*f)+vec3(0.,1.5+f*(9.+17.*R.w),0.); k=vec3(vi*smoothstep(0.,.14,f)*(1.-f)*(1.-.45*abs(l)),R.x*17.,1.); float c=distance(w,uCam); k.x*=smoothstep(4.,17.,c); w+=(r*position.x+u*position.y)*t; }
      gl_Position=k.x<.004?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader: `${GLSL} uniform vec2 F; varying vec2 v; varying vec3 w; varying vec3 k; void main(){ float chao=smoothstep(-.2,3.2,w.y); vec3 dir=normalize(w-uCam); if(k.z<0.){ vec2 h_=normalize(uSol.xz); float de=smoothstep(-.4,.1,dot(h_,F)); h_=normalize(h_+F*1.7); vec3 so=normalize(vec3(h_*.93,min(uSol.y,.33)));  so=so.xzy; float an=acos(clamp(-dot(dir,so),-1.,1.)), q=(an-.680)/.075; // sol fingido mais baixo e mais de frente para a queda: com o de verdade o arco ficaria embaixo do chão ou fora do quadro
      if(q<0.||q>1.) discard; float n=texture2D(uRu,vec2(w.x+w.z,w.y*1.4-uT*.8)*.011).r; vec3 a=clamp(vec3(1.5-abs(q*4.-3.4),1.5-abs(q*4.-2.),1.5-abs(q*4.-.7)),0.,1.); a*=sin(q*3.1416)*k.x*(1.-uNoite)*(1.-uChuva)*smoothstep(.10,.3,uSol.y)*de*(.6+.4*solar(w))*(.55+.7*n)*smoothstep(1.,.55,length(v))*chao; gl_FragColor=vec4(a*uSolCor*.13,0.); return; }
      float l=length(v); if(l>1.) discard; float n=texture2D(uRu,v*.16+vec2(k.y,k.y*.7-uT*.012)).r*.65+texture2D(uRu,v*.37+vec2(k.y*.3,-uT*.03)).g*.35; float a=smoothstep(1.,.15,l+(.5-n)*.7)*smoothstep(.30,.62,n)*k.x*chao*.42; if(a<.004) discard;
      vec3 c=uSolCor*(.07+.17*solar(w))*(1.-.6*uNoite)+uZen*.42+uHor*.34; c+=uSolCor*.10*pow(max(dot(dir,uSol),0.),4.); gl_FragColor=vec4(nevoa(c,w)*a,a); }` })); m.frustumCulled = false; m.renderOrder = 4; cena.add(m);
}

// pedras pretas de molhadas onde a água bate, com musgo e samambaia
function pedras(cena, ter, topo, base) {
  const g = new Geo(), r = sorte(31), nz = ruido(9), d = Math.hypot(base[0] - topo[0], base[2] - topo[2]) || 1, fx = (base[0] - topo[0]) / d, fz = (base[2] - topo[2]) / d, L = [], cor = corL('#6d655c').clone(), mus = corL('#7d8a4e'), va = new THREE.Vector3();
  const folha = (x, y, z, a, t) => { const b = g.p.length / 3, c = corL(r() < .5 ? '#4f9a35' : '#6cb545'), ca = Math.cos(a), sa = Math.sin(a); for (let i = 0; i <= 6; i++) { const q = i / 6, o = q * t, h = (q * 1.15 - q * q * 1.1) * t, l = Math.sin(Math.min(1, q * 1.15 + .08) * Math.PI) * .13 * t * (i % 2 ? 1 : .72); for (const s of [-1, 1]) g.vert(x + ca * o - sa * l * s, y + h - .03 * t, z + sa * o + ca * l * s, ca * .3, 1, sa * .3, c, .985, .985, .1 * q); if (i) { const e = b + i * 2; g.i.push(e - 2, e - 1, e, e, e - 1, e + 1); } } };
  for (const [u, v, t] of [[-15, 3, 3.6], [-10.6, 6, 2.5], [-6.8, 3.6, 1.9], [-3.4, 7.2, 1.5], [2.6, 5.4, 1.7], [7.4, 7.4, 2.3], [11.6, 3.4, 3.2], [16.4, 6, 2.6], [-19.5, 7, 2.2], [20, 3, 3.4], [-7.6, 11, 1.3], [12, 11.4, 1.4]]) {
    const x = base[0] - fz * u + fx * v, z = base[2] + fx * u + fz * v, y = Math.max(-1.1, ter.altura(x, z)) + t * .12, G = new THREE.SphereGeometry(1, 16, 12), p = G.attributes.position, sx = t * (1 + r() * .35), sy = t * (.62 + r() * .2), sz = t * (.9 + r() * .3), ka = r() * 40; for (let i = 0; i < p.count; i++) { va.fromBufferAttribute(p, i); const f = 1 + .26 * nz(va.x * 1.3 + ka, va.z * 1.3 + va.y) + .12 * nz(va.x * 3.1 + ka, va.y * 3.1 + va.z * 2); p.setXYZ(i, x + va.x * f * sx, y + va.y * f * sy, z + va.z * f * sz); } G.computeVertexNormals();
    g.junta(G, cor, { cor: (k, X, Y, Z) => { const h = (Y - y) / sy; k.multiplyScalar(.7 + .5 * Math.max(0, nz(X * .9, Z * .9 + Y))); if (Y < .55) k.multiplyScalar(.55); k.lerp(mus, ss(.42, .85, h + .3 * nz(X * .7 + 9, Z * .7)) * .75); } }); L.push([x, z, t * .95, -4, y + sy * .75]);
    for (let i = 0; i < 9; i++) if (r() < .85) { const a = i / 9 * 6.28 + r(), R = t * .28; folha(x + Math.cos(a) * R * .5, y + sy * .86, z + Math.sin(a) * R * .5, a, t * (.42 + r() * .22) + .35); }
  }
  const m = new THREE.Mesh(g.fim(), veste(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { balanco: 1, frag: '{ float a_=texture2D(uRu,vW.xz*.31+vW.y*.2).g; diffuseColor.rgb*=.75+.5*a_; }', fragN: '{ vec3 g_=(texture2D(uRn,vW.xz*.30+vW.y*.13).rgb-.502); normal=normalize(normal+(viewMatrix*vec4(g_.r*.9,0.,g_.g*.9,0.)).xyz); }', brilho: '{ vec3 v_=normalize(vW-uCam), n_=normalize((vec4(normal,0.)*viewMatrix).xyz); float f_=.04+.7*pow(1.-max(dot(-v_,n_),0.),4.); outgoingLight+=ceuCor(reflect(v_,n_))*f_*.5+uSolCor*solar(vW)*pow(max(dot(reflect(v_,n_),uSol),0.),40.)*.35; }' })); m.castShadow = m.receiveShadow = true; cena.add(m); return L;
}
