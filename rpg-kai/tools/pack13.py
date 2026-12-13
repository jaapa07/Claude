# anexa as animações do Kai (extract13) ao atlas; grava pontas da vara de pesca em tools/kai_tips.json
import json,pickle,sys,numpy as np
from PIL import Image
S=pickle.load(open(sys.argv[1],'rb'))
at=Image.open('../atlas.webp').convert('RGBA');F=json.load(open('../atlas.json'))
for k in [k for k in F if k.startswith('kai_')]:del F[k]
H0=max(f[1]+f[3] for v in F.values() for f in v if f)
W=at.width;x=0;y=H0+2;rh=0;place=[]
for k,fl in S.items():
    for i,((w,h),b) in enumerate(fl):
        if x+w>W:x=0;y+=rh+2;rh=0
        place.append((k,i,x,y,w,h,b));x+=w+2;rh=max(rh,h)
out=Image.new('RGBA',(W,y+rh+2));out.paste(at.crop((0,0,W,min(at.height,H0+1))),(0,0))
tips={}
for k,i,x,y,w,h,b in place:
    im=Image.frombytes('RGBA',(w,h),b);out.paste(im,(x,y));F.setdefault(k,[]).append([x,y,w,h])
    if k=='kai_fish':
        a=np.array(im)[...,3]>128;ys,xs=np.where(a[:int(h*.55)]);j=np.argmax(xs*3-ys);tips[i]=[int(xs[j]-w/2),int(ys[j]-h)]
out.save('../atlas.webp',quality=95,method=6,alpha_quality=100)
json.dump(F,open('../atlas.json','w'),separators=(',',':'))
json.dump(tips,open('kai_tips.json','w'));print(out.size,len(place),tips)
