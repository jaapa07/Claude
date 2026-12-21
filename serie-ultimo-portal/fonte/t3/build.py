# timeline + original score + sfx for T3 (24 fps, 48 kHz stereo)
import sys,json,subprocess,os,numpy as np,soundfile as sf
from beats import EP
ep=int(sys.argv[1]);SR=48000
META={21:dict(name="A Lua Rachou",word="Lua",next="Dia 2 amanhã",a=7,b=6,swap="hand_7_6")}[ep]
EX={"moon_crack":.35,"title":.75,"boy_wake":.35,"lights_out":.9,"street_wide":.35,"street_dark":.9,"wolves":.35,"run":.3,"owl":.3,"owl_wings":.8,"boy_moon":.3,"moon_eye":1.6,"outro":2.6}
beats=EP[ep];A=[];os.makedirs("fast",exist_ok=True)
for i in range(len(beats)):
    o=f"fast/e{ep}_{i:02d}.wav";subprocess.run(["ffmpeg","-y","-loglevel","error","-i",f"aud/e{ep}_{i:02d}.wav","-af","atempo=1.08,highpass=f=70,equalizer=f=3200:t=q:w=1.2:g=2,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2","-ar",str(SR),"-ac","1",o],check=True);A.append(sf.read(o,dtype="float32")[0])
tl=[];ve=[];t=.2
for (s,tx),a in zip(beats,A):
    d=len(a)/SR;g=.16+EX.get(s,0)
    if s.startswith("rq_"):g+=.7
    if s.startswith("rt_"):g=3.05-.35
    if s.startswith(("ra_","hand_")):g+=.9
    e=t+d+g;w=tx.split();L=[len(x)+(3 if x[-1] in ".:?!" else 1.5 if x[-1]=="," else 0)+1.2 for x in w];T=sum(L);c=t;ws=[]
    for x,l in zip(w,L):ws.append([round(c,3),round(c+d*l/T,3),x]);c+=d*l/T
    gr=[];cur=[]
    for x in ws:
        cur.append(x)
        if len(cur)>=4 or sum(len(y[2]) for y in cur)>17 or x[2][-1] in ".:?!" or (x[2][-1]=="," and len(cur)>1):gr.append(cur);cur=[]
    if cur:gr.append(cur)
    # avoid single tiny orphan groups
    j=1
    while j<len(gr):
        if len(gr[j])==1 and len(gr[j][0][2])<6 and gr[j-1][-1][2][-1] not in ".:?!" and sum(len(y[2]) for y in gr[j-1])<16:gr[j-1]+=gr.pop(j)
        else:j+=1
    caps=[[q[0][0],(gr[k+1][0][0] if k+1<len(gr) else min(e,q[-1][1]+.5)),q] for k,q in enumerate(gr)]
    tl.append(dict(s=round(t,3),e=round(e,3),shot=s,caps=caps));ve.append((t,a));t=e
TOT=round(t,3);tl[0]["s"]=0;N=int((TOT+3)*SR);tt=np.arange(N)/SR;rg=np.random.default_rng(21)
voice=np.zeros(N,np.float32)
for s,a in ve:i=int(s*SR);voice[i:i+len(a)]+=a
B={b["shot"]:b for b in tl};mu=np.zeros((N,2));fx=np.zeros((N,2))
def add(dst,at,sig,g=1,pan=0):
    i=int(at*SR);sig=np.asarray(sig)
    if i<0:sig=sig[-i:];i=0
    n=min(len(sig),N-i)
    if n<=0:return
    dst[i:i+n,0]+=sig[:n]*g*np.sqrt((1-pan)/2)*1.414;dst[i:i+n,1]+=sig[:n]*g*np.sqrt((1+pan)/2)*1.414
def sg(d):return np.arange(int(d*SR))/SR
def lp(x,f):
    F=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(F/(1+(q/f)**4),len(x))
def bp(x,a,b):
    F=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(F*(q>a)/(1+(a/np.maximum(q,1))**4)/(1+(q/b)**4),len(x))
hz=lambda m:440*2**((m-69)/12)
# --- score: sections with rising intensity
def sec(s):return B[s]["s"]
CH=[[45,52,57,60,64],[41,48,53,57,60],[43,50,55,58,62],[40,47,52,56,59]];bar=4.0
def pad(m,d,br):
    x=sg(d);y=sum(np.sin(2*np.pi*hz(m)*k*(1+dt)*x+k*dt*900)/k**br for k in range(1,7) for dt in(-.0025,.0,.003));e=np.clip(x/1.2,0,1)*np.clip((d-x)/1.6,0,1);return y*e/9
inten=lambda t:(.35 if t<sec("lights_out") else .55 if t<sec("wolves") else 1. if t<sec("owl") else .6 if t<sec("owl_wings") else .85 if t<sec("boy_moon") else .5)
for k in range(int(TOT/bar)+1):
    c=CH[k%4];T0=k*bar;I=inten(T0)
    for j,m in enumerate(c):add(mu,T0,pad(m,bar+1.6,2.0-.5*I),.16*(.6+.4*I),(j-2)*.3)
    add(mu,T0,pad(c[0]-12,bar+1.4,1.4),.26)
    st=.5 if I<.9 else .25
    for q in range(int(bar/st)):
        T=T0+q*st
        if T<sec("title") or T>TOT-1:continue
        x=sg(1.3);m=c[[0,2,4,3,1,3,2,4][q%8]]+24;y=(np.sin(2*np.pi*hz(m)*x)+.35*np.sin(2*np.pi*hz(m)*3.01*x)*np.exp(-x*9))*np.exp(-x*4.2);add(mu,T,y,.05*(1.2-.5*I),.6*np.sin(q*1.7))
        if I>=.85:
            x=sg(.22);y=lp(np.sign(np.sin(2*np.pi*hz(c[0]-12+(12 if q%4==3 else 0))*x)),700)*np.exp(-x*13);add(mu,T,y,.16)
    if I>=.55:
        for q,a in((0,1),(1,.5),(2,.9),(3,.55)) if I>.8 else ((0,.8),(2,.5)):
            x=sg(.6);y=np.sin(2*np.pi*(48*x+9*(1-np.exp(-x*22))))*np.exp(-x*8);add(mu,T0+q,y,.5*a)
# --- sfx
nz=lambda d:rg.standard_normal(int(d*SR))
def whoosh(d=.7,a=300,b=3500):
    x=sg(d);return bp(nz(d),a,b)*np.sin(np.pi*(x/d)**.7)**2*2.2
def boom(d=2.4,f=38,g=1):
    x=sg(d);return (np.sin(2*np.pi*(f*x+16*(1-np.exp(-x*9))))*np.exp(-x*2.2)+lp(nz(d),320)*np.exp(-x*4)*1.6)*g
def crack():
    y=np.zeros(int(1.9*SR))
    for k in range(26):
        t0=(k/26)**1.6*1.1+rg.random()*.04;x=sg(.09);q=bp(nz(.09),900,7000)*np.exp(-x*60)*rg.uniform(.5,1.6);i=int(t0*SR);y[i:i+len(q)]+=q[:len(y)-i]
    return y+bp(nz(1.9),80,600)*np.exp(-sg(1.9)*2.2)*1.3
def bell(m,d=3):
    x=sg(d);return sum(np.sin(2*np.pi*hz(m)*r*x)*np.exp(-x*k)*a for r,k,a in((1,1.2,1),(2.76,2.2,.45),(5.4,4,.2),(.5,1,.4)))
def riser(d):
    x=sg(d);return bp(nz(d),400,6000)*(x/d)**3*1.3+np.sin(2*np.pi*(120*x+260*x**2/d))*(x/d)**3*.35
def growl(d,f=62):
    x=sg(d);v=f*(1+.12*np.sin(2*np.pi*3*x)+.05*np.sin(2*np.pi*11*x));p=2*np.pi*np.cumsum(v)/SR;y=np.tanh(3*np.sin(p)+1.5*np.sin(p*1.51))*(.6+.4*np.sin(2*np.pi*27*x));return bp(y+.5*nz(d),70,900)*np.sin(np.pi*np.clip(x/d,0,1))**.6
def howl(d=2.6,f=420):
    x=sg(d);v=f*(.72+.42*np.sin(np.pi*np.clip(x/d,0,1))**.6)*(1+.012*np.sin(2*np.pi*5.5*x));p=2*np.pi*np.cumsum(v)/SR;y=(np.sin(p)+.4*np.sin(2*p)+.15*np.sin(3*p));e=np.sin(np.pi*x/d)**.8;z=y*e;o=np.zeros(len(z)+SR);
    for k,g in((0,1),(.11,.45),(.23,.35),(.41,.25),(.63,.16)):i=int(k*SR);o[i:i+len(z)]+=lp(z,2200)*g
    return o
def clunk():
    x=sg(.5);return np.sin(2*np.pi*95*x)*np.exp(-x*22)+bp(nz(.5),1500,5000)*np.exp(-x*55)*.9+np.sin(2*np.pi*2300*x)*np.exp(-x*40)*.2
def tick():
    x=sg(.08);return bp(nz(.08),2000,8000)*np.exp(-x*90)*1.2+np.sin(2*np.pi*1500*x)*np.exp(-x*80)*.5
def step():
    x=sg(.14);return bp(nz(.14),200,2400)*np.exp(-x*38)
for b in tl[1:]:add(fx,b["s"]-.35,whoosh(),.10,rg.uniform(-.5,.5))
s=0.0;add(fx,s,riser(.72),.35);add(fx,s+.72,crack(),.75);add(fx,s+.76,boom(3.2,34),.95)
b=B["title"];add(fx,b["s"],boom(2.6,42),.8);add(fx,b["s"]+.05,bell(57,3.5),.16)
b=B["boy_wake"]
for k in range(4):add(fx,b["s"]+.25+k*.85,np.sin(2*np.pi*980*sg(.11))*np.sin(np.pi*sg(.11)/.11),.09,-.5)
add(fx,b["s"]+(b["e"]-b["s"])*.56,bell(76,2.6),.16)
b=B["trio_room"];add(fx,b["s"]+(b["e"]-b["s"])*.5,boom(2,40),.35)
b=B["lights_out"]
for k in(.35,.42,.62,.7,.85):add(fx,b["s"]+k,bp(nz(.1),1500,7000)*np.exp(-sg(.1)*30),.4)
add(fx,b["s"]+1.0,clunk(),.8);add(fx,b["s"]+1.02,boom(2.4,36),.6);x=sg(1.0);add(fx,b["s"]+1.02,np.sin(2*np.pi*(520*x-230*x*x))*np.exp(-x*2.5),.12)
b=B["corridor"];d=b["e"]-b["s"]
for k in range(int(d/.36)):add(fx,b["s"]+k*.36,step(),.13,rg.uniform(-.4,.4))
add(fx,b["s"],bp(nz(d),90,260)*.8,.25)
b=B["street_dark"]
for r in range(8):add(fx,b["s"]+.25+(7-r)*.27,clunk(),.30+.05*(7-r),(-1)**r*.4)
add(fx,b["s"]+1.4,growl(2.2,48),.35)
b=B["wolves"];add(fx,b["s"]+.1,howl(),.17,-.4);add(fx,b["s"]+1.0,howl(2.2,520),.10,.6);add(fx,b["s"]+(b["e"]-b["s"])*.5,growl(2.2,70),.6)
b=B["run"];d=b["e"]-b["s"]
for k in range(int(d/.137)):add(fx,b["s"]+k*.137,step(),.22,rg.uniform(-.6,.6))
add(fx,b["s"]+d*.4,growl(1.6,85),.4,.5);add(fx,b["s"]+d*.75,howl(1.8,560),.08,-.6)
b=B["owl"];add(fx,b["s"]+.05,boom(2.4,36),.7)
for k,(f,dd) in enumerate(((262,.35),(233,.9))):x=sg(dd);add(fx,b["s"]+1.3+k*.42,np.sin(2*np.pi*f*x+.8*np.sin(2*np.pi*6*x))*np.sin(np.pi*x/dd)**.7,.2)
r=B[[k for k in B if k.startswith("rq_")][0]];q=B[[k for k in B if k.startswith("rt_")][0]];a=B[[k for k in B if k.startswith("ra_")][0]]
for T in np.arange(r["s"],a["s"]-.05,.5):add(fx,T,tick(),.16 if T<q["s"] else .34,(-1)**int(T*2)*.35)
add(fx,a["s"]-.9,riser(.9),.25);add(fx,a["s"],boom(2,44),.5)
for k,m in enumerate((69,73,76,81)):add(fx,a["s"]+k*.07,bell(m,2.6),.12,(k-1.5)*.4)
b=B["owl_wings"];add(fx,b["s"]+.2,whoosh(1.0,120,1800),.9);add(fx,b["s"]+.8,boom(3,34),.9);add(fx,b["s"]+1.1,whoosh(1.8,500,5000),.4)
b=B["hand_7_6"];X=b["s"]+(b["e"]-b["s"])*.42;add(fx,X-1,riser(1),.3);add(fx,X,boom(2.4,40),.75);add(fx,X,bell(69,3),.2)
b=B["moon_eye"];d=b["e"]-b["s"];add(fx,b["s"]+d*.18,crack(),.6);add(fx,b["s"]+d*.2,boom(3,32),.8);add(fx,b["s"]+d*.34,growl(2.4,38),.55);add(fx,b["s"]+d*.64,boom(3.2,30),1.0)
b=B["outro"];add(fx,b["s"],bell(45,5),.2);add(fx,b["s"]+.45,boom(2,44),.4)
# room reverb on fx, ducking
ir=rg.standard_normal((int(1.6*SR),2))*np.exp(-sg(1.6)*4.2)[:,None];ir[:200]=0;nf=1<<int(np.ceil(np.log2(N+len(ir))))
for bus,wet in((fx,.010),(mu,.012)):
    for c in(0,1):bus[:,c]+=wet*lp(np.fft.irfft(np.fft.rfft(bus[:,c],nf)*np.fft.rfft(ir[:,c],nf),nf)[:N],4500)
env=np.convolve(np.abs(voice),np.ones(6000)/6000,"same");duck=1-.55*np.clip(env/.04,0,1)
v=np.zeros((N,2));v[:,0]=v[:,1]=voice
mix=v*1.0+mu*(.44*duck)[:,None]+fx*(.42*(1-.3*np.clip(env/.04,0,1)))[:,None]
M=int(TOT*SR);mix=mix[:M];f=int(.8*SR);mix[-f:]*=np.linspace(1,0,f)[:,None];mix=np.tanh(mix*.95)
sf.write(f"mix_e{ep}.wav",mix.astype(np.float32),SR)
h=B[META["swap"]];json.dump(dict(tl=tl,ep=ep,season=3,dia=ep-20,name=META["name"],word=META["word"],next=META["next"],total=TOT,counter=[[0,META["a"]],[round(h["s"]+(h["e"]-h["s"])*.42,3),META["b"]]]),open(f"cfg_e{ep}.json","w"),ensure_ascii=False)
print("total",TOT);rm=lambda x:20*np.log10(np.sqrt(np.mean(x**2))+1e-9);print("rms voice/music/fx",*(round(rm(z[:M]),1) for z in(voice,mu*.44*duck[:,None],fx*.42)))
for b in tl:print(b["shot"],b["s"],round(b["e"]-b["s"],2))
