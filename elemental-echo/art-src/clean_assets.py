# Limpa halos coloridos das folhas 4x3 e gera atlas 4x3 de células 256 px, objeto centrado e apoiado na base.
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
C=256
def clean(src,dst,preview):
    a=np.array(Image.open(src).convert('RGBA')).astype(np.float32)
    H,W=a.shape[:2];cw,ch=W/4,H/3
    out=Image.new('RGBA',(C*4,C*3),(0,0,0,0))
    for r in range(3):
        for k in range(4):
            cell=a[int(r*ch):int((r+1)*ch),int(k*cw):int((k+1)*cw)].copy()
            al=cell[...,3]
            rgb=cell[...,:3]
            mx=rgb.max(2);mn=rgb.min(2)
            sat=(mx-mn)/np.maximum(mx,1)
            # halo: pixel muito saturado de cor pura (vermelho, amarelo, verde, azul primários)
            pure=(sat>.82)&(mx>180)&(((rgb[...,0]>200)&(rgb[...,2]<80))|((rgb[...,1]>200)&(rgb[...,0]<80)&(rgb[...,2]<80))|((rgb[...,2]>200)&(rgb[...,0]<60)&(rgb[...,1]<60)))
            solid=(al>=200)
            lab,n=nd.label(nd.binary_opening(solid,iterations=2))
            if n==0: continue
            sizes=nd.sum(np.ones_like(al),lab,range(1,n+1))
            keep=np.isin(lab,1+np.where(sizes>=max(400,sizes.max()*.015))[0])
            keep=nd.binary_fill_holes(keep)
            soft=nd.binary_dilation(keep,iterations=2)
            ring=soft&~nd.binary_erosion(keep,iterations=2)
            alpha=np.where(soft,al,0)
            # bordas: remove pixels de halo e suaviza 
            alpha[ring&pure]=0
            alpha[soft&~keep]*=.55
            # descontamina cor da borda com a média do interior vizinho
            inner=keep&~ring
            w=nd.uniform_filter(inner.astype(np.float32),9)
            for c in range(3):
                m=nd.uniform_filter(rgb[...,c]*inner,9)/np.maximum(w,1e-3)
                rgb[...,c]=np.where(ring&(w>.05)&(pure|(sat>.75)),m,rgb[...,c])
            cell=np.dstack([rgb,alpha]).clip(0,255).astype(np.uint8)
            ys,xs=np.where(alpha>8)
            box=(xs.min(),ys.min(),xs.max()+1,ys.max()+1)
            im=Image.fromarray(cell).crop(box)
            s=min((C-8)/im.width,(C-6)/im.height)
            im=im.resize((max(1,round(im.width*s)),max(1,round(im.height*s))),Image.LANCZOS)
            out.alpha_composite(im,(k*C+(C-im.width)//2,r*C+C-3-im.height))
    out.save(dst,'WEBP',quality=88,method=6)
    bg=Image.new('RGBA',out.size,(40,40,40,255));bg.alpha_composite(out);bg.convert('RGB').save(preview)
for n in sys.argv[1:]: clean(n+'.png',n+'.webp',n+'-preview.png')
