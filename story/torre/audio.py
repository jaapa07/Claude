"""audio.py EP_DIR : narration.wav + sons.json (cues and moods the page declares) -> mix.wav. Score and effects are synthesized here, nothing is sampled."""
import json,os,subprocess,wave,sys
import numpy as np
P=os.path.abspath(sys.argv[1]); SR=48000; J=json.load(open(P+'/sons.json')); TOTAL=J['total']; N=int(SR*TOTAL); rng=np.random.default_rng(int(P[-1])+3)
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
def mel(t0,t1,notas,bt,g=.3,inst=brass,oct=0):
    t=t0
    for m,d in notas:
        if t+d*bt*.5>t1: break
        if m: mus.add(t,inst(m+oct,min(d*bt,t1-t)),g,.12); 
        t+=d*bt
def sino(m,d): return bell(m,max(.5,d))
TEMA=[(74,1.5),(77,.5),(76,1),(74,1),(81,2),(79,1),(77,1),(76,1.5),(77,.5),(79,1),(76,1),(74,4)]          # the tower's theme, in minor and in major
TEMAJ=[(74,1.5),(78,.5),(76,1),(74,1),(81,2),(79,1),(78,1),(76,1.5),(78,.5),(79,1),(81,1),(86,4)]
def misterio(a,b): chords(a,b,[Dm,Bb,Gm,A_],2.6,900,.2); mel(a+.4,b,TEMA,.62,.13,sino); [mus.add(t,taiko(),.4) for t in np.arange(a,b-.4,1.3)]
def comico(a,b):
    for i,t in enumerate(np.arange(a,b-.1,.21)): mus.add(t,stacc((50,None,57,None,53,None,57,56)[i%8] or 74+(0,3,2,5)[i//2%4]),.36 if i%2==0 else .2,(-.3,.3)[i%2])
    [mus.add(t,taiko(1,1),.3) for t in np.arange(a+.42,b-.2,.84)]
def batalha(a,b): B=.42;ost(a,b,[Dm,Bb,Gm,A_],B*4,.3);drums(a,b,B,.7);chords(a,b,[Dm,Bb,Gm,A_],B*4,1700,.12);mel(a+B*4,b,TEMA,B,.2)
def epico(a,b): B=.38;ost(a,b,[Bb,C_,Dm,Dm],B*4,.36,B/2);drums(a,b,B,.95,'x.xxx.xxx.xxxxxx');chords(a,b,[Bb,C_,Dm,Dm],B*4,2800,.18);mel(a,b,TEMA,B,.33);mel(a,b,TEMA,B,.24,brass,-12);mus.add(a,cym(1.5),.5)
def tensao(a,b): chords(a,b,[[38,50,56,62],[37,49,56,61]],1.8,1100,.2); [mus.add(t,taiko(),.5+.4*(k%2)) for k,t in enumerate(np.arange(a,b-.2,.48))]; [mus.add(t,stacc(50+k%2),.22) for k,t in enumerate(np.arange(a,b-.1,.12))]
def silencio(a,b): chords(a,b,[[50,57,62,69]],6,650,.11)
def triste(a,b): chords(a,b,[Bb,F_,Gm,A_],2.2,900,.17); mel(a+.2,b,TEMA,.7,.17,sino)
def vitoria(a,b):
    chords(a,b,[Dj,G_,Aj,Dj],1.5,2300,.16);[mus.add(a+d,brass(m,l),.3) for m,d,l in((69,0,.14),(74,.16,.14),(78,.32,.14),(81,.48,.7),(62,.48,.7))];mus.add(a+.48,taiko(),1);mus.add(a+.48,cym(1.4),.4)
    [mus.add(t,bell((74,78,81,86,79,83,86,81)[i%8],.35),.12,.4*(-1)**i) for i,t in enumerate(np.arange(a+1.2,b-.1,.19))];[mus.add(t,taiko(),.5) for t in np.arange(a+1.2,b-.2,.76)]
def heroico(a,b): B=.5;chords(a,b,[Bb,F_,C_,Dm],B*4,2200,.18);ost(a,b,[Bb,F_,C_,Dm],B*4,.24,B/2);mel(a+.1,b,TEMAJ,B,.24);[mus.add(t,taiko(),.6) for t in np.arange(a,b-.2,B*2)]
def final(a,b): chords(a,b,[Dj,Bm,G_,Aj],2.0,1900,.18);mel(a+.2,b,TEMAJ,.62,.2,sino);mel(a+.2,b,TEMAJ,.62,.13,brass,-12)
def gancho(a,b): chords(a,b,[Dm,Bb],1.6,1800,.2);mel(a,b,[(62,.5),(65,.5),(69,1),(74,4)],.42,.34);mus.add(a,taiko(),1.2);mus.add(a+.84,taiko(),1.2);mus.add(a+.84,cym(1.8),.5)
def fimtema(a,b):
    chords(a,b,[Dj,G_,Dj],1.6,2300,.18);[mus.add(a+d,brass(m,l),.34) for m,d,l in((69,0,.2),(74,.22,.2),(78,.44,.2),(81,.66,1.7),(74,.66,1.7),(62,.66,1.7))];mus.add(a+.66,cym(1.8),.6);mus.add(a+.66,taiko(),1.1)
def treino(a,b): B=.34;ost(a,b,[Dm,F_,C_,Gm],B*4,.32,B/2);drums(a,b,B,.8,'x.x.x.x.x.x.x.xx');mel(a,b,TEMAJ if 0 else TEMA,B,.22);[mus.add(t,cym(.3),.14,.3) for t in np.arange(a+B/2,b,B)]
MD=sorted(J['moods'])
for i,(t,m) in enumerate(MD):
    e=MD[i+1][0] if i+1<len(MD) else TOTAL-.1
    if e-t>.15: globals()[m](t,e)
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
def boing(): n=L(.55);t=np.arange(n)/SR;return np.sin(2*np.pi*np.cumsum(150+110*np.sin(2*np.pi*9*t)*np.exp(-t*6)+90*np.exp(-t*9))/SR)*ad(n,.003,.17)*1.2+filt(nz(n),200,1500)*ad(n,.002,.06)*.8
def arp(ns,dt=.07,d=.6,f=bell):
    o=np.zeros(L(dt*len(ns)+d*2.2))
    for i,m in enumerate(ns): x=f(m,d);k=L(i*dt);x=x[:len(o)-k];o[k:k+len(x)]+=x
    return o
def explosao(): n=L(2.2);return impacto_pad(n)+filt(nz(n),25,600)*ad(n,.002,.5)*1.6
def impacto_pad(n): x=impacto();return np.pad(x,(0,max(0,n-len(x))))[:n]
def tremor(): n=L(1.6);return filt(nz(n),20,160)*np.sin(np.pi*np.linspace(0,1,n)**.6)*3+impacto_pad(n)*.4
def latido():
    def au(f): n=L(.13);t=np.arange(n)/SR;return filt((saw(f,n)*0+2*(np.cumsum(f*(1+.6*np.sin(np.pi*t/.13)))/SR%1)-1)+.3*nz(n),300,2600)*np.sin(np.pi*np.linspace(0,1,n)**.6)
    o=np.zeros(L(.5));a=au(430);o[:len(a)]+=a;k=L(.2);b=au(480);o[k:k+len(b)]+=b;return o*1.5
def martelo(): n=L(1.0);return sum(sweep(f,f*.995,n)*ad(n,.0005,.2) for f in(1240,2110,3370,4650))*.4+impacto_pad(n)*.8
def coracao(): o=np.zeros(L(.9));x=sweep(75,42,L(.25))*ad(L(.25),.004,.09);o[:len(x)]+=x;k=L(.28);o[k:k+len(x)]+=x*.8;return o*1.6
def osso(): n=L(.5);o=np.zeros(n);[o.__iadd__(np.roll(np.pad(sweep(f,f*.8,L(.08))*ad(L(.08),.0005,.018),(0,n-L(.08))),L(d))) for f,d in((900,0),(1300,.05),(700,.09),(1600,.13),(1000,.19))];return o*1.2
def porta(): n=L(1.6);t=np.arange(n)/SR;f=70+30*np.sin(2*np.pi*.7*t);return filt(2*(np.cumsum(f)/SR%1)-1,80,900)*np.sin(np.pi*t/1.6)*.8+filt(nz(n),40,500)*np.sin(np.pi*t/1.6)
S=dict(entra=lambda:np.pad(whoosh(.4),(0,L(1.2)))+np.pad(impacto()*.7,(L(.2),0))[:L(.4)+L(1.2)],andar=lambda:arp([50,57,62],.12,1.4),gosma=boing,salto=lambda:whoosh(.35),impacto=impacto,whoosh=lambda:whoosh(.6),raio=trovao,riser=lambda:riser(1.1),explosao=explosao,levelup=lambda:arp([74,78,81,86,90,93],.07,.9),
 memoria=lambda:arp([93,88,86,81,77,74,69],.11,.9)*.8,coracao=coracao,card=impacto,painel=lambda:arp([81,88],.06,.3)*.7,moeda=lambda:arp([95,100,95,102],.05,.35),passo=impacto,abre=lambda:porta()[:L(.5)]+impacto_pad(L(.5)),rugido=lambda:rugido(1.5),mordida=lambda:osso()+impacto_pad(L(.5))*.6,gelo=gelo,item=lambda:arp([79,83,86,91],.08,1.0),ponto=lambda:pop(520),
 teia=lambda:sweep(1500,350,L(1.0))*np.linspace(.3,1,L(1.0))*.25,lamina=lam,tremor=tremor,folha=lambda:filt(nz(L(.6)),1200,7000)*ad(L(.6),.02,.16),pedra=lambda:filt(nz(L(.7)),60,1200)*ad(L(.7),.001,.12)*1.8,ping=lambda:martelo()*.6,martelo=martelo,luz=lambda:arp([74,81,86,90],.02,1.8),sino=lambda:bell(62,3),osso=osso,fogo=lambda:fogo(.9),vento=lambda:filt(nz(L(2)),200,900)*np.sin(np.pi*np.linspace(0,1,L(2))),
 erro=lambda:np.sign(np.sin(2*np.pi*np.cumsum(np.repeat(rng.choice([110,220,165,880,440,55],12),L(.05)))/SR))*.22*np.linspace(1,.2,12*L(.05)),pop=lambda:pop(520),boing=boing,riso=lambda:arp([81,86,83,88,86,93],.09,.5),
 espada=martelo,sobe=lambda:arp([69,74,78,81,86],.05,.6),latido=latido,porta=porta)
for t,k,g,p in J['cues']: fx.add(t,S[k](),g,p)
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
