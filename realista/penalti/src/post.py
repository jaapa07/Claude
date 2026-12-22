import OpenEXR,numpy as np,sys,os
from scipy.ndimage import gaussian_filter,zoom
from PIL import Image
EXPO=dict(ball=1,back=1,kick=1,net=1,fly=1,cele=1)
def load(p):
    ch={(q.name() or '')+'.'+k:v for q in OpenEXR.File(p).parts for k,v in q.channels.items()}; im=mi=None
    for k,v in ch.items():
        if 'Combined' in k: im=v.pixels[...,:3].astype('f4') if v.pixels.ndim==3 else im
        if 'Mist' in k: mi=v.pixels.astype('f4'); 
    if im is None: im=np.stack([ch[[k for k in ch if k.endswith('Combined.'+c)][0]].pixels for c in 'RGB'],-1).astype('f4')
    return im,(mi[...,0] if mi.ndim==3 else mi)
def grade(p,out,size=(1920,1080),seed=0,expo=1.):
    im,mi=load(p); h,w=im.shape[:2]; im=np.nan_to_num(np.maximum(im,0))*expo; s=w/1280
    haze=np.clip(mi,0,1)[...,None]; im=im*(1-.16*haze)+np.array([.050,.070,.115])*.55*haze
    b=np.minimum(im,40); hi=np.maximum(b-1.2,0); bl=0
    for r,g in((3,.10),(10,.07),(32,.055),(90,.05)):
        q=max(1,int(r*s/4)); sm=hi[:h//q*q,:w//q*q].reshape(h//q,q,w//q,q,3).mean((1,3)); sm=gaussian_filter(sm,(r*s/q,r*s/q,0)); bl=bl+g*np.stack([np.asarray(Image.fromarray(sm[...,c]).resize((w,h),Image.BICUBIC)) for c in range(3)],-1)
    st=gaussian_filter(np.maximum(b-8,0),(5*s,70*s,0))*.07*np.array([.55,.75,1.2]); im=im+bl*np.array([.95,1,1.08])+st
    im=np.minimum(im,3.0)
    x=np.stack([np.asarray(Image.fromarray(im[...,c].astype('f4')).resize(size,Image.LANCZOS)) for c in range(3)],-1); x=np.maximum(x,0)
    x=x+.45*(x-gaussian_filter(x,(1.3,1.3,0)))*(x<1.5); x=np.maximum(x,0)
    # filmic (ACES fit by Narkowicz) with slight desat of highlights
    H,W=x.shape[:2]; yy,xx=np.mgrid[0:H,0:W]; r2=((xx/W-.5)**2*1.0+(yy/H-.5)**2*.8); x*=(1-.75*r2)[...,None]
    y=x*.85; y=(y*(2.51*y+.03))/(y*(2.43*y+.59)+.14); y=np.clip(y,0,1)
    L=y@np.array([.2126,.7152,.0722]); y=L[...,None]+(y-L[...,None])*.94; y=y+np.array([-.004,.002,.012])*(1-L[...,None])**3+np.array([.012,.004,-.012])*L[...,None]**1.5
    y=np.clip(y,0,1)**(1/2.2); rg=np.random.default_rng(seed); g=gaussian_filter(rg.normal(0,1,(H,W)),.7)*1.6; y=y+(g*.013*(1-.5*L))[...,None]
    Image.fromarray((np.clip(y,0,1)*255+.5).astype('u1')).save(out)
if __name__=='__main__':
    for p in sys.argv[2:]: grade(p,p[:-4]+('.jpg' if sys.argv[1]=='t' else '.png'),(1280,720) if sys.argv[1]=='t' else (1920,1080))
