# Pack 7 (Ecos de Aurora): 5 novos herois (folha 9ea2), agua (1182), natureza (82ed), equipamentos (b590)
import numpy as np
from PIL import Image
from extract import I
from extract5 import cutd
H='9ea27f9a-image.png'
S={}
COLS=[(255,453),(453,637),(637,806),(806,978),(978,1152),(1152,1341),(1341,1531)]
ROWS={'idle':(220,279),'run':(446,507),'jump':(507,573),'roll':(573,636),'climb':(636,706),'swim':(706,769),'fish':(769,843),'gather':(843,918),'win':(918,994)}
WALK=(280,446)
_cache={}
def arr(f):
    if f not in _cache:_cache[f]=np.asarray(I(f).convert('RGB')).astype(int)
    return _cache[f]
def mask(f,b,tol=45):
    a=arr(f)[b[1]:b[3],b[0]:b[2]]
    brd=np.concatenate([a[0],a[-1],a[:,0],a[:,-1]]);bg=np.median(brd,0)
    m=np.sqrt(((a-bg)**2).sum(2))>tol
    g=(abs(a[...,0]-a[...,1])<14)&(abs(a[...,1]-a[...,2])<14)&(a[...,0]>150)
    return m&~g
def runs(v):
    out=[];s=None
    for i,x in enumerate(v):
        if x and s is None:s=i
        if not x and s is not None:out.append([s,i]);s=None
    if s is not None:out.append([s,len(v)])
    return out
def segs(f,b,N,axis=0):
    m=mask(f,b);p=m.sum(axis)>0 if axis==0 else m.sum(1)>0
    p=p if axis==0 else p
    r=[x for x in runs(p) if x[1]-x[0]>=3]
    while len(r)>N:
        g=[r[i+1][0]-r[i][1] for i in range(len(r)-1)];i=int(np.argmin(g));r[i]=[r[i][0],r[i+1][1]];del r[i+1]
    while len(r)<N:
        i=max(range(len(r)),key=lambda k:r[k][1]-r[k][0]);a,c=r[i];h=(a+c)//2;r[i:i+1]=[[a,h],[h,c]]
    return r
def frames(f,b,N,pad=1):
    out=[]
    for a,c in segs(f,b,N):
        m=mask(f,(b[0]+a,b[1],b[0]+c,b[3]));ys=np.where(m.sum(1)>0)[0]
        bx=(b[0]+a-pad,b[1]+ys[0]-pad,b[0]+c+pad,b[1]+ys[-1]+1+pad)
        out.append(cutd(f,bx,tol=34,keep=.08))
    return out
NAMES=['ryo',None,None,'lyra','sylvi','brom','yuki']
for (x0,x1),n in zip(COLS,NAMES):
    if not n:continue
    c=(x0+3,0,x1-3,0)
    for k,(y0,y1) in ROWS.items():
        S[f'{n}_{k}']=frames(H,(x0+3,y0+3,x1-3,y1-3),3 if k=='swim' else 4)
    wr=segs(H,(x0+3,WALK[0]+3,x1-3,WALK[1]-3),4,axis=1)
    for d,(a,c) in zip(['down','up','left','right'],wr):
        S[f'{n}_walk_{d}']=frames(H,(x0+3,WALK[0]+3+a-1,x1-3,WALK[0]+3+c+1),4)
        S[f'{n}_idle_{d}']=[S[f'{n}_walk_{d}'][0]]
PB=[(334,3,486,144),(500,3,653,142),(657,4,806,142),(809,7,969,143),(978,10,1133,142),(1145,11,1309,144),(1324,4,1486,143)]
for b,n in zip(PB,NAMES):
    if n:S['hero_por_'+n]=[I(H).crop((b[0]+8,b[1]+8,b[2]-8,b[3]-6))]
# ---- folhas com alpha (agua, natureza, equipamentos)
from scipy import ndimage as nd
_cl={}
def clean(f,T=200,halo=False):
    if f in _cl:return _cl[f]
    a=np.asarray(I(f).convert('RGBA')).copy();op=a[...,3]>=T
    if halo:
        rgb=a[...,:3].astype(int);mx=rgb.max(2);mn=rgb.min(2);pale=(mn>185)&((mx-mn)<40)
        lab,n=nd.label(pale|~op);out=set(np.unique(lab[~op]));rm=np.isin(lab,list(out))&pale;op=op&~rm
        op=nd.binary_opening(op,iterations=1)
    a[...,3]=np.where(op,255,0);_cl[f]=a;return a
def al(f,b,halo=False,keep=.15):
    a=clean(f,halo=halo)[b[1]:b[3],b[0]:b[2]].copy();m=a[...,3]>0
    lab,n=nd.label(nd.binary_dilation(m,iterations=1))
    if n:
        ar=nd.sum(m,lab,range(1,n+1));ok=[i+1 for i,v in enumerate(ar) if v>=keep*ar.max()]
        a[...,3]=np.where(np.isin(lab,ok)&m,255,0)
    ys,xs=np.where(a[...,3]>0);return Image.fromarray(a[ys.min():ys.max()+1,xs.min():xs.max()+1])
N3='82ed10e0-image.png';W2='11821acb-image.png';E4='b590b045-image.png'
for k,b in dict(tr_green=(10,310,195,530),tr_orange=(188,310,345,530),tr_pink=(335,305,505,530),tr_purple=(500,305,660,530),tr_crystal=(640,300,872,525),tr_red=(858,310,1000,520),
 tr_willow=(985,315,1138,518),tr_birch=(1115,300,1232,515),tr_pine=(1210,295,1310,512),tr_palm=(1308,305,1425,510),tr_palm2=(1420,370,1525,505),
 bu0=(460,222,560,305),bu1=(565,225,665,305),bu2=(668,222,770,305),bu_pink=(775,222,875,305),bu_blue=(878,222,975,305),bu_berry=(1025,175,1140,270),fern=(1145,190,1260,290),fern2=(1262,195,1380,290),
 tr_small=(10,528,98,640),tr_small2=(98,530,188,640),nd_mush_red=(70,645,160,722),nd_mush_blue=(300,638,385,720),nd_mush_pur=(395,640,480,720),nd_mush_or=(494,638,580,720),
 nd_cry=(1020,808,1108,880),cry_rock=(1175,523,1310,632),nd_fl_pur=(1280,728,1370,795),nd_fl_red=(1387,735,1443,786),nd_fl_yel=(1455,735,1520,786),nd_herb=(590,720,700,800),
 stump=(705,640,822,708),stump2=(955,640,1095,710),log=(588,640,700,710),log_h=(1100,640,1243,710),roots=(1260,640,1405,710),rock_m=(838,525,990,630),rock_m2=(995,525,1105,625),rock_m3=(1320,533,1398,612),
 pond=(10,728,250,895),wfall_s=(253,728,478,895),pond_s=(590,808,770,880),cattail=(735,730,800,810),cattail2=(905,725,985,810),arch=(1388,150,1520,300),vines=(1025,12,1235,185),fbed=(905,818,1010,880)).items():
    S['n7_'+k]=[al(N3,b,halo=True,keep=.3)]
for k,b in dict(wfall=(1150,250,1536,612),bridge_w=(10,475,290,610),bridge_r=(293,475,515,605),bridge_s=(520,478,760,608),dock=(767,480,905,608),reeds=(10,610,95,722),reeds2=(108,610,190,708),
 reeds_w=(210,615,295,705),reeds_w2=(305,610,385,700),lily=(10,255,135,345),lily_f=(143,255,235,342),lily_f2=(240,255,328,342),lily_f3=(335,262,418,340),
 rk0=(655,612,738,690),rk1=(808,615,912,690),rk2=(920,610,1030,692),rk3=(1033,615,1160,693),drift=(995,700,1145,775),log2=(1155,705,1255,770),sign=(1268,688,1332,772),barrel=(1335,708,1395,772),
 crate=(1462,708,1528,765),rack=(905,780,1040,872),fsign=(1058,780,1132,872),fstand=(1132,775,1258,875),boat=(1260,795,1410,882),lamp=(1415,770,1452,875),lamp2=(1465,765,1515,875),
 shell=(520,795,578,840),star=(608,797,665,838),pearl=(437,795,495,838),koi=(795,795,883,848),jelly=(720,788,778,860),clown=(198,797,258,830)).items():
    S['w7_'+k]=[al(W2,b)]
for i,b in enumerate([(10,853,155,1010),(157,853,285,1010),(288,853,398,1010),(400,853,505,1010),(507,853,627,1010)]):
    S['w7_uw%d'%i]=[I(W2).convert('RGB').crop(b)]
for k,b in dict(sword=(660,38,728,132),axe=(925,48,1000,132),hammer=(1200,45,1272,132),spear=(1455,28,1525,132),bow=(372,185,438,285),staff=(815,185,865,278),shield=(1240,188,1292,278),
 helmet=(222,345,282,397),armor=(220,398,288,458),gloves=(345,345,398,395),boots=(345,398,395,458),cloak=(465,515,530,608),ring=(765,530,815,582),amulet=(1028,520,1090,605)).items():
    S['q_aurora_'+k]=[al(E4,b,keep=.4)]
for i,b in enumerate([(1108,522,1190,605),(1192,522,1275,605),(1280,520,1362,608),(1365,515,1445,608),(1447,515,1530,605)]):S['e7_bag%d'%i]=[al(E4,b)]
for i,b in enumerate([(1163,668,1215,752),(1222,668,1275,752),(1282,668,1335,752),(1342,668,1395,752),(1402,668,1455,752),(1460,662,1520,752)]):S['e7_guild%d'%i]=[al(E4,b)]
for k,b in dict(tent=(1270,782,1378,860),fire=(1180,792,1255,860),cake=(615,800,672,860),apple=(680,800,728,858),elixir=(276,802,325,862),pgreen=(148,802,198,862),
 herb=(388,912,438,968),flower=(440,912,488,968),berry=(488,912,535,968),mush=(538,912,592,968),cry=(300,910,345,968),cry_p=(345,910,388,968),logs=(10,918,62,968),gold=(258,920,300,965)).items():
    S['e7_'+k]=[al(E4,b)]

for k in list(S):
    if k[:3] in('n7_','w7_') and not k.startswith('w7_uw'):
        im=S[k][0]
        if max(im.size)>120:S[k]=[im.resize((round(im.width*.62),round(im.height*.62)),Image.LANCZOS)]
