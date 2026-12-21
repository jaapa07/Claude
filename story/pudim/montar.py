"""montar.py PASTA_DE_QUADROS FPS SAIDA.mp4 : trilha noir + efeitos (tudo sintetizado aqui), vozes, legendas e vídeo final 1080x1920."""
import sys,json,os,glob,subprocess,wave,numpy as np
from PIL import Image,ImageDraw,ImageFont
D,FPS,OUT=sys.argv[1],int(sys.argv[2]),sys.argv[3];SR=48000;D0=1.9;J=json.load(open('falas.json'));F=J['falas'];FIM=J['fim']+D0
for f in F:f['a']+=D0;f['b']+=D0
APAGA=F[10]['b']+.12;N=int(FIM*SR);rng=np.random.default_rng(3)
mus=np.zeros(N);sfx=np.zeros(N);voz=np.zeros(N)
def put(b,x,t,g=1):
    i=int(t*SR);
    if i<0 or i>=N:return
    x=x[:N-i];b[i:i+len(x)]+=x*g
T=lambda d:np.arange(int(d*SR))/SR
def lp(x,k):
    k=max(1,int(k));c=np.cumsum(np.pad(x,(k,0)));return (c[k:]-c[:-k])/k
hz=lambda n:440*2**((n-69)/12)
def baixo(n,d=.5):t=T(d);f=hz(n);return (np.sin(2*np.pi*f*t)+.45*np.sin(4*np.pi*f*t)*np.exp(-t*7)+.2*np.sin(6*np.pi*f*t)*np.exp(-t*14))*np.exp(-t*4.2)*np.minimum(1,t/.004)
def pizz(n,d=.4):t=T(d);f=hz(n);return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(9+5*k))/k for k in(1,2,3,4))*np.minimum(1,t/.002)
def vibra(n,d=1.6):t=T(d);f=hz(n);return (np.sin(2*np.pi*f*t)+.25*np.sin(8*np.pi*f*t)*np.exp(-t*9))*np.exp(-t*2.4)*(1+.25*np.sin(2*np.pi*5.5*t))*np.minimum(1,t/.004)
def prato(d=.09):x=rng.standard_normal(int(d*SR));x=x-lp(x,6);return x*np.exp(-T(d)*45)[:len(x)]
# música: baixo andando em ré menor, pratos escovados, pizzicato e vibrafone. Para no flagra.
bt=60/112;para=F[8]['b']-.2;lin=[38,41,45,44,43,46,41,40,38,45,48,47,46,45,43,40];mel=[(0,62),(1.67,65),(2,69),(3.67,68),(5,67),(6.67,65),(7,64)]
t=1.75;i=0
while t<para:
    put(mus,baixo(lin[i%16]),t,.34);put(mus,prato(),t+bt*.0,.05 if i%2 else .02);put(mus,prato(),t+bt*.67,.03)
    if i%8==0 and i>=0:
        for b,n in mel:
            if t+b*bt<para:put(mus,pizz(n),t+b*bt,.10)
    if i%16==12:
        for n in(62,65,69,76):put(mus,vibra(n),t,.035)
    t+=bt;i+=1
for k,n in enumerate((38,45,53,57,62,64)):put(mus,vibra(n,2.6),APAGA+.55+k*.035,.075)
put(mus,baixo(26,1.6),APAGA+.55,.4)
# efeitos
def clique():t=T(.05);return np.sin(2*np.pi*1900*t)*np.exp(-t*160)+rng.standard_normal(len(t))*np.exp(-t*220)*.7
def zum(d):t=T(d);return np.sign(np.sin(2*np.pi*120*t))*.2*rng.random(len(t))
def nhac(s):
    x=lp(rng.standard_normal(int(.13*SR)),5)*np.exp(-T(.13)*26);return x*3+np.sin(2*np.pi*(150-40*s)*T(.13))*np.exp(-T(.13)*30)*.5
def boing(a=260,b=620,d=.28):t=T(d);return np.sin(2*np.pi*np.cumsum(a+(b-a)*(t/d)**.6+30*np.sin(2*np.pi*26*t))/SR)*np.exp(-t*8)
def vush(d=.3):x=rng.standard_normal(int(d*SR));e=np.sin(np.pi*np.linspace(0,1,len(x)))**2;return (lp(x,10)-lp(x,60))*e*2.5
def ronco(d=1.2):
    t=T(d);e=np.sin(np.pi*t/d)**1.5;f=62+10*np.sin(np.pi*t/d);s=(np.sin(2*np.pi*np.cumsum(f)/SR)>.55)*1.0;return lp(s-s.mean(),50)*e*(1+.5*np.sin(2*np.pi*23*t))
def poc():t=T(.07);return np.sin(2*np.pi*np.cumsum(500+2600*t/.07)/SR)*np.exp(-t*50)
def tique(k):t=T(.03);return np.sin(2*np.pi*(2600 if k%2 else 2100)*t)*np.exp(-t*220)
def sting():
    t=T(1.6);return sum(np.sign(np.sin(2*np.pi*hz(n)*t))*.25+np.sin(2*np.pi*hz(n)*t) for n in(38,44,50,56))*np.exp(-t*2.6)*np.minimum(1,t/.006)
def lamb():t=T(.35);x=rng.standard_normal(len(t));return (lp(x,8)-lp(x,40))*np.sin(np.pi*t/.35)*(.5+.5*np.sin(2*np.pi*17*t))*2.2
def grilo():t=T(.5);return np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*22*t)>0)*np.sin(np.pi*t/.5)
for n,g in((74,.1),(78,.1),(81,.12),(86,.12)):put(sfx,vibra(n,1.2),.06+(n-74)*.018,g)
put(sfx,clique(),.85,.5)
for k in range(4):put(sfx,nhac(k),.93+k*.105,.55)
put(sfx,clique(),1.35,.35);put(sfx,zum(.3),1.35,.35);put(sfx,clique(),1.62,.4)
CUT=[F[1]['a']-.45,F[2]['a']-.35,F[3]['a']-.3,F[4]['a']-.3,F[5]['a']-.35,F[6]['a']-1.15,F[7]['a']-.35,F[8]['a']-.2]
for c in CUT[1:6]:put(sfx,vush(),c-.13,.35)
put(sfx,boing(),F[2]['a']-.05,.18);put(sfx,boing(420,900,.22),F[3]['a']+1.15,.15)
d=F[4]['b']-F[4]['a']
for k in range(int(d*17)):put(sfx,tique(k),F[4]['a']+k/17+rng.uniform(0,.012),.12)
put(sfx,ronco(),F[6]['a']-1.2,.5);put(sfx,poc(),F[6]['a']-.12,.6);put(sfx,boing(300,1100,.3),F[6]['a']-.05,.2)
put(sfx,sting(),F[8]['b']+.22,.17)
fl=F[8]['b']+.25
for k,x in enumerate((.55,1.0,1.45)):put(sfx,tique(k),fl+x,.4)
put(sfx,grilo(),fl+.65,.05);put(sfx,grilo(),fl+1.1,.05);put(sfx,lamb(),fl+1.6,.6)
put(sfx,clique(),APAGA,.8);put(sfx,poc(),APAGA+.92,.12)
for i,f in enumerate(F):
    w=wave.open(f'vo/{i:02}.wav');x=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768;put(voz,x,f['a'],.9)
env=lp(np.abs(voz),SR*.12);env=np.pad(env,(0,N-len(env)))[:N];duck=1-.55*np.clip(env/.08,0,1)
amb=lp(rng.standard_normal(N),90)*.05
rev=np.zeros(N)
for dl,g in((.031,.16),(.047,.12),(.071,.09),(.113,.05)):k=int(dl*SR);rev[k:]+=(voz+sfx*.6+mus*.8)[:-k]*g
mix=np.tanh((voz*1.05+sfx*.8+mus*duck*.95+rev+amb)*1.15);mix[-int(.25*SR):]*=np.linspace(1,0,int(.25*SR))
w=wave.open('mix.wav','w');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*.92*32767).astype(np.int16).tobytes());w.close()
# legendas
W,H=1080,1920;os.makedirs('leg',exist_ok=True);ft=lambda s:ImageFont.truetype('kalam.ttf',s)
COR=dict(gato='#FFFFFF',celular='#8FE6FF',acucar='#FFB3C7',frio='#9CD8FF',chocolate='#FFC890',pao='#FFDC8A')
def quadro(tx,cor,size,cy,nome):
    im=Image.new('RGBA',(W,H));d=ImageDraw.Draw(im);f=ft(size);L=[''];
    for p in tx.split():
        q=(L[-1]+' '+p).strip()
        if d.textlength(q,font=f)>W-150:L.append(p)
        else:L[-1]=q
    y=cy-len(L)*size*1.12/2
    for l in L:d.text((W/2,y+size*.56),l,font=f,fill=cor,anchor='mm',stroke_width=size//8,stroke_fill='#14101c');y+=size*1.12
    im.save(nome)
E=[('leg/t.png',.08,1.75)];quadro('Quem comeu o pudim?','#FFFFFF',148,430,'leg/t.png')
for i,f in enumerate(F):
    # quebra em até 2 trechos, na pausa mais perto do meio
    P=f['t'].split();c=[k+1 for k,p in enumerate(P[:-1]) if p[-1] in '.,!?…'];n=len(f['t']);ped=[P]
    if n>30 and c:k=min(c,key=lambda k:abs(len(' '.join(P[:k]))-n/2));ped=[P[:k],P[k:]]
    a=f['a']
    for j,p in enumerate(ped):
        s=' '.join(p);b=f['b']+.25 if j==len(ped)-1 else a+(f['b']-f['a'])*len(s)/n+.08;nm=f'leg/{i}{j}.png';quadro(s,COR[f['q']],80,1500,nm);E.append((nm,a,b));a=b
q=sorted(glob.glob(D+'/*.png'));cmd=['ffmpeg','-y','-loglevel','error','-framerate',str(FPS),'-pattern_type','glob','-i',D+'/*.png','-i','mix.wav']
for e in E:cmd+=['-loop','1','-t',f'{FIM:.2f}','-i',e[0]]
g=f'[0:v]scale={W}:{H}:flags=lanczos,unsharp=5:5:0.5,fps=24,vignette=PI/6[v0]'
for k,(nm,a,b) in enumerate(E):g+=f";[v{k}][{k+2}:v]overlay=enable='between(t,{a:.3f},{b:.3f})':shortest=0[v{k+1}]"
cmd+=['-filter_complex',g,'-map',f'[v{len(E)}]','-map','1:a','-af','loudnorm=I=-15:TP=-1.5','-ar','48000','-c:v','libx264','-crf','18','-preset','medium','-pix_fmt','yuv420p','-r','24','-c:a','aac','-b:a','192k','-t',f'{FIM:.2f}','-movflags','+faststart',OUT]
subprocess.run(cmd,check=True);print(OUT,len(q),'quadros')
