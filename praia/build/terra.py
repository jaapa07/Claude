"""Terreno da enseada: relevo, máscaras e posições. uso: python terra.py <web/data> [previa.png]
Eixos do three: x ao longo da praia, z para o mar, y para cima. 0,5 m por texel."""
import sys,json,math,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter,zoom
D=sys.argv[1]; X0,Z0,W,H,N,M=-320,-220,640,480,1280,960; rng=np.random.default_rng(5); r=rng.random
x=X0+(np.arange(N)+.5)*W/N; z=Z0+(np.arange(M)+.5)*H/M; gx,gz=np.meshgrid(x,z); ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def nz(s,seed):   # ruído suave com células de s metros
    q=np.random.default_rng(seed).random((int(H/s)+4,int(W/s)+4)); f=(M/(H/s),N/(W/s)); return zoom(q,f,order=3)[:M,:N]*2-1
fb=lambda s,k,seed:sum(nz(s/2**i,seed+i)*.5**i for i in range(k))
zs=lambda v:62*(-9*np.log(np.exp(-np.abs(v)/9)+np.exp(-180/9))/190)**2.4                      # linha d'água (igual no shader)
Dd=gz-zs(gx)                                             # distância mar adentro
sea=np.where(Dd<27,-.056*Dd,np.where(Dd<52,-1.512-.012*(Dd-27),-1.812-.036*(Dd-52))); sea=np.maximum(sea,-9)
L=-Dd; beach=np.where(L<30,.055*L,1.65+.012*(L-30)); dune=1.9*np.exp(-((L-50-4*nz(40,3))/9)**2)*(.75+.45*nz(22,4)); flat=.9*ss(56,80,L)
base=np.where(Dd>0,sea,beach+dune+flat); base+=np.where(L>4,1,0)*ss(4,26,L)*(.05*nz(7,8)+.025*nz(2.5,9))
n1=fb(90,5,20); back=96*np.exp(-((gz+190+18*nz(120,31))/66)**2)*(.78+.42*n1)
head=0
for s,h,zt in((-1,58,165),(1,46,120)):
    c=s*(236-10*np.sin(gz*.021)); head=np.maximum(head,h*np.exp(-((gx-c)/(44+.06*gz))**2)*(1-ss(zt-105,zt,gz))*(.80+.36*fb(60,5,40+s)))
hill=np.maximum(back,head)+.35*np.minimum(back,head)-7; k=1.7; h=np.logaddexp(base/k,hill/k)*k-k*np.log1p(np.exp(-np.abs(base-hill)/k))*0
h=np.where(hill<base-9,base,h); gy,gxx=np.gradient(gaussian_filter(h,1.2),W/N); sl=np.hypot(gy,gxx)
hillk=ss(-4,3,hill-base); costa=hillk*ss(12,4.5,h+3*nz(14,60))*ss(-52,-34,Dd+6*nz(20,61)); h+=costa*(1.1*np.abs(fb(9,4,70))+.5*nz(3,75))          # costão irregular
rock=np.clip(costa*1.2+hillk*ss(1.9,2.6,sl)*ss(.1,.5,nz(26,90)),0,1); veg=np.clip(np.maximum(ss(44,52,L+5*nz(12,81)),hillk*ss(7,10,h))*(1-rock),0,1); ao=np.clip(1-.055*(gaussian_filter(h,9)-h),.45,1); ao*=1-.45*ss(.4,1,hillk*ss(6,14,h))
q=np.clip((h+10)/130,0,1); (q*65535).astype('<u2').tofile(D+'/relevo.bin'); Image.fromarray((np.dstack([veg,rock,ao])*255).astype('u1')).save(D+'/mascara.webp',quality=92,method=5); print('altura',h.min(),h.max(),'rocha',rock.mean(),'mata',veg.mean())
def at(a,px,pz): return float(a[min(M-1,max(0,int((pz-Z0)/H*M))),min(N-1,max(0,int((px-X0)/W*N)))])
I={k:[] for k in('copa','copaL','tree','palm','bush','grass','banana','rochaG','rochaP','umbrella','chair','towel')}; P=lambda v:[round(float(a),2) for a in v]
def esp(n,cond,esc,dst,tries=60000,lim=(-315,315,-215,170)):   # pontos espaçados
    g={};o=[]
    for _ in range(tries):
        if len(o)>=n: break
        a,b=lim[0]+(lim[1]-lim[0])*r(),lim[2]+(lim[3]-lim[2])*r()
        if not cond(a,b): continue
        e=esc(); d=dst*e; c=(int(a//3),int(b//3)); R_=int(d//3)+1
        if any((a-u)**2+(b-w)**2<d*d for i in range(-R_,R_+1) for j in range(-R_,R_+1) for u,w in g.get((c[0]+i,c[1]+j),())): continue
        g.setdefault(c,[]).append((a,b)); o.append((a,b,e))
    return o
mata=lambda a,b:at(hillk,a,b)>.6 and at(rock,a,b)<.35 and at(h,a,b)>4
for a,b,e in esp(9500,mata,lambda:2.4+2.7*r()**1.5,.56,230000): I['copa' if b-zs(a)>-112 and abs(a)<222 else 'copaL'].append(P([a,at(h,a,b)+e*.55,b,r()*6.28,e]))
for a,b,e in esp(95,lambda a,b:abs(a)<205 and -98<b-zs(a)<-72 and at(rock,a,b)<.3,lambda:.75+.5*r(),5.0): I['tree'].append(P([a,at(h,a,b),b,r()*6.28,e]))
for a,b,e in esp(46,lambda a,b:abs(a)<170 and -78<b-zs(a)<-53 and abs(a-6)>5,lambda:.8+.45*r(),6.5): I['palm'].append(P([a,at(h,a,b),b,r()*6.28,e]))
for a,b,e in esp(520,lambda a,b:abs(a)<200 and -92<b-zs(a)<-47 and abs(a-6)>2.6,lambda:.7+1.*r(),1.3): I['bush'].append(P([a,at(h,a,b)+.05,b,r()*6.28,e]))
for a,b,e in esp(70,lambda a,b:abs(a)<190 and -96<b-zs(a)<-64,lambda:.8+.6*r(),3): I['banana'].append(P([a,at(h,a,b),b,r()*6.28,e]))
for a,b,e in esp(5200,lambda a,b:abs(a)<190 and at(veg,a,b)>.25+.5*r() and -76<b-zs(a)<-41 and abs(a-6)>1.7,lambda:1.2+1.5*r(),.30,90000): I['grass'].append(P([a,at(h,a,b),b,r()*6.28,e]))
cost=lambda a,b:at(costa,a,b)>.35 and -2.5<at(h,a,b)<9
for a,b,e in esp(120,cost,lambda:1.5+3.0*r()**2,1.15): I['rochaG'].append(P([a,at(h,a,b)-.12*e,b,r()*6.28,e]))
for a,b,e in esp(420,lambda a,b:cost(a,b),lambda:.35+.9*r()**2,1.6): I['rochaP'].append(P([a,at(h,a,b)-.05*e,b,r()*6.28,e]))
for a,b,e in((74,6,3.4),(80,2,2.5),(70,11,2.3),(78.5,11.5,1.9),(-96,16,2.8),(-101,11,2.0),(-92,21,1.7)): b+=zs(a)-0; I['rochaG'].append(P([a,at(h,a,b)-.1*e,b,r()*6.28,e]))
for _ in range(34): c=(76,-96)[int(r()*2)]; a,b=c+rng.normal()*7,rng.normal()*6+7+zs(c); I['rochaP'].append(P([a,at(h,a,b)-.05,b,r()*6.28,.3+.6*r()]))
for a,b,e in esp(120,lambda a,b:mata(a,b) and b-zs(a)>-128 and abs(a)<225,lambda:1.15+.6*r(),7,40000): I['palm'].append(P([a,at(h,a,b)+1.2,b,r()*6.28,e]))
# praia ocupada: guarda-sóis com cadeiras e cangas
sit=[]
for a,b,e in esp(26,lambda a,b:abs(a)<120 and -36<b-zs(a)<-17 and abs(a-6)>5 and abs(a+30)>6,lambda:1,7.5):
    y=at(h,a,b); I['umbrella'].append(P([a,y-.1,b,r()*6.28,.92+.1*r(),int(r()*6)])); k=1+int(r()*2.6)
    for i in range(k):
        t=(i-(k-1)/2)*1.05; px,pz=a+t+.25,b+.55+.25*r(); yaw=(r()-.5)*.5; tp='chair' if r()<.6 else 'towel'
        if tp=='towel': pz+=1.0
        I[tp].append(P([px,at(h,px,pz),pz,yaw,1,int(r()*6)]))
J=dict(tex=[X0,Z0,W,H,N,M],h=[-10,130],ins=I); json.dump(J,open(D+'/praia.json','w'),separators=(',',':')); print({k:len(v) for k,v in I.items()})
if len(sys.argv)>2:
    sh=np.clip(.6+(-gxx*.5+gy*.46)*.8,.1,1.3)[...,None]; c=np.where((h<0)[...,None],[20,150,150],np.where((rock>.4)[...,None],[150,145,138],np.where((veg>.5)[...,None],[50,95,35],[225,210,175])))*sh; Image.fromarray(np.clip(c,0,255).astype('u1')).save(sys.argv[2])
