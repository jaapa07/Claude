# timeline + original score + sfx for T3 (24 fps, 48 kHz stereo)
import sys,json,subprocess,os,numpy as np,soundfile as sf
from beats import EP
ep=int(sys.argv[1]);SR=48000
M_=lambda n,w,nx,a:dict(name=n,word=w,next=nx,a=a,b=a-1,swap=f"hand_{a}_{a-1}")
META={22:M_("Os Acendedores","Pedra","Dia 3 amanhã",6),23:M_("O Leviatã da Maré","Sombra","Dia 4 amanhã",5),24:M_("O Homem de Cinzas","Duas camas","Dia 5 amanhã",4),25:M_("O Irmão Apagado","Lia","Dia 6 amanhã",3),26:M_("O Ninho","Ovo","O último dia, amanhã",2),27:M_("O Nome que Falta","Seu número","Fim da temporada 3",1)}[ep]
EX=dict(title=.75,moon_eye2=.35,puddle=.5,dragon_rise=.7,dragon_city=.7,dragon_face=.4,dragon_answer=.5,lamps_walk=.4,dragon_fire=.7,dragon_stone=.4,dragon_last=.7,flood=.4,dragon_statue=.5,under=.7,levi_swim=.5,levi_jump=.6,levi_eye=.5,levi_wave=.4,lia_house=.4,shadow_move=.6,shadow_mask=.9,house=.5,burnt_hall=.3,ash_rise=.6,ash_attack=.5,ash_water=.6,door_open=.5,two_beds=.8,lia_nobro=.4,name_scratch=.5,boy_cry=.7,fire_house=.4,boy_erase=.5,hug=.7,shadow_rise=.7,mask_wants=.4,mirrors=.9,trap=.5,lia_mirror=.7,lia_mask=1.0,lia_pull=.6,nest=.6,climb=.3,horde=.4,statue_crack=1.1,stone_fly=.5,stone_fight=.5,egg=.8,egg_heart=.7,dragon_father=.8,egg_break=.4,map_sign=.6,lia_whisper=.8,mask_shatter=1.3,teo=.6,hatch=.7,baby=.9,father_wakes=.8,city_wakes=.4,crowd=.6,crowd_seven=1.1,outro=2.6)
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
TOT=round(t,3);tl[0]["s"]=0;N=int((TOT+3)*SR);tt=np.arange(N)/SR;rg=np.random.default_rng(ep)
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
HI="moon_eye2 dragon_rise dragon_city lamps_walk lamps dragon_fire levi_swim levi_jump levi_eye levi_wave shadow_mask ashman ash_attack ash_water fire_house shadow_rise mask_big mirrors trap lia_mask lia_pull nest climb horde statue_crack stone_fly stone_fight egg_break mask_alone mask_shatter crowd_seven".split()
LO="boy_ask lia_house lia_door two_beds lia_nobro drawings drawings2 name_scratch boy_cry siblings boy_sleep boy_builds boy_erase hug egg_heart dragon_father boy_try map map_sign teo baby city_wakes hand_1_0 lia_top".split()
def inten(t):
    s=next((b["shot"] for b in tl if b["s"]<=t<b["e"]),"x");return 1. if s in HI else .4 if s in LO else .62
MAJ=[[48,55,60,64,67],[53,57,60,65,69],[43,50,55,59,62],[45,52,57,60,64]];WARM_="teo hatch baby father_wakes city_wakes hand_1_0".split()
warm=lambda t:next((b["shot"] for b in tl if b["s"]<=t<b["e"]),"x") in WARM_
for k in range(int(TOT/bar)+1):
    T0=k*bar;c=(MAJ if warm(T0+1) else CH)[(k+ep)%4];I=max(inten(T0+.2),inten(T0+2.2)*.9)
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
def fire_(d):
    x=sg(d);return (bp(nz(d),70,900)*(1+.35*np.sin(2*np.pi*11*x)+.3*np.sin(2*np.pi*17.3*x))+bp(nz(d),1500,6000)*.25*(rg.random(len(x))>.97))*np.sin(np.pi*np.clip(x/d,0,1))**.5*1.5
def water_(d):
    x=sg(d);return bp(nz(d),150,1800)*(.6+.4*np.sin(2*np.pi*.45*x))*np.sin(np.pi*np.clip(x/d,0,1))**.35
def splash():
    x=sg(1.8);return bp(nz(1.8),250,6000)*np.exp(-x*2.6)*np.clip(x/.03,0,1)*1.8+boom(1.8,44,.6)
def wind_(d):
    x=sg(d);a=bp(nz(d),250,700);b_=bp(nz(d),700,1500);m=.5+.5*np.sin(2*np.pi*.4*x+1);return (a*m+b_*(1-m))*np.sin(np.pi*np.clip(x/d,0,1))**.4*1.6
def roar(d=2.2,f=74):
    x=sg(d);v=f*(1+.45*np.sin(np.pi*np.clip(x/d,0,1)))*(1+.04*np.sin(2*np.pi*23*x));p=2*np.pi*np.cumsum(v)/SR;y=np.tanh(2.6*(np.sin(p)+.7*np.sin(2.02*p)+.5*np.sin(3.01*p)+.9*bp(nz(d),200,1800)));return bp(y,70,2400)*np.clip(x/.08,0,1)*np.clip((d-x)/.8,0,1)
def heart(d,T=2*np.pi/4.2):
    y=np.zeros(int(d*SR));q=np.sin(2*np.pi*(46*sg(.35)+7*(1-np.exp(-sg(.35)*25))))*np.exp(-sg(.35)*12)
    for k in np.arange(0,d,T):
        for o,g in((0,1),(.19,.65)):
            i=int((k+o)*SR);n=min(len(q),len(y)-i)
            if n>0:y[i:i+n]+=q[:n]*g
    return y*1.6
def stone_(d):
    x=sg(d);y=bp(nz(d),120,1600);g=np.clip(np.sin(2*np.pi*7*x+3*np.sin(2*np.pi*1.7*x)),0,1);return y*(.35+.65*g)*np.sin(np.pi*np.clip(x/d,0,1))**.5
def chime(ms=(76,79,83,88),dt=.09,d=2.6):
    y=np.zeros(int((d+dt*len(ms))*SR))
    for k,m in enumerate(ms):i=int(k*dt*SR);q=bell(m,d);y[i:i+len(q)]+=q
    return y*.5
def glass():
    y=np.zeros(int(2.2*SR))
    for k in range(34):
        x=sg(.5);f=rg.uniform(2200,7500);q=np.sin(2*np.pi*f*x)*np.exp(-x*rg.uniform(10,26))*rg.uniform(.1,.5);i=int(rg.random()**2*1.5*SR);y[i:i+len(q)]+=q[:len(y)-i]
    return y+bp(nz(2.2),2500,9000)*np.exp(-sg(2.2)*9)*1.2
def shout():
    d=1.0;x=sg(d);v=430*(1+.12*np.sin(np.pi*x/d));p=2*np.pi*np.cumsum(v)/SR;y=np.tanh(np.sin(p)+.6*np.sin(2*p)+.4*np.sin(3*p))*np.sin(np.pi*x/d)**.6;y=bp(y,300,2600);o=np.zeros(int(2.8*SR))
    for k in range(6):i=int(k*.27*SR);o[i:i+len(y)]+=lp(y,3000-380*k)*.62**k
    return o
def chirp(f0=1300,f1=2100,d=.18):
    x=sg(d);return np.sin(2*np.pi*(f0*x+(f1-f0)*x*x/2/d))*np.sin(np.pi*x/d)
def steps(d,iv):
    y=np.zeros(int((d+.2)*SR));q=step()
    for k in np.arange(0,d,iv):i=int(k*SR);y[i:i+len(q)]+=step()*rg.uniform(.7,1.2)
    return y
def whisper(d):
    x=sg(d);return bp(nz(d),1800,5200)*(np.clip(np.sin(2*np.pi*3.1*x+2*np.sin(2*np.pi*1.3*x)),0,1))*.6
# (fraction of shot, sound, gain, pan)
Z=lambda n:B[n]["e"]-B[n]["s"]
FX={
"moon_eye2":lambda d:[(0,heart(d),.5,0),(.0,boom(2.6,34),.7,0),(.44,clunk(),.2,0),(.52,riser(.4),.2,0),(.54,boom(3,30),1,0)],
"trio_moon":lambda d:[(0,wind_(d),.18,.3),(.35,growl(2.6,36),.3,0)],
"scale":lambda d:[(.1,chime(),.16,.2),(.5,fire_(d*.5),.35,0)],
"puddle":lambda d:[(.34,splash(),.35,0),(.38,riser(.5),.3,0),(.40,chime((57,64,69,76),.05),.4,0),(.42,wind_(d*.58),.35,0)],
"dragon_rise":lambda d:[(.0,boom(3,30),.8,0),(.12,whoosh(1.0,100,1200),.8,-.5),(.36,whoosh(1.0,100,1200),.8,.5),(.45,growl(1.8,56),.5,0),(.70,roar(2.2,70),.5,0),(.73,fire_(d*.27),.7,0)],
"dragon_city":lambda d:[(.05,boom(2.6,30),.8,0),(.38,roar(2.6,62),.75,0),(.40,fire_(d*.6),.7,.2)],
"dragon_face":lambda d:[(.05,growl(d*.5,44),.5,0),(.58,stone_(d*.3),.25,0),(.56,whoosh(.8,100,900),.6,0)],
"boy_ask":lambda d:[(0,wind_(d),.12,0)],
"dragon_answer":lambda d:[(.0,growl(d*.35,40),.5,0),(.92,boom(2.4,34),.7,0)],
"lamps_walk":lambda d:[(.36+k*.045,clunk(),.3,(-1)**k*.6) for k in range(12)]+[(.3,boom(2.2,38),.5,0)],
"lamps":lambda d:[(k/9,clunk(),.42,(-1)**k*.4) for k in range(9)]+[(0,bp(nz(d),110,130)*3,.12,0)],
"dragon_fire":lambda d:[(.04,shout(),.5,0)]+[(.24+k*.05,clunk(),.35,(-1)**k*.5) for k in range(5)]+[(.58,roar(1.8,70),.6,-.2),(.62,fire_(d*.4),.95,.2)],
"dragon_stone":lambda d:[(.05,stone_(d*.92),.55,0),(.3,growl(2,50),.35,0)],
"dragon_last":lambda d:[(.0,stone_(d*.9),.4,0),(.93,boom(3,32),.9,0)],
"moon_low":lambda d:[(0,water_(d),.6,0),(.1,growl(d*.8,34),.4,0),(.0,boom(3,32),.7,0)],
"flood":lambda d:[(0,water_(d),.8,0),(.1,boom(2.4,36),.5,0)],
"dragon_statue":lambda d:[(0,water_(d),.3,0),(.62,stone_(.5),.5,-.3),(.8,stone_(.5),.5,.3)],
"boat":lambda d:[(0,water_(d),.35,0)]+[(k/4+.05,splash()[:SR],.09,(-1)**k*.5) for k in range(4)],
"under":lambda d:[(0,water_(d),.25,0),(.12,growl(d*.8,32),.75,0),(.2,heart(d*.7),.4,0)],
"levi_swim":lambda d:[(0,lp(water_(d),700),.9,0),(.15,howl(3.2,150),.4,0),(.5,growl(2,38),.4,0)],
"levi_jump":lambda d:[(.05,splash(),.9,-.5),(.12,howl(3,190),.32,0),(.3,whoosh(1.6,90,900),.8,0),(.74,splash(),1.1,.5)],
"levi_eye":lambda d:[(0,water_(d),.45,0),(.02,splash(),.6,0),(.3,boom(3,28),.8,0),(.35,growl(2.4,34),.5,0)],
"levi_wave":lambda d:[(0,water_(d),1.0,0),(.12,splash(),.7,-.3),(.42,splash(),.8,.2)],
"lia_house":lambda d:[(.02,wind_(d),.2,0),(.5,boom(2.6,36),.55,0),(.55,heart(d*.45),.45,0)],
"boy_shadow":lambda d:[(0,bp(nz(d),80,200),.3,0)],
"shadow_move":lambda d:[(.38,whisper(d*.6),.5,.4),(.4,boom(2.4,36),.6,0)],
"shadow_mask":lambda d:[(0,riser(d*.36),.35,0),(.36,boom(3.2,30),1,0),(.4,whisper(d*.55),.6,0),(.55,bell(40,4),.3,0)],
"house":lambda d:[(0,wind_(d),.2,0),(.5,clunk(),.6,-.4),(.51,boom(2.6,34),.6,0)],
"lia_door":lambda d:[(.40,fire_(d*.55),.5,0),(.42,boom(2,40),.4,0)],
"burnt_hall":lambda d:[(0,steps(d,.42),.3,0),(.3,stone_(1.2),.15,.6),(.7,chime((69,76)),.12,0)],
"ash_rise":lambda d:[(0,wind_(d),.7,0),(.42,roar(2.2,50),.6,0),(.44,boom(3,32),.9,0)],
"ashman":lambda d:[(0,fire_(d),.4,0),(.05,boom(2,36),.7,0),(.5,boom(2,36),.7,0),(.3,growl(2.6,46),.6,0)],
"ash_attack":lambda d:[(.16,whoosh(.5,300,3500),.6,0),(.22,boom(2.2,48),1,0),(.23,whoosh(1.4,400,5000),.6,0),(.55,riser(.7),.4,0),(.68,roar(2,46),.75,0),(.68,boom(3,30),.9,0)],
"ash_water":lambda d:[(.15,splash(),.9,-.4),(.18,water_(d*.8),1.0,0),(.35,bp(nz(d*.5),3000,9000)*np.exp(-sg(d*.5)*1.2),.5,0),(.4,roar(1.8,44)[::-1],.3,0)],
"door_open":lambda d:[(.12,howl(1.6,260),.05,0),(.12,stone_(1.4),.2,0),(.45,chime((69,73,76,81)),.22,0)],
"two_beds":lambda d:[(.6,boom(2.6,36),.5,0),(.62,chime((81,76,72)),.14,0)],
"lia_nobro":lambda d:[(.9,boom(2.6,36),.4,0)],
"drawings":lambda d:[(.0,whisper(d),.10,0)]+[(x,bell(m,2.6),.16,p) for x,m,p in((.28,69,-.5),(.5,72,0),(.76,68,.5))],
"drawings2":lambda d:[(.1+i*.09,bell(m,2.6),.12,(i-3)*.25) for i,m in enumerate((64,69,72,76,81,84,88))],
"name_scratch":lambda d:[(x,bp(nz(.35),1500,6500)*np.sin(2*np.pi*9*sg(.35))**2,.6,p) for x,p in((.05,-.3),(.42,0),(.62,.3))]+[(.62,boom(2.4,34),.6,0)],
"boy_cry":lambda d:[(.3,bell(64,3.5),.18,0),(.55,bell(60,3.5),.18,0)],
"fire_house":lambda d:[(0,fire_(d),.95,0),(0,boom(3,34),.8,0),(0,steps(d*.55,.15),.3,0),(.55,boom(2.6,32),.6,0),(.6,heart(d*.4),.5,0)],
"siblings":lambda d:[(.1,chime((64,69,72,76),.2),.2,0)],
"boy_sleep":lambda d:[(k*.17,np.sin(2*np.pi*980*sg(.11))*np.sin(np.pi*sg(.11)/.11),.08,-.4) for k in range(6)]+[(.3+k*.02,tick(),.3,(-1)**k*.4) for k in range(23)],
"boy_builds":lambda d:[(.10+k*.07,boom(.9,60),.4,(-1)**k*.4) for k in range(6)]+[(.35+k*.06,bell(m,2.4),.14,(-1)**k*.5) for k,m in enumerate((69,72,76,79,84,88))],
"boy_erase":lambda d:[(.40,whoosh(1.4,900,7000),.5,.2)]+[(.44+k*.13,bell(m,3),.2,(k-1)*.4) for k,m in enumerate((76,72,69))]+[(.85,boom(2.4,36),.4,0)],
"hug":lambda d:[(.05,chime((60,64,69,76),.22),.2,0),(.6,riser(d*.3),.2,0),(.75,whisper(d*.25),.5,.5)],
"shadow_rise":lambda d:[(.03,growl(d*.6,34),.8,0),(.1,riser(d*.6),.4,0),(.82,clunk(),.5,0),(.84,boom(3.4,28),1.1,0),(.86,bell(40,4),.3,0)],
"mask_big":lambda d:[(0,boom(3,30),.8,0),(.1,whisper(d*.8),.4,0),(.45,boom(2.6,36),.4,0)],
"mask_wants":lambda d:[(0,whisper(d),.5,-.4),(.58,stone_(.5),.4,0),(.62,boom(3,28),.9,0)],
"mirrors":lambda d:[(.40,riser(.3),.2,0),(.42,glass(),.8,0),(.42,boom(2.6,36),.8,0),(.43,crack(),.5,.4)],
"trap":lambda d:[(.35,riser(d*.25),.5,0),(.6,roar(2.2,48),.5,0),(.62,boom(3.2,28),1,0)],
"lia_mirror":lambda d:[(.05,whisper(d*.9),.35,.4),(.35,bell(67,3),.16,.3),(.5,bell(66,3),.16,-.3),(.7,boom(2.6,32),.5,0)],
"lia_mask":lambda d:[(.05,riser(d*.55),.6,0),(.6,clunk(),1,0),(.6,boom(3.4,28),1.1,0),(.74,bell(40,4),.35,0),(.74,whisper(d*.25),.6,0)],
"lia_pull":lambda d:[(0,boom(2.6,34),.7,0),(.1,riser(d*.34),.4,0),(.44,boom(3.4,26),1.1,0),(.44,growl(3,32),.7,0)],
"nest":lambda d:[(.1,riser(d*.35),.6,0),(.45,boom(3.6,26),1.3,0),(.46,crack(),.8,0),(.5,stone_(d*.4),.6,0)],
"climb":lambda d:[(0,wind_(d),1.0,0)]+[(k/14,clunk(),.16,(-1)**k*.3) for k in range(14)]+[(.55,whoosh(1.2,300,2500),.7,.4)],
"horde":lambda d:[(.0,howl(2.6,430),.16,-.5),(.25,howl(2.4,520),.12,.5),(.1,growl(d*.8,64),.7,0),(0,steps(d,.07),.3,0)],
"statue_hear":lambda d:[(.12,shout(),.22,0),(.5,stone_(.5),.6,0),(.52,boom(2.6,34),.6,0)],
"statue_crack":lambda d:[(.05,crack(),.6,0),(.5,crack(),.9,0),(.5,boom(3.6,28),1.2,0),(.52,roar(2.6,66),.85,0)],
"stone_fly":lambda d:[(k*.21,whoosh(.9,80,900),1,(-1)**k*.3) for k in range(5)]+[(.5,roar(2,70),.5,0)],
"stone_fight":lambda d:[q for h in(.22,.42,.60,.78) for q in((h,boom(2,42),.9,0),(h,crack(),.5,(h-.5)))]+[(.05,growl(2,80),.5,-.5),(.3,roar(1.6,72),.5,0),(.65,howl(1.6,500),.1,.5)],
"lia_top":lambda d:[(0,wind_(d),.35,0),(.4,whisper(d*.6),.4,0),(.0,steps(d*.25,.2),.2,0)],
"egg":lambda d:[(.40,riser(.6),.2,0),(.5,heart(d*.5),.9,0),(.5,boom(3,30),.8,0),(.52,chime((57,64,69,73)),.3,0)],
"egg_count":lambda d:[(0,heart(d),.7,0)]+[(.06+i*.07,bell(m,2.4),.14,(i-3)*.25) for i,m in enumerate((81,79,76,74,72,69,67))],
"egg_heart":lambda d:[(0,heart(d),1.3,0)],
"dragon_father":lambda d:[(0,heart(d),.5,.4),(.5,growl(2.6,38),.3,-.3),(.3,chime((60,64,67,72),.25),.2,0)],
"egg_break":lambda d:[q for x in(.08,.32,.58,.82) for q in((x,crack(),.75,(x-.5)),(x,boom(2.4,34),.9,0))]+[(0,riser(d*.95),.3,0),(0,heart(d),.5,0)],
"mask_alone":lambda d:[(0,growl(d*.8,34),.7,0),(.1,whisper(d*.9),.5,0),(.05,boom(3,30),.8,0)],
"mask_name":lambda d:[(.05,crack(),.35,0)]+[(.42+i*.09,bell(m,3),.24,(i-1)*.4) for i,m in enumerate((69,72,71))],
"boy_try":lambda d:[(0,whisper(d*.7),.7,0),(.1,heart(d*.5),.5,0),(.6,boom(2.4,36),.4,0)],
"map":lambda d:[(.18,bp(nz(.6),1200,6000)*np.sin(2*np.pi*6*sg(.6))**2,.5,0),(.45,chime((69,73,76,81)),.25,0)],
"map_sign":lambda d:[(.2,riser(d*.32),.2,0)]+[(.55+i*.08,bell(m,3),.24,(i-1)*.4) for i,m in enumerate((69,73,76))],
"lia_whisper":lambda d:[(0,whisper(d*.5),.4,0),(.5,crack(),.4,0)]+[(.70+i*.06,bell(m,3),.28,(i-1)*.4) for i,m in enumerate((69,73,76))]+[(.75,riser(d*.25),.45,0)],
"mask_shatter":lambda d:[(.26,glass(),1,0),(.26,boom(3.6,30),1.3,0),(.27,crack(),.7,0),(.3,chime((69,73,76,81,85,88),.07),.4,0)],
"teo":lambda d:[(.08+i*.06,bell(m,3),.24,(i-1)*.4) for i,m in enumerate((72,76,79))]+[(.4,chime((72,76,79,84),.12),.25,0)],
"hatch":lambda d:[(.0,crack(),.6,0),(.17,boom(3.4,32),1,0),(.17,glass(),.4,0),(.2,chime((72,76,79,84,88),.1),.4,0),(.72,chirp(),.16,0),(.80,chirp(1500,2500),.16,0)],
"baby":lambda d:[(.18,chirp(900,1500,.3),.14,0),(.30,chirp(2600,900,.14)+0,.25,0),(.30,bp(nz(.18),2500,9000)*np.exp(-sg(.18)*20),.7,0),(.31,chime((84,88,91,96),.06),.3,.2),(.72,chirp(700,500,.6),.08,0)],
"father_wakes":lambda d:[(.08,stone_(d*.5),.6,0),(.1,crack(),.5,0),(.56,whoosh(1.2,80,900),.8,0),(.6,roar(2,60),.35,0),(.8,wind_(d*.2),.5,0)],
"city_wakes":lambda d:[(.05+k*.11,chirp(2600+200*(k%3),3300,.09),.05,(-1)**k*.6) for k in range(8)]+[(0,bp(nz(d),200,1200),.05,0)],
"crowd":lambda d:[(.22,bell(69,3),.24,0),(.5,bell(72,3),.22,-.5),(.56,bell(71,3),.22,.5)]+[(.74+i*.03,bell(69+i%3,2.4),.14,(-1)**i*.6) for i in range(6)]+[(.2,boom(2.6,34),.4,0)],
"crowd_seven":lambda d:[(0,riser(d*.5),.35,0),(.55,boom(3,30),.9,0),(.58,heart(d*.4),.8,0),(.55+.55/d,boom(3.4,28),1.1,0),(.55+.55/d,bell(69,4),.3,0)],
"outro":lambda d:[(0,bell(45,5),.2,0),(.45/d,boom(2,44),.4,0)],
"title":lambda d:[(0,boom(2.6,42),.8,0),(.05/d,bell(57,3.5),.16,0)]}
miss=[b["shot"] for b in tl if b["shot"] not in FX and not b["shot"].startswith(("rq_","rt_","ra_","hand_"))];assert not miss,miss
for b in tl:
    d=b["e"]-b["s"]
    for f,sig,g,p in (FX[b["shot"]](d) if b["shot"] in FX else []):add(fx,b["s"]+f*d,sig,g,max(-.95,min(.95,p)))
r=B[[k for k in B if k.startswith("rq_")][0]];q=B[[k for k in B if k.startswith("rt_")][0]];a=B[[k for k in B if k.startswith("ra_")][0]]
for T in np.arange(r["s"],a["s"]-.05,.5):add(fx,T,tick(),.16 if T<q["s"] else .34,(-1)**int(T*2)*.35)
add(fx,a["s"]-.9,riser(.9),.25);add(fx,a["s"],boom(2,44),.5)
for k,m in enumerate((69,73,76,81)):add(fx,a["s"]+k*.07,bell(m,2.6),.12,(k-1.5)*.4)
b=B[META["swap"]];X=b["s"]+(b["e"]-b["s"])*.42;add(fx,X-1,riser(1),.3);add(fx,X,boom(2.4,40),.75 if ep<27 else .3);add(fx,X,bell(69,3) if ep<27 else chime((84,79,76,72),.16),.2)
# room reverb on fx, ducking
ir=rg.standard_normal((int(1.6*SR),2))*np.exp(-sg(1.6)*4.2)[:,None];ir[:200]=0;nf=1<<int(np.ceil(np.log2(N+len(ir))))
for bus,wet in((fx,.010),(mu,.012)):
    for c in(0,1):bus[:,c]+=wet*lp(np.fft.irfft(np.fft.rfft(bus[:,c],nf)*np.fft.rfft(ir[:,c],nf),nf)[:N],4500)
env=np.convolve(np.abs(voice),np.ones(6000)/6000,"same");duck=1-.55*np.clip(env/.04,0,1)
v=np.zeros((N,2));v[:,0]=v[:,1]=voice
mix=v*1.0+mu*(.44*duck)[:,None]+fx*(.33*(1-.3*np.clip(env/.04,0,1)))[:,None]
M=int(TOT*SR);mix=mix[:M];f=int(.8*SR);mix[-f:]*=np.linspace(1,0,f)[:,None];mix=np.tanh(mix*.95)
sf.write(f"mix_e{ep}.wav",mix.astype(np.float32),SR)
h=B[META["swap"]];json.dump(dict(tl=tl,ep=ep,season=3,dia=ep-20,name=META["name"],word=META["word"],next=META["next"],total=TOT,counter=[[0,META["a"]],[round(h["s"]+(h["e"]-h["s"])*.42,3),META["b"]]]),open(f"cfg_e{ep}.json","w"),ensure_ascii=False)
print("total",TOT);rm=lambda x:20*np.log10(np.sqrt(np.mean(x**2))+1e-9);print("rms voice/music/fx",*(round(rm(z[:M]),1) for z in(voice,mu*.44*duck[:,None],fx*.33)))

