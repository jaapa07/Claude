# order fly56 ball52 back48 kick58 net70 cele74 @24fps
import numpy as np, soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000; rng=np.random.default_rng(3); n_=[56,52,48,58,70,74]; st=np.r_[0,np.cumsum(n_)]/24; D=st[-1]; N=int(D*SR); t=np.arange(N)/SR
bp=lambda x,a,b,o=2:sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
lp=lambda x,a,o=2:sosfilt(butter(o,a,'low',fs=SR,output='sos'),x)
kick=st[3]+.72/.5; net=st[4]+(.455-.02)/.4; goal=net+.05
def env(*p): a=np.array(p); return np.interp(t,a[:,0],a[:,1])
def slow(f): k=int(D*f)+3; return np.interp(t,np.arange(k)/f,rng.random(k))
def crowd():
    o=np.zeros(N)
    for a,b,g in((180,420,1),(420,900,.9),(900,1700,.45),(1700,3600,.16)): o+=g*bp(rng.normal(size=N),a,b)*(.65+.7*slow(5))
    return o/np.std(o)
def voices(k,f0lo,f0hi,dur,t0,t1,glide):  # individual shouting voices w/ formants
    o=np.zeros(N)
    for _ in range(k):
        d=rng.uniform(*dur); m=int(d*SR); s=int(rng.uniform(t0,t1)*SR); 
        if s+m>=N: m=N-s-1
        if m<2000: continue
        q=np.arange(m)/SR; f=rng.uniform(f0lo,f0hi)*(1+glide*np.sin(np.pi*np.clip(q/d,0,1)))*(1+.012*np.sin(2*np.pi*rng.uniform(4,7)*q)); ph=2*np.pi*np.cumsum(f)/SR
        F=rng.uniform(.9,1.15); y=sum(np.sin(h*ph+rng.random()*6)*(np.exp(-((h*f-600*F)/170)**2)+.6*np.exp(-((h*f-1000*F)/200)**2)+.25*np.exp(-((h*f-2700*F)/350)**2)+.05) for h in range(1,14))
        y*=np.minimum(1,q/.12)*np.minimum(1,(d-q)/.3+1e-3)*rng.uniform(.3,1); o[s:s+m]+=np.maximum(-9,y[:m])
    return o
def ir(d,dec): m=int(d*SR); return rng.normal(size=m)*np.exp(-np.arange(m)/SR*dec)
amb=env((0,0),(.5,.55),(st[1],.5),(st[1]+.3,.26),(st[3],.24),(kick-.5,.16),(kick,.12),(net,.2),(goal+.35,1.),(goal+1.8,1.05),(D-.8,.9),(D,0))
L,R=[amb*crowd()*.085 for _ in 'LR']
rev=ir(1.6,3.2); rev/=np.sqrt((rev**2).sum())
g=voices(170,150,330,(1.2,3.6),goal,goal+1.2,.18); g2=voices(60,150,300,(.5,1.3),.2,st[3],.15)
g=g/np.abs(g).max()*.42; g2=g2/np.abs(g2).max()*.07
v=g+g2; v=v+.6*fftconvolve(v,rev)[:N]; L+=v; R+=np.roll(v,int(.011*SR))*.95
def add(x,at,gn,pan=0.):
    s=int(at*SR); m=min(len(x),N-s); L[s:s+m]+=x[:m]*gn*(1-pan); R[s:s+m]+=x[:m]*gn*(1+pan)
q=np.arange(int(.5*SR))/SR
def thud(f0,f1,dec): return np.sin(2*np.pi*(f1*q+(f0-f1)*(1-np.exp(-q*40))/40))*np.exp(-q*dec)
kk=thud(210,62,13)+.5*lp(rng.normal(size=len(q)),2600)*np.exp(-q*85); kk=np.tanh(kk*2); add(kk,kick,.62); add(fftconvolve(kk,rev*.25)[:SR],kick,.35)
# whoosh, net
w=np.arange(int(.9*SR))/SR; wh=bp(rng.normal(size=len(w)),300,1600)*np.exp(-((w-.5)/.2)**2); add(wh,net-.62,.32,.3)
nt=bp(rng.normal(size=len(w)),1500,7500)*np.exp(-w*7)*(1-np.exp(-w*120)); add(nt,net,.42,.3); add(thud(120,55,16),net,.35,.2)
# whistle (pea) during back shot
wq=np.arange(int(.62*SR))/SR; wt=(np.sin(2*np.pi*2850*wq+2.2*np.sin(2*np.pi*38*wq))+.5*np.sin(2*np.pi*3080*wq))*(.65+.35*np.sin(2*np.pi*38*wq))*np.minimum(1,wq/.015)*np.minimum(1,(.62-wq)/.05); add(wt,st[2]+.75,.06); add(fftconvolve(wt,rev)[:int(1.6*SR)],st[2]+.75,.05)
# heartbeat tension before the kick
for b in np.arange(st[1]+.3,kick-.2,.82):
    add(thud(75,42,14),b,.42); add(thud(70,40,17),b+.2,.28)
# steps
for k in(.28,.68,1.12): add(lp(rng.normal(size=6000),700)*np.exp(-np.arange(6000)/SR*45),st[3]+k,.7)
# sub hit + drone
add(np.sin(2*np.pi*46*np.arange(int(2.2*SR))/SR)*np.exp(-np.arange(int(2.2*SR))/SR*1.8),goal,.4)
x=np.stack([L,R],1); x=np.tanh(x*1.15)*.9; x*=.89/np.abs(x).max(); sf.write('audio.wav',x,SR); print(D,kick,net,[round(float(np.sqrt((x[int(a*SR):int(a*SR)+SR//2]**2).mean())),3) for a in np.arange(0,D-.5,1)])
