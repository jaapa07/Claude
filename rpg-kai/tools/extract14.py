# Pack 14: animações dos outros 7 heróis (folhas 8x6, fundo creme). Mesmo método do extract13.
import sys,json,pickle,numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0,'/home/user/rpgmax/tools')
from extract13 import clean
U='/root/.claude/uploads/fc93db29-c361-55c1-919b-857828fc28c5/'
SH=[('0be8ea03','yuki'),('e100fd1c','brom'),('e3830ef5','lyra'),('87f6a711','ryo'),('8fe0c3b4','sora'),('470a46f9','sylvi'),('9e2e79f3','leo')]
ROWS=['idle','melee','cast','alt','fish','craft']
COLS=[(2,178),(183,359),(364,540),(544,721),(725,902),(906,1083),(1087,1264),(1268,1444)]
def rowbox(A):
    bg=np.median(A.reshape(-1,3),0);d=np.sqrt(((A-bg)**2).sum(2));r=(d>30).mean(1)
    idx=[i for i,x in enumerate(r) if x>.75];out=[]
    for i in idx:
        if out and i-out[-1][1]<=2:out[-1][1]=i
        else:out.append([i,i])
    v=[(a+b)//2 for a,b in out];return [(v[2*k],v[2*k+1]) for k in range(6)]
FR={};META={}
for fid,h in SH:
    A=np.asarray(Image.open(U+fid+'-image.png').convert('RGB')).astype(int);RB=rowbox(A)
    rows={}
    for r,nm in enumerate(ROWS):
        y0,y1=RB[r];cells=[]
        for x0,x1 in COLS:
            c=A[y0+7:y1-6,x0+7:x1-6];c=np.array(Image.fromarray(c.astype(np.uint8)).resize((164,164),Image.LANCZOS)).astype(int)
            cells.append(clean(c))
        m=cells[0][...,3]>128;ys,xs=np.where(m);fy=ys.max();body=m[fy-28:fy+1];bx=np.where(body.any(0))[0];ax=int((bx.min()+bx.max())/2)
        rows[nm]=(cells,ax,fy,int(fy-ys.min()))
    H=np.median([v[3] for v in rows.values()]);K=86/H;foot=10
    for nm,(cells,ax,fy,_) in rows.items():
        fl=[]
        for a in cells:
            pad=np.zeros((164+30,164+240,4),np.uint8);pad[0:164,120:284]=a;cx=ax+120
            crop=pad[0:fy+foot,cx-110:cx+110];im=Image.fromarray(crop);im=im.resize((round(im.width*K),round(im.height*K)),Image.LANCZOS);fl.append((im.size,im.tobytes()))
        FR[f'{h}A_{nm}']=fl
    META[h]=dict(foot=round(foot*K,2));print(h,RB,round(K,3))
pickle.dump((FR,META),open(sys.argv[1],'wb'))
pv=Image.new('RGBA',(8*120,7*6*105),(60,90,60,255))
for i,(k,fl) in enumerate(FR.items()):
    for c,((w,hh),b) in enumerate(fl):
        im=Image.frombytes('RGBA',(w,hh),b);pv.alpha_composite(im,(c*120+(120-w)//2,i*105+102-hh))
pv.save(sys.argv[2])
