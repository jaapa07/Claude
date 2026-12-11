import numpy as np, soundfile as sf
SR=48000; T=15.0; n=int(SR*T); t=np.arange(n)/SR; rng=np.random.default_rng(7)
mus=np.zeros(n)
# drone grave com leve pulsação
drone=(0.5*np.sin(2*np.pi*55*t)+0.3*np.sin(2*np.pi*82.4*t)+0.15*np.sin(2*np.pi*110*t))*(0.75+0.25*np.sin(2*np.pi*0.5*t))
env=np.clip(t/1.5,0,1)*np.clip((12.8-t)/0.3,0,1); mus+=0.16*drone*env
def hit(at,g=1.0,f=48):
    i=int(at*SR); L=int(1.4*SR); tt=np.arange(L)/SR
    s=np.sin(2*np.pi*f*tt*(1+0.6*np.exp(-tt*18)))*np.exp(-tt*3.2)+0.35*rng.standard_normal(L)*np.exp(-tt*28)
    e=min(n,i+L); mus[i:e]+=g*0.55*s[:e-i]
for a in [0.0,2.6,4.6,6.4,9.2,10.8]: hit(a,0.8 if a else 1.0)
# pulso tenso (taiko) acelerando até o cartão final
for k,a in enumerate(np.concatenate([np.arange(6.4,9.2,0.7),np.arange(9.2,12.6,0.35)])): hit(a,0.35+0.03*k,70)
# subida de ruído antes do cartão
i0,i1=int(11.2*SR),int(12.8*SR); L=i1-i0; tt=np.linspace(0,1,L)
mus[i0:i1]+=0.25*rng.standard_normal(L)*tt**2*np.sin(np.pi*tt*0.5)
hit(12.8,1.4,40)
# acorde final sustentado
tt=t-12.8; m=tt>0; chord=sum(np.sin(2*np.pi*f*t) for f in (110,164.8,220,277.2))/4
mus+=m*0.18*chord*np.exp(-np.clip(tt,0,None)*0.6)*np.clip(tt/0.05,0,1)
mus*=np.clip((T-t)/0.6,0,1)
voz=np.zeros(n)
for name,at in [('n1',0.12),('n2',3.0),('n3',4.85),('n4',6.85),('n5',9.35),('n6',13.0)]:
    a,sr=sf.read(name+'.wav'); a=a if a.ndim==1 else a.mean(1)
    a=np.interp(np.arange(int(len(a)*SR/sr))*sr/SR,np.arange(len(a)),a); a=a/np.max(np.abs(a))*0.9
    i=int(at*SR); e=min(n,i+len(a)); voz[i:e]+=a[:e-i]
    print(name,at,round(len(a)/SR,2),'fim',round(at+len(a)/SR,2))
# ducking da música sob a voz
venv=np.convolve(np.abs(voz),np.ones(4800)/4800,'same'); duck=1-0.55*np.clip(venv*6,0,1)
out=mus*duck+voz*0.95; out=out/np.max(np.abs(out))*0.95
sf.write('trailer_audio.wav',np.stack([out,out],1),SR)
