"""fut60_som.py PASTA : batida original de 60 s (128 BPM, 32 compassos) para "1 contra 11" -> trilha.wav"""
import numpy as np,sys,wave
SR=48000;DUR=60;N=DUR*SR;D=sys.argv[1];B=60/128;C=4*B;S16=B/4;rng=np.random.default_rng(21);L=np.zeros(N+SR);R=np.zeros(N+SR);hz=lambda n:440*2**((n-69)/12)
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
def sino(m,s=.3): t=T(s); f=hz(m); return band(sq(f,t)+sq(f*1.483,t)*.8,f*.8,7000)*(np.exp(-t*13)+.25*np.exp(-t*5))*fade(t,s)      # cowbell
def sobe(t0,s,v): t=T(s); put(lp(rng.standard_normal(len(t)),3)*(t/s)**2.6,t0,v)
def bum(t0,v=1): t=T(1.1); put(np.sin(2*np.pi*np.cumsum(32+110*np.exp(-t*10))/SR)*np.exp(-t*3.6),t0,v); put(hat(5,.9),t0,.22*v)
MA=[76,0,76,79,0,76,0,74,71,0,74,0,76,0,0,71]; MB=[76,0,76,79,0,81,0,79,76,0,74,76,0,71,69,71]; MC=[83,0,83,81,0,79,0,81,83,0,86,0,83,81,79,76]
RZ=[28,28,31,26]
def toca(M,t0,v,o=0,ech=1):
    for i,m in enumerate(M):
        if m: put(sino(m+o),t0+i*S16,v,bus=mus); ech and put(sino(m+o,.2),t0+(i+3)*S16,v*.28,.8*(-1)**i,bus=mus)
def bateria(c,t0,v=1,cheio=1):
    for i in (0,3,6,10) if c%2==0 else (0,3,6,8,11): put(kick(),t0+i*S16,.95*v); bomba(t0+i*S16)
    for i in (4,12): put(clap(),t0+i*S16,.62*v)
    if cheio:
        for i,f in zip((2,5,7,9,11,14,15),(240,190,300,190,160,240,300)): put(tam(f),t0+i*S16,.21*v,.3 if f>200 else -.3)
        for i in range(16): put(hat(30,.12) if i%4==2 else hat(),t0+i*S16,(.17 if i%4==2 else .06)*v,0 if i%4==2 else .4*(-1)**i)
    r=RZ[c%4]
    for i,l in((0,3),(3,3),(6,4),(10,2),(12,4)): put(baixo(r+12,l*S16*.95,r+12+(7 if i==12 else 0)),t0+i*S16,.4*v,bus=mus)
def coracao(t0,v): put(kick(),t0,v); put(kick(),t0+B*.45,v*.55)
def pad(t0,s,ns,v): t=T(s); put(lp(sum(saw(hz(n),t)+saw(hz(n)*1.006,t) for n in ns),14)*np.minimum(1,t/(s*.5))*np.minimum(1,(s-t)/.03),t0,v)
def torcida(t0,s,v,at=.05): t=T(s); n=rng.standard_normal(len(t)); y=band(n,250,900)+.6*band(n,900,2600); put(y/y.std()*np.minimum(1,t/at)*np.minimum(1,(s-t)/.4)*(1+.25*np.sin(2*np.pi*3.1*t)),t0,v)
def apito(x,s): t=T(s); put(np.sin(2*np.pi*(2300+90*np.sign(np.sin(2*np.pi*32*t)))*t)*np.minimum(1,t/.01)*np.minimum(1,(s-t)/.03),x,.1)
for c in range(32):
    t0=c*C
    if c<2: toca(MA if c==0 else MB,t0,.16); [put(kick(),t0+i*B,.6) for i in range(4)]; [put(hat(30,.12),t0+(i+.5)*B,.13) for i in range(4)]
    elif c==2: [bum(t0+i*B,.6+.1*i) for i in range(4)]; toca(MA[:8],t0,.1)
    elif c==3: apito(t0,.15); apito(t0+.22,.4); [put(clap(),t0+i*S16*(2 if i<4 else 1)-(0 if i<4 else -4*S16),.18+.03*i) for i in range(12)]; sobe(t0,C,.2)
    elif c<10 or 12<=c<16:
        bateria(c,t0); toca((MA,MB)[c%2] if c<10 else (MC if c%2==0 else MB),t0,.17)
        if c%2==1: put(voz(52,.22),t0+6*S16,.24,.3); put(voz(55,.18,1),t0+14*S16,.2,-.3)
        if c in(9,15): sobe(t0+2*B,2*B,.16)
    elif c in(10,11): [coracao(t0+i*2*B,.75) for i in range(2)]; toca([MA[i] if i%4==0 else 0 for i in range(16)],t0,.12,-12); pad(t0,C,(40,47,52,55),.035); c==11 and sobe(t0+2*B,2*B,.2)
    elif c in(16,17): [coracao(t0+i*B*(2 if c==16 else 1),.7) for i in range(2 if c==16 else 4)]; pad(t0,C,(40,46,52,58),.04); put(sino(64,.6),t0,.12)
    elif c==18: [put(kick(),t0+i*S16*2,.4+.1*i) for i in range(4)]; sobe(t0,2*B-.03,.28); bum(t0+2*B,1.1)
    elif c==19: bateria(c,t0,.8,0); sobe(t0,C,.2)
    elif c==20: bum(t0,1.1); torcida(t0,1.6,.07); put(baixo(40,1.5,28),t0+B,.4); toca([76,0,75,0,74,0,73,0],t0+2*B,.12,-12)
    elif c in(21,22): [coracao(t0+i*B*(2 if c==21 else 1),.6+.1*(c-21)) for i in range(2 if c==21 else 4)]; pad(t0,C-(.06 if c==22 else 0),(40,47,55,59) if c==21 else (40,47,55,64),.045); c==22 and sobe(t0,C-.05,.3)
    elif c==23: bum(t0,1.3); [put(kick(),t0+(4+i*2)*S16,.6) for i in range(4)]; sobe(t0+B,3*B,.3); [put(clap(),t0+(12+i)*S16,.2+.1*i) for i in range(4)]
    elif c<30:
        bateria(c,t0,1.05); toca((MC,MB)[c%2],t0,.18); toca((MC,MB)[c%2],t0,.07,-12,0); put(voz(52,.22),t0+6*S16,.25,.3); put(voz(55,.18,1),t0+14*S16,.21,-.3)
        if c==24: bum(t0,1.1); torcida(t0,5.5,.12)
    else: toca(MA if c==30 else MB,t0,.16); [put(kick(),t0+i*B,.7) for i in range(4)]; [put(hat(30,.12),t0+(i+.5)*B,.14) for i in range(4)]; c==30 and put(hat(3,1.6),t0,.2)
for c in(4,5,6,7,9,12,13,14): put(hat(6,.8),c*C,.16)
L+=mus[0]*pump; R+=mus[1]*pump; x=np.tanh(np.stack([L,R],1)[:N]*1.15); x[-240:]*=np.linspace(1,0,240)[:,None]; x=x/np.abs(x).max()*.9
with wave.open(D+'/trilha.wav','wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x*32767).astype('<i2').tobytes())
