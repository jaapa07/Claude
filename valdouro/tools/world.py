import numpy as np, json, sys, time
from numba import njit, prange
from scipy.ndimage import gaussian_filter, zoom, distance_transform_edt, map_coordinates
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
from PIL import Image
OUT=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','assets',''); N=1024; SZ=1536.; C=SZ/N; rng=np.random.default_rng(7)
ax=(np.arange(N)+.5)*C-SZ/2; X,Z=np.meshgrid(ax,ax)  # [linha=z, coluna=x]
@njit(parallel=True,cache=True)
def perlin(X,Z,f,P,G):
    out=np.empty(X.shape)
    for i in prange(X.shape[0]):
        for j in range(X.shape[1]):
            x=X[i,j]*f+1000.;y=Z[i,j]*f+1000.;xi=int(np.floor(x));yi=int(np.floor(y));xf=x-xi;yf=y-yi;u=xf*xf*xf*(xf*(xf*6-15)+10);v=yf*yf*yf*(yf*(yf*6-15)+10)
            def g(a,b,dx,dy): h=P[(P[a&255]+b)&255]; return G[h,0]*dx+G[h,1]*dy
            a=g(xi,yi,xf,yf);b=g(xi+1,yi,xf-1,yf);c=g(xi,yi+1,xf,yf-1);d=g(xi+1,yi+1,xf-1,yf-1)
            out[i,j]=(a+u*(b-a)+v*(c-a+u*(a-b-c+d)))*1.5
    return out
th=rng.random(256)*6.283; G=np.stack([np.cos(th),np.sin(th)],1)
def pn(f,s=0,X=X,Z=Z): r=np.random.default_rng(100+s); return perlin(X,Z,f,r.permutation(256),G)
def fbm(l,o=5,s=0,X=X,Z=Z,g=.5): return sum(pn(2**i/l,s*17+i,X,Z)*g**i for i in range(o))
def ridge(l,o=5,s=0,X=X,Z=Z):
    a=1;t=0;w=1
    for i in range(o): n=np.clip(1-abs(pn(2**i/l,s*31+i,X,Z)),0,1)**2.2; t=t+n*a*w; w=np.clip(n*1.6,0,1); a*=.5
    return t
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
D=lambda x,z:np.hypot(X-x,Z-z)
wx=X+fbm(160,3,3)*46; wz=Z+fbm(160,3,4)*46
r=np.hypot(wx/715,(wz+10)/735); coast=fbm(210,5,1)*.17
isl=1-ss(.80,1.0,r+coast)
h=-26+isl*36
h+=isl*(fbm(230,5,2)*17+4)
# oeste: colinas da mata
wW=ss(-170,-330,wx)*ss(-330,-160,wz+0*X)*ss(330,190,wz); h+=wW*(8+abs(fbm(150,5,5))*52)
# norte: serra
nM=ss(-235,-470,wz)*ss(1.02,.80,r+coast*.6); rd=ridge(330,6,6)
pk=lambda x,z,a,s:a*np.exp(-((wx-x)**2+(wz-z)**2)/(2*s*s))
h+=nM*(18+rd*96)+nM*(pk(20,-600,95,95)+pk(-270,-520,62,90)+pk(330,-530,70,85))
# leste: mesetas em degraus
eM=ss(250,390,wx)*ss(-330,-180,wz)*ss(340,200,wz); st=fbm(190,4,8)*.9+.62+(wx-420)/900
def terr(v,n=3.,k=9.): q=v*n; f=np.floor(q); t=q-f; return (f+1/(1+np.exp(-(t-.5)*k*2)))/n
h+=eM*np.clip(terr(np.clip(st,0,1.4)),0,1.5)*66
# sul: mirante
mi=np.exp(-(((wx-10)/120)**2+((Z-640)/74)**2)**2.2); h=h*(1-mi)+mi*(54+fbm(60,3,9)*4)
# sudeste: campos suaves / sudoeste: praia
se=ss(200,330,X)*ss(250,360,Z)*isl; h=h*(1-.55*se)+se*.55*(13+fbm(170,3,12)*13)
sw=ss(-250,-380,X)*ss(300,400,Z); h=np.where(sw>0,h*(1-.7*sw)+.7*sw*(np.minimum(h,5+ (r-.9)*-46)),h)
# rio e lago
def poly(pts,n=600):
    p=np.array(pts,float); t=np.linspace(0,len(p)-1,n); from scipy.interpolate import CubicSpline; return CubicSpline(np.arange(len(p)),p)(t)
river=poly([(-10,-270),(-60,-215),(-135,-110),(-120,20),(-60,95),(-95,190),(-60,290),(-110,400),(-205,470),(-235,590),(-300,740)])
def dist(line):
    m=np.ones((N,N),bool); ii=np.clip(((line+SZ/2)/C).astype(int),0,N-1); m[ii[:,1],ii[:,0]]=False; return distance_transform_edt(m)*C
dr=dist(river)+fbm(50,3,13)*7
bank=ss(10,92,dr); h=np.where(isl>.02,(-3.6)*(1-ss(4,17,dr))+ss(4,17,dr)*( (2.2+bank*0)*(1-bank)+h*bank),h)
dc=np.hypot(wx,wz+120)*.45+D(0,-120)*.55; lake=ss(214,152,dc); h=h*(1-lake)+lake*(-6.5+ss(136,174,dc)*5)
isle=ss(118,92,dc+fbm(40,3,14)*9); h=h*(1-isle)+isle*(27+fbm(70,3,15)*2)
base=h.copy(); assert np.isfinite(h).all(),'relevo com NaN'
tk=lambda m,T=[time.time()]:(print(m,round(time.time()-T[0],1),'s',flush=True),T.__setitem__(0,time.time()))
# erosão por gotas
@njit(cache=True)
def erode(h,seeds,steps=46,inert=.06,capf=5.5,mins=.008,er=.32,dep=.3,evap=.018,grav=9.):
    n=h.shape[0]
    for k in range(seeds.shape[0]):
        x=seeds[k,0];y=seeds[k,1];dx=0.;dy=0.;v=1.;w=1.;s=0.
        for _ in range(steps):
            i=int(x);j=int(y)
            if i<2 or j<2 or i>=n-3 or j>=n-3: break
            fx=x-i;fy=y-j;a=h[j,i];b=h[j,i+1];c=h[j+1,i];d=h[j+1,i+1]
            gx=(b-a)*(1-fy)+(d-c)*fy;gy=(c-a)*(1-fx)+(d-b)*fx;h0=a*(1-fx)*(1-fy)+b*fx*(1-fy)+c*(1-fx)*fy+d*fx*fy
            dx=dx*inert-gx*(1-inert);dy=dy*inert-gy*(1-inert);l=(dx*dx+dy*dy)**.5
            if l<1e-6: break
            dx/=l;dy/=l;x+=dx;y+=dy;i2=int(x);j2=int(y)
            if i2<2 or j2<2 or i2>=n-3 or j2>=n-3: break
            fx2=x-i2;fy2=y-j2;h1=h[j2,i2]*(1-fx2)*(1-fy2)+h[j2,i2+1]*fx2*(1-fy2)+h[j2+1,i2]*(1-fx2)*fy2+h[j2+1,i2+1]*fx2*fy2
            dh=h1-h0;cap=max(-dh,mins)*v*w*capf
            if s>cap or dh>0:
                q=min(dh,s) if dh>0 else (s-cap)*dep
                s-=q;h[j,i]+=q*(1-fx)*(1-fy);h[j,i+1]+=q*fx*(1-fy);h[j+1,i]+=q*(1-fx)*fy;h[j+1,i+1]+=q*fx*fy
            else:
                q=min((cap-s)*er,-dh);s+=q
                for jj in range(-2,3):
                    for ii in range(-2,3):
                        ww=max(0.,2.4-(ii*ii+jj*jj)**.5)/14.9
                        h[j+jj,i+ii]-=q*ww
            v=max(0.,v*v-dh*grav*.12)**.5;w*=(1-evap)
            if h1<-2: break
    return h
t0=time.time(); er=ss(6,26,h)*1.; big=rng.random((520000,2))*(N-8)+4; keep=h[big[:,1].astype(int),big[:,0].astype(int)]>5; h=erode(h.copy(),big[keep]); print('erosao',round(time.time()-t0,1),'s')
h=base*(1-.92)+h*.92
P0=dict(mirante=(10,606,15,None),vila=(45,392,62,None),farolCampo=(-215,318,15,None),farolMata=(-492,-20,17,None),farolSerra=(95,-545,16,None),farolCosta=(560,42,17,None),castelo=(0,-120,84,27),
 anfiteatro=(212,232,26,None),capela=(-318,-196,20,None),fortim=(352,-236,24,None),lavanda=(392,430,24,None),naufragio=(-452,508,9,None),acampamento=(-262,120,20,None),moinho=(150,345,15,None),arco=(-20,-352,16,None),mina=(-330,-395,16,None),circulo=(300,75,18,None),ponteN=(0,-262,14,7))
def flat(h,x,z,r,y=None,f=1.9):
    d=D(x,z)+fbm(26,2,20)*2.2; m=D(x,z)<r; y=y if y is not None else float(np.median(h[m])); y=max(y,3.2); k=1-ss(r,r*f+6,d); return h*(1-k)+y*k,y
P={}
for n,(x,z,rr,y) in P0.items(): h,y=flat(h,x,z,rr,y,1.12 if n=='castelo' else 1.9); P[n]=dict(x=x,z=z,r=rr,y=round(y,2))
tk('planos')
# estradas por menor custo
k=4; M=N//k; H=h.reshape(M,k,M,k).mean((1,3)); cx=ax.reshape(M,k).mean(1); idx=np.arange(M*M).reshape(M,M); R=[];Cc=[];V=[]
for dz,dx in((0,1),(1,0),(1,1),(1,-1),(1,2),(2,1),(1,-2),(2,-1)):
    a=(slice(0,M-dz),slice(max(0,-dx),M-max(0,dx))); b=(slice(dz,M),slice(max(0,dx),M-max(0,-dx))); L=np.hypot(dz,dx)*C*k; s=abs(H[b]-H[a])/L; wet=np.maximum(0,2.4-np.minimum(H[a],H[b]))
    w=L*(1+(s*7)**2.4+wet*30); R.append(idx[a].ravel());Cc.append(idx[b].ravel());V.append(w.ravel())
gr=coo_matrix((np.concatenate(V),(np.concatenate(R),np.concatenate(Cc))),(M*M,M*M)).tocsr(); nid=lambda n:idx[int((P[n]['z']+SZ/2)/C/k),int((P[n]['x']+SZ/2)/C/k)]
P['ponteS']=dict(x=0,z=62,r=13,y=15.); h,_=flat(h,0,62,13,15.,2.6)
for n_,x_ in(('rioL',-22),('rioO',-102)): P[n_]=dict(x=x_,z=286,r=9,y=7.); h,_=flat(h,x_,286,9,7.,2.)
roads=[]; 
for a,bs in(('vila',['mirante','moinho','rioL','ponteS','lavanda']),('rioO',['farolCampo','acampamento']),('ponteS',['anfiteatro']),('acampamento',['farolMata','capela']),('anfiteatro',['circulo']),('circulo',['farolCosta','fortim']),('capela',['mina','arco']),('arco',['farolSerra','fortim'])):
    d,pr=dijkstra(gr,directed=False,indices=nid(a),return_predecessors=True)
    for b in bs:
        q=[nid(b)]
        assert np.isfinite(d[nid(b)]),(a,b)
        while q[-1]!=nid(a):
            q.append(pr[q[-1]]); assert q[-1]>=0 and len(q)<M*M,(a,b)
        p=np.array([(cx[i%M],cx[i//M]) for i in q[::-1]]); p[0]=(P[a]['x'],P[a]['z']); p[-1]=(P[b]['x'],P[b]['z'])
        s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; n=int(s[-1]/2)+2; p=np.stack([np.interp(np.linspace(0,s[-1],n),s,p[:,i]) for i in(0,1)],1)
        pad=np.pad(p,((14,14),(0,0)),'edge'); p=gaussian_filter(pad,(5,0))[14:-14]; p[0]=(P[a]['x'],P[a]['z']); p[-1]=(P[b]['x'],P[b]['z']); roads.append((a,b,p))
road=np.zeros((N,N)); acc=np.zeros((N,N)); wt=np.zeros((N,N))
for a,b,p in roads:
    y=map_coordinates(h,[(p[:,1]+SZ/2)/C-.5,(p[:,0]+SZ/2)/C-.5],order=1); y=np.maximum(gaussian_filter(np.pad(y,24,'edge'),7)[24:-24],2.6)
    for (x_,z_),yy in zip(p,y):
        i,j=int((x_+SZ/2)/C),int((z_+SZ/2)/C); s=(slice(max(j-10,0),j+11),slice(max(i-10,0),i+11)); d=np.hypot(X[s]-x_,Z[s]-z_); w=np.exp(-(d/3.2)**2); acc[s]+=w*yy; wt[s]+=w; road[s]=np.maximum(road[s],1-ss(1.3,3.6,d))
dd=distance_transform_edt(road<.5)*C; k=(1-ss(1.5,11,dd))*(wt>1e-9); k*=ss(70,100,D(0,-120)); h=np.where(k>0,h*(1-k)+k*acc/np.maximum(wt,1e-9),h); tk('estradas')
for n in P: 
    q=P[n]
    if n!='castelo': h,_=flat(h,q['x'],q['z'],q['r']*.8,q['y'],1.5)
# castelo: topo e rampa sul
q=ss(8,5,abs(X))*ss(-42,-36,Z)*ss(76,70,Z); 
h=np.clip(h,-24,None); edge=np.maximum(abs(X),abs(Z)); h=h*(1-ss(700,760,edge))+ss(700,760,edge)*-24
gz,gx=np.gradient(h,C); slope=np.hypot(gx,gz)
ao=np.clip(.62+(h-gaussian_filter(h,9))*.028+(h-gaussian_filter(h,3))*.06,0.12,1); ao=gaussian_filter(ao,.7)
tk('sombra')
# biomas
nz=fbm(90,4,40)*34
aut=ss(-150,-250,X+nz)*ss(-330,-250,Z+nz)*ss(300,215,Z+nz)
snow=np.clip(ss(58,96,h+fbm(40,3,41)*16)*ss(-190,-330,Z)+ss(-430,-540,Z+nz)*ss(18,40,h),0,1)
lav=ss(235,310,X+nz)*ss(262,330,Z+nz)*(1-ss(690,730,np.hypot(X,Z)))
gold=ss(225,320,X+nz)*ss(-330,-240,Z+nz)*ss(262,190,Z+nz)
clear=np.zeros((N,N)); 
for n,q in P.items(): clear=np.maximum(clear,1-ss(q['r']*.9,q['r']*1.35,D(q['x'],q['z'])))
fo=np.clip(fbm(120,4,42)*1.5+.28,0,1); fo=np.maximum(fo,aut*.86*np.clip(.75+fbm(60,3,43),0,1)); fo*=(1-gold*.75)*(1-lav*.7)*(1-ss(.55,.9,slope))*ss(2.6,5.5,h)*(1-clear)*(1-ss(.05,.5,gaussian_filter(road,2)))
fo=np.where(Z<-250,np.maximum(fo,ss(.0,.5,fbm(140,4,44)+.25)*.8*(1-ss(.6,.95,slope))*(1-clear)*(1-ss(95,130,h))*(1-ss(.05,.5,gaussian_filter(road,2)))),fo)
H16=np.clip((h+30)/300*65535,0,65535).round().astype(np.uint16)
b8=lambda a:np.clip(a*255,0,255).round().astype(np.uint8)
Image.fromarray(np.stack([(H16>>8).astype(np.uint8),(H16&255).astype(np.uint8),b8(ao)],2)).save(OUT+'height.png',optimize=True)
Image.fromarray(np.stack([b8(road),b8(aut),b8(snow)],2)).save(OUT+'splat1.webp',lossless=True); Image.fromarray(np.stack([b8(lav),b8(gold),b8(fo)],2)).save(OUT+'splat2.webp',lossless=True)
for n in P: P[n]['y']=round(float(map_coordinates(h,[[(P[n]['z']+SZ/2)/C-.5],[(P[n]['x']+SZ/2)/C-.5]],order=1)[0]),2)
json.dump(dict(size=SZ,n=N,hmin=-30,hrange=300,poi=P,river=river[::12].round(1).tolist(),roads=[dict(a=a,b=b,p=p[::4].round(1).tolist()) for a,b,p in roads]),open(OUT+'world.json','w'),separators=(',',':'))
import os; print({f:os.path.getsize(OUT+f) for f in('height.png','splat1.webp','splat2.webp','world.json')}); print('altura',h.min().round(1),h.max().round(1)); print({n:q['y'] for n,q in P.items()})
tk('salvo')
# prévia
L=np.clip((-gx*.6-gz*.5+.9)/np.sqrt(1+gx**2+gz**2),0,1.4)[...,None]; col=np.array([.42,.60,.24])*np.ones((N,N,3)); mix=lambda c,m,k:c*(1-m[...,None])+np.array(k)*m[...,None]
col=mix(col,gold,(.80,.66,.28)); col=mix(col,lav,(.62,.46,.78)); col=mix(col,aut,(.78,.36,.16)); col=mix(col,ss(.6,.95,slope),(.5,.46,.43)); col=mix(col,snow*(1-ss(.9,1.3,slope)*.7),(.95,.97,1)); col=mix(col,1-ss(1.2,3,h),(.88,.80,.58)); col=mix(col,road,(.72,.58,.40)); col*=(.35+.75*L); col*=(1-.35*fo[...,None]*(np.random.random((N,N,1))>.5)); w=h<0; col[w]=(np.array([.16,.5,.62])*(1-np.clip(-h/14,0,.75))[...,None])[w]
Image.fromarray(b8(np.clip(col,0,1))).save('work/map.png')
