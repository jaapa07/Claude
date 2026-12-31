import sys, os; sys.path.insert(0,'/home/user/Claude/the-magical-artist/tools/arte')
import numpy as np, cv2, copista as K, copista_pecas as Q
from retrato import Modelo, Janela
from PIL import Image
n=sys.argv[1]; ang=[float(a) for a in sys.argv[2].split(',')]; esc=float(sys.argv[3]) if len(sys.argv)>3 else 1.; d=np.load(K.arq(f'malha_{n}.npz')); d=[d[f'arr_{i}'] for i in range(11)]; r,(vm,fi,uv)=d[:5],d[7:10]; img=np.asarray(Image.open(K.arq(f'pele_{n}.png')).convert('RGB')).astype(np.float32)/255
v,N=r[0],r[3]; T,G=Q.folha(); tipo=sys.argv[4] if len(sys.argv)>4 else 'raposa'; zoom=len(sys.argv)>5; P=Q.pecas(n,v,r[1],r[4],tipo); TM,GM=Q.tinta_mascara(tipo); tx={k:(T,G) for k in P}; tx['mascara']=(TM,GM); tx['cajado']=(Q.tinta_cajado(),np.zeros((8,8),np.float32)); tx['cordao']=(np.full((8,8,3),(.60,.10,.14),np.float32),np.zeros((8,8),np.float32)); hsv=cv2.cvtColor(img,cv2.COLOR_RGB2HSV); g=np.zeros(img.shape[:2],np.float32)
if n=='copiador': h,s,b=[hsv[...,i] for i in range(3)]; g=K.ss(262,274,h)*K.ss(312,298,h)*K.ss(.45,.62,s)*K.ss(.52,.72,b); g=np.maximum(g,K.ss(.80,.92,b)*(img[...,2]>img[...,0]+.02)*(img[...,2]>.92)*(h>250))
b2=lambda t,g:[t,np.repeat(g[...,None],3,2)]
partes=[('t',dict(p=v[vm],n=N[vm],uv=uv,c=np.ones((len(vm),4)),f=fi))]+[(k,dict(p=a['p'],n=a['n'],uv=a['uv'],c=np.ones((len(a['p']),4)),f=a['f'])) for k,a in P.items()]
A=Modelo(partes,[img]+[tx[k][0] for k in P]); B=Modelo(partes,[b2(img,g)[1]]+[b2(*tx[k])[1] for k in P]); c=(v.min(0)+v.max(0))/2; al=np.ptp(v[:,1])*1.08; c,al=(np.array([425,-118.,75.]),250.) if zoom else (c,al); os.makedirs('g2',exist_ok=True); H,W=int(1080*esc),int(760*esc)
yy=np.linspace(0,1,H)[:,None,None]; bg=np.ones((H,W,1))*((1-yy)*np.array([.16,.13,.27])+yy*np.array([.52,.40,.42]))
for a in ang:
    j=Janela(a,5,c,al,W,H); x=A.foto(j); e=B.foto(j)['cor'][...,:1]*(1 if n=='copiador' else .4); M=x['M'][...,None]; l=np.clip(x['n'][...,0:1]*.35+x['n'][...,1:2]*.45+x['n'][...,2:3]*.5,0,1); b=np.clip(1-x['n'][...,2:3],0,1)**3*np.array([.35,.28,.60])*.5
    o=bg*(1-M)+x['cor']*(.62+.55*l)*(1-e)+x['cor'].clip(.1)*e*1.15+b*M*(M>.5); q=(e*np.array([.62,.25,1.])).astype(np.float32); h=sum(cv2.GaussianBlur(q,(0,0),s*esc)*p for s,p in ((4,.7),(14,.8),(36,.7))); cv2.imwrite(f'g2/{n}{"_"+tipo if zoom else ""}_{int(round(a*10)):04d}.png',(np.clip(o+h,0,1)[...,::-1]*255).astype('u1'))
