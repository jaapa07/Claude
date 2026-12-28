"""baile_som.py PASTA : funk eletrônico original, 136 BPM, 34 compassos = 60 s -> trilha.wav e notas.js.  M mesa, P palma, D os dois, X/x armadilha"""
import numpy as np,sys,json,wave
SR=48000;DUR=60;N=DUR*SR;D=sys.argv[1];B=60/136;C=4*B;S16=B/4;rng=np.random.default_rng(36);L=np.zeros(N+SR);R=np.zeros(N+SR);hz=lambda n:440*2**((n-69)/12)
MAPA="""........ M...P... M...P... M...P... M..MP... M..MP... M..MP... M.M.P.D.
M..M..P. M..M..P. M..M..P. M.P.M.P. M..MP.X. M..MP.x. M..M..P. D...D...
MP.MP.M. MP.MP.M. MP.MP.M. MP.MP.M. MP.MP.M. MP.MP.M. X.M.x.P. MPMPMPD.
MMP.MMP. MMP.MMP. MPM.MPMP MPMPX.D. MMP.MMP. MPPMMPPM MPMPMPMP MPMPMPD.
D....... ........""".split()
assert len(MAPA)==34 and all(len(x)==8 for x in MAPA); NT=[]
for c,p in enumerate(MAPA):
    for i,q in enumerate(p):
        t=round(c*C+i*B/2,5); NT+=[[t,k] for k in {'M':['M'],'P':['P'],'D':['M','P'],'X':['XM'],'x':['XP'],'.':[]}[q]]
open(D+'/notas.js','w').write('window.NOTAS = '+json.dumps(NT)+';')
T=lambda s:np.arange(int(s*SR))/SR
def put(x,t,v=1,pan=0,bus=None):
    a,b=(L,R) if bus is None else bus; i=int(round(t*SR)); n=min(len(x),len(a)-i)
    if n>0: a[i:i+n]+=x[:n]*v*(1-max(0,pan)); b[i:i+n]+=x[:n]*v*(1+min(0,pan))
lp=lambda x,n:np.convolve(x,np.ones(n)/n,'same'); sq=lambda f,t,d=.5:np.where((np.cumsum(np.broadcast_to(f,t.shape))/SR)%1<d,1.,-1.)-(2*d-1); saw=lambda f,t:2*((np.cumsum(np.broadcast_to(f,t.shape))/SR)%1)-1
fade=lambda t,s:np.minimum(1,t/.003)*np.minimum(1,(s-t)/.01)
def kick(s=.42): t=T(s); return np.tanh(2.2*np.sin(2*np.pi*np.cumsum(43+190*np.exp(-t*38))/SR)*np.exp(-t*7.5))+.3*np.exp(-t*350)*rng.standard_normal(len(t))
def clap(): t=T(.3); n=rng.standard_normal(len(t)); n=n-lp(n,26); e=sum(np.where(t>=a,np.exp(-(t-a)*(130 if a<.02 else 17)),0) for a in(0,.009,.019)); return lp(n,2)*e*.8+.35*np.sin(2*np.pi*210*t)*np.exp(-t*30)
def tam(f): t=T(.16); return np.sin(2*np.pi*np.cumsum(f*(1+.5*np.exp(-t*50)))/SR)*np.exp(-t*24)+.12*rng.standard_normal(len(t))*np.exp(-t*90)
def hat(k=80,s=.05): t=T(s); n=rng.standard_normal(len(t)); return (n-lp(n,4))*np.exp(-t*k)
def baixo(m,s,m2=None): t=T(s); f=hz(m) if m2 is None else hz(m)*(hz(m2)/hz(m))**np.clip(t/s*1.6-.4,0,1); return np.tanh(2.4*np.sin(2*np.pi*np.cumsum(np.broadcast_to(f,t.shape))/SR))*np.exp(-t*1.6)*fade(t,s)
def lead(m,s): t=T(s); f=hz(m)*(1+.005*np.sin(2*np.pi*6*t)); return lp(sq(f,t,.25)+.5*saw(f*1.006,t),4)*np.exp(-t*5)*fade(t,s)
def pluck(m,s=.2): t=T(s); return (np.sin(2*np.pi*hz(m)*t)+.5*np.sin(2*np.pi*hz(m)*3.01*t)*np.exp(-t*30))*np.exp(-t*14)*fade(t,s)
def voz(m,s=.2,v=0):        # "ê!" sintético: serra passando por dois formantes
    t=T(s); x=saw(hz(m)*(1+.25*np.exp(-t*25)),t)+saw(hz(m)*1.01,t); f=np.fft.rfft(x); w=np.fft.rfftfreq(len(x),1/SR); a,b=[(480,1900),(620,1100)][v]; f*=np.exp(-((w-a)/130)**2)+.7*np.exp(-((w-b)/220)**2)+.1*np.exp(-((w-2900)/400)**2); y=np.fft.irfft(f,len(x)); return y/np.abs(y).max()*fade(t,s)*np.exp(-t*5)
mus=(np.zeros(N+SR),np.zeros(N+SR)); pump=np.ones(N+SR)
def bomba(t): i=int(t*SR); n=int(.24*SR); pump[i:i+n]=np.minimum(pump[i:i+n],.25+.75*np.arange(n)/n)

def band(x,a,b): f=np.fft.rfft(x);w=np.fft.rfftfreq(len(x),1/SR);f[(w<a)|(w>b)]=0;return np.fft.irfft(f,len(x))

def tuin(m,s=.16): t=T(s); f=hz(m)*(1+.9*np.exp(-t*70)); return (np.sin(2*np.pi*np.cumsum(f)/SR)+.3*sq(f,t))*np.exp(-t*15)*fade(t,s)          # o "tuin" agudo
def serra(ns,s,ab=3200): t=T(s); y=sum(saw(hz(n)*d,t) for n in ns for d in(.993,1,1.007)); y=band(y,120,ab); return y/np.abs(y).max()*np.exp(-t*4.5)*fade(t,s)
def acido(m,s,k): t=T(s); x=saw(hz(m),t); f=np.fft.rfft(x); w=np.fft.rfftfreq(len(x),1/SR); f*=1/(1+(w/k)**4)+2.2*np.exp(-((w-k)/(k*.18))**2); y=np.fft.irfft(f,len(x)); return np.tanh(y*1.5)*np.exp(-t*3)*fade(t,s)
def sobe(t0,s,v): t=T(s); put(lp(rng.standard_normal(len(t)),3)*(t/s)**2.6,t0,v); put(sq(200*(6**(t/s)),t,.3)*(t/s)**2,t0,v*.25)
def bum(t0,v=1): t=T(1.1); put(np.sin(2*np.pi*np.cumsum(32+110*np.exp(-t*10))/SR)*np.exp(-t*3.6),t0,v); put(hat(5,.9),t0,.2*v)
for t,q in NT:
    if q=='M': put(kick(),t,1.0); bomba(t)
    if q=='P': put(clap(),t,.74)
    if q[0]=='X': t2=T(.3); put(sq(110,t2,.5)*sq(116,t2,.5)*np.exp(-t2*8)*fade(t2,.3),t,.15)
RZ=[29,29,32,27]; AC=[(53,60,65),(53,60,65),(56,60,63),(51,58,63)]
G1=[77,0,0,77,0,0,80,0,77,0,0,75,0,72,0,0]; G2=[89,0,89,0,87,0,84,0,89,0,92,0,89,87,84,0]; G3=[89,89,0,92,89,0,87,0,84,84,0,87,84,0,80,82]
for c in range(34):
    s=c//8; t0=c*C; r=RZ[c%4]; esc=c in(20,21)
    if c==0:
        for i in range(4): put(tuin([77,77,77,89][i],.25),t0+i*B,.4)
        for i in range(16): put(hat(60),t0+i*S16,.03+.01*i)
        sobe(t0+B,3*B,.14); continue
    if c>=32:
        if c==32: bum(t0,1.1); put(serra(AC[0],1.6),t0,.3); [put(tuin(n,.4),t0+j*S16,.16,.4*(-1)**j) for j,n in enumerate((77,80,84,89,92,96))]
        else: [put(tuin(77,.25),t0+i*B,.18) for i in range(4)]; [put(hat(30,.12),t0+(i+.5)*B,.1) for i in range(4)]
        continue
    # tamborzão por baixo
    for i,f in zip((3,6,7,10,11,14,15),(190,260,190,160,260,300,220)): put(tam(f),t0+i*S16,(.12 if s==0 else .2)*(.6 if esc else 1),.3 if f>200 else -.3)
    for i in range(16):
        if i%4==2: put(hat(30,.12),t0+i*S16,.16)
        elif s>=1 and not esc: put(hat(),t0+i*S16,.06,.4*(-1)**i)
    if esc: [put(acido(r+24,S16*1.6,500+300*abs(8-i)),t0+i*S16,.07,.3*(-1)**i) for i in(0,3,6,8,11,14)]; c==21 and sobe(t0+2*B,2*B,.16); continue
    for i,l in((0,3),(3,3),(6,4),(10,2),(12,4)): put(baixo(r+12 if s<3 else r+12,l*S16*.95,(r+19) if i==12 else None),t0+i*S16,.33 if s else .24,bus=mus)
    if s>=1: [put(acido(r+24+(12 if i%5==4 else 0),S16*1.5,400+1800*abs(np.sin((c*16+i)*.11))),t0+i*S16,.05,.35*(-1)**i,bus=mus) for i in range(16) if i%4!=0]
    M=G1 if s<2 else (G2 if s==2 else G3)
    for i,m in enumerate(M):
        if m: put(tuin(m),t0+i*S16,.13 if s else .1,bus=mus); put(tuin(m,.12),t0+(i+3)*S16,.035,.8*(-1)**i,bus=mus)
    if s in(1,3) or c>=22: [put(serra(AC[c%4],.24),t0+i*S16,.17,bus=mus) for i in(0,3,6,10,12)]
    if s>=1: put(voz(53,.2),t0+6*S16,.2,.3); put(voz(56,.18,1),t0+14*S16,.17,-.3)
    if c%8==0: bum(t0,.55); put(hat(3.2,1.6),t0,.2)
    if c%8==7: sobe(t0+B,3*B,.17)
L+=mus[0]*pump; R+=mus[1]*pump; x=np.tanh(np.stack([L,R],1)[:N]*1.15); x[-int(.2*SR):]*=np.linspace(1,0,int(.2*SR))[:,None]; x=x/np.abs(x).max()*.9
with wave.open(D+'/trilha.wav','wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x*32767).astype('<i2').tobytes())
print(len(NT),'notas')
