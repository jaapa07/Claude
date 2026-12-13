# Pack 9 (itens): folhas "Ecos de Aurora" master sheet (1429) e pacote 2D (d754)
import sys,json,numpy as np
from PIL import Image
from scipy import ndimage as nd
U='/root/.claude/uploads/fc93db29-c361-55c1-919b-857828fc28c5/'
A=np.asarray(Image.open(U+'1429cace-image.png').convert('RGB')).astype(int)
B=np.asarray(Image.open(U+'d7544ca7-image.png').convert('RGB')).astype(int)
def bgmask(a,tol):
    brd=np.concatenate([a[0],a[-1],a[:,0],a[:,-1]]);bg=np.median(brd,0)
    d=np.sqrt(((a-bg)**2).sum(2));m=d>tol
    # brilho baixo + perto do fundo = fundo
    return m
def runs(v):
    out=[];st=None
    for i,x in enumerate(v):
        if x and st is None:st=i
        if not x and st is not None:out.append([st,i]);st=None
    if st is not None:out.append([st,len(v)])
    return out
def comps(a,box,N,tol=34,grow=2):
    x0,y0,x1,y1=box;c=a[y0:y1,x0:x1];m=bgmask(c,tol);m=nd.binary_opening(m,iterations=1)
    r=[x for x in runs(m.sum(0)>0) if x[1]-x[0]>=3]
    while len(r)>N:
        g=[r[i+1][0]-r[i][1] for i in range(len(r)-1)];i=int(np.argmin(g));r[i]=[r[i][0],r[i+1][1]];del r[i+1]
    while len(r)<N:
        i=max(range(len(r)),key=lambda k:r[k][1]-r[k][0]);p,q=r[i];h=(p+q)//2;r[i:i+1]=[[p,h],[h,q]]
    out=[]
    for p,q in r:
        mm=m[:,p:q].copy();lab,n=nd.label(nd.binary_dilation(mm,iterations=grow))
        if n>1:
            ar=nd.sum(mm,lab,range(1,n+1));keep=[i+1 for i,v in enumerate(ar) if v>=.12*ar.max()];mm&=np.isin(lab,keep)
        mm=nd.binary_fill_holes(mm);ys=np.where(mm.sum(1)>0)[0];xs=np.where(mm.sum(0)>0)[0]
        sl=(slice(ys[0],ys[-1]+1),slice(xs[0],xs[-1]+1))
        out.append(icon(c[:,p:q][sl],mm[sl]))
    return out
def icon(rgb,m):
    h,w=m.shape;P=2
    a=np.zeros((h+2*P,w+2*P,4),np.uint8);a[P:P+h,P:P+w,:3]=np.clip(rgb,0,255);a[P:P+h,P:P+w,3]=m*255
    full=a[...,3]>0;ring=nd.binary_dilation(full,iterations=1)&~full
    a[ring]=[22,14,18,255]
    im=Image.fromarray(a);bb=im.getbbox();return im.crop(bb)
def grid(a,box,rows,cols,tol=30):
    x0,y0,x1,y1=box;out=[];ch=(y1-y0)/rows
    for r in range(rows):
        out+=comps(a,(x0,int(y0+r*ch),x1,int(y0+(r+1)*ch)),cols,tol)
    return out
S={}
def put(names,ims):
    assert len(names)==len(ims),(names,len(ims))
    for n,im in zip(names,ims):
        if n:S['i9_'+n]=[im]
put(['sw0','sw1','sw2','sw3'],comps(A,(910,721,1035,752),4))
put(['bow0','bow1','bow2'],comps(A,(1058,721,1175,752),3))
put(['stf0','stf1','stf2'],comps(A,(1198,721,1295,752),3))
put(['sh0','sh1','sh2','sh3'],comps(A,(1318,721,1437,754),4))
put(['pot_r','pot_b','pot_g','pot_p'],comps(A,(752,777,880,801),4))
put(['fish0','fish1','fish2'],comps(A,(895,777,1015,800),3))
put(['bread','meat','roast','stew'],comps(A,(1030,773,1167,800),4))
put(['ore0','ore1','ore2','ore3'],comps(A,(1178,777,1297,800),4))
put(['cry_g','cry_b','cry_p','cry_bl'],comps(A,(1315,777,1436,800),4))
put(['herb0','flw_b','flw_p','herb1'],comps(A,(745,826,875,856),4))
put(['log0','log1','log2','log3'],comps(A,(883,829,992,855),4))
put(['key0','key1','key2'],comps(A,(1020,826,1127,855),3))
put(['ch0','ch1','ch2','ch3'],comps(A,(1155,826,1317,855),4))
put(['bag'],comps(A,(1362,823,1410,858),1))
put(['rar0','rar1','rar2','rar3','rar4','rar5'],comps(B,(458,488,764,568),6,tol=38))
put(['f_veg','f_veg2','f_tom','f_bread','f_curry','f_roast','f_cake','f_skew','f_cur2','f_meat2','f_rice','f_cake2'],grid(B,(962,642,1222,790),3,4))
put(['m_stone','m_silver','m_gold','m_amet','m_sapph','m_emer','m_wood','m_plank','m_leather','m_cloth','m_leaf','m_mushr','m_leaf2','m_mush2','m_flw_b','m_flw_p','m_pot_r','m_pot_p'],grid(B,(1240,640,1532,790),3,6))
import pickle;pickle.dump({k:[(im.size,im.tobytes()) for im in v] for k,v in S.items()},open(sys.argv[1] if len(sys.argv)>1 else '/tmp/ex9.pkl','wb'))
# prévia
ks=list(S);cols=12;cw=70
pv=Image.new('RGBA',(cols*cw,((len(ks)+cols-1)//cols)*cw),(59,42,76,255))
for i,k in enumerate(ks):
    im=S[k][0];s=min(56/im.width,56/im.height,2);im2=im.resize((max(1,int(im.width*s)),max(1,int(im.height*s))),Image.NEAREST)
    pv.alpha_composite(im2,((i%cols)*cw+(cw-im2.width)//2,(i//cols)*cw+(cw-im2.height)//2))
pv.save(sys.argv[2] if len(sys.argv)>2 else '/tmp/ex9.png')
print(len(S),{k:S[k][0].size for k in S})
