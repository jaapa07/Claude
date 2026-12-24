import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from glb import *
import io
from scipy.sparse import coo_matrix,diags,csr_matrix
from scipy.sparse.linalg import spsolve
from scipy.spatial import cKDTree
from PIL import Image
OUT=sys.argv[1]
j,B=load('glb/knight.glb'); P=acc(j,B,0).astype(float); NO=acc(j,B,1).astype(float); UV=acc(j,B,3).astype(float)
z=np.load('work/seg1.npz'); T,I,part=z['T'],z['I'],z['part']; W=np.load('work/weld.npz')['W']
C=W[T].mean(1)
J=dict(hips=(-.018,.50,.040),spine=(-.016,.60,.040),chest=(-.014,.68,.036),neck=(-.015,.82,.030),head=(-.015,.855,.036),
 clavR=(-.045,.79,.022),uarmR=(-.112,.785,.010),pauldR=(-.108,.80,.010),farmR=(-.148,.652,-.012),handR=(-.170,.51,.008),
 clavL=(.02,.79,.030),uarmL=(.080,.785,.043),farmL=(.130,.655,.050),handL=(.155,.53,.070),
 thighR=(-.068,.485,.038),shinR=(-.074,.305,.018),footR=(-.068,.075,-.008),toeR=(-.090,.022,.062),
 thighL=(.038,.485,.046),shinL=(.110,.300,.026),footL=(.172,.080,.008),toeL=(.206,.022,.066))
PAR=dict(hips=None,spine='hips',chest='spine',neck='chest',head='neck',clavR='chest',uarmR='clavR',pauldR='clavR',farmR='uarmR',handR='farmR',clavL='chest',uarmL='clavL',farmL='uarmL',handL='farmL',
 thighR='hips',shinR='thighR',footR='shinR',toeR='footR',thighL='hips',shinL='thighL',footL='shinL',toeL='footL')
CX=[-.125,-.045,.045,.135]; CY=[.545,.44,.335,.235,.16]; CZ=[-.035,-.068,-.095,-.112,-.115]
for c,x in enumerate(CX):
    for r in range(4):
        n=f'cape{c}{r}'; zz=CZ[r]+(.055 if c==0 else .03 if c==3 else 0)*(1 if r else .4); J[n]=(x*(1+.12*r),CY[r],zz); PAR[n]='hips' if r==0 else f'cape{c}{r-1}'
names=list(J); idx={n:i for i,n in enumerate(names)}; nb=len(names)
# grupos: onde a malha pode continuar soldada
drop=np.char.startswith(part,'slab'); 
grp=np.zeros(len(T),int); cy=C[:,1]
grp[part=='sword']=1; grp[part=='shield']=2; grp[(part=='armL')&(cy<.70)]=3; grp[(part=='armR')&(cy<.70)]=4; grp[(part=='legs')]=5; grp[(part=='cape')&(cy<.50)]=6
WELD={(0,3),(0,4),(0,5),(0,6),(3,3)}  # pares que compartilham vértice
key={}; vw=[]; vg=[]; vo=[]; F=np.zeros((len(T),3),int); vp=[]
# solda por nó lógico: (vértice soldado, classe) ; classe unida quando par permitido e na altura certa
def cls(g,w):
    y=W[w,1]
    if g in(3,4): return 0 if y>.665 else g
    if g==5: return 0 if y>.44 and abs(W[w,0]+.015)<.13 else 5
    if g==6: return 0 if y>.485 else 6
    return g
node={}; nodepos=[]; nodep=[]
for t in range(len(T)):
    if drop[t]: continue
    for k in range(3):
        w=T[t,k]; c=cls(grp[t],w); n=node.setdefault((w,c),len(node))
        if n==len(nodepos): nodepos.append(W[w]); nodep.append([])
        nodep[n].append(part[t]); q=(I[t,k],n)
        v=key.setdefault(q,len(key)); F[t,k]=v
        if v==len(vo): vo.append(I[t,k]); vw.append(n)
F=F[~drop]; FP=part[~drop]; vo=np.array(vo); vw=np.array(vw); X=np.array(nodepos); nn=len(X)
npart=np.array([max(set(p),key=p.count) for p in nodep]); print('nos',nn,'verts',len(vo),'faces',len(F))
FN=vw[F]
img=np.asarray(Image.open('work/knight_warrior_3d_model_basecolor.jpg').convert('RGB')).astype(float)/255; H=img.shape[0]
ncol=np.zeros((nn,3)); cnt=np.zeros(nn); uvp=np.clip((UV[vo]*H).astype(int),0,H-1); np.add.at(ncol,vw,img[uvp[:,1],uvp[:,0]]); np.add.at(cnt,vw,1); ncol/=cnt[:,None]
# restrições
fix=np.full(nn,-1); x,y,zc=X.T; WT=np.zeros((nn,nb)); hard=np.zeros(nn,bool)
def F_(m,b): fix[m]=idx[b]
def proj(a,b): a=np.array(J[a]);b=np.array(J[b]);d=b-a;L=np.linalg.norm(d); return (X-a)@d/L,L
p=npart
F_((p=='head')&((y>.868)|(zc>.055)&(y>.85)),'head')
b=p=='body'; neckm=b&(np.abs(x+.015)<.035)&(zc>.03)&(y>.815); 
F_(b&(y>.71),'chest'); F_(neckm,'neck'); F_(b&(y>.60)&(y<.655),'spine'); F_(b&(y<.585)&(y>.52),'hips')
fix[b&(np.linalg.norm(X-np.array(J['uarmL']),axis=1)<.055)&(y<.83)&(x>.045)]=-1
fix[b&(np.linalg.norm(X-np.array(J['uarmR']),axis=1)<.045)&(y<.83)&(x<-.075)]=-1
for s in 'RL':
    a=p==('arm'+s); t,L=proj('uarm'+s,'farm'+s); u,M=proj('farm'+s,'hand'+s)
    F_(a&(t>.045)&(u<-.022),'uarm'+s); F_(a&(u>.022)&(u<M-.014),'farm'+s); F_(a&(u>M+.012),'hand'+s)
gold=(ncol[:,0]>ncol[:,2]*1.7)&~((ncol[:,0]>.45)&(ncol[:,1]<.2)); F_((p=='armR')&(y>.735)&(gold|(y>.80)|(x<-.145)),'pauldR')
F_(p=='shield','farmL')
for s,sg in(('R',-1),('L',1)):
    a=(p=='legs')&((x+.016)*sg>0) if s=='R' else (p=='legs')&(x+.016>0)
    t,L=proj('thigh'+s,'shin'+s); u,M=proj('shin'+s,'foot'+s)
    F_(a&(t>.05)&(t<L-.03),'thigh'+s); F_(a&(u>.03)&(u<M-.03),'shin'+s); F_(a&(y<.055)&(zc<.045),'foot'+s); F_(a&(y<.05)&(zc>.085),'toe'+s)
strap=(p=='legs')&(x>.05)&(y>.32)&(zc>.055)&(ncol[:,0]>.4)&(ncol[:,1]<.45); F_(strap,'thighL')
F_((p=='legs')&(y>.47),'hips')
# laplaciano por comprimento inverso
e=np.concatenate([FN[:,[0,1]],FN[:,[1,2]],FN[:,[2,0]]]); e=np.concatenate([e,e[:,::-1]]); e=np.unique(e,axis=0); w=1/(np.linalg.norm(X[e[:,0]]-X[e[:,1]],axis=1)+1e-4)
A=coo_matrix((w,(e[:,0],e[:,1])),(nn,nn)).tocsr(); 
capem=(p=='cape'); fr=(fix<0)&~capem&(p!='sword'); fx=(fix>=0)
A2=A.copy(); Lp=diags(np.asarray(A2[:, :].sum(1)).ravel())-A2
fi=np.where(fr)[0]; ci=np.where(fx)[0]
# elos com capa/espada não contam
ok=~capem&(p!='sword'); Ao=A.multiply(ok[:,None]).multiply(ok[None,:]).tocsr(); Do=np.asarray(Ao.sum(1)).ravel()+1e-9
Lf=(diags(Do[fi])-Ao[fi][:,fi]).tocsc()+1e-7*diags(np.ones(len(fi))); R=Ao[fi][:,ci]
one=np.zeros((len(ci),nb)); one[np.arange(len(ci)),fix[ci]]=1
WT[ci]=one; S=spsolve(Lf,(R@one)); WT[fi]=np.maximum(np.asarray(S),0)
bad=(WT.sum(1)<.2)&ok; print('nos sem peso',bad.sum())
if bad.any():
    tr=cKDTree(X[ok&~bad]); src=np.where(ok&~bad)[0]; WT[bad]=WT[src[tr.query(X[bad])[1]]]
# saia do casaco acompanha as coxas
sk=b&(y<.54); k=np.clip((.54-y)/.09,0,1)**1.3*.62; side=1/(1+np.exp(-(x+.018)/.018))
kk=(k*sk)[:,None]; TW=np.zeros((nn,nb)); TW[:,idx['thighR']]=1-side; TW[:,idx['thighL']]=side; WT=WT*(1-kk)+TW*kk
# capa: grade bilinear
sm=lambda a:a*a*(3-2*a)
for i in np.where(capem)[0]:
    xi,yi=x[i],y[i]; 
    wv=np.zeros(nb); top=np.clip((yi-.50)/.09,0,1); 
    r=np.interp(-yi,[-q for q in CY],[0,1,2,3,4]); 
    rows={}; rc=min(int(r+.0001),3); fr_=r-rc
    if fr_<.35 and rc>0: q=.5+.5*fr_/.35; rows={rc:sm(q),rc-1:1-sm(q)}
    elif fr_>.65 and rc<3: q=.5*(fr_-.65)/.35; rows={rc:1-sm(q),rc+1:sm(q)}
    else: rows={rc:1.}
    xs=np.array(CX)*(1+.12*min(r,3)); c=np.interp(xi,xs,[0,1,2,3]); c0=min(int(c),2); fc=sm(c-c0)
    for rr,wr in rows.items():
        wv[idx[f'cape{c0}{rr}']]+=wr*(1-fc); wv[idx[f'cape{c0+1}{rr}']]+=wr*fc
    up=np.zeros(nb); q=np.clip((yi-.56)/.06,0,1); up[idx['hips']]=1-q; up[idx['spine']]=q
    WT[i]=wv*(1-top)+up*top
# suaviza junção capa/corpo e geral
Dn=np.asarray(A.sum(1)).ravel()+1e-9; band=(capem|b)&(y>.47)&(y<.66)&(zc<.03)
for _ in range(4): Wn=(A@WT)/Dn[:,None]; WT[band]=.5*WT[band]+.5*Wn[band]
soft=fr|b
for _ in range(2): Wn=(Ao@WT)/Do[:,None]; WT[soft&ok&~sk]=.6*WT[soft&ok&~sk]+.4*Wn[soft&ok&~sk]
WT/=WT.sum(1,keepdims=True)+1e-12
o=np.argsort(-WT,axis=1)[:,:4]; ww=np.take_along_axis(WT,o,1); ww/=ww.sum(1,keepdims=True)
# textura: mancha vermelha da lâmina -> espelha
tex=Image.open('work/knight_warrior_3d_model_basecolor.jpg').convert('RGB'); px=np.asarray(tex).copy()
def raster(fs):
    out=[]
    for t in fs:
        uv=UV[vo[F[t]]]*H; p3=P[vo[F[t]]]; lo=np.floor(uv.min(0)-1).astype(int); hi=np.ceil(uv.max(0)+1).astype(int)
        gx,gy=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1)); q=np.stack([gx.ravel()+.5,gy.ravel()+.5],1)
        M=np.array([uv[0]-uv[2],uv[1]-uv[2]]).T
        if abs(np.linalg.det(M))<1e-9: continue
        l=np.linalg.solve(M,(q-uv[2]).T).T; l=np.c_[l,1-l.sum(1)]; m=(l>-.04).all(1); out.append(np.c_[np.clip(q[m]-.5,0,H-1).round(),l[m]@p3,np.full(m.sum(),t)])
    return np.concatenate(out)
sf=np.where(FP=='sword')[0]; R_=raster(sf); uvx=R_[:,0].astype(int); uvy=R_[:,1].astype(int); c=px[uvy,uvx].astype(int); pos=R_[:,2:5]
isred=(c[:,0]>105)&(c[:,1]<62)&(c[:,2]<72); print('texels vermelhos na espada',isred.sum(),'de',len(c))
ax=np.interp(pos[:,1],[.02,.14,.34,.45],[-.1435,-.1505,-.1555,-.157]); mir=pos.copy(); mir[:,0]=2*ax-pos[:,0]
good=~isred&(pos[:,1]<.40); tr=cKDTree(pos[good]*[1,.45,2.5]); q=np.where(isred)[0]; 
from scipy.ndimage import binary_dilation
mk=np.zeros((H,H),bool); mk[uvy[q],uvx[q]]=True; sm_=np.zeros((H,H),bool); sm_[uvy,uvx]=True; mk=binary_dilation(mk,iterations=7)&sm_; q=np.where(mk[uvy,uvx]&(pos[:,1]<.42))[0]; good&=~mk[uvy,uvx]; tr=cKDTree(pos[good]*[1,.45,2.5]); gi=np.where(good)[0]
d,nn_=tr.query(mir[q]*[1,.45,2.5]); src=c[gi[nn_]]; px[uvy[q],uvx[q]]=src
px=Image.fromarray(px)
enc={}
def webp(im,s,q): 
    b_=io.BytesIO(); im.resize((s,s),Image.LANCZOS).save(b_,'WEBP',quality=q,method=6); return b_.getvalue()
enc['base']=webp(px,2048,84); enc['nrm']=webp(Image.open('work/knight_warrior_3d_model_normal.png').convert('RGB'),1024,86); enc['rm']=webp(Image.open('work/knight_warrior_3d_model_rm.jpg').convert('RGB'),1024,75)
print({k:len(v) for k,v in enc.items()})
# escreve GLB
blob=bytearray(); bv=[]; ac=[]
def add(a,tgt=None,ty=None,mm=False):
    while len(blob)%4: blob.append(0)
    raw=a if isinstance(a,bytes) else a.tobytes(); v={'buffer':0,'byteOffset':len(blob),'byteLength':len(raw)}
    if tgt: v['target']=tgt
    bv.append(v); blob.extend(raw)
    if ty is None: return len(bv)-1
    A_={'bufferView':len(bv)-1,'componentType':{'float32':5126,'uint16':5123,'uint8':5121}[a.dtype.name],'count':len(a),'type':ty}
    if mm: A_['min']=a.min(0).tolist(); A_['max']=a.max(0).tolist()
    ac.append(A_); return len(ac)-1
J3={n:np.array(v) for n,v in J.items()}
G=np.array([-.157,.470,.0245]) # empunhadura
nodes=[]; meshes=[]
def mesh(fs,name,skin,origin):
    vs,f2=np.unique(F[fs],return_inverse=True); f2=f2.reshape(-1,3); a=vo[vs]
    at={'POSITION':add((P[a]-origin).astype(np.float32),34962,'VEC3',True),'NORMAL':add(NO[a].astype(np.float32),34962,'VEC3'),'TEXCOORD_0':add(UV[a].astype(np.float32),34962,'VEC2')}
    if skin: at['JOINTS_0']=add(o[vw[vs]].astype(np.uint8),34962,'VEC4'); at['WEIGHTS_0']=add(ww[vw[vs]].astype(np.float32),34962,'VEC4')
    meshes.append({'name':name,'primitives':[{'attributes':at,'indices':add(f2.astype(np.uint16).ravel(),34963,'SCALAR'),'material':0}]}); print(name,len(vs),len(f2)); return len(meshes)-1
mb=mesh((FP!='sword')&(FP!='shield'),'corpo',True,0); ms=mesh(FP=='sword','espada',False,G); mh=mesh(FP=='shield','escudo',False,J3['farmL'])
for n in names: nodes.append({'name':n,'translation':(J3[n]-(J3[PAR[n]] if PAR[n] else 0)).tolist()})
for n in names:
    ch=[idx[c] for c in names if PAR[c]==n]
    if ch: nodes[idx[n]]['children']=ch
def child(par,nd): nodes.append(nd); nodes[idx[par]].setdefault('children',[]).append(len(nodes)-1)
child('handR',{'name':'mao_espada','translation':(G-J3['handR']).tolist(),'children':[len(nodes)+1]}); nodes.append({'name':'espada','mesh':ms})
child('farmL',{'name':'escudo','mesh':mh})
nodes.append({'name':'corpo','mesh':mb,'skin':0}); nodes.append({'name':'cavaleiro','children':[0,len(nodes)-1]})
ib=np.tile(np.eye(4,dtype=np.float32),(nb,1,1)); 
for i,n in enumerate(names): ib[i,3,:3]=-J3[n]
g={'asset':{'version':'2.0','generator':'rig'},'scene':0,'scenes':[{'nodes':[len(nodes)-1]}],'nodes':nodes,'meshes':meshes,'skins':[{'joints':list(range(nb)),'skeleton':0,'inverseBindMatrices':add(ib.reshape(nb,16),None,'MAT4')}],
 'images':[{'bufferView':add(enc[k]),'mimeType':'image/webp','name':k} for k in('base','nrm','rm')],'samplers':[{'magFilter':9729,'minFilter':9987}],
 'textures':[{'sampler':0,'extensions':{'EXT_texture_webp':{'source':i}}} for i in range(3)],'extensionsUsed':['EXT_texture_webp'],
 'materials':[{'name':'cavaleiro','doubleSided':True,'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicRoughnessTexture':{'index':2}},'normalTexture':{'index':1}}]}
g['bufferViews']=bv; g['accessors']=ac
while len(blob)%4: blob.append(0)
g['buffers']=[{'byteLength':len(blob)}]; js=json.dumps(g,separators=(',',':')).encode(); js+=b' '*(-len(js)%4)
open(OUT,'wb').write(struct.pack('<III',0x46546C67,2,28+len(js)+len(blob))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(blob),0x004E4942)+bytes(blob)); print('glb',28+len(js)+len(blob))
px.save('work/base_fix.png')
