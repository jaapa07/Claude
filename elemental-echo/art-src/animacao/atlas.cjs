const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs')
;(async()=>{
let cv=createCanvas(24*168,20*168),c=cv.getContext('2d')
for(let h=0;h<3;h++)for(let d=0;d<8;d++)for(let i=0;i<20;i++)c.drawImage(await loadImage('poses/'+h+d+'_'+String(i).padStart(2,'0')+'.png'),(h*8+d)*168,i*168,168,168)
fs.writeFileSync('echo/strikes.webp',cv.toBuffer('image/webp',91))
})()
