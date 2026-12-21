// Sistema de partículas em GPU (um único draw call por sistema) e pool de luzes pontuais.
import * as THREE from 'three';
const tmp=new THREE.Color();
export class Particles{
  constructor(scene,{max=2500,additive=true,soft=1}={}){
    this.max=max;this.pool=Array.from({length:max},()=>({life:0}));this.head=0;
    const g=this.geo=new THREE.BufferGeometry();
    this.P=new Float32Array(max*3);this.C=new Float32Array(max*3);this.S=new Float32Array(max);this.A=new Float32Array(max);
    g.setAttribute('position',new THREE.BufferAttribute(this.P,3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('pcol',new THREE.BufferAttribute(this.C,3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('psize',new THREE.BufferAttribute(this.S,1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('palpha',new THREE.BufferAttribute(this.A,1).setUsage(THREE.DynamicDrawUsage));
    this.mat=new THREE.ShaderMaterial({uniforms:{scale:{value:500}},transparent:true,depthWrite:false,blending:additive?THREE.AdditiveBlending:THREE.NormalBlending,
      vertexShader:`attribute vec3 pcol;attribute float psize,palpha;varying vec3 vC;varying float vA;uniform float scale;void main(){vC=pcol;vA=palpha;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=psize*scale/max(-mv.z,.1);gl_Position=projectionMatrix*mv;}`,
      fragmentShader:additive
        ?`varying vec3 vC;varying float vA;void main(){float r=length(gl_PointCoord-.5);float a=smoothstep(.5,.0,r);float core=smoothstep(.2,.0,r);gl_FragColor=vec4(vC*(a*1.1+core*1.6),a*vA);}`
        :`varying vec3 vC;varying float vA;void main(){float r=length(gl_PointCoord-.5);float a=smoothstep(.5,.15,r)*${soft.toFixed(2)};gl_FragColor=vec4(vC,a*vA);}`});
    this.points=new THREE.Points(g,this.mat);this.points.frustumCulled=false;this.points.renderOrder=additive?3:2;scene.add(this.points);
  }
  emit(x,y,z,vx,vy,vz,col,size,life,grav=0,drag=0,grow=0){const p=this.pool[this.head];this.head=(this.head+1)%this.max;tmp.set(col);
    p.x=x;p.y=y;p.z=z;p.vx=vx;p.vy=vy;p.vz=vz;p.r=tmp.r;p.g=tmp.g;p.b=tmp.b;p.size=size;p.life=p.max=life;p.grav=grav;p.drag=drag;p.grow=grow}
  update(dt){const {pool,P,C,S,A}=this;
    for(let i=0;i<this.max;i++){const p=pool[i];if(p.life<=0){if(A[i]){A[i]=0;S[i]=0}continue}
      p.life-=dt;p.vy+=p.grav*dt;if(p.drag){const d=Math.exp(-p.drag*dt);p.vx*=d;p.vy*=d;p.vz*=d}
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const k=Math.max(p.life,0)/p.max;
      P[i*3]=p.x;P[i*3+1]=p.y;P[i*3+2]=p.z;C[i*3]=p.r;C[i*3+1]=p.g;C[i*3+2]=p.b;
      A[i]=Math.min(1,k*3)*Math.min(1,(1-k)*10+.3);S[i]=p.grow?p.size*(1+p.grow*(1-k)):p.size*(.35+.65*k)}
    for(const n of['position','pcol','psize','palpha'])this.geo.attributes[n].needsUpdate=true}
  setScale(s){this.mat.uniforms.scale.value=s}
}
export class LightPool{
  constructor(scene,n=5){this.items=Array.from({length:n},()=>{const l=new THREE.PointLight(0xffffff,0,14,2);l.position.set(0,-80,0);scene.add(l);return{l,busy:false,fade:0}})}
  get(){return this.items.find(o=>!o.busy&&o.fade<=0)||null}
  flash(o,pos,intensity,fade=.35){if(!o)return;o.busy=false;o.fade=fade;o.l.position.copy(pos);o.l.intensity=intensity}
  update(dt){for(const o of this.items)if(o.fade>0){o.fade-=dt;o.l.intensity*=Math.exp(-9*dt);if(o.fade<=0){o.l.intensity=0;o.l.position.y=-80}}}
}
