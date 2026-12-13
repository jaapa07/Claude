# anexa os ícones do extract9 ao atlas (lossless) e cria apelidos de equipamentos
import json,pickle,sys
from PIL import Image
S=pickle.load(open(sys.argv[1],'rb'))
at=Image.open('../atlas.webp').convert('RGBA');F=json.load(open('../atlas.json'))
for k in [k for k in F if k.startswith('i9_')]:del F[k]
H0=max(f[1]+f[3] for v in F.values() for f in v if f)
W=at.width;x=0;y=H0+2;rh=0;place=[]
for k,v in S.items():
    if k in('i9_bag',):continue
    (w,h),b=v[0]
    if x+w>W:x=0;y+=rh+2;rh=0
    place.append((k,x,y,w,h,b));x+=w+2;rh=max(rh,h)
NH=y+rh+2
out=Image.new('RGBA',(W,max(NH,at.height)));out.paste(at.crop((0,0,W,min(at.height,H0+1))),(0,0))
for k,x,y,w,h,b in place:
    out.paste(Image.frombytes('RGBA',(w,h),b),(x,y));F[k]=[[x,y,w,h]]
AL={'q_aurora_bow':'i9_bow2','q_aurora_staff':'i9_stf1','q_aurora_shield':'i9_sh3','q_aurora_sword':'i9_rar5','q_legend_sword':'i9_rar4','q_mage_staff':'i9_stf2'}
for a,b in AL.items():F[a]=F[b]
out.save('../atlas.webp',quality=95,method=6,alpha_quality=100)
json.dump(F,open('../atlas.json','w'),separators=(',',':'))
print(out.size,len(place))
