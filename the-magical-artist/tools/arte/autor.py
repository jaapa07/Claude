"""Modelos prontos mandados pelo autor (GLB sem esqueleto): ler, separar regiões, cortar colagens, tampar, dividir sem repintar e arrumar a folha.
precisa em PASTA: autor/<nome>.glb (o original não fica no repositório)."""
import io, json, os, struct, sys
import cv2
import numpy as np
from PIL import Image
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components, dijkstra
from criaturas import ss,uni
from pincel import raster
COR=np.array([[230,60,60],[60,180,60],[70,90,230],[230,200,40],[200,70,200],[50,200,210],[240,140,40],[130,80,40],[160,160,160],[20,20,20],[255,170,190],[120,200,120],[90,60,160],[200,220,120],[0,110,110]],float)
def vista(P,F,corf,giro,c,alto,w=700,h=700,fio=True,N=None,rot=None):
    """corf: cor por triângulo (n,3) 0..255 ou função (tri,ba)->cor"""
    g=np.radians(giro); R=np.array([[np.cos(g),0,-np.sin(g)],[0,1,0],[np.sin(g),0,np.cos(g)]]); q=(P-c)@R.T; k=h/alto*2; W,H=w*2,h*2; X=q[:,0]*k+W/2; Y=H/2-q[:,1]*k
    z,t,b=raster(X,Y,q[:,2],F,H,W); m=t>=0; I=np.full((H,W,3),175.); tt=t[m]; I[m]=corf(tt,b[m]) if callable(corf) else corf[tt]
    fn=uni(np.cross(q[F[:,1]]-q[F[:,0]],q[F[:,2]]-q[F[:,0]])); I[m]*=(.62+.38*np.abs(fn[tt,2]))[:,None]
    if fio: bm=b.min(2); I[m&(bm<.02)]*=.72
    return cv2.resize(I.clip(0,255).astype('u1'),(w,h),interpolation=cv2.INTER_AREA)[...,::-1]
def tex(im,U,F):
    H,W=im.shape[:2]
    def f(t,b): uv=(U[F[t]]*b[...,None]).sum(1); return im[(uv[:,1]*H).astype(int).clip(0,H-1),(uv[:,0]*W).astype(int).clip(0,W-1),::-1].astype(float)
    return f
def le(n,alt):
    b=open(os.path.join(os.environ['PASTA'],'autor',n+'.glb'),'rb').read(); k=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+k]); o=28+k
    def a(i): q=j['accessors'][i]; v=j['bufferViews'][q['bufferView']]; c={'SCALAR':1,'VEC2':2,'VEC3':3}[q['type']]; return np.frombuffer(b,{5126:'<f4',5123:'<u2',5125:'<u4'}[q['componentType']],q['count']*c,o+v.get('byteOffset',0)+q.get('byteOffset',0)).reshape(-1,c)
    v=j['bufferViews'][j['images'][0]['bufferView']]; q=o+v.get('byteOffset',0); img=cv2.cvtColor(np.asarray(Image.open(io.BytesIO(b[q:q+v['byteLength']])).convert('RGB')),cv2.COLOR_RGB2BGR)
    p=j['meshes'][0]['primitives'][0]; t=p['attributes']; P=a(t['POSITION']).astype(float)*alt; return P,a(t['NORMAL']).astype(float),a(t['TEXCOORD_0']).astype(float),a(p['indices']).reshape(-1,3).astype(int),img

def topo(P,F):
    _,i0,inv=np.unique(np.round(P,4),axis=0,return_index=True,return_inverse=True); return P[i0],inv.ravel()[F]
def corfaces(im,U,F):
    H,W=im.shape[:2]; b=np.array([[1/3]*3,[.6,.2,.2],[.2,.6,.2],[.2,.2,.6],[.45,.45,.1],[.1,.45,.45],[.45,.1,.45]]); uv=np.einsum('kb,fbi->fki',b,U[F]); return np.median(im[(uv[...,1]*H).astype(int).clip(0,H-1),(uv[...,0]*W).astype(int).clip(0,W-1),::-1],1)
def vizin(G):
    n=len(G); e=np.sort(np.concatenate([G[:,[0,1]],G[:,[1,2]],G[:,[2,0]]]),1); f=np.tile(np.arange(n),3); o=np.lexsort(e.T); e,f=e[o],f[o]; i=np.where((e[1:]==e[:-1]).all(1))[0]; return f[i],f[i+1],e[i]
def regioes(Pw,G,C,sem,kc=14.,kd=10.):
    """sem: {classe: máscara de sementes}. Cada triângulo fica com a semente mais perto, andando pela malha; dobra para dentro e troca de cor custam caro."""
    a,b,e=vizin(G); fn=uni(np.cross(Pw[G[:,1]]-Pw[G[:,0]],Pw[G[:,2]]-Pw[G[:,0]])); m=Pw[G].mean(1); d=np.linalg.norm(m[a]-m[b],axis=1); con=np.clip(((fn[b]-fn[a])*(m[a]-m[b])).sum(1)/np.maximum(d,1e-6),0,2)*1.; dc=np.linalg.norm(C[a]-C[b],axis=1)/255
    w=d*(1+kd*con+kc*dc)+1e-5; n=len(G); g=coo_matrix((w,(a,b)),(n,n)).tocsr(); best=np.full(n,np.inf); lab=np.full(n,-1)
    for c,s in sem.items():
        if not s.any(): continue
        D=dijkstra(g,False,np.where(s)[0],min_only=True); k=D<best; best[k]=D[k]; lab[k]=c
    return lab

def areas(P,G): return np.cross(P[G[:,1]]-P[G[:,0]],P[G[:,2]]-P[G[:,0]])
def normais_de(P,G,canto=None,corte=.35):
    """Normal por canto, somando as vizinhas que dobram menos que o corte."""
    fn=areas(P,G); u=uni(fn+1e-15); n=np.zeros_like(P); [np.add.at(n,G[:,i],fn) for i in range(3)]; s=uni(n+1e-15)[G]
    viz=[[] for _ in P]
    for i,t in enumerate(G):
        for k in t: viz[k].append(i)
    o=np.zeros((len(G),3,3))
    for i,t in enumerate(G):
        for k in range(3): l=np.array(viz[t[k]]); l=l[u[l]@u[i]>corte]; o[i,k]=fn[l].sum(0) if len(l) else u[i]
    return uni(o+1e-15)
def divide(P,G,UV,lab,quais,NV):
    """Um corte no meio de cada aresta das faces escolhidas; o meio sobe para a curva das normais NV (por vértice). Vizinhas são cortadas junto: sem fresta."""
    e=np.sort(np.concatenate([G[quais][:,[0,1]],G[quais][:,[1,2]],G[quais][:,[2,0]]]),1); e=np.unique(e,axis=0); a,b=P[e[:,0]],P[e[:,1]]; na,nb=NV[e[:,0]],NV[e[:,1]]; m=(a+b)/2-(((b-a)*na).sum(1)[:,None]*na+((a-b)*nb).sum(1)[:,None]*nb)/8
    d={tuple(x):len(P)+i for i,x in enumerate(e.tolist())}; P2=np.vstack([P,m]); NG,NU,NL,OR=[],[],[],[]
    for i,(t,u) in enumerate(zip(G,UV)):
        k=[d.get(tuple(sorted((t[j],t[(j+1)%3])))) for j in range(3)]; n=sum(x is not None for x in k); um=[(u[j]+u[(j+1)%3])/2 for j in range(3)]
        if n==0: T=[((t[0],t[1],t[2]),(u[0],u[1],u[2]))]
        elif n==3: T=[((t[0],k[0],k[2]),(u[0],um[0],um[2])),((k[0],t[1],k[1]),(um[0],u[1],um[1])),((k[2],k[1],t[2]),(um[2],um[1],u[2])),((k[0],k[1],k[2]),(um[0],um[1],um[2]))]
        else:
            r=next(j for j in range(3) if k[j] is not None and (n==1 or k[(j+2)%3] is None)); t=np.roll(t,-r); u=np.roll(u,-r,0); k=k[r:]+k[:r]; um=um[r:]+um[:r]
            T=[((t[0],k[0],t[2]),(u[0],um[0],u[2])),((k[0],t[1],t[2]),(um[0],u[1],u[2]))] if n==1 else [((k[0],t[1],k[1]),(um[0],u[1],um[1])),((t[0],k[0],k[1]),(u[0],um[0],um[1])),((t[0],k[1],t[2]),(u[0],um[1],u[2]))]
        for g,v in T: NG.append(g); NU.append(v); NL.append(lab[i]); OR.append(i)
    return P2,np.array(NG,int),np.array(NU,float),np.array(NL),np.array(OR)
def tampa(P,G,UV,lab,W,img,parte,poupa=()):
    """Fecha cada buraco do corte com um leque, uma parte de cada vez (a manga e o tronco ganham cada um a sua tampa). Cada fatia leva a cor mais comum da beirada perto dela."""
    from collections import defaultdict
    e=np.concatenate([G[:,[0,1]],G[:,[1,2]],G[:,[2,0]]]); f=np.tile(np.arange(len(G)),3); c=np.repeat(np.arange(3),len(G)); s={(a,b) for a,b in e.tolist()}; NP,NG,NU,NL,NW=[],[],[],[],{k:[] for k in W}; n=len(P); tam=[]; H=img.shape[0]
    for q in np.unique(parte):
        prox,entra=defaultdict(list),defaultdict(int)
        for (a,b),i,j in zip(e.tolist(),f,c):
            if parte[i]==q and (b,a) not in s: prox[a].append((b,i,j)); entra[b]+=1
        while prox:
            a0=next((a for a in prox if entra[a]<len(prox[a])),next(iter(prox))); a=a0; L=[]      # corrente aberta começa na ponta
            while prox.get(a):
                b,i,j=prox[a].pop(); entra[b]-=1
                if not prox[a]: del prox[a]
                L.append((a,b,i,j)); a=b
                if a==a0: break
            vs=[x[0] for x in L]+([a] if a!=a0 else [])
            if len(L)<3 or any(v in poupa for v in vs): continue
            us=np.array([UV[i,j] for *_,i,j in L]); cs=img[(us[:,1]*(H-1)).astype(int),(us[:,0]*(H-1)).astype(int)].astype(float); m=len(L); baixo=np.argsort(P[vs][:,1])[:max(3,len(vs)*2//3)]; vb=np.array(vs)[baixo]
            NP.append(P[vs].mean(0)); [NW[k].append(W[k][vb].mean()) for k in W]; tam.append(m); g=max(2,min(8,m//5))
            for k_,(a_,b_,i,j) in enumerate(L): v=(np.arange(k_-g,k_+g+1)%m) if a==a0 else np.arange(max(0,k_-g),min(m,k_+g+1)); u=us[v[np.argmin(np.abs(cs[v]-np.median(cs[v],0)).sum(1))]]; NG.append((b_,a_,n)); NU.append((u,u,u)); NL.append(lab[i])
            if a!=a0: NG.append((a0,a,n)); NU.append((u,u,u)); NL.append(lab[i])
            n+=1
    print('   tampas',len(tam),'com',sum(tam),'triângulos')
    return (np.vstack([P,NP]),np.vstack([G,NG]),np.concatenate([UV,NU]),np.r_[lab,NL],{k:np.r_[W[k],NW[k]] for k in W}) if tam else (P,G,UV,lab,W)
def alisa_pesos(W,G,n,voltas=6,f=.5,onde=None):
    e=np.concatenate([G[:,[0,1]],G[:,[1,2]],G[:,[2,0]]]); e=np.unique(np.sort(e,1),axis=0); ks=sorted(W); M=np.stack([W[k] for k in ks],1); A=coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(n,n)).tocsr(); d=np.maximum(np.asarray(A.sum(1)).ravel(),1)[:,None]; o=f if onde is None else f*onde[:,None]
    for _ in range(voltas): M=M*(1-o)+o*(A@M)/d
    M/=np.maximum(M.sum(1,keepdims=True),1e-9); return {k:M[:,i] for i,k in enumerate(ks)}
def solda_cantos(P,G,UV,N,W,ao):
    """De um valor por canto para vértices do jogo."""
    k=np.concatenate([G.reshape(-1,1).astype(float),np.round(UV.reshape(-1,2),6),np.round(N.reshape(-1,3),3)],1); _,i,inv=np.unique(k,axis=0,return_index=True,return_inverse=True); g=G.ravel()[i]; return dict(p=P[g],n=N.reshape(-1,3)[i],uv=UV.reshape(-1,2)[i],f=inv.reshape(-1,3),W={b:w[g] for b,w in W.items()},ao=ao[g],traco=np.full(len(g),.35))
def folha_de(img,UV,esc,L,folga=5):
    """Mesmas ilhas de pintura do original, arrumadas de novo numa folha L x L; esc: aumento por triângulo. Cada ponto vem da mesma face: nada é repintado."""
    from criaturas import raster_uv
    from scipy import ndimage as nd
    u=UV.reshape(-1,2); _,i,inv=np.unique(np.round(u,6),axis=0,return_index=True,return_inverse=True); f=inv.reshape(-1,3); n=len(i); _,c=connected_components(coo_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),(n,n)),False); cf=c[f[:,0]]; ids=np.unique(cf); ret=[]
    e=np.array([np.average(esc[cf==k]) for k in ids]); cx=[]; 
    for k in ids: q=u[i][c==k]; cx.append((q.min(0),np.ptp(q,0)))
    def arruma(s):
        o=sorted(range(len(ids)),key=lambda a:-cx[a][1][1]*e[a]); x=y=h=folga; pos={}
        for a in o:
            w,hh=cx[a][1]*e[a]*s*L+folga
            if x+w>L: x,y=folga,y+h; h=0
            if y+hh>L or w>L-folga: return None
            pos[a]=(x,y); x+=w; h=max(h,hh)
        return pos
    lo,hi=.01,20.
    for _ in range(40): s=(lo+hi)/2; lo,hi=(s,hi) if arruma(s) else (lo,s)
    pos=arruma(lo); nu=np.zeros((n,2)); 
    for a,k in enumerate(ids): m=c==k; nu[m]=(u[i][m]-cx[a][0])*e[a]*lo+np.array(pos[a])/L
    print('   folha: ilhas',len(ids),'aumento',round(lo,2)); V2=nu[f]; tri,ba=raster_uv(nu*L,f,L); T=tri>=0; uvo=(u[i][f[tri[T]]]*ba[T][...,None]).sum(1); H=img.shape[0]; I=np.zeros((L,L,3),np.float32); pir=[img.astype(np.float32)/255]
    while pir[-1].shape[0]>256: pir.append(cv2.resize(pir[-1],None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA))
    dens=H/(L*np.array(e)[np.searchsorted(ids,cf)]*lo)[tri[T]]; ni=np.clip(np.floor(np.log2(np.maximum(dens,1))+.3),0,len(pir)-1).astype(int); cor=np.zeros((len(uvo),3),np.float32)
    for z in np.unique(ni): s=ni==z; h=pir[z].shape[0]; cor[s]=np.stack([nd.map_coordinates(pir[z][...,a],[uvo[s,1]*h-.5,uvo[s,0]*h-.5],order=1,mode='nearest') for a in range(3)],1)
    I[T]=cor; j=nd.distance_transform_edt(~T,return_distances=False,return_indices=True); return V2,I[j[0],j[1]],T,tri,ba
