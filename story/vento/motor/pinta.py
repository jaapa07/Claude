"""pinta.py: paints every 2D asset of the series (clouds, mountains, foliage, painted surfaces) into ../arte.
Clouds, mountains and leaves store TONE (R light, G rim/snow, B hue noise, A cover): the shader colours them, so the same
painting serves day, sunset, storm and night. needs numpy, scipy, opencv."""
import numpy as np, cv2, os, sys
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','arte'); os.makedirs(A,exist_ok=True)
R=np.random.default_rng(11)
def fbm(h,w,f=4,o=5,per=0.5,tile=True,seed=0,fy=None):
    r=np.random.default_rng(seed); out=np.zeros((h,w),np.float32); a=1;s=0
    for k in range(o):
        gx=max(1,int(f*2**k)); gy=max(1,int((fy or f)*2**k)); g=r.random((gy,gx)).astype(np.float32)
        g=np.pad(g,((2,3),(2,3)),mode='wrap')
        x=np.linspace(0,gx,w,endpoint=False,dtype=np.float32)+2; y=np.linspace(0,gy,h,endpoint=False,dtype=np.float32)+2
        X,Y=np.meshgrid(x,y); out+=a*cv2.remap(g,X,Y,cv2.INTER_CUBIC); s+=a;a*=per
    out/=s; return (out-out.min())/(out.max()-out.min())
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def kuwa(im,r=5,it=1):
    """the flat, edge-keeping dabs of gouache: every pixel takes the calmest of its 4 neighbourhoods"""
    im=im.astype(np.float32)
    if im.ndim==2: im=im[...,None]
    for _ in range(it):
        p=np.pad(im,((r,r),(r,r),(0,0)),mode='wrap'); k=(r+1,r+1)
        m=cv2.blur(p,k); m=m[...,None] if m.ndim==2 else m
        q=cv2.blur(p*p,k); q=q[...,None] if q.ndim==2 else q
        v=(q-m*m).sum(2); h,w=im.shape[:2]; best=None
        for dy in (0,1):
            for dx in (0,1):
                oy=r//2+dy*r+ (1 if r%2 else 0); ox=r//2+dx*r+(1 if r%2 else 0)
                mm=m[oy:oy+h,ox:ox+w]; vv=v[oy:oy+h,ox:ox+w]
                if best is None: best=vv.copy(); out=mm.copy()
                else: s=vv<best; best=np.where(s,vv,best); out=np.where(s[...,None],mm,out)
        im=out
    return im if im.shape[2]>1 else im[...,0]
def riscos(h,w,ang,L=60,seed=0,f=90):
    """brush-hair streaks along an angle"""
    n=np.random.default_rng(seed).random((h,w)).astype(np.float32); k=np.zeros((L,L),np.float32); c=L/2
    cv2.line(k,(int(c-np.cos(ang)*c),int(c-np.sin(ang)*c)),(int(c+np.cos(ang)*c),int(c+np.sin(ang)*c)),1,1); k/=k.sum()
    n=np.pad(n,L,mode='wrap'); n=cv2.filter2D(cv2.GaussianBlur(n,(0,0),1.1),-1,k)[L:-L,L:-L]; return (n-n.min())/(n.max()-n.min())
def salva(nome,rgba,q=92):
    im=np.clip(rgba*255,0,255).astype(np.uint8); im=im[...,[2,1,0,3]] if im.shape[2]==4 else im[...,::-1]
    cv2.imwrite(os.path.join(A,nome),im,[cv2.IMWRITE_WEBP_QUALITY,q]); print(nome,im.shape,os.path.getsize(os.path.join(A,nome))//1024,'KB',flush=True)

# ---------------------------------------------------------------- clouds
def nuvem(nome,w,h,seed,torres,base=.86,esc=1.0):
    r=np.random.default_rng(seed); Y,X=np.mgrid[0:h,0:w].astype(np.float32)
    wx=(fbm(h,w,10,5,seed=seed,fy=5)-.5)*46*esc; wy=(fbm(h,w,10,5,seed=seed+1,fy=5)-.5)*46*esc
    fx=(fbm(h,w,48,3,seed=seed+2,fy=24)-.5)*13; fy=(fbm(h,w,48,3,seed=seed+3,fy=24)-.5)*13
    X2=X+wx*.55+fx*.8; Y2=Y+wy*.55+fy*.8; Z=np.full((h,w),-1e3,np.float32); NX=np.zeros((h,w),np.float32); NY=NX.copy()
    blobs=[]
    def filho(x,y,rad,z,nv):                                       # a head of cloud boils: each lump grows smaller lumps on its lit side
        blobs.append((x,y,rad,z))
        if nv==0: return
        for k in range(r.integers(5,9)):
            a=r.uniform(-np.pi*1.02,.12) if r.random()<.8 else r.uniform(0,6.28); q=r.uniform(.55,.95); filho(x+np.cos(a)*rad*q,y+np.sin(a)*rad*q*.95,rad*r.uniform(.30,.52),z+rad*r.uniform(.1,.55),nv-1)
    for cx,larg,alt in torres:
        n=int(9+34*alt*larg*2.2)
        for k in range(n):
            t=k/n; x=cx+r.normal()*.40*larg*(1-t**1.5*.80); y=base-t*alt*.92; rad=(.062-.022*t)*(.7+.6*r.random())*(.7+larg*2); filho(x*w,y*h,rad*w,r.random()*30,2)
    for x,y,rad,z in blobs:
        a,b,c,d=int(max(0,y-rad-40)),int(min(h,y+rad+40)),int(max(0,x-rad-40)),int(min(w,x+rad+40))
        if b<=a or d<=c: continue
        dx=(X2[a:b,c:d]-x)/rad; dy=(Y2[a:b,c:d]-y)/rad; q=1-dx*dx-dy*dy; ok=q>0; zz=np.where(ok,np.sqrt(np.maximum(q,0))*rad+z,-1e3)
        m=zz>Z[a:b,c:d]; Z[a:b,c:d]=np.where(m,zz,Z[a:b,c:d]); NX[a:b,c:d]=np.where(m,dx,NX[a:b,c:d]); NY[a:b,c:d]=np.where(m,dy,NY[a:b,c:d])
    al=(Z>-900).astype(np.float32); al=cv2.morphologyEx(al,cv2.MORPH_CLOSE,np.ones((9,9)))
    def mole(v,s): return cv2.GaussianBlur(v*al,(0,0),s)/(cv2.GaussianBlur(al,(0,0),s)+1e-3)
    f=-NX*.6-NY*.8; g=cv2.GaussianBlur(al,(0,0),70); gy,gx=np.gradient(g); c=np.clip((gy*.8+gx*.6)*230,-1,1)
    top=1-np.clip((Y/h-(base-.55))/.55,0,1); lum=.30*mole(f,2.2)+.36*mole(f,16)+.42*c+.55*top-.02+(fbm(h,w,20,4,seed=seed+5,fy=10)-.5)*.22
    t=.10+.22*ss(-.02,.12,lum)+.24*ss(.22,.32,lum)+.26*ss(.42,.50,lum)+.18*ss(.62,.72,lum); t=t*.86+.14*np.clip(lum,0,1)
    g=cv2.GaussianBlur(al,(0,0),7); rim=al*ss(.92,.5,g)*ss(.1,.6,f)
    pe=ss(base+.05,base-.13,Y/h+(fbm(h,w,8,5,seed=seed+8,fy=20)-.5)*.17)       # the base melts into haze
    al=cv2.GaussianBlur(al,(0,0),1.1)*pe; t=np.where(al>0,t,.5)
    im=np.dstack([t,rim,fbm(h,w,6,4,seed=seed+9),al]).astype(np.float32); k=kuwa(im,4,1); k[...,3]=np.clip(im[...,3],0,1); st=riscos(h,w,-.25,40,seed)
    k[...,0]=np.clip(k[...,0]+(st-.5)*.06,0,1); salva(nome,k)
def fiapos(nome,w=2048,h=512,seed=3):
    a=fbm(h,w,3,6,.55,seed=seed,fy=9); b=fbm(h,w,5,6,.6,seed=seed+1,fy=26); e=ss(.52,.8,a*.55+b*.5)
    Y=np.linspace(0,1,h)[:,None]; e=e*np.sin(np.pi*Y)**1.2; s=riscos(h,w,-.05,90,seed); im=np.dstack([.72+.28*b,e*0,b,np.clip(e*(.6+.7*s),0,1)]); salva(nome,kuwa(im,5,1),88)

# ---------------------------------------------------------------- mountains: a real terrain, seen from the side, then painted
def montes(nome,w,h,seed,pico,neve,rug=1.0,mata=.5):
    D=420; X=np.linspace(0,1,w,endpoint=False); H=np.zeros((D,w),np.float32); a=1.;s=0
    for k in range(7):
        n=fbm(D,w,3*2**k if k<6 else 160,1,seed=seed+k,fy=max(1,int(1.4*2**k))); n=1-np.abs(2*n-1); H+=a*n**1.6;s+=a;a*=.5*rug
    H/=s; zz=np.linspace(0,1,D)[:,None]; wx=(fbm(D,w,7,4,seed=seed+50,fy=4)-.5)*.10; wz=(fbm(D,w,7,4,seed=seed+51,fy=4)-.5)*.35
    env=np.zeros((D,w),np.float32)+.10+.12*(1-zz)
    for j,(cx,l,alt) in enumerate(pico):                            # each peak is a cone standing at its own depth
        cz=.42+.22*((j*37)%5-2)/2; dx=np.abs((X[None]+wx-cx+.5)%1-.5)/l; dz=np.abs(zz+wz-cz)/.62; d=np.sqrt(dx*dx+dz*dz); env=np.maximum(env,alt*np.exp(-d**1.12*1.5))
    H=env*(.36+.86*H)
    gy,gx=np.gradient(H); nx=-gx*w*.42; nz=-gy*D*.35; ny=np.ones_like(H); L=np.sqrt(nx*nx+ny*ny+nz*nz)
    lum=.08+(nx*-.80+ny*.34+nz*.30)/L; T=np.zeros((h,w),np.float32); N=T.copy(); AL=T.copy(); AT=T.copy(); top=np.full(w,h,np.int32); rows=np.arange(h)[:,None]
    for i in range(D-1,-1,-1):                                    # nearest slice first (i=D-1), then whatever still shows behind it
        z=i/(D-1); y=(h*(.99-.05*(1-z)-H[i]*.86)).astype(np.int32); m=(rows>=y[None])&(rows<top[None])
        if not m.any(): continue
        T=np.where(m,lum[i][None],T); AT=np.where(m,H[i][None],AT); AL=np.where(m,1,AL); top=np.minimum(top,np.maximum(y,0))
    AL=(rows>=top[None]).astype(np.float32); n1=fbm(h,w,60,4,seed=seed+20,fy=22); T=T+(n1-.5)*.34
    t=.16+.24*ss(.12,.2,T)+.26*ss(.38,.46,T)+.24*ss(.62,.7,T); sn=ss(neve,neve+.05,AT+(n1-.5)*.12+T*.06)*ss(.0,.25,T+.12)
    im=np.dstack([t,sn,fbm(h,w,24,4,seed=seed+30,fy=10),cv2.GaussianBlur(AL,(0,0),.9)]).astype(np.float32); k=kuwa(im,5,2); k[...,3]=np.clip(cv2.GaussianBlur(AL,(0,0),1.0),0,1)
    k[...,0]=np.clip(k[...,0]+(riscos(h,w,1.0,30,seed)-.5)*.14,0,1); salva(nome,k)

# ---------------------------------------------------------------- foliage clusters (2x2 atlas)
def folha(p,ang,c,forma):
    if forma=='momiji':
        q=[]
        for k,(a,l) in enumerate([(-2.3,.5),(-1.9,.25),(-1.25,.82),(-.8,.34),(0,1.0),(.8,.34),(1.25,.82),(1.9,.25),(2.3,.5),(2.9,.16)]): q.append((np.cos(a)*l,np.sin(a)*l))
    elif forma=='oval': q=[(np.cos(a)*(1 if abs(a)<2 else .8),np.sin(a)*.42) for a in np.linspace(-np.pi,np.pi,12,endpoint=False)]
    else: q=[(1,0),(.1,.16),(-.9,.05),(-.9,-.05),(.1,-.16)]
    q=np.array(q); ca,sa=np.cos(ang),np.sin(ang); return (np.stack([q[:,0]*ca-q[:,1]*sa,q[:,0]*sa+q[:,1]*ca],1)*c+p)
def tufo(nome,forma,n,tam,seed,S=512,cheio=.36):
    out=np.zeros((S*2,S*2,4),np.float32)
    for q in range(4):
        r=np.random.default_rng(seed+q); im=np.zeros((S,S,4),np.float32); it=[]
        for k in range(n):
            a=r.random()*6.283; d=r.random()**.62*cheio*S*(1+.16*np.sin(a*3+q)); x,y=S/2+np.cos(a)*d,S/2+np.sin(a)*d*.86; it.append((x,y,a,d))
        it.sort(key=lambda v:-v[1]*.35+r.random()*S*.7+(-v[3])*.2)
        for i,(x,y,a,d) in enumerate(it):
            u=i/len(it); lit=np.clip(.34+.5*u*.75+.30*(.5-y/S)*2+r.normal()*.10,.05,1); t=[.18,.4,.62,.84,1][min(4,int(lit*5))]
            P=folha(np.array([x,y]),(a+r.normal()*.55) if forma!='momiji' else r.random()*6.28,tam*S*(.65+.7*r.random()),forma)
            cv2.fillPoly(im,[np.int32(P*16)],(float(t),0,float(r.random()),1),cv2.LINE_AA,4)
        out[(q//2)*S:(q//2+1)*S,(q%2)*S:(q%2+1)*S]=im
    m=out[...,3:]>0; f=out[...,:3]; bl=cv2.GaussianBlur(f*out[...,3:],(0,0),8)/(cv2.GaussianBlur(out[...,3],(0,0),8)[...,None]+1e-4); out[...,:3]=np.where(m,f,bl); salva(nome,out,90)

# ---------------------------------------------------------------- painted surfaces (tile)
def cor(t,cs):
    cs=np.array(cs,np.float32)/255; x=np.clip(t,0,1)*(len(cs)-1); i=np.minimum(x.astype(int),len(cs)-2); f=(x-i)[...,None]; return cs[i]*(1-f)+cs[i+1]*f
def acaba(im,seed,ang=.6,k=4,f=.10): h,w=im.shape[:2]; im=kuwa(im,k,1); return np.clip(im*(1+(riscos(h,w,ang,46,seed)-.5)[...,None]*2*f),0,1)
def telha():
    S=1024;n=8;m=8;Y,X=np.mgrid[0:S,0:S].astype(np.float32)/S; u=(X*n)%1; v=(Y*m)%1; cx=np.floor(X*n); cy=np.floor(Y*m); r=np.random.default_rng(5).random((m,n))
    tom=r[cy.astype(int)%m,cx.astype(int)%n]; roll=np.exp(-((u-.5)/.17)**2); l=.50+.34*np.where(u<.5,roll,roll*.35)-.32*ss(.6,.74,u)*ss(.98,.8,u)
    l+=.16*(tom-.5); l*=.55+.5*ss(0,.16,v); l+=.22*ss(.9,.95,v)*ss(1.,.97,v)*(roll+.3); l+=(fbm(S,S,12,5,seed=6)-.5)*.26; linha=(v<.045)|(np.abs(u-.70)<.018); l=np.where(linha,l*.42,l)
    c=cor(l,[(22,28,52),(48,66,98),(86,112,142),(142,170,186),(214,228,222)]); mus=ss(.66,.8,fbm(S,S,5,5,seed=9))*.5; c=c*(1-mus[...,None])+cor(l,[(28,50,44),(84,124,74),(170,190,110)])*mus[...,None]; salva('telha.webp',acaba(c.astype(np.float32),1,1.57,4))
def madeira():
    S=1024;Y,X=np.mgrid[0:S,0:S].astype(np.float32)/S; n=6; u=(X*n)%1; cx=np.floor(X*n).astype(int); tom=np.random.default_rng(3).random(n)[cx%n]
    g=riscos(S,S,1.57,160,4); g2=fbm(S,S,40,3,seed=8,fy=3); l=.42+.3*(tom-.5)+.42*(g-.5)+.4*(g2-.5); l=np.where((u<.03)|(u>.975),.08,l)+.18*ss(.03,.08,u)*ss(.14,.08,u)
    salva('madeira.webp',acaba(cor(l,[(38,22,26),(88,52,42),(142,92,62),(196,146,98),(236,204,150)]).astype(np.float32),2,1.57,4))
def reboco():
    S=1024;l=.72+(fbm(S,S,5,6,seed=12)-.5)*.42+(riscos(S,S,.9,70,6)-.5)*.2; e=ss(.70,.8,fbm(S,S,7,5,seed=13))*.22; salva('reboco.webp',acaba(cor(l-e,[(120,104,110),(188,172,160),(232,220,198),(252,246,228)]).astype(np.float32),3,.9,6,.05))
def pedras(nome,n,seed,cs,junta,musgo=.4):
    S=1024;r=np.random.default_rng(seed); P=[];g=int(np.sqrt(n))
    for i in range(g):
        for j in range(g): P.append(((j+.5*(i%2)+.5+r.uniform(-.28,.28))/g%1,(i+.5+r.uniform(-.24,.24))/g%1))
    P=np.array(P); T=np.concatenate([P+[a,b] for a in(-1,0,1) for b in(-1,0,1)])*S; ids=np.tile(np.arange(len(P)),9)
    from scipy.spatial import cKDTree
    Y,X=np.mgrid[0:S,0:S].astype(np.float32); wx=(fbm(S,S,9,4,seed=seed)-.5)*40; wy=(fbm(S,S,9,4,seed=seed+1)-.5)*40; d,i=cKDTree(T).query(np.stack([(X+wx).ravel(),(Y+wy).ravel()],1),k=2)
    e=(d[:,1]-d[:,0]).reshape(S,S); k=i[:,0]; dx=((X+wx).ravel()-T[k,0]).reshape(S,S); dy=((Y+wy).ravel()-T[k,1]).reshape(S,S); tom=r.random(len(P))[ids[k]].reshape(S,S); q=S/g
    l=.5+.34*(tom-.5)-.42*(dx*.5+dy)/q+(fbm(S,S,22,4,seed=seed+2)-.5)*.42; l=.1+.8*(np.floor(l*5)/5*.6+l*.4); l=np.where(e<junta*S/1000,.06+.1*l,l); l+=.2*ss(junta,junta*1.8,e)*ss(junta*3.4,junta*2,e)*(dy<0)
    c=cor(l,cs); m=(ss(.52,.66,fbm(S,S,6,5,seed=seed+4))*musgo)[...,None]; c=c*(1-m)+cor(l,[(26,48,40),(74,118,62),(152,184,92),(212,222,140)])*m; salva(nome,acaba(c.astype(np.float32),seed,.5,4,.07))
def rocha():
    S=1024; a=fbm(S,S,5,6,.55,seed=31,fy=12); b=1-np.abs(2*fbm(S,S,7,5,.6,seed=32,fy=3)-1); l=.12+.5*a+.5*b**2-.1; l=np.floor(l*6)/6*.55+l*.45; cr=ss(.93,.985,1-np.abs(2*fbm(S,S,6,4,seed=33,fy=4)-1)); l=l*(1-.7*cr)
    salva('rocha.webp',acaba(cor(l,[(40,34,62),(84,76,104),(138,126,138),(194,178,168),(240,226,200)]).astype(np.float32),4,1.2,6,.09))
def casca():
    S=1024;g=1-np.abs(2*fbm(S,S,14,5,.55,seed=41,fy=3)-1); l=.75-.65*g**3+(riscos(S,S,1.57,90,7)-.5)*.35; l=np.floor(l*5)/5*.5+l*.5; salva('casca.webp',acaba(cor(l,[(34,20,36),(80,50,56),(134,92,80),(188,144,108),(232,200,148)]).astype(np.float32),5,1.57,5))
def chao():
    S=1024;l=.5+(fbm(S,S,6,6,.55,seed=51)-.5)*.8; g=riscos(S,S,1.3,22,9); l=l*.7+g*.35; salva('grama.webp',acaba(np.repeat(np.clip(.42+.62*(np.floor(l*5)/5*.5+l*.5),0,1)[...,None],3,2).astype(np.float32),6,1.4,5,.08))
    l=.55+(fbm(S,S,8,6,.6,seed=61)-.5)*.6+(riscos(S,S,.1,40,3)-.5)*.2; c=cor(l,[(104,72,70),(168,126,98),(214,176,130),(244,218,168)]); r=np.random.default_rng(4)
    for _ in range(260): cv2.ellipse(c,(int(r.random()*S),int(r.random()*S)),(int(3+r.random()*9),int(2+r.random()*5)),r.random()*40,0,360,[float(v) for v in np.array([(196,174,152),(130,100,92)][r.integers(2)])/255],-1,cv2.LINE_AA)
    salva('terra.webp',acaba(c.astype(np.float32),7,.1,5,.06))
def pincel():
    S=512; a=fbm(S,S,6,5,.6,seed=71); b=riscos(S,S,.7,36,72); c=fbm(S,S,18,4,seed=73); d=riscos(S,S,-.5,60,74); salva('pincel.webp',np.dstack([a*.5+b*.5,c,d,np.ones((S,S))])[...,:3],96)
T={'nuvens':lambda:(nuvem('nuvem1.webp',2048,1024,21,[(.27,.20,.70),(.44,.15,.45),(.63,.16,.58),(.80,.12,.30),(.12,.10,.28)]),nuvem('nuvem2.webp',2048,1024,37,[(.5,.24,.78),(.32,.14,.42),(.72,.15,.50),(.88,.08,.2),(.15,.09,.2)]),nuvem('nuvem3.webp',2048,1024,55,[(x,.13,.10+.13*abs(np.sin(x*9))) for x in np.linspace(.1,.9,9)],.62),fiapos('fiapos.webp')),
 'montes':lambda:(montes('monte1.webp',2048,1024,5,[(.5,.17,.92),(.33,.10,.55),(.70,.12,.62),(.12,.1,.45),(.9,.08,.42)],.42),montes('monte2.webp',2048,640,15,[(.2,.13,.7),(.45,.12,.5),(.75,.15,.82),(.95,.07,.5)],.62),montes('monte3.webp',2048,512,28,[(.1,.12,.5),(.36,.14,.62),(.62,.13,.45),(.86,.13,.58)],9)),
 'folhas':lambda:(tufo('tufo_momiji.webp','momiji',230,.075,1),tufo('tufo_oval.webp','oval',250,.055,9),tufo('tufo_agulha.webp','agulha',420,.10,17)),
 'pisos':lambda:(telha(),madeira(),reboco(),pedras('muro.webp',36,81,[(34,34,58),(84,86,110),(142,142,150),(200,194,184),(240,232,212)],16),pedras('laje.webp',16,91,[(52,48,72),(112,106,120),(164,154,152),(214,200,182),(246,236,212)],13,.5),rocha(),casca(),chao(),pincel())}
if __name__=='__main__':
    for k in (sys.argv[1:] or T): T[k]()
