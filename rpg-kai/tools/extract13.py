# Pack 13: animações do Kai (2 folhas 8x3 com fundo creme) -> quadros com âncora nos pés
import sys,json,pickle,numpy as np
from PIL import Image
from scipy import ndimage as nd
U='/root/.claude/uploads/fc93db29-c361-55c1-919b-857828fc28c5/'
SHEETS=[(U+'e565bf90-image.png',['kai_idle','kai_sword','kai_cast']),(U+'5ce9098d-image.png',['kai_bow','kai_fish','kai_craft'])]
def clean(c,tol=26):
    brd=np.concatenate([c[0],c[-1],c[:,0],c[:,-1]]);bg=np.median(brd,0);d=np.sqrt(((c-bg)**2).sum(2))
    near=d<tol;lab,_=nd.label(near);bl=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    bgm=np.isin(lab,list(bl))
    # sombra suave no chão: tom de fundo escurecido, pouca saturação
    sat=c.max(2)-c.min(2)
    lab2,n2=nd.label(near&~bgm)
    for i in range(1,n2+1):
        r=lab2==i
        if r.sum()>=20 and d[r].mean()<11 and np.abs(c[r].mean(0)-bg).max()<7:bgm|=r
    H0=c.shape[0];feet=np.zeros_like(bgm);feet[int(H0*.84):]=True
    shadow=(d<80)&(sat<45)&(c.mean(2)>130)&feet;bgm|=shadow
    m=~bgm;lab,n=nd.label(m,structure=np.ones((3,3)));ar=nd.sum(m,lab,range(1,n+1))
    m=np.isin(lab,[i+1 for i,v in enumerate(ar) if v>=12])
    a=np.zeros(c.shape[:2]+(4,),np.uint8);a[...,:3]=np.clip(c,0,255)
    # alfa suave para brilhos claros (efeitos): quanto mais perto do fundo, mais transparente
    al=np.clip((d-tol*.6)/40,0,1);blue=(c[...,2]>c[...,0]+12);a[...,3]=(m*np.where(blue,np.maximum(al,(sat>70)),1)*255).astype(np.uint8)
    return a
if __name__=='__main__':
    OUT={};META={}
    for path,names in SHEETS:
        A=np.asarray(Image.open(path).convert('RGB')).astype(int)
        for r,nm in enumerate(names):
            cells=[clean(A[r*256+10:r*256+246,c*256+10:c*256+246]) for c in range(8)]
            # âncora: pés e centro do corpo no 1º quadro (pose neutra)
            m=cells[0][...,3]>128;ys,xs=np.where(m);fy=ys.max();body=m[fy-40:fy+1];bx=np.where(body.any(0))[0];ax=int((bx.min()+bx.max())/2)
            top=ys.min();META[nm]=dict(h=int(fy-top),fy=int(fy),ax=ax)
            OUT[nm]=(cells,ax,fy)
    H=np.median([v['h'] for v in META.values()]);print(META,H)
    K=86/H   # altura do corpo = 86 px no atlas (desenhado a 0.5)
    FR={}
    for nm,(cells,ax,fy) in OUT.items():
        fl=[]
        for a in cells:
            pad=np.zeros((236+40,236+320,4),np.uint8);pad[0:236,160:396]=a
            cx=ax+160;crop=pad[0:fy+14,cx-150:cx+150]
            im=Image.fromarray(crop);im=im.resize((round(im.width*K),round(im.height*K)),Image.LANCZOS);fl.append((im.size,im.tobytes()))
        FR[nm]=fl
    pickle.dump(FR,open(sys.argv[1],'wb'))
    pv=Image.new('RGBA',(8*150,6*130),(60,90,60,255))
    for r,nm in enumerate(FR):
        for c,((w,h),b) in enumerate(FR[nm]):
            im=Image.frombytes('RGBA',(w,h),b);pv.alpha_composite(im,(c*150+(150-w)//2,r*130+125-h))
    pv.save(sys.argv[2]);print(K,FR['kai_idle'][0][0])
