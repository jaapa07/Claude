// Exporta os assets produzidos (modelos .glb e texturas .png) a partir dos construtores do jogo.
// Roda no navegador, com o jogo carregado (usa window.__game). Chamado por tools/export_assets.cjs.
import * as THREE from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {house} from '../src/assets/architecture/houses.js';
import {stall} from '../src/assets/architecture/market.js';
import {windmill} from '../src/assets/architecture/windmill.js';
import {buildPlaza} from '../src/assets/architecture/plaza.js';
import {buildCastle} from '../src/assets/architecture/castle.js';
import * as P from '../src/assets/props/props.js';

const b64=buf=>{let s='';const u=new Uint8Array(buf);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
/** Cópia sem contornos (ShaderMaterial não existe em glTF) e sem objetos auxiliares. */
function clean(root){const c=root.clone(true);const rm=[];c.traverse(o=>{if(o.userData.isOutline||o.isPoints||o.isLight||(o.material&&o.material.isShaderMaterial))rm.push(o)});rm.forEach(o=>o.parent?.remove(o));return c}
function centered(g){const b=new THREE.Box3().setFromObject(g),c=b.getCenter(new THREE.Vector3());const w=new THREE.Group();g.position.x-=c.x;g.position.z-=c.z;g.position.y-=b.min.y;w.add(g);return w}
function fakeCtx(game){const scene=new THREE.Group(),stat=new THREE.Group();scene.add(stat);
  return {scene,static:stat,palette:game.ctx.palette,layout:game.ctx.layout,height:()=>0,groundAt:()=>0,colliders:[],mapMarks:[],update:[],banners:[],dummies:[],crystals:[],
    glow:{emit(){}},smoke:{emit(){}},lights:{get(){return null}}}}
async function glb(obj){const ex=new GLTFExporter();const r=await ex.parseAsync(clean(obj),{binary:true,maxTextureSize:1024,onlyVisible:true});return b64(r)}

export async function exportAll(){
  const game=window.__game,out={},mat=game.ctx.palette.mat;
  const one=async(name,fn)=>{const c=fakeCtx(game);const r=fn(c);const g=r&&r.isObject3D?r:c.scene;out['modelos/'+name+'.glb']=await glb(centered(g))};
  out['modelos/personagens/aprendiz_arcano.glb']=await glb((()=>{const r=game.W.root.clone(true);r.position.set(0,0,0);r.rotation.set(0,0,0);return r})());
  await one('arquitetura/casa_telhado_azul',c=>house(c,{x:0,z:20,roof:'roofBlue'}));
  await one('arquitetura/casa_telhado_vermelho',c=>house(c,{x:0,z:20,roof:'roofRed',shutters:0x2f8a4a}));
  await one('arquitetura/casa_telhado_roxo',c=>house(c,{x:0,z:20,roof:'roofPurple'}));
  await one('arquitetura/barraca_azul',c=>stall(c,{x:0,z:0,color:'Blue'}));
  await one('arquitetura/barraca_vermelha',c=>stall(c,{x:0,z:0,color:'Red'}));
  await one('arquitetura/moinho',c=>windmill(c,{x:0,z:0}));
  await one('arquitetura/praca_e_fonte',c=>buildPlaza(c));
  await one('arquitetura/castelo',c=>buildCastle(c));
  const props={poste:()=>P.lampPost(mat),barril:()=>P.barrel(mat),caixote:()=>P.crate(mat),caixote_frutas:()=>P.produceCrate(mat),banco:()=>P.bench(mat),
    floreira:()=>P.planter(mat),estandarte:()=>P.bannerPole(mat),cristais_azuis:()=>P.crystalCluster(mat,'blue'),cristais_roxos:()=>P.crystalCluster(mat,'purple'),boneco_treino:()=>P.trainingDummy(mat).root};
  for(const [k,f] of Object.entries(props))await one('props/'+k,()=>f());
  // texturas procedurais (canvas) → PNG
  const seen=new Set();const tex=(name,t)=>{const im=t?.image;if(!im||!im.toDataURL||seen.has(im))return;seen.add(im);out['texturas/'+name+'.png']=im.toDataURL('image/png').split(',')[1]};
  for(const [k,t] of Object.entries(game.ctx.palette.tex)){if(t?.isTexture)tex(k,t);else if(t){tex(k,t.map);tex(k+'_normal',t.normalMap)}}
  tex('rosto_olhos_abertos',game.W.faceOpen);tex('rosto_piscando',game.W.faceBlink);tex('casaco_runas',game.W.m.coat.map);
  return out;
}

// ---------------------------------------------------------------- pacote do mundo (versões Godot e Unity)
/** InstancedMesh → malha comum com as instâncias aplicadas (cor da instância vira cor de vértice). */
function expandInstanced(im){
  const g0=im.geometry.index?im.geometry.toNonIndexed():im.geometry.clone();const n=g0.attributes.position.count,cnt=im.count;
  const pos=new Float32Array(n*cnt*3),nor=new Float32Array(n*cnt*3),col=new Float32Array(n*cnt*3),uv=g0.attributes.uv?new Float32Array(n*cnt*2):null;
  const M=new THREE.Matrix4(),N=new THREE.Matrix3(),v=new THREE.Vector3(),c=new THREE.Color(1,1,1),base=g0.attributes.color;
  for(let k=0;k<cnt;k++){im.getMatrixAt(k,M);N.getNormalMatrix(M);if(im.instanceColor)im.getColorAt(k,c);
    for(let i=0;i<n;i++){const o=(k*n+i)*3;v.fromBufferAttribute(g0.attributes.position,i).applyMatrix4(M);pos.set([v.x,v.y,v.z],o);
      v.fromBufferAttribute(g0.attributes.normal,i).applyMatrix3(N).normalize();nor.set([v.x,v.y,v.z],o);
      const br=base?base.getX(i):1,bg=base?base.getY(i):1,bb=base?base.getZ(i):1;col.set([c.r*br,c.g*bg,c.b*bb],o);
      if(uv){uv[(k*n+i)*2]=g0.attributes.uv.getX(i);uv[(k*n+i)*2+1]=g0.attributes.uv.getY(i)}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));if(uv)g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  const m=im.material.clone();m.vertexColors=true;const mesh=new THREE.Mesh(g,m);mesh.name=im.name||'vegetacao';return mesh}

export async function exportWorld(){
  const game=window.__game,ctx=game.ctx,L=ctx.layout,out={},skip=new Set([game.W.root,...ctx.dummies.map(d=>d.root)]);
  const world=new THREE.Group();world.name='Mundo';const veg=[];
  for(const o of ctx.scene.children){if(skip.has(o)||o.isLight||o.isPoints||o.isSprite)continue;
    if(o.isInstancedMesh){// vegetação: malha base + lista de instâncias (matriz 4×4 coluna a coluna + cor RGB, float32)
      const base=new THREE.Mesh(o.geometry,o.material);base.name=o.name;out[`mundo/vegetacao/${o.name}.glb`]=await glb(base);
      const F=new Float32Array(o.count*19),M=new THREE.Matrix4(),c=new THREE.Color(1,1,1);
      for(let k=0;k<o.count;k++){o.getMatrixAt(k,M);F.set(M.elements,k*19);if(o.instanceColor)o.getColorAt(k,c);F.set([c.r,c.g,c.b],k*19+16)}
      out[`mundo/vegetacao/${o.name}.inst`]=b64(F.buffer);veg.push({nome:o.name,instancias:o.count,sombra:o.castShadow});continue}
    if(o.isMesh&&o.material?.isShaderMaterial)continue;// céu, escudo: refeitos em cada engine
    const c=clean(o);c.traverse(ch=>{if(ch.isInstancedMesh){const e=expandInstanced(ch);e.applyMatrix4(ch.matrix);ch.parent.add(e);ch.visible=false}});world.add(c)}
  world.updateMatrixWorld(true);
  const ex=new GLTFExporter();out['mundo/mundo.glb']=b64(await ex.parseAsync(world,{binary:true,maxTextureSize:1024,onlyVisible:true}));
  out['mundo/mago.glb']=await glb((()=>{const r=game.W.root.clone(true);r.position.set(0,0,0);r.rotation.set(0,0,0);r.traverse(o=>o.updateMatrix());return r})());
  out['mundo/boneco_treino.glb']=await glb((()=>{const r=ctx.dummies[0].root.clone(true);r.position.set(0,0,0);r.rotation.set(0,0,0);return r})());
  // mapa de alturas do chão caminhável: 561×561 amostras, 1 m entre elas, de -280 a 280
  const N=561,H=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++)H[j*N+i]=ctx.groundAt(i-280,j-280);
  out['mundo/alturas_561.f32']=b64(H.buffer);
  const [sx,sz]=L.at(-6,-3.5);
  const info={versao:1,unidade:'metro',eixo:'Y para cima; mesmo sistema de coordenadas do Three.js (glTF)',
    alturas:{arquivo:'alturas_561.f32',amostras:N,espacamento:1,origem:[-280,-280],formato:'float32 little-endian, linha a linha em Z, coluna em X'},
    limite_raio:170,spawn:{x:sx,z:sz,yaw:Math.atan2(L.CASTLE.x-sx,L.CASTLE.z-sz)},castelo:L.CASTLE,praca_raio:L.PLAZA_R,
    colisores:ctx.colliders.map(c=>({x:+c.x.toFixed(3),z:+c.z.toFixed(3),r:+c.r.toFixed(3)})),
    bonecos:ctx.dummies.map(d=>({x:d.x,z:d.z,y:d.y,rot_y:d.root.rotation.y})),
    cristais:ctx.crystals.map(c=>{const v=c.getWorldPosition(new THREE.Vector3());return{x:v.x,y:v.y,z:v.z}}),
    marcas_mapa:ctx.mapMarks,caminhos:L.PATHS.map(p=>({pavimentado:!!p.paved,pontos:p.pts})),
    vegetacao:{formato:'<nome>.glb (malha base) + <nome>.inst: por instância 19 float32 = matriz 4×4 (coluna a coluna) + cor RGB',tipos:veg},
    sol_dir:[.617,.669,.411]};
  out['mundo/mundo.json']=btoa(unescape(encodeURIComponent(JSON.stringify(info))));
  return out;
}
