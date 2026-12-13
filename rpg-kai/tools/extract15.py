# Pack 15: barris quebráveis (3 tipos x 6 etapas, variações, restos e faísca de impacto)
import sys,pickle,numpy as np
from PIL import Image
from scipy import ndimage as nd
A=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int)
def clean(x0,y0,x1,y1,tol=34):
    c=A[y0:y1,x0:x1];brd=np.concatenate([c[0],c[-1],c[:,0],c[:,-1]]);bg=np.median(brd,0);d=np.sqrt(((c-bg)**2).sum(2))
    near=d<tol;lab,_=nd.label(near);bl=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0};bgm=np.isin(lab,list(bl))
    lab2,n2=nd.label(near&~bgm)
    for i in range(1,n2+1):
        r=lab2==i
        if r.sum()>=15 and d[r].mean()<12:bgm|=r
    sat=c.max(2)-c.min(2);bgm|=(d<70)&(sat<40)&(c.mean(2)>150)&nd.binary_dilation(bgm,iterations=2)  # sombra
    m0=~bgm;ys=np.where(m0.any(1))[0]
    if len(ys):
        low=np.zeros_like(m0);low[int(ys.max()-(ys.max()-ys.min())*.2):]=True
        bgm|=low&(c.mean(2)>128)&((c[...,0]-c[...,2])<100)&(d<125)&(c[...,2]>95)
    m=~bgm;lab,n=nd.label(m,structure=np.ones((3,3)));ar=nd.sum(m,lab,range(1,n+1));m=np.isin(lab,[i+1 for i,v in enumerate(ar) if v>=10])
    a=np.zeros(c.shape[:2]+(4,),np.uint8);a[...,:3]=np.clip(c,0,255);a[...,3]=m*255;return a
COLS=[(420,646),(664,876),(892,1098),(1112,1318),(1334,1540),(1554,1764)];ROWS=[(104,240),(256,398),(414,556)]
OUT={}
for r,t in enumerate(['wood','iron','magic']):
    fr=[clean(x0+4,y0+4,x1-4,y1-4) for x0,x1 in COLS for _ in [0] for (y0,y1) in [ROWS[r]]]
    OUT['brl_'+t]=fr
VX=[(26,114),(128,218),(230,320),(332,422),(434,522),(534,622)]
OUT['brl_var']=[clean(x0,626,x1,718) for x0,x1 in VX]
DX=[(652,776),(782,906),(912,1046),(1048,1164)]
OUT['brl_debris']=[clean(x0,786,x1,860) for x0,x1 in DX]
# todos os quadros com o mesmo tamanho de célula e chão alinhado (âncora = centro x, base do barril intacto)
def norm(fl,ref):
    m=ref[...,3]>0;ys,xs=np.where(m);by=ys.max();cx=int((xs.min()+xs.max())/2)
    return [(im,cx,by) for im in fl]
res={}
for k,fl in OUT.items():
    if k in('brl_var','brl_debris'):
        res[k]=[]
        for a in fl:
            ys,xs=np.where(a[...,3]>0);res[k].append(Image.fromarray(a[ys.min():ys.max()+1,xs.min():xs.max()+1]))
    else:
        ys,xs=np.where(fl[0][...,3]>0);bw=xs.max()-xs.min();cx=(xs.min()+xs.max())//2;by=ys.max()
        W=220;out=[]
        for a in fl:
            pad=np.zeros((a.shape[0]+20,W,4),np.uint8);x0=W//2-cx;h,w=a.shape[:2]
            sx=max(0,-x0);ex=min(w,W-x0);pad[0:h,x0+sx:x0+ex]=a[:,sx:ex];pad=pad[:by+8]
            out.append(Image.fromarray(pad))
        res[k]=out;print(k,'largura do barril',bw)
S={k:[(im.size,im.tobytes()) for im in v] for k,v in res.items()}
pickle.dump(S,open(sys.argv[2],'wb'))
pv=Image.new('RGBA',(6*225,5*150),(60,90,60,255))
for r,k in enumerate(res):
    for c,im in enumerate(res[k]):pv.alpha_composite(im,(c*225+(225-im.width)//2,r*150+145-im.height))
pv.save(sys.argv[3])
