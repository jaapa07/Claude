import * as THREE from 'three';
import {U,NOISE} from './shade.js';import {ss,lerp} from './util.js';
//   hora  zênite    horizonte  sol      força  brilho-sol  céu-amb  chão-amb  amb
const K=[[0,'#0a1638','#22406e','#8fb0ff',.95,'#3a5a92','#3f62b0','#232c4a',1.25],[4.6,'#101f48','#3a4a7e','#8fb0ff',.7,'#6a6a9a','#4a66ac','#262e4c',1.25],[6.1,'#33569c','#f2a98a','#ffa468',1.9,'#ffc58a','#8f9fd0','#6a5654',1.7],[7.6,'#3677c8','#f0d6b8','#ffd49a',3.5,'#ffe2b0','#a6c4ea','#7c7458',1.85],[10,'#2b7ad6','#bfe2f5','#fff0d2',4.1,'#fff3d6','#a9d0f5','#7f8658',1.95],[14,'#2a78d6','#c2e4f5','#fff2d8',4.1,'#fff3d6','#a9d0f5','#7f8658',1.95],[16.6,'#3473c4','#f0dcb6','#ffdca0',3.7,'#ffe3a8','#a9c2e6','#82724e',1.85],[18.2,'#3a5a9e','#ffb27c','#ff9e58',2.6,'#ffc27a','#9a94c4','#6f5450',1.7],[19.3,'#243a76','#d8787a','#ff7a4c',1.1,'#ff9a72','#6e74b4','#42385a',1.45],[20.4,'#0f1e48','#3c4a80','#8fb0ff',.75,'#5a6296','#4560ac','#262c4c',1.25],[24,'#0a1638','#22406e','#8fb0ff',.95,'#3a5a92','#3f62b0','#232c4a',1.25]].map(r=>r.map(v=>typeof v==='string'?new THREE.Color(v):v));
export class Sky{
  constructor(scene){
    this.scene=scene;this.hour=7.7;this.sun=new THREE.DirectionalLight('#fff',3);this.sun.castShadow=true;const s=this.sun.shadow;s.mapSize.set(2048,2048);s.camera.near=1;s.camera.far=420;s.bias=-.0006;s.normalBias=.06;s.radius=2.2;scene.add(this.sun,this.sun.target);
    this.hemi=new THREE.HemisphereLight('#fff','#888',1);scene.add(this.hemi);this.range=62;this.dir=new THREE.Vector3();this.lightDir=new THREE.Vector3();
    this.u={uHor:{value:new THREE.Color()},uStar:{value:0},uMoon:{value:new THREE.Vector3()},uCov:{value:.5},uTrue:{value:new THREE.Vector3()},uLite:{value:new THREE.Color()}};
    const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{...U,...this.u},vertexShader:`varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
      fragmentShader:NOISE+`varying vec3 vD;uniform vec3 uZen,uHor,uTrue,uMoon,uFogSun,uSunCol,uLite,uAmb;uniform float uTime,uStar,uCov;
 float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float fb(vec2 p){return texture2D(uNoise,p).r*.56+texture2D(uNoise,p*2.3+.17).r*.28+texture2D(uNoise,p*5.7+.51).b*.16;}
 float nl(vec2 p,float l){return textureLod(uNoise,p,l).r;}
 float bil(vec2 p){float t=uTime*.00035;float a=nl(vec2(p.x*.5+t,p.y*.62),0.),b=nl(vec2(p.x*1.5+t*1.6,p.y*1.7+.3),0.),c=nl(vec2(p.x*4.,p.y*4.4),1.);return a*.5+(1.-abs(b*2.-1.)*1.3)*.33+(1.-abs(c*2.-1.)*1.3)*.15;}
 float prf(float az){float t=uTime*.00035;float a=0.,b=0.;for(int i=-2;i<3;i++){float o=float(i)*.018;a+=nl(vec2(az*.25+t+o,.13+o),2.);b+=nl(vec2(az*.75+t*1.4+o*.7,.71+o),2.);}a*=.2;b*=.2;return smoothstep(.42,.70,a)*.12+smoothstep(.44,.72,b)*.075;}
 void main(){vec3 d=normalize(vD);float y=d.y;float t=clamp(y,0.,1.);vec3 c=mix(uHor,uZen,1.-exp(-t*3.1));c=mix(c,mix(uHor,uZen,.35),smoothstep(0.,-.4,y));
  float sd=max(dot(d,uTrue),0.);float up=smoothstep(-.14,.06,uTrue.y);c+=uFogSun*(pow(sd,5.)*.16+pow(sd,40.)*.34)*up*(1.-t*.4);
  float md=dot(d,uMoon);
  vec3 g=d*190.;vec3 gi=floor(g);float hs=h3(gi);float st=step(.9972,hs)*smoothstep(.62,.0,length(fract(g)-.5));st*=.5+.5*sin(uTime*(1.+hs*3.)+hs*90.);float mw=pow(texture2D(uNoise,vec2(d.x*.5+d.z*.3,d.y*.6-d.x*.2)).r,3.)*smoothstep(.5,.0,abs(d.x*.6+d.y*.5-d.z*.25));c+=(vec3(st)*1.8+vec3(.30,.34,.62)*mw*.5)*uStar*smoothstep(0.,.25,y);
  vec3 lit=mix(uHor*1.02+uSunCol*.16,uLite,.6),shd=mix(uHor*.72+uZen*.20,uAmb*.42,.3);
  // nuvens altas
  if(y>.015){vec2 p=d.xz/(y+.16)*.115+vec2(uTime*.0011,uTime*.0004);float k=texture2D(uNoise,p*.8).r*.62+texture2D(uNoise,p*2.1+.17).r*.27+texture2D(uNoise,p*4.6+.51).r*.11;float a=smoothstep(uCov+.03,uCov+.26,k);vec2 ld=normalize(uTrue.xz+.001)*.02;float k2=texture2D(uNoise,(p+ld)*.8).r*.62+texture2D(uNoise,(p+ld)*2.1+.17).r*.27+.055;float l=clamp(.70+(k-k2)*4.,0.,1.15);vec3 cc=mix(shd,lit,l)+uFogSun*pow(sd,9.)*.5*(1.-a*.6)*up;c=mix(c,cc,a*.8*smoothstep(.04,.30,y));}
  {float az=atan(d.x,-d.z)*.6366;float el=max(y,0.);float pr=prf(az);float b0=bil(vec2(az,el));float k=pr*1.1-el*1.15+(b0-.5)*(.16+pr*1.9)*smoothstep(0.,.07,pr);float a=smoothstep(.0,.030,k)*smoothstep(-.02,.012,y);if(a>.001){
   vec2 ld=vec2(sign(uTrue.x*-d.z+uTrue.z*d.x)*.05,.055);float l=clamp(.50+(b0-bil(vec2(az,el)+ld))*4.2+(el-.05)*1.3,0.,1.12);float rim=smoothstep(.06,.0,k);vec3 cc=mix(shd,lit,l)+uFogSun*rim*pow(sd,4.)*.7*up;cc=mix(uHor,cc,smoothstep(-.03,.15,el)*.7+.2);c=mix(c,cc,a*.96);}}
  float disc=smoothstep(.99955,.99972,dot(d,uTrue));c+=uSunCol*disc*9.*up;
  float mm=smoothstep(.99935,.99952,md);if(mm>0.){float cr=texture2D(uNoise,d.xy*9.).r;c=mix(c,vec3(1.5,1.55,1.75)*(.72+.42*cr),mm*uStar);}c+=vec3(.35,.45,.8)*pow(max(md,0.),160.)*uStar*.7;
  gl_FragColor=vec4(c,1.);}`});
    this.dome=new THREE.Mesh(new THREE.IcosahedronGeometry(1,4),m);this.dome.frustumCulled=false;this.dome.renderOrder=900;this.dome.layers.enable(1);scene.add(this.dome);this.set(this.hour)}
  set(h){this.hour=h=(h%24+24)%24;let i=0;while(i<K.length-2&&h>=K[i+1][0])i++;const a=K[i],b=K[i+1],t=(h-a[0])/(b[0]-a[0]),mix=(k,o)=>typeof a[k]==='number'?lerp(a[k],b[k],t):o.copy(a[k]).lerp(b[k],t);
    const g=(h-6)/12*Math.PI,s=this.dir.set(Math.cos(g),Math.sin(g)*.92,.44).normalize();this.u.uTrue.value.copy(s);this.u.uMoon.value.set(-Math.cos(g)*.8,Math.max(.25,-Math.sin(g))*.8,-.42).normalize();
    const day=s.y>.02;this.lightDir.copy(day?s:this.u.uMoon.value);const edge=ss(0,.10,Math.abs(s.y-.02));
    mix(1,U.uZen.value);mix(2,this.u.uHor.value);U.uFogCol.value.copy(this.u.uHor.value).lerp(U.uZen.value,.14);mix(5,U.uFogSun.value);mix(3,this.sun.color);this.sun.intensity=mix(4)*edge;U.uSunCol.value.copy(this.sun.color).multiplyScalar(this.sun.intensity*.28);U.uSunDir.value.copy(this.lightDir);
    mix(6,this.hemi.color);mix(7,this.hemi.groundColor);this.hemi.intensity=mix(8);U.uAmb.value.copy(this.hemi.color).multiplyScalar(this.hemi.intensity*.5);
    this.night=1-ss(5.2,6.4,h)*(1-ss(18.7,20,h));U.uNight.value=this.night;this.u.uStar.value=1-ss(4.8,6,h)*(1-ss(19.2,20.6,h));this.u.uLite.value.copy(this.sun.color).multiplyScalar(.30+.26*Math.min(this.sun.intensity,3.5)).lerp(this.hemi.color,.18);U.uFogDen.value=lerp(.00098,.0015,this.night)}
  follow(p,cam){const r=this.range,s=this.sun,c=s.shadow.camera;if(c.right!==r){c.left=c.bottom=-r;c.right=c.top=r;c.updateProjectionMatrix()}
    // centro travado em texels para a sombra não tremer
    const tx=2*r/s.shadow.mapSize.x,L=this.lightDir,rt=_r.set(L.z,0,-L.x).normalize(),up=_u.crossVectors(L,rt);const a=Math.round(p.dot(rt)/tx)*tx,b=Math.round(p.dot(up)/tx)*tx,d=p.dot(L);
    s.target.position.set(0,0,0).addScaledVector(rt,a).addScaledVector(up,b).addScaledVector(L,d);s.position.copy(s.target.position).addScaledVector(L,210);s.target.updateMatrixWorld();this.dome.position.copy(cam)}
}
const _r=new THREE.Vector3(),_u=new THREE.Vector3();
