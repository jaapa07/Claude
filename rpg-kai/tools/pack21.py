# Pack 21: placeholders recoloridos (classes Ninja e Taekwondo, conjunto Astral, poeira estelar)
import json
import numpy as np
from PIL import Image
A=Image.open('atlas.webp').convert('RGBA');F=json.load(open('atlas.json'))
def ramp(im,lo,mid,hi,keep=0.0):
  a=np.asarray(im).astype(np.float32)/255;rgb=a[...,:3];al=a[...,3:]
  l=(rgb.max(-1)+rgb.min(-1))/2;t=np.clip((l-.08)*1.5,0,1)[...,None]
  lo,mid,hi=map(np.array,(lo,mid,hi));out=np.where(t<.5,lo+(mid-lo)*(t/.5),mid+(hi-mid)*((t-.5)/.5))
  out=out*(1-keep)+rgb*keep
  return Image.fromarray((np.concatenate([np.clip(out,0,1),al],-1)*255).astype(np.uint8))
def crop(k,i=0):f=F[k][i];return A.crop((f[0],f[1],f[0]+f[2],f[1]+f[3]))
PAL={'ninja':([.04,.05,.12],[.18,.22,.42],[.75,.82,1.0]),'kage':([.06,.0,.1],[.32,.08,.42],[.95,.6,1.0]),
 'lutador':([.25,.22,.25],[.82,.8,.8],[1,1,1]),'faixapreta':([.03,.03,.03],[.55,.08,.08],[1,.85,.75]),
 'astral':([.05,.04,.22],[.35,.45,.95],[.95,1,1]),'star':([.12,.04,.3],[.6,.35,1],[1,.95,1])}
new={}
for r in range(4):
  for row in range(3):
    for line,src in [('ninja',f'ce_assassino_{row}{r}'),('kage',f'ce_assassino_{row}{r}')]:new[f'ce_{line}_{row}{r}']=[ramp(crop(src),*PAL[line],keep=.25)]
    s={0:f'ce_arqueiro_2{r}',1:f'ce_guerreiro_1{r}',2:f'ce_guerreiro_2{r}'}[row]
    for line in['lutador','faixapreta']:new[f'ce_{line}_{row}{r}']=[ramp(crop(s),*PAL[line],keep=.2)]
for k,src in[('ninja','assassino'),('kage','assassino'),('lutador','monge'),('faixapreta','monge')]:new['cp_'+k]=[ramp(crop('cp_'+src,i),*PAL[k],keep=.3) for i in range(len(F['cp_'+src]))]
for t in['sword','axe','spear','bow','staff','shield','helmet','armor','gloves','boots','cloak','ring','amulet']:new['q_astral_'+t]=[ramp(crop('q_eterno_'+t),*PAL['astral'],keep=.1)]
new['g_star']=[ramp(crop('g_cry1'),*PAL['star'])]
H0=max(f[1]+f[3] for v in F.values() for f in v)+4;x=0;y=H0;rh=0;pos={}
for k,fr in new.items():
  for im in fr:
    if x+im.width>2048:x=0;y+=rh+2;rh=0
    pos.setdefault(k,[]).append((im,x,y));x+=im.width+2;rh=max(rh,im.height)
B=Image.new('RGBA',(A.width,y+rh+2),(0,0,0,0));B.paste(A,(0,0))
for k,L in pos.items():F[k]=[[x,y,im.width,im.height] for im,x,y in L];[B.paste(im,(x,y)) for im,x,y in L]
B.save('atlas.webp',quality=95,method=6,alpha_quality=100);json.dump(F,open('atlas.json','w'),separators=(',',':'))
print(B.size,len(new))
