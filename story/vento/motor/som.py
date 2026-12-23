"""som.py EP_DIR TOTAL: narration.wav + timing.js + som.json -> mix.wav. Everything is synthesized here: wind that follows the story,
taiko, koto and shakuhachi-like lead, string pads, brass-like swells. som.json: {"cenas":[{"at","tom"}], "vento":[[at,force]], "sfx":[...]}"""
import json,re,sys,os,wave,subprocess
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
P,TOT=sys.argv[1],float(sys.argv[2]); SR=48000; N=int(TOT*SR); R=np.random.default_rng(3); t=np.arange(N)/SR
T=json.loads(re.sub(r"^\s*window\.TIMING\s*=\s*|;\s*$","",open(P+'/timing.js').read().strip())); C=json.load(open(P+'/som.json'))
nrm=lambda s:re.sub(r"[^\w]","",s.lower())
def em(a):
    if isinstance(a,(int,float)): return float(a)
    m=re.match(r"([^@]+)@(\d+)\s*([+-]\s*[\d.]+)?$",a.strip()); l=T['lines'][int(m[2])]; o=float((m[3] or '0').replace(' ',''))
    if m[1]=='ini': return l['start']+o
    if m[1]=='fim': return l['end']+o
    return next(w['s'] for w in l['words'] if nrm(w['w'])==nrm(m[1]))+o
def bp(x,a,b,o=2): return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def poe(B,x,s,g=1.):
    i=int(s*SR)
    if i<0: x=x[-i:]; i=0
    e=min(N,i+len(x))
    if e>i: B[i:e]+=g*x[:e-i]
n=lambda s:int(s*SR); tt=lambda s:np.arange(n(s))/SR; mid=lambda k:440*2**((k-69)/12)
def taiko(v=1.,f=62,d=.55): x=tt(1.3); return v*(np.sin(2*np.pi*(f*x+18*(1-np.exp(-x*26))/26*2.2))*np.exp(-x/d*1.6)+.35*bp(R.standard_normal(len(x)),120,1600)*np.exp(-x*46))
def clac(v=1.): x=tt(.16); return v*(np.sin(2*np.pi*1150*x)+.7*np.sin(2*np.pi*1730*x))*np.exp(-x*60)
def koto(k,v=1.,d=1.4):                              # plucked string (Karplus-Strong)
    f=mid(k); L=int(SR/f); b=R.uniform(-1,1,L); b=np.convolve(b,np.ones(3)/3,'same'); M=n(d); y=np.zeros(M+L); y[:L]=b; g=.996
    for i in range(L,M,L): y[i:i+L]=g*.5*(y[i-L:i][:len(y[i:i+L])]+np.roll(y[i-L:i],1)[:len(y[i:i+L])])
    return v*y[:M]*np.minimum(1,(M-np.arange(M))/n(.1))
def flauta(k,d,v=1.,k0=None):                        # breathy bamboo flute
    x=tt(d); f=mid(k)*(1+.006*np.sin(2*np.pi*5.1*x)*np.minimum(1,x/.5)); f=f*(2**(-(.8 if k0 is None else k-k0)/12*np.exp(-x*14))); ph=2*np.pi*np.cumsum(f)/SR; e=np.minimum(1,x/.07)*np.minimum(1,(d-x)/.18); br=bp(R.standard_normal(len(x)),mid(k)*.9,mid(k)*2.6)*.35
    return v*e*(np.sin(ph)+.28*np.sin(2*ph)+.10*np.sin(3*ph)+br*(.5+.8*np.exp(-x*9)))
def cordas(ks,d,v=1.,at=.8,br=1600):                 # string section: detuned saws, slow bow
    x=tt(d); y=np.zeros(len(x))
    for k in ks:
        for q in (-.09,-.03,.04,.10): f=mid(k+q)*(1+.0025*np.sin(2*np.pi*(4.6+q*9)*x+q*70)); ph=np.cumsum(f)/SR+R.random(); y+=2*(ph%1)-1
    return v*lp(y,br)*np.minimum(1,x/at)*np.minimum(1,(d-x)/min(at,d/3))/len(ks)/2
def metal(ks,d,v=1.): x=tt(d); y=cordas(ks,d,1,.12,900+0); return v*np.tanh(y*2.2)*np.minimum(1,np.exp(-(x-.25)*.9))
def sino_f(k,v=1.): x=tt(1.8); f=mid(k); return v*(np.sin(2*np.pi*f*x)*np.exp(-x*3)+.5*np.sin(2*np.pi*f*2.76*x)*np.exp(-x*7)+.25*np.sin(2*np.pi*f*5.4*x)*np.exp(-x*14))
mus=np.zeros(N); ser=np.zeros(N); fx=np.zeros(N)
cs=[(em(c['at']),c['tom']) for c in C['cenas']]+[(TOT,'fim')]
# D minor pentatonic / in-sen colours
ACV=[[50,57,62,65,69],[46,53,62,65,70],[53,57,60,65,72],[48,55,60,64,67]]; MEL=[(74,1.5),(77,.5),(79,1),(81,2),(79,.5),(77,.5),(74,2),(72,1),(74,1),(69,2)]
for (a,m),(b,_) in zip(cs,cs[1:]):
    D=b-a
    if m=='vale':                                    # wonder: pads, flute melody, koto runs, soft drums
        bt=60/96; k=0
        while k*4*bt<D: poe(mus,cordas(ACV[k%4],min(4*bt+.8,D-k*4*bt+.4),.55),a+k*4*bt); [poe(mus,koto(ACV[k%4][[1,2,3,4,3,2,4,3][j]]+12,.30),a+k*4*bt+j*bt/2) for j in range(8) if k*4*bt+j*bt/2<D]; poe(mus,taiko(.35),a+k*4*bt) if k*4*bt<D else 0; k+=1
        s=1*bt; i=0
        while s<D-1: p,d=MEL[i%len(MEL)]; poe(mus,flauta(p,min(d*bt*1.25,D-s),.34),a+s); s+=d*bt; i+=1
    if m=='calmo':
        bt=60/84; s=0;i=0
        while s<D-.3: poe(mus,koto([62,69,74,77,72,69,65,67][i%8],.42,1.8),a+s); s+=bt*(1 if i%3 else 1.5); i+=1
        poe(mus,cordas([50,57,65],D+.4,.30,1.2,900),a)
    if m=='silencio': pass
    if m=='queda':                                   # dread and drive
        x=tt(D+.5); poe(mus,.45*np.sin(2*np.pi*36.7*x)*(1+.3*np.sin(2*np.pi*.7*x))*np.minimum(1,x/1.5),a); bt=60/132; s=0;i=0
        while s<D: poe(mus,taiko([1,.35,.5,.8,.35,.6][i%6]*.75,58 if i%3 else 50),a+s); s+=bt; i+=1
        k=0
        while k*3.2<D: poe(mus,cordas([[50,53,57],[49,53,58],[46,53,58],[45,52,57]][k%4],min(3.4,D-k*3.2+.3),.55,.25,1400),a+k*3.2); k+=1
    if m=='abismo':
        x=tt(D+1); y=sum(np.sin(2*np.pi*f*x+i)*(.6+.4*np.sin(2*np.pi*(.13+.07*i)*x)) for i,f in enumerate((36.7,55,58.3,77.8))); poe(mus,.32*y*np.minimum(1,x/.8)*np.minimum(1,(D+1-x)),a); poe(mus,cordas([62,63,69,70],D+.6,.26,1.6,2400),a); s=0
        while s<D: poe(mus,taiko(.7,44,.9),a+s); s+=2.0
    if m=='despertar':                               # the leaves remember: rises step by step
        bt=60/120; s=0;i=0
        while s<D: g=.25+.75*s/D; poe(mus,koto([62,65,69,74,77,81][i%6]+(12 if i%12>5 else 0),.42*g,1.),a+s); poe(mus,taiko(.55*g),a+s) if i%2==0 else 0; s+=bt/2; i+=1
        x=np.linspace(0,1,n(D)); poe(mus,cordas([50,57,62,69],D,.75,D*.7,2200)*(.3+.7*x[:n(D)]),a)
    if m=='golpe':                                   # shonen theme at full sail
        bt=60/152; s=0;i=0; pd=[1,0,.5,.7,0,.6,.9,.5]
        while s<D: poe(mus,taiko(.95*pd[i%8],56),a+s) if pd[i%8] else 0; poe(mus,clac(.12),a+s+bt/4); s+=bt/2; i+=1
        k=0
        while k*4*bt<D: q=ACV[[0,1,2,3][k%4]]; d=min(4*bt+.2,D-k*4*bt+.2); poe(mus,cordas(q,d,.85,.10,3200),a+k*4*bt); poe(mus,metal([q[0],q[1],q[2]],d,.38),a+k*4*bt); k+=1
        s=0;i=0; HE=[(74,1),(77,1),(81,2),(79,.5),(81,.5),(84,1),(81,2),(77,1),(79,1),(74,3)]
        while s<D-.2: p,d=HE[i%len(HE)]; poe(mus,flauta(p,min(d*bt*1.15,D-s),.42),a+s); poe(mus,cordas([p,p-12],min(d*bt*1.1,D-s),.42,.05,4200),a+s); s+=d*bt; i+=1
    if m=='aurora':
        poe(mus,cordas([53,60,65,69,72],D*.5+1,.62,1.2,2400),a); poe(mus,cordas([50,57,62,65,69],D*.5+1,.62,1.2,2400),a+D*.5); s=.2;i=0; bt=60/92
        while s<D-1: p,d=[(77,2),(81,1),(84,2),(82,.5),(81,.5),(77,2),(79,2)][i%7]; poe(mus,flauta(p,min(d*bt*1.2,D-s),.36),a+s); s+=d*bt; i+=1
        s=0;i=0
        while s<D: poe(mus,koto([65,69,72,77,72,69][i%6]+12,.24),a+s); s+=bt/2;i+=1
    if m=='misterio':
        poe(mus,cordas([50,57,63],D+.3,.42,1.5,1100),a); poe(mus,cordas([75,74],D+.3,.12,2,3000),a); s=.3;i=0
        while s<D: poe(mus,koto([74,75,69,63,62,57][i%6],.36,2.2),a+s); s+=.78; i+=1; poe(mus,taiko(.4,44,.9),a+s-.2) if i%3==0 else 0
    if m=='forja':                                   # the city of smiths: hammers in time, low brass
        bt=60/104; s=0;i=0
        while s<D: poe(mus,taiko([1,0,.5,.3,.8,0,.5,.6][i%8]*.85,54),a+s) if [1,0,1,1,1,0,1,1][i%8] else 0; poe(mus,sino_f([86,91][i//2%2],.16),a+s) if i%4==2 else 0; s+=bt/2; i+=1
        k=0
        while k*4*bt<D: q=ACV[[0,1,0,3][k%4]]; d=min(4*bt+.3,D-k*4*bt+.3); poe(mus,cordas(q,d,.62,.2,2000),a+k*4*bt); poe(mus,metal([q[0]-12,q[0]],d,.34),a+k*4*bt); k+=1
        s=2*bt; i=0
        while s<D-.4: p,d=[(74,1.5),(77,.5),(79,1),(77,1),(81,2),(79,1),(74,1)][i%7]; poe(mus,flauta(p,min(d*bt*1.2,D-s),.34),a+s); s+=d*bt; i+=1
    if m=='gelo':                                    # glass bells over held breath
        poe(mus,cordas([62,69,76],D+.5,.34,1.8,3200),a); poe(mus,cordas([38,45],D+.5,.34,1.5,700),a); s=.1;i=0
        while s<D: poe(mus,sino_f([86,93,89,98,91,96,88,81][i%8],.20),a+s); s+=.42*(1 if i%3 else 2); i+=1
    if m=='memoria':                                 # an old music box
        bt=60/76; s=0;i=0; poe(mus,cordas([53,57,60,65],D+.5,.30,1.5,1100),a)
        while s<D: poe(mus,sino_f([77,81,84,81,79,77,72,74,77,81,79,72][i%12],.26),a+s); poe(mus,koto([53,60,57,60][i//2%4],.24,1.8),a+s) if i%2==0 else 0; s+=bt/2*(1 if i%4 else 1.5); i+=1
    if m=='triste':
        x=0; poe(mus,cordas([50,57,60,65],D*.5+1,.55,1.4,1500),a); poe(mus,cordas([46,53,58,62],D*.5+1,.55,1.4,1500),a+D*.5); s=.4;i=0
        while s<D-.8: p,d=[(77,2),(76,1),(74,2),(69,2),(72,1.5),(74,2.5)][i%6]; poe(mus,flauta(p,min(d*.8,D-s),.30),a+s); s+=d*.72; i+=1
    if m in('terror','medo','ninar'):                 # the inn at ten p.m.
        x=tt(D+.6); fd=np.minimum(1,x/1.2)*np.minimum(1,(D+.6-x)/.6)
        if m!='ninar':                               # a floor that breathes, and strings that never agree
            y=sum(np.sin(2*np.pi*f*x+3*i+.8*np.sin(2*np.pi*.11*x+i))*(.6+.4*np.sin(2*np.pi*(.09+.05*i)*x+i)) for i,f in enumerate((32.7,34.1,49,65.9))); poe(mus,(.42 if m=='terror' else .28)*y*fd,a)
            gl=2**(np.linspace(0,1.6 if m=='terror' else .3,len(x))/12); r=np.zeros(len(x))
            for i,k in enumerate((74,75,80,81) if m=='terror' else (69,70,77)): r+=np.sin(2*np.pi*np.cumsum(mid(k)*gl*(1+.004*np.sin(2*np.pi*(5+.7*i)*x+i)))/SR+i)*(.5+.5*np.sin(2*np.pi*(.13+.06*i)*x+i*2))
            poe(mus,(.10 if m=='terror' else .05)*r*fd*(.25+.75*np.linspace(0,1,len(x))**1.5),a)
            if m=='terror': poe(mus,cordas([49,50,56],D+.5,.22,min(2.4,D/2),700)*(.3+.7*np.linspace(0,1,n(D+.5))),a)
        else:                                        # a music box that nobody wound up
            poe(mus,.16*np.sin(2*np.pi*36.7*x)*fd,a); s=.15;i=0
            while s<D: p=[81,77,74,77,81,84,82,None,79,76,73,76,79,82,81,None][i%16]; p and poe(mus,sino_f(p+R.uniform(-.16,.10),.30),a+s); p and poe(mus,koto(p-12,.09,1.2),a+s); s+=.46*(1+.05*np.sin(i)); i+=1
    if m in('comico','sapeca','suspense','festa','heroi'):  # the comedy seasons
        piz=lambda k,v=1.: v*koto(k,1.,.5)*np.exp(-tt(.5)*7)*1.6
        def tuba(k,d,v=1.): x=tt(d); f=mid(k); return v*np.tanh(1.8*(np.sin(2*np.pi*f*x)+.4*np.sin(4*np.pi*f*x)+.15*np.sin(6*np.pi*f*x)))*np.minimum(1,x/.02)*np.minimum(1,(d-x)/.06)*np.exp(-x*2.4)
        def clar(k,d,v=1.): x=tt(d); f=mid(k)*(1+.004*np.sin(2*np.pi*5.5*x)*np.minimum(1,x/.3)); ph=2*np.pi*np.cumsum(f)/SR; return v*(np.sin(ph)+.42*np.sin(3*ph)+.2*np.sin(5*ph)+.06*np.sin(2*ph))*np.minimum(1,x/.025)*np.minimum(1,(d-x)/.05)
        def tri(v=1.,ab=0): x=tt(.5 if ab else .12); return v*(np.sin(2*np.pi*4300*x)+.7*np.sin(2*np.pi*6870*x)+.4*np.sin(2*np.pi*9100*x))*np.exp(-x*(9 if ab else 45))
        shk=lambda v=1.: v*bp(R.standard_normal(n(.09)),4500,11000)*np.exp(-tt(.09)*45)
        if m=='comico':                              # tuba and pizzicato, walking on tiptoe with a big nose
            bt=60/118; s=0;i=0; BX=[41,48,41,48,46,53,48,43]
            while s<D: poe(mus,tuba(BX[i//2%8],.24,.42),a+s) if i%2==0 else [poe(mus,piz(k,.30),a+s) for k in ((60,65,69) if i//4%4 not in(2,3) else (62,65,70) if i//4%4==2 else (58,64,67))]; poe(mus,shk(.10),a+s); s+=bt/2; i+=1
            s=0;i=0; ME=[(72,.5),(None,.5),(72,.25),(74,.25),(77,.5),(76,.5),(74,.5),(72,1),(69,.5),(None,.5),(70,.25),(72,.25),(74,.5),(70,.5),(67,.5),(65,1)]
            while s<D-.15: k,d=ME[i%16]; k and poe(mus,clar(k,min(d*bt*.8,D-s),.15),a+s); s+=d*bt; i+=1
        if m=='sapeca':                              # running gag speed
            bt=60/164; s=0;i=0
            while s<D: poe(mus,tuba([41,48,46,48][i//8%4] if i%4==0 else [48,53,53,55][i//8%4],.17,.40),a+s) if i%2==0 else [poe(mus,piz(k,.26),a+s) for k in [(65,69,72),(64,67,72),(65,70,74),(64,67,70)][i//8%4]]; poe(mus,shk(.12 if i%2 else .06),a+s); s+=bt/2; i+=1
            s=0;i=0; ME=[84,83,84,81,77,81,84,86,88,86,84,82,79,82,84,79,86,85,86,82,77,82,86,89,88,86,84,82,81,79,77,None]
            while s<D-.1: k=ME[i%32]; k and (poe(mus,.17*piz(k),a+s),poe(mus,.10*clar(k,.10),a+s)); s+=bt/2; i+=1
        if m=='suspense':
            bt=60/100; s=0;i=0; poe(mus,cordas([50,53,59],D+.3,.20,1.2,900),a)
            while s<D: poe(mus,piz([38,None,41,None,43,44,43,None][i%8]+12 if [1,0,1,0,1,1,1,0][i%8] else 50,.5 if [1,0,1,0,1,1,1,0][i%8] else 0),a+s); poe(mus,clac(.10),a+s) if i%4==3 else 0; s+=bt/2; i+=1
        if m=='heroi':                               # too much brass for the occasion
            bt=60/126; k=0
            while k*2*bt<D: q=[[48,52,55,60],[53,57,60,65],[55,59,62,67],[48,55,60,64]][k%4]; d=min(2*bt+.1,D-k*2*bt+.1); poe(mus,metal(q,d,.55),a+k*2*bt); poe(mus,cordas([z+12 for z in q],d,.5,.06,4200),a+k*2*bt); poe(mus,taiko(.8,58),a+k*2*bt); poe(mus,taiko(.4,72),a+k*2*bt+bt); k+=1
            s=0;i=0; ME=[(72,.75),(72,.25),(76,1),(79,1),(84,1.5),(81,.5),(79,1),(77,.5),(79,.5),(83,.5),(84,1.5)]
            while s<D-.15: k,d=ME[i%11]; poe(mus,metal([k],min(d*bt*.95,D-s),.5),a+s); s+=d*bt; i+=1
        if m=='festa':                               # baiao: zabumba, triangle, accordion-like chords and a pife
            bt=60/112; s=0;i=0
            while s<D:
                z=i%16
                if z in(0,6,8,14): poe(mus,taiko(.75 if z in(0,8) else .55,58,.35),a+s)
                if z in(3,11): poe(mus,clac(.16),a+s)
                poe(mus,tri(.055 if i%4==2 else .025,i%4==2),a+s); s+=bt/4; i+=1
            k=0; AC=[(53,57,60,65),(53,57,60,65),(58,62,65,70),(55,60,64,70)]
            while k*2*bt<D:
                for o,d in ((0,.6),(.75,.4),(1.5,.4)):
                    if (k*2+o)*bt<D: poe(mus,cordas([z+12 for z in AC[k%4]],min(d*bt,D-(k*2+o)*bt),.5,.02,3800),a+(k*2+o)*bt)
                k+=1
            s=0;i=0; ME=[(77,.5),(81,.25),(84,.25),(82,.25),(84,.5),(81,.25),(77,.5),(79,.25),(81,.25),(79,.25),(77,.25),(75,.5),(77,.5),(82,.25),(86,.25),(84,.5),(82,.5),(79,.25),(82,.25),(81,.5),(79,.5),(76,.25),(72,.75)]
            while s<D-.1: p,d=ME[i%len(ME)]; poe(mus,flauta(p,min(d*bt*1.05,D-s),.30),a+s); s+=d*bt; i+=1
# room for the music
ir=R.standard_normal(n(1.9))*np.exp(-tt(1.9)*3.0); ir=bp(ir,200,5200); ir/=np.sqrt((ir**2).sum()); mus=mus+.34*fftconvolve(mus,ir)[:N]
# the wind itself: bands of noise whose strength is the wind of the story
v=[(em(a),f) for a,f in C['vento']]; F=np.interp(t,[a for a,_ in v],[f for _,f in v]); q=np.interp(t,np.arange(0,TOT+2,.7),lp(R.standard_normal(int((TOT+2)/.7)+2),SR*.2)*.0+R.uniform(.45,1,len(np.arange(0,TOT+2,.7))) if 0 else R.uniform(.45,1,len(np.arange(0,TOT+2,.7)))); w=R.standard_normal(N)
ser=.5*bp(w,140,520)*F*q+.22*bp(w,700,1700)*F**1.5*q**3+.05*bp(R.standard_normal(N),3000,7500)*F*q**2
if C.get('chuva'):                                   # rain outside: [[at, level]..]
    v=[(em(a),f) for a,f in C['chuva']]; q=np.interp(t,[a for a,_ in v],[f for _,f in v]); ser=ser/max(1e-9,np.percentile(np.abs(ser),98))+q*(.55*bp(R.standard_normal(N),500,2600)+.35*bp(R.standard_normal(N),2600,8500)+1.2*bp(R.standard_normal(N),2000,9000)*(R.random(N)>.9985)*6)/.35
def efeito(k):
    if k=='boing': x=tt(.7); return np.sin(2*np.pi*np.cumsum(170+260*np.exp(-x*3)*np.abs(np.sin(2*np.pi*7*x)))/SR)*np.exp(-x*4.5)
    if k=='plim': x=tt(.9); return .6*(np.sin(2*np.pi*1318*x)*np.exp(-x*6)+(x>.11)*np.sin(2*np.pi*1760*x)*np.exp(-np.maximum(0,x-.11)*6))
    if k=='triste':                                  # the sad trombone
        y=np.zeros(n(2.3)); 
        for i,(q,d) in enumerate(((58,.36),(57,.36),(56,.36),(55,1.1))): x=tt(d); f=mid(q)*(1+(.03*np.sin(2*np.pi*6*x) if i==3 else 0)); ph=np.cumsum(f)/SR; z=lp(2*(ph%1)-1,900+700*(i==3))*np.minimum(1,x/.03)*np.minimum(1,(d-x)/.08); j=n(i*.38); y[j:j+len(z)]+=z
        return y
    if k=='grilo': x=tt(1.8); return .30*np.sin(2*np.pi*4400*x)*(np.sin(2*np.pi*28*x)>0)*((x%.6)<.24)
    if k=='tapa': x=tt(.35); return 1.4*bp(R.standard_normal(len(x)),700,7000)*np.exp(-x*42)+.8*np.sin(2*np.pi*190*x)*np.exp(-x*26)
    if k=='pop': x=tt(.12); return np.sin(2*np.pi*(420*x+2600*x*x))*np.exp(-x*22)
    if k=='dingdong': x=tt(1.7); return .6*(np.sin(2*np.pi*659*x)*np.exp(-x*3)+(x>.45)*np.sin(2*np.pi*523*x)*np.exp(-np.maximum(0,x-.45)*3))
    if k=='campainha': x=tt(.8); return .4*np.sign(np.sin(2*np.pi*120*x))*np.minimum(1,(.8-x)/.05)*(1+.3*np.sin(2*np.pi*50*x))
    if k=='arroto': x=tt(.9); f=95-35*x+14*np.sin(2*np.pi*31*x); return np.tanh(2.4*bp(2*((np.cumsum(f)/SR)%1)-1,90,900))*np.sin(np.pi*np.minimum(1,x/.9))**.5
    if k=='ronco': x=tt(2.0); return bp(2*((np.cumsum(62+8*np.sin(2*np.pi*3*x))/SR)%1)-1+.7*R.standard_normal(len(x)),80,700)*np.sin(np.pi*x/2)**1.5
    if k=='disco': x=tt(.6); return bp(R.standard_normal(len(x)),600,5000)*np.abs(np.sin(2*np.pi*(9*x-6*x*x)))*np.exp(-x*3)
    if k=='buzina': x=tt(.6); return .5*(np.sign(np.sin(2*np.pi*392*x))+np.sign(np.sin(2*np.pi*494*x)))*np.minimum(1,x/.01)*np.minimum(1,(.6-x)/.05)*((x<.2)|(x>.28))
    if k=='sineta': x=tt(.7); return .5*np.sin(2*np.pi*2350*x)*np.exp(-x*7)*(1+np.sign(np.sin(2*np.pi*22*x))*.6)
    if k=='voa': x=tt(.9); return bp(R.standard_normal(len(x)),500,3500)*(.5+.5*np.sin(2*np.pi*13*x))*np.sin(np.pi*x/.9)
    if k=='aplauso':
        y=np.zeros(n(2.6)); [y.__setitem__(slice(i,i+len(c)),y[i:i+len(c)]+c) for i,c in ((n(s),R.uniform(.2,.6)*bp(R.standard_normal(n(.05)),800,5000)*np.exp(-tt(.05)*70)) for s in np.sort(2.4*R.beta(1.4,1.8,190)))]; return y
    if k=='fanfarra': x=tt(1.5); return np.concatenate([metal([60,64,67],.16,1),metal([60,64,67],.16,1),metal([64,67,72],1.1,1)])
    if k=='motor': x=tt(2.2); return np.tanh(2*lp(2*((np.cumsum(46+20*np.sin(np.pi*x/2.2))/SR)%1)-1+.3*R.standard_normal(len(x)),420))*np.sin(np.pi*x/2.2)**.5
    if k=='fumaca': x=tt(.7); return bp(R.standard_normal(len(x)),1500,6000)*np.exp(-x*6)*.7
    if k=='impacto': x=tt(2.6); return np.tanh(2.2*np.sin(2*np.pi*(38*x+60*(1-np.exp(-x*20))/20))*np.exp(-x*1.7)+1.3*lp(R.standard_normal(len(x)),2600)*np.exp(-x*7))
    if k=='golpe': x=tt(.5); return bp(R.standard_normal(len(x)),500,5000)*np.sin(np.pi*np.minimum(1,x/.5))**3+.4*np.sin(2*np.pi*(900*x-700*x*x))*np.exp(-x*9)
    if k=='rajada': x=tt(2.2); return bp(R.standard_normal(len(x)),250,2600)*np.sin(np.pi*x/2.2)**2
    if k=='desmorona':
        x=tt(3.6); y=lp(R.standard_normal(len(x)),220)*2.4*np.sin(np.pi*x/3.6)**.6; [y.__setitem__(slice(i,i+len(c)),y[i:i+len(c)]+c[:len(y[i:i+len(c)])]) for i,c in ((n(s),taiko(R.uniform(.3,.8),R.uniform(40,90),.3)) for s in R.uniform(0,2.4,16))]; return y
    if k=='sino': x=tt(5.5); return sum(a*np.sin(2*np.pi*f*x)*np.exp(-x*d) for f,a,d in ((98,1,.7),(196.8,.6,.9),(262,.35,1.3),(415,.25,1.8),(610,.15,2.6)))
    if k=='rugido': x=tt(2.4); f=58+16*np.sin(2*np.pi*2.6*x)+9*np.sin(2*np.pi*13*x); s=2*((np.cumsum(f)/SR)%1)-1; return np.tanh(3*bp(s+.5*R.standard_normal(len(x)),60,1100))*np.sin(np.pi*x/2.4)**.7*(1+.4*np.sin(2*np.pi*24*x))
    if k=='portal': x=tt(3.2); return (np.sin(2*np.pi*(60*x+8*np.sin(2*np.pi*3*x)))+.6*np.sin(2*np.pi*(121*x+5*np.sin(2*np.pi*5*x)))+.5*bp(R.standard_normal(len(x)),300,1500))*np.sin(np.pi*x/3.2)
    if k=='brilho': x=tt(2.4); return sum(np.sin(2*np.pi*mid(m)*x)*np.exp(-np.maximum(0,x-.09*i)*3)*(x>.09*i) for i,m in enumerate((86,89,93,98,101,105)))*.4
    if k=='folha': x=tt(.12); return bp(R.standard_normal(len(x)),2500,8000)*np.exp(-x*40)
    if k=='varre': x=tt(.42); return bp(R.standard_normal(len(x)),1500,6500)*np.sin(np.pi*x/.42)**2*(1+.5*np.sin(2*np.pi*40*x))
    if k=='passos': y=np.zeros(n(2.4)); [y.__setitem__(slice(i,i+len(c)),y[i:i+len(c)]+c) for i,c in ((n(s),(lambda z:lp(R.standard_normal(len(z)),900)*np.exp(-z*38))(tt(.12))) for s in np.arange(0,2.2,.24))]; return y
    if k=='racha': x=tt(1.1); return bp(R.standard_normal(len(x)),1800,9000)*(np.exp(-x*22)+.7*np.exp(-np.maximum(0,x-.13)*30)*(x>.13)+.5*np.exp(-np.maximum(0,x-.3)*20)*(x>.3))
    if k=='suga': x=tt(2.6); return bp(R.standard_normal(len(x)),300,3200)*(x/2.6)**2.4
    if k=='coracao': x=tt(.9); return np.sin(2*np.pi*46*x)*np.exp(-x*13)+.7*np.sin(2*np.pi*46*np.maximum(0,x-.27))*np.exp(-np.maximum(0,x-.27)*13)*(x>.27)
    if k=='bigorna': x=tt(1.6); return sum(a*np.sin(2*np.pi*f*x)*np.exp(-x*d) for f,a,d in ((1240,1,5),(2870,.7,7),(4410,.5,10),(660,.5,6)))+.6*bp(R.standard_normal(len(x)),2000,9000)*np.exp(-x*70)
    if k=='trinc': x=tt(.9); return bp(R.standard_normal(len(x)),2600,11000)*(np.exp(-x*60)+.6*np.exp(-np.maximum(0,x-.07)*70)*(x>.07))+.5*np.sin(2*np.pi*3300*x)*np.exp(-x*18)+.3*np.sin(2*np.pi*5170*x)*np.exp(-x*24)
    if k=='quebra': x=tt(2.4); y=bp(R.standard_normal(len(x)),1500,11000)*np.exp(-x*5); [y.__setitem__(slice(i,i+len(z)),y[i:i+len(z)]+z[:len(y[i:i+len(z)])]) for i,z in ((n(q),(lambda u,f:.5*np.sin(2*np.pi*f*u)*np.exp(-u*22))(tt(.3),R.uniform(2200,6500))) for q in R.uniform(0,1.8,26))]; return y+.8*np.sin(2*np.pi*60*x)*np.exp(-x*6)
    if k=='trovao': x=tt(3.4); return np.tanh(2*(bp(R.standard_normal(len(x)),900,7000)*np.exp(-x*16)+lp(R.standard_normal(len(x)),240)*5*np.exp(-x*1.3)*(.6+.4*np.sin(2*np.pi*3.1*x+np.sin(9*x)))))
    if k=='baleia': x=tt(3.6); f=170+130*np.sin(np.pi*x/3.6)**2+26*np.sin(2*np.pi*.9*x); ph=2*np.pi*np.cumsum(f)/SR; return (np.sin(ph+1.2*np.sin(ph*.5))+.5*np.sin(2.01*ph)+.25*np.sin(3.02*ph))*np.sin(np.pi*x/3.6)**.8*(1+.2*np.sin(2*np.pi*6*x))
    if k=='fogo': x=tt(1.8); return lp(R.standard_normal(len(x)),900)*2*np.sin(np.pi*np.minimum(1,x/1.8))**.6*(.7+.3*np.sin(2*np.pi*17*x)*np.sin(2*np.pi*5*x))+.2*bp(R.standard_normal(len(x)),2500,8000)*(R.random(len(x))>.996)*8
    if k=='batida':                                  # three slow knocks on old wood
        y=np.zeros(n(2.4)); z=tt(.5); b=lambda v:v*(np.sin(2*np.pi*(92*z+20*(1-np.exp(-z*40))/40))*np.exp(-z*17)+.6*bp(R.standard_normal(len(z)),180,1500)*np.exp(-z*55)+.35*np.sin(2*np.pi*235*z)*np.exp(-z*28))
        for q,v in ((0,.85),(.62,.9),(1.24,1.)): i=n(q); y[i:i+len(z)]+=b(v)
        return y
    if k=='range': x=tt(2.2); f=95+70*np.sin(np.pi*x/2.2)**2+18*np.sin(2*np.pi*1.7*x); p=(np.cumsum(f*(1+.25*lp(R.standard_normal(len(x)),9)*20))/SR)%1; return bp(np.exp(-p*14),420,3600)*np.sin(np.pi*x/2.2)**.6*(.55+.45*np.sin(2*np.pi*3.3*x+2*np.sin(5*x)))
    if k=='sussurro': x=tt(1.9); e=np.abs(np.sin(2*np.pi*2.6*x+1.3*np.sin(4*x)))**1.5*np.sin(np.pi*x/1.9); return (bp(R.standard_normal(len(x)),900,2600)+.8*bp(R.standard_normal(len(x)),3800,7600)*np.abs(np.sin(2*np.pi*3.7*x)))*e
    if k=='susto': x=tt(2.4); y=sum(2*((np.cumsum(mid(p)*(1+.012*np.sin(2*np.pi*7*x+i)))/SR+R.random())%1)-1 for i,p in enumerate((62,63,68,69,74,75,80,87))); return np.tanh(1.2*lp(y,5200))*np.minimum(1,x/.006)*np.exp(-x*2.1)+1.6*np.sin(2*np.pi*(41*x+30*(1-np.exp(-x*18))/18))*np.exp(-x*2.4)
    if k=='tique': y=np.zeros(n(4.0)); z=tt(.06); [y.__setitem__(slice(n(i*.5),n(i*.5)+len(z)),(np.sin(2*np.pi*(2100 if i%2 else 1650)*z)+.6*bp(R.standard_normal(len(z)),1500,6000))*np.exp(-z*95)) for i in range(7)]; return y
    if k=='gongo': x=tt(3.4); return sum(a*np.sin(2*np.pi*f*x)*np.exp(-x*d) for f,a,d in ((131,1,1.1),(262.5,.7,1.5),(311,.5,1.9),(526,.3,2.6),(792,.2,3.6)))
    if k=='apaga': x=tt(1.3); return np.sin(2*np.pi*np.cumsum(120*np.exp(-x*2.6))/SR)*np.exp(-x*2)+.8*bp(R.standard_normal(len(x)),1800,8000)*np.exp(-x*60)
    if k=='zumbe': x=tt(1.2); return np.sign(np.sin(2*np.pi*60*x))*.4*(R.random(len(x)//400+1).repeat(400)[:len(x)]>.55)+.2*bp(R.standard_normal(len(x)),3000,9000)*(R.random(len(x)//900+1).repeat(900)[:len(x)]>.7)
    if k=='rodinha': x=tt(3.2); return bp(np.exp(-((np.cumsum(520+60*np.sin(2*np.pi*.9*x))/SR)%1)*9),700,4200)*np.maximum(0,np.sin(2*np.pi*.95*x))**2+.5*lp(R.standard_normal(len(x)),160)*np.sin(np.pi*x/3.2)
    if k=='chave': y=np.zeros(n(1.1)); z=tt(.25); [y.__setitem__(slice(n(q),n(q)+len(z)),y[n(q):n(q)+len(z)]+np.sin(2*np.pi*f*z)*np.exp(-z*26)+.6*np.sin(2*np.pi*f*1.51*z)*np.exp(-z*34)) for q,f in ((0,3100),(.09,3900),(.16,2700),(.3,3500),(.44,2950))]; return y
    if k=='unha': x=tt(1.5); return bp(R.standard_normal(len(x)),1700,5200)*(.5+.5*np.sin(2*np.pi*46*x+6*np.sin(9*x)))*np.sin(np.pi*x/1.5)**.5*(.6+.4*np.sin(2*np.pi*2.7*x))+.25*np.sin(2*np.pi*np.cumsum(2300+500*np.sin(2*np.pi*1.3*x))/SR)*np.sin(np.pi*x/1.5)
    sys.exit('sfx? '+k)
for c in C['sfx']: x=efeito(c['type']); poe(fx,x/np.abs(x).max(),em(c['at']),c.get('vol',.6))
with wave.open(P+'/narration.wav') as f: assert f.getframerate()==SR,f.getframerate(); vo=np.frombuffer(f.readframes(f.getnframes()),np.int16).astype(float)/32768
voz=np.zeros(N); voz[:min(N,len(vo))]=vo[:N]; e=np.sqrt(np.maximum(0,sosfilt(butter(1,3.5,'low',fs=SR,output='sos'),voz**2))); fala=np.clip(e/.035,0,1); fala=np.maximum(fala,np.roll(fala,-n(.12)))
vr=np.sqrt((voz[np.abs(voz)>.01]**2).mean()); G=C.get('nivel',{}); mus/=np.sqrt((mus[mus!=0]**2).mean()); mus=np.tanh(mus*.42)/.42
mix=voz+mus*vr*G.get('musica',.52)*(1-.62*fala)+ser/np.percentile(np.abs(ser),98)*vr*G.get('vento',.55)*(1-.45*fala)+fx*vr*G.get('fx',2.2)*(1-.30*fala); mix[-n(1.2):]*=np.linspace(1,0,n(1.2))**1.5
mix/=max(1,np.abs(mix).max()/.97); st=np.stack([mix,mix],1); dl=n(.011); amb=(mus*vr*.13*(1-.5*fala)); st[dl:,0]+=amb[:-dl]; st[dl:,1]-=amb[:-dl]; st/=max(1,np.abs(st).max()/.98)
raw=P+'/mix_raw.wav'
with wave.open(raw,'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((st*32767).astype(np.int16).tobytes())
def med(p): m=subprocess.run(['ffmpeg','-hide_banner','-i',p,'-af','loudnorm=print_format=json','-f','null','-'],capture_output=True,text=True).stderr; return float(json.loads(m[m.rindex('{'):m.rindex('}')+1])['input_i'])
g=-14-med(raw)
for k in range(2):
    if k: g+=-14-med(P+'/mix.wav')
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',raw,'-af',f'volume={g:.2f}dB,alimiter=limit=0.84:level=false','-ar',str(SR),P+'/mix.wav'],check=True)
os.remove(raw); sil=voz[np.abs(voz)<2]; print(f"mix {TOT:.2f}s {med(P+'/mix.wav'):.1f} LUFS; music under voice {20*np.log10(np.sqrt(((mus*vr*G.get('musica',.52)*(1-.62*fala))[fala>.9]**2).mean())/np.sqrt((voz[fala>.9]**2).mean())):.1f} dB")
