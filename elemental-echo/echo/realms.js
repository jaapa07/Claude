// Each boss adds an arena pattern to the shared enemy logic.
const signs=['Granizo','Erupções','Raízes','Dunas','Vendaval','Estrelas','Colunas','Prismas']
function realmPattern(dt){
 if(!active||!mobs.length||state.stage<4)return
 let boss=mode===9
 if(!boss&&sector!==3)return
 const period=boss?3.9:6.3
 if(Math.floor(elapsed/period)===Math.floor((elapsed+dt)/period))return
 const a=elapsed*1.37
 function ray(i,n,r,size,delay){danger(at(active,r*cos(a+i*tau/n),r*sin(a+i*tau/n)),size,delay)}
 switch(realm){
 case 0:
  for(let i=-2;i<=2;i++)danger(at(active,100*i,p.y-active.y),53,1.4)
  break
 case 1:
  danger(p,130,1.5);danger(active,73,2.2);break
 case 2:
  for(let i=0;i<6;i++)ray(i,6,152,64,1.4)
  break
 case 3:
  for(let i=-2;i<=2;i++)danger(at(active,0,i*90),63,1.1+.16*i)
  break
 case 4:
  for(let i=0;i<8;i++)ray(i,8,150,60,1+.15*i)
  break
 case 5:
  for(let i=0;i<12;i++)shots.push({...at(active,220*cos(a+i*tau/12),220*sin(a+i*tau/12)),vx:-110*cos(a+i*tau/12),vy:-110*sin(a+i*tau/12),life:3.8})
  break
 case 6:
  for(let i=-1;i<=1;i++)for(let j of [-1,1])danger(at(active,155*j,125*i),75,1.6)
  break
 case 7:
  for(let i=0;i<3;i++)ray(i,3,118,86,1.3)
  danger(p,75,2);break
 }
}
