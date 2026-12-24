// Grama e flores: um campo de tufos que acompanha a câmera, posicionado inteiro na GPU.
import * as THREE from 'three';
import {U,stylize,GROUND,HEIGHT,NOISE} from './shade.js';import {rng} from './util.js';import {lavender,snow,heightAt} from './world.js';
function tuft(blades,segs,r0,w0,h0,seed){const R=rng(seed),P=[],N=[],T=[],I=[];let v=0;
  for(let b=0;b<blades;b++){const a=R()*6.283,rr=Math.sqrt(R())*r0,x=Math.cos(a)*rr,z=Math.sin(a)*rr,f=R()*6.283,cx=Math.cos(f),cz=Math.sin(f),h=h0*(.6+R()*.7),w=w0*(.8+R()*.5),ln=.12+R()*.34,ld=R()*6.283,lx=Math.cos(ld)*ln*h,lz=Math.sin(ld)*ln*h;
    for(let s=0;s<=segs;s++){const t=s/segs,ww=w*(1-t*t*.55)*(s===segs?0:1),y=h*t,k=t*t;const px=x+lx*k,pz=z+lz*k;if(s===segs){P.push(px,y,pz);N.push(0,1,0);T.push(t,R());v++}else{P.push(px-cx*ww,y,pz-cz*ww,px+cx*ww,y,pz+cz*ww);N.push(0,1,0,0,1,0);const q=R();T.push(t,q,t,q);v+=2}
      if(s>0){const o=v-(s===segs?3:4);if(s===segs)I.push(o,o+1,o+2);else I.push(o,o+1,o+2,o+2,o+1,o+3)}}}
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('aT',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);return g}
function flower(kind){const P=[],N=[],T=[],I=[];const add=(p,t)=>{P.push(...p);N.push(0,1,0);T.push(...t);return P.length/3-1};
  if(kind==='lav'){for(let s=0;s<3;s++){const a=s*2.1+.4,x=Math.cos(a)*.13,z=Math.sin(a)*.13,h=.5+s*.09;const i=add([x-.008,0,z],[0,0]);add([x+.008,0,z],[0,0]);add([x,h,z],[.6,0]);I.push(i,i+1,i+2);
      for(let k=0;k<5;k++){const y=h*.55+k*.052,w=.026*(1-k*.15);for(const[q,r]of[[1,0],[0,1]]){const j=add([x-w*q,y,z-w*r],[.8,1]);add([x+w*q,y,z+w*r],[.8,1]);add([x,y+.075,z],[1,1]);I.push(j,j+1,j+2)}}}}
  else{for(let s=0;s<2;s++){const a=s*3+.5,x=Math.cos(a)*.16*s,z=Math.sin(a)*.16*s,h=.34+s*.1;const i=add([x-.008,0,z],[0,0]);add([x+.008,0,z],[0,0]);add([x,h,z],[.6,0]);I.push(i,i+1,i+2);const c=add([x,h,z],[1,2]);for(let k=0;k<5;k++){const b=k*1.2566,b2=b+.5,b3=b-.5,r=.062;const j=add([x+Math.cos(b3)*r*.62,h+.02,z+Math.sin(b3)*r*.62],[1,1]);add([x+Math.cos(b)*r*1.15,h+.035,z+Math.sin(b)*r*1.15],[1,1]);add([x+Math.cos(b2)*r*.62,h+.02,z+Math.sin(b2)*r*.62],[1,1]);I.push(c,j,j+1,c,j+1,j+2)}}}
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('aT',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);return g}
const PARS=`attribute vec2 aT;uniform float uTime;uniform vec2 uC;uniform vec3 uGr,uPl,uWind;varying vec3 vCol;varying float vTip;`+NOISE+HEIGHT+GROUND+`
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}`;
// uGr = (lado da grade, espaçamento, raio)
const place=(den,scl)=>`#include <begin_vertex>
 float gi=float(gl_InstanceID);vec2 cell=vec2(mod(gi,uGr.x),floor(gi/uGr.x))-uGr.x*.5;vec2 wc=floor(uC/uGr.y)+cell;vec2 rn=vec2(h1(wc),h1(wc+57.3));vec2 wp=(wc+rn)*uGr.y;
 float r3=h1(wc+13.7);vec2 u=wp/uSize+.5;vec3 s1=texture2D(uSpl1,u).rgb,s2=texture2D(uSpl2,u).rgb;float hh=hAt(wp);float sl=length(vec2(hAt(wp+vec2(1.2,0.))-hh,hAt(wp+vec2(0.,1.2))-hh))/1.2;
 float n0=texture2D(uNoise,wp*.017).r,n4=texture2D(uNoise,wp*.055).b;float dc=distance(wp,uPl.xz);
 ${den}
 float edge=1.-smoothstep(uGr.z*.72,uGr.z,distance(wp,uC));k*=edge;
 float sz=${scl}*(step(.02,k))*clamp(k*1.4,0.,1.);float a0=r3*6.283;mat2 R=mat2(cos(a0),sin(a0),-sin(a0),cos(a0));transformed.xz=R*transformed.xz;transformed*=sz;
 float t2=aT.x*aT.x;float wv=texture2D(uNoise,wp*.012-uWind.xy*uTime*.055).r;float gust=smoothstep(.38,.72,wv);vec2 bend=uWind.xy*(gust*.55+.10*sin(uTime*2.6+wp.x*.7+wp.y*.5+r3*4.))*uWind.z;
 vec2 aw=wp-uPl.xz;float pd=length(aw);float py=abs(hh-uPl.y);float push=(1.-smoothstep(.25,1.15,pd))*(1.-smoothstep(.8,1.6,py));bend=mix(bend,normalize(aw+.001)*.95,push);
 float H=transformed.y;transformed.xz+=bend*t2*H*.95;transformed.y-=dot(bend,bend)*t2*H*.33;
 transformed+=vec3(wp.x,hh-.04,wp.y);vec3 tip;vec3 g0=meadow(wp,s1,s2,tip);`;
export class Grass{
  constructor(scene,q){this.m=[];this.scene=scene;
    const mk=(geo,side,sp,rad,key,den,scl,col,tint)=>{const u={uC:{value:new THREE.Vector2()},uGr:{value:new THREE.Vector3(side,sp,rad)}};geo.instanceCount=side*side;
      const m=stylize(new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),{key:'g'+key,uniforms:u,vPars:PARS,vBegin:place(den,scl)+col,noWP:false,fPars:'varying vec3 vCol;varying float vTip;',color:'diffuseColor.rgb=vCol;',
        patch:s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);vec3 nonPerturbedNormal=normal;').replace('#include <opaque_fragment>',`vec3 vd=normalize(vWP-cameraPosition);outgoingLight+=vCol*uSunCol*pow(max(dot(vd,uSunDir),0.),3.)*vTip*.55;
#include <opaque_fragment>`)}});
      const o=new THREE.Mesh(geo,m);o.frustumCulled=false;o.receiveShadow=true;o.userData={u,rad,key,fw:tint};scene.add(o);this.m.push(o);return o};
    const base=`float k=smoothstep(.42,.12,s1.r)*(1.-smoothstep(.62,.80,sl))*smoothstep(2.4,3.6,hh)*(1.-smoothstep(.35,.6,s1.b));k*=mix(.62,1.,smoothstep(.30,.55,n0))*(1.-s2.b*.25);k*=step(.0,k);`;
    const c1=`vTip=aT.x;vCol=mix(g0*.62,tip,pow(aT.x,.85))*(.90+.2*aT.y);`;
    if(q.grass>0){mk(tuft(7,3,.20,.017,.44,3),q.grass,q.gsp,q.grass*q.gsp*.5,'a',base,'(.72+.55*n4+.35*s2.g+.18*r3)',c1,.62);
      if(q.far>0)mk(tuft(5,1,.62,.055,.55,9),q.far,q.fsp,q.far*q.fsp*.5,'b',base+`k*=smoothstep(uGr.z*.16,uGr.z*.30,distance(wp,uPl.xz));`,'(.80+.45*n4+.3*s2.g)',c1,.55);
      mk(flower('lav'),q.lav,.62,q.lav*.31,'l',base+`k*=smoothstep(.3,.7,s2.r)*step(.18,r3)*smoothstep(.33,.5,n0);`,'(.70+.42*n4+.2*r3)',`vTip=aT.x;vCol=aT.y>.5?mix(sr(.52,.34,.78),sr(.80,.62,.97),aT.x*r3+.2):sr(.38,.52,.28);`,.5);
      mk(flower('m'),q.flw,1.15,q.flw*.575,'f',base+`float ph=texture2D(uNoise,wp*.024+.6).r;k*=smoothstep(.50,.60,ph)*step(.45,r3)*(1.-s2.g)*(1.-s2.b*.6);`,'(.72+.4*n4)',`vTip=aT.x*.5;float hu=texture2D(uNoise,wp*.009+.2).r+rn.x*.16;vec3 pc=hu<.46?sr(.98,.96,.90):hu<.54?sr(1.,.82,.30):hu<.62?sr(.93,.40,.38):sr(.62,.66,1.);vCol=aT.y>1.5?sr(1.,.78,.25):aT.y>.5?pc:sr(.36,.54,.26);`,.5)}}
  // desliga o que não aparece no lugar onde a câmera está
  seen(x,z,r,f){for(const k of[0,.35,.7,1])for(let a=0;a<(k?8:1);a++)if(f(x+Math.cos(a*.785)*r*k,z+Math.sin(a*.785)*r*k))return true;return false}
  update(cam,dir){if((this.n=(this.n||0)-1)<0){this.n=20;for(const o of this.m){const d=o.userData,l=Math.hypot(dir.x,dir.z)||1,x=cam.x+dir.x/l*d.rad*d.fw,z=cam.z+dir.z/l*d.rad*d.fw;o.visible=this.seen(x,z,d.rad,d.key==='l'?(a,b)=>lavender(a,b)>.28:(a,b)=>snow(a,b)<.6&&heightAt(a,b)>2.2)&&cam.y-heightAt(cam.x,cam.z)<d.rad*1.6}}
    for(const o of this.m){const d=o.userData,l=Math.hypot(dir.x,dir.z)||1;d.u.uC.value.set(cam.x+dir.x/l*d.rad*d.fw,cam.z+dir.z/l*d.rad*d.fw)}}
}
