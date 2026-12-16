// Profundidade 2.5D: luz por reino, sombras direcionais, sombras de nuvens, névoa de distância e tremor de câmera.
// state.gfx === 1 (modo leve) desliga luz, nuvens e névoa e usa resolução 1×.
// [escuridão, cor da escuridão, tinta, opacidade da tinta, névoa ao fundo, ângulo do sol]
const LIGHT=[
 [0,'#0b1730','#cfeaff',.07,'#e8f6ff',-.6],
 [.22,'#2a0805','#ff7a2a',.10,'#ff9a52',-.9],
 [.16,'#06180c','#3c8a48',.09,'#bfe7b0',-.4],
 [0,'#2a1606','#ffcf6a',.10,'#ffe7b0',-1.1],
 [0,'#0b1730','#d8f0ff',.05,'#ffffff',-.7],
 [.56,'#050a26','#3a4fb0',.10,'#9fb8ff',-.5],
 [.12,'#14100c','#a08a70',.07,'#d9cfc0',-.8],
 [.48,'#12051f','#a050ff',.10,'#e0b8ff',-.6]
]
const lightCv=typeof document!=='undefined'?document.createElement('canvas'):null
function heavy(){return state.gfx!==1}
// Sombras: base de contato e uma sombra projetada pelo sol do reino.
function shadow(x,y,r){
 let L=LIGHT[realm||0],a=L[5]
 if(heavy()&&!L[0]){c.save();c.translate(x,y);c.transform(1,0,-.9*Math.sin(a),1,0,0);oval(-r*.25*Math.cos(a),r*.08,r*1.05,r*.32,'#0d2a3626');c.restore()}
 oval(x+5,y,r,r*.36,L[0]>.3?'#00000055':'#153c4a39')
}
// Nuvens passando pelo chão (mundo).
function clouds(){
 if(!heavy()||LIGHT[realm][0]>.3)return
 for(let i=0;i<6;i++){
  let x=((i*1373+clock*(18+i*3))%4200)-2100,y=((i*911)%3000)-1500+120*Math.sin(clock*.05+i)
  if(Math.abs(x-p.x)>w/z+600||Math.abs(y-p.y)>h/z+500)continue
  let g=c.createRadialGradient(x,y,0,x,y,420);g.addColorStop(0,'#0b1d2a2e');g.addColorStop(.6,'#0b1d2a18');g.addColorStop(1,'#0b1d2a00')
  c.save();c.translate(x,y);c.scale(1.6,.7);c.translate(-x,-y);oval(x,y,420,420,g);c.restore()
 }
}
// Fontes de luz no mundo: heróis, ecos, pulsos, brasas, braseiros, portal, selo e anéis.
function lights(){
 let out=[[p.x,p.y-40,300,1]]
 for(let e of echoes)out.push([e.x,e.y-40,190,.8])
 for(let q of rings)out.push([q.x,q.y,180,.7])
 for(let s of shots)out.push([s.x,s.y,90,.6])
 for(let e of embers)out.push([e.x,e.y,80,.5])
 for(let f of frost)if(f.lava)out.push([f.x,f.y,f.r*1.4,.8])
 if(active&&mode===13)for(let q of points)if(q.lit>0)out.push([q.x,q.y-30,260,1])
 if(active&&mode===12&&points[0])out.push([points[0].x,points[0].y-50,220,.9])
 if(portal&&!portal.done)out.push([portal.x,portal.y-60,ready()?360:200,1])
 for(let o of rooms)if(o.done&&!o.idle)out.push([o.x,o.y,260,.45])
 for(let m of mobs)if(m.guard)out.push([m.x,m.y-50,200,.6])
 return out
}
function lighting(){
 if(!heavy()||!lightCv)return
 let L=LIGHT[realm]
 if(L[0]>0){
  if(lightCv.width!==Math.ceil(w/2)||lightCv.height!==Math.ceil(h/2)){lightCv.width=Math.ceil(w/2);lightCv.height=Math.ceil(h/2)}
  let g=lightCv.getContext('2d'),k=.5
  g.globalCompositeOperation='source-over';g.clearRect(0,0,lightCv.width,lightCv.height)
  g.globalAlpha=L[0]+(rift?.06:0);g.fillStyle=L[1];g.fillRect(0,0,lightCv.width,lightCv.height);g.globalAlpha=1
  g.globalCompositeOperation='destination-out'
  for(let [x,y,r,s] of lights()){
   let X=((x-p.x)*z+w*.5)*k,Y=((y-p.y)*z+h*.55)*k,R=r*z*k
   if(X<-R||Y<-R||X>lightCv.width+R||Y>lightCv.height+R)continue
   let gr=g.createRadialGradient(X,Y,0,X,Y,R);gr.addColorStop(0,'rgba(0,0,0,'+s+')');gr.addColorStop(1,'rgba(0,0,0,0)')
   g.fillStyle=gr;g.fillRect(X-R,Y-R,2*R,2*R)
  }
  c.drawImage(lightCv,0,0,w,h)
 }
 c.globalAlpha=L[3];c.fillStyle=L[2];c.fillRect(0,0,w,h)
 // Névoa de distância: o topo da tela (mais longe da câmera) fica mais claro e suave.
 let fog=c.createLinearGradient(0,0,0,h*.42);fog.addColorStop(0,L[4]);fog.addColorStop(1,L[4].slice(0,7)+'00')
 c.globalAlpha=L[0]>.3?.10:.22;c.fillStyle=fog;c.fillRect(0,0,w,h*.42);c.globalAlpha=1
}
// Tremor de câmera: deslocamento que decai.
function camShake(dt){
 quake=Math.max(0,quake-dt*28)
 if(!quake)return [0,0]
 return [(Math.random()-.5)*quake,(Math.random()-.5)*quake]
}
