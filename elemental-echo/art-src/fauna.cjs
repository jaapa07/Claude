const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs')
loadImage('art-src/fauna.png').then(img=>{
 let sheet=createCanvas(1024,1024),g=sheet.getContext('2d')
 fs.mkdirSync('fauna',{recursive:true})
 for(let i=0;i<16;i++){
 let j=i>>2,k=i%4,X=[0,314,626,940][k],Y=[0,313,624,936][j],W=[314,626,940,1254][k]-X,H=[313,624,936,1254][j]-Y
 let tile=createCanvas(W,H),b=tile.getContext('2d');b.drawImage(img,-X,-Y)
 let data=b.getImageData(0,0,W,H),d=data.data
 // Remove isolated edge fragments while retaining internal detached details
 let seen=new Uint8Array(W*H),left=W,right=0,top=H,bot=0
 for(let n=0;n<W*H;n++){
 if(seen[n]||d[4*n+3]<10)continue
 let q=[n],edges=false;seen[n]=1
 for(let p of q){
 let x=p%W,y=Math.floor(p/W)
 if(x<2||x>=W-2||y<2||y>=H-2)edges=true
 for(let u of [p-1,p+1,p-W,p+W])if(u>=0&&u<W*H&&!seen[u]&&Math.abs(u%W-x)<2&&d[4*u+3]>=10){q.push(u);seen[u]=1}
 }
 if(q.length<(edges?2700:20)){for(let p of q)d[4*p+3]=0;continue}
 for(let p of q){let x=p%W,y=Math.floor(p/W);left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bot=Math.max(bot,y)}
 }
 for(let n=3;n<d.length;n+=4)if(d[n]<10)d[n]=0
 b.putImageData(data,0,0);let s=236/Math.max(W,H);g.drawImage(tile,k*256+128-W*s/2,j*256+248-H*s,W*s,H*s)
 fs.writeFileSync('fauna/'+(24+i)+'.png',tile.toBuffer('image/png'))
 }
 fs.writeFileSync('echo/fauna.webp',sheet.toBuffer('image/webp',94))
})
