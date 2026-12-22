import * as THREE from 'three';import {FBXLoader} from 'three/addons/loaders/FBXLoader.js';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
const V=THREE.Vector3;const gl=new GLTFLoader();gl.setMeshoptDecoder(MeshoptDecoder);
const F={0:'thumb',1:'index',2:'middle',3:'ring',4:'pinky'};
export function mapBone(b){for(;b;b=b.parent){const n=b.name.replace('Bip01_','');const s=/^L_/.test(n)?'_l':'_r';const c=n.replace(/^[LR]_/,'');
 const m={Pelvis:'pelvis',Spine:'spine_01',Spine1:'spine_02',Spine2:'spine_03',Neck:'neck_01',Head:'Head'}[n];if(m)return m;
 const l={Clavicle:'clavicle',UpperArm:'upperarm',Forearm:'lowerarm',Hand:'hand',Thigh:'thigh',Calf:'calf',Foot:'foot',Toe0:'ball'}[c];if(l&&/^[LR]_/.test(n))return l+s;
 const f=c.match(/^Finger(\d)(\d?)$/);if(f)return F[f[1]]+'_0'+(+(f[2]||0)+1)+s}return 'pelvis'}
const cache={};
export async function rig(g){if(cache[g])return cache[g];const s=(await gl.loadAsync('/athlete_'+g+'.glb')).scene;s.updateMatrixWorld(true);let k;s.traverse(o=>{if(o.isSkinnedMesh&&(!k||o.geometry.attributes.position.count>k.geometry.attributes.position.count))k=o});
 const pos={};k.skeleton.bones.forEach((b,i)=>pos[b.name]=new V().setFromMatrixPosition(k.skeleton.boneInverses[i].clone().invert()));return cache[g]={scene:s,sk:k,pos}}
export async function load(n){if(cache[n])return cache[n];const g=await new FBXLoader().loadAsync('/fbx/'+n+'.fbx');g.updateMatrixWorld(true);let k;g.traverse(o=>{if(o.isSkinnedMesh)k=o});return cache[n]=k}
/** Bone weights per vertex; around the shoulders they are relaxed over the mesh, which has few vertices there and would fold. */
const wc={};
function smoothW(n,P,SI,SW,map,B){if(wc[n])return wc[n];const id=new Map(),of=[],W=[],pos=[],adj=[];
 for(let i=0;i<P.count;i++){const k=P.getX(i).toFixed(2)+','+P.getY(i).toFixed(2)+','+P.getZ(i).toFixed(2);let j=id.get(k);if(j===undefined){j=W.length;id.set(k,j);const w={};for(let a=0;a<4;a++){const x=SW.getComponent(i,a);if(x>0){const q=map[SI.getComponent(i,a)];w[q]=(w[q]||0)+x}}W.push(w);pos.push(new V().fromBufferAttribute(P,i).applyMatrix4(B).multiplyScalar(.01));adj.push(new Set())}of.push(j)}
 for(let t=0;t<P.count;t+=3)for(let e=0;e<3;e++){const a=of[t+e],b=of[t+(e+1)%3];if(a!==b){adj[a].add(b);adj[b].add(a)}}
 const amt=pos.map(p=>{const x=Math.abs(p.x);return p.y>1.12&&p.y<1.5&&x>.02?Math.min(1,(p.y-1.12)/.08)*Math.min(1,Math.max(0,(.36-x)/.08)):0});
 for(let i=0;i<W.length;i++)for(const s of ['_l','_r']){const c=W[i]['clavicle'+s];if(c&&amt[i]>0){const m=c*.5*amt[i];W[i]['clavicle'+s]-=m;W[i].spine_03=(W[i].spine_03||0)+m}}
 let cur=W;for(let it=0;it<4;it++)cur=cur.map((w,i)=>{const k=amt[i]*.6;if(!k||!adj[i].size)return w;const o={};for(const q in w)o[q]=w[q]*(1-k);for(const j of adj[i])for(const q in cur[j])o[q]=(o[q]||0)+cur[j][q]*k/adj[i].size;return o});
 return wc[n]=new Map(of.map((j,i)=>[i,cur[j]]))}
/** Fuller, stronger build than the source avatars: thickness across each bone (lengths and joints stay the game's). [side, depth] */
const BULK={m:{pelvis:[1.1,1.17],spine_01:[1.13,1.25],spine_02:[1.14,1.24],spine_03:[1.14,1.18],neck_01:[1.2,1.16],Head:[1.065,1.03],clavicle:[1.1,1.15],upperarm:[1.34,1.34],lowerarm:[1.23,1.23],thigh:[1.22,1.22],calf:[1.19,1.19]},
 f:{pelvis:[1.13,1.17],spine_01:[1.14,1.18],spine_02:[1.11,1.15],spine_03:[1.08,1.1],neck_01:[1.09,1.08],Head:[1.055,1.025],clavicle:[1.06,1.08],upperarm:[1.27,1.27],lowerarm:[1.18,1.18],thigh:[1.2,1.2],calf:[1.17,1.17]}};
/** fitted part of avatar n: world-space (metres) arrays bound to game rig */
export async function fit(n,g,re,keep=()=>true){const R=await rig(g),m=await load(n);const src={};m.skeleton.bones.forEach((b,i)=>src[b.name]=new V().setFromMatrixPosition(m.skeleton.boneInverses[i].clone().invert()).multiplyScalar(.01));
 const sp={};for(const b of m.skeleton.bones){const q=mapBone(b);if(!(q in sp)||/Finger|Bip01_([LR]_)?(Clav|Upper|Fore|Hand|Thigh|Calf|Foot|Toe|Pel|Spine|Neck|Head)/.test(b.name)&&b.name.length<22&&!b.name.match(/twist|footst/i))if(!(q in sp))sp[q]=src[b.name]}
 const M={};const frame=(d)=>{const z=new V(0,0,1);const x=d.clone().normalize();const y=new V().crossVectors(z,x).normalize();const zz=new V().crossVectors(x,y);return new THREE.Matrix4().makeBasis(x,y,zz)};
 const T=(v)=>new THREE.Matrix4().makeTranslation(v.x,v.y,v.z);
 for(const q in sp){const h=sp[q],H=R.pos[q];const s=q.slice(-2);let A=null;const [bx,bz]=BULK[g][q.replace(/_[lr]$/,'')]||[1,1];
  const nx={['clavicle'+s]:'upperarm'+s,['upperarm'+s]:'lowerarm'+s,['lowerarm'+s]:'hand'+s,['hand'+s]:'middle_01'+s,['thigh'+s]:'calf'+s,['calf'+s]:'foot'+s}[q];const fm=q.match(/^(thumb|index|middle|ring|pinky)_0(\d)(_[lr])$/);
  let t,TT,ax=1;
  if(nx){t=sp[nx].clone().sub(h);TT=R.pos[nx].clone().sub(H);ax=TT.length()/t.length();if(/^hand|clav/.test(q))ax=1}
  else if(fm){const k=+fm[2]<3?+fm[2]:2;const a=fm[1]+'_0'+k+fm[3],b=fm[1]+'_0'+(k+1)+fm[3];t=sp[b].clone().sub(sp[a]);TT=R.pos[b].clone().sub(R.pos[a]);ax=TT.length()/t.length();if(ax>1.4)ax=1.4}
  if(/thigh|calf/.test(q)){ // keep the front facing front
   const y0=t.clone().normalize(),y1=TT.clone().normalize();const rot=new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(y0,y1));const S=new THREE.Matrix4().makeScale(bx,ax,bz);A=rot.multiply(S)}
  else if(/^clav/.test(q)){A=new THREE.Matrix4().makeScale(1,1,bz)}
  else if(t){A=frame(TT).multiply(new THREE.Matrix4().makeScale(ax,bx,bz)).multiply(frame(t).invert())}
  else if(/foot|ball/.test(q)){const a=sp['ball'+s].clone().sub(sp['foot'+s]),b=R.pos['ball'+s].clone().sub(R.pos['foot'+s]);const ang=Math.atan2(b.x,b.z)-Math.atan2(a.x,a.z);A=new THREE.Matrix4().makeRotationY(ang)}
  else A=new THREE.Matrix4().makeScale(bx,1,bz);
  let D=H.clone();if(/foot|ball/.test(q)){D.y=h.y;const f0=sp['foot'+s],F0=R.pos['foot'+s];M[q]=T(new V(F0.x,f0.y,F0.z)).multiply(A).multiply(T(f0.clone().negate()));continue}
  M[q]=T(D).multiply(A).multiply(T(h.clone().negate()))}
 // geometry
 const G=m.geometry,P=G.attributes.position,N=G.attributes.normal,U=G.attributes.uv,SI=G.attributes.skinIndex,SW=G.attributes.skinWeight;const mats=[].concat(m.material);const B=m.bindMatrix;const NB=new THREE.Matrix3().getNormalMatrix(B);
 const jn=R.sk.skeleton.bones.map(b=>b.name);const map=m.skeleton.bones.map(b=>mapBone(b));
 const O={p:[],n:[],u:[],j:[],w:[],src:[]};
 const groups=G.groups.length?G.groups:[{start:0,count:P.count,materialIndex:0}];
 const WS=smoothW(n,P,SI,SW,map,B);
 for(const gr of groups){if(!re.test(mats[gr.materialIndex].name))continue;
  for(let t=gr.start;t<gr.start+gr.count;t+=3){const c=new V();for(let k=0;k<3;k++)c.add(new V().fromBufferAttribute(P,t+k).applyMatrix4(B));c.multiplyScalar(.01/3);if(!keep(c))continue;
   for(let k=0;k<3;k++){const i=t+k;const v=new V().fromBufferAttribute(P,i).applyMatrix4(B).multiplyScalar(.01);const nn=new V().fromBufferAttribute(N,i).applyMatrix3(NB).normalize();
    const w=WS.get(i);
    const e=Object.entries(w).sort((a,b)=>b[1]-a[1]).slice(0,4);const s=e.reduce((a,b)=>a+b[1],0);const Q=new THREE.Matrix4();Q.elements.fill(0);for(const [q,x] of e)for(let a=0;a<16;a++)Q.elements[a]+=M[q].elements[a]*x/s;
    O.src.push(v.x,v.y,v.z);v.applyMatrix4(Q);nn.applyMatrix3(new THREE.Matrix3().getNormalMatrix(Q)).normalize();
    O.p.push(v.x,v.y,v.z);O.n.push(nn.x,nn.y,nn.z);O.u.push(U.getX(i),1-U.getY(i));for(let a=0;a<4;a++){O.j.push(e[a]?jn.indexOf(e[a][0]):0);O.w.push(e[a]?e[a][1]/s:0)}}}}
 return O}
export function geo(O){const g=new THREE.BufferGeometry();const f=(n,a,s,C=Float32Array)=>g.setAttribute(n,new THREE.BufferAttribute(new C(a),s));f('position',O.p,3);f('normal',O.n,3);f('uv',O.u,2);f('skinIndex',O.j,4,Uint16Array);f('skinWeight',O.w,4);return g}
export function join(...L){const o={p:[],n:[],u:[],j:[],w:[],src:[]};for(const a of L)for(const k in o)for(const x of a[k])o[k].push(x);return o}
export async function bake(g,parts){const R=await rig(g);const s=R.scene;const old=[];s.traverse(o=>{if(o.isSkinnedMesh)old.push(o)});const par=R.sk.parent;const add=[];
 for(const [name,O] of parts){const mm=new THREE.SkinnedMesh(geo(O),new THREE.MeshStandardMaterial({name}));mm.name=name;par.add(mm);mm.bind(R.sk.skeleton,R.sk.bindMatrix);add.push(mm)}
 const ps=old.map(o=>o.parent);old.forEach(o=>o.removeFromParent());const buf=await new GLTFExporter().parseAsync(s,{binary:true,onlyVisible:false});old.forEach((o,i)=>ps[i].add(o));add.forEach(o=>o.removeFromParent());return buf}
