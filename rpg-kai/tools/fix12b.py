# ajustes pontuais: specks soltos em criaturas, linha do leite, colchete do coração, cristal vizinho
import json,re,numpy as np
from PIL import Image
from scipy import ndimage as nd
A=np.array(Image.open('../atlas.webp').convert('RGBA'));F=json.load(open('../atlas.json'))
def comps(a):
    m=a[...,3]>20;lab,n=nd.label(m,structure=np.ones((3,3)));return m,lab,n,nd.sum(m,lab,range(1,n+1))
cl=0;done=set()
for k in [k for k in F if re.match(r'(ogre_|wolf_|bat_|goblin_|npc_|slime_)',k)]:
    for f in F[k]:
        if tuple(f) in done:continue
        done.add(tuple(f));x,y,w,h=f;a=A[y:y+h,x:x+w];m,lab,n,ar=comps(a)
        for i in range(n):
            if ar[i]<.02*ar.max():a[lab==i+1]=0;cl+=1
x,y,w,h=F['fk_i_milk'][0];a=A[y:y+h,x:x+w];a[0]=0
c=np.where(a[2,:,3]>20)[0];a[1,:max(0,c.min()-1)]=0;a[1,c.max()+2:]=0
x,y,w,h=F['fk_bf_hp'][0];a=A[y:y+h,x:x+w];a[:,:2]=0;m,lab,n,ar=comps(a)
for i in range(n):
    if ar[i]<.2*ar.max():a[lab==i+1]=0
x,y,w,h=F['g_cry0'][0];a=A[y:y+h,x:x+w];m,lab,n,ar=comps(a);bi=int(np.argmax(ar))+1
for i in range(1,n+1):
    ys,xs=np.where(lab==i)
    if i!=bi and xs.max()==w-1:a[lab==i]=0
Image.fromarray(A).save('../atlas.webp',quality=95,method=6,alpha_quality=100);print('specks',cl)
