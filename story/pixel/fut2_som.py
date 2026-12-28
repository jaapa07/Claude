"""fut_som.py PASTA : 10 s de som original: torcida, apito, chutes, trave, grilo e batucada 8-bit -> trilha.wav"""
import numpy as np,sys,wave
SR=48000;N=10*SR;o=np.zeros(N);rng=np.random.default_rng(4);T=lambda s:np.arange(int(s*SR))/SR
K=dict(salto=2.15,bate=3.05,voa=3.3,gol=5.45,corre=6.6,quieto=7.75,grito=9.0)
def put(x,t,v=1): i=int(t*SR);n=max(0,min(len(x),N-i));o[i:i+n]+=x[:n]*v
def band(x,a,b): f=np.fft.rfft(x);w=np.fft.rfftfreq(len(x),1/SR);f[(w<a)|(w>b)]=0;return np.fft.irfft(f,len(x))
sq=lambda f,t,d=.5:np.where((np.cumsum(np.broadcast_to(f,t.shape))/SR)%1<d,1.,-1.)-(2*d-1); hz=lambda n:440*2**((n-69)/12)
# torcida: ruído com formantes de "ô", volume por trecho
n=rng.standard_normal(N);c=band(n,250,900)+.55*band(n,900,2600);c/=c.std();t=np.arange(N)/SR
ev=np.interp(t,[0,1.6,2.15,2.9,3.04,3.05,3.3,3.4,5.3,5.44,5.5,6.8,7.7,7.78,8.99,9.02,10],[.07,.06,.03,.015,0,0,.05,.12,.26,.16,.55,.45,.34,0,0,.6,.55]);o+=c*ev*(1+.25*np.sin(2*np.pi*3.1*t))*.42
def grito(t0,s,v):
    t=T(s)
    for j in range(9): f=rng.uniform(190,420)*(1+.12*np.minimum(1,t/.15))*(1+.012*np.sin(2*np.pi*rng.uniform(4,7)*t)); put(band(sq(f,t,.3),350,1500)*np.minimum(1,t/.05)*np.minimum(1,(s-t)/.25),t0+rng.uniform(0,.06),v)
grito(K['gol'],1.15,.075);grito(K['grito'],.98,.085)
kick=lambda:(lambda t:np.sin(2*np.pi*np.cumsum(48+160*np.exp(-t*35))/SR)*np.exp(-t*10))(T(.3)); hat=lambda s=.04:(lambda t:band(rng.standard_normal(len(t)),6000,16000)*np.exp(-t*70))(T(s)); cx=lambda:(lambda t:band(rng.standard_normal(len(t)),900,7000)*np.exp(-t*22))(T(.2))
def nota(m,s,d=.25,k=6): t=T(s);return np.convolve(sq(hz(m),t,d),np.ones(3)/3,'same')*np.exp(-t*k)*np.minimum(1,(s-t)/.01)
B=60/132/2; mel=[69,0,72,69,0,74,0,72,69,0,67,69,0,64,67,0]; bx=[45,45,41,43]
def groove(a,b,v,lead=1,dens=1):
    k=0
    while a+k*B<b-.05:
        x=a+k*B
        if k%8 in(0,3,6): put(kick(),x,.5*v)
        if k%8==4: put(cx(),x,.28*v)
        if dens: put(hat(),x,.1*v);put(hat(),x+B/2,.06*v)
        put(nota(bx[(k//8)%4]-(0),B*.9,.5,5),x,.17*v)
        if lead and mel[k%16]: put(nota(mel[k%16]+(12 if lead>1 else 0),.2),x,.11*v)
        k+=1
groove(K['voa'],K['gol']-.1,.95,2);groove(K['gol'],K['quieto'],1.1,2);groove(K['grito'],10,1.1,2)
for x,v in[(.3,.4),(.5,.25),(1.1,.45),(1.3,.28),(1.8,.5),(2.0,.32),(2.4,.6),(2.58,.4),(2.78,.7),(2.92,.5)]: put(kick(),x,v)      # coração
t=T(3.0);put((np.sin(2*np.pi*55*t)+.6*np.sin(2*np.pi*82.4*t)+.3*np.sin(2*np.pi*110.6*t))*np.minimum(1,t/.8)*np.minimum(1,(3-t)/.04),0,.13)      # tensão
for i,m in enumerate((69,72,76,81,76,72)): put(nota(m,.5,.25,4),.3+i*.3,.05)
t=T(.8);put(band(rng.standard_normal(len(t)),300,6000)*(t/.8)**3,K['bate']-.8,.3)                       # ar sugando até o chute
t=T(.4);put(band(rng.standard_normal(len(t)),400,3000)*np.sin(np.pi*t/.4),K['salto'],.12)
def chute(x,v): put(kick(),x,v);put(cx(),x,.6*v);t=T(.5);put(np.sin(2*np.pi*np.cumsum(30+90*np.exp(-t*9))/SR)*np.exp(-t*5),x,.8*v)
chute(K['bate'],1.4)
t=T(2.0);put(band(rng.standard_normal(len(t)),700,5000)*(.4+.6*np.abs(np.sin(2*np.pi*4.5*t)))*np.minimum(1,t/.05)*np.minimum(1,(2-t)/.3),K['voa'],.09)      # bola cortando o ar
t=T(1.0);put(band(rng.standard_normal(len(t)),1500,8000)*np.exp(-t*6),K['gol'],.34);put(kick(),K['gol'],1.1)
for x in(8.05,8.35,8.7):
    for j in range(4): t=T(.035);put(np.sin(2*np.pi*4300*t)*np.sin(np.pi*t/.035),x+j*.05,.3)
put(kick(),K['grito'],1.1);x=np.tanh(o*1.3);x=x/np.abs(x).max()*.89
with wave.open(sys.argv[1]+'/trilha.wav','wb') as f: f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((x*32767).astype('<i2').tobytes())
