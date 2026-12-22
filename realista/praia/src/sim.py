import numpy as np,sys,time
from numba import njit
from scipy.ndimage import gaussian_filter
name=sys.argv[1]; LX,Y0,Y1,dx,T0,T1,amp,per=dict(big=(64.,-14.,50.,.125,26.,42.,.17,6.5),fine=(20.,-9.,16.,.05,21.,33.,.13,6.0),test=(32.,-12.,40.,.25,10,14,.2,6.5))[name]
nx=int(LX/dx);ny=int((Y1-Y0)/dx); x=(np.arange(nx)+.5)*dx; y=Y0+(np.arange(ny)+.5)*dx
rng=np.random.default_rng(5)
def pn(s,seed):  # periodic-x noise
    r=np.random.default_rng(seed); a=gaussian_filter(r.normal(size=(ny,nx)),s/dx,mode=('nearest','wrap')); return a/a.std()
def bed(x,y):
    c=.9*np.sin(2*np.pi*x*2/LX+.6)+.5*np.sin(2*np.pi*x*3/LX+2)+.25*np.sin(2*np.pi*x*5/LX+4); yy=y+c*np.exp(-((y+1)/9)**2)*(LX/64)**.5
    z=np.where(yy<0,-.105*yy,-.075*yy); z=np.where(yy>6,-.45-.047*(yy-6),z); return np.maximum(z,-2.6) if name!='fine' else np.maximum(z,-.95)
X,Y=np.meshgrid(x,y); B=bed(X,Y); B=np.minimum(B,1.6)+ .012*pn(1.2,1)*np.clip((B+1)/1,0,1)
@njit(fastmath=True)
def step(h,q,p,B,dt,dx,h2,q2,p2):
    ny,nx=h.shape; g=9.81; e=1e-4
    h2[:]=h;q2[:]=q;p2[:]=p
    for ax in (0,1):
        for j in range(ny-(1 if ax==1 else 0)):
            for i in range(nx):
                if ax==0: jr,ir=j,(i+1 if i<nx-1 else 0)
                else: jr,ir=j+1,i
                hl,hr=h[j,i],h[jr,ir]
                if hl<e and hr<e: continue
                bl,br=B[j,i],B[jr,ir]; bm=max(bl,br); Hl=max(0.,hl+bl-bm); Hr=max(0.,hr+br-bm)
                if ax==0: ul=q[j,i]/hl if hl>e else 0.; ur=q[jr,ir]/hr if hr>e else 0.; vl=p[j,i]/hl if hl>e else 0.; vr=p[jr,ir]/hr if hr>e else 0.
                else: ul=p[j,i]/hl if hl>e else 0.; ur=p[jr,ir]/hr if hr>e else 0.; vl=q[j,i]/hl if hl>e else 0.; vr=q[jr,ir]/hr if hr>e else 0.
                cl=np.sqrt(g*Hl);cr=np.sqrt(g*Hr); sl=min(ul-cl,ur-cr,0.); sr=max(ul+cl,ur+cr,0.)
                if sr-sl<1e-9: f0=0.;f1=0.;f2=0.
                else:
                    f0=(sr*Hl*ul-sl*Hr*ur+sl*sr*(Hr-Hl))/(sr-sl); f1=(sr*(Hl*ul*ul+.5*g*Hl*Hl)-sl*(Hr*ur*ur+.5*g*Hr*Hr)+sl*sr*(Hr*ur-Hl*ul))/(sr-sl); f2=f0*(vl if f0>0 else vr)
                k=dt/dx; L=f1+.5*g*(hl*hl-Hl*Hl); R=f1+.5*g*(hr*hr-Hr*Hr)
                h2[j,i]-=k*f0; h2[jr,ir]+=k*f0
                if ax==0: q2[j,i]-=k*L;q2[jr,ir]+=k*R;p2[j,i]-=k*f2;p2[jr,ir]+=k*f2
                else: p2[j,i]-=k*L;p2[jr,ir]+=k*R;q2[j,i]-=k*f2;q2[jr,ir]+=k*f2
    for i in range(nx): # land wall
        p2[0,i]=0
    for j in range(ny):
        for i in range(nx):
            H=h2[j,i]
            if H<e: h2[j,i]=max(H,0.);q2[j,i]=0;p2[j,i]=0;continue
            s=np.sqrt(q2[j,i]**2+p2[j,i]**2)/H; fr=1/(1+dt*.0045*s/max(H,.02)); q2[j,i]*=fr;p2[j,i]*=fr
@njit(fastmath=True)
def advect(F,u,v,dt,dx,out,per):
    ny,nx=F.shape
    for j in range(ny):
        for i in range(nx):
            fy=min(max(j-v[j,i]*dt/dx,0.),ny-1.001);fx=(i-u[j,i]*dt/dx)%nx; a=int(fy);b=int(fx);wy=fy-a;wx=fx-b;b2=b+1 if b<nx-1 else 0
            out[j,i]=(F[a,b]*(1-wx)+F[a,b2]*wx)*(1-wy)+(F[a+1,b]*(1-wx)+F[a+1,b2]*wx)*wy
h=np.maximum(0,-B);q=np.zeros_like(h);p=np.zeros_like(h); d0=-B[-1].mean(); c0=np.sqrt(9.81*d0); print(name,nx,ny,'d0',d0)
W=2*np.pi/per; comps=[(amp,W,0,0),(amp*.45,W*1.13,1,1.),(amp*.45,W*.88,-1,2.4),(amp*.3,W*1.9,2,.5),(amp*.25,W*2.3,-2,4.)]
def eta(x,t): return sum(a*np.cos(w*t+2*np.pi*m*x/LX+f) for a,w,m,f in comps)
h2,q2,p2=[np.zeros_like(h) for _ in range(3)]
F=np.zeros_like(h);DX=np.zeros_like(h);DY=np.zeros_like(h);D2X=np.zeros_like(h);D2Y=np.zeros_like(h);WET=np.where(B<.05,1.,0.);tmp=np.zeros_like(h)
dt=.42*dx/(np.sqrt(9.81*(d0+.4))+.9); n=int(T1/dt); out=[];nxt=T0;acc=0;tw=time.time(); per2=2.2; turb=pn(.35 if dx>.1 else .12,9)
def adv(f,u,v,d): advect(f,u,v,d,dx,tmp,1); return tmp.copy()
smooth_prev=h+B
for k in range(n):
    t=k*dt; r=min(1,t/3)
    e=eta(x,t)*r; h[-1]=np.maximum(.05,d0+2*0+e); un=-e*c0/d0; uin=p[-2]/np.maximum(h[-2],.01); eo=h[-2]+B[-2]; # characteristic: impose incoming, let outgoing pass
    p[-1]=h[-1]*(un+ (0.5*(uin+ (eo)*c0/d0)));  h[-1]+= .5*(uin+eo*c0/d0)*d0/c0
    step(h,q,p,B,dt,dx,h2,q2,p2); h,h2=h2,h;q,q2=q2,q;p,p2=p2,p; acc+=dt
    if acc>=.04 and t>3:
        s=h+B; wetm=h>.003; u=np.where(h>.002,q/np.maximum(h,.004),0);v=np.where(h>.002,p/np.maximum(h,.004),0); np.clip(u,-5,5,u);np.clip(v,-5,5,v)
        F=adv(F,u,v,acc); DX=adv(DX,u,v,acc)+u*acc; DY=adv(DY,u,v,acc)+v*acc; D2X=adv(D2X,u,v,acc)+u*acc; D2Y=adv(D2Y,u,v,acc)+v*acc
        # two phase-shifted pattern coordinate sets reset alternately -> no stretching
        gy=(np.roll(s,-1,0)-np.roll(s,1,0))/(2*dx); gy[0]=gy[-1]=0; gx=(np.roll(s,-1,1)-np.roll(s,1,1))/(2*dx)
        steep=np.sqrt(gx*gx+gy*gy)*wetm; ds=np.where(wetm,-(np.roll(v,-1,0)-np.roll(v,1,0))/(2*dx)-(np.roll(u,-1,1)-np.roll(u,1,1))/(2*dx),0); ds[0]=ds[-1]=0
        src=np.clip((ds-1.1)*1.3,0,5)*(h>.012)*(1+.5*turb); edge=np.clip(1-h/.03,0,1)*wetm*np.clip(-v,0,2)
        F+=acc*(src*2.2+edge*1.0); F*=np.exp(-acc/np.where(h>.3,3.0,4.5)); F=np.clip(F,0,1.4)*(h>.0015); 
        c1=(t/per2)%1; c2=(t/per2+.5)%1
        if c1<acc/per2: DX[:]=0;DY[:]=0
        if c2<acc/per2: D2X[:]=0;D2Y[:]=0
        WET=np.where(wetm,1,WET*np.exp(-acc/9)); acc=0; last=(t,c1)
    if t>=nxt:
        out.append(np.stack([h,F,WET,DX,DY,D2X,D2Y]).astype('f2')); C=out and None; nxt+=1/24; 
        if len(out)==1: ph=[]
        ph.append((t/per2)%1)
    if k%800==0: print(k,n,round(time.time()-tw,1),'runup y',y[np.argmax((h>.004).any(1))],'max',(h+B)[B<0].max().round(2),flush=True)
np.savez(f'sim_{name}.npz',S=np.array(out),B=B.astype('f4'),x=x,y=y,LX=LX,ph=np.array(ph),d0=d0,comps=np.array(comps),T0=T0)
from PIL import Image
im=[]
for f in range(0,len(out),max(1,len(out)//8)):
    o=out[f].astype('f4'); a=np.stack([o[1],np.clip(o[0]/2,0,1),np.clip((o[0]+B)*1.2+.5,0,1)],-1); im.append(a[::-1][::max(1,ny//256),::max(1,nx//256)])
Image.fromarray((np.clip(np.concatenate([np.concatenate(im[:4],1),np.concatenate(im[4:8],1)],0),0,1)*255).astype('u1')).save(f'sim_{name}.png'); print('done',len(out))
