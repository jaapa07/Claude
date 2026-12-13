# Pack 12: substitui 18 sprites cortados pelos refinados (folha 6x3, fundo creme)
import sys,json,numpy as np
from PIL import Image
from scipy import ndimage as nd
A=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int)
XS=[(6,253),(261,508),(516,763),(771,1019),(1027,1274),(1282,1530)];YS=[(8,334),(347,675),(688,1013)]
NM=['n7_tr_pine','n7_tr_red','n7_tr_birch','n7_tr_willow','x_deadtree','n7_roots','n7_rock_m3','n7_rock_m2','w7_rk2','n7_nd_fl_red','x_sacks','x_pump','x_stall_y','x_stall_b','x_tent2','x_farch','n_quench','n_counter']
def cut(x0,x1,y0,y1,I=12,tol=30):
    c=A[y0+I:y1-I,x0+I:x1-I];brd=np.concatenate([c[0],c[-1],c[:,0],c[:,-1]]);bg=np.median(brd,0)
    d=np.sqrt(((c-bg)**2).sum(2));near=d<tol
    lab,_=nd.label(near);bl=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    bgm=np.isin(lab,list(bl));
    # bolsões internos de fundo grandes (ex.: vão do arco) também saem
    lab2,n2=nd.label(near&~bgm)
    for i in range(1,n2+1):
        r=lab2==i
        if r.sum()>150 and d[r].mean()<14:bgm|=r
    m=~bgm;m=nd.binary_opening(m,iterations=1)
    lab,n=nd.label(m,structure=np.ones((3,3)));ar=nd.sum(m,lab,range(1,n+1))
    m=np.isin(lab,[i+1 for i,v in enumerate(ar) if v>=max(25,.004*ar.max())])
    for _ in range(2):
        e=m&~nd.binary_erosion(m);m&=~(e&(d<60))
    ys,xs=np.where(m);c=c[ys.min():ys.max()+1,xs.min():xs.max()+1];m=m[ys.min():ys.max()+1,xs.min():xs.max()+1]
    a=np.zeros(m.shape+(4,),np.uint8);a[...,:3]=c;a[...,3]=m*255;return Image.fromarray(a)
out={}
for i,n in enumerate(NM):
    (x0,x1),(y0,y1)=XS[i%6],YS[i//6];out[n]=cut(x0,x1,y0,y1)
import pickle;pickle.dump({k:(v.size,v.tobytes()) for k,v in out.items()},open(sys.argv[2],'wb'))
pv=Image.new('RGBA',(6*260,3*340),(60,80,60,255))
for i,n in enumerate(NM):
    im=out[n];pv.alpha_composite(im,(i%6*260+(260-im.width)//2,i//6*340+(340-im.height)//2))
pv.save(sys.argv[3])
