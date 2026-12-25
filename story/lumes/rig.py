"""rig.py: gives the five static A-pose warriors a 16-bone skeleton.
Weights come from the distance travelled INSIDE the body (voxel geodesic), so a hand near the hip never drags the coat."""
import json, struct, numpy as np
from concurrent.futures import ProcessPoolExecutor
from scipy import ndimage, sparse
from scipy.sparse.csgraph import dijkstra
from scipy.spatial import cKDTree
# shoulder elbow wrist fist hip knee ankle toe (left side, mirrored), then pelvis spine chest neck head-top
J = {
 'dourado':[(.235,1.40,-.07),(.33,1.17,-.08),(.43,.98,-.03),(.44,.89,0),(.10,.90,-.03),(.21,.50,-.05),(.30,.14,-.05),(.34,.04,.08),(0,.98,-.02),(0,1.12,-.02),(0,1.28,-.04),(0,1.50,-.04),(0,1.75,-.02)],
 'flamejante':[(.25,1.42,0),(.33,1.16,.02),(.38,.93,.10),(.385,.86,.13),(.10,.92,.03),(.19,.50,.02),(.24,.15,.02),(.28,.04,.14),(0,1.0,.04),(0,1.13,.05),(0,1.30,.04),(0,1.54,.06),(0,1.75,.08)],
 'do_raio':[(.21,1.36,-.06),(.29,1.15,-.09),(.36,.92,-.10),(.36,.85,-.10),(.09,.90,-.01),(.21,.47,-.02),(.25,.14,-.06),(.31,.04,.08),(0,.98,0),(0,1.10,0),(0,1.26,-.01),(0,1.47,0),(0,1.70,0)],
 'sombrio':[(.255,1.44,-.06),(.37,1.20,-.05),(.42,.95,.08),(.43,.88,.10),(.10,.94,.02),(.20,.52,.03),(.26,.17,-.03),(.31,.04,.10),(0,1.02,.02),(0,1.15,0),(0,1.32,-.01),(0,1.56,0),(0,1.80,0)],
 'solar':[(.26,1.30,-.02),(.36,1.07,0),(.39,.87,.08),(.39,.81,.11),(.10,.80,.02),(.22,.42,0),(.27,.12,-.02),(.34,.04,.12),(0,.90,.03),(0,1.02,.04),(0,1.18,.03),(0,1.40,.02),(0,1.65,.05)]}
H = .014
def run(name):
    b = open(f'assets/guerreiro_{name}.glb','rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20+n]); D = b[28+n:]
    def acc(i):
        a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; k = {'SCALAR':1,'VEC3':3}[a['type']]
        dt = np.dtype({5126:'<f4',5125:'<u4',5123:'<u2'}[a['componentType']]); o = v.get('byteOffset',0)+a.get('byteOffset',0); st = v.get('byteStride',dt.itemsize*k)
        return np.ndarray((a['count'],k), dt, D, o, (st,dt.itemsize)).copy()
    p = g['meshes'][0]['primitives'][0]; V = acc(p['attributes']['POSITION']).astype(float); F = acc(p['indices']).reshape(-1,3)
    j = np.array(J[name], float); L = j[:8]; R = L*[-1,1,1]; C = j[8:]
    seg = [(C[0],C[1]),(C[1],C[2]),(C[2],C[3]-[0,.05,0]),(C[3]+[0,.05,0],C[4])]
    for S in (L,R): seg += [(S[0],S[1]),(S[1],S[2]),(S[2],S[3]),(S[4],S[5]),(S[5],S[6]),(S[6],S[7])]
    lo = V.min(0)-3*H; dim = np.ceil((V.max(0)+3*H-lo)/H).astype(int)+1; occ = np.zeros(dim,bool); T = V[F]
    for a in np.linspace(0,1,6):
        for c in np.linspace(0,1-a,6):
            q = ((T[:,0]*(1-a-c)+T[:,1]*a+T[:,2]*c-lo)/H).round().astype(int); occ[tuple(q.T)] = True
    occ = ndimage.binary_fill_holes(occ)
    for ax in range(3): occ |= np.stack([ndimage.binary_fill_holes(s) for s in np.moveaxis(occ,ax,0)],ax) if ax==1 else False
    idx = -np.ones(dim,int); P = np.argwhere(occ); idx[occ] = np.arange(len(P)); r=[];c=[];w=[]
    for d in np.argwhere(np.ones((3,3,3)))-1:
        if tuple(d) <= (0,0,0): continue
        k = idx[tuple((P+d).T)]; m = k>=0; r.append(np.flatnonzero(m)); c.append(k[m]); w.append(np.full(m.sum(),np.linalg.norm(d)*H))
    G = sparse.csr_matrix((np.concatenate(w),(np.concatenate(r),np.concatenate(c))),(len(P),)*2); X = P*H+lo; tree = cKDTree(X)
    vi = tree.query(V)[1]; W = []
    for a,b2 in seg:
        s = np.unique(tree.query(a+(b2-a)*np.linspace(.04,.96,24)[:,None])[1])
        d = dijkstra(G,directed=False,indices=s,min_only=True)[vi]
        u = np.clip(((V-a)@(b2-a))/((b2-a)@(b2-a)),0,1); e = np.linalg.norm(V-a-u[:,None]*(b2-a),axis=1)
        W.append(np.where(np.isfinite(d),np.maximum(d,e),e+.6))
    d = np.array(W).T; w = 1/(d+.012)**5
    w[(V[:,1]>j[11,1]+.10)] *= [0,0,0,1]+[0]*12                       # hair and face belong to the head alone
    # smooth over the welded surface so joints bend softly
    _,wl = np.unique(V.round(5),axis=0,return_inverse=True); wl = wl.ravel(); m = wl.max()+1
    w /= w.sum(1,keepdims=True); cnt = np.bincount(wl); wm = np.stack([np.bincount(wl,w[:,k])/cnt for k in range(16)],1)
    e = np.concatenate([wl[F[:,[0,1]]],wl[F[:,[1,2]]],wl[F[:,[2,0]]]]); A = sparse.csr_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(m,m)); A.data[:]=1
    A = sparse.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
    for _ in range(12): wm = .4*wm+.6*(A@wm)
    w = wm[wl]; o = np.argsort(-w,1)[:,:4]; ww = np.take_along_axis(w,o,1); ww /= ww.sum(1,keepdims=True)
    open(f'assets/rig_{name}.bin','wb').write(o.astype('u1').tobytes()+(ww*65535).round().astype('<u2').tobytes())
    return name,len(V),len(P),np.bincount(o[:,0],minlength=16).tolist()
if __name__=='__main__':
    with ProcessPoolExecutor(4) as ex:
        for r in ex.map(run,J): print(*r)
    json.dump(J,open('assets/joints.json','w'))
    from PIL import Image
    import glob
    for f in glob.glob('assets/vazio*.png')+['assets/tita.png']:
        m = Image.open(f)
        if m.width<700: m.resize((m.width*3,m.height*3),Image.LANCZOS).save(f)
