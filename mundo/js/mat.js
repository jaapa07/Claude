// Uniformes comuns e o "casaco" que todo material veste: névoa com sol, sombra de nuvem e de montanha, vento e cor devolvida.
import * as THREE from 'three';
import { N, CEL, MEIO, MOINHOS } from './lugares.js';
import { ruido, fbm, sorte } from './ruido.js';

export const U = {
  uT: { value: 0 }, uSol: { value: new THREE.Vector3(0, 1, 0) }, uSolCor: { value: new THREE.Color(1, 1, 1) },
  uZen: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uNevSol: { value: new THREE.Color() }, uNev: { value: .0004 }, uNevAlt: { value: 0 },
  uMo: { value: MOINHOS.map(m => new THREE.Vector4(m.x, m.z, 0, 0)) }, uCam: { value: new THREE.Vector3() },
  uSh: { value: null }, uRu: { value: null }, uRn: { value: null }, uAlt: { value: null }, uAltF: { value: null }, uCor: { value: null }, uNor: { value: null },
  uPe: { value: new THREE.Vector3() }, uNoite: { value: 0 }, uChuva: { value: 0 }, uMolha: { value: 0 }, uArco: { value: 0 }, uRaio: { value: 0 }, uOnda: { value: .14 }, uNuv: { value: 1 }, uLua: { value: new THREE.Vector3(0, 1, 0) }, uDisco: { value: new THREE.Color(1, 1, 1) },
  // lampiões: força (acendem antes de escurecer), mapa de luz da vila e as duas chamas mais próximas (x, y, z, força)
  uLampada: { value: 0 }, uLuz: { value: null }, uFogo: { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] },
  // frente de vento: centro x, z, raio, força
  uFrente: { value: new THREE.Vector4() },
};
// quadrado que o mapa de luz da vila cobre: centro x, z e lado
export const LUZ_VILA = [60, 992, 224];

export const GLSL = /* glsl */`
uniform float uT, uNev, uNevAlt, uNoite, uNuv, uChuva, uMolha, uArco, uRaio; uniform vec3 uSol, uSolCor, uZen, uHor, uNevSol, uCam, uPe, uLua, uDisco;
uniform vec4 uMo[${MOINHOS.length}], uFrente; uniform sampler2D uSh, uRu, uRn;
// crista da frente de vento: beirada viva na frente, cauda penteada para trás
float frente(vec2 p){ if(uFrente.w<.01) return 0.; vec2 q=p-uFrente.xy; float r=length(q), D=r+(texture2D(uRu,p*.006).r-.5)*46.-uFrente.z, g=1.+uFrente.z*.0022; if(D>4.||D<-130.*g) return 0.; D=min(D/g,D);
  float f=smoothstep(-130.,-6.,D), pe=texture2D(uRu,vec2(atan(q.y,q.x)*1.9099,D*.0007)).g; return uFrente.w*smoothstep(4.,-5.,D)*(f*f*f*(.5+.9*smoothstep(.34,.7,pe))+.7*smoothstep(-20.,-5.,D)); }
float vento(vec2 p){ float v=0.; for(int i=0;i<${MOINHOS.length};i++){ vec4 m=uMo[i]; v=max(v, m.w*smoothstep(m.z, m.z-90., distance(p,m.xy))); } if(uFrente.w>.01) v+=1.1*uFrente.w*smoothstep(4.,-14.,distance(p,uFrente.xy)-uFrente.z)*smoothstep(-120.,-20.,distance(p,uFrente.xy)-uFrente.z); return v; }
float nuvem(vec2 p){ vec2 q=p*.00042+vec2(uT*.0035,uT*.0012); float n=texture2D(uRu,q).r*.65+texture2D(uRu,q*2.7+.3).r*.35; return 1.-.62*uNuv*smoothstep(.5,.66,n); }
float solar(vec3 w){ float s=texture2D(uSh,w.xz/${(MEIO * 2).toFixed(1)}+.5).r; return smoothstep(s-3.,s+5.,w.y)*nuvem(w.xz-uSol.xz/max(uSol.y,.12)*(w.y-200.)*.6); }
vec3 ceuCor(vec3 d){ float h=max(d.y,0.); vec3 c=mix(uHor,uZen,1.-exp(-h*3.4)); float s=max(dot(d,uSol),0.); return c+uNevSol*(pow(s,6.)*.34+pow(s,48.)*.4)*(1.-h*.4); }
vec3 nevoa(vec3 c, vec3 w){ vec3 v=w-uCam; float d=length(v); vec3 dir=v/max(d,.001);
  float a=1.-exp(-d*uNev*(.45+.55*exp(-max(w.y,0.)*.006))-d*uNevAlt*exp(-max(w.y-uCam.y+8.,0.)*.02));
  vec3 f=mix(uHor,uZen,.22)+uNevSol*pow(max(dot(dir,uSol),0.),5.)*.42; if(uFrente.w>.01){ float o=frente(w.xz); a*=1.-.5*min(o,1.); c+=(c*vec3(1.1,.62,.02)+vec3(.74,.4,.05)*(1.-.45*uNoite))*o; }
  return mix(c,f,clamp(a,0.,1.)); }
`;
// luz quente dos lampiões e das fogueiras num ponto: vale para tudo que veste o casaco, em qualquer qualidade
export const LEVE = { on: false }; // qualidade baixa: terreno.js liga, e as construções leem menos texturas
export const GLSL_LUZ = /* glsl */`
uniform float uLampada; uniform sampler2D uLuz; uniform vec4 uFogo[3];
vec3 lampioes(vec3 w, vec3 n){ vec3 s=vec3(0.); if(uLampada<.01&&uFogo[2].w<.01) return s; vec2 l=(w.xz-vec2(${LUZ_VILA[0].toFixed(1)},${LUZ_VILA[1].toFixed(1)}))/${LUZ_VILA[2].toFixed(1)}+.5, b=abs(l-.5);
  if(max(b.x,b.y)<.498){ vec4 q=texture2D(uLuz,l); if(q.a>.01){ vec3 L=vec3((q.r-.5)*32.,4.+q.b*16.-w.y,(q.g-.5)*32.); float v=max(max(-L.y-.4,(L.y-4.)*.6),0.); s=vec3(1.,.6,.28)*q.a*q.a*1.7*uLampada/(1.+.16*v*v)*(.26+.74*max(dot(n,normalize(L))*.8+.2,0.)); } }
  for(int i=0;i<3;i++){ vec4 f=uFogo[i]; if(f.w>.01){ vec3 L=f.xyz-w; float d=dot(L,L); if(d<480.){ float k=1.-d/480.; s+=(i<2?vec3(1.,.5,.17):vec3(.4,.72,1.))*f.w*k*k/(1.+d*.13)*(.26+.74*max(dot(n,L)/sqrt(d+.01)*.8+.2,0.)); } } } return s; }
`;
export const GLSL_ALT = /* glsl */`
uniform highp sampler2D uAlt;
float alt(vec2 p){ vec2 t=clamp((p+${MEIO.toFixed(1)})/${CEL.toFixed(1)},0.,${(N - 1.01).toFixed(2)}); ivec2 i=ivec2(t); vec2 f=t-vec2(i);
  return mix(mix(texelFetch(uAlt,i,0).r,texelFetch(uAlt,i+ivec2(1,0),0).r,f.x),mix(texelFetch(uAlt,i+ivec2(0,1),0).r,texelFetch(uAlt,i+ivec2(1,1),0).r,f.x),f.y); }
vec2 uvMapa(vec2 p){ return ((p+${MEIO.toFixed(1)})/${CEL.toFixed(1)}+.5)/${N.toFixed(1)}; }
`;

const luzes = THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight ); directLight.color *= solar(vW);');
if (!luzes.includes('solar(vW)')) console.warn('chunk de luz mudou');

/* opções:
   vida: a cor empalidece onde não há vento   folha: normais sem inversão + luz atravessando
   normalV / posV: GLSL do vértice             frag: GLSL depois da cor     defs: declarações extras (vértice), defsF (fragmento)
   balanco: usa o atributo 'aBal' para o vento  some: [d0,d1] esmaece por distância (perto) */
export function veste(m, o = {}) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, o.uni || {});
    const bal = o.balanco ? `
      { vec4 b_=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        b_=instanceMatrix*b_;
      #endif
        b_=modelMatrix*b_; float v_=.12+.88*vento(b_.xz); float f_=uT*1.6+b_.x*.05+b_.z*.06;
        transformed.xz+=aBal*v_*vec2(sin(f_)*.5+.35+sin(f_*2.7+b_.y)*.22, cos(f_*.8)*.35+sin(f_*3.1+b_.x*2.)*.16); }` : '';
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\n${GLSL}${o.alt ? GLSL_ALT : ''}varying vec3 vW; varying float vV; ${o.balanco ? 'attribute float aBal;' : ''}\n${o.defs || ''}`)
      .replace('#include <beginnormal_vertex>', o.normalV || '#include <beginnormal_vertex>')
      .replace('#include <begin_vertex>', (o.posV || '#include <begin_vertex>') + bal)
      .replace('#include <fog_vertex>', `{ vec4 w_=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        w_=instanceMatrix*w_;
      #endif
      vW=(modelMatrix*w_).xyz; vV=${o.vida ? 'mix(mix(.44,.66,smoothstep(230.,90.,distance(vW.xz,vec2(60.,975.)))),1.,vento(vW.xz))' : '1.'}; }`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\n${GLSL}${GLSL_LUZ}varying vec3 vW; varying float vV;\nfloat xadrez(vec2 p){ return fract(52.9829189*fract(dot(floor(p),vec2(.06711056,.00583715)))); }\n${o.defsF || ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${o.some ? `{ float d_=distance(vW,uCam); if(smoothstep(${o.some[1].toFixed(1)},${o.some[0].toFixed(1)},d_)<=xadrez(gl_FragCoord.xy)) discard; }` : ''}\n${o.frag || ''}
        ${o.vida ? 'diffuseColor.rgb=max(mix(vec3(dot(diffuseColor.rgb,vec3(.3,.55,.15))),diffuseColor.rgb,min(vV,1.35)),0.)*mix(vec3(1.),vec3(.965,.98,1.05),clamp((1.-vV)*1.8,0.,1.));' : ''}${o.borda == null ? `\n        { float pe_=length((vW-uPe)*vec3(1.,1.4,1.)); diffuseColor.rgb*=1.-.45*smoothstep(.66,.1,pe_); }` : ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${o.folha ? 'normal=normalize(vNormal);' : ''}\n${o.fragN || ''}`)
      .replace('#include <lights_fragment_begin>', 'diffuseColor.rgb*=1.-.34*uMolha;\n' + luzes)
      // directLight, depois das luzes, já traz sol, nuvem e mapa de sombras: contraluz e contorno somem na sombra
      .replace('#include <opaque_fragment>', `vec3 lamp_=lampioes(vW,normalize((vec4(normal,0.)*viewMatrix).xyz)); outgoingLight+=diffuseColor.rgb*lamp_;
        ${o.folha ? `outgoingLight+=diffuseColor.rgb*${o.alt ? 'directLight.color' : 'mix(uSolCor*solar(vW),directLight.color,.4)'}*(.1+.55*pow(max(dot(normalize(vW-uCam),uSol),0.),3.))*${(o.folha).toFixed(2)};` : ''}
        ${o.borda ? `outgoingLight+=(directLight.color+lamp_*.7+(uHor*.7+uZen*.5)*(1.-uNoite*.5))*${o.borda.toFixed(2)}*pow(1.-max(dot(normalize(vNormal),normalize(vViewPosition)),0.),3.)*(.25+.75*max(dot(normalize(vW-uCam),uSol),0.));` : ''}${o.brilho || ''}\n#include <opaque_fragment>`)
      .replace('#include <fog_fragment>', 'gl_FragColor.rgb=nevoa(gl_FragColor.rgb,vW);');
  };
  const id = JSON.stringify([o.vida, o.folha, o.normalV, o.posV, o.frag, o.fragN, o.defs, o.defsF, o.balanco, o.some, o.borda, o.brilho, o.alt]);
  m.customProgramCacheKey = () => id;
  return m;
}

// Ruído repetível: R nuvens largas, G grão médio, B células, A fino
function texturaRuido() {
  const S = 256, d = new Uint8Array(S * S * 4), r = sorte(5), G = [];
  const val = (n) => { const g = new Float32Array(n * n); for (let i = 0; i < n * n; i++) g[i] = r(); return (x, y) => { x *= n; y *= n; const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const q = (a, b) => g[((b % n + n) % n) * n + ((a % n + n) % n)]; return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v; }; };
  const oit = (a) => { const f = a.map(val); return (x, y) => { let s = 0, w = 0, k = 1; for (const q of f) { s += q(x, y) * k; w += k; k *= .55; } return s / w; }; };
  const R = oit([4, 8, 16, 32, 64]), M = oit([16, 32, 64, 128]), F = oit([64, 128]);
  for (let i = 0; i < 70; i++) G.push([r(), r()]);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const x = i / S, y = j / S, o = (j * S + i) * 4; let a = 9, b = 9;
    for (const g of G) { let dx = Math.abs(x - g[0]), dy = Math.abs(y - g[1]); dx = Math.min(dx, 1 - dx); dy = Math.min(dy, 1 - dy); const q = Math.hypot(dx, dy); if (q < a) { b = a; a = q; } else if (q < b) b = q; }
    d[o] = R(x, y) * 255; d[o + 1] = M(x, y) * 255; d[o + 2] = Math.min(1, (b - a) * 14) * 255; d[o + 3] = F(x, y) * 255;
  }
  // inclinação do grão médio (RG) e do fino (BA)
  const g = new Uint8Array(S * S * 4), q = (i, j, c) => d[(((j + S) % S) * S + (i + S) % S) * 4 + c];
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = (j * S + i) * 4; g[o] = 128 + (q(i + 1, j, 1) - q(i - 1, j, 1)) * 1.6; g[o + 1] = 128 + (q(i, j + 1, 1) - q(i, j - 1, 1)) * 1.6; g[o + 2] = 128 + (q(i + 1, j, 3) - q(i - 1, j, 3)) * .9; g[o + 3] = 128 + (q(i, j + 1, 3) - q(i, j - 1, 3)) * .9; }
  return [d, g].map(v => { const t = new THREE.DataTexture(v, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; });
}

export function texturasMapa(d) {
  [U.uRu.value, U.uRn.value] = texturaRuido();
  const a = new THREE.DataTexture(d.alt, N, N, THREE.RedFormat, THREE.FloatType); a.needsUpdate = true; U.uAlt.value = a;
  const hf = new Uint16Array(N * N); for (let i = 0; i < hf.length; i++) hf[i] = THREE.DataUtils.toHalfFloat(d.alt[i]);
  const f = new THREE.DataTexture(hf, N, N, THREE.RedFormat, THREE.HalfFloatType); f.magFilter = f.minFilter = THREE.LinearFilter; f.needsUpdate = true; U.uAltF.value = f;
  for (const [k, v, srgb] of [['uCor', d.cor, 1], ['uNor', d.nor, 0]]) {
    const t = new THREE.DataTexture(v, N, N, THREE.RGBAFormat); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; U[k].value = t;
  }
}
export const lam = (c, o = {}, p = {}) => veste(new THREE.MeshLambertMaterial({ color: c, ...p }), o);
