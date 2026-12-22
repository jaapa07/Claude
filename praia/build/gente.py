"""Monta a multidão: corpos + trajes + cabelos -> bruto para gente.mjs. uso: gente.py <anny/data/mpfb2> <ara/assets> <saida> [preview]"""
import sys,os,json,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import mhlib as M
from scipy.spatial import cKDTree
from PIL import Image
M.cfg(sys.argv[1],sys.argv[2]); O=sys.argv[3]; os.makedirs(O,exist_ok=True); V0,UV,F=M.base()
RIG=json.load(open(M.A+'/rigs/standard/rig.game_engine.json')); RIG=RIG.get('bones',RIG); WG=json.load(open(M.A+'/rigs/standard/weights.game_engine.json'))['weights']; BN=[b for b in RIG]; PAR=[BN.index(RIG[b]['parent']) if RIG[b]['parent'] in BN else -1 for b in BN]
W=np.zeros((len(V0),len(BN)))
for b,l in WG.items():
    if b in BN and l: a=np.array(l); W[a[:,0].astype(int),BN.index(b)]=a[:,1]
W/=np.maximum(W.sum(1,keepdims=True),1e-6)
KEEP='pelvis spine_01 spine_02 spine_03 neck_01 head clavicle_l upperarm_l lowerarm_l hand_l clavicle_r upperarm_r lowerarm_r hand_r thigh_l calf_l foot_l thigh_r calf_r foot_r'.split()
def up(b):
    while b not in KEEP: b=RIG[b]['parent']; 
    return KEEP.index(b)
MAP=np.array([0 if b=='Root' else up(b) for b in BN])
cube=lambda v,n: v[np.unique(F[n][...,0])].mean(0)
def joint(v,b,e='head'):
    j=RIG[b][e]
    if j.get('strategy')=='CUBE' or 'cube_name' in j: return cube(v,j['cube_name'])
    if 'vertex_indices' in j: return v[j['vertex_indices']].mean(0)
    if 'vertex_index' in j: return v[j['vertex_index']]
    raise KeyError(j)
def rot(ax,a): ax=ax/np.linalg.norm(ax); K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]); return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def curl(v,k):   # dobra os dedos com o esqueleto completo e devolve a malha já relaxada
    H={b:joint(v,b) for b in BN}; G={}
    def g(b):
        if b in G: return G[b]
        p=RIG[b]['parent']; R0,t0=g(p) if p in BN else (np.eye(3),np.zeros(3)); s=1 if b.endswith('_l') else -1; R=np.eye(3); f=b.split('_')[0]
        if f in('index','middle','ring','pinky'): d=joint(v,b,'tail')-H[b]; side=H[f'index_01_{b[-1]}']-H[f'pinky_01_{b[-1]}']; R=rot(side,s*-k*dict(index=.8,middle=1,ring=1.15,pinky=1.3)[f]*(1 if '_01' in b else 1.3))
        elif f=='thumb': R=rot(H[f'index_01_{b[-1]}']-H[f'hand_{b[-1]}'],s*-k*.35)
        R1=R0@R; G[b]=(R1,t0+R0@H[b]-R1@H[b]); return G[b]
    out=np.zeros_like(v)
    for i,b in enumerate(BN):
        w=W[:,i]; m=w>0
        if m.any(): R,t=g(b); out[m]+=w[m,None]*(v[m]@R.T+t)
    m=W.sum(1)<.5; out[m]=v[m]; return out
W20=np.zeros((len(V0),20)); 
for i in range(len(BN)): W20[:,MAP[i]]+=W[:,i]
# ---------- trajes: função implícita no molde (coordenadas da malha base). >0 = coberto
ARM=W20[:,[KEEP.index(b) for b in('upperarm_l','lowerarm_l','hand_l','upperarm_r','lowerarm_r','hand_r')]].sum(1); sh,el=cube(V0,'joint-l-shoulder'),cube(V0,'joint-l-elbow'); q=V0*[1,1,1]; q=np.c_[abs(q[:,0]),q[:,1:]]; TA=((q-sh)@(el-sh))/((el-sh)@(el-sh))
def suit(kind,P,arm,ta):
    x=abs(P[:,0]); y=P[:,1]; z=P[:,2]; m=np.minimum; leg=lambda y0,k: y-(y0+k*np.maximum(x-.25,0))
    if kind=='sunga': return m(1.45-y,m(leg(-.55,.42),(.4-arm)*4))
    if kind=='bermuda': return m(1.75-y,m(y+2.75+.12*np.sin(P[:,0]*3),(.4-arm)*4))
    if kind=='maio':
        neck=np.where(z>.35,4.55+.10*x**2,4.0+.2*x); strap=m(.21-abs(x-.95),y-3.5); return m(leg(-.42,.62),m(np.maximum(neck-y,strap),(.34-arm)*3))
    if kind=='saia': return m(1.9-y,m(y+.9,(.4-arm)*4))
    if kind=='camisa': r=np.hypot(x,z-.12); return m(m(y-.75,(5.95-y)*3),m(m(np.where(arm>.3,(.52-ta)*3.2,9),9),np.where(y>5.3,(r-.78)*1.5,9)))
def sub(v,f,attrs):   # subdivide quads uma vez, com atributos interpolados
    E={};nv=[v];na=[attrs];n=len(v);out=[];pv=[];pa=[]
    def mid(a,b):
        nonlocal n; k=(min(a,b),max(a,b))
        if k not in E: E[k]=n; n+=1; pv.append((v[a]+v[b])/2); pa.append((attrs[a]+attrs[b])/2)
        return E[k]
    for a,b,c,d in f: e=[mid(a,b),mid(b,c),mid(c,d),mid(d,a)]; ce=n; n+=1; pv.append(v[[a,b,c,d]].mean(0)); pa.append(attrs[[a,b,c,d]].mean(0)); out+=[(a,e[0],ce,e[3]),(e[0],b,e[1],ce),(ce,e[1],c,e[2]),(e[3],ce,e[2],d)]
    return np.r_[v,pv],np.array(out),np.r_[attrs,pa]
def tris(q): return np.r_[q[:,[0,1,2]],q[:,[0,2,3]][q[:,2]!=q[:,3]]]
def norms(v,t):
    n=np.zeros_like(v); c=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
    for k in range(3): np.add.at(n,t[:,k],c)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
def lap(v,t,it,w):
    e=np.r_[t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]; e=np.r_[e,e[:,::-1]]; c=np.bincount(e[:,0],minlength=len(v))[:,None]
    for _ in range(it): s=np.zeros_like(v); np.add.at(s,e[:,0],v[e[:,1]]); v=v+(s/np.maximum(c,1)-v)*w[:,None]
    return v
TQ=F['helper-tights'][...,0]; tu=np.unique(TQ); inv=np.full(len(V0),-1); inv[tu]=range(len(tu)); TQ=inv[TQ]; BT=tris(F['body'][...,0]); 
def cloth(kind,v,T,off):
    P0=V0[tu]; at=np.c_[P0,W20[tu],ARM[tu],TA[tu]]; sv,sq,at=sub(v[tu],TQ,at); t=tris(sq); f=suit(kind,at[:,:3],at[:,23],at[:,24]); y=at[:,1]
    loose={'bermuda':.03+np.clip((1.4-y)/3,0,1)*.50,'saia':np.clip((1.9-y)/2.4,0,1)*.45,'camisa':.20*np.clip((4.4-y)/3,0,1)+.07}.get(kind,np.zeros(len(y)))
    sv=lap(sv,t,{'bermuda':26,'saia':24,'camisa':16}.get(kind,4),np.full(len(sv),.5)); n=norms(sv,t); sv=sv+n*(off+loose)[:,None]
    if kind in('bermuda','saia'): fold=np.sin(np.arctan2(at[:,2],abs(at[:,0])-1.2)*7+y*.6)*.05*np.clip((.8-y)/2.5,0,1); sv+=n*fold[:,None]
    bn=norms(v,BT); bi=np.unique(BT); bi=bi[suit(kind,V0[bi],ARM[bi],TA[bi])>-.6] if len(bi) else bi; kd=cKDTree(v[bi])   # nunca dentro do corpo
    for _ in range(3): d,j=kd.query(sv,4); j=bi[j]; s=((sv[:,None]-v[j])*bn[j]).sum(2).max(1); pen=np.maximum(off-s,0)*(d[:,0]<1.2); pen=np.maximum(pen,lap(pen[:,None],t,4,np.full(len(sv),.6))[:,0]); sv+=n*pen[:,None]; n=norms(sv,t)
    f=lap(f[:,None],t,{'bermuda':5,'saia':5,'camisa':5}.get(kind,2),np.full(len(sv),.5))[:,0]; n=lap(norms(sv,t),t,2,np.full(len(sv),.5)); A=np.c_[sv,n,at[:,:23],f]; f3=f[t]; k=(f3>0).sum(1); tri=[A[t[k==3]].reshape(-1,3,A.shape[1])]; edges=[]
    for a in t[(k==1)|(k==2)]:
        g=f[a]; one=(g>0).sum()==1; i=int(np.argmax(g>0)) if one else int(np.argmin(g>0)); a=np.roll(a,-i); p,q_,r=A[a]; fp,fq,fr=f[a]; L=lambda u,w,fu,fw: u+(w-u)*(fu/(fu-fw)); m1,m2=L(p,q_,fp,fq),L(p,r,fp,fr)
        if one: tri.append(np.array([[p,m1,m2]])); edges.append((m1,m2))
        else: tri.append(np.array([[m1,q_,r],[m1,r,m2]])); edges.append((m2,m1))
    if edges:   # alisa a barra ao longo do contorno
        E=np.array([[a,b] for a,b in edges]); C_=np.round(E.reshape(-1,E.shape[2])[:,:3],2); U_,ie,ic=np.unique(C_,axis=0,return_index=True,return_inverse=True); ic=ic.ravel(); pr=ic.reshape(-1,2); pr=np.r_[pr,pr[:,::-1]]; X=C_[ie].copy(); nb=np.bincount(pr[:,0],minlength=len(X))[:,None]; NN=E.reshape(-1,E.shape[2])[ie,3:6]
        for _ in range(14): s_=np.zeros_like(X); np.add.at(s_,pr[:,0],X[pr[:,1]]); X+=(s_/nb-X)*.5*(nb>=2)
        dd,jj=kd.query(X,3); jj=bi[jj]; s_=((X[:,None]-v[jj])*bn[jj]).sum(2).max(1); X+=NN*np.clip(off*.9-s_,0,.2)[:,None]; KT=cKDTree(U_)
        for T3 in tri[1:]:
            for r in T3.reshape(-1,T3.shape[-1]):
                dk,k=KT.query(r[:3]); k=X[k] if dk<.0095 and r[-1]<.02 else None
                if k is not None: r[:3]=k
        edges=[(np.r_[X[pr[i,0]],a[3:]],np.r_[X[pr[i,1]],b[3:]]) for i,(a,b) in enumerate(edges)]
    for a,b in edges:   # barra dobrada para dentro
        c,d=a.copy(),b.copy(); c[:3]-=a[3:6]*.03; d[:3]-=b[3:6]*.03; tri.append(np.array([[b,a,c],[b,c,d]]))
    A=np.concatenate(tri).reshape(-1,A.shape[1]); A,ix=np.unique(np.round(A,4),axis=0,return_inverse=True); T_=ix.reshape(-1,3); T_=T_[(T_[:,0]!=T_[:,1])&(T_[:,1]!=T_[:,2])&(T_[:,0]!=T_[:,2])]
    p0=A[:,6:9]; uv=np.c_[np.arctan2(p0[:,2]-.2,p0[:,0])/6.2832+.5,(p0[:,1]+3.5)/10]; return dict(p=A[:,:3],n=A[:,3:6],uv=uv,w=A[:,9:29],e=np.clip(A[:,29]/.5,0,1),t=T_)
def skin(v,suits):
    q=F['body']; f=np.max([suit(k,V0,ARM,TA) for k in suits],0); q=q[~(f[q[...,0]]>.16).all(1)]   # sob a roupa não há corpo
    n=norms(v,BT); c=q.reshape(-1,2); u,ix=np.unique(c,axis=0,return_inverse=True); return dict(p=v[u[:,0]],n=n[u[:,0]],uv=UV[u[:,1]],w=W20[u[:,0]],t=tris(ix.reshape(-1,4)))
def prox(name,v,rect,bone):
    k=M.pack(name); p=M.fit(k,v); q=k['faceVerts'].reshape(-1,4).astype(int); uq=k['faceUVs'].reshape(-1,4).astype(int); uv=k['uvs'].reshape(-1,2)
    if (k['faceSizes']==3).any(): q[k['faceSizes']==3,3]=q[k['faceSizes']==3,2]; uq[k['faceSizes']==3,3]=uq[k['faceSizes']==3,2]
    n=norms(p,tris(q)); u,ix=np.unique(np.c_[q.ravel(),uq.ravel()],axis=0,return_inverse=True); r=k['refs'].reshape(-1,3); wt=np.clip(k['weights'].reshape(-1,3),0,1); w=(W20[r]*wt[...,None]).sum(1); w=w/np.maximum(w.sum(1,keepdims=True),1e-6)
    if bone is not None: w[:]=0; w[:,KEEP.index(bone)]=1
    x=np.clip(uv[u[:,1]],0,1); return dict(p=p[u[:,0]],n=n[u[:,0]],uv=np.c_[rect[0]+x[:,0]*rect[2],rect[1]+x[:,1]*rect[3]],w=w[u[:,0]],t=tris(ix.reshape(-1,4)))
# ---------- elenco (só adultos)
C=lambda **k:k; ca,af,asi='caucasian','african','asian'
CAST=[C(s='male',a=.05,r={ca:.6,af:.4},m=.72,w=.42,h=.62,sk='young_caucasian_male',hr='short02',su=['bermuda'],eb='001'),
C(s='female',a=.0,r={ca:.7,asi:.3},m=.5,w=.42,h=.5,sk='young_caucasian_female',hr='ponytail01',su=['maio'],eb='006'),
C(s='male',a=.1,r={af:1},m=.7,w=.45,h=.66,sk='young_african_male',hr='short04',su=['bermuda'],eb='002'),
C(s='female',a=.05,r={af:1},m=.5,w=.55,h=.5,sk='young_african_female',hr='afro01',su=['maio','saia'],eb='007'),
C(s='male',a=.45,r={ca:1},m=.45,w=.82,h=.5,sk='middleage_caucasian_male',hr='short03',su=['bermuda'],eb='003'),
C(s='female',a=.45,r={ca:.8,af:.2},m=.45,w=.72,h=.45,sk='middleage_caucasian_female',hr='toigo_blunt_bob',su=['maio','saia'],eb='008'),
C(s='male',a=.0,r={asi:1},m=.55,w=.38,h=.5,sk='young_asian_male',hr='short01',su=['camisa','bermuda'],eb='004'),
C(s='female',a=.05,r={asi:1},m=.48,w=.4,h=.44,sk='young_asian_female',hr='toigo_curled_under_bob_with_bangs',su=['camisa','sunga'],eb='009'),
C(s='male',a=.95,r={ca:1},m=.4,w=.62,h=.46,sk='old_caucasian_male',hr='short04',su=['bermuda'],eb='005'),
C(s='female',a=.9,r={ca:.7,asi:.3},m=.4,w=.62,h=.42,sk='old_caucasian_female',hr='bob02',su=['maio','saia'],eb='010'),
C(s='male',a=.4,r={af:.6,ca:.4},m=.6,w=.66,h=.6,sk='middleage_african_male',hr='afro01',su=['sunga'],eb='001'),
C(s='female',a=.4,r={af:.7,ca:.3},m=.5,w=.62,h=.52,sk='middleage_african_female',hr='braid01',su=['maio'],eb='011'),
C(s='male',a=.15,r={ca:.5,asi:.5},m=.6,w=.55,h=.56,sk='young_caucasian_male2',hr='short01',su=['sunga'],eb='002'),
C(s='female',a=.1,r={ca:1},m=.52,w=.5,h=.6,sk='young_caucasian_female2',hr='rehmanpolanski_hair_bun_brown',su=['camisa','bermuda'],eb='012')]
ALT=[1.81,1.67,1.86,1.70,1.76,1.63,1.72,1.61,1.71,1.60,1.83,1.69,1.77,1.74]   # estatura em metros
CAT={h['id']:h for h in json.load(open(M.B+'/catalog.json'))['hair']}; META=[]; blob=open(O+'/raw.bin','wb'); used=set()
for i,c in enumerate(CAST):
    v=curl(M.morph(c['s'],c['a'],c['r'],c['m'],c['w'],c['h']),.24); parts={'skin':[skin(v,c['su'])],'cloth':[],'hair':[prox('hair_'+c['hr'],v,(0,.25,1,.75),'head' if c['hr'] in('afro01','bob01','bob02','short01','short02','short03','short04') or 'bob' in c['hr'] or 'bun' in c['hr'] else None),prox('eyebrows_eyebrow'+c['eb'],v,(0,0,.5,.25),'head'),prox('eyes_low-poly',v,(.5,0,.5,.25),'head')]}
    for z,k in enumerate(c['su']): d=cloth(k,v,None,.07+.05*(len(c['su'])-1-z)); d['uv'][:,0]=np.clip(d['uv'][:,0],0,1)*.5+.5*z; parts['cloth'].append(d)
    bv=v[np.unique(F['body'][...,0])]; hv=parts['hair'][0]['p']; parts['skin'][0]['e']=np.clip(1-cKDTree(hv).query(parts['skin'][0]['p'])[0]/.32,0,1); hd=np.clip(cKDTree(bv).query(hv)[0]/.6,0,1); parts['hair'][0]['e']=hd
    for z in(1,2): parts['hair'][z]['e']=np.zeros(len(parts['hair'][z]['p']))
    yy=v[np.unique(F['body'][...,0])][:,1]; foot=yy.min(); S=ALT[i]/(yy.max()-foot); g={}
    for n,L in parts.items():
        o=0; T=[]; 
        for d in L: T.append(d['t']+o); o+=len(d['p'])
        P=np.concatenate([d['p'] for d in L]); P=(P-[0,foot,0])*S; w=np.concatenate([d['w'] for d in L]); ix=np.argsort(-w,1)[:,:4]; wv=np.take_along_axis(w,ix,1); wv/=wv.sum(1,keepdims=True); T=np.concatenate(T); N=np.concatenate([d['n'] for d in L]); U=np.concatenate([d['uv'] for d in L])
        at=blob.tell(); 
        for a,t in((P,'f4'),(N,'f4'),(U,'f4'),(wv,'f4'),(ix,'u4'),(T,'u4'),(np.concatenate([d['e'] for d in L]),'f4')): blob.write(np.ascontiguousarray(a,t).tobytes())
        g[n]=dict(o=at,v=len(P),t=len(T))
    J={b:((joint(v,b)-[0,foot,0])*S).round(4).tolist() for b in KEEP}; J.update({f'end_{s}':((joint(v,'middle_03_'+s,'tail')-[0,foot,0])*S).round(4).tolist() for s in'lr'}); J.update({f'toe_{s}':((joint(v,'ball_'+s)-[0,foot,0])*S).round(4).tolist() for s in'lr'})
    # atlas de cabelo + sobrancelha + olho
    if c['hr']+c['eb'] not in used:
        used.add(c['hr']+c['eb']); im=Image.new('RGBA',(1024,1360),(60,45,35,0)); b=lambda f,s: Image.open(f'{M.B}/textures/{f}').convert('RGBA').resize(s,Image.LANCZOS)
        im.paste(b(CAT[c['hr']]['material']['diffuse'],(1024,1020)),(0,0)); im.paste(b('eyebrows_eyebrow%s.png'%c['eb'],(512,340)),(0,1020)); e=b('eyes_brown.png' if i%4 else 'eyes_brownlight.png',(512,340)); e.putalpha(255); im.paste(e,(512,1020)); im.save(f'{O}/hair{i}.png')
    META.append(dict(id=i,sex=c['s'],skin=c['sk'],hair=c['hr'],suits=c['su'],h=round(float((v[np.unique(F['body'][...,0])][:,1].max()-foot)*S),3),j=J,parts=g)); print(i,c['s'],META[-1]['h'],g,flush=True)
blob.close(); json.dump(dict(bones=KEEP,cast=META),open(O+'/raw.json','w'))
# ---------- pele: a área sempre coberta vira tom liso
cov={'female':[('maio',),('camisa','bermuda'),('camisa','sunga'),('maio','saia')],'male':[('sunga',)]}; D=1024
from PIL import ImageDraw
for sk in {c['sk'] for c in CAST}:
    im=Image.open(f'{M.B}/textures/skin_{sk}.jpg').convert('RGB'); sx=2048; im=im.resize((sx,sx)); f=suit('maio' if 'female' in sk else 'sunga',V0,ARM,TA); q=F['body']; q=q[(f[q[...,0]]>.02).all(1)]; m=Image.new('L',(sx,sx)); d=ImageDraw.Draw(m)
    for a in q: d.polygon([(UV[k][0]*sx,(1-UV[k][1])*sx) for k in a[:,1]],fill=255)
    g=np.array(im)[900:1000,900:1000].reshape(-1,3).mean(0).astype(int); im.paste(tuple(int(x) for x in g),(0,0),m); im.save(f'{O}/skin_{sk}.webp',quality=88)
