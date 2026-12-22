"""Texturas calculadas: espuma do mar e areia pisoteada (repetem sem emenda). uso: python detalhe.py <web/tex>"""
import sys,numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
D=sys.argv[1]; N=1024; rng=np.random.default_rng(3); g=(np.arange(N)+.5)/N; X,Y=np.meshgrid(g,g)
def ruido(b,seed,e=1.8):   # ruído periódico no espectro
    r=np.random.default_rng(seed).standard_normal((N,N)); f=np.hypot(*np.meshgrid(np.fft.fftfreq(N)*N,np.fft.fftfreq(N)*N)); a=np.where(f<b,0,np.maximum(f,1)**-e); q=np.fft.ifft2(np.fft.fft2(r)*a).real; return q/q.std()
def cel(n,w,seed):         # distância até a parede das bolhas (F2-F1)
    p=np.random.default_rng(seed).random((n,2)); q=np.concatenate([p+[i,j] for i in(-1,0,1) for j in(-1,0,1)]); d,_=cKDTree(q).query(np.stack([X+w*ruido(1,seed+1),Y+w*ruido(1,seed+2)],-1).reshape(-1,2),k=2,workers=-1); return ((d[:,1]-d[:,0])*np.sqrt(n)).reshape(N,N)
eq=lambda a:(np.argsort(np.argsort(a.ravel()))/a.size).reshape(a.shape)
a,b,c=cel(70,.016,10),cel(420,.007,20),cel(2600,.002,30); renda=np.maximum(np.exp(-a*5.5),.72*np.exp(-b*4.5))+.10*np.exp(-c*3)+.16*ruido(2,41)
bolha=np.clip(.35+.75*np.exp(-cel(9000,.0008,50)*2.2)*(.7+.3*ruido(3,51))+.15*ruido(8,52,1.2),0,1); h=gaussian_filter(renda+.35*bolha,1.4,mode='wrap')
Image.fromarray((np.dstack([eq(renda),bolha,eq(h)])*255).astype('u1')).save(D+'/espuma.webp',quality=93,method=5)
# areia: pegadas moles de muitas idades
T=4.0; H=.010*ruido(2,60,1.5)
for i in range(230):
    cx,cy=rng.random(2)*T; a=rng.random()*6.283; idade=rng.random(); s=1+.5*idade; dx=(X*T-cx+T/2)%T-T/2; dy=(Y*T-cy+T/2)%T-T/2; u=(dx*np.cos(a)+dy*np.sin(a))/s; v=(-dx*np.sin(a)+dy*np.cos(a))/s; m=(abs(u)<.3)&(abs(v)<.3)
    r=np.minimum(np.hypot(u/.052,(v-.055)/.078),np.hypot(u/.038,(v+.085)/.05)); k=.034*(1-.72*idade); H+=m*(-k*np.exp(-(r/1.0)**4)+k*.42*np.exp(-((r-1.45)/.38)**2))
H=gaussian_filter(H,1.6,mode='wrap')+.0016*ruido(30,61,.9); e=T/N; gx=(np.roll(H,-1,1)-np.roll(H,1,1))/(2*e); gy=(np.roll(H,-1,0)-np.roll(H,1,0))/(2*e); n=np.dstack([-gx,gy,np.ones_like(H)]); n/=np.linalg.norm(n,axis=2,keepdims=True); oc=np.clip(.62+(H-gaussian_filter(H,14,mode='wrap'))*16,0,1)
Image.fromarray((np.dstack([n[...,0]*.5+.5,n[...,1]*.5+.5,oc])*255).astype('u1')).save(D+'/pisoteada_n.webp',quality=93,method=5)
