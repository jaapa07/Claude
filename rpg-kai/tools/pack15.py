# anexa os barris quebráveis ao atlas, já reduzidos (barril ~58 px = 2x da tela)
import json,pickle,sys
from PIL import Image
S=pickle.load(open(sys.argv[1],'rb'));SC={'brl_wood':.4,'brl_iron':.4,'brl_magic':.4,'brl_var':.7,'brl_debris':.55}
at=Image.open('../atlas.webp').convert('RGBA');F=json.load(open('../atlas.json'))
for k in [k for k in F if k.startswith('brl_')]:del F[k]
H0=max(f[1]+f[3] for v in F.values() for f in v if f);W=at.width;x=0;y=H0+2;rh=0;place=[]
for k,fl in S.items():
    for (w,h),b in fl:
        im=Image.frombytes('RGBA',(w,h),b);im=im.resize((max(1,round(w*SC[k])),max(1,round(h*SC[k]))),Image.LANCZOS)
        if x+im.width>W:x=0;y+=rh+2;rh=0
        place.append((k,x,y,im));x+=im.width+2;rh=max(rh,im.height)
out=Image.new('RGBA',(W,y+rh+2));out.paste(at.crop((0,0,W,min(at.height,H0+1))),(0,0))
for k,x,y,im in place:out.paste(im,(x,y));F.setdefault(k,[]).append([x,y,im.width,im.height])
out.save('../atlas.webp',quality=95,method=6,alpha_quality=100);json.dump(F,open('../atlas.json','w'),separators=(',',':'))
print(out.size,{k:F[k][0][2:] for k in S})
