"""ritmo.py PASTA : música original de 10 s a 120 BPM (5 compassos, em loop) + mapa das batidas -> trilha.wav e notas.js. M = mesa (bumbo), P = palma"""
import numpy as np, sys, json, wave
SR=48000; D=sys.argv[1]; N=10*SR; B=.5; rng=np.random.default_rng(8); L=np.zeros(N); R=np.zeros(N); hz=lambda n:440*2**((n-69)/12)
# batidas contadas a partir de 2,0 s
G=[(0,'M'),(1,'P'),(2,'M'),(3,'P'), (4,'M'),(4.5,'M'),(5,'P'),(6,'M'),(6.5,'M'),(7,'P'), (8,'M'),(8.5,'M'),(9,'P'),(10,'M'),(10.5,'P'),(11,'M'),(11,'P'), (12,'M'),(12,'P')]
NT=[[2+b*B,q] for b,q in G]; open(D+'/notas.js','w').write('window.NOTAS = '+json.dumps(NT)+';')
def put(x,t,v=1,pan=0):
    i=int(round(t*SR)); idx=(i+np.arange(len(x)))%N   # o fim da nota dá a volta: emenda no loop
    np.add.at(L,idx,x*v*(1-max(0,pan))); np.add.at(R,idx,x*v*(1+min(0,pan)))
T=lambda s:np.arange(int(s*SR))/SR
sq=lambda f,t,d=.5:np.where((np.cumsum(np.broadcast_to(f,t.shape))/SR)%1<d,1.,-1.)-(2*d-1)
lp=lambda x,n:np.convolve(x,np.ones(n)/n,'same'); fade=lambda t,s:np.minimum(1,t/.003)*np.minimum(1,(s-t)/.008)
def kick(k=1): t=T(.32); return np.sin(2*np.pi*np.cumsum(46+150*np.exp(-t*34))/SR)*np.exp(-t*10)*k+.25*np.exp(-t*300)*rng.standard_normal(len(t))
def clap(): t=T(.28); n=rng.standard_normal(len(t)); n=n-lp(n,24); e=sum(np.where(t>=a,np.exp(-(t-a)*(120 if a<.02 else 20)),0) for a in(0,.01,.02)); return lp(n,3)*e*.8
def hat(s=.04): t=T(s); n=rng.standard_normal(len(t)); return (n-lp(n,4))*np.exp(-t*(70 if s<.06 else 18))
def nota(m,s,d=.25,dec=5,vib=0): t=T(s); f=hz(m)*(1+vib*np.sin(2*np.pi*6*t)); return lp(sq(f,t,d),3)*np.exp(-t*dec)*fade(t,s)
def baixo(m,s): t=T(s); return (lp(sq(hz(m),t,.5),14)*.7+np.sin(2*np.pi*hz(m)*t))*np.exp(-t*3)*fade(t,s)
AC=[(45,[69,72,76]),(41,[69,72,77]),(48,[67,72,76]),(43,[67,71,74]),(45,[69,72,76])]
MEL=[[0]*16,[76,0,0,81,0,0,79,0,76,0,74,0,72,0,74,0],[79,0,79,0,84,0,0,83,79,0,79,0,76,0,0,74],[74,0,74,0,79,0,0,78,79,0,83,0,86,0,83,0],[88,0,0,0,84,0,81,0,0,0,0,0,76,79,81,83]]
bomba=np.ones(N)
def k(t,v=1):
    put(kick(),t,.95*v); i=int(t*SR); n=int(.2*SR); j=(i+np.arange(n))%N; bomba[j]=np.minimum(bomba[j],.35+.65*np.arange(n)/n)
for t,q in NT: k(t) if q=='M' else put(clap(),t,.62)
for b in range(20):     # chimbal, e contagem no 1º compasso
    t=b*B
    if b>=4: put(hat(),t+.25,.22,.3); 
    if 8<=b<16: put(hat(),t+.125,.09,-.4); put(hat(),t+.375,.09,.4)
    if b<4:
        put(nota([69,69,69,81][b],.12,.5,12),t,.3); 
        if b==0: k(0,.8)
for i in range(16): put(hat(.05),1+i/16,.05+.16*i/16)                      # rufo que sobe até a entrada
t=T(1.0); put(lp(rng.standard_normal(len(t)),5)*(t**2),1.0,.22)
H=[np.zeros(N),np.zeros(N)]; Lb,Rb=L.copy(),R.copy(); L[:]=0; R[:]=0
for c,(b,ch) in enumerate(AC):
    for i in range(8):
        t=c*2+i*.25
        if c or i%2==0: put(baixo(b-(0 if i%4!=3 else -12),.23),t,.34 if c else .2)
    for i in range(16):
        t=c*2+i*.125; put(nota(ch[i%3]+(12 if i%4==3 else 0),.12,.125,18),t,(.05 if c<2 else .085),.6*(-1)**i)
        m=MEL[c][i]
        if m: s=.3; put(nota(m,s,.25,6,.004),t,.2); put(nota(m,s,.25,7),t+.1875,.055,.7); 
        if m and 2<=c<4: put(nota(m-12,s,.5,7),t,.07,-.5)
L[:]=L*bomba+Lb; R[:]=R*bomba+Rb
x=np.stack([L,R],1); x=np.tanh(x*1.25); x=x/np.abs(x).max()*.89
with wave.open(D+'/trilha.wav','wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x*32767).astype('<i2').tobytes())
print(len(NT),'batidas')
