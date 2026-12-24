import * as THREE from 'three';
import {W} from './world.js';import {stylize,GROUND} from './shade.js';
const N=1024,CH=16,Q=64,CELL=1.5; // 16x16 blocos de 64 células
export class Terrain{
  constructor(scene){
    this.g=new THREE.Group();scene.add(this.g);this.chunks=[];this.idx={};
    this.mat=stylize(new THREE.MeshLambertMaterial(),{key:'terreno',fPars:`uniform sampler2D uNrm;uniform float uSize;varying vec2 vUv2;vec4 gNr;float gRock,gSnow;`+GROUND,
      vPars:'varying vec2 vUv2;uniform float uSize;',vEnd:'vUv2=vWP.xz/uSize+.5;',
      color:`
 gNr=texture2D(uNrm,vUv2);vec3 wn=normalize(gNr.xyz*2.-1.);vec3 s1=texture2D(uSpl1,vUv2).rgb,s2=texture2D(uSpl2,vUv2).rgb;float dist=length(vWP-cameraPosition);
 vec4 na=texture2D(uNoise,vWP.xz*.11);vec4 nb=texture2D(uNoise,vWP.xz*.027+.4);
 vec3 tip;vec3 g=meadow(vWP.xz,s1,s2,tip);g=mix(g,tip,.22+.3*smoothstep(25.,120.,dist));g*=.86+.28*na.b;
 // rocha: três projeções com estratos
 vec3 bw=pow(abs(wn),vec3(4.));bw/=bw.x+bw.y+bw.z;vec3 q=vWP*.052;
 vec3 r1=texture2D(uNoise,q.zy).rgb*bw.x+texture2D(uNoise,q.xz).rgb*bw.y+texture2D(uNoise,q.xy).rgb*bw.z;vec3 q2=vWP*.21;vec3 r2=texture2D(uNoise,q2.zy).rgb*bw.x+texture2D(uNoise,q2.xz).rgb*bw.y+texture2D(uNoise,q2.xy).rgb*bw.z;
 vec3 q3=vWP*.0125;vec3 r0=texture2D(uNoise,q3.zy).rgb*bw.x+texture2D(uNoise,q3.xz).rgb*bw.y+texture2D(uNoise,q3.xy).rgb*bw.z;float band=vWP.y*.34+r1.r*.55+r0.r*1.7;float st=smoothstep(.25,.5,abs(fract(band)-.5));float st2=fract(floor(band)*.618);
 vec3 rk=mix(sr(.46,.43,.41),sr(.63,.58,.53),r0.r*.8+r1.b*.35);rk=mix(rk,sr(.72,.66,.58),st2*.38);rk*=.80+.24*st;rk*=.74+.34*mix(r1.b,r2.r,.5)+.12*smoothstep(.1,.5,r2.g)*(1.-smoothstep(8.,40.,dist));
 rk=mix(rk,rk*sr(1.10,.90,.70),s2.g*.85);rk=mix(rk,rk*sr(1.,.84,.76),s1.g*.7);rk=mix(rk,rk*sr(.80,.88,1.),smoothstep(-250.,-420.,vWP.z)*.8);
 rk=mix(rk,g*.9,smoothstep(.62,.95,r1.r+wn.y*.38)*.5*(1.-s1.b));
 float sl=wn.y+(r2.r-.5)*.16+(r1.b-.5)*.1;gRock=1.-smoothstep(.69,.79,sl);
 vec3 c=g;
 float rd=smoothstep(.18,.62,s1.r+(na.b-.5)*.5+(nb.r-.5)*.3);vec3 dr=mix(sr(.60,.46,.31),sr(.76,.62,.43),na.b);dr=mix(dr,sr(.50,.38,.27),smoothstep(.55,.8,na.g)*.5);c=mix(c,dr,rd*.92);
 float sd=1.-smoothstep(1.3,3.1,vWP.y+(nb.r-.5)*2.4);vec3 sa=mix(sr(.86,.77,.56),sr(.95,.88,.70),na.r);sa=mix(sa,sr(.66,.57,.42),1.-smoothstep(-.5,.7,vWP.y));c=mix(c,sa,sd);
 c=mix(c,rk,gRock);
 float sn=smoothstep(.35,.62,s1.b+(nb.b-.5)*.35+(r2.r-.5)*.25);sn*=smoothstep(.50,.70,sl+.02);gSnow=sn;c=mix(c,mix(sr(.70,.79,.91),sr(.86,.90,.96),na.r*.7+nb.r*.5)*(.90+.16*r1.b),sn);
 c*=mix(vec3(.42,.46,.58),vec3(1.),smoothstep(.12,.66,gNr.a));c*=1.-.26*s2.b*(1.-gRock)*smoothstep(70.,160.,dist);
 if(vWP.y<0.)c*=mix(vec3(1.),vec3(.35,.72,.75),clamp(-vWP.y*.35,0.,1.));
 float ca=texture2D(uNoise,vWP.xz*.09+uTime*.012).g*texture2D(uNoise,vWP.xz*.07-uTime*.016).g;c+=vec3(.5,.9,.9)*smoothstep(.12,.34,ca)*.35*smoothstep(-.1,-.7,vWP.y)*smoothstep(-6.,-1.5,vWP.y);
 diffuseColor.rgb=c;`,
      normal:` {vec3 wn2=normalize(gNr.xyz*2.-1.);float dn=1.-smoothstep(30.,140.,dist);vec3 bp=(vec3(r2.r-.5,0.,r2.b-.5)*.9+vec3(r1.r-.5,(st-.5)*.25,r1.b-.5)*.9)*gRock+vec3(na.r-.5,0.,na.b-.5)*.35*(1.-gRock);wn2=normalize(wn2+bp*dn);normal=normalize((viewMatrix*vec4(wn2,0.)).xyz);}`,
      fEnd:`gl_FragColor.rgb+=gSnow*uSunCol*.05*step(.93,texture2D(uNoise,vWP.xz*1.7+cameraPosition.xz*.01).b);`});
    for(let j=0;j<CH;j++)for(let i=0;i<CH;i++){const cx=(i+.5)*Q*CELL-768,cz=(j+.5)*Q*CELL-768;let lo=1e9,hi=-1e9;for(let b=0;b<=Q;b+=4)for(let a=0;a<=Q;a+=4){const v=W.h[Math.min(j*Q+b,N-1)*N+Math.min(i*Q+a,N-1)];lo=Math.min(lo,v);hi=Math.max(hi,v)}
      if(hi<-14)continue;this.chunks.push({i,j,cx,cz,lo,hi,lod:-1,mesh:null,geo:{}})}
  }
  index(s){if(this.idx[s])return this.idx[s];const n=Q/s,w=n+3,a=[];for(let y=0;y<w-1;y++)for(let x=0;x<w-1;x++){const p=y*w+x,q=p+1,r=p+w,t=r+1;a.push(p,r,q,q,r,t)}return this.idx[s]=new THREE.BufferAttribute(new Uint16Array(a),1)}
  build(c,s){const n=Q/s,w=n+3,P=new Float32Array(w*w*3),NN=new Float32Array(w*w*3);let k=0;const sk=s*1.4+.6;
    for(let y=-1;y<=n+1;y++)for(let x=-1;x<=n+1;x++){const e=x<0||y<0||x>n||y>n,X=Math.min(c.i*Q+Math.min(Math.max(x,0),n)*s,N-1),Z=Math.min(c.j*Q+Math.min(Math.max(y,0),n)*s,N-1);P[k]=(X+.5)*CELL-768;P[k+2]=(Z+.5)*CELL-768;P[k+1]=W.h[Z*N+X]-(e?sk:0);const q=(Z*N+X)*4;NN[k]=W.nr[q]/127.5-1;NN[k+1]=W.nr[q+1]/127.5-1;NN[k+2]=W.nr[q+2]/127.5-1;k+=3}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(NN,3));g.setIndex(this.index(s));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(c.cx,(c.lo+c.hi)/2,c.cz),Math.hypot(69,(c.hi-c.lo)/2+4));return g}
  update(cam,budget=3,q=1){for(const c of this.chunks){const d=Math.max(0,Math.hypot(cam.x-c.cx,cam.z-c.cz)-66)/q;c.want=d<70?1:d<190?2:d<420?4:8;c.d=d}
    if(!this.sorted||budget>99)this.chunks.sort((a,b)=>a.d-b.d);
    for(const c of this.chunks){if(c.lod===c.want)continue;if(!c.geo[c.want]){if(budget<=0)continue;budget--;c.geo[c.want]=this.build(c,c.want)}
      if(!c.mesh){c.mesh=new THREE.Mesh(c.geo[c.want],this.mat);c.mesh.receiveShadow=true;c.mesh.matrixAutoUpdate=false;c.mesh.layers.enable(1);this.g.add(c.mesh)}c.mesh.geometry=c.geo[c.want];c.lod=c.want;c.mesh.castShadow=c.lod<=2;
      for(const s of[1,2])if(c.geo[s]&&s!==c.lod&&c.d>300){c.geo[s].dispose();delete c.geo[s]}}}
}
