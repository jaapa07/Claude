import pymeshlab as ml,numpy as np,os,shutil
from collections import defaultdict
P=np.fromfile('d/pos.bin','<f4').reshape(-1,3).astype(float);UV=np.fromfile('d/uv.bin','<f4').reshape(-1,2).astype(float);I=np.fromfile('d/idx.bin','<u4').reshape(-1,3).astype(int)
_,u,W=np.unique(np.round(P*20000).astype(int),axis=0,return_index=True,return_inverse=True);W=W.ravel();F=W[I];ok=(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2]);F=F[ok];w=UV[I[ok]].reshape(-1,2)
U=P[u]
with open('dobj/d.obj','w') as f:
    f.write('mtllib d.mtl\n');f.writelines('v %.7f %.7f %.7f\n'%tuple(v) for v in U);f.writelines('vt %.7f %.7f\n'%tuple(v) for v in w);f.write('usemtl m\n');f.writelines('f '+' '.join('%d/%d'%(F[t,k]+1,t*3+k+1) for k in range(3))+'\n' for t in range(len(F)))
open('dobj/d.mtl','w').write('newmtl m\nKd 1 1 1\nmap_Kd t.jpg\n')
s=ml.MeshSet();s.load_new_mesh('dobj/d.obj')
s.meshing_decimation_quadric_edge_collapse_with_texture(targetfacenum=11500,qualitythr=.4,extratcoordw=1.5,preserveboundary=True,preservenormal=True)
m=s.current_mesh();V=m.vertex_matrix();F=m.face_matrix();T=m.wedge_tex_coord_matrix().reshape(-1,3,2)
N0=np.fromfile('d/nor.bin','<f4').reshape(-1,3).astype(float);fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-12
G=defaultdict(list)
for i,p in enumerate(P): G[tuple(np.floor(p*50).astype(int))].append(i)
def perto(p,n):
    c=np.floor(p*50).astype(int);L=[j for a in(-1,0,1) for b in(-1,0,1) for d in(-1,0,1) for j in G.get((c[0]+a,c[1]+b,c[2]+d),())]
    if not L: return n
    L=np.array(L);d=np.linalg.norm(P[L]-p,axis=1)+.02*(1-N0[L]@n);return N0[L[d.argmin()]]
key={};pos=[];nor=[];uv=[];idx=np.zeros_like(F)
for t in range(len(F)):
    for k in range(3):
        n=perto(V[F[t,k]],fn[t]);q=(F[t,k],*np.round(T[t,k]*4096).astype(int),*np.round(n*2.5).astype(int))
        if q not in key: key[q]=len(pos);pos.append(V[F[t,k]]);nor.append(n);uv.append(T[t,k])
        idx[t,k]=key[q]
print('faces',len(F),'verts finais',len(pos));os.makedirs('e',exist_ok=True)
for n,a,t in(('pos',pos,'<f4'),('nor',nor,'<f4'),('uv',uv,'<f4'),('idx',idx,'<u4')): np.asarray(a,t).tofile(f'e/{n}.bin')
for f in('i0.jpg','i1.png','i2.jpg'): shutil.copy('d/'+f,'e/'+f)
