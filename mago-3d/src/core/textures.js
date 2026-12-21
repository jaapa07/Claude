// Texturas procedurais geradas em canvas (cor + normal map). Todas repetem sem emenda (tileable).
import * as THREE from 'three';
import {mulberry32,clamp,TAU} from './util.js';

const hex3=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
export function makeCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
export function toTexture(c,{srgb=true,repeat=true,aniso=8}={}){const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=aniso;if(repeat)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
export function paint(w,h,fn,opts){const c=makeCanvas(w,h);fn(c.getContext('2d'),w,h);return toTexture(c,opts)}
export function normalFromHeight(H,w,h,strength=4){
  const c=makeCanvas(w,h),g=c.getContext('2d'),img=g.createImageData(w,h),d=img.data;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const l=H[y*w+(x-1+w)%w],r=H[y*w+(x+1)%w],u=H[((y-1+h)%h)*w+x],dn=H[((y+1)%h)*w+x];
    const nx=(l-r)*strength,ny=(dn-u)*strength,L=Math.hypot(nx,ny,1),i=(y*w+x)*4;
    d[i]=(nx/L*.5+.5)*255;d[i+1]=(ny/L*.5+.5)*255;d[i+2]=(1/L*.5+.5)*255;d[i+3]=255}
  g.putImageData(img,0,0);return toTexture(c,{srgb:false});
}
/** Textura pintada (imagem já carregada) → {map, normalMap}; a altura vem do brilho, suavizada. */
export function fromImage(img,{size=1024,strength=6,blur=2}={}){
  const c=makeCanvas(size,size),g=c.getContext('2d');g.drawImage(img,0,0,size,size);
  const h=makeCanvas(size,size),hg=h.getContext('2d');hg.filter=`blur(${blur}px)`;
  // borda repetida para o desfoque não criar costura no ladrilho
  for(const dx of[-size,0,size])for(const dy of[-size,0,size])hg.drawImage(c,dx,dy);
  const d=hg.getImageData(0,0,size,size).data,H=new Float32Array(size*size);
  for(let i=0;i<size*size;i++)H[i]=(d[i*4]*.3+d[i*4+1]*.55+d[i*4+2]*.15)/255;
  return{map:toTexture(c),normalMap:normalFromHeight(H,size,size,strength)};
}
function fromBuffers(w,h,rgb,H,strength){
  const c=makeCanvas(w,h),g=c.getContext('2d'),img=g.createImageData(w,h),d=img.data;
  for(let i=0;i<w*h;i++){d[i*4]=clamp(rgb[i*3],0,1)*255;d[i*4+1]=clamp(rgb[i*3+1],0,1)*255;d[i*4+2]=clamp(rgb[i*3+2],0,1)*255;d[i*4+3]=255}
  g.putImageData(img,0,0);return{map:toTexture(c),normalMap:normalFromHeight(H,w,h,strength)};
}

// Pedras arredondadas irregulares (Voronoi): piso da praça e calçadas.
export function stones({size=512,cells=8,seed=1,colors=[0xa59d90],grout=0x4f4a44,gap=.07,round=.4,jitter=.8,strength=10}={}){
  const r=mulberry32(seed),N=cells,P=new Float32Array(N*N*2),C=[];
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i;P[k*2]=(i+.5+(r()-.5)*jitter)/N;P[k*2+1]=(j+.5+(r()-.5)*jitter)/N;const c=hex3(colors[r()*colors.length|0]),v=.84+r()*.28;C.push(c[0]*v,c[1]*v,c[2]*v)}
  const g3=hex3(grout),rgb=new Float32Array(size*size*3),H=new Float32Array(size*size);
  for(let y=0;y<size;y++){const v=y/size,cj=Math.floor(v*N);for(let x=0;x<size;x++){const u=x/size,ci=Math.floor(u*N);let d1=9,d2=9,id=0;
    for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const cx=ci+di,cy=cj+dj,wi=(cx%N+N)%N,wj=(cy%N+N)%N,k=wj*N+wi,px=P[k*2]+(cx-wi)/N-u,py=P[k*2+1]+(cy-wj)/N-v,dd=px*px+py*py;if(dd<d1){d2=d1;d1=dd;id=k}else if(dd<d2)d2=dd}
    const e=(Math.sqrt(d2)-Math.sqrt(d1))*N,i=y*size+x,n=(r()-.5)*.07;
    if(e<gap){const t=.75+.25*e/gap+n;rgb[i*3]=g3[0]*t;rgb[i*3+1]=g3[1]*t;rgb[i*3+2]=g3[2]*t;H[i]=e/gap*.12}
    else{const h=Math.sqrt(clamp((e-gap)/round,0,1)),s=.7+.32*h+n,sp=(Math.sin(x*.9+id)*Math.sin(y*.7-id)>.93)?.9:1;rgb[i*3]=C[id*3]*s*sp;rgb[i*3+1]=C[id*3+1]*s*sp;rgb[i*3+2]=C[id*3+2]*s*sp;H[i]=.12+h*.88+n*.25}}}
  return fromBuffers(size,size,rgb,H,strength);
}
// Blocos de pedra em fiadas (muros, castelo, bases).
export function bricks({w=512,h=512,rows=8,cols=4,colors,grout=0x8a8478,seed=2,gap=3,bevel=12,strength=7}={}){
  const r=mulberry32(seed),g3=hex3(grout),rgb=new Float32Array(w*h*3),H=new Float32Array(w*h),bc=[];
  for(let i=0;i<rows*cols;i++){const c=hex3(colors[r()*colors.length|0]),v=.86+r()*.24;bc.push([c[0]*v,c[1]*v,c[2]*v])}
  const bw=w/cols,bh=h/rows;
  for(let y=0;y<h;y++){const row=Math.floor(y/bh),ly=y-row*bh,off=(row%2)*bw/2;for(let x=0;x<w;x++){const xx=(x+off)%w,col=Math.floor(xx/bw),lx=xx-col*bw,ed=Math.min(lx,bw-lx,ly,bh-ly),i=y*w+x,n=(r()-.5)*.08;
    if(ed<gap){const t=.85+n;rgb[i*3]=g3[0]*t;rgb[i*3+1]=g3[1]*t;rgb[i*3+2]=g3[2]*t;H[i]=0}
    else{const hh=Math.sqrt(clamp((ed-gap)/bevel,0,1)),c=bc[row*cols+col],s=.78+.24*hh+n;rgb[i*3]=c[0]*s;rgb[i*3+1]=c[1]*s;rgb[i*3+2]=c[2]*s;H[i]=.2+.8*hh+n*.3}}}
  return fromBuffers(w,h,rgb,H,strength);
}
// Telhas em escama: topo da textura = cumeeira.
export function roofTiles({size=256,rows=8,cols=6,color,seed=3,strength=6}={}){
  const r=mulberry32(seed),b=hex3(color),rgb=new Float32Array(size*size*3),H=new Float32Array(size*size),vr=[];
  for(let i=0;i<rows*cols;i++)vr.push(.86+r()*.26);
  for(let y=0;y<size;y++){const rv=y/size*rows,row=Math.floor(rv),fy=rv-row,off=(row%2)*.5;for(let x=0;x<size;x++){
    const fx=x/size*cols+off,col=Math.floor(fx),lx=fx-col,cw=((col%cols)+cols)%cols,yb=.7+.3*Math.sqrt(Math.max(0,1-(2*lx-1)**2)),i=y*size+x,n=(r()-.5)*.05;
    let s,h;if(fy>yb){s=.32;h=.02}else{const t=fy/yb;s=.58+.6*t;h=.15+.85*t;if(Math.min(lx,1-lx)<.035){s*=.55;h=.05}}
    const v=vr[row*cols+cw];rgb[i*3]=b[0]*s*v+n;rgb[i*3+1]=b[1]*s*v+n;rgb[i*3+2]=b[2]*s*v+n;H[i]=h}}
  return fromBuffers(size,size,rgb,H,strength);
}
// Tábuas de madeira com veios.
export function planks({size=256,count=5,color,seed=4,strength=4}={}){
  const r=mulberry32(seed),b=hex3(color),rgb=new Float32Array(size*size*3),H=new Float32Array(size*size),vr=[];
  for(let i=0;i<count;i++)vr.push(.82+r()*.3);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){const p=x/size*count,k=Math.floor(p),lx=p-k,i=y*size+x,n=(r()-.5)*.05;
    const grain=Math.sin(y/size*TAU*(3+k%3)+Math.sin(lx*7+k)*1.6+k*2)*.5+.5;
    let s,h;if(lx<.035||lx>.965){s=.45;h=0}else{s=(.8+.16*grain)*vr[k]+n;h=.7+.2*grain}
    rgb[i*3]=b[0]*s;rgb[i*3+1]=b[1]*s;rgb[i*3+2]=b[2]*s;H[i]=h}
  return fromBuffers(size,size,rgb,H,strength);
}
// Reboco com manchas suaves.
export function plaster({size=256,color,seed=5,strength=2}={}){
  const r=mulberry32(seed),b=hex3(color),rgb=new Float32Array(size*size*3),H=new Float32Array(size*size);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){const u=x/size*TAU,v=y/size*TAU,i=y*size+x,n=(r()-.5)*.05;
    const m=(Math.sin(u*2+Math.sin(v*3))*Math.cos(v*2)+Math.sin(u*5+v*3)*.5)*.04;const s=.95+m+n;
    rgb[i*3]=b[0]*s;rgb[i*3+1]=b[1]*s;rgb[i*3+2]=b[2]*s;H[i]=m*4+n*2}
  return fromBuffers(size,size,rgb,H,strength);
}
export function grassDetail(){return paint(256,256,(g,w,h)=>{const r=mulberry32(5);g.fillStyle='#ececec';g.fillRect(0,0,w,h);for(let i=0;i<6000;i++){const v=195+r()*60|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(r()*w,r()*h,1+r()*2,2+r()*5)}})}
export function waterNormal(size=256){
  const r=mulberry32(9),H=new Float32Array(size*size),W=[];for(let i=0;i<9;i++)W.push([1+(r()*5|0),(r()*9|0)-4,r()*TAU,.4+r()*.6]);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){let h=0;for(const [a,b,p,amp] of W)h+=Math.sin(TAU*(a*x/size+b*y/size)+p)*amp/(a+Math.abs(b));H[y*size+x]=h}
  return normalFromHeight(H,size,size,30);
}
// Filetes de água (cascatas da fonte e queda d'água).
export function streamTex(){return paint(64,256,(g,w,h)=>{const r=mulberry32(12);g.clearRect(0,0,w,h);const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'rgba(160,220,255,.15)');gr.addColorStop(.5,'rgba(210,240,255,.75)');gr.addColorStop(1,'rgba(160,220,255,.15)');g.fillStyle=gr;g.fillRect(0,0,w,h);
  for(let i=0;i<70;i++){const x=r()*w,y=r()*h,l=20+r()*70,a=.25+r()*.6;g.fillStyle=`rgba(255,255,255,${a})`;for(const oy of[-h,0,h])g.fillRect(x,y+oy,1+r()*2.5,l)}})}
// Círculo mágico (runas, hexagrama) — branco, tingido pelo material.
export function magicCircle(){return paint(512,512,(g,w)=>{const c=w/2,r=mulberry32(13);g.strokeStyle='#fff';g.fillStyle='#fff';g.shadowColor='#fff';g.shadowBlur=10;g.lineCap='round';
  const ring=(rad,lw)=>{g.lineWidth=lw;g.beginPath();g.arc(c,c,rad,0,TAU);g.stroke()};
  ring(240,6);ring(224,2.5);ring(186,4);ring(112,3);ring(40,3);
  for(let i=0;i<40;i++){const a=i/40*TAU,x=c+Math.cos(a)*205,y=c+Math.sin(a)*205;g.save();g.translate(x,y);g.rotate(a+Math.PI/2);g.lineWidth=2.5;g.beginPath();const t=r()*4|0;if(t===0){g.moveTo(-6,-7);g.lineTo(0,7);g.lineTo(6,-7)}else if(t===1){g.moveTo(-6,0);g.lineTo(6,0);g.moveTo(0,-7);g.lineTo(0,7)}else if(t===2){g.arc(0,0,6,0,Math.PI*1.5)}else{g.moveTo(-6,-6);g.lineTo(6,6);g.moveTo(-6,6);g.lineTo(0,0)}g.stroke();g.restore()}
  g.lineWidth=3.5;for(const o of[0,Math.PI]){g.beginPath();for(let k=0;k<=3;k++){const a=o+k/3*TAU-Math.PI/2;const x=c+Math.cos(a)*180,y=c+Math.sin(a)*180;k?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}
  for(let k=0;k<6;k++){const a=k/6*TAU-Math.PI/2;g.lineWidth=2.5;g.beginPath();g.arc(c+Math.cos(a)*186,c+Math.sin(a)*186,16,0,TAU);g.stroke()}
  g.lineWidth=2.5;g.beginPath();for(let k=0;k<=16;k++){const a=k/16*TAU,rr=k%2?60:108;const x=c+Math.cos(a)*rr,y=c+Math.sin(a)*rr;k?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();
  g.beginPath();g.arc(c,c,14,0,TAU);g.fill()},{repeat:false})}
// Mancha de chamuscado (decalque de impacto de fogo).
export function scorch(){return paint(128,128,(g,w)=>{const gr=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);gr.addColorStop(0,'rgba(20,10,5,.85)');gr.addColorStop(.55,'rgba(40,20,10,.55)');gr.addColorStop(1,'rgba(40,20,10,0)');g.fillStyle=gr;g.fillRect(0,0,w,w)},{repeat:false})}
// Estandarte azul com emblema dourado e cauda de andorinha.
export function banner(){return paint(128,320,(g,w,h)=>{g.clearRect(0,0,w,h);const sh=()=>{g.beginPath();g.moveTo(4,0);g.lineTo(w-4,0);g.lineTo(w-4,h-4);g.lineTo(w/2,h-46);g.lineTo(4,h-4);g.closePath()};
  const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'#1d36a0');gr.addColorStop(.5,'#2d50cc');gr.addColorStop(1,'#1d36a0');g.fillStyle=gr;sh();g.fill();
  g.strokeStyle='#f0bd55';g.lineWidth=7;sh();g.stroke();g.lineWidth=2;g.strokeStyle='#ffe3a0';g.beginPath();g.moveTo(14,14);g.lineTo(w-14,14);g.lineTo(w-14,h-24);g.lineTo(w/2,h-60);g.lineTo(14,h-24);g.closePath();g.stroke();
  g.fillStyle='#f0bd55';g.save();g.translate(w/2,140);g.beginPath();for(let k=0;k<8;k++){const a=k/8*TAU-Math.PI/2,rr=k%2?14:46;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.closePath();g.fill();g.fillStyle='#2d50cc';g.beginPath();g.moveTo(0,-18);g.lineTo(13,0);g.lineTo(0,18);g.lineTo(-13,0);g.closePath();g.fill();g.fillStyle='#bfe9ff';g.beginPath();g.moveTo(0,-9);g.lineTo(6,0);g.lineTo(0,9);g.lineTo(-6,0);g.closePath();g.fill();g.restore();
  g.fillStyle='#f0bd55';g.fillRect(0,0,w,10)},{repeat:false})}
// Brasão em forma de escudo (painéis da fonte e barracas).
export function shield(){return paint(128,160,(g,w,h)=>{g.clearRect(0,0,w,h);const sh=()=>{g.beginPath();g.moveTo(6,6);g.lineTo(w-6,6);g.lineTo(w-6,80);g.quadraticCurveTo(w-10,130,w/2,h-4);g.quadraticCurveTo(10,130,6,80);g.closePath()};
  g.fillStyle='#2546bd';sh();g.fill();g.lineWidth=8;g.strokeStyle='#f0bd55';sh();g.stroke();
  g.fillStyle='#f0bd55';g.save();g.translate(w/2,72);g.beginPath();for(let k=0;k<8;k++){const a=k/8*TAU-Math.PI/2,rr=k%2?10:34;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.closePath();g.fill();g.fillStyle='#bfe9ff';g.beginPath();g.moveTo(0,-8);g.lineTo(6,0);g.lineTo(0,8);g.lineTo(-6,0);g.closePath();g.fill();g.restore()},{repeat:false})}
export function target(){return paint(128,128,(g)=>{['#c8261f','#f3ead6','#c8261f','#f3ead6','#c8261f'].forEach((col,i)=>{g.fillStyle=col;g.beginPath();g.arc(64,64,62-i*12.5,0,TAU);g.fill()})},{repeat:false})}
export function awning(c1,c2){return paint(256,64,(g,w,h)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?c2:c1;g.fillRect(i*w/8,0,w/8,h)}g.fillStyle='rgba(0,0,0,.12)';g.fillRect(0,h-6,w,6)})}
export function valance(c1,c2){return paint(256,48,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<8;i++){g.fillStyle=i%2?c2:c1;g.beginPath();g.moveTo(i*w/8,0);g.lineTo((i+1)*w/8,0);g.lineTo((i+1)*w/8,h*.45);g.arc((i+.5)*w/8,h*.45,w/16,0,Math.PI);g.closePath();g.fill()}})}
export function sparkle(){return paint(64,64,(g,w)=>{const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.25,'rgba(255,255,255,.6)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,w)},{repeat:false})}

// Rosto anime pintado no UV da esfera (frente em u=.25). blink = olhos fechados.
export function face({blink=false}={}){return paint(2048,1024,(g,w,h)=>{
  g.fillStyle='#f6c6a0';g.fillRect(0,0,w,h);
  const cx=w*.25,ey=h*.55;g.lineCap='round';g.lineJoin='round';
  for(const s of[-1,1]){const bx=cx+s*150,by=ey+70,gr=g.createRadialGradient(bx,by,0,bx,by,50);gr.addColorStop(0,'rgba(255,120,128,.42)');gr.addColorStop(1,'rgba(255,120,128,0)');g.fillStyle=gr;g.fillRect(bx-55,by-55,110,110)}
  for(const s of[-1,1]){const x=cx+s*98,y=ey;
    if(blink){g.strokeStyle='#1b1020';g.lineWidth=10;g.beginPath();g.moveTo(x-s*36,y+8);g.quadraticCurveTo(x,y+26,x+s*44,y+4);g.stroke()}
    else{
      g.save();g.beginPath();g.moveTo(x-s*36,y-26);g.quadraticCurveTo(x,y-58,x+s*42,y-30);g.quadraticCurveTo(x+s*46,y+20,x+s*22,y+48);g.quadraticCurveTo(x,y+56,x-s*24,y+46);g.quadraticCurveTo(x-s*44,y+10,x-s*36,y-26);g.closePath();g.fillStyle='#fff';g.fill();g.clip();
      const ig=g.createLinearGradient(0,y-46,0,y+50);ig.addColorStop(0,'#120d3c');ig.addColorStop(.38,'#2a44c8');ig.addColorStop(.78,'#4f9cf5');ig.addColorStop(1,'#a7e2ff');
      g.fillStyle=ig;g.beginPath();g.ellipse(x-s*4,y+8,30,44,0,0,TAU);g.fill();g.strokeStyle='#100a30';g.lineWidth=4;g.stroke();
      g.fillStyle='#0a0720';g.beginPath();g.ellipse(x-s*4,y+4,12,20,0,0,TAU);g.fill();
      g.fillStyle='rgba(150,225,255,.75)';g.beginPath();g.ellipse(x-s*4,y+32,16,7,0,0,TAU);g.fill();
      g.fillStyle='rgba(20,10,50,.35)';g.fillRect(x-60,y-60,120,22);
      g.restore();
      g.fillStyle='#fff';g.beginPath();g.ellipse(x-s*4-11,y-12,10,13,-.4,0,TAU);g.fill();g.beginPath();g.arc(x-s*4+12,y+22,5,0,TAU);g.fill();
      g.strokeStyle='#1b1020';g.lineWidth=12;g.beginPath();g.moveTo(x-s*40,y-22);g.quadraticCurveTo(x,y-62,x+s*44,y-30);g.lineTo(x+s*58,y-40);g.stroke();
      g.lineWidth=4;g.beginPath();g.moveTo(x-s*18,y+50);g.quadraticCurveTo(x+s*4,y+56,x+s*26,y+46);g.stroke();
    }
    g.strokeStyle='#241612';g.lineWidth=12;g.beginPath();g.moveTo(x-s*34,y-72);g.quadraticCurveTo(x+s*6,y-90,x+s*44,y-84);g.stroke();
  }
  g.fillStyle='rgba(200,120,96,.65)';g.beginPath();g.ellipse(cx,ey+58,5,4,0,0,TAU);g.fill();
  g.strokeStyle='#7a2d30';g.lineWidth=6;g.beginPath();g.moveTo(cx-16,ey+102);g.quadraticCurveTo(cx+2,ey+110,cx+18,ey+100);g.stroke();
})}
// Tecido do casaco (UV do torno: frente em u=0).
export function coat(){return paint(1024,512,(g,w,h)=>{
  g.fillStyle='#5b31c6';g.fillRect(0,0,w,h);
  for(let i=0;i<28;i++){g.fillStyle=`rgba(25,0,70,${i%2?.1:.04})`;g.fillRect(i*w/28,0,w/56,h)}
  const fo=w*.05;g.fillStyle='#2c1766';g.fillRect(0,0,fo,h);g.fillRect(w-fo,0,fo,h);
  g.fillStyle='#f0bd55';g.fillRect(fo,0,12,h);g.fillRect(w-fo-12,0,12,h);
  g.fillStyle='#3a1c86';g.fillRect(0,h-92,w,58);g.fillStyle='#f0bd55';g.fillRect(0,h-34,w,34);g.fillRect(0,h-98,w,6);
  for(let x=14;x<w;x+=52){g.beginPath();g.moveTo(x,h-63);g.lineTo(x+11,h-80);g.lineTo(x+22,h-63);g.lineTo(x+11,h-46);g.closePath();g.fill();g.fillRect(x+28,h-66,16,5);g.fillRect(x+34,h-74,4,20)}
},{repeat:false})}
