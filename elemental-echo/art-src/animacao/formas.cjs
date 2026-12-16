const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs')
;(async()=>{let cv=createCanvas(24*160,25*160),g=cv.getContext('2d')
for(let n=0;n<24;n++)for(let f=0;f<25;f++)g.drawImage(await loadImage('formas/'+(n>>3)+(n%8)+'_'+String(f).padStart(2,'0')+'.png'),n*160,f*160,160,160)
fs.writeFileSync('echo/formas.webp',cv.toBuffer('image/webp',87))})()
