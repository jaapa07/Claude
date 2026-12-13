# Corrige sprites cortados nas bordas (pack 10 de mapas)
import json,numpy as np
from PIL import Image
from scipy import ndimage as nd
at=Image.open('../atlas.webp').convert('RGBA');A=np.asarray(at).copy();F=json.load(open('../atlas.json'))
rng=np.random.default_rng(7)
def get(n):x,y,w,h=F[n][0];return A[y:y+h,x:x+w]
def outline(s,new):
    op=s[...,3]>0;edge=op&~nd.binary_erosion(op,structure=[[0,1,0],[1,1,1],[0,1,0]])
    m=edge&new;s[m,:3]=(s[m,:3]*.42).astype(np.uint8)
def walk(n,lo,hi):
    v=[];c=(lo+hi)/2
    for i in range(n):c=min(hi,max(lo,c+rng.normal(0,1.1)));v.append(int(round(c)))
    return np.array(nd.uniform_filter1d(np.array(v,float),3)).round().astype(int)
def heal(n,sides='LRT',band=None,minrun=4):
    s=get(n);h,w=s.shape[:2];op=s[...,3]>128;near=np.zeros((h,w),bool);before=s[...,3]>0
    for sd in sides:
        if sd in'LR':
            col=op[:,0] if sd=='L' else op[:,-1];b=band or max(4,int(w*.07));d=walk(h,2,b)
            for y in range(h):
                if col[y]:
                    if sd=='L':s[y,:d[y],3]=0;near[y,:d[y]+2]=1
                    else:s[y,w-d[y]:,3]=0;near[y,w-d[y]-2:]=1
        else:
            row=op[0];b=band or max(4,int(h*.07));d=walk(w,2,b)
            for x in range(w):
                if row[x]:s[:d[x],x,3]=0;near[:d[x]+2,x]=1
    # remove fiapos
    m=s[...,3]>0;lab,k=nd.label(m)
    if k>1:
        ar=nd.sum(m,lab,range(1,k+1));drop=[i+1 for i,v in enumerate(ar) if v<.02*ar.max()];s[np.isin(lab,drop),3]=0
    outline(s,near)
def mirror_right(n):
    s=get(n);h,w=s.shape[:2];half=w//2;s[:,w-half:]=s[:,:half][:,::-1]
def blob(n):
    s=get(n);h,w=s.shape[:2];yy,xx=np.mgrid[0:h,0:w];ang=np.arctan2(yy-h/2,xx-w/2)
    r=1+.05*np.sin(ang*7+1)+.03*np.sin(ang*13);m=((xx-w/2)/(w/2*.98))**2+((yy-h*.55)/(h*.56))**2<r**2
    old=s[...,3]>0;s[~m,3]=0;outline(s,old&m)
def smalls(n,frac=.05):
    s=get(n);m=s[...,3]>0;lab,k=nd.label(m);ar=nd.sum(m,lab,range(1,k+1));drop=[i+1 for i,v in enumerate(ar) if v<frac*ar.max()];s[np.isin(lab,drop),3]=0
mirror_right('e_portal')
blob('cave')
smalls('x_tent2',.08)
t=get('x_tent2');hh=t.shape[0];reg=t[int(hh*.7):];bl=(reg[...,2].astype(int)>reg[...,0].astype(int)+25)&(reg[...,2]>=reg[...,1]);reg[bl,3]=0
BAND={'n7_tr_crystal':.13,'n7_tr_birch':.15,'n7_tr_willow':.11,'n7_tr_purple':.1}
for n,sd in {'n7_tr_pink':'LR','n7_tr_orange':'LR','n7_tr_purple':'L','n7_tr_birch':'L','n7_tr_willow':'LR','n7_tr_palm':'R','n7_tr_crystal':'LR','n7_tr_red':'LR','n7_tr_green':'LR',
 'b_church':'LR','b_house_o':'R','b_house_b':'LR','b_tower':'L','b_townhall':'LR','b_fountain':'R','b_tavern':'LR','b_windmill':'R','b_smithy':'LR','b_market':'R',
 'e_shrine':'LR','mi_mir0':'L','mi_mir1':'R','mi_mir2':'R','mi_mir3':'R','mi_mir4':'R','x_mauso':'R','x_hay':'LR','d_cry_y':'R','n_logs':'L','e_flower_l':'R','e_board':'R','e_lamp2':'R',
 'e_cart':'R','x_mailbox':'R','mi_sign0':'R','e_fence':'L','n_statue':'LR','e_log':'L','n7_log_h':'T','n7_stump2':'T','x_bucket':'R','e_bush_f':'R','n_aut_o':'T','n_aut_y':'T','n_aut_r':'T'}.items():
    if n in F:
        x_,y_,w_,h_=F[n][0];heal(n,sd,band=int(w_*BAND[n]) if n in BAND else None)
Image.fromarray(A).save('../atlas.webp',quality=95,method=6,alpha_quality=100)
json.dump(F,open('../atlas.json','w'),separators=(',',':'))
print('ok')
