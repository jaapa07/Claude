"""som.py planeta|lua|domino PASTA FPS SAIDA.mp4 [fps_final]: trilha e efeitos sintetizados + montagem 1080x1920."""
import sys,json,subprocess,wave,os,numpy as np
Q,D,FPS,OUT=sys.argv[1],sys.argv[2],sys.argv[3],sys.argv[4];SR=48000;N=10*SR;rng=np.random.default_rng(2);M=np.zeros(N);FX=np.zeros(N)
T=lambda d:np.arange(int(d*SR))/SR
hz=lambda n:440*2**((n-69)/12)
def put(b,x,t,g=1,loop=False):
    i=int(t*SR)
    if i<0:x=x[-i:];i=0
    if i>=N:return
    y=x[:N-i];b[i:i+len(y)]+=y*g
    if loop and len(x)>N-i:r=x[N-i:][:N];b[:len(r)]+=r*g
def lp(x,k):k=max(1,int(k));c=np.cumsum(np.pad(x,(k,0)));return (c[k:]-c[:-k])/k
def sino(n,d=1.6):t=T(d);f=hz(n);return (np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*3.01*t)*np.exp(-t*8)+.15*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*16))*np.exp(-t*3)*np.minimum(1,t/.003)
def pluck(n,d=.6):t=T(d);f=hz(n);return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(5+4*k))/k for k in range(1,6))*np.minimum(1,t/.002)
def pad(ns,d):
    t=T(d);e=np.minimum(1,t/(d*.3))*np.minimum(1,(d-t)/(d*.3));return sum(np.sin(2*np.pi*hz(n)*(1+dt)*t+p)+.3*np.sin(4*np.pi*hz(n)*(1-dt)*t) for n in ns for dt,p in((.0015,0),(-.0017,1.3)))*e/len(ns)
def noise(d,a,b=0):x=rng.standard_normal(int(d*SR));return lp(x,a)-(lp(x,b) if b else 0)
def boing(a,b,d=.28):t=T(d);return np.sin(2*np.pi*np.cumsum(a+(b-a)*(t/d)**.6+25*np.sin(2*np.pi*24*t))/SR)*np.exp(-t*8)
def poc(a=500,b=3000,d=.07):t=T(d);return np.sin(2*np.pi*np.cumsum(a+(b-a)*t/d)/SR)*np.exp(-t*45)
def bumbo(g=1):t=T(.3);return np.sin(2*np.pi*np.cumsum(45+90*np.exp(-t*30))/SR)*np.exp(-t*11)
def au():
    t=T(.13);f=420+380*np.sin(np.pi*t/.13);s=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR));return lp(s,14)*np.sin(np.pi*t/.13)**.6
if Q=='planeta':      # 16 tempos de 0,625 s: a música também fecha o loop
    b=.625;ac=[(60,64,67,72),(57,60,64,69),(65,69,72,77),(67,71,74,79)]
    for k in range(16):
        c=ac[k//4];put(M,pluck(c[0]-12,.9),k*b,.30,True);put(M,pluck(c[1+k%3],.5),k*b+b/2,.13,True)
        for s in(0,.5):put(FX,noise(.05,3)*np.exp(-T(.05)*70),k*b+s*b,.05)
    for k,n in enumerate((79,76,72,76,77,76,74,72,76,72,69,72,74,77,76,0,77,81,79,77,76,72,74,76,79,83,81,79,74,79,83,86)):
        if n:put(M,sino(n,1.2),k*b/2,.10,True)
    t=T(10);FX+=lp(np.sign(np.sin(2*np.pi*np.cumsum(58+3*np.sin(2*np.pi*.3*t))/SR)),60)*.05
    for x in(.5,.78,1.7,2.6,2.85,3.35,9.55):put(FX,au(),x,.22)
    put(FX,boing(280,760),3.6,.16);put(FX,bumbo(),4.28,.3);put(FX,boing(600,300),8.75,.12)
    for x in(.0,.16):put(FX,(np.sign(np.sin(2*np.pi*415*T(.13)))+np.sign(np.sin(2*np.pi*523*T(.13))))*np.sin(np.pi*T(.13)/.13)**.3,2.0+x*1.1,.045)
    n_=noise(10,4)*0
    for k in range(9):put(FX,np.sin(2*np.pi*4300*T(.35))*(np.sin(2*np.pi*24*T(.35))>0)*np.sin(np.pi*T(.35)/.35),4.9+k*.42,.018)
elif Q=='lua':
    com=5.98
    for k,c in enumerate(((50,57,62,66),(47,54,62,66),(43,55,59,66))):put(M,pad(c,3.4),k*2.0-.2,.16)
    put(M,pad((45,57,61,64,71),2.2),5.7,.12);put(M,pad((50,57,62,66,69),3.6),7.0,.17)
    for k,n in enumerate((78,81,86,85,81,78,74,78,83,81,78,76,74,0,0)):
        if n:put(M,sino(n,2),.2+k*.42,.085)
    for k in range(5):put(FX,poc(700,1500,.05),2.05+k*.26,.22)
    for k in range(12):put(FX,noise(.02,2)*np.exp(-T(.02)*200),3.3+k*.055,.35)
    for k,n in enumerate((74,78,81,86,90)):put(FX,sino(n,1.4),4.0+k*.07,.12)
    t=T(1.5);put(FX,np.sin(2*np.pi*np.cumsum(170+120*np.sin(np.pi*t/1.5)+6*np.sin(2*np.pi*5*t))/SR)*np.sin(np.pi*t/1.5)**1.5,4.9,.3);put(FX,noise(.9,18,200)*np.sin(np.pi*T(.9)/.9)**2,com-1.05,1.6)
    put(FX,bumbo(),com,.9);put(FX,poc(900,200,.12),com,.5);put(FX,noise(1.1,25,300)*np.exp(-T(1.1)*3.5),com+1.0,2.2);put(FX,boing(700,220,.6),com+.12,.10)
    for k,n in enumerate((66,65,64,57)):put(M,pluck(n,.8 if k<3 else 1.4),7.75+k*.3,.26)
else:
    F=json.load(open('fisica.json'));n=len(F[0]);tq=[next((i/24 for i,f in enumerate(F) if abs(f[k][2]-.5)>.012),None) for k in range(n)]
    esc=[0,2,4,7,9]
    for k,x in enumerate(tq):
        if x is None:continue
        nt=60+12*(k//5)//2*1+esc[k%5] if False else 57+esc[k%5]+12*((k//5)%3);put(FX,noise(.03,2)*np.exp(-T(.03)*150),x,.5);put(FX,sino(nt,.7),x,.12)
    FI=next(i/24 for i,f in enumerate(F) if f[n-1][2]<.47);T1=FI+.05;T2=T1+2.75;H=T2+.60
    put(FX,bumbo(),T1,.5);t=T(1.7);put(FX,lp(np.sign(np.sin(2*np.pi*np.cumsum(70+35*np.sin(np.pi*t/1.7))/SR)),70)*np.sin(np.pi*t/1.7)*(.6+.4*np.sin(2*np.pi*13*t)),T1,.3)
    for k in range(18):put(M,pluck(74 if k%2 else 75,.12),T1+.1+k*.085,.05+.004*k)
    put(FX,noise(.6,30,400)*np.sin(np.pi*T(.6)/.6),T1+1.85,1.3)
    for k,n_ in enumerate((72,76,79)):put(M,sino(n_,.8),T1+1.9+k*.12,.13)
    t=T(.55);put(FX,np.sin(2*np.pi*np.cumsum(1300-900*t/.55)/SR)*np.minimum(1,t/.05),T2+.03,.13)
    put(FX,bumbo(),H,1.1);put(FX,noise(.25,8,80)*np.exp(-T(.25)*16),H,2.2);put(FX,poc(300,1400,.12),H+.2,.5);t=T(H*0+max(.4,9.9-H-.2));put(FX,noise(len(t)/SR,2)[:len(t)]*(.5+.5*rng.random(len(t)))*np.exp(-t*.5),H+.15,.045)
    for k,(d_,n_) in enumerate(((0,67),(.17,62),(.29,62),(.46,64),(.7,62),(1.04,66),(1.2,67))):put(M,pluck(n_,.5),H+.62+d_,.26)
X=M+FX
for dl,g in((.037,.2),(.061,.15),(.097,.11),(.151,.07)):k=int(dl*SR);X=X+np.roll(X,k)*g if Q=='planeta' else X+np.pad(X,(k,0))[:N]*g
X=np.tanh(X/np.abs(X).max()*1.5)*.85
if Q!='planeta':X[-SR//3:]*=np.linspace(1,0,SR//3)
w=wave.open(f'{Q}.wav','w');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((X*32767).astype(np.int16).tobytes());w.close()
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate',FPS,'-pattern_type','glob','-i',D+'/*.png','-i',f'{Q}.wav','-vf','scale=1080:1920:flags=lanczos,unsharp=5:5:0.5,fps=24','-af','loudnorm=I=-15:TP=-1.5','-ar','48000','-c:v','libx264','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-t','10','-movflags','+faststart',OUT],check=True);print(OUT)
