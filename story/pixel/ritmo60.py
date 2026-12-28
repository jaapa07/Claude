"""ritmo60.py PASTA : batida original de 60 s (128 BPM, 32 compassos) + mapa -> trilha.wav e notas.js.  M mesa, P palma, D os dois, X/x armadilha (não bate)"""
import numpy as np,sys,json,wave
SR=48000;DUR=60;N=DUR*SR;D=sys.argv[1];B=60/128;C=4*B;rng=np.random.default_rng(12);L=np.zeros(N+SR);R=np.zeros(N+SR);hz=lambda n:440*2**((n-69)/12)
MAPA="""........ M...P... M...P... M...P.P.
M.M.P... M.M.P... M.M.P... M.M.P.D.
M..M..P. M..M..P. M..M..P. M.P.M.D.
M...X... M.P.x... M..M..P. X...D...
MM.PM.P. MM.PM.P. MM.PM.P. M.P.M.P.
D....... ......D. X.x.X.D. M.P.MPMP
MPM.PMP. MPM.PMP. MMP.MMP. MPMPMPD.
MM.PMM.P MPMPMPD. D....... ........""".split()
assert len(MAPA)==32 and all(len(x)==8 for x in MAPA); NT=[]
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
for t,q in NT:
    if q=='M': put(kick(),t,1.0); bomba(t)
    if q=='P': put(clap(),t,.72)
    if q[0]=='X': t2=T(.3); put(sq(110,t2,.5)*sq(116,t2,.5)*np.exp(-t2*8)*fade(t2,.3),t,.16)
S16=B/4; RAIZ=[33,33,36,31]; MEL={1:[69,0,0,72,0,0,71,0,69,0,0,67,0,0,64,0],2:[76,0,76,0,0,74,0,72,0,71,0,72,0,0,69,0],3:[81,0,79,81,0,79,76,0,74,0,76,79,0,76,74,72]}
for c in range(32):
    s=c//4; t0=c*C; r=RAIZ[c%4]; mudo=c in(20,21) or c>=30
    if c==0:
        for i in range(4): put(pluck([69,69,69,81][i],.3),t0+i*B,.5)
        for i in range(16): put(hat(60),t0+i*S16,.04+.012*i)
        continue
    if mudo:
        if c==20: t=T(C*1.7); put(lp(rng.standard_normal(len(t)),4)*(t/t[-1])**2.5,t0+.1,.16)
        for i in range(8 if c==21 else 0): put(tam(180+22*i),t0+(8+i)*S16*.75,.1+.03*i)
        if c in(20,21):
            for i in range(4): put(pluck(81 if i else 88,.12),t0+i*B,.16,.5*(-1)**i)
        if c==30: put(baixo(33,C*.9,21),t0,.4); put(lead(81,.9),t0,.2); [put(pluck(n,.6),t0+j*S16,.2,.4*(-1)**j) for j,n in enumerate((69,72,76,81,84,88))]
        continue
    # tambores do funk: conversa por baixo das batidas do jogador
    if s>=1:
        for i,f in zip((3,6,7,10,12,14,15),(190,240,190,160,240,300,240)): put(tam(f),t0+i*S16,(.2 if s in(2,4,6,7) else .13),.25 if f>200 else -.25)
    for i in range(16):
        if i%4==2: put(hat(30,.12),t0+i*S16,.16)
        elif s>=1: put(hat(),t0+i*S16,.055 if i%2 else .08,.4*(-1)**i)
        if s>=6 and i%2==1: put(hat(110,.03),t0+(i+.5)*S16,.05)
    # grave
    for i,l in((0,3),(3,3),(6,4),(10,2),(12,4)): put(baixo(r,l*S16*.95,r+(12 if i==10 else 0) if i!=12 else r+3),t0+i*S16,.34 if s else .2,bus=mus)
    # melodia, pratos e vozes
    if s in(1,3): [put(lead(m-12,.25),t0+i*S16,.1,.2,bus=mus) for i,m in enumerate(MEL[1]) if m]
    if s in(2,4): [put(lead(m,.24),t0+i*S16,.13,bus=mus) or put(lead(m,.2),t0+(i+3)*S16,.04,.8*(-1)**i,bus=mus) for i,m in enumerate(MEL[2]) if m]
    if s in(6,7): [put(lead(m,.2),t0+i*S16,.14,bus=mus) or put(lead(m-12,.2),t0+i*S16,.07,-.5,bus=mus) for i,m in enumerate(MEL[3]) if m]
    if s==5 or s==0: [put(pluck([69,72,76,72][i%4]+(12 if i%8>5 else 0)),t0+i*S16,.09,.6*(-1)**i,bus=mus) for i in range(16)]
    if s in(2,4,6,7): put(voz(57,.22),t0+6*S16,.2,.3); put(voz(60,.18,1),t0+14*S16,.17,-.3)
    if c%4==0: t=T(1.6); put(hat(3.2,1.6),t0,.2)
    if c%4==3 and c!=31: [put(clap(),t0+(12+i)*S16,.08+.05*i) for i in range(4)]; t=T(B*2); put(lp(rng.standard_normal(len(t)),4)*(t/t[-1])**2,t0+2*B,.13)
L+=mus[0]*pump; R+=mus[1]*pump; x=np.stack([L,R],1)[:N]; x=np.tanh(x*1.15); x[-int(.4*SR):]*=np.linspace(1,0,int(.4*SR))[:,None]; x=x/np.abs(x).max()*.9
with wave.open(D+'/trilha.wav','wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x*32767).astype('<i2').tobytes())
print(len(NT),'notas')
