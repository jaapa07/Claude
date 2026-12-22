import sys,os,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/../src')
from post import load
from scipy.ndimage import gaussian_filter
from PIL import Image
EX=dict(aerial=.8,low=.27,palm=.8,sunset=.21)
WARM=dict(aerial=(1.02,1,.97),low=(1.16,1.,.80),palm=(1.03,1,.96),sunset=(1.18,1.,.78))
def grade(p,out,size,seed=0):
    s_=os.path.basename(p).split('_')[0]; im,mi=load(p); h,w=im.shape[:2]; im=np.nan_to_num(np.maximum(im,0))*EX[s_]*np.array(WARM[s_]); s=w/1280
    hi=np.clip(im,0,60)-1.6; hi=np.maximum(hi,0); bl=0
    for r,g in((2.5,.10),(9,.05),(35,.035),(110,.03)): bl=bl+g*gaussian_filter(hi,(r*s,r*s,0),truncate=2.5)
    im=np.minimum(im,5)+bl; x=np.stack([np.asarray(Image.fromarray(im[...,c].astype('f4')).resize(size,Image.LANCZOS)) for c in range(3)],-1); x=np.maximum(x,0)
    x=np.maximum(x+.45*(x-gaussian_filter(x,(1.2,1.2,0)))*(x<1.5),0); H,W=x.shape[:2]; yy,xx=np.mgrid[0:H,0:W]; x=x*(1-.6*((xx/W-.5)**2+.8*(yy/H-.5)**2))[...,None]
    y=x*.85; y=np.clip((y*(2.51*y+.03))/(y*(2.43*y+.59)+.14),0,1); L=y@np.array([.2126,.7152,.0722]); y=L[...,None]+(y-L[...,None])*(1.22 if s_ in('low','sunset') else 1.03)
    y=np.clip(y,0,1)**(1/2.2); g=gaussian_filter(np.random.default_rng(seed).normal(0,1,(H,W)),.7)*1.6; y=y+(g*.010*(1-.5*L))[...,None]
    Image.fromarray((np.clip(y,0,1)*255+.5).astype('u1')).save(out)
if __name__=='__main__':
    m=sys.argv[1]
    for i,p in enumerate(sys.argv[2:]):
        o=(p[:-4]+'.jpg') if m=='t' else 'png/'+os.path.basename(p)[:-4]+'.png'
        if m=='t' or not os.path.exists(o): grade(p,o,(960,540) if m=='t' else (1920,1080),abs(hash(p))%9999)
