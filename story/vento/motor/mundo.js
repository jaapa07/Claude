// mundo.js: the painted-3D engine of the series. Real geometry, but every surface is a gouache painting (arte/), lit in flat
// tones with brush-torn shadow edges, inked by a post pass, and sunk in painted air. One wind drives grass, leaves, cloth, water.
import * as T from 'three';
export { T };
export const W = 1080, H = 1920, V3 = (x, y, z) => new T.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
export const suave = x => { x = clamp(x); return x * x * (3 - 2 * x); }, saiE = x => 1 - Math.pow(1 - clamp(x), 3), entraE = x => Math.pow(clamp(x), 3);
export function rnd(s) { let a = s >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const C = h => new T.Color(h);                                              // colours are used as painted (display space), no linear light
T.ColorManagement.enabled = false;

export const gl = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); gl.setPixelRatio(1); gl.setSize(W, H); gl.outputColorSpace = T.LinearSRGBColorSpace; gl.autoClear = false; gl.shadowMap.enabled = false;
const arte = new URL('../arte/', import.meta.url).href, espera = [];
export const tex = {};
for (const n of ['nuvem1', 'nuvem2', 'nuvem3', 'fiapos', 'monte1', 'monte2', 'monte3', 'tufo_momiji', 'tufo_oval', 'tufo_agulha', 'telha', 'madeira', 'reboco', 'muro', 'laje', 'rocha', 'casca', 'grama', 'terra', 'pincel'])
  espera.push(new Promise((ok, no) => { const i = new Image(); i.onload = () => { const t = new T.Texture(i); t.wrapS = t.wrapT = /nuvem|tufo/.test(n) ? T.ClampToEdgeWrapping : T.RepeatWrapping; t.anisotropy = 2; t.premultiplyAlpha = false; t.needsUpdate = true; tex[n] = t; ok(); }; i.onerror = no; i.src = arte + n + '.webp'; }));
const deCanvas = (w, h, f, rep = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 2; return t; };
export async function pronto() {
  await Promise.all(espera); U.uPincel.value = tex.pincel; const r = rnd(4);
  tex.shoji = deCanvas(256, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#fff3d2'); q.addColorStop(1, '#f2c888'); g.fillStyle = q; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${r() < .5 ? '255,250,230' : '214,150,90'},.13)`; g.fillRect(r() * w, r() * h, 10 + r() * 60, 6 + r() * 20); } g.fillStyle = '#46291f'; for (const x of [0, 64, 128, 192, 249]) g.fillRect(x, 0, x % 128 ? 5 : 9, h); for (const y of [0, 50, 100, 150]) g.fillRect(0, y, w, 5); g.fillRect(0, 200, w, 56); g.fillStyle = '#7a4a30'; g.fillRect(12, 208, 110, 38); g.fillRect(140, 208, 104, 38); });
  tex.grade = deCanvas(256, 256, (g, w, h) => { g.fillStyle = '#ffdf9a'; g.fillRect(0, 0, w, h); g.fillStyle = '#33201f'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 15, h); g.fillRect(0, 0, w, 16); g.fillRect(0, h - 16, w, 16); });
  tex.liso = deCanvas(8, 8, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); });
  const estandarte = (cor, claro, sinal) => deCanvas(128, 512, (g, w, h) => { g.fillStyle = cor; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)'; g.fillRect(0, r() * h, w, 3 + r() * 14); } g.strokeStyle = claro; g.fillStyle = claro; g.lineWidth = 7; g.strokeRect(10, 10, w - 20, h - 20); sinal(g); });
  const redemoinho = (g, x, y, R) => { g.lineWidth = R * .17; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { g.beginPath(); for (let i = 0; i <= 26; i++) { const a = k * 2.094 + i * .135, q = R * (.14 + i * .034); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.stroke(); } };
  tex.nobori = estandarte('#1d6f78', '#f4ead0', g => { redemoinho(g, 64, 92, 40); redemoinho(g, 64, 250, 40); redemoinho(g, 64, 410, 40); });
  tex.nobori2 = estandarte('#b8342c', '#f8e6c0', g => { redemoinho(g, 64, 110, 42); g.fillRect(48, 200, 32, 220); });
  tex.noren = deCanvas(512, 256, (g, w, h) => { g.fillStyle = '#25405e'; g.fillRect(0, 0, w, h); g.strokeStyle = g.fillStyle = '#f0e4c8'; for (let i = 0; i < 4; i++) redemoinho(g, 64 + i * 128, 128, 38); g.fillStyle = '#12202f'; for (let i = 1; i < 4; i++) g.fillRect(i * 128 - 2, 40, 4, h); });
  tex.lanterna = deCanvas(128, 128, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#e0562f'); q.addColorStop(.5, '#ffd27a'); q.addColorStop(1, '#e0562f'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(110,20,20,.45)'; for (let y = 6; y < h; y += 14) g.fillRect(0, y, w, 3); g.fillStyle = '#3a1518'; g.fillRect(0, 0, w, 9); g.fillRect(0, h - 9, w, 9); });
}
// ------------------------------------------------------------------ uniforms shared by the whole world
const S = 2048;
const alvoSombra = new T.WebGLRenderTarget(S, S, { depthTexture: new T.DepthTexture(S, S, T.UnsignedIntType) });
export const U = {
  uT: { value: 0 }, uVento: { value: 0 }, uForca: { value: 1 }, uSentido: { value: 1 }, uModo: { value: 0 }, uPincel: { value: null },
  uSol: { value: V3(-.5, .6, .4) }, uSolCor: { value: C('#fff3d6') }, uSombraCor: { value: C('#7484c4') }, uReflexo: { value: C('#8fc0e8') }, uJanela: { value: .2 },
  uNev: { value: C('#bfe0f2') }, uNevSol: { value: C('#fff0cc') }, uNevD: { value: 420 }, uNevE: { value: 1 }, uNevY: { value: V3(-40, 30, 0) }, uSombraM: { value: new T.Matrix4() }, uSombraT: { value: alvoSombra.depthTexture }, uRenda: { value: 0 }, uSombraE: { value: 1 },
  uLuz: { value: V3(0, 0, 0) }, uLuzCor: { value: C('#000') }, uLuzR: { value: 20 }, uOnda: { value: 1 }, uCinza: { value: 0 } };
const COMUM = `precision highp float; precision highp int;
uniform float uT,uVento,uForca,uSentido,uJanela,uNevD,uNevE,uLuzR,uSombraE,uOnda,uCinza; uniform int uModo; uniform sampler2D uPincel; uniform vec3 uSol,uSolCor,uSombraCor,uReflexo,uNev,uNevSol,uNevY,uLuz,uLuzCor;
float rajada(vec2 p){ vec2 q=p*.011-vec2(uVento*.045*uSentido,uVento*.016); return smoothstep(.40,.66,textureLod(uPincel,q,2.5).b*.6+textureLod(uPincel,q*2.3+.37,2.).b*.4); }`;
const FRAG = `
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; uniform float uRenda; uniform sampler2D uSombraT; uniform mat4 uSombraM; uniform vec3 cameraPos2;
float sombra(vec3 p,float b){ if(uSombraE<.5) return 1.; vec4 q=uSombraM*vec4(p,1.); vec3 s=q.xyz/q.w*.5+.5; vec2 e=abs(s.xy-.5); if(max(e.x,e.y)>.49||s.z>1.) return 1.; float r=0.; vec2 d=vec2(1.1/2048.);
 r+=step(s.z-b,texture(uSombraT,s.xy+d*vec2(-1,-.4)).r); r+=step(s.z-b,texture(uSombraT,s.xy+d*vec2(.4,-1)).r); r+=step(s.z-b,texture(uSombraT,s.xy+d*vec2(1,.4)).r); r+=step(s.z-b,texture(uSombraT,s.xy+d*vec2(-.4,1)).r); r*=.25; if(uRenda>0.){ vec2 k=(p.xz-uSol.xz/max(uSol.y,.2)*p.y)*.045+vec2(uVento*.0015,0.); float a=texture(uPincel,k).b*.65+texture(uPincel,k*2.7+.2).b*.35; r=max(r,smoothstep(.535,.56,a)*uRenda); } return mix(r,1.,smoothstep(.42,.49,max(e.x,e.y))); }
vec3 ar(vec3 c,vec3 p){ vec3 v=p-cameraPosition; float d=length(v); v/=d; float f=1.-exp(-pow(d/uNevD,1.35)); float hy=clamp((uNevY.x+uNevY.y-p.y)/uNevY.y,0.,1.); f=max(f,hy*hy*uNevY.z*smoothstep(uNevD*.12,uNevD*.8,d)); f*=uNevE; float s=pow(max(dot(v,uSol),0.),3.); f=clamp(f+(texture(uPincel,p.xz*.004+vec2(uVento*.004,p.y*.01)).b-.5)*.10*f,0.,1.); return mix(c,mix(uNev,uNevSol,s*.85),f); }
vec3 luz(vec3 alb,vec3 n,vec3 p,float sh,float bruma){ float b=(bruma-.5); float l=dot(n,uSol); float t=smoothstep(-.03,.05,l-.06+b*.42)*sh; float a=smoothstep(.52,.60,l+b*.5);
 vec3 som=alb*uSombraCor*(1.+.0*b); som+=alb*uReflexo*(.20*max(n.y,0.)+.10*max(-l,0.)); vec3 lu=alb*uSolCor*(.88+.17*a)+vec3(.035)*a; vec3 c=mix(som,lu,t);
 vec3 d=uLuz-p; float r=length(d); float q=max(0.,1.-r/uLuzR); c+=(alb*.75+.25)*uLuzCor*q*q*smoothstep(-.25,.2,dot(n,d/r)+b*.4); return c; }
`;
const ramp4 = `vec3 ramp(vec3 a,vec3 b,vec3 c,vec3 d,float t){ t=clamp(t,0.,1.)*3.; return t<1.?mix(a,b,t):t<2.?mix(b,c,t-1.):mix(c,d,t-2.); }`;
const todas = [];
function shader(o) { const m = new T.ShaderMaterial({ glslVersion: T.GLSL3, side: o.side ?? T.FrontSide, transparent: !!o.transparent, depthWrite: o.depthWrite ?? true, depthTest: o.depthTest ?? true, blending: o.blending ?? T.NoBlending, defines: o.defines || {}, uniforms: { ...U, ...(o.uniforms || {}) }, vertexShader: COMUM + o.vert, fragmentShader: COMUM + FRAG + ramp4 + o.frag }); todas.push(m); return m; }

// ------------------------------------------------------------------ painted surface
export function mat(o = {}) {
  const d = {}; if (o.tri) d.TRI = 1; if (o.pano) d.PANO = 1; if (o.gira) d.GIRA = 1; if (o.acesa) d.ACESA = 1; if (o.relva) d.RELVA = 1; if (o.musgo) d.MUSGO = 1; if (o.vaza) d.VAZA = 1;
  return shader({ defines: d, side: o.duplo || o.pano ? T.DoubleSide : T.FrontSide, uniforms: { map: { value: o.map || tex.liso }, uCor: { value: C(o.cor || '#ffffff') }, uRep: { value: o.rep ?? 1 }, uTinta: { value: o.tinta ?? 1 }, uPivo: { value: o.pivo || V3(0, 0, 0) }, uVel: { value: o.vel ?? 1 }, uAcesa: { value: o.acesa || 0 }, uRa: { value: C(o.rampa?.[0] || '#234') }, uRb: { value: C(o.rampa?.[1] || '#486') }, uRc: { value: C(o.rampa?.[2] || '#8a6') }, uRd: { value: C(o.rampa?.[3] || '#cd8') }, uVida: { value: 1 } },
    vert: `uniform vec3 uPivo; uniform float uVel; out vec3 vP,vN; out vec2 vUv; out vec3 vCor;
#ifndef USE_COLOR
in vec3 color;
#endif
void main(){ vec3 p=position,n=normal; mat4 M=modelMatrix;
#ifdef USE_INSTANCING
M=M*instanceMatrix;
#endif
#ifdef GIRA
float a=uVento*uVel+M[3].x*1.7; float c=cos(a),s=sin(a); p-=uPivo; p.xy=mat2(c,s,-s,c)*p.xy; p+=uPivo; n.xy=mat2(c,s,-s,c)*n.xy;
#endif
#ifdef PANO
float fz=uForca*(.6+.4*sin(uVento*.7+M[3].x)); float q=uv.y; float w=sin(uVento*5.-q*6.+uv.x*3.+M[3].x*3.+M[3].z)*.5+sin(uVento*8.3-q*11.+M[3].z)*.22; float k=(1.-q); p.z+=w*k*.42*fz*uVel+k*k*.75*fz*uVel*uSentido; p.x+=w*k*.10*fz; p.z+=(1.-uForca)*sin(uv.x*12.)*.05; n=normalize(n+vec3(.0,w*.5,.0)+vec3(cos(uv.x*12.)*(1.-uForca)*.5+w*.7*fz,0.,0.));
#endif
vec4 wp=M*vec4(p,1.); vP=wp.xyz; vN=normalize(mat3(M)*n); vUv=uv; vCor=color; gl_Position=projectionMatrix*viewMatrix*wp; }`.replace('in vec3 color;', 'in vec3 color;'),
    frag: `uniform sampler2D map; uniform vec3 uCor,uRa,uRb,uRc,uRd; uniform float uRep,uTinta,uAcesa,uVida; in vec3 vP,vN; in vec2 vUv; in vec3 vCor;
void main(){ if(uModo==1){
#ifdef VAZA
discard;
#endif
o0=vec4(1.); o1=vec4(0.); return; } vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n;
#ifdef TRI
vec3 w=pow(abs(n),vec3(4.)); w/=w.x+w.y+w.z; vec3 a=texture(map,vP.zy*uRep).rgb*w.x+texture(map,vP.xz*uRep).rgb*w.y+texture(map,vP.xy*uRep).rgb*w.z;
#else
vec3 a=texture(map,vUv*uRep).rgb;
#endif
float b=texture(uPincel,(abs(n.y)>.6?vP.xz:vec2(vP.x+vP.z,vP.y))*.16).r; float esc=1.;
#ifdef RELVA
float on=rajada(vP.xz)*uOnda; float g=a.r*.62+(texture(uPincel,vP.xz*.021).b-.5)*.9+.06+on*.30*uForca; a=mix(ramp(uRa,uRb,uRc,uRd,g),a,0.);
#endif
#ifdef MUSGO
float mu=smoothstep(.45,.72,n.y+(b-.5)*.9); a=mix(a,ramp(uRa,uRb,uRc,uRd,.25+a.r*.75),mu);
#endif
a*=uCor*vCor; float sh=sombra(vP,.0012); vec3 c=luz(a,n,vP,sh,b);
#ifdef ACESA
float ac=uAcesa*uJanela; c=mix(c,a*1.25+vec3(.10,.04,0.),clamp(ac,0.,1.)); esc=1.-.85*clamp(ac,0.,1.)*smoothstep(.45,.8,a.r);
#endif
c=ar(c,vP); o0=vec4(c,esc); float d=length(vP-cameraPosition); o1=vec4(n*.5+.5,uTinta*exp(-d/(uNevD*.55))); }` });
}
// ------------------------------------------------------------------ foliage: clusters of brush dabs that always face the camera, lit as one round mass
export function folhagem(itens, o) {                                         // itens: [x,y,z, tam, nx,ny,nz, var]
  const n = itens.length, g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n;
  const A = new Float32Array(n * 4), B = new Float32Array(n * 4); itens.forEach((p, i) => { A.set([p[0], p[1], p[2], p[3]], i * 4); B.set([p[4], p[5], p[6], p[7]], i * 4); });
  g.setAttribute('iP', new T.InstancedBufferAttribute(A, 4)); g.setAttribute('iN', new T.InstancedBufferAttribute(B, 4));
  const c = o.rampa.map(C);
  const m = shader({ side: T.DoubleSide, uniforms: { map: { value: o.map }, uRa: { value: c[0] }, uRb: { value: c[1] }, uRc: { value: c[2] }, uRd: { value: c[3] }, uMexe: { value: o.mexe ?? 1 }, uTinta: { value: o.tinta ?? .5 }, uBrilho: { value: 0 }, uSobe: { value: 0 }, uLuzT: { value: o.luzT ?? .35 } },
    vert: `in vec4 iP,iN; uniform float uMexe; out vec2 vUv; out vec3 vP,vN; out float vV; void main(){ vec4 w=modelMatrix*vec4(iP.xyz,1.); float s=iP.w*length(modelMatrix[0].xyz); float f=iN.w*6.283;
 float r=rajada(w.xz); float am=uMexe*uForca*s; vec3 d=vec3(sin(uVento*2.1+w.x*.35+f)+r*1.6*uSentido,sin(uVento*2.9+w.z*.4+f*2.)*.5,cos(uVento*1.7+w.x*.3))*.10*am; w.xyz+=d; float a=(iN.w-.5)*1.1+sin(uVento*2.4+f)*.09*uForca*uMexe; vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy; vec4 v=viewMatrix*w; v.xy+=q*s; v.z+=s*.35*(uModo==1?-1.:1.);
 float k=floor(iN.w*3.999); vUv=(position.xy*.5+.5)*.5*.98+.005+vec2(mod(k,2.),floor(k/2.))*.5; vP=w.xyz; vN=normalize(mat3(modelMatrix)*iN.xyz); vV=fract(iN.w*7.13); gl_Position=projectionMatrix*v; }`,
    frag: `uniform sampler2D map; uniform vec3 uRa,uRb,uRc,uRd; uniform float uTinta,uBrilho,uLuzT; in vec2 vUv; in vec3 vP,vN; in float vV; void main(){ vec4 t=texture(map,vUv); if(t.a<.5) discard; if(uModo==1){ o0=vec4(1.); o1=vec4(0.); return; }
 float l=dot(vN,uSol); float sh=sombra(vP+uSol*.9,.004); float contra=pow(max(dot(normalize(vP-cameraPosition),uSol),0.),4.); float q=(l*.42+.36)*(.45+.55*sh)+(t.r-.5)*.62+(vV-.5)*.16+rajada(vP.xz)*.12*uForca*uOnda+contra*uLuzT*sh; vec3 a=ramp(uRa,uRb,uRc,uRd,q+(t.b-.5)*.12);
 float lit=smoothstep(.25,.62,q); vec3 c=a*mix(uSombraCor*1.18+uReflexo*.12,uSolCor*1.04,lit); vec3 d=uLuz-vP; float r=length(d); float k=max(0.,1.-r/uLuzR); c+=(a*.8+.12)*uLuzCor*k*k*(.4+.6*t.r); c=mix(c,vec3(1.,.93,.62)*(.75+.5*t.r),uBrilho*.7); o0=vec4(ar(c,vP),1.-uBrilho*.6*t.r); float e=length(vP-cameraPosition); o1=vec4(vN*.5+.5,uTinta*exp(-e/(uNevD*.35))); }` });
  const k = new T.Mesh(g, m); k.frustumCulled = false; return k;
}
// ------------------------------------------------------------------ grass blades
export function relva(pontos, o) {                                           // pontos: [x,y,z,alt,var]
  const pos = [], uv = [], r = rnd(9); for (let b = 0; b < (o.laminas || 6); b++) { const a = r() * 6.28, d = r() * .28, x = Math.cos(a) * d, z = Math.sin(a) * d, w = .035 + r() * .03, h = .55 + r() * .5, k = (r() - .5) * .6, q = (r() - .5) * .3, ca = Math.cos(a * 2) * w, sa = Math.sin(a * 2) * w; const P = (t, s) => [x + k * t * t + ca * s * (1 - t), h * t, z + q * t * t + sa * s * (1 - t)]; for (const [A, B, D] of [[[0, -1], [0, 1], [.5, 1]], [[0, -1], [.5, 1], [.5, -1]], [[.5, -1], [.5, 1], [1, 0]]]) for (const v of [A, B, D]) { pos.push(...P(...v)); uv.push(b / 6, v[0]); } }
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); const A = new Float32Array(pontos.length * 4), B = new Float32Array(pontos.length); pontos.forEach((p, i) => { A.set(p.slice(0, 4), i * 4); B[i] = p[4]; }); g.setAttribute('iP', new T.InstancedBufferAttribute(A, 4)); g.setAttribute('iV', new T.InstancedBufferAttribute(B, 1)); g.instanceCount = pontos.length;
  const c = o.rampa.map(C); const m = shader({ side: T.DoubleSide, uniforms: { map: { value: tex.grama }, uRa: { value: c[0] }, uRb: { value: c[1] }, uRc: { value: c[2] }, uRd: { value: c[3] }, uFlor: { value: C(o.flor || '#ffffff') }, uFl: { value: o.flor ? (o.flores ?? .12) : 0 } },
    vert: `in vec4 iP; in float iV; out vec3 vP; out float vT,vV,vR; void main(){ float a=iV*40.; vec3 p=position; p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz; p*=iP.w; vec4 w=modelMatrix*vec4(iP.xyz+p,1.); float r=rajada(w.xz); float t=uv.y; float b=t*t*iP.w*uForca*(.22+.55*r+.10*sin(uVento*4.+w.x*1.3+iV*9.)); w.x+=b*uSentido; w.z+=b*.35; w.y-=b*b*.4; vP=w.xyz; vT=t; vV=iV; vR=r; gl_Position=projectionMatrix*viewMatrix*w; }`,
    frag: `uniform vec3 uRa,uRb,uRc,uRd,uFlor; uniform float uFl; uniform sampler2D map; in vec3 vP; in float vT,vV,vR; void main(){ if(uModo==1){ discard; } float sh=sombra(vP+vec3(0,.12,0),.0015); float g=texture(map,vP.xz*.12).r*.62+(texture(uPincel,vP.xz*.021).b-.5)*.9+.06+vR*.30*uForca*uOnda; g+=(vT-.45)*.42+(vV-.5)*.14; vec3 a=ramp(uRa,uRb,uRc,uRd,g); if(fract(vV*13.7)<uFl&&vT>.62) a=uFlor*(.86+.2*vT); vec3 c=luz(a,vec3(0.,1.,0.),vP,sh,.5); o0=vec4(ar(c,vP),1.); o1=vec4(.5,1.,.5,0.); }` });
  const k = new T.Mesh(g, m); k.frustumCulled = false; return k;
}
// ------------------------------------------------------------------ water: river (flat) and falls (vertical), painted streaks that run
export function agua(geo, o = {}) {
  return new T.Mesh(geo, shader({ side: T.DoubleSide, transparent: true, depthWrite: !o.queda, blending: T.NormalBlending, uniforms: { uA: { value: C(o.a || '#1c6f94') }, uB: { value: C(o.b || '#5cc0cf') }, uK: { value: o.queda ? 1 : 0 }, uVel: { value: o.vel || 1 } },
    vert: `out vec3 vP; out vec2 vUv; void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vUv=uv; gl_Position=projectionMatrix*viewMatrix*w; }`,
    frag: `uniform vec3 uA,uB; uniform float uK,uVel; in vec3 vP; in vec2 vUv; void main(){ if(uModo==1) discard; float al=1.; vec3 c; if(uK>.5){ float s=texture(uPincel,vec2(vUv.x*1.3,vUv.y*.22+uT*.33*uVel)).b*.6+texture(uPincel,vec2(vUv.x*3.1+.3,vUv.y*.5+uT*.62*uVel)).b*.55; float e=smoothstep(0.,.22,vUv.x)*smoothstep(1.,.78,vUv.x); al=e*smoothstep(.30,.52,s+e*.12)*smoothstep(0.,.30,vUv.y+(s-.5)*.3); c=mix(uB,vec3(1.),smoothstep(.5,.66,s)); c*=mix(uSombraCor*1.25,uSolCor,.75); c=ar(c,vP); o0=vec4(c,al); o1=vec4(.5,.5,1.,0.)*al; return; }
 vec2 q=vUv; float a=texture(uPincel,vec2(q.x*.9,q.y*.10-uT*.035*uVel)).b,b=texture(uPincel,vec2(q.x*2.3+.4,q.y*.24-uT*.06*uVel)).b; float f=a*.6+b*.4; vec3 v=normalize(vP-cameraPosition); float fr=pow(1.-abs(v.y),2.); c=mix(uA,uB,smoothstep(.35,.62,f)); c=mix(c,mix(uNev,uNevSol,pow(max(dot(normalize(v*vec3(1,-1,1)),uSol),0.),6.)),fr*.55); float es=smoothstep(.62,.65,f)*.55+smoothstep(.12,.0,min(q.x,1.-q.x)+(f-.5)*.2)*.8; c=mix(c,vec3(.97,1.,1.),clamp(es,0.,1.)); c*=mix(uSombraCor*1.2,uSolCor,.8); o0=vec4(ar(c,vP),1.); o1=vec4(.5,1.,.5,.4); }` }));
}
// ------------------------------------------------------------------ painted cards far away (clouds, mountains), coloured by tone
const extremo = [];
export function cartaz(map, w, h, rampa, o = {}) {
  const c = rampa.map(C), m = shader({ depthWrite: false, depthTest: false, blending: T.CustomBlending, uniforms: { map: { value: map }, uRa: { value: c[0] }, uRb: { value: c[1] }, uRc: { value: c[2] }, uRd: { value: c[3] }, uNeve: { value: C(o.neve || '#ffffff') }, uNe: { value: o.ne ?? .8 }, uBruma: { value: o.bruma ?? 0 }, uBr: { value: C('#fff') }, uAlfa: { value: 1 }, uVira: { value: o.vira ? 1 : 0 }, uRepX: { value: o.rep || 1 }, uAnda: { value: 0 } },
    vert: `out vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    frag: `uniform sampler2D map; uniform vec3 uRa,uRb,uRc,uRd,uNeve,uBr; uniform float uNe,uBruma,uAlfa,uVira,uRepX,uAnda; in vec2 vUv; void main(){ vec2 q=vUv; if(uVira>.5) q.x=1.-q.x; q.x=q.x*uRepX+uAnda; vec4 t=texture(map,q); vec3 c=ramp(uRa,uRb,uRc,uRd,t.r+(t.b-.5)*.10); c=mix(c,mix(uRb,uNeve,.35+.65*smoothstep(.3,.7,t.r)),t.g*uNe); c=mix(c,uBr,clamp(uBruma*(1.-smoothstep(0.,.75,vUv.y)),0.,1.)); o0=vec4(c,t.a*uAlfa); o1=vec4(.5,.5,1.,0.)*t.a; }` });
  m.blendSrc = T.SrcAlphaFactor; m.blendDst = T.OneMinusSrcAlphaFactor; m.blendSrcAlpha = T.OneFactor; m.blendDstAlpha = T.OneMinusSrcAlphaFactor; const k = new T.Mesh(new T.PlaneGeometry(w, h), m); k.renderOrder = o.ordem || 0; k.frustumCulled = false; return k;
}
export const ceu = new T.Mesh(new T.SphereGeometry(4000, 24, 24), shader({ side: T.BackSide, depthWrite: false, depthTest: false, uniforms: { uC1: { value: C('#1d62c4') }, uC2: { value: C('#58a8ea') }, uC3: { value: C('#d6f0f4') }, uDisco: { value: 1 }, uEst: { value: 0 }, uVort: { value: 0 } },
  vert: `out vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.); }`,
  frag: `uniform vec3 uC1,uC2,uC3; uniform float uDisco,uEst,uVort; in vec3 vD; float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } void main(){ vec3 d=normalize(vD); float b=texture(uPincel,vec2(atan(d.x,-d.z)*.9,d.y*2.2)).b-.5; float y=clamp(d.y+b*.07,0.,1.); vec3 c=mix(uC3,uC2,smoothstep(0.,.24,y)); c=mix(c,uC1,smoothstep(.18,.75,y)); float s=max(dot(d,uSol),0.); c=mix(c,uNevSol,pow(s,7.)*.55*uDisco); c+=uNevSol*pow(s,60.)*.45*uDisco; float di=smoothstep(.9986,.9990,s)*uDisco; c=mix(c,vec3(1.,.99,.94),di);
 if(uEst>0.){ vec2 q=vec2(atan(d.x,-d.z)*34.,d.y*46.); vec2 i=floor(q); float r=h21(i); vec2 f=fract(q)-vec2(h21(i+3.),h21(i+7.)); float e=smoothstep(.10*r+.02,0.,length(f))*step(.62,r); c+=e*uEst*(.6+.4*sin(uT*3.+r*40.))*smoothstep(.03,.25,d.y); }
 o0=vec4(c,1.-.7*di); o1=vec4(.5,.5,1.,0.); }` })); ceu.renderOrder = -100; ceu.frustumCulled = false;

// ------------------------------------------------------------------ building kit: geometry collected by material, uv in metres
const semIndice = g => g.index ? g.toNonIndexed() : g;
export class Obra {
  constructor() { this.p = new Map(); }
  add(m, g, M, cor) { g = semIndice(g); if (M) { g = g.clone(); g.applyMatrix4(M); } const n = g.attributes.position.count, c = new Float32Array(n * 3), k = cor ? (cor.isColor ? cor : C(cor)) : null; const cc = g.attributes.color; for (let i = 0; i < n; i++) { c[i * 3] = (k ? k.r : 1) * (cc ? cc.getX(i) : 1); c[i * 3 + 1] = (k ? k.g : 1) * (cc ? cc.getY(i) : 1); c[i * 3 + 2] = (k ? k.b : 1) * (cc ? cc.getZ(i) : 1); } if (!this.p.has(m)) this.p.set(m, []); this.p.get(m).push([g, c]); return this; }
  junta(o, M) { for (const [m, L] of o.p) for (const [g, c] of L) { const h = M ? g.clone().applyMatrix4(M) : g; if (!this.p.has(m)) this.p.set(m, []); this.p.get(m).push([h, c]); } return this; }
  partes() { const out = []; for (const [m, L] of this.p) { let n = 0; for (const [g] of L) n += g.attributes.position.count; const P = new Float32Array(n * 3), N = new Float32Array(n * 3), Q = new Float32Array(n * 2), K = new Float32Array(n * 3); let i = 0; for (const [g, c] of L) { P.set(g.attributes.position.array, i * 3); N.set(g.attributes.normal.array, i * 3); Q.set(g.attributes.uv.array, i * 2); K.set(c, i * 3); i += g.attributes.position.count; } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('uv', new T.BufferAttribute(Q, 2)); g.setAttribute('color', new T.BufferAttribute(K, 3)); out.push([g, m]); } return out; }
  monta() { const G = new T.Group(); for (const [g, m] of this.partes()) { const k = new T.Mesh(g, m); k.frustumCulled = true; G.add(k); } return G; }
  carimba(Ms) { const G = new T.Group(); for (const [g, m] of this.partes()) { const k = new T.InstancedMesh(g, m, Ms.length); Ms.forEach((M, i) => k.setMatrixAt(i, M)); k.frustumCulled = false; G.add(k); } return G; }
}
export const M4 = (x = 0, y = 0, z = 0, ry = 0, s = 1, rx = 0, rz = 0) => new T.Matrix4().compose(V3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), Array.isArray(s) ? V3(...s) : V3(s, s, s));
export function caixa(w, h, d, afina = 1) {                                 // origin at the middle of the base; afina = how much narrower the top is
  const g = new T.BoxGeometry(w, h, d).toNonIndexed(); g.translate(0, h / 2, 0); const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)) > .5, ay = Math.abs(n.getY(i)) > .5; u.setXY(i, ax ? p.getZ(i) : p.getX(i), ay ? p.getZ(i) : p.getY(i)); if (afina !== 1) { const k = lerp(1, afina, p.getY(i) / h); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } } if (afina !== 1) g.computeVertexNormals(); return g;
}
export function cilindro(r0, r1, h, n = 10) { const g = new T.CylinderGeometry(r1, r0, h, n, 1).toNonIndexed(); g.translate(0, h / 2, 0); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 6.28 * r0, u.getY(i) * h); return g; }
function malha(nu, nv, f, vira) { const P = [], Q = []; const v = (i, j) => f(i / nu, j / nv); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = v(i, j), b = v(i + 1, j), c = v(i + 1, j + 1), d = v(i, j + 1); for (const q of vira ? [a, c, b, a, d, c] : [a, b, c, a, c, d]) { P.push(q[0], q[1], q[2]); Q.push(q[3], q[4]); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(Q, 2)); g.computeVertexNormals(); return g; }
export { malha };
// curved Japanese roof: hipped, concave slopes, corners that lift. Returns {telha, beiral, forro}. corte<1 = a skirt roof (castle tiers)
export function telhado(w, d, h, o = {}) {
  const X = w / 2, Z = d / 2, rl = o.cume ?? Math.max(.02, X - Z * .9), lift = o.sobe ?? h * .22, cur = o.curva ?? 1.45, vt = o.corte ?? 1, nu = o.nu || 10, nv = o.nv || 5, sl = Math.hypot(Z, h), esp = o.esp ?? .16;
  const y = (u, v) => h * Math.pow(v, cur) + lift * Math.pow(Math.abs(u), 5) * Math.pow(1 - v, 2.2);
  const F = s => (a, b) => { const u = a * 2 - 1, v = b * vt; return [lerp(X, rl, v) * u * s, y(u, v), Z * (1 - v) * s, u * X, v * sl]; }, L = s => (a, b) => { const u = a * 2 - 1, v = b * vt; return [lerp(X, rl, v) * s, y(u, v), -Z * (1 - v) * u * s, u * Z, v * sl]; };
  const telha = [malha(nu, nv, F(1)), malha(nu, nv, F(-1)), malha(nu, nv, L(1)), malha(nu, nv, L(-1))], beiral = [], forro = [];
  for (const f of [F(1), F(-1), L(1), L(-1)]) { beiral.push(malha(nu, 1, (a, b) => { const p = f(a, 0); return [p[0], p[1] - esp * (1 - b), p[2], p[3], b * esp]; })); forro.push(malha(nu, 2, (a, b) => { const p = f(a, b * .5); return [p[0], p[1] - esp - .02 - b * .05, p[2], p[3], p[4]]; }, true)); }
  const cristas = []; for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const pts = []; for (let i = 0; i <= 5; i++) { const v = i / 5 * vt; pts.push(V3(lerp(X, rl, v) * sx, y(1, v) + .04, Z * (1 - v) * sz)); } cristas.push(tubo(pts, .055 * (o.crista || 1.4), .055 * (o.crista || 1.4), 5)); }
  if (vt === 1) cristas.push(caixa(rl * 2 + .3, .26 * (o.crista || 1), .24 * (o.crista || 1)).translate(0, h - .05, 0)); return { telha, beiral, forro, cristas, topo: h, rl };
}
export function tubo(pts, r0, r1, n = 7, rug = 0, sem = 1) {
  const c = new T.CatmullRomCurve3(pts), L = Math.max(4, pts.length * 3), len = c.getLength(), fr = c.computeFrenetFrames(L), P = []; for (let i = 0; i <= L; i++) P.push(c.getPointAt(i / L)); const r = rnd(sem), J = Array.from({ length: n + 1 }, () => r()); J[n] = J[0];
  return malha(n, L, (a, b) => { const i = Math.round(b * L), k = Math.round(a * n), an = a * 6.2832, R = (typeof r0 === 'function' ? r0(b) : lerp(r0, r1, b)) * (1 + rug * (J[k] - .5) + rug * .5 * Math.sin(b * 9 + J[k] * 20)), N = fr.normals[i], B = fr.binormals[i]; return [P[i].x + (N.x * Math.cos(an) + B.x * Math.sin(an)) * R, P[i].y + (N.y * Math.cos(an) + B.y * Math.sin(an)) * R, P[i].z + (N.z * Math.cos(an) + B.z * Math.sin(an)) * R, a * Math.max(1, Math.round(6.28 * R)), b * len]; }, true);
}
export function pedra(r, sem, det = 2, esc = [1, 1, 1], f = .35) { const g = new T.IcosahedronGeometry(r, det), p = g.attributes.position, q = rnd(sem), D = Array.from({ length: 9 }, () => V3(q() - .5, q() - .5, q() - .5).normalize()), K = D.map(() => .62 + q() * .4); for (let i = 0; i < p.count; i++) { const v = V3(p.getX(i), p.getY(i), p.getZ(i)); const n = v.clone().normalize(); let m = r * (1 + f * .3); D.forEach((d, j) => { const c = n.dot(d); if (c > .12) m = Math.min(m, r * K[j] / c * 1.05); }); v.copy(n).multiplyScalar(m); p.setXYZ(i, v.x * esc[0], v.y * esc[1], v.z * esc[2]); } g.computeVertexNormals(); return g; }
// ------------------------------------------------------------------ particles: leaves, dust, sparks. Position is a pure function of the wind clock
export function particulas(n, caixaP, o) {
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n; const A = new Float32Array(n * 4), B = new Float32Array(n * 4), r = rnd(o.sem || 3); for (let i = 0; i < n * 4; i++) { A[i] = r(); B[i] = r(); } g.setAttribute('iA', new T.InstancedBufferAttribute(A, 4)); g.setAttribute('iB', new T.InstancedBufferAttribute(B, 4));
  const c = (o.cores || ['#ff7a2e', '#ffb43c', '#e03c2c']).map(C); const m = shader({ side: T.DoubleSide, transparent: true, depthWrite: !o.luz, blending: o.luz ? T.CustomBlending : T.NormalBlending, uniforms: { uCx: { value: V3(...caixaP.slice(0, 3)) }, uTam: { value: V3(...caixaP.slice(3)) }, uSz: { value: o.tam || .16 }, uCa: { value: c[0] }, uCb: { value: c[1] }, uCc: { value: c[2] }, uLz: { value: o.luz ? 1 : 0 }, uQueda: { value: o.queda ?? .5 }, uCorre: { value: o.corre ?? 2.4 }, uEsp: { value: 0 }, uEixo: { value: V3(0, 0, 0) }, uAl: { value: 1 }, uTempo: { value: o.tempo ? 1 : 0 }, uSuga: { value: 0 }, uBoca: { value: V3(0, 5.6, -40) } },
    vert: `uniform float uSuga; uniform vec3 uBoca; in vec4 iA,iB; uniform vec3 uCx,uTam,uEixo; uniform float uSz,uQueda,uCorre,uEsp,uTempo; out vec2 vU; out float vV; out vec3 vP,vN; void main(){ float t=mix(uVento,uT,uTempo); vec3 p=iA.xyz; float k=.6+.8*iB.x; p.x=fract(p.x+t*uCorre*k*uSentido/uTam.x); p.y=fract(p.y-t*uQueda*k/uTam.y); p.z=fract(p.z+t*uCorre*.3*k/uTam.z); p=(p-.5)*uTam+uCx; p+=vec3(sin(t*1.7*k+iB.y*6.),sin(t*2.3*k+iB.z*6.)*.6,cos(t*1.9*k+iB.w*6.))*.45;
 if(uSuga>0.){ float z=fract(iA.z-uT*(.22+.22*iB.x)); float R=mix(.3,15.,pow(z,1.4)); float a=iA.x*6.283+(1.-z)*3.5; vec3 e=uBoca+vec3(cos(a)*R,sin(a)*R*.55+z*1.5,z*46.); p=mix(p,e,uSuga); }
 if(uEsp>0.){ float a=iA.x*6.283+uT*(2.2+iB.x*1.6); float h=fract(iA.y+uT*(.16+.12*iB.y)); float R=(1.2+h*7.*(.55+.7*iB.z)); vec3 e=uEixo+vec3(cos(a)*R,h*17.-.3,sin(a)*R); p=mix(p,e,smoothstep(iB.w*.5,iB.w*.5+.5,uEsp)); }
 float a=t*3.*k+iB.y*20., b=t*2.2*k+iB.z*20.+uEsp*uT*4.; mat3 R=mat3(cos(a),0.,sin(a),0.,1.,0.,-sin(a),0.,cos(a))*mat3(1.,0.,0.,0.,cos(b),-sin(b),0.,sin(b),cos(b)); vec3 q=R*(position*uSz*(.6+.8*iA.w)); if(uTempo>.5){ q=(inverse(mat3(viewMatrix))*position)*uSz*(.4+iA.w); } vN=R*vec3(0,0,1); vP=p+q; vU=position.xy; vV=iB.x; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
    frag: `uniform vec3 uCa,uCb,uCc; uniform float uLz,uAl; in vec2 vU; in float vV; in vec3 vP,vN; void main(){ if(uModo==1) discard; vec3 c=vV<.4?uCa:vV<.75?uCb:uCc; if(uLz>.5){ float d=length(vU); float a=smoothstep(1.,.0,d); a=a*a*.6+smoothstep(.32,.24,d); o0=vec4(c*a*uAl,0.); o1=vec4(0.); return; } float an=atan(vU.y,vU.x),r=length(vU); float lb=abs(fract((an+3.1416)/6.2832*5.)-.5)*2.; float f=mix(.34,(.74+.26*cos(an)),pow(1.-lb,1.6))+.07*abs(fract((an+3.1416)/6.2832*20.)-.5); if(r>f||uAl<.02) discard; float l=dot(normalize(vN),uSol); vec3 k=c*mix(uSombraCor*1.25+.1,uSolCor*1.1,smoothstep(-.2,.1,abs(l)-.15)); k*=.86+.2*smoothstep(.05,.09,abs(vU.y)); o0=vec4(ar(k,vP),1.); o1=vec4(.5,.5,1.,0.); }` });
  if (o.luz) { m.blendSrc = T.OneFactor; m.blendDst = T.OneFactor; m.blendSrcAlpha = T.ZeroFactor; m.blendDstAlpha = T.OneFactor; } const k = new T.Mesh(g, m); k.frustumCulled = false; k.renderOrder = 20; return k;
}
// ribbons of visible wind: thin brush strokes that travel along a path
export function fita(pts, larg, o = {}) {
  const c = new T.CatmullRomCurve3(pts, !!o.fecha), L = o.seg || 90, g = malha(L, 1, (a, b) => { const p = c.getPointAt(Math.min(a, .9999)); return [p.x, p.y + (b - .5) * larg, p.z, a, b]; }); const m = shader({ side: T.DoubleSide, transparent: true, depthWrite: false, blending: T.NormalBlending, uniforms: { uCa: { value: C(o.cor || '#d8fff6') }, uFase: { value: o.fase || 0 }, uVel: { value: o.vel || .35 }, uAl: { value: o.alfa ?? .85 }, uComp: { value: o.comp || .32 }, uTempo: { value: o.tempo ? 1 : 0 }, uBr: { value: o.brilho ?? .5 }, uNz: { value: o.vezes || 1 } }, vert: `out vec2 vU; out vec3 vP; void main(){ vU=uv; vec4 w=modelMatrix*vec4(position,1.); w.y+=sin(uv.x*20.+uVento*2.)*.06; vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    frag: `uniform vec3 uCa; uniform float uFase,uVel,uAl,uComp,uTempo,uBr,uNz; in vec2 vU; in vec3 vP; void main(){ if(uModo==1) discard; float t=mix(uVento,uT,uTempo); float x=fract(vU.x*uNz-t*uVel-uFase); float e=smoothstep(1.-uComp,1.,x)*smoothstep(1.,.985,x); float w=abs(vU.y-.5)*2.; float b=texture(uPincel,vec2(vU.x*6.,vU.y*.4)).r; float a=smoothstep(e*1.02,e*.75-.05,w+(b-.5)*.35)*step(.01,e); a*=uAl*mix(uForca,1.,uTempo); if(a<.02) discard; o0=vec4(mix(ar(uCa,vP),uCa,.6),a); o1=vec4(0.); }` }); const k = new T.Mesh(g, m); k.renderOrder = 22; k.frustumCulled = false; return k;
}
// a flat drawn card inside the 3D world (characters, creature): a live 2D canvas, lit by the scene
export function cartao(w, h, px, py) {
  const cv = document.createElement('canvas'); cv.width = px; cv.height = py; const t = new T.CanvasTexture(cv); t.premultiplyAlpha = false; t.generateMipmaps = true; t.anisotropy = 2; const m = shader({ side: T.DoubleSide, transparent: true, depthWrite: true, blending: T.NormalBlending, uniforms: { map: { value: t }, uTom: { value: C('#ffffff') }, uLz: { value: 0 }, uAl: { value: 1 }, uNv: { value: 1 } }, vert: `out vec2 vU; out vec3 vP; void main(){ vU=uv; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    frag: `uniform sampler2D map; uniform vec3 uTom; uniform float uLz,uAl,uNv; in vec2 vU; in vec3 vP; void main(){ vec4 t=texture(map,vU); if(t.a<(uModo==1?.5+uLz:.02)) discard; if(uModo==1){ o0=vec4(1.); o1=vec4(0.); return; } vec3 c=t.rgb*uTom; vec3 d=uLuz-vP; float k=max(0.,1.-length(d)/uLuzR); c+=t.rgb*uLuzCor*k*k*.55; c=mix(c,ar(c,vP),uNv); o0=vec4(c,t.a*uAl); o1=vec4(.5,.5,1.,t.a); }` }); const g = new T.PlaneGeometry(w, h); g.translate(0, h / 2, 0); const k = new T.Mesh(g, m); k.frustumCulled = false; k.renderOrder = 15; k.cv = cv; k.g = cv.getContext('2d'); k.sobe = () => { t.needsUpdate = true; }; return k;
}
// ------------------------------------------------------------------ the picture: scene -> ink, bloom, light shafts, grade
const RT = new T.WebGLRenderTarget(W, H, { count: 2, samples: 4, depthTexture: new T.DepthTexture(W, H, T.UnsignedIntType), minFilter: T.LinearFilter, magFilter: T.LinearFilter });
const q1 = new T.WebGLRenderTarget(W / 4, H / 4, { depthBuffer: false }), q2 = q1.clone(), q3 = q1.clone();
const tela = new T.Mesh(new T.PlaneGeometry(2, 2)), camT = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), cenaT = new T.Scene(); cenaT.add(tela); tela.frustumCulled = false;
const passe = (frag, un) => new T.ShaderMaterial({ glslVersion: T.GLSL3, depthTest: false, depthWrite: false, uniforms: un, vertexShader: `out vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }`, fragmentShader: `precision highp float; in vec2 u; out vec4 o; ` + frag });
const pB = passe(`uniform sampler2D a; void main(){ vec4 s=texture(a,u); float l=dot(s.rgb,vec3(.3,.55,.15)); o=vec4(s.rgb*(smoothstep(.86,1.05,l)*.35+(1.-s.a)*.9),1.); }`, { a: { value: RT.textures[0] } });
const pG = passe(`uniform sampler2D a; uniform vec2 d; void main(){ vec4 s=texture(a,u)*.2; float w[5]=float[](.17,.13,.09,.05,.03); for(int i=0;i<5;i++){ vec2 k=d*(float(i)*1.7+1.2); s+=(texture(a,u+k)+texture(a,u-k))*w[i]*.88; } o=s; }`, { a: { value: null }, d: { value: new T.Vector2() } });
const pR = passe(`uniform sampler2D z,c; uniform vec2 s; void main(){ vec2 d=(s-u)/22.; vec2 p=u; float l=0.,w=1.; for(int i=0;i<22;i++){ float k=step(.99995,texture(z,p).r); float b=dot(texture(c,p).rgb,vec3(.33)); l+=k*smoothstep(.55,.95,b)*w; w*=.955; p+=d; } o=vec4(vec3(l/14.),1.); }`, { z: { value: RT.depthTexture }, c: { value: RT.textures[0] }, s: { value: new T.Vector2() } });
export const G = { tinta: 1, contraste: 1.06, sat: 1.08, brilho: .8, raios: .5, raiosCor: C('#fff0c8'), tom: C('#ffffff'), vinheta: .35, tintaCor: C('#1b1430'), borrao: 0, impacto: 0, foco: 0, focoZ: 10, cinza: 0 };
const pF = passe(`uniform sampler2D c,n,z,b,r,p; uniform vec2 px; uniform float near,far,tinta,con,sat,bri,rai,vin,imp,foco,focoZ,cz,semente; uniform vec3 rc,tom,tc;
float Z(vec2 q){ float d=texture(z,q).r*2.-1.; return 2.*near*far/(far+near-d*(far-near)); }
void main(){ vec2 q=u+(texture(p,u*vec2(1.7,3.)).rg-.5)*px*2.4; vec3 col=texture(c,q).rgb; float z0=Z(q); vec4 n0=texture(n,q);
 if(foco>0.){ float cf=clamp(abs(z0-focoZ)/focoZ*1.6-.35,0.,1.)*foco; vec3 s=col; float w=1.; for(int i=0;i<14;i++){ float a=float(i)*2.4,r=sqrt(float(i)+.6)*3.3*cf; vec2 k=q+vec2(cos(a),sin(a))*r*px; s+=texture(c,k).rgb; w+=1.; } col=s/w; }
 float gr=.8+.9*texture(p,u*vec2(5.,8.)).g; vec2 e=px*gr*1.15; vec2 D[4]=vec2[](vec2(e.x,0.),vec2(-e.x,0.),vec2(0.,e.y),vec2(0.,-e.y)); float dz=0.,dn=0.,pe=n0.a; for(int i=0;i<4;i++){ float zi=Z(q+D[i]); vec4 ni=texture(n,q+D[i]); dz+=max(0.,zi-z0); dn+=length(ni.xyz-n0.xyz); pe=max(pe,ni.a*step(zi,z0)); }
 float ln=smoothstep(.035,.10,dz/z0)*.95; ln=max(ln,smoothstep(.45,1.1,dn)*.62); ln*=pe*tinta*(1.-foco*clamp(abs(z0-focoZ)/focoZ-.2,0.,1.)); vec3 ink=mix(tc,col*.28,.55); col=mix(col,ink,clamp(ln,0.,.92));
 vec3 bl=texture(b,u).rgb; col+=bl*bri; col=mix(col,1.-(1.-col)*(1.-rc*min(texture(r,u).r,1.)*rai),1.);
 float l=dot(col,vec3(.3,.56,.14)); col=mix(vec3(l),col,sat*(1.-cz)); col=(col-.5)*con+.5; col*=tom; vec2 v=u-.5; col*=1.-vin*smoothstep(.25,.95,dot(v,v)*2.1); col+=(texture(p,u*vec2(2.1,3.7)).r-.5)*.028;
 if(imp>0.){ float g=smoothstep(.40,.46,l+(texture(p,u*2.).r-.5)*.25); g=imp>1.5?1.-g:g; col=vec3(g); } o=vec4(col,1.); }`, { c: { value: RT.textures[0] }, n: { value: RT.textures[1] }, z: { value: RT.depthTexture }, b: { value: q2.texture }, r: { value: q3.texture }, p: U.uPincel, px: { value: new T.Vector2(1 / W, 1 / H) }, near: { value: .1 }, far: { value: 100 }, tinta: { value: 1 }, con: { value: 1 }, sat: { value: 1 }, bri: { value: 1 }, rai: { value: 0 }, vin: { value: .3 }, imp: { value: 0 }, foco: { value: 0 }, focoZ: { value: 10 }, cz: { value: 0 }, semente: { value: 0 }, rc: { value: G.raiosCor }, tom: { value: G.tom }, tc: { value: G.tintaCor } });
const roda = (m, alvo) => { tela.material = m; gl.setRenderTarget(alvo); gl.render(cenaT, camT); };
const camL = new T.OrthographicCamera(-1, 1, 1, -1, 1, 400), vs = V3(0, 0, 0);
export const cam = new T.PerspectiveCamera(50, W / H, .15, 9000);
export function desenha(cena, foco) {                                       // foco: {c:[x,y,z], r: half size of the sunlit box}
  if (foco) { const c = V3(...foco.c), r = foco.r; camL.left = camL.bottom = -r; camL.right = camL.top = r; camL.near = 1; camL.far = r * 6; camL.position.copy(c).addScaledVector(U.uSol.value, r * 3); camL.up.set(0, 1, 0); camL.lookAt(c); camL.updateProjectionMatrix(); camL.updateMatrixWorld(); U.uSombraM.value.multiplyMatrices(camL.projectionMatrix, camL.matrixWorldInverse); U.uSombraE.value = 0; U.uModo.value = 1; const t = U.uSombraT.value; U.uSombraT.value = null; const v = ceu.visible; ceu.visible = false; gl.setRenderTarget(alvoSombra); gl.clear(); gl.render(cena, camL); U.uSombraT.value = t; ceu.visible = v; U.uModo.value = 0; U.uSombraE.value = 1; } else U.uSombraE.value = 0;
  cam.updateMatrixWorld(); gl.setRenderTarget(RT); gl.setClearColor(0, 1); gl.clear(); gl.render(cena, cam);
  roda(pB, q1); pG.uniforms.a.value = q1.texture; pG.uniforms.d.value.set(4 / W, 0); roda(pG, q2); pG.uniforms.a.value = q2.texture; pG.uniforms.d.value.set(0, 4 / H); roda(pG, q1); pG.uniforms.a.value = q1.texture; pG.uniforms.d.value.set(9 / W, 0); roda(pG, q3); pG.uniforms.a.value = q3.texture; pG.uniforms.d.value.set(0, 9 / H); roda(pG, q2);
  vs.copy(U.uSol.value).multiplyScalar(3000).add(cam.position).project(cam); const frente = V3(0, 0, -1).applyQuaternion(cam.quaternion).dot(U.uSol.value); const ra = frente > 0 ? G.raios * suave(frente * 2) : 0; if (ra > 0) { pR.uniforms.s.value.set(vs.x * .5 + .5, vs.y * .5 + .5); roda(pR, q3); }
  const u = pF.uniforms; u.near.value = cam.near; u.far.value = cam.far; u.tinta.value = G.tinta; u.con.value = G.contraste; u.sat.value = G.sat; u.bri.value = G.brilho; u.rai.value = ra; u.vin.value = G.vinheta; u.imp.value = G.impacto; u.foco.value = G.foco; u.focoZ.value = G.focoZ; u.cz.value = G.cinza; roda(pF, null);
}
