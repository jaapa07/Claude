# troca 18 sprites pelos refinados (mesma altura do antigo) e limpa fragmentos soltos de animações/baús
import json,pickle,re,sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
S=pickle.load(open(sys.argv[1],'rb'))
at=Image.open('../atlas.webp').convert('RGBA');F=json.load(open('../atlas.json'))
A=np.array(at)
# 1) limpeza: componentes pequenos encostados na borda do quadro
PAT=r'(ogre_|wolf_|bat_|slime_|npc_|o_chests|goblin_|sora_|hero_hurt|gs_flee|gs_die|g_key|g_cry|g_scale|fk_bf_hp|fk_i_milk|g_hide|g_horn|g_fluid|o_extra4)'
done=set();cl=0
for k in [k for k in F if re.match(PAT,k)]:
    for f in F[k]:
        if not f or tuple(f) in done:continue
        done.add(tuple(f));x,y,w,h=f
        a=A[y:y+h,x:x+w];m=a[...,3]>20
        lab,n=nd.label(m,structure=np.ones((3,3)))
        if n<2:continue
        ar=nd.sum(m,lab,range(1,n+1));big=ar.max();bi=int(np.argmax(ar))+1
        bys,bxs=np.where(lab==bi);bot=bys.max()
        for i in range(1,n+1):
            if i==bi:continue
            ys,xs=np.where(lab==i);edge=xs.min()==0 or xs.max()==w-1 or ys.min()==0 or ys.max()==h-1
            label=k.startswith('o_chests') and ys.min()>bot-4   # texto embaixo do baú
            line=(ys.max()-ys.min()<=3 and xs.max()-xs.min()>8)
            if (edge and ar[i-1]<.12*big) or label or (line and ar[i-1]<.12*big):
                a[lab==i]=0;cl+=1
print('fragmentos removidos',cl)
# 2) sprites refinados: anexa embaixo
at=Image.fromarray(A)
H0=max(f[1]+f[3] for v in F.values() for f in v if f)
W=at.width;x=0;y=H0+2;rh=0;place=[]
for k,((w,h),b) in S.items():
    im=Image.frombytes('RGBA',(w,h),b);oh=F[k][0][3];nh=oh;nw=max(1,round(w*nh/h))
    im=im.resize((nw,nh),Image.LANCZOS);al=np.array(im);al[...,3]=np.where(al[...,3]>100,255,0);im=Image.fromarray(al)
    if x+nw>W:x=0;y+=rh+2;rh=0
    place.append((k,x,y,im));x+=nw+2;rh=max(rh,nh)
out=Image.new('RGBA',(W,y+rh+2));out.paste(at.crop((0,0,W,min(at.height,H0+1))),(0,0))
for k,x,y,im in place:out.paste(im,(x,y));F[k]=[[x,y,im.width,im.height]]
out.save('../atlas.webp',quality=95,method=6,alpha_quality=100)
json.dump(F,open('../atlas.json','w'),separators=(',',':'))
print(out.size)
