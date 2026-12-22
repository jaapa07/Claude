# net cloth: verlet, ball contact. saves verts at 240Hz from T=0.3..2.0
import numpy as np
s=.12; nx=int(7.32/s); prof=[]
# profile (y offset behind line, z): top bar -> back edge -> ground
A=np.array([0,2.40]);B=np.array([-.95,2.36]);C=np.array([-2.05,0.02])
def seg(a,b): 
    n=int(np.linalg.norm(b-a)/s); return [a+(b-a)*i/n for i in range(n)]
prof=np.array(seg(A,B)+seg(B,C)+[C]); m=len(prof)
xs=np.linspace(-3.62,3.62,nx+1); P=np.zeros((m,nx+1,3)); P[...,0]=xs; P[...,1]=-11+prof[:,0,None]; P[...,2]=prof[:,1,None]
nb=len(seg(A,B)); rest=P.copy()
pin=np.zeros((m,nx+1),bool); pin[0]=1; pin[-1]=1; pin[nb]=1; pin[:,0]=1;pin[:,-1]=1
dx=(xs[1]-xs[0])*1.13; dyl=np.linalg.norm(np.diff(prof,axis=0),axis=1)*1.13
v=np.zeros_like(P); prev=P.copy(); dt=1/960
bp=None; R=.11
D=np.array([2.6,-11.,2.0]); T1=.42
def flight(T): return np.array([D[0]*T/T1,-11*T/T1,.11+(D[2]-.11)*T/T1+4.9*(T1*T-T*T)*.55])
bpos=flight(.30); bv=(flight(.301)-flight(.300))/.001; out=[];balls=[]
def step(col):
    global P,prev,bpos,bv
    a=np.array([0,0,-9.8])
    n=P+(P-prev)*.992+a*dt*dt; prev=P; P=n; P[pin]=rest[pin]
    for _ in range(14):
        for ax,L in ((1,dx),(0,dyl[:,None,None])):
            for o in (0,1):
                i=[slice(None)]*2;j=[slice(None)]*2; i[ax]=slice(o,-1,2); j[ax]=slice(o+1,None,2); i=tuple(i);j=tuple(j)
                d=P[j]-P[i]; l=np.linalg.norm(d,axis=-1,keepdims=True); LL=L if np.isscalar(L) else L[o::2]
                c=np.maximum(0,(l-LL))/np.maximum(l,1e-6)*d*.5
                P[i]+=np.where(pin[i][...,None],0,c); P[j]-=np.where(pin[j][...,None],0,c)
        if col:
            d=P-bpos; l=np.linalg.norm(d,axis=-1,keepdims=True); h=(l<R+.015)&~pin[...,None]
            push=np.where(h,d/np.maximum(l,1e-6)*(R+.015-l),0); P+=push; 
            bv-=push.sum((0,1))/dt*.02
            if h.any(): bv[0]*=.985
    P[...,2]=np.maximum(P[...,2],.01)
for k in range(600): step(False)
rest_=P.copy(); prev=P.copy()
N=int(1.7/dt)
for k in range(N):
    T=.30+k*dt
    if k%4==0: out.append(P.astype('f4').copy()); balls.append(bpos.copy())
    if T<.42: bpos=flight(T+dt); bv=(flight(T+dt)-flight(T))/dt
    else:
        bv[2]-=9.8*dt; bpos=bpos+bv*dt
        if bpos[0]>3.5: bv[0]=-abs(bv[0])*.3
        if bpos[2]<R: bpos[2]=R; bv[2]=abs(bv[2])*.45; bv[:2]*=.8
    step(T>.40)
balls=np.array(balls); print(balls[::24].round(2)); print((np.array(out)[...,1].min((1,2)))[::24].round(2))
np.savez('tex/net.npz',P=np.array(out),B=balls,rest=rest_)
