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
