# Pack 19: ícones dos conjuntos Abissal (de q_legend) e Eterno (de q_aurora) por recoloração
import json, colorsys
import numpy as np
from PIL import Image
A=Image.open('atlas.webp').convert('RGBA');F=json.load(open('atlas.json'))
TY=['sword','axe','spear','bow','staff','shield','helmet','armor','gloves','boots','cloak','ring','amulet']
def recolor(im,mode):
  a=np.asarray(im).astype(np.float32)/255;rgb=a[...,:3];al=a[...,3:]
  mx=rgb.max(-1);mn=rgb.min(-1);l=(mx+mn)/2
  if mode=='abismo':  # violeta profundo com brilho magenta
    lo=np.array([.10,.03,.20]);mid=np.array([.45,.18,.78]);hi=np.array([1.0,.62,1.0])
    t=np.clip((l-.12)*1.7,0,1)[...,None];out=np.where(t<.55,lo+(mid-lo)*(t/.55),mid+(hi-mid)*((t-.55)/.45))
  else:  # eterno: ouro claro e branco
    lo=np.array([.42,.24,.05]);mid=np.array([.93,.72,.25]);hi=np.array([1.0,1.0,.92])
    t=np.clip((l-.1)*1.6,0,1)[...,None];out=np.where(t<.5,lo+(mid-lo)*(t/.5),mid+(hi-mid)*((t-.5)/.5))
  sat=(mx-mn)[...,None];out=out*(0.85+0.15*sat)
  o=np.concatenate([np.clip(out,0,1),al],-1)
  return Image.fromarray((o*255).astype(np.uint8))
H0=max(f[1]+f[3] for v in F.values() for f in v)+4
x=0;y=H0;rh=0;new={}
for src,dst,mode in[('legend','abismo','abismo'),('aurora','eterno','eterno')]:
  for t in TY:
    f=F[f'q_{("legend" if t in("bow","staff","axe") else src)}_{t}'][0];im=A.crop((f[0],f[1],f[0]+f[2],f[1]+f[3]));im=recolor(im,mode)
    if x+im.width>2048:x=0;y+=rh+2;rh=0
    new[f'q_{dst}_{t}']=(im,x,y);x+=im.width+2;rh=max(rh,im.height)
H=y+rh+2
B=Image.new('RGBA',(A.width,H),(0,0,0,0));B.paste(A,(0,0))
for k,(im,x,y) in new.items():B.paste(im,(x,y));F[k]=[[x,y,im.width,im.height]]
B.save('atlas.webp',quality=95,method=6,alpha_quality=100);json.dump(F,open('atlas.json','w'),separators=(',',':'))
print(B.size,len(new))
