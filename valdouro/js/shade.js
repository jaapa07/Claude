// Uniformes compartilhados e ajustes de sombreamento comuns a todos os materiais do mundo.
import * as THREE from 'three';
const C=h=>new THREE.Color(h);
export const U={uTime:{value:0},uSunDir:{value:new THREE.Vector3(0,1,0)},uSunCol:{value:C('#fff')},uFogCol:{value:C('#bcd')},uFogSun:{value:C('#fec')},uFogDen:{value:.0011},uZen:{value:C('#38d')},uAmb:{value:C('#89a')},
  uWind:{value:new THREE.Vector3(.8,.3,1)},uPl:{value:new THREE.Vector3()},uHgt:{value:null},uNrm:{value:null},uSpl1:{value:null},uSpl2:{value:null},uNoise:{value:null},uNight:{value:0},uSize:{value:1536},uCam:{value:new THREE.Vector3()},uWet:{value:0}};
// luz difusa com transição mais curta, com cara de animação pintada
for(const k of['lights_lambert_pars_fragment','lights_physical_pars_fragment']){THREE.ShaderChunk[k]=THREE.ShaderChunk[k].replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );','float dotNL = smoothstep( -0.06, 0.62, dot( geometryNormal, directLight.direction ) );')}
export const FOG=`
uniform vec3 uFogCol,uFogSun,uSunDir;uniform float uFogDen;
vec3 aerial(vec3 c,vec3 wp){vec3 w=wp-cameraPosition;float d=length(w);vec3 r=w/max(d,.001);
 float h=exp(-max(max(wp.y,cameraPosition.y)*.35+wp.y*.65,0.)*.0052);float f=1.-exp(-pow(d*uFogDen*mix(.42,1.25,h),1.28));
 float s=pow(max(dot(r,uSunDir),0.),7.);return mix(c,mix(uFogCol,uFogSun,s*.75),clamp(f,0.,1.));}`;
export const NOISE=`uniform sampler2D uNoise;`;
export const HEIGHT=`
uniform highp sampler2D uHgt;uniform float uSize;
float hAt(vec2 p){vec2 q=(p/uSize+.5)*1024.-.5;ivec2 i=ivec2(floor(q));vec2 f=q-vec2(i);ivec2 m=ivec2(1023);
 float a=texelFetch(uHgt,clamp(i,ivec2(0),m),0).r,b=texelFetch(uHgt,clamp(i+ivec2(1,0),ivec2(0),m),0).r,c=texelFetch(uHgt,clamp(i+ivec2(0,1),ivec2(0),m),0).r,d=texelFetch(uHgt,clamp(i+ivec2(1,1),ivec2(0),m),0).r;
 return f.x+f.y<1.?a+(b-a)*f.x+(c-a)*f.y:d+(c-d)*(1.-f.x)+(b-d)*(1.-f.y);}`;
// cor do chão, usada pelo terreno e pela grama para as duas casarem
export const GROUND=`
uniform sampler2D uSpl1,uSpl2;
vec3 sr(float r,float g,float b){return pow(vec3(r,g,b),vec3(2.2));}
vec3 meadow(vec2 p,vec3 s1,vec3 s2,out vec3 tip){
 float n1=texture2D(uNoise,p*.0021).r,n2=texture2D(uNoise,p*.013+.3).r,n3=texture2D(uNoise,p*.06).b;
 vec3 g=mix(sr(.40,.54,.25),sr(.58,.67,.33),smoothstep(.3,.7,n1));g=mix(g,sr(.33,.48,.27),smoothstep(.50,.72,n2)*.75);g=mix(g,sr(.68,.70,.38),smoothstep(.58,.8,n3)*.35);tip=g*1.22+vec3(.035,.035,.004);
 vec3 a=mix(sr(.70,.33,.13),sr(.82,.52,.19),n2);a=mix(a,sr(.50,.24,.13),smoothstep(.55,.8,n3)*.6);g=mix(g,a,s1.g);tip=mix(tip,mix(sr(.86,.42,.16),sr(.95,.68,.27),n2),s1.g);
 vec3 o=mix(sr(.72,.60,.24),sr(.86,.73,.34),n2);g=mix(g,o,s2.g);tip=mix(tip,sr(.96,.84,.46),s2.g);
 vec3 l=mix(sr(.36,.50,.25),sr(.46,.42,.44),smoothstep(.4,.62,n2));g=mix(g,l,s2.r);tip=mix(tip,mix(sr(.52,.62,.32),sr(.66,.46,.86),smoothstep(.34,.56,n2)),s2.r);
 float f=s2.b*(1.-s1.g*.6);g=mix(g,g*sr(.72,.80,.70),f);return g;}`;
const VW=`vec4 wq_=vec4(transformed,1.);
#ifdef USE_INSTANCING
 wq_=instanceMatrix*wq_;
#endif
 vWP=(modelMatrix*wq_).xyz;`;
// aplica névoa atmosférica e permite trechos extras
export function stylize(m,o={}){
  m.fog=false;m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,o.uniforms||{});
    s.vertexShader='varying vec3 vWP;\n'+(o.vPars||'')+'\n'+s.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\n'+(o.noWP?'':VW)+(o.vEnd||''));
    s.fragmentShader='varying vec3 vWP;\nuniform float uTime,uNight;uniform vec3 uSunCol,uAmb;\n'+FOG+NOISE+(o.fPars||'')+'\n'+s.fragmentShader.replace('#include <opaque_fragment>',(o.fPre||'')+'\n#include <opaque_fragment>').replace('#include <fog_fragment>',(o.fEnd||'')+'\ngl_FragColor.rgb=aerial(gl_FragColor.rgb,vWP);');
    if(o.vBegin)s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',o.vBegin);
    if(o.vNormal)s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>',o.vNormal);
    if(o.color)s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+o.color);
    if(o.normal)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+o.normal);
    if(o.patch)o.patch(s);m.userData.shader=s};
  m.customProgramCacheKey=()=>o.key||'st';return m}
// sombra para malhas com vértice deslocado
export function depthMat(o){const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:o.side??THREE.DoubleSide,alphaTest:o.alphaTest||0,map:o.map||null});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,o.uniforms||{});s.vertexShader=(o.vPars||'')+'\n'+s.vertexShader.replace('#include <begin_vertex>',o.vBegin||'#include <begin_vertex>')};m.customProgramCacheKey=()=>'d'+(o.key||'');return m}
