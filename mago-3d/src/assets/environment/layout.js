// Layout do mundo: relevo, eixos da avenida do castelo, caminhos e áreas reservadas.
import {clamp,smooth,lerp} from '../../core/util.js';

export const CASTLE={x:-55,z:-78};
export const CASTLE_DIST=Math.hypot(CASTLE.x,CASTLE.z);
// Eixo da avenida: F aponta da praça para o castelo; Rt é a direita de quem olha para o castelo.
export const F={x:CASTLE.x/CASTLE_DIST,z:CASTLE.z/CASTLE_DIST};
export const Rt={x:-F.z,z:F.x};
/** Converte (a = à frente rumo ao castelo, b = à direita) em [x, z] do mundo. */
export const at=(a,b)=>[F.x*a+Rt.x*b,F.z*a+Rt.z*b];
export const axial=(x,z)=>({a:F.x*x+F.z*z,b:Rt.x*x+Rt.z*z});
export const PLAZA_R=13;
export const LAKE=(()=>{const [x,z]=at(34,40);return{x,z,r:14}})();
export const TRAIN=(()=>{const [x,z]=at(6,24);return{x,z}})();
export const WATERFALL=(()=>{const [x,z]=at(50,58);return{x,z}})();
export const STAIRS={a0:CASTLE_DIST-38,a1:CASTLE_DIST-21.5,width:6,y0:0,y1:0};
export const PATHS=[
  {pts:[[0,0],at(STAIRS.a0,0)],paved:true,w:4.2},
  {pts:[[0,0],at(4,14),[TRAIN.x,TRAIN.z],at(22,32)],paved:false,w:3},
  {pts:[[0,0],at(-16,-30)],paved:false,w:3},
  {pts:[[0,0],at(-50,6)],paved:false,w:3},
  {pts:[[0,0],at(-6,40)],paved:false,w:2.6},
];
function segDist(px,pz,a,b){const dx=b[0]-a[0],dz=b[1]-a[1];const t=clamp(((px-a[0])*dx+(pz-a[1])*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(px-a[0]-dx*t,pz-a[1]-dz*t)}
export function pathDist(x,z,onlyPaved=false){let m=1e9;for(const p of PATHS){if(onlyPaved&&!p.paved)continue;for(let i=0;i<p.pts.length-1;i++)m=Math.min(m,segDist(x,z,p.pts[i],p.pts[i+1]))}return m}

function baseHeight(x,z){
  const r=Math.hypot(x,z),dc=Math.hypot(x-CASTLE.x,z-CASTLE.z);
  let h=Math.sin(x*.045)*Math.cos(z*.05)*3.4+Math.sin(x*.11+z*.07)*1.2+Math.cos(z*.13-x*.05)*.8;
  h*=smooth(20,50,r)*smooth(20,38,dc)*smooth(2,14,pathDist(x,z));
  h+=15*(1-smooth(19,46,dc));
  const dl=Math.hypot(x-LAKE.x,z-LAKE.z);h-=3.4*(1-smooth(LAKE.r-5,LAKE.r+4,dl));
  const dw=Math.hypot(x-WATERFALL.x,z-WATERFALL.z);h+=20*(1-smooth(6,22,dw));
  h+=smooth(120,200,r)*30;
  return h;
}
STAIRS.y0=baseHeight(...at(STAIRS.a0,0));STAIRS.y1=baseHeight(...at(STAIRS.a1,0));
export function stairRamp(a){return lerp(STAIRS.y0,STAIRS.y1,clamp((a-STAIRS.a0)/(STAIRS.a1-STAIRS.a0),0,1))}
export function inStairs(x,z){const {a,b}=axial(x,z);return a>STAIRS.a0&&a<STAIRS.a1+1&&Math.abs(b)<STAIRS.width/2}
/** Altura do terreno (com o corte da escadaria). */
export function height(x,z){
  let h=baseHeight(x,z);const {a,b}=axial(x,z);
  if(a>STAIRS.a0-1&&a<STAIRS.a1+2){const w=1-smooth(STAIRS.width/2+.4,STAIRS.width/2+3.5,Math.abs(b));if(w>0)h=lerp(h,stairRamp(a)-.25,w)}
  return h;
}
/** Altura em que o personagem pisa (terreno, praça e degraus). */
export function groundAt(x,z){
  if(Math.hypot(x,z)<PLAZA_R+.4)return .06;
  if(inStairs(x,z)){const {a}=axial(x,z);return stairRamp(a)+.2}
  const {a,b}=axial(x,z);if(pathDist(x,z,true)<2.2&&a<STAIRS.a0)return height(x,z)+.06;
  return height(x,z);
}
