"""audio.py : narration.wav + marks (from marks.js) -> mix.wav. Score and effects are synthesized here, nothing is sampled."""
import json,os,subprocess,wave,sys
import numpy as np
P=os.path.dirname(os.path.abspath(__file__)); SR=48000; TOTAL=60.0; N=int(SR*TOTAL); rng=np.random.default_rng(11)
M=json.loads(subprocess.run(['node','-e',f"global.window=globalThis;const fs=require('fs');eval(fs.readFileSync('{P}/timing.js','utf8'));eval(fs.readFileSync('{P}/marks.js','utf8'));const m=MARKS;m.wmeu=m.meu;m.apagouW=m.w('apagou',10);m.quanto=m.a(8);m.lado=m.w('lado',10);console.log(JSON.stringify(m))"],capture_output=True,text=True,check=True).stdout)
L=lambda s:int(s*SR)
def filt(x,lo,hi):
    f=np.fft.rfft(x);fr=np.fft.rfftfreq(len(x),1/SR);g=1/(1+(fr/max(hi,1))**6)*(1-1/(1+(fr/max(lo,1e-3))**6) if lo>0 else 1);return np.fft.irfft(f*g,len(x))
nz=lambda n:rng.standard_normal(n)
hz=lambda m:440*2**((m-69)/12)
def sweep(f0,f1,n,curve=1): u=np.linspace(0,1,n)**curve; return np.sin(2*np.pi*np.cumsum(f0*(f1/f0)**u)/SR)
def ad(n,a,d): t=np.arange(n)/SR; return np.minimum(1,t/max(a,1e-4))*np.exp(-t/d)
def saw(f,n,det=(0,),vib=0):
    t=np.arange(n)/SR;o=np.zeros(n)
    for d in det:
        ph=(np.cumsum(f*2**(d/1200)*(1+vib*np.sin(2*np.pi*5.3*t+d))) / SR+rng.random())%1; o+=2*ph-1
    return o/len(det)
class Bus:
    def __init__(s): s.l=np.zeros(N+SR*6);s.r=np.zeros(N+SR*6)
    def add(s,at,x,g=1,pan=0):
        i=L(at)
        if i<0: x=x[-i:];i=0
        e=min(len(s.l),i+len(x)); 
        if e<=i: return
        x=x[:e-i]; s.l[i:e]+=g*x*np.cos((pan+1)*np.pi/4)*1.41; s.r[i:e]+=g*x*np.sin((pan+1)*np.pi/4)*1.41
mus,fx=Bus(),Bus(); cache={}
def taiko(g=1,hi=0):
    k=('t',hi)
    if k not in cache: n=L(1.1);cache[k]=sweep(150+90*hi,46+50*hi,n,.35)*ad(n,.002,.22-.1*hi)+.5*filt(nz(n),80,900+1500*hi)*ad(n,.001,.05)
    return cache[k]*g
def cym(d=1.6):
    n=L(d*2);return filt(nz(n),3500,15000)*ad(n,.004,d*.45)*.5
def stacc(m): # short strings
    if ('s',m) not in cache: n=L(.3);cache['s',m]=filt(saw(hz(m),n,(-9,0,8)),90,2600)*ad(n,.008,.085)
    return cache['s',m]
def brass(m,d):
    if ('b',m,d) not in cache:
        n=L(d+.25);x=saw(hz(m),n,(-7,0,6),.002);t=np.arange(n)/SR;e=np.minimum(1,t/.05)*np.clip((d+.25-t)/.25,0,1);a=filt(x,60,900);b=filt(x,60,3200);w=np.minimum(1,t/.09)*np.exp(-t/1.2);cache['b',m,d]=(a*(1-w)+b*w)*e
    return cache['b',m,d]
def pad(m,d,hi=1400):
    n=L(d+1.2);t=np.arange(n)/SR;return filt(saw(hz(m),n,(-11,-4,5,12),.003),60,hi)*np.clip(t/.7,0,1)*np.clip((d+1.2-t)/1.2,0,1)
def bell(m,d=.9):
    n=L(d*2);t=np.arange(n)/SR;f=hz(m);return (np.sin(2*np.pi*f*t)+.45*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*9)+.2*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*16))*ad(n,.002,d*.4)
def chords(t0,t1,seq,bar,hi=1400,g=.16):
    t=t0;i=0
    while t<t1-.05:
        d=min(bar,t1-t)
        for j,m in enumerate(seq[i%len(seq)]): mus.add(t,pad(m,d,hi),g*(1.2 if j==0 else .75),(-.5,.4,-.2,.6)[j%4])
        t+=bar;i+=1
def ost(t0,t1,seq,bar,g=.3,step=None,pat=(0,1,2,1,3,1,2,1)):
    step=step or bar/8;t=t0;k=0
    while t<t1-.02:
        c=seq[int((t-t0+1e-6)/bar)%len(seq)];m=c[pat[k%8]%len(c)]+(12 if pat[k%8]>=len(c) else 0);mus.add(t,stacc(m+12),g*(1.25 if k%4==0 else .8),-.35);mus.add(t+.006,stacc(m),g*.8,.35);t+=step;k+=1
def drums(t0,t1,beat,g=.7,pat='x..x..x.x..x.xxx'):
    t=t0;k=0
    while t<t1-.02:
        if pat[k%16]=='x': mus.add(t,taiko(1,0),g*(1.2 if k%16==0 else .75),-.1)
        if k%4==2: mus.add(t,taiko(1,1),g*.45,.4)
        t+=beat/4;k+=1
Dm=[38,57,62,65];Bb=[34,58,62,65];C_=[36,55,60,64];Gm=[43,55,58,62];A_=[33,57,61,64];F_=[41,57,60,65];Dj=[38,57,62,66];G_=[43,59,62,67];Aj=[45,57,61,64];Bm=[35,59,62,66]
# --- score, section by section on the film's own marks
B=.46
chords(0,M['brasa'],[Dm,Bb],2.4,900,.2)
for t in np.arange(0,M['brasa']-.3,1.0): mus.add(t,taiko(),.6)
mus.add(M['mon'],taiko(),1.3);[mus.add(M['mon'],brass(m,1.6),.3) for m in(26,33,38,41)]
ost(M['brasa'],M['tapa'],[Dm,Dm,Bb,C_],B*4,.26);drums(M['brasa']+B*2,M['tapa'],B,.5);chords(M['brasa'],M['tapa'],[Dm,Dm,Bb,C_],B*4,1500,.1)
for i,m in enumerate((62,65,69)): mus.add(M['grito']+i*.13,brass(m,.13 if i<2 else .7),.3)
for i,m in enumerate((50,49,48,47)): mus.add(M['cova']+.55+i*.24,brass(m-0,.2 if i<3 else .55),.22)     # the sad little trombone
s=M['raio'];ost(s,M['espera'],[Dm,Bb,Gm,A_],B*4,.32);drums(s,M['espera'],B,.75);chords(s,M['espera'],[Dm,Bb,Gm,A_],B*4,1700,.13)
for k in('raioH','geloH','noiteH'):[mus.add(M[k],brass(m,.45),.26) for m in(38,50,57,62)]
for i,h in enumerate(M['hits6']):[mus.add(h,brass(m+i,.22),.24) for m in(50,57,62)];mus.add(h,taiko(),1)
for i in range(3): mus.add(M['caidos']+i*(M['maior']-M['caidos'])/3.2,brass(38-i,.7),.42);mus.add(M['caidos']+i*(M['maior']-M['caidos'])/3.2,brass(26,.7),.4)
for i,t in enumerate(np.arange(M['espera']+.15,M['meu']-.15,.23)): mus.add(t,stacc((62,65,69,65)[i%4]+12),.3)      # tiptoe
[mus.add(M['meu'],brass(m,.8),.3) for m in(39,51,57,63)]
chords(M['longe'],M['levanta'],[Dm,Bb,Gm,A_],(M['levanta']-M['longe'])/4,1000,.2)
for i,t in enumerate(np.arange(M['longe'],M['levanta']-.3,.92)): mus.add(t,taiko(),.45+.02*i);mus.add(t+.22,taiko(),.3)
for i,m in enumerate((74,77,76,74,72,69,70,73)): mus.add(M['longe']+.4+i*(M['levanta']-M['longe'])/8,bell(m,1.2),.12,.3*(-1)**i)
s=M['levanta'];chords(s,M['golpe'],[Bb,C_,Dm,F_],(M['golpe']-s)/8*1.0,2200,.17);ost(M['junto'],M['golpe'],[Bb,C_,Dm,F_],(M['golpe']-s)/8,.26,B/2);drums(M['junto'],M['golpe'],B,.6)
step=(M['golpe']-M['luzes'])/11
for i in range(11): mus.add(M['luzes']+i*(M['lado']-M['luzes'])/11,bell((62,65,69,72,74,77,81,84,86,89,93)[i],.8),.2,(i-5)/7)
s=M['golpe'];bar=(M['boom']-s)/4;ost(s,M['boom'],[Bb,C_,Dm,Dm],bar,.4,bar/8);drums(s,M['boom'],bar/4,1.0,'x.xxx.xxx.xxxxxx');chords(s,M['boom'],[Bb,C_,Dm,Dm],bar,3000,.2)
for m,b0,d in((74,0,.75),(77,.75,.25),(76,1,.75),(79,1.75,.25),(81,2,1),(86,3,.95)): mus.add(s+b0*bar,brass(m,d*bar),.34,.1);mus.add(s+b0*bar,brass(m-12,d*bar),.3,-.1)
[mus.add(s,cym(1.6),.5,p) for p in(-.5,.5)]
b=M['boom'];chords(b,60,[Dj,G_,Dj,Aj,Bm,G_,Dj,Dj],1.9,2300,.16)
for i,t in enumerate(np.arange(b+.9,M['card']-.1,.235)): mus.add(t,bell((74,78,81,86,79,83,86,81)[i%8],.35),.11,.4*(-1)**i)
k=M['card'];mus.add(k,taiko(),1.1);mus.add(k,cym(2),.5)
for m,b0,d in((69,0,.3),(74,.3,.3),(78,.6,.3),(81,.9,.55),(79,1.45,.25),(78,1.7,.25),(81,1.95,.3),(86,2.25,2.2)):
    if k+b0<59.2: mus.add(k+b0,brass(m,min(d,59.6-k-b0)),.3,.1);mus.add(k+b0,brass(m-12,min(d,59.6-k-b0)),.22,-.1)
for t in np.arange(k,58.6,.6): mus.add(t,taiko(),.6)
# --- effects
def whoosh(d=.5,lo=300,hi=4200): n=L(d);u=np.linspace(0,1,n);x=nz(n);a=filt(x,lo,hi*.35);b=filt(x,lo*2,hi);return (a*(1-u)+b*u)*np.sin(np.pi*u**1.4)**2
def impacto(s=1): n=L(1.4);return sweep(120,30,n,.3)*ad(n,.001,.28)*1.3+filt(nz(n),50,2600)*ad(n,.0005,.09)*1.1+filt(nz(n),2000,9000)*ad(n,.0005,.03)*.6
def rugido(d=1.4): n=L(d);t=np.arange(n)/SR;f=62+14*np.sin(2*np.pi*2.1*t)+7*filt(nz(n),0,30)*4;x=2*(np.cumsum(f)/SR%1)-1;return filt(x*(.55+.45*np.sin(2*np.pi*27*t))+.5*nz(n)*np.abs(np.sin(2*np.pi*31*t)),45,1100)*np.sin(np.pi*np.linspace(0,1,n)**.6)
def trovao(): n=L(1.3);return filt(nz(n)*(rng.random(n)<.25),900,12000)*ad(n,.0005,.06)*2+filt(nz(n),30,350)*ad(n,.01,.4)*1.6
def gelo(): n=L(1.0);o=np.zeros(n);[o.__iadd__(np.roll(np.pad(sweep(f,f*.97,L(.4))*ad(L(.4),.0005,.07),(0,n-L(.4))),L(.03*i))) for i,f in enumerate((2100,2900,3700,4600,3300,5200))];return o*.4+filt(nz(n),2500,11000)*ad(n,.001,.12)*.6
def fogo(d=.8): n=L(d);return filt(nz(n),120,2400)*np.sin(np.pi*np.linspace(0,1,n)**.5)*(.7+.3*filt(nz(n),0,25)*6)
def lam(): n=L(.7);return sum(sweep(f,f*1.01,n)*ad(n,.001,.16) for f in(2600,3950,5480,7100))*.22+whoosh(.7,900,9000)*.7
def pop(f=500): n=L(.12);return sweep(f,f*2.2,n)*ad(n,.002,.04)
def riser(d): n=L(d);u=np.linspace(0,1,n);return (filt(nz(n),500,9000)*u**2.5*.6+sweep(110,880,n)*u**2*.3)
def ting(): return bell(96,1.2)
F=lambda k,x,g=.5,p=0: fx.add(M[k] if isinstance(k,str) else k,x,g,p)
F(.05,whoosh(.7),.4);F(.45,rugido(1.0),.25);F(M['mon']+.02,rugido(1.7),.75);F('mon',impacto(),.6)
for i in range(3): t=M['nin']+i*(M['brasa']-M['nin'])/3;F(t,impacto(),.5,(-.4,.4,0)[i]);F(t+.05,whoosh(.45),.5)
F(M['brasa']-.1,whoosh(.4),.4);F('brasa',fogo(1.4),.3);F('grito',impacto(),.45);F('grito',fogo(.9),.35);F('salto',whoosh(.6),.7);F(M['salto']+.3,lam(),.5)
F('tapa',impacto(),1);F(M['tapa']+.03,whoosh(.7),.5,-.5);F(M['tapa']+.5,ting(),.28,-.6);F(M['cova']-.35,sweep(1500,320,L(.5))*np.linspace(.2,1,L(.5)),.13);F(M['cova']+.16,impacto(),.9);F(M['cova']+.38,pop(700),.4)
for k,h,x in(('raio','raioH',trovao()),('gelo','geloH',gelo()),('noite','noiteH',lam())):
    F(M[k]-.05,whoosh(.35),.5);F(h,x,.75);F(M[h]+.3,impacto(),.75);F(M[h]+.34,whoosh(.5),.4,.5)
F('raioH',impacto(),.4);F(M['noiteH']+.09,lam(),.5,.3)
for i,h in enumerate(M['hits6']): F(h,impacto(),.65,(-.3,.3)[i%2]);F(h,(fogo(.5),lam(),lam(),gelo(),impacto(),whoosh(.5))[i],.45)
for i in range(4):
    t=M['caidos']+i*(M['maior']-M['caidos'])/3.2;F(t,impacto(),.6);F(t,rugido(.8),.35)
F('maior',rugido(1.3),.5);F(M['espera']+.2,pop(420),.35);F('cabelo',whoosh(.35),.5);F(M['cabelo']+.3,sweep(600,1300,L(.25))*.4,.2);F('meu',impacto(),.7);F('meu',ting(),.2)
F('longe',rugido(2.0),.25);F('sombras',whoosh(2.2,80,900),.8);F(M['brilho']+.2,riser(M['levanta']-M['brilho']-.3),.5)
for i in range(6): F(M['brilho']+.7+i*.55,trovao()[:L(.3)],.13+.03*i,.5*(-1)**i)
F('levanta',whoosh(.3),.4);F(M['levanta']+.3,impacto(),1);F(M['levanta']+.3,bell(74,2),.3)
for i in range(11): F(M['junto']+.045*i,pop(300+45*i),.35,(i-5)/8);F(M['luzes']+i*(M['lado']-M['luzes'])/11,whoosh(.25,900,8000),.18,(i-5)/7)
al=M['golpe']-M['apagouW']-.5
for i in range(11): F(M['apagouW']+i*al/11,bell(74+(0,2,4,7,9,12,14,16,19,21,24)[i],.5),.24,(i-5)/7);F(M['apagouW']+i*al/11,pop(900),.12)
for i,t in enumerate(M['faces']): F(t,impacto(),.42);F(t,(fogo(.3),trovao()[:L(.4)],gelo()[:L(.4)],lam()[:L(.4)],fogo(.3),bell(81,.5),lam()[:L(.4)],lam()[:L(.4)],impacto(),whoosh(.3),bell(86,.8))[i],.4,(-.4,.4)[i%2])
F('raios',impacto(),1);d=M['boom']-M['raios'];F('raios',riser(d),1.0);n=L(d);F('raios',filt(saw(110,n,(-20,0,17,30)),100,3500)*np.linspace(.4,1,n),.3);F('raios',rugido(d),.6)
F('boom',impacto(),1.7);n=L(3);F('boom',filt(nz(n),25,500)*ad(n,.002,.7),1.6);F('boom',cym(2),.7);F(M['fim']+.1,whoosh(.5),.25)
t=M['a11'] if 'a11' in M else M['fim'];wf=M['fim']+1.35
F(wf,pop(800),.4);F(wf+.14,pop(1050),.3);F('posso',pop(600),.35);F('card',impacto(),.6);F(M['card']+.8,whoosh(.4),.25);F(M['card']+1.4,bell(81,1.5),.25)
# --- mix: reverb, ducking, loudness
def rev(x,d,wet):
    n=L(d*2.2);o=[]
    for c in(x.l,x.r):
        ir=filt(nz(n),180,6500)*np.exp(-np.arange(n)/SR/(d*.33));ir/=np.sqrt((ir**2).sum());m=len(c)+n;f=1<<(m-1).bit_length();o.append((c+wet*np.fft.irfft(np.fft.rfft(c,f)*np.fft.rfft(ir,f),f)[:len(c)])[:N])
    return np.array(o)
mu=rev(mus,2.0,.38);ef=rev(fx,1.2,.22)
with wave.open(P+'/narration.wav') as w: v=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768
vo=np.zeros(N);vo[:min(N,len(v))]=v[:N]
vr=np.sqrt(np.mean(vo[np.abs(vo)>.02]**2));vo*=.16/vr
e=np.abs(vo);k=L(.12);cs=np.concatenate([[0],np.cumsum(e)]);i=np.arange(N);sm=(cs[np.minimum(N,i+k)]-cs[np.maximum(0,i-k)])/(2*k);du=np.clip(sm/.03,0,1);kk=L(.08);cs=np.concatenate([[0],np.cumsum(du)]);du=(cs[np.minimum(N,i+kk)]-cs[np.maximum(0,i-kk)])/(2*kk)
rms=lambda x:np.sqrt((x**2).mean());mu*=.095/rms(mu);ef*=.075/rms(ef)
mix=np.tanh(1.15*(vo+mu*(1-.62*du)+ef*(1-.5*du)));mix[:,-L(.5):]*=np.linspace(1,0,L(.5))
q=(np.clip(mix/np.abs(mix).max()*.95,-1,1).T*32767).astype(np.int16)
raw=P+'/raw_mix.wav'
with wave.open(raw,'wb') as w: w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes(q.tobytes())
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',raw,'-af','loudnorm=I=-14:TP=-1.2:LRA=9','-ar','48000',P+'/mix.wav'],check=True);os.remove(raw)
print('duck: voice/music dB while speaking',round(20*np.log10(rms(vo[du>.9])/rms((mu*(1-.62*du))[:,du>.9])),1),'voice/fx',round(20*np.log10(rms(vo[du>.9])/rms((ef*(1-.5*du))[:,du>.9])),1))
