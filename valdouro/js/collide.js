// Colisores estáticos (caixas giradas em Y, cilindros e rampas) numa grade espacial.
import {heightAt} from './world.js';import {clamp} from './util.js';
const S=12,G=new Map(),key=(i,j)=>i*4096+j;
function put(c,x0,z0,x1,z1){for(let i=Math.floor(x0/S);i<=Math.floor(x1/S);i++)for(let j=Math.floor(z0/S);j<=Math.floor(z1/S);j++){const k=key(i+500,j+500);let a=G.get(k);if(!a)G.set(k,a=[]);a.push(c)}return c}
export function cyl(x,z,r,y0,y1,o={}){return put({t:0,x,z,r,y0,y1,...o},x-r,z-r,x+r,z+r)}
// caixa: hx,hz = meias medidas, ry = giro; y2 = altura do topo no lado +z local (rampa)
export function box(x,z,hx,hz,ry,y0,y1,o={}){const c=Math.cos(ry),s=Math.sin(ry),ex=Math.abs(c*hx)+Math.abs(s*hz),ez=Math.abs(s*hx)+Math.abs(c*hz);return put({t:1,x,z,hx,hz,c,s,y0,y1,...o},x-ex,z-ez,x+ex,z+ez)}
const E=[];export const near=(x,z)=>G.get(key(Math.floor(x/S)+500,Math.floor(z/S)+500))||E;
const lx=(c,x,z)=>(x-c.x)*c.c-(z-c.z)*c.s,lz=(c,x,z)=>(x-c.x)*c.s+(z-c.z)*c.c;
const top=(c,z)=>c.y2===undefined?c.y1:c.y1+(c.y2-c.y1)*clamp((z+c.hz)/(2*c.hz));
export function ground(x,z,y,step=.6){let h=heightAt(x,z);for(const c of near(x,z)){if(c.off)continue;let t;if(c.t===0){if(c.noTop||(x-c.x)**2+(z-c.z)**2>c.r*c.r)continue;t=c.y1}else{const a=lx(c,x,z),b=lz(c,x,z);if(Math.abs(a)>c.hx||Math.abs(b)>c.hz)continue;t=top(c,b)}if(t<=y+step&&t>h)h=t}return h}
export const hit={n:[0,0],c:null,top:0};
export function push(p,r,y0,y1,step=.55){hit.c=null;for(let it=0;it<2;it++)for(const c of near(p.x,p.z)){if(c.off||c.y0>y1)continue;
    if(c.t===0){if(c.y1<=y0+step)continue;const dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz),m=c.r+r;if(d<m){const k=d||1e-4;hit.n[0]=dx/k;hit.n[1]=dz/k;hit.c=c;hit.top=c.y1;p.x=c.x+dx/k*m;p.z=c.z+dz/k*m}}
    else{const a=lx(c,p.x,p.z),b=lz(c,p.x,p.z);if(Math.abs(a)>c.hx+r||Math.abs(b)>c.hz+r)continue;const tp=top(c,b);if(tp<=y0+step)continue;const qa=clamp(a,-c.hx,c.hx),qb=clamp(b,-c.hz,c.hz);let na=a-qa,nb=b-qb,d=Math.hypot(na,nb),pa,pb;
      if(d>r)continue;if(d>1e-5){na/=d;nb/=d;pa=qa+na*r;pb=qb+nb*r}else{const u=c.hx-Math.abs(a),v=c.hz-Math.abs(b);if(u<v){na=Math.sign(a)||1;nb=0;pa=na*(c.hx+r);pb=b}else{na=0;nb=Math.sign(b)||1;pa=a;pb=nb*(c.hz+r)}}
      hit.n[0]=na*c.c+nb*c.s;hit.n[1]=-na*c.s+nb*c.c;hit.c=c;hit.top=tp;p.x=c.x+pa*c.c+pb*c.s;p.z=c.z-pa*c.s+pb*c.c}}
  return hit.c}
export function solid(x,y,z,m=0){if(heightAt(x,z)+m>y)return true;for(const c of near(x,z)){if(c.off||c.thin||y>c.y1+m||y<c.y0-m)continue;if(c.t===0){if((x-c.x)**2+(z-c.z)**2<(c.r+m)**2)return true}else if(Math.abs(lx(c,x,z))<c.hx+m&&Math.abs(lz(c,x,z))<c.hz+m&&y<top(c,lz(c,x,z))+m)return true}return false}
