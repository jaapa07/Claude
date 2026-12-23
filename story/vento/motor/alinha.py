"""alinha.py EP [--ver]: repairs lines whose word times collapsed (3+ words within 60 ms).
Each sentence of such a line is laid on its own stretch of voice (split at the longest silences), words by length."""
import json,re,sys,wave,numpy as np
ep=sys.argv[1]; ver='--ver' in sys.argv; p=ep+'/timing.js'; raw=open(p).read()
m=re.match(r'^(\s*window\.TIMING\s*=\s*)(.*?)(;?\s*)$',raw,re.S); d=json.loads(m[2])
W=wave.open(ep+'/narration.wav'); sr=W.getframerate(); x=np.frombuffer(W.readframes(W.getnframes()),np.int16).astype(float)
if W.getnchannels()>1: x=x.reshape(-1,W.getnchannels()).mean(1)
h=sr//100; e=np.sqrt(np.mean(x[:len(x)//h*h].reshape(-1,h)**2,1)); L=d['lines']; k=next(k for k in ('s','start','t') if k in L[0]['words'][0]); fim=next((k for k in ('e','end') if k in L[0]['words'][0]),None)
for i,l in enumerate(L):
    w=l['words']; t=[a[k] for a in w]
    if not any(t[j+2]-t[j]<.06 for j in range(len(t)-2)): continue
    a=int(l['start']*100); b=int((L[i+1]['start'] if i+1<len(L) else d['voice_end']+.3)*100); E=e[a:b]; on=np.where(E>max(E)*.04)[0]; a,b=a+on[0],a+on[-1]+1; E=e[a:b]<max(E)*.04
    txt=re.sub(r':\w+\*?','',l['text'].replace('*','')); fr=[re.findall(r"\w[\w'’-]*",s) for s in re.split(r'(?<=[.!?…])\s+',txt)]; fr=[f for f in fr if f]
    if sum(map(len,fr))!=len(w): print('MANUAL',ep,i,l['text']); continue
    gaps=[];j=0
    while j<len(E):
        if E[j]:
            q=j
            while q<len(E) and E[q]: q+=1
            gaps.append((q-j,a+j,a+q)); j=q
        else: j+=1
    g=sorted(sorted(gaps,reverse=True)[:len(fr)-1],key=lambda z:z[1])
    if len(g)<len(fr)-1: print('MANUAL',ep,i,l['text']); continue
    st=[a]+[z[2] for z in g]; en=[z[1] for z in g]+[b]; n=0
    for f,s,z in zip(fr,st,en):
        c=np.array([len(y)+1.5 for y in f]); u=np.r_[0,np.cumsum(c)/c.sum()]
        for y in range(len(f)):
            w[n][k]=round((s+(z-s)*u[y])/100,3)
            if fim: w[n][fim]=round((s+(z-s)*u[y+1])/100,3)
            n+=1
    print('CONSERTADA',ep,i,[(y['w'],y[k]) for y in w])
if not ver: open(p,'w').write(m[1]+json.dumps(d,ensure_ascii=False)+m[3])
