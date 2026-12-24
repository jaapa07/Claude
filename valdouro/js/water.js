import * as THREE from 'three';
import {U,FOG,NOISE,HEIGHT} from './shade.js';
export class Water{
  constructor(scene,sky){
    this.rt=new THREE.WebGLRenderTarget(640,360,{type:THREE.HalfFloatType,samples:0});this.cam=new THREE.PerspectiveCamera();this.on=true;this.active=false;
    this.u={uRefl:{value:this.rt.texture},uRM:{value:new THREE.Matrix4()},uHas:{value:0}};
    const g=new THREE.PlaneGeometry(1,1,1,1);g.rotateX(-Math.PI/2);
    this.mat=new THREE.ShaderMaterial({transparent:true,uniforms:{...U,...this.u,uHor:sky.u.uHor},vertexShader:`varying vec3 vWP;varying vec4 vR;uniform mat4 uRM;void main(){vec4 w=modelMatrix*vec4(position,1.);vWP=w.xyz;vR=uRM*w;gl_Position=projectionMatrix*viewMatrix*w;}`,
     fragmentShader:FOG+NOISE+HEIGHT+`varying vec3 vWP;varying vec4 vR;uniform sampler2D uRefl;uniform float uTime,uHas,uNight;uniform vec3 uHor,uZen,uSunCol,uAmb;
 void main(){vec2 p=vWP.xz;float gh=max(abs(p.x),abs(p.y))>766.?-24.:hAt(p);float dep=-gh;vec3 V=normalize(cameraPosition-vWP);float dist=length(cameraPosition-vWP);
  vec2 a=texture2D(uNoise,p*.021+vec2(uTime*.010,uTime*.006)).rb,b=texture2D(uNoise,p*.047-vec2(uTime*.013,-uTime*.009)).rb,c=texture2D(uNoise,p*.16+vec2(-uTime*.03,uTime*.022)).rb;
  float fl=1./(1.+dist*.012);vec2 nn=((a-.5)*.55+(b-.5)*.5+(c-.5)*.34*fl);float calm=mix(.55,1.,smoothstep(1.,9.,dep));vec3 n=normalize(vec3(nn.x*.34*calm,1.,nn.y*.34*calm));
  float F=.025+.975*pow(1.-max(dot(n,V),0.),5.);F=clamp(F,0.,.92);
  vec3 r=reflect(-V,n);r.y=abs(r.y);vec3 sky=mix(uHor,uZen,1.-exp(-r.y*3.));sky+=uFogSun*pow(max(dot(r,uSunDir),0.),24.)*.5;
  if(uHas>.5){vec2 ruv=vR.xy/vR.w+n.xz*vec2(.16,.10);if(ruv.x>0.&&ruv.x<1.&&ruv.y>0.&&ruv.y<1.){vec3 rc=texture2D(uRefl,ruv).rgb;sky=mix(sky,rc,.92);}}
  float amb=mix(1.,.22,uNight);vec3 sh=vec3(.10,.50,.50),dp=vec3(.010,.105,.20);float k=1.-exp(-dep*.26);vec3 body=mix(sh,dp,k)*amb*(.45+uSunCol*.62);
  vec3 col=mix(body,sky,F);float sp=pow(max(dot(normalize(uSunDir+V),n),0.),420.)*2.6;float tw=step(.77,texture2D(uNoise,p*.34+uTime*.02).b*.5+texture2D(uNoise,p*.29-uTime*.024).r*.5);col+=uSunCol*(sp+tw*pow(max(dot(r,uSunDir),0.),16.)*1.6);
  float w=sin(dep*3.4+uTime*1.25+a.x*7.)*.5+.5;float fo=(1.-smoothstep(.05,.62,dep+(b.x-.5)*.55))*.95;fo=max(fo,smoothstep(.80,.97,w)*(1.-smoothstep(.2,2.1,dep))*smoothstep(.36,.62,c.y+b.x*.3)*.8);
  col=mix(col,(vec3(.62)+uSunCol*.34)*amb*1.1,clamp(fo,0.,1.));float al=mix(smoothstep(0.,.16,dep)*clamp(.42+dep*.30,0.,.965),1.,max(F*.9,fo*.8))*smoothstep(-.02,.07,dep);
  gl_FragColor=vec4(aerial(col,vWP),al);}`});
    this.mesh=new THREE.Mesh(g,this.mat);this.mesh.scale.set(6000,1,6000);this.mesh.renderOrder=5;this.mesh.frustumCulled=false;scene.add(this.mesh)}
  // reflexo plano: só perto da água
  reflect(r,scene,cam,near){this.active=this.on&&near&&cam.position.y>.2;this.u.uHas.value=this.active?1:0;if(!this.active)return;const c=this.cam;
    c.fov=cam.fov;c.aspect=cam.aspect;c.near=cam.near;c.far=cam.far;c.projectionMatrix.copy(cam.projectionMatrix);
    const e=_e.copy(cam.position);e.y=-e.y;const t=_t.set(0,0,-1).applyQuaternion(cam.quaternion);t.y=-t.y;c.position.copy(e);c.up.set(0,1,0).applyQuaternion(cam.quaternion);c.up.y=-c.up.y;c.up.negate();c.lookAt(_f.copy(e).add(t));c.updateMatrixWorld();
    // imagem espelhada na horizontal: corrigida na matriz de projeção de textura
    this.u.uRM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    // corta tudo abaixo da linha d'água
    const pl=_p.set(_n.set(0,1,0),-.03).applyMatrix4(c.matrixWorldInverse),q=_q,P=c.projectionMatrix,cp=_c.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);q.x=(Math.sign(cp.x)+P.elements[8])/P.elements[0];q.y=(Math.sign(cp.y)+P.elements[9])/P.elements[5];q.z=-1;q.w=(1+P.elements[10])/P.elements[14];cp.multiplyScalar(2/cp.dot(q));P.elements[2]=cp.x;P.elements[6]=cp.y;P.elements[10]=cp.z+1;P.elements[14]=cp.w;
    c.layers.set(1);this.mesh.visible=false;const sm=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;r.setRenderTarget(this.rt);r.clear();r.render(scene,c);r.setRenderTarget(null);r.shadowMap.autoUpdate=sm;this.mesh.visible=true}
}
const _e=new THREE.Vector3(),_t=new THREE.Vector3(),_f=new THREE.Vector3(),_n=new THREE.Vector3(),_p=new THREE.Plane(),_q=new THREE.Vector4(),_c=new THREE.Vector4();
