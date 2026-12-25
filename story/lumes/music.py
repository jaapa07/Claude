"""music.py -> mix.wav : chiptune score and effects for Os Cinco Lumes, all synthesized, 60 s at 120 bpm."""
import numpy as np, wave, subprocess
SR=48000; N=60*SR; L=np.zeros(N+SR*3); R=L.copy(); FX=L.copy(); rng=np.random.default_rng(3)
def put(b,t,x,v=1):
    i=int(t*SR); 
    if i<len(b): x=x[:len(b)-i]; b[i:i+len(x)]+=x*v
hz=lambda m:440*2**((m-69)/12)
def osc(f,n,kind,duty=.5):
    ph=np.cumsum(np.broadcast_to(f,n))/SR; k=np.arange(n)/SR
    if kind=='tri': return 2*np.abs(2*(ph%1)-1)-1
    if kind=='saw': return sum(np.sin(2*np.pi*h*ph)/h for h in range(1,9))*.6
    f0=float(np.mean(f)); H=max(1,min(24,int(9000/f0)))               # band-limited pulse, softer than raw 8-bit
    return sum(np.sin(np.pi*h*duty)*np.cos(2*np.pi*h*ph)/h for h in range(1,H+1))*.8
def note(m,t,d,v=.1,kind='sq',duty=.5,pan=0,vib=0):
    n=int((d+.06)*SR); k=np.arange(n)/SR; f=hz(m)*(1+vib*.006*np.sin(2*np.pi*5.5*k)*np.clip(k*4-.6,0,1))
    e=np.minimum(1,k/.006)*np.clip((d+.06-k)/.06,0,1)*(.55+.45*np.exp(-k*5)); x=osc(f,n,kind,duty)*e*v
    put(L,t,x,1-max(0,pan)); put(R,t,x,1+min(0,pan))
def nz(d,lo,hi):
    n=int(d*SR); F=np.fft.rfft(rng.standard_normal(n)); fr=np.fft.rfftfreq(n,1/SR); F[(fr<lo)|(fr>hi)]=0; x=np.fft.irfft(F,n); return x/np.abs(x).max()
KN=np.sin(2*np.pi*np.cumsum(45+130*np.exp(-np.arange(int(.22*SR))/SR*32))/SR)*np.exp(-np.arange(int(.22*SR))/SR*14)
SN=nz(.18,600,9000)*np.exp(-np.arange(int(.18*SR))/SR*22); HH=nz(.05,6000,16000)*np.exp(-np.arange(int(.05*SR))/SR*80)
def drums(t0,t1,style='drive'):
    b=t0; i=0
    while b<t1-.01:
        for buf in (L,R):
            if style=='drive':
                if i%4 in(0,) or i%16 in(6,10): put(buf,b,KN,.42)
                if i%8==4: put(buf,b,SN,.24)
            if style=='march' and i%8 in(0,): put(buf,b,KN,.4)
            if style=='march' and i%8 in(4,6,7): put(buf,b,SN,.13)
            if style!='low' and i%2==0: put(buf,b,HH,.07)
            if style=='low' and i%8 in(0,3): put(buf,b,KN,.4)
        i+=1; b+=.125
CH={'Dm':(50,53,57),'Bb':(46,50,53),'C':(48,52,55),'F':(53,57,60),'Gm':(55,58,62),'A':(57,61,64),'Am':(57,60,64),'D':(50,54,57),'G':(55,59,62),'Bm':(47,50,54)}
def song(t0,t1,chords,mel=None,bar=2,arp=.045,bass=.2,style=None,pad=.03,mv=.095,step=.125):
    t=t0;i=0
    while t<t1-.01:
        c=CH[chords[i%len(chords)]]; e=min(bar,t1-t)
        for q in range(int(e/step)): note(c[[0,1,2,1][q%4]]+12*(1+(q//4)%2)+12,t+q*step,step*.8,arp,duty=.25,pan=.5 if q%2 else -.5)
        for q in range(int(e/.25)): note(c[0]-12 + (12 if q%4==3 else 0),t+q*.25,.2,bass,'tri')
        for m in c: note(m+12,t,e,pad,'saw')
        t+=bar;i+=1
    if mel:
        t=t0
        for m,d in mel:
            if t>=t1: break
            if m: note(m,t,d*.92,mv,duty=.5,vib=1); note(m,t+.18,d*.7,mv*.25,duty=.25,pan=.7)
            t+=d
    if style: drums(t0,t1,style)
# --- score
for i,(t,ms) in enumerate([(.15,(62,)),(.4,(65,)),(.65,(69,)),(.9,(74,)),(1.3,(62,69,74,78,81))]):
    for m in ms: note(m,t,.22 if i<4 else 1.0,.10,'sq',.5,vib=1); note(m-12,t,.22 if i<4 else 1,.06,'saw')
song(1.5,4.5,['D','Bb','C'],[(None,.5),(74,.25),(76,.25),(78,.5),(81,.5),(82,.25),(84,.25),(86,.5)],bar=1,style='drive')
song(5.6,10.5,['Dm','Gm','A'],[(None,.4),(62,1),(61,.5),(62,.5),(65,1),(64,.5),(61,1)],arp=.018,bass=.18,style='low',pad=.055,step=.25)
song(10.5,16.5,['F','C','Dm','Bb','C','F'],[(72,.75),(77,.25),(76,.5),(72,.5),(69,.75),(72,.25),(74,1),(77,.5),(79,.5),(81,.5),(84,1.5)],bar=1,style='march',bass=.16)
song(16.5,21,['Dm','C','Bb','A','Dm'],[(62,.25),(62,.25),(65,.5),(62,.25),(67,.25),(65,.5),(69,.5),(70,.5),(69,.25),(74,1.2)],bar=1,style='drive')
song(21,23.7,['F','C','Bb'],[(77,.25),(76,.25),(77,.25),(81,.75),(79,.25),(77,.25),(79,.5)],bar=1,style='march')
song(24.5,31.0,['Dm','Dm','Bb','C'],[(74,.25),(None,.25),(74,.25),(77,.25),(74,.5),(72,.25),(74,.25),(81,.5),(79,.25),(77,.25),(79,.5),(76,.5)]*2,bar=1,style='drive',bass=.24)
for q,(m,d) in enumerate([(74,.14),(74,.14),(74,.14),(74,.4),(70,.4),(72,.4),(74,.28),(72,.14),(74,.8)]):   # victory
    t=31.85+sum([.14,.14,.14,.4,.4,.4,.28,.14,.8][:q])
    if t<33.5: note(m,t,min(d,33.45-t),.12); note(m-5,t,min(d,33.45-t),.07); note(m-24,t,min(d,33.45-t),.16,'tri')
song(33.5,36.4,['Dm','Bb','A'],[(None,.5),(69,.5),(68,.5),(69,.5),(74,.5),(73,.5)],bar=1,arp=.02,bass=.14,pad=.05,step=.25)
song(36.5,39,['Dm','C','Bb'],[(74,.25),(77,.25),(81,.5),(79,.25),(82,.25),(84,1)],bar=1,style='drive')
song(39,43.5,['Dm','Bb','Gm','A'],[(62,.25),(61,.25),(62,.25),(68,.25),(69,.5),(65,.5)]*3,bar=1,style='drive',bass=.26,pad=.045)
song(45.0,47.5,['Bb','F','C'],[(70,.75),(69,.25),(72,1),(74,.5)],bar=1,arp=.03,bass=.08,pad=.045,step=.25)
note(38,44,1.4,.14,'saw')
song(47.5,49.3,['Dm','C'],[(None,.1)],bar=1,style='low')
k=np.arange(int(1.4*SR))/SR; sw=osc(110*2**(k*1.4),len(k),'saw')*(k/1.4)**2; put(L,47.9-.35,sw,.1); put(R,47.9-.35,sw,.1)
song(49.5,53.0,['D','Bb','C','D'],[(74,.5),(81,.5),(79,.25),(78,.25),(76,.5),(78,.5),(81,.5),(86,1)],bar=1,style='drive',bass=.28,mv=.13,pad=.05)
song(54,58,['F','C','Bb','F'],[(77,.75),(76,.25),(77,.5),(81,.5),(79,1),(74,.5),(76,.5),(77,1)],bar=1,style='march',pad=.045)
for m in (53,65,69,72,77,81): note(m,58,1.7,.06,'saw' if m<66 else 'sq',vib=1)
# --- effects
def boom(t,v=.8,d=1.1): n=int(d*SR); k=np.arange(n)/SR; put(FX,t,np.sin(2*np.pi*np.cumsum(30+75*np.exp(-k*9))/SR)*np.exp(-k*4)+.6*nz(d,40,1400)*np.exp(-k*6),v)
def whoosh(t,v=.3,d=.45): put(FX,t,nz(d,500,5000)*np.sin(np.linspace(0,np.pi,int(d*SR)))**2,v)
def zap(t,v=.35): n=int(.4*SR); k=np.arange(n)/SR; put(FX,t,(np.sign(np.sin(2*np.pi*np.cumsum(1400*np.exp(-k*7)+90)/SR))*.4+nz(.4,1500,9000)*.8)*np.exp(-k*8),v)
def slash(t,v=.4): n=int(.28*SR); k=np.arange(n)/SR; put(FX,t,nz(.28,2500,12000)*np.exp(-k*16),v)
def up(t,ns,v=.16,s=.07):
    for i,m in enumerate(ns): n=int(.25*SR); k=np.arange(n)/SR; put(FX,t+i*s,osc(hz(m),n,'sq',.25)*np.exp(-k*11),v)
def charge(t,d,v=.3,f=60): n=int(d*SR); k=np.arange(n)/SR; put(FX,t,(osc(f*2**(k/d*2.5),n,'saw')*.6+nz(d,200,4000)*.5)*(k/d)**1.3*(.8+.2*np.sin(2*np.pi*24*k)),v)
for t in (.15,.4,.65,.9): whoosh(t-.1,.25); boom(t,.25,.5)
boom(1.3,.9); boom(5.3,.8,2); charge(5.6,2.4,.16); 
# lines: start, text (same as film.js) -> typing blips, one pitch per voice
VOX={'v':38,'n':64,'d':60,'r':67,'f':57,'s':55,'o':50}
for who,t,s,e in [('v',5.7,'A luz do sol agora é minha!',8),('n',8.1,'Só cinco lumes, juntos, podem trazer o dia de volta.',10.5),('r',11.8,'Vai enfrentar o Vazio sozinho?',13.4),('d',13.5,'Sozinho, não. Vem comigo!',14.8),('f',16.65,'Já tava na hora de botar fogo nisso!',18.6),('s',29.45,'Cheguei. Deixa esse comigo.',30.8),('o',33.7,'Eu já servi ao Vazio. Sei como ele cai.',36.3),('v',39.2,'Cinco faíscas... contra a noite?',40.5),('d',44.35,'Sozinho eu não consigo...',45.5),('f',45.93,'E quem disse que você tá sozinho?',47.3),('n',54.6,'E o dia voltou. Porque nenhum lume brilha sozinho.',57.7)]:
    for i in range(0,len(s),2):
        if s[i].isalpha() or s[i]==',':
            n=int(.045*SR); k=np.arange(n)/SR; put(FX,t+.12+i/42,osc(hz(VOX[who]+(ord(s[i])%5)),n,'sq',.5)*np.exp(-k*50),.045)
for i in range(4): slash(10.6+i*.37,.06)
J=(69,74,78,81,86)
zap(14.75,.5); boom(14.75,.6); up(14.95,J); boom(18.1,.9); slash(18.05,.4); charge(17.4,.65,.2); up(18.85,J)
for i in range(7): up(21.3+i*.28,(60+i%2*5,),.07)
for i in range(4): up(23.35+i*.08,(88,),.2,.04)
whoosh(23.7,.5,.8)
up(24.9,(76,),.15); up(25.4,(76,81),.15); zap(25.95,.6); boom(26.0,.5); up(26.6,(76,81),.15); whoosh(26.85,.4); slash(27.1,.6); boom(27.15,.7); charge(28.35,.7,.2); whoosh(28.8,.5); boom(29.1,1); slash(29.1,.4); whoosh(30.85,.5); boom(31.2,1.3,1.8); up(32,J); up(32.3,(74,78,81,86,90,93))
charge(35.8,.75,.25); boom(36.55,1,1.6); up(36.75,J)
for i,t in enumerate((41.05,41.55,42.05,42.55)): whoosh(t-.2,.35); boom(t,.4,.5); [zap,slash,slash,slash][i](t,.35)
charge(42.9,.7,.4); boom(43.6,1.5,2.4); put(FX,43.6,nz(1.5,60,900)*np.exp(-np.arange(int(1.5*SR))/SR*3),.6)
for i in range(16): up(46+i*.09,(74+[0,4,7,12][i%4]+i//4*2,),.08)
boom(47.95,1.4,2); charge(47.6,.75,.35,80); boom(48.3,.35); charge(49.45,.6,.5,110); boom(50.02,1.3,1.5)
n=int(3.2*SR); k=np.arange(n)/SR; put(FX,50.0,(nz(3.2,80,2600)*.55+osc(82+6*np.sin(2*np.pi*17*k),n,'saw')*.4)*np.minimum(1,k*20)*(.6+.4*k/3.2)*np.clip((3.2-k)/.1,0,1),.34)
boom(51.3,1.2,1.2); boom(52.35,1.7,2.6); put(FX,52.4,nz(2.6,40,700)*np.exp(-np.arange(int(2.6*SR))/SR*1.6),.9)
up(54.6,(77,81,84,89),.09); up(57.8,(74,78,81,86,90),.15); up(58.35,(76,),.12)
def echo(x):
    y=x.copy()
    for d,g in((.17,.2),(.31,.13),(.47,.08)): i=int(d*SR); y[i:]+=x[:-i]*g
    return y
FX=echo(FX); env=np.convolve(np.abs(FX),np.ones(2400)/2400,'same') if False else np.abs(FX)
c=np.cumsum(np.r_[0,env]); w=4800; i=np.arange(len(FX)); a=(c[np.minimum(i+w,len(FX))]-c[np.maximum(i-w,0)])/(2*w); duck=1-.55*np.clip(a/.25,0,1)
# --- voices: take, start, semitones, extra tempo. She narrates; he plays every character, each with his own pitch
VO=[('00_2',.45,0,1),('01_1',5.75,-4,.92),('02_0',8.1,0,1),('03_0',11.75,1.6,1),('04_0',13.52,0,1),('05_0',16.62,-1,1.03),('06_0',20.98,0,1),('07_1',29.38,-1.8,1),
    ('08_2',33.62,-2.6,1),('09_0',36.95,0,1),('10_1',39.12,-4,1),('11_0',44.32,0,1),('12_2',45.98,-1,1.03),('13_1',48.33,0,.92),('14_1',54.55,0,1.03)]
VB=np.zeros(len(L)); 
for f,t,st,tm in VO:
    k=2**(st/12); evil=st==-4
    af=f"silenceremove=stop_periods=-1:stop_duration=0.42:stop_threshold=-34dB:stop_silence=0.3,asetrate={int(24000*k)},aresample=48000,atempo={tm/k**(.35 if evil else 1):.4f},highpass=f=75,equalizer=f=3200:t=q:w=1:g=2.5,acompressor=threshold=-20dB:ratio=3:attack=5:release=90"
    if evil: af+=",bass=g=5,aecho=.85:.7:60|110:.35|.22"
    elif f[:2]=='13': af+=",aecho=.85:.7:90|180:.4|.25"
    x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f'vo/t{f}.wav','-af',af,'-ac','1','-ar','48000','-f','f32le','-'],capture_output=True,check=True).stdout,'<f4').astype(float)
    a=np.abs(x); x=x/np.sqrt((x[a>.02]**2).mean())*.17; print(f,'%.2f -> %.2f'%(t,t+len(x)/SR)); put(VB,t,x)
c=np.cumsum(np.r_[0,np.abs(VB)]); w=7200; av=(c[np.minimum(i+w,len(FX))]-c[np.maximum(i-w,0)])/(2*w); vd=1-.68*np.clip(av/.05,0,1); fd=1-.72*np.clip(av/.05,0,1)
bed=np.stack([(echo(L)*duck*.9*vd+FX*fd),(echo(R)*duck*.9*vd+FX*fd)],1)[:N]; bed=np.tanh(bed); bed*=.55/np.abs(bed).max(); X=np.tanh((bed+VB[:N,None]*1.0)*1.25); X[-int(.5*SR):]*=np.linspace(1,0,int(.5*SR))[:,None]
q=np.abs(VB[:N])>.02; print('voz acima da trilha: %.1f dB'%(20*np.log10(np.sqrt((VB[:N][q]**2).mean())/np.sqrt((bed[q]**2).mean()))))
with wave.open('raw.wav','wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((X/np.abs(X).max()*.95*32767).astype('<i2').tobytes())
subprocess.run('ffmpeg -y -loglevel error -i raw.wav -af loudnorm=I=-14:TP=-1.2:LRA=9 -ar 48000 mix.wav && rm raw.wav',shell=True,check=True)
