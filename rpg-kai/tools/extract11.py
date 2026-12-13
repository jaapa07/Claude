# Pack 11: folha de conjuntos de equipamento (9 conjuntos x 9 peças)
import sys,pickle,numpy as np
from PIL import Image
from scipy import ndimage as nd
U='/root/.claude/uploads/fc93db29-c361-55c1-919b-857828fc28c5/'
A=np.asarray(Image.open(U+'3546e329-image.png').convert('RGB')).astype(int)
COLS=[(198,313),(318,430),(436,548),(553,670),(675,783),(788,901),(906,1018),(1023,1130),(1135,1247)]
ROWS=[(203,308),(316,423),(431,538),(546,646),(654,756),(764,862),(870,964),(972,1083),(1092,1221)]
SETS=['bronze','iron','steel','ranger','mage','knight','shadow','legend','aurora']
SLOT=['weapon','shield','helmet','armor','gloves','boots','cloak','ring','amulet']
def cell(x0,x1,y0,y1,I=9):
    c=A[y0+I:y1-I,x0+I:x1-I];brd=np.concatenate([c[0],c[-1],c[:,0],c[:,-1]]);bg=np.median(brd,0)
    d=np.sqrt(((c-bg)**2).sum(2));m=d>42;m=nd.binary_opening(m,iterations=1)
    lab,n=nd.label(nd.binary_dilation(m,iterations=2));ar=nd.sum(m,lab,range(1,n+1))
    m&=np.isin(lab,[i+1 for i,v in enumerate(ar) if v>=.1*ar.max()]);m=nd.binary_fill_holes(m)
    for _ in range(2):
        edge=m&~nd.binary_erosion(m);m&=~(edge&(d<95))
    ys,xs=np.where(m);c=c[ys.min():ys.max()+1,xs.min():xs.max()+1];m=m[ys.min():ys.max()+1,xs.min():xs.max()+1]
    h,w=m.shape;P=1;a=np.zeros((h+2*P,w+2*P,4),np.uint8);a[P:P+h,P:P+w,:3]=np.clip(c,0,255);a[P:P+h,P:P+w,3]=m*255
    full=a[...,3]>0;ring=nd.binary_dilation(full)&~full;a[ring]=[30,18,22,255]
    im=Image.fromarray(a);return im.resize((round(im.width*.62),round(im.height*.62)),Image.LANCZOS)
S={}
for r,(y0,y1) in enumerate(ROWS):
    for k,(x0,x1) in enumerate(COLS):S[f'i11_{SETS[r]}_{SLOT[k]}']=[cell(x0,x1,y0,y1)]
pickle.dump({k:[(im.size,im.tobytes()) for im in v] for k,v in S.items()},open(sys.argv[1],'wb'))
pv=Image.new('RGBA',(9*72,9*72),(59,42,76,255))
for r,s in enumerate(SETS):
    for k,t in enumerate(SLOT):
        im=S[f'i11_{s}_{t}'][0];pv.alpha_composite(im,(k*72+(72-im.width)//2,r*72+(72-im.height)//2))
pv.save(sys.argv[2]);print(S['i11_bronze_weapon'][0].size)
