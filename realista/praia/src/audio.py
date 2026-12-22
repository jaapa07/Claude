# order aerial 4s, palm 3.5s, low 4s, sunset 4s = 15.5
import numpy as np, soundfile as sf
from scipy.signal import butter,sosfilt
SR=48000; D=15.5; N=int(D*SR); t=np.arange(N)/SR; rng=np.random.default_rng(4)
f_=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x); nz=lambda:rng.normal(size=N)
def wave(at,rise,fall,g,pan,br=1.):
    e=np.where(t<at,np.exp(-((t-at)/rise)**2),np.exp(-np.maximum(t-at,0)/fall)); e2=np.where(t<at+.5,np.exp(-((t-at-.5)/(rise*.8))**2),np.exp(-np.maximum(t-at-.5,0)/(fall*1.5)))
    x=lambda:(f_(nz(),60,320)*1.6*e+f_(nz(),320,1600)*.9*e+f_(nz(),1600,8000)*.55*br*e2)*g
    a,b=x(),x(); return np.stack([a*(1-pan)+b*.3,b*(1+pan)+a*.3],1)
x=np.stack([f_(nz(),80,500)*.10+f_(nz(),500,3000)*.035 for _ in 'ab'],1)*(1+.3*np.sin(t*.8))[:,None]
for a in((1.3,.9,1.5,.5,.2,1),(4.6,1.1,1.4,.35,-.35,.8),(6.9,.9,1.2,.3,-.3,.8),(9.2,.8,1.6,.7,.05,1.3),(12.6,1.,1.6,.42,.15,.9),(15.0,.9,1.5,.4,-.1,.9)): x+=wave(*a)
# foam fizz in the low shot, palm rustle
fz=f_(nz()*(rng.random(N)>.985),2500,11000)*np.exp(-((t-10.2)/1.0)**2)*1.1; x+=fz[:,None]
g=np.interp(np.arange(N),np.linspace(0,N,60),rng.random(60)); ru=f_(nz(),2200,7000)*g**2*np.interp(t,[3.7,4.2,7.2,7.8],[0,.16,.16,0]); x+=np.stack([ru*.6,ru],1)
# gulls
for at,f0,g_,p in((2.3,1500,.045,.5),(2.75,1420,.035,.5),(5.6,1650,.035,-.4),(13.4,1450,.03,.6),(13.8,1380,.025,.6)):
    q=np.arange(int(.38*SR))/SR; f=f0*(1+.35*np.sin(np.pi*np.clip(q/.38,0,1))**.7-.25*q/.38); ph=2*np.pi*np.cumsum(f)/SR; y=(np.sin(ph)+.6*np.sin(2*ph)+.35*np.sin(3*ph))*np.sin(np.pi*q/.38)**.6
    for k,d in enumerate((0,.11,.23)): s=int((at+d)*SR); x[s:s+len(y)]+=y[:,None]*np.array([1-p,1+p])*g_*.5**k
x*=np.interp(t,[0,.5,D-.9,D],[0,1,1,0])[:,None]; x=np.tanh(x*1.1/np.percentile(np.abs(x),99.8)*.7); sf.write('sea.wav',x*.88/np.abs(x).max(),SR)
print([round(float(np.sqrt((x[int(a*SR):int((a+1)*SR)]**2).mean())),3) for a in range(15)])
