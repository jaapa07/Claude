# anexa os ícones da folha de conjuntos (extract11) ao atlas e aponta q_<conjunto>_<peça> para eles
import json,pickle,sys
from PIL import Image
S=pickle.load(open(sys.argv[1],'rb'))
at=Image.open('../atlas.webp').convert('RGBA');F=json.load(open('../atlas.json'))
for k in [k for k in F if k.startswith('i11_')]:del F[k]
H0=max(f[1]+f[3] for v in F.values() for f in v if f)
W=at.width;x=0;y=H0+2;rh=0;place=[]
for k,v in S.items():
    (w,h),b=v[0]
    if x+w>W:x=0;y+=rh+2;rh=0
    place.append((k,x,y,w,h,b));x+=w+2;rh=max(rh,h)
NH=y+rh+2
out=Image.new('RGBA',(W,NH));out.paste(at.crop((0,0,W,min(at.height,H0+1))),(0,0))
for k,x,y,w,h,b in place:
    out.paste(Image.frombytes('RGBA',(w,h),b),(x,y));F[k]=[[x,y,w,h]]
WEP={'bronze':'sword','iron':'sword','steel':'sword','ranger':'bow','mage':'staff','knight':'sword','shadow':'sword','legend':'axe','aurora':'spear'}
for s,wt in WEP.items():
    F[f'q_{s}_{wt}']=F[f'i11_{s}_weapon']
    for t in 'shield helmet armor gloves boots cloak ring amulet'.split():F[f'q_{s}_{t}']=F[f'i11_{s}_{t}']
out.save('../atlas.webp',quality=95,method=6,alpha_quality=100)
json.dump(F,open('../atlas.json','w'),separators=(',',':'))
print(out.size,len(place))
