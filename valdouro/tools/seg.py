import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from glb import *
from scipy.sparse import csr_matrix,coo_matrix
from scipy.sparse.csgraph import maximum_flow,breadth_first_order
from PIL import Image
j,B=load('glb/knight.glb'); P=acc(j,B,0).astype(float); UV=acc(j,B,3); I=acc(j,B,4).reshape(-1,3).astype(int)
z=np.load('work/weld.npz'); W,T,inv,lab=z['W'],z['T'],z['inv'],z['lab']
keep=lab[T[:,0]]==np.bincount(lab[T[:,0]]).argmax(); I=I[keep]; T=T[keep]
C=W[T].mean(1); N=np.cross(W[T[:,1]]-W[T[:,0]],W[T[:,2]]-W[T[:,0]]); A=np.linalg.norm(N,axis=1); N/=A[:,None]+1e-12
img=np.asarray(Image.open('work/knight_warrior_3d_model_basecolor.jpg').convert('RGB')).astype(float)/255
uvc=UV[I].mean(1); H=img.shape[0]; col=img[np.clip((uvc[:,1]*H).astype(int),0,H-1),np.clip((uvc[:,0]*H).astype(int),0,H-1)]
# grafo dual
F=len(T); ed={}
for f in range(F):
    for a,b in ((0,1),(1,2),(2,0)):
        k=tuple(sorted((T[f,a],T[f,b]))); ed.setdefault(k,[]).append(f)
E=[(v[0],v[1],k[0],k[1]) for k,v in ed.items() if len(v)==2]; E=np.array(E)
L=np.linalg.norm(W[E[:,2]]-W[E[:,3]],axis=1); f,g=E[:,0],E[:,1]
d=C[g]-C[f]; conc=(np.einsum('ij,ij->i',N[f],d)>1e-6); ang=np.degrees(np.arccos(np.clip(np.einsum('ij,ij->i',N[f],N[g]),-1,1)))
dc=np.linalg.norm(col[f]-col[g],axis=1)
cap=L*np.where(conc,np.exp(-ang/22.),1.0)*np.exp(-dc*1.2)+1e-5
cap=(cap*2e6).astype(np.int64)+1
def cut(S,Tn,mask=None):
    """rotula faces: True = lado das sementes S"""
    BIG=2**30//4; n=F+2; s,t=F,F+1
    m=np.ones(F,bool) if mask is None else mask
    e=m[f]&m[g]; r=[f[e],g[e]]; c=[g[e],f[e]]; v=[cap[e],cap[e]]
    a=np.where(S&m)[0]; b=np.where(Tn&m&~S)[0]
    r+= [np.full(len(a),s),b]; c+=[a,np.full(len(b),t)]; v+=[np.full(len(a),BIG),np.full(len(b),BIG)]
    M=csr_matrix((np.concatenate(v).astype(np.int32),(np.concatenate(r),np.concatenate(c))),(n,n))
    res=maximum_flow(M,s,t); R=M-res.flow; R.data[R.data<0]=0; R.eliminate_zeros()
    o=breadth_first_order(R,s,return_predecessors=False); q=np.zeros(n,bool); q[o]=True
    return q[:F]&m
x,y,zc=C.T; r_,g_,b_=col.T; red=(r_>.45)&(g_<.2)&(b_<.25); pale=(np.min(col,axis=1)>.55)&(b_>r_-.03); lav=(b_>r_+.02)&(b_>.5)
part=np.full(F,'body',dtype=object); free=np.ones(F,bool)
def take(name,S,Tn):
    global free
    q=cut(S,Tn,free); part[q]=name; free&=~q
    if not q.any(): print(name,'VAZIO sementes',(S&free).sum()); return
    print(name,q.sum(),C[q].min(0).round(3),C[q].max(0).round(3))
zl=.05+.265*(.40-y)
take('slab',(x<-.185)&(y>.32)&(y<.515)&(zc<-.028), (x>-.13)|(y>.55)|(zc>0.02)|((x>-.155)&red))
sw=(np.abs(zc-zl)<.02)&(x<-.122)&(y<.40)&(x>-.2)
take('sword',sw|((x<-.18)&(y<.462)&(y>.40)&(zc>.015)), (x>-.095)|(y>.485)|((zc<zl-.05)&(y<.45)))
sh=(x>.17)&(y>.44)&(y<.70)|((x>.08)&(zc>.115)&(y>.5))
take('slab2',(x>.17)&(zc<-.012)&(y>.54)&(y<.63), (x<.165)|(zc>.012)|(y>.66)|(y<.52))
take('shield',sh|((x>.12)&(y>.66)&(zc>.06)&(b_>.35)), (x<.055)|(y>.72)|((y<.42))|((zc<.02)&(x<.15))|((x<.15)&(x>.11)&(zc<.055)&(y>.47)))
dark=(r_<.32)&(g_<.25)
take('armR',(x<-.135)&(y>.47)&(y<.86)|((x<-.105)&(y>.66)&(y<.78)), (x>-.085)|(y<.44)|((y<.60)&(x>-.128))|(y>.875))
take('armL',(x>.10)&(y>.47)&(y<.76)&(~red|(y>.68)), (x<.045)|(y<.44)|(y>.84)|((y<.64)&red))
take('legs',((y<.42)&dark&(zc>-.03))|(y<.14)|((y<.35)&(zc>.035))|((x>.05)&(x<.17)&(zc>.05)&(y<.43)), (y>.52)|(red&(zc<-.015))|(red&(y>.455))|((zc<-.055)&(y>.14)))
take('cape',(red&(zc<-.05)&(y<.5))|(red&(x>.12)&(y<.5)&(zc<.02)), (y>.66)|(~red&(y>.5)&(zc>-.0))|((zc>.02)&(y>.45)))
take('head',(y>.89)|((y>.86)&(zc>.05)), (y<.835)|((zc<-.02)&(y<.88))|((np.abs(x+.015)>.055)&(y<.868)))
# limpeza
part[(part=='slab2')&(y>.615)]='shield'
part[(part=='legs')&(x<-.125)&(y<.36)&(y>.10)&(zc<.05)]='cape'
part[(part=='legs')&(x<-.15)&(y<.20)&(y>.06)]='cape'
from scipy.sparse.csgraph import connected_components as ccc
for nm in ('armL','armR','legs','cape','shield','head','body'):
    m=part==nm; e=m[f]&m[g]; k,l=ccc(csr_matrix((np.ones(e.sum()),(f[e],g[e])),(F,F)),directed=False)
    big=np.bincount(l[m]).argmax()
    for c in set(l[m])-{big}:
        q=(l==c)&m; nb=np.concatenate([part[g[q[f]&~q[g]]],part[f[q[g]&~q[f]]]]); nb=[v for v in nb if not v.startswith('slab')]
        if len(nb): v,ct=np.unique(nb.__class__(nb),return_counts=True); part[q]=v[ct.argmax()]; print('ilha',nm,q.sum(),'->',v[ct.argmax()])
np.savez('work/seg1.npz',part=part.astype(str),T=T,I=I)
