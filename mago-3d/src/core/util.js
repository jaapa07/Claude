// Utilidades matemáticas e de aleatoriedade determinística (o mundo é sempre igual).
export function mulberry32(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const R=mulberry32(11);
export const rnd=(a,b)=>a+(b-a)*R();
export const pick=a=>a[Math.floor(R()*a.length)];
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
export const lerp=(a,b,t)=>a+(b-a)*t;
export const damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
export const TAU=Math.PI*2;
export const wrapAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const nextFrame=()=>new Promise(r=>requestAnimationFrame(()=>r()));
