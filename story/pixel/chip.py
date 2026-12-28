"""chip.py PASTA TOTAL : trilha 8-bit (duas ondas quadradas, triângulo e ruído) -> fx/music.wav, e os efeitos de videogame -> fx/<nome>.wav. Tudo feito aqui, música original.
PASTA/music.json = [{"at": 0 | "palavra@linha(+/-s)", "mood": "vila|heroi|aviso|corrida|chefe|triste|vazio|titulo|silence"}]"""
import json,os,re,sys,wave
import numpy as np
SR=48000; part,TOTAL=sys.argv[1],float(sys.argv[2]); N=int(TOTAL*SR); rng=np.random.default_rng(5)
T=json.loads(re.sub(r"^\s*window\.TIMING\s*=\s*|;\s*$","",open(part+"/timing.js",encoding="utf-8").read().strip())); cues=json.load(open(part+"/music.json",encoding="utf-8"))
bare=lambda s:re.sub(r"[^\w]","",s.lower()); hz=lambda n:440*2**((n-69)/12)
def when(a):
    if isinstance(a,(int,float)): return float(a)
    m=re.match(r"([^@]+)@(\d+)\s*([+-][\d.]+)?$",a)
    for w in T["lines"][int(m[2])]["words"]:
        if bare(w["w"])==bare(m[1]): return w["s"]+float(m[3] or 0)
    sys.exit("chip: "+a)
def sq(f,n,duty=.5):
    ph=np.cumsum(np.broadcast_to(f,(n,)))/SR%1; s=np.where(ph<duty,1.,-1.); return np.convolve(s-(2*duty-1),np.ones(4)/4,"same")
def tri(f,n): ph=np.cumsum(np.broadcast_to(f,(n,)))/SR%1; return np.round((4*np.abs(ph-.5)-1)*8)/8
def ruido(n,p): return np.repeat(rng.choice([-1.,1.],n//p+1),p)[:n]
def e(n,d): t=np.arange(n)/SR; return np.minimum(1,t/.002)*np.exp(-t/d)*np.minimum(1,(n-np.arange(n))/(.004*SR))
# melodias em 16 ou 32 passos (0 = pausa), baixo e acorde por compasso
M={
'vila':(138,[76,0,79,0,81,79,76,0,74,0,76,72,0,0,67,0,69,0,72,0,74,72,69,0,71,0,74,79,0,0,0,0],[48,45,41,43],'maj','pop'),
'heroi':(150,[67,67,67,72,0,0,76,0,74,72,74,79,0,0,79,0,81,0,79,77,76,0,77,0,79,0,84,0,0,0,0,0],[48,53,48,43],'maj','marcha'),
'aviso':(120,[69,0,70,0,69,0,70,0,68,0,69,0,68,0,69,0],[33,33,32,32],'min','surdo'),
'corrida':(168,[76,0,76,79,0,76,83,0,81,79,0,76,74,0,76,0,72,0,72,76,0,79,81,0,83,81,79,78,79,0,83,0],[40,43,45,47],'min','rapido'),
'chefe':(176,[64,64,76,64,64,75,64,64,74,64,64,72,71,0,70,0,64,64,76,64,64,79,64,64,78,64,77,64,76,75,74,73],[40,40,43,42],'min','rapido'),
'triste':(76,[76,0,0,72,0,0,69,0,74,0,0,71,0,0,67,0,72,0,0,69,0,0,65,0,71,0,68,0,64,0,0,0],[45,43,41,40],'min',''),
'vazio':(66,[69,0,0,0,68,0,0,0,69,0,0,0,63,0,0,0],[33,32,33,27],'',''),
'titulo':(160,[60,64,67,72,76,79,84,0,83,79,84,0,0,0,0,0],[48,43,48,48],'maj','marcha')}
def nota(b,x,s):
    i=int(x*SR); n=min(len(s),len(b)-i)
    if n>0 and i>=0: b[i:i+n]+=s[:n]
def trecho(mood,a,b):
    n=int((b-a)*SR); o=np.zeros(n); bpm,mel,bx,ac,bat=M[mood]; st=60/bpm/2; k=0
    while k*st<b-a:
        x=k*st; m=mel[k%len(mel)]; B=bx[(k//8)%len(bx)]; L=int(st*SR)
        if m:
            q=1
            while mel[(k+q)%len(mel)]==0 and q<4: q+=1
            l=int(L*q*.95); f=hz(m)*(1+.006*np.sin(2*np.pi*6*np.arange(l)/SR)*np.minimum(1,np.arange(l)/(.15*SR))); nota(o,x,.17*sq(f,l,.25)*e(l,st*q*.7)); nota(o,x+st*1.5,.05*sq(f,l,.25)*e(l,st*q*.5))
        if ac: 
            c=[0,4 if ac=='maj' else 3,7,12]
            if ac=='maj' and (B%12) in (9,4,2): c[1]=3
            for j in range(4): l=L//4; nota(o,x+j*st/4,.05*sq(hz(B+24+c[j]),l,.5)*e(l,.05))
        l=int(L*.9); nota(o,x,.34*tri(hz(B if mood in('triste','vazio') else B+(12 if k%2 else 0)),l)*e(l,.5))
        if bat:
            if k%4==0 or (bat=='rapido' and k%2==0): l=int(.12*SR); t=np.arange(l)/SR; nota(o,x,.42*tri(45+160*np.exp(-t*40),l)*e(l,.05))
            if k%4==2 and bat!='surdo': l=int(.1*SR); nota(o,x,.13*ruido(l,5)*e(l,.035))
            if bat in('pop','rapido'): l=int(.03*SR); nota(o,x+st/2,.05*ruido(l,2)*e(l,.01))
            if bat=='marcha' and k%8>5: l=int(.05*SR); nota(o,x,.1*ruido(l,4)*e(l,.02)); nota(o,x+st/2,.08*ruido(l,4)*e(l,.02))
        k+=1
    f=min(n//2,int(.03*SR))
    if f: o[:f]*=np.linspace(0,1,f); o[-f:]*=np.linspace(1,0,f)
    return o
out=np.zeros(N); pts=sorted((when(c["at"]),c["mood"]) for c in cues)+[(TOTAL,"")]
for (a,m),(b,_) in zip(pts,pts[1:]):
    if m!='silence' and b>a: nota(out,a,trecho(m,a,b))
d=np.ones(N)
for l in T["lines"]: d[int(max(0,l["start"]-.1)*SR):int(min(TOTAL,l["end"]+.12)*SR)]=float(os.environ.get('DUCK','.42'))
w=int(.12*SR); c=np.cumsum(np.concatenate([np.full(w//2,d[0]),d,np.full(w-w//2,d[-1])])); out*=(c[w:]-c[:-w])[:N]/w
def grava(nm,x,pk=.8):
    x=x/max(1e-6,np.abs(x).max())*pk; os.makedirs(part+"/fx",exist_ok=True)
    with wave.open(f"{part}/fx/{nm}.wav","wb") as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x*32767).astype(np.int16).tobytes())
grava("music",out)
def sw(a,b,s,duty=.5,d=9): n=int(s*SR); return sq(a*(b/a)**(np.arange(n)/n),n,duty)*e(n,d)
def arp(ns,s,duty=.25,fim=.3): return np.concatenate([sq(hz(m),int((s if i<len(ns)-1 else fim)*SR),duty)*e(int((s if i<len(ns)-1 else fim)*SR),.2) for i,m in enumerate(ns)])
def expl(s,p=14,d=.25): n=int(s*SR); return ruido(n,p)*e(n,d)+.8*tri(np.linspace(160,35,n),n)*e(n,d)
FX={'pulo':sw(260,900,.2,.5,.15),'moeda':arp([83,88],.07,.5,.35),'dano':sw(700,90,.3,.25,.2)+.5*ruido(int(.3*SR),8)*e(int(.3*SR),.1),'seleciona':arp([72,79],.05,.25,.08),'start':arp([60,64,67,72,76,79,84],.055,.25,.6),'explode':expl(.9),'cai':sw(1300,110,.9,.25),'morre':arp([72,71,70,69,64,60,55,48],.11,.5,.7),'vence':arp([67,72,76,79,0+76,79,84],.09,.25,.8),'pisa':sw(420,120,.14,.5,.08),'tic':sw(1500,1500,.04,.5,.015),'pronto':arp([79,79,84],.09,.5,.4),
'rebobina':np.concatenate([sw(500+300*(i%3),1500+200*(i%4),.06,.125,.05) for i in range(20)]),'alarme':np.concatenate([sw(620,620,.16,.5),sw(465,465,.16,.5)]*3),'treme':ruido(int(1.2*SR),40)*np.sin(np.linspace(0,np.pi,int(1.2*SR))),'fogo':ruido(int(.45*SR),10)*np.sin(np.linspace(0,np.pi,int(.45*SR))),'quebra':expl(.6,4,.12)+np.pad(arp([96,91,87,80],.04,.125,.2),(0,int(.6*SR)))[:int(.6*SR)],'esquece':arp([76,75,74,73,72,68,64],.13,.5,.9),
'chuva':np.sum([np.pad(sw(1100-60*(i%5),130,.3,.25,.2),(int(i*.115*SR),int((18-i)*.115*SR))) for i in range(19)],0)}
for k,x in FX.items(): grava(k,x)
print("chip",TOTAL,"s",len(cues),"climas")
