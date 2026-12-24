import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
N=512; r=np.random.default_rng(3)
def per(f,s):
    g=np.random.default_rng(s).random((f,f))*6.283; G=np.stack([np.cos(g),np.sin(g)],-1); t=np.arange(N)*f/N; i=t.astype(int); u=t-i; w=u*u*u*(u*(u*6-15)+10)
    X,Y=np.meshgrid(u,u); I,J=np.meshgrid(i,i); W,V=np.meshgrid(w,w); d=lambda a,b:(G[(J+b)%f,(I+a)%f]*np.stack([X-a,Y-b],-1)).sum(-1)
    a,b,c,e=d(0,0),d(1,0),d(0,1),d(1,1); return a+W*(b-a)+V*(c-a+W*(a-b-c+e))
def fb(f,o,s,g=.55): return sum(per(f*2**k,s+k)*g**k for k in range(o))
n=lambda a:(a-a.min())/(a.max()-a.min())
R=n(fb(4,6,10)); 
def vor(k,s):
    p=np.random.default_rng(s).random((k,2)); q=np.concatenate([p+[i,j] for i in(-1,0,1) for j in(-1,0,1)]); y,x=np.mgrid[0:N,0:N]/N; d,_=cKDTree(q).query(np.stack([x.ravel()+fb(6,3,70).ravel()*.03,y.ravel()+fb(6,3,80).ravel()*.03],1),k=2); return d.reshape(N,N,2)
v=vor(90,5); G=n(np.clip((v[...,1]-v[...,0])*22,0,1)*.75+n(fb(10,4,30))*.35)   # rachaduras/placas
B=n(fb(24,4,50,.7))
Image.fromarray((np.stack([R,G,B],-1)*255).round().astype(np.uint8)).save(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','assets','noise.webp'),quality=92,method=6)
