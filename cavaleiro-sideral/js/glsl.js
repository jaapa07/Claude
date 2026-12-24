// Pedaços de shader usados por tudo que existe no mundo: ruído, luz de anime, atmosfera e a "onda de vida".
import * as T from 'three';

// uniformes globais (mesmos objetos em todos os materiais)
export const G = {
  uTime: { value: 0 },
  uSun: { value: new T.Vector3() },
  uSunCol: { value: new T.Color(1.42, 1.08, .80) },
  uHero: { value: new T.Vector3() },
  uWind: { value: 1 },
};

// atmosfera de um planeta; cada planeta tem a sua, e o herói usa uma cópia da atual
export const newAir = () => ({
  uPc: { value: new T.Vector3() }, uPr: { value: 0 }, uAh: { value: 1 }, uAk: { value: 0 },
  uAcol: { value: new T.Color() }, uAset: { value: new T.Color() },
  uDay: { value: new T.Color(.3, .34, .42) }, uNight: { value: new T.Color(.08, .11, .16) },
  uStar: { value: new T.Vector3(0, 1, 0) }, uWave: { value: 9 },
});
export function copyAir(to, from) {
  for (const k in to) { const v = from[k].value; if (v.isColor || v.isVector3) to[k].value.copy(v); else to[k].value = v; }
}

export const NOISE = /* glsl */`
float hash13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vnoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(hash13(i),hash13(i+vec3(1,0,0)),f.x),mix(hash13(i+vec3(0,1,0)),hash13(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash13(i+vec3(0,0,1)),hash13(i+vec3(1,0,1)),f.x),mix(hash13(i+vec3(0,1,1)),hash13(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vnoise(p);p=p*2.03+7.1;a*=.5;}return s;}
`;

export const AIR = /* glsl */`
uniform vec3 uSun,uSunCol,uPc,uAcol,uAset,uDay,uNight,uStar;
uniform float uPr,uAh,uAk,uTime,uWave;
// rgb = luz espalhada, a = transmitância
vec4 air(vec3 ro,vec3 rd,float tmax,float k){
  if(uPr<1.||k<=0.)return vec4(0,0,0,1);
  vec3 oc=ro-uPc;float b=dot(oc,rd),R=uPr+uAh,h=b*b-dot(oc,oc)+R*R;
  if(h<0.)return vec4(0,0,0,1);
  h=sqrt(h);float t0=max(-b-h,0.),t1=min(-b+h,tmax);
  if(t1<=t0)return vec4(0,0,0,1);
  vec3 S=normalize(uSun-uPc);float dt=(t1-t0)/float(AIR_STEPS),od=0.;vec3 L=vec3(0);
  for(int i=0;i<AIR_STEPS;i++){
    vec3 p=oc+rd*(t0+(float(i)+.5)*dt);float r=length(p),e=dot(p/r,S);
    float d=exp(-max(r-uPr,0.)/(uAh*.30))*(1.-smoothstep(uAh*.75,uAh,r-uPr))*k*dt;
    vec3 c=mix(uAset,uAcol,smoothstep(-.12,.42,e))*smoothstep(-.34,.22,e)+uNight*.35;
    L+=c*d*exp(-od);od+=d;
  }
  float g=max(dot(rd,S),0.);
  L*=1.+uAset*(pow(g,6.)*.9+pow(g,40.)*1.6);
  return vec4(L*(.62+.38*min(uSunCol.g*.8,1.5)),exp(-od));
}
float lifeAt(vec3 up){return smoothstep(0.,.10,uWave-acos(clamp(dot(up,uStar),-1.,1.)));}
vec3 faded(vec3 c,float l){return mix(vec3(dot(c,vec3(.35,.5,.15)))*vec3(.60,.70,.78)*.72,c,l);}
vec3 waveGlow(vec3 up){float a=uWave-acos(clamp(dot(up,uStar),-1.,1.));return uWave>3.4?vec3(0):vec3(2.6,1.7,.7)*exp(-abs(a)*26.);}
`;

export const LIGHT = /* glsl */`
vec3 shade(vec3 alb,vec3 N,vec3 P,float sh){
  vec3 S=normalize(uSun-P),up=N;float el=1.,day=1.;
  if(uPr>1.){up=normalize(P-uPc);el=dot(up,S);day=smoothstep(-.16,.10,el);}
  float lit=smoothstep(-.03,.24,dot(N,S))*day*sh;
  vec3 warm=mix(vec3(1.,.52,.28),vec3(1.),smoothstep(-.02,.36,el));
  vec3 amb=mix(uNight,uDay,smoothstep(-.30,.30,el))*(.68+.32*dot(N,up));
  // luz que vaza na passagem para a sombra e rebate do chão: dão volume e cor às sombras
  float band=lit*(1.-lit)*4.;vec3 bounce=uDay*uSunCol*max(-dot(N,up),0.)*.30*day;
  return alb*(amb+bounce+uSunCol*(warm*lit*1.06+vec3(.20,.055,.02)*band*day));
}
`;

const VERT = (o) => /* glsl */`
#define AIR_STEPS 5
#include <common>
#include <shadowmap_pars_vertex>
#include <skinning_pars_vertex>
varying vec3 vW,vN,vL;varying vec4 vAir;varying vec2 vUv;
#ifdef USE_COLOR
varying vec3 vC;
#endif
${NOISE}${AIR}
uniform vec3 uHero;uniform float uWind;
${o.vpars || ''}
void main(){
  vec3 transformed=position;vec3 objectNormal=normal;vUv=uv;vL=position;
  #ifdef USE_COLOR
  vC=color.rgb;
  #endif
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <skinning_vertex>
  ${o.vlocal || ''}
  vec4 worldPosition=vec4(transformed,1.);
  #ifdef USE_INSTANCING
  worldPosition=instanceMatrix*worldPosition;objectNormal=mat3(instanceMatrix)*objectNormal;
  #endif
  worldPosition=modelMatrix*worldPosition;
  vec3 nW=normalize(mat3(modelMatrix)*objectNormal);
  ${o.vworld || ''}
  vW=worldPosition.xyz;vN=nW;
  vec3 transformedNormal=(viewMatrix*vec4(nW,0.)).xyz;
  #include <shadowmap_vertex>
  vec3 rd=vW-cameraPosition;float dl=length(rd);
  vAir=air(cameraPosition,rd/dl,dl,uAk);
  gl_Position=projectionMatrix*viewMatrix*worldPosition;
}`;

const FRAG = (o) => /* glsl */`
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
#define AIR_STEPS 5
varying vec3 vW,vN,vL;varying vec4 vAir;varying vec2 vUv;
#ifdef USE_COLOR
varying vec3 vC;
#endif
${NOISE}${AIR}${LIGHT}
uniform vec3 uHero;
${o.fpars || ''}
void main(){
  vec3 N=normalize(vN);
  ${o.doubleN ? 'if(!gl_FrontFacing)N=-N;' : ''}
  vec3 V=normalize(cameraPosition-vW);vec3 up=uPr>1.?normalize(vW-uPc):vec3(0,1,0);
  float alpha=1.;vec3 alb=vec3(.8),emi=vec3(0);float life=uPr>1.?lifeAt(up):1.;
  #ifdef USE_COLOR
  alb=vC;
  #endif
  ${o.frag || ''}
  float sh=getShadowMask(),ao=1.;
  ${o.nolife ? '' : `{vec3 hd=vW-uHero;float hv=dot(hd,up),q=dot(hd,hd)-hv*hv;ao=1.-.55*exp(-q*2.6)*smoothstep(-1.6,0.,hv)*(1.-smoothstep(.1,.5,hv));}`}
  ${o.nolife || o.grain === false ? '' : `{float gd=1.-smoothstep(9.,34.,distance(vW,cameraPosition));if(gd>0.){vec3 gp=vW-uPc;float g1=vnoise(gp*5.5),g2=vnoise(gp*23.);alb*=1.+((g1-.5)*.20+(g2-.5)*.22)*gd;}}`}
  ${o.nolife ? '' : 'alb=faded(alb,life);emi+=waveGlow(up)*(.35+alb);'}
  vec3 col=shade(alb,N,vW,sh)*ao+emi;
  ${o.post || ''}
  col=col*vAir.a+vAir.rgb;
  gl_FragColor=vec4(col,alpha);
}`;

// Material padrão do jogo. air = atmosfera a que ele pertence.
export function toon(air, o = {}) {
  return new T.ShaderMaterial({
    vertexShader: VERT(o), fragmentShader: FRAG(o), lights: true,
    uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.lights), ...G, ...air, ...(o.uniforms || {}) },
    vertexColors: !!o.color, side: o.side ?? T.FrontSide, transparent: !!o.transparent, defines: o.defines || {},
    depthWrite: o.depthWrite ?? true,
  });
}

// Tijolos de cantaria projetados pelo eixo dominante, em coordenadas locais da construção
export const BRICK = /* glsl */`
float bricks(vec3 p,vec3 n,float s,out float id){
  vec3 a=abs(n);vec2 q=a.y>.6?p.xz:(a.x>a.z?p.zy:p.xy);q/=vec2(s*2.,s);
  float row=floor(q.y);q.x+=.5*mod(row,2.);vec2 c=floor(q),f=fract(q);id=hash13(vec3(c,3.));
  vec2 e=min(f,1.-f)*vec2(2.,1.);float w=min(e.x,e.y);
  return smoothstep(.03,.10,w);
}`;
