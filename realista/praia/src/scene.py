import bpy,sys,os,math,time,numpy as np
from mathutils import Vector,Matrix
from scipy.ndimage import gaussian_filter,map_coordinates
a=sys.argv[sys.argv.index('--')+1:]; SHOT=a[0]; FR=eval(a[1]); W=int(a[2]); SPP=int(a[3]); OUT=a[4]
SH=dict(aerial=dict(n=96,sim='big',s0=40,sky='kloofendal_48d_partly_cloudy_puresky',az=205,expo=1.),
 low=dict(n=96,sim='fine',s0=88,sky='industrial_sunset_02_puresky',az=80,expo=1.),
 palm=dict(n=84,sim='big',s0=150,sky='kloofendal_48d_partly_cloudy_puresky',az=305,expo=1.),
 sunset=dict(n=96,sim='big',s0=250,sky='industrial_sunset_02_puresky',az=99,expo=1.))
C=SH[SHOT]; FPS=24; rng=np.random.default_rng(11); day='48d' in C['sky']
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
link=lambda o:(sc.collection.objects.link(o),o)[1]
IMG=lambda p,nc=False:(lambda i:(setattr(i.colorspace_settings,'name','Non-Color') if nc else None,i)[1])(bpy.data.images.load(os.path.abspath(p),check_existing=True))
class N:
    def __init__(s,name):
        s.m=bpy.data.materials.new(name); s.m.use_nodes=True; s.t=s.m.node_tree; s.b=[n for n in s.t.nodes if n.type=='BSDF_PRINCIPLED'][0]; s.out=[n for n in s.t.nodes if n.type=='OUTPUT_MATERIAL'][0]
    def n(s,k,**p):
        x=s.t.nodes.new(k); [setattr(x,q,b) for q,b in p.items()]; return x
    def l(s,a,b): s.t.links.new(a,b)
    def put(s,i,v):
        if hasattr(v,'is_output'): s.l(v,i)
        elif isinstance(v,tuple) and len(v)==3 and i.type=='RGBA': i.default_value=(*v,1)
        else: i.default_value=v
    def set(s,**p):
        for k,v in p.items(): s.put(s.b.inputs[k.replace('_',' ')],v)
        return s
    def ma(s,op,a,b=0.,c=0.,clamp=False):
        x=s.n('ShaderNodeMath',operation=op,use_clamp=clamp); s.put(x.inputs[0],a); s.put(x.inputs[1],b); s.put(x.inputs[2],c); return x.outputs[0]
    def mix(s,f,a,b,bt='MIX'):
        x=s.n('ShaderNodeMix',data_type='RGBA',blend_type=bt); s.put(x.inputs[0],f); s.put(x.inputs[6],a); s.put(x.inputs[7],b); return x.outputs[2]
    def fm(s,f,a,b): x=s.n('ShaderNodeMix',data_type='FLOAT'); s.put(x.inputs[0],f); s.put(x.inputs[2],a); s.put(x.inputs[3],b); return x.outputs[0]
    def ss(s,x,a,b): r=s.n('ShaderNodeMapRange',interpolation_type='SMOOTHSTEP'); s.put(r.inputs[0],x); s.put(r.inputs[1],a); s.put(r.inputs[2],b); return r.outputs[0]
    def attr(s,name): x=s.n('ShaderNodeAttribute',attribute_name=name); y=s.n('ShaderNodeSeparateXYZ'); s.l(x.outputs['Vector'],y.inputs[0]); return x.outputs['Vector'],y.outputs
    def noise(s,v,sc,det=3.,rough=.5,w=None):
        x=s.n('ShaderNodeTexNoise'); 
        if w is not None: x.noise_dimensions='4D'; s.put(x.inputs['W'],w)
        s.put(x.inputs['Vector'],v); x.inputs['Scale'].default_value=sc; x.inputs['Detail'].default_value=det; x.inputs['Roughness'].default_value=rough; return x.outputs[0]
    def tex(s,p,v,sc,nc=False): m=s.n('ShaderNodeMapping'); s.put(m.inputs[0],v); m.inputs['Scale'].default_value=(sc,sc,sc); t=s.n('ShaderNodeTexImage'); t.image=IMG(p,nc); s.l(m.outputs[0],t.inputs[0]); return t.outputs[0]
    def bump(s,h,dist,st=1.,nrm=None): b=s.n('ShaderNodeBump'); s.put(b.inputs['Height'],h); s.put(b.inputs['Distance'],dist); s.put(b.inputs['Strength'],st); (nrm is not None) and s.l(nrm,b.inputs['Normal']); return b.outputs[0]
# ---------- world
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; nt=w.node_tree; bg=nt.nodes['Background']; e=nt.nodes.new('ShaderNodeTexEnvironment'); e.image=IMG(f"as/{C['sky']}_hy.exr",True); tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping')
mp.inputs['Rotation'].default_value[2]=math.radians(-36-C['az']); nt.links.new(tc.outputs['Generated'],mp.inputs[0]); nt.links.new(mp.outputs[0],e.inputs[0]); nt.links.new(e.outputs[0],bg.inputs[0]); w.cycles.sampling_method='MANUAL'; w.cycles.sample_map_resolution=1024
# ---------- water+sand heightfield
M=np.load(f"M_{C['sim']}.npz"); S=np.load(f"S_{C['sim']}.npy",mmap_mode='r'); B=M['B']; X0,YY=M['x'],M['y']; LX=float(M['LX']); dx=X0[1]-X0[0]; Y0,Y1=YY[0],YY[-1]; d0=float(M['d0']); comps=M['comps']; c0=math.sqrt(9.81*d0)
def tile(seed,s,n=512): r=np.random.default_rng(seed); q=gaussian_filter(r.normal(size=(n,n)),s,mode='wrap'); return q/q.std()
T1,T2,TB=tile(1,2.2),tile(2,6),tile(3,9)
samp=lambda T,x,y:map_coordinates(T,[(y%1)*T.shape[0],(x%1)*T.shape[1]],order=1,mode='grid-wrap')
CH=[]
for i in range(46):
    lam=10**rng.uniform(-.15,1.1); th=-math.pi/2+rng.normal(0,.55); k=2*math.pi/lam; CH.append((k*math.cos(th),k*math.sin(th),math.sqrt(9.81*k),.0042*lam**1.0,rng.random()*6.28))
def axis(c,near,step,lo,hi,g):
    r=[0.]; s=step
    while c+r[-1]<hi or c-r[-1]>lo:
        if r[-1]>near: s*=g
        r.append(r[-1]+s)
        if len(r)>3000: break
    r=np.array(r); q=np.r_[-r[:0:-1],r]+c; return q[(q>=lo)&(q<=hi)]
G=dict(aerial=(axis(0,34,.075,-60,60,1.05),axis(10,27,.075,-45,70,1.05)),
 low=(axis(2,2.6,.018,-900,900,1.022),np.r_[axis(-4.0,2.8,.014,-7,8500,1.018)]),
 palm=(axis(4,7,.05,-200,900,1.014),axis(-3,9,.055,-60,1500,1.02)),
 sunset=(axis(0,9,.045,-1500,1500,1.018),axis(-6,11,.045,-40,8500,1.015)))[SHOT]
gx,gy=G; NX,NY=len(gx),len(gy); print('grid',NX,NY,NX*NY)
PX,PY=np.meshgrid(gx,gy); fi=np.clip((PY-Y0)/dx,0,len(YY)-1.001); fj=((PX/dx-.5)%len(X0)); insim=(PY<=Y1); far=np.clip((PY-Y1)/60,0,1); near_b=np.clip((Y1-PY)/10,0,1)
def I(A,order=1): return map_coordinates(np.asarray(A,'f4'),[fi,fj],order=order,mode='grid-wrap')
bedz=I(B); land=np.clip(Y0-PY,0,None); inland=np.clip(-9-PY,0,None)
if SHOT!='low': bedz=np.where(PY<0,np.minimum(bedz,1.35+.02*inland),bedz)
bedz=bedz+(1-np.exp(-inland/9))*(.55+.16*samp(TB,PX/38,PY/38)); dry=np.clip((bedz-.42)/.35,0,1)
fp=0
bedz=bedz+dry*(1 if SHOT in('palm','aerial') else .35)*(.018*samp(T2,PX/9,PY/9)+.030*samp(TB,PX/14,PY/14)); 
if SHOT in('low','sunset','palm'):  # line of footprints
    yl=dict(low=-6.1,sunset=-4.9,palm=-5.4)[SHOT]
    for k in range(-14,40):
        cx=k*.68+rng.normal(0,.03); cy=yl+(.11 if k%2 else -.11)+.25*math.sin(cx*.35); q=((PX-cx)/.135)**2; yaw=.12*(1 if k%2 else -1); lx=(PX-cx)*math.cos(yaw)+(PY-cy)*math.sin(yaw); ly=-(PX-cx)*math.sin(yaw)+(PY-cy)*math.cos(yaw); wd=.046+.012*np.tanh(lx/.06); r=(np.abs(lx/.135)**2.6+(np.abs(ly)/wd)**2.4); 
        if SHOT=='low': continue
        bedz+= -.028*np.exp(-r**1.6)+.010*np.exp(-((r-1.75)/.55)**2)
me=bpy.data.meshes.new('sea'); ii=np.arange(NX*NY).reshape(NY,NX); q=np.stack([ii[:-1,:-1],ii[:-1,1:],ii[1:,1:],ii[1:,:-1]],-1).reshape(-1,4)
me.vertices.add(NX*NY); me.loops.add(q.size); me.polygons.add(len(q)); me.loops.foreach_set('vertex_index',q.ravel().astype('i4')); me.polygons.foreach_set('loop_start',np.arange(len(q),dtype='i4')*4); co=np.stack([PX,PY,bedz],-1).astype('f4'); me.vertices.foreach_set('co',co.ravel()); me.update(); me.shade_smooth()
AT={k:me.attributes.new(k,'FLOAT_VECTOR','POINT') for k in('A','B1','B2')}; sea=link(bpy.data.objects.new('sea',me))
n=N('sea'); vA,A=n.attr('A'); vB1,_=n.attr('B1'); vB2,_=n.attr('B2'); H,Fo,We=A[0],A[1],A[2]; pos=n.n('ShaderNodeNewGeometry').outputs['Position']
tn=n.n('ShaderNodeValue'); pw=n.n('ShaderNodeValue')
def dist(v):
    d=n.noise(v,2.3,2.); vv=n.n('ShaderNodeVectorMath',operation='ADD'); n.l(v,vv.inputs[0]); cb=n.n('ShaderNodeCombineXYZ'); k=n.ma('MULTIPLY',n.ma('SUBTRACT',d,.5),.55); n.l(k,cb.inputs[0]); n.l(n.ma('MULTIPLY',k,-.8),cb.inputs[1]); n.l(cb.outputs[0],vv.inputs[1]); r=[]
    for s in(1.7,5.5,19.):
        x=n.n('ShaderNodeTexVoronoi',feature='DISTANCE_TO_EDGE'); x.voronoi_dimensions='2D'; x.inputs['Scale'].default_value=s; x.inputs['Randomness'].default_value=1.; n.l(vv.outputs[0],x.inputs['Vector']); r.append(x.outputs[0])
    return r,d
(d1,n1),(d2,n2)=dist(vB1),dist(vB2); D=[n.fm(pw.outputs[0],b,a_) for a_,b in zip(d1,d2)]; nz=n.fm(pw.outputs[0],n2,n1)
dens=n.ma('MULTIPLY',Fo,n.ma('ADD',n.ma('MULTIPLY',nz,1.1),.45))
def lace(d,wid,g): return n.ss(n.ma('SUBTRACT',n.ma('MULTIPLY',dens,g),d),0.,wid)
foam=n.ma('MAXIMUM',n.ma('MULTIPLY',lace(D[0],.10,.30),n.ss(dens,.06,.35)),n.ma('MAXIMUM',n.ma('MULTIPLY',lace(D[1],.10,.42),n.ss(dens,.18,.55)),n.ma('MULTIPLY',lace(D[2],.2,.65),n.ss(dens,.30,.8))))
bub=n.ma('MULTIPLY',n.ss(D[2],.0,.22),.35); foam=n.ma('MULTIPLY',foam,n.ma('SUBTRACT',1.,bub)); foam=n.ma('MAXIMUM',foam,n.ss(dens,.75,1.15)); 
wat=n.ss(H,.0015,.008)
# sand
ripA=n.tex('as/aerial_beach_01_disp_1k.png',pos,1/5.,True); g1=n.noise(pos,420,2.); g2=n.noise(pos,38,4.,.6); big_=n.noise(pos,.7,3.)
gr=n.tex('as/sand_03_diff_1k.jpg',pos,1/1.3); lum=n.n('ShaderNodeRGBToBW'); n.l(gr,lum.inputs[0]); lv=n.ma('MULTIPLY',lum.outputs[0],7.2)
sandc=n.mix(big_,(.60,.47,.31),(.70,.57,.40)); sandc=n.mix(.55,sandc,n.mix(lv,(.30,.22,.14),(.72,.60,.44))); sandc=n.mix(n.ma('MULTIPLY',n.ss(g1,.58,.75),.35),sandc,(.22,.15,.09))
wetc=n.mix(1.,sandc,(.34,.30,.265),'MULTIPLY'); wetm=n.ss(n.ma('ADD',We,n.ma('MULTIPLY',n.ma('SUBTRACT',g2,.5),.25)),.05,.45); sand=n.mix(wetm,sandc,wetc)
# water colour by depth
def T(k): return n.ma('EXPONENT',n.ma('MULTIPLY',H,-k))
cb=n.n('ShaderNodeCombineColor'); [n.l(T(k),cb.inputs[i]) for i,k in enumerate((2.0,.55,.42))]
shal,deep=((.015,.30,.33),(.004,.085,.17)) if day else ((.02,.13,.15),(.006,.035,.06)); scat=n.mix(n.ss(H,.8,7.),shal,deep)
und=n.mix(1.,n.mix(wat,sand,n.mix(1.,sandc,(.62,.62,.6),'MULTIPLY')),cb.outputs[0],'MULTIPLY')
if day:
    cv=n.n('ShaderNodeTexVoronoi',feature='SMOOTH_F1'); cv.voronoi_dimensions='3D'; dv=n.n('ShaderNodeVectorMath',operation='ADD'); n.l(pos,dv.inputs[0]); cx=n.n('ShaderNodeCombineXYZ'); nq=n.noise(pos,1.1,1.,w=n.ma('MULTIPLY',tn.outputs[0],.6)); n.l(nq,cx.inputs[0]); n.l(n.ma('MULTIPLY',tn.outputs[0],.5),cx.inputs[2]); n.l(cx.outputs[0],dv.inputs[1]); n.l(dv.outputs[0],cv.inputs['Vector']); cv.inputs['Scale'].default_value=2.0
    ca=n.ma('POWER',cv.outputs[0],3.); und=n.mix(n.ma('MULTIPLY',n.ss(H,.08,.5),n.ma('MULTIPLY',ca,2.2),0,True),und,n.mix(1.,und,(1.7,1.7,1.6),'MULTIPLY'))
inv=n.n('ShaderNodeInvert'); n.l(cb.outputs[0],inv.inputs[1]); inv.inputs[0].default_value=1.; col=n.mix(1.,und,n.mix(1.,scat,inv.outputs[0],'MULTIPLY'),'ADD')
col=n.mix(n.ma('MULTIPLY',n.ss(Fo,.1,1.),.35),col,(.42,.62,.62) if day else (.35,.36,.36)); col=n.mix(foam,col,(.86,.88,.88))
tm=n.ma('MULTIPLY',tn.outputs[0],1.1); wv=n.ma('ADD',n.noise(pos,1.6,4.,.62,tm),n.ma('MULTIPLY',n.noise(pos,9.,3.,.6,n.ma('MULTIPLY',tn.outputs[0],2.2)),.22)); chopA=n.ss(H,.02,.9)
nrm=n.bump(wv,n.fm(chopA,.006,.16)); hs=n.ma('ADD',n.ma('MULTIPLY',n.ma('MULTIPLY',ripA,(1. if SHOT in('palm','aerial') else .3)),n.ma('SUBTRACT',1.,wetm)),n.ma('ADD',n.ma('MULTIPLY',g1,.05),n.ma('MULTIPLY',g2,.16))); ns=n.bump(hs,n.fm(wetm,.035,.0016)); 
nm=n.n('ShaderNodeMix',data_type='VECTOR'); n.l(wat,nm.inputs[0]); n.l(ns,nm.inputs[4]); n.l(nrm,nm.inputs[5]); nf=n.bump(n.ma('ADD',foam,n.ma('MULTIPLY',D[2],.5)),.018,n.ma('MULTIPLY',wat,.8),nm.outputs[1])
rough=n.fm(wat,n.fm(wetm,.95,.16),.045); rough=n.fm(foam,rough,.65)
n.set(Base_Color=col,Roughness=rough,IOR=1.34,Normal=nf,Specular_IOR_Level=n.fm(n.ma('MAXIMUM',wat,wetm),.15,.5)); me.materials.append(n.m)
def sea_update(f):
    k=C['s0']+f-1; t=float(M['T0'])+k/FPS; o=np.asarray(S[k]).astype('f4'); h=I(o[0]); F=I(o[1]); We_=I(gaussian_filter(o[2],2.2 if SHOT!='low' else 4,mode=('nearest','wrap')))
    ch=sum(a_*np.cos(kx*PX+ky*PY-w_*t+p_) for kx,ky,w_,a_,p_ in CH); sw=sum(a_*np.cos(w_*t+w_/c0*(PY-Y1)+2*np.pi*m_*PX/LX+p_) for a_,w_,m_,p_ in comps)
    surf=np.where(insim,I(B)+h,sw); ramp=np.clip((h-.25)/1.3,0,1); ramp=np.where(insim,ramp,1); z=np.where(insim&(PY<=Y1),np.where(h>.0015,np.maximum(surf,bedz-.002),bedz),surf)+ch*ramp
    if SHOT=='low': z=np.where(insim&(h<=.0015),bedz,z)
    u1,v1=PX-I(o[3]),PY-I(o[4]); u2,v2=PX-I(o[5]),PY-I(o[6])
    tb=(samp(T1,u1/3.2,v1/3.2)+.6*samp(T2,u1/3.2,v1/3.2)) if SHOT!='low' else .45*samp(T2,PX/2.5+.3*t,PY/2.5); z+=np.where(insim,np.clip(F-.3,0,1)*np.clip(h/.25,0,1)*.045*tb,0)
    dep=np.where(insim,h,d0+far*9+(PY>Y1+60)*3); F=np.where(insim,F,0)
    co[...,2]=z; me.vertices.foreach_set('co',co.ravel())
    for nme,v in(('A',(dep,F,We_)),('B1',(u1,v1,z*0)),('B2',(u2,v2,z*0))): AT[nme].data.foreach_set('vector',np.stack(v,-1).astype('f4').ravel())
    c=float(M['ph'][k]); pw.outputs[0].default_value=1-abs(2*c-1); tn.outputs[0].default_value=t; me.update()
# ---------- palms
lf=N('leaf'); lv_=lf.n('ShaderNodeAttribute',attribute_name='c').outputs['Fac']; lc=lf.mix(lv_,(.030,.075,.012),(.12,.17,.03)); lc=lf.mix(lf.ss(lv_,1.2,1.6),lc,(.26,.16,.07)); lf.set(Base_Color=lc,Roughness=.38,Specular_IOR_Level=.5); tr=lf.n('ShaderNodeBsdfTranslucent'); lf.l(lf.mix(1.,lc,(1.6,1.9,.8),'MULTIPLY'),tr.inputs[0]); mx=lf.n('ShaderNodeMixShader'); mx.inputs[0].default_value=.35; lf.l(lf.b.outputs[0],mx.inputs[1]); lf.l(tr.outputs[0],mx.inputs[2]); lf.l(mx.outputs[0],lf.out.inputs[0])
bk=N('bark'); uvn=bk.n('ShaderNodeTexCoord').outputs['UV']; bt=bk.tex('as/palm_bark_diff_1k.jpg',uvn,1.); bk.set(Base_Color=bk.mix(1.,bt,(1.9,1.75,1.6),'MULTIPLY'),Roughness=.85,Normal=bk.bump(bk.tex('as/palm_bark_disp_1k.png',uvn,1.,True),.05)); 
cn=N('coco').set(Base_Color=(.16,.17,.035),Roughness=.45)
class Palm:
    def __init__(s,loc,H,lean,azl,seed,nf=24,scale=1.,trunk=True):
        r=np.random.default_rng(seed); s.r=r; s.loc=np.array(loc,float); s.ph=r.random()*6; s.sc=scale; Kt=26
        tt=np.linspace(0,1,Kt); cx=lean*(tt**1.6)*1.0+.25*np.sin(tt*3)*lean*.3; s.path=np.stack([cx*math.cos(azl),cx*math.sin(azl),tt*H],-1); s.top=s.path[-1]
        if trunk:
            R=.17*(1-.42*tt)+.13*np.exp(-tt*16); R=R*(1+.05*np.sin(tt*H*2*np.pi/.16)); v=[];uv=[];ns=14
            for i in range(Kt):
                for j in range(ns+1): A_=j/ns*2*np.pi; v.append(s.path[i]+[R[i]*math.cos(A_),R[i]*math.sin(A_),0]); uv.append((j/ns,tt[i]*H/1.1))
            fc=[(i*(ns+1)+j,i*(ns+1)+j+1,(i+1)*(ns+1)+j+1,(i+1)*(ns+1)+j) for i in range(Kt-1) for j in range(ns)]; m=bpy.data.meshes.new('t'); m.from_pydata(np.array(v).tolist(),[],fc); m.uv_layers.new().data.foreach_set('uv',np.array([uv[k] for f_ in fc for k in f_],'f4').ravel()); m.materials.append(bk.m); m.shade_smooth(); o=link(bpy.data.objects.new('t',m)); o.location=loc
            for k in range(9):
                bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,radius=.125,location=s.loc+s.top+[.24*math.cos(k*2.4),.24*math.sin(k*2.4),-.28-.10*(k%3)]); o=bpy.context.object; o.scale=(1,1,1.22); o.data.shade_smooth(); o.data.materials.append(cn.m)
        s.fr=[]
        for k in range(nf):
            q=k/nf; s.fr.append(dict(az=k*2.39996+r.normal(0,.12),el=1.25-1.75*q+r.normal(0,.08),L=(3.7+r.normal(0,.25))*scale*(.75 if q<.12 else 1),dr=1.15+.5*q+r.normal(0,.12),tw=r.normal(0,.25),c=r.uniform(0,.8)+(1.3 if q>.93 else 0),ph=r.random()*6,j=r.normal(0,1,(2,52,2))))
        s.NL=52; f=[];c=[];b=0
        for fr in s.fr:
            for i in range(17): f.append((b+i*2,b+i*2+1,b+i*2+3,b+i*2+2)); 
            c+=[fr['c']*.8]*36; b+=36
            for sd in range(2):
                for i in range(s.NL):
                    f+= [(b,b+1,b+3,b+2),(b+2,b+3,b+5,b+4),(b+4,b+5,b+6)]; c+=[min(fr['c'],9)+.25*fr['j'][sd,i,0]]*7; b+=7
        s.me=bpy.data.meshes.new('fr'); s.nv=b; s.me.from_pydata(np.zeros((b,3)).tolist(),[],f); A_=s.me.attributes.new('c','FLOAT','POINT'); A_.data.foreach_set('value',np.clip(np.array(c,'f4'),0,3)); s.me.materials.append(lf.m); s.o=link(bpy.data.objects.new('fr',s.me)); s.o.location=loc; s.pose(0)
    def pose(s,t):
        V=[]; g=.55+.45*math.sin(t*.9+s.ph)*math.sin(t*.37+1)
        for fr in s.fr:
            n_=18; u=np.linspace(0,1,n_); az=fr['az']+.05*g*math.sin(t*1.7+fr['ph']); el=fr['el']+.05*math.sin(t*1.9+fr['ph']*2)*g+.05*g; ang=el-fr['dr']*u**1.35-(.09*math.sin(t*2.6+fr['ph'])*g)*u**2; ds=fr['L']/(n_-1); hd=np.array([math.cos(az),math.sin(az),0]); tg=np.cos(ang)[:,None]*hd+np.sin(ang)[:,None]*np.array([0,0,1]); tg[:,0]+=.10*g*u; P=s.top+np.r_[np.zeros((1,3)),np.cumsum(tg[:-1]*ds,0)]
            sd=np.array([-math.sin(az),math.cos(az),0]); up=np.cross(tg,sd); up*=np.sign(up[:,2:3]+1e-6); rw=(.035*(1-u)+.006)*s.sc; V.append(np.stack([P-sd*rw[:,None],P+sd*rw[:,None]],1).reshape(-1,3))
            us=np.linspace(.13,.995,s.NL); Pi=np.stack([np.interp(us,u,P[:,k]) for k in range(3)],-1); Ti=np.stack([np.interp(us,u,tg[:,k]) for k in range(3)],-1); Ui=np.stack([np.interp(us,u,up[:,k]) for k in range(3)],-1)
            ll=s.sc*.98*np.sin(np.pi*np.clip(us*.86+.1,0,1))**.7*(1.05-.35*us); fl=.10*np.sin(t*4.1+us*9+fr['ph'])*g
            for k,sg in enumerate((-1,1)):
                j=fr['j'][k]; sweep=.55+.75*us+.06*j[:,0]; d=(np.cos(sweep)[:,None]*sd*sg+np.sin(sweep)[:,None]*Ti)+Ui*(.22+.08*j[:,1])[:,None]; d/=np.linalg.norm(d,axis=1,keepdims=True); wd=.024*s.sc*(1.1-.4*us); side=np.cross(d,Ui); side/=np.linalg.norm(side,axis=1,keepdims=True); dn=np.array([0,0,-1.]); L_=(ll*(1+.07*j[:,0]))[:,None]; dro=(.42+fl+.1*j[:,1])[:,None]
                p1=Pi+d*L_*.45+dn*L_*dro*.16; p2=Pi+d*L_*.78+dn*L_*dro*.5; p3=Pi+d*L_*.98+dn*L_*dro*.95; w_=wd[:,None]; V.append(np.stack([Pi-side*w_*.35,Pi+side*w_*.35,p1-side*w_,p1+side*w_,p2-side*w_*.75,p2+side*w_*.75,p3],1).reshape(-1,3))
        s.me.vertices.foreach_set('co',np.concatenate(V).astype('f4').ravel()); s.me.update()
palms=[]
def zb(x,y): return float(bedz[np.abs(gy-y).argmin(),np.abs(gx-x).argmin()])-.05
def bush(x0,x1,y0,y1,N_,seed):
    r=np.random.default_rng(seed); src=[Palm((0,0,-50),.2,0,0,900+i,nf=15,scale=.42,trunk=False) for i in range(3)]
    for i in range(N_):
        x,y=r.uniform(x0,x1),r.uniform(y0,y1); o=link(bpy.data.objects.new('b',src[r.integers(3)].me)); s=r.uniform(.7,1.6); o.scale=(s,s,s*r.uniform(.7,1)); o.rotation_euler[2]=r.random()*6.28; o.location=(x,y,zb(x,y)-.1)
if SHOT=='aerial':
    for i,(x,y,H_,le,az) in enumerate([(-14,-11.0,8,2.6,1.4),(-9,-13.5,9,2.0,1.9),(-19,-13,8.5,2.2,1.2),(-3,-14.5,8,2,1.5),(5,-15,9,1.6,1.7),(-25,-12.5,9,2.4,1.3),(12,-13.5,8,2.6,1.4),(20,-12.5,8.6,2.4,1.7),(27,-13,8,2.5,1.5)]): palms.append(Palm((x,y,zb(x,y)),H_,le,az,i))
    def camf(f): q=f/C['n']; return (-9+10*q,-4.6+1.2*q,30-1.5*q),(-8.4+10*q,1.2+1.2*q,0),26,30,8
elif SHOT=='low':
    def camf(f): q=f/C['n']; return (1.5+.3*q,-4.95-.12*q,.74+.03*q),(2.1+.2*q,1.4,.16),22,1.7,4.5
elif SHOT=='palm':
    palms.append(Palm((7.2,-10.2,zb(7.2,-10.2)),6.4,3.9,1.35,3,nf=26))
    for i,(x,y,H_,le,az) in enumerate([(13,-11.5,8.5,2.4,1.2),(18,-10.8,7.4,3.2,1.5),(24,-12.5,9,2,1.7),(31,-11.5,8.3,2.8,1.3),(40,-13,9,2,1.5),(50,-12,8.5,2.6,1.4),(62,-13,9,2.4,1.6),(78,-12.5,9,2.4,1.4),(98,-13,9,2.6,1.5),(15.5,-15,9.5,1,2),(28,-16,10,1.2,1.7),(44,-16.5,10,1.4,1.5)]): palms.append(Palm((x,y,zb(x,y)),H_,le,az,20+i))
    bush(9,130,-24,-13.8,230,4)
    def camf(f): q=f/C['n']; return (-1.2+1.3*q,-7.2+.25*q,1.55+.08*q),(12,-3.6+.3*q,2.35),24,9.5,7
else:
    palms.append(Palm((6.3,-8.0,zb(6.3,-8.0)),4.9,2.6,2.6,41,nf=25)); palms.append(Palm((8.6,-6.8,zb(8.6,-6.8)),6.4,2.2,2.2,42)); palms.append(Palm((-13.5,-6.5,zb(-13.5,-6.5)),6.3,3.,.5,43)); bush(8.5,20,-11,-7.5,26,6)
    dk=N('dk').set(Base_Color=(.02,.02,.025),Roughness=.5).m; sl=N('sail').set(Base_Color=(.75,.72,.68),Roughness=.8).m
    def bm_(v,f,m): x=bpy.data.meshes.new('b'); x.from_pydata(v,[],f); x.materials.append(m); o=link(bpy.data.objects.new('b',x)); return o
    boat=[bm_([(-4,0,.9),(4.6,0,1.1),(3.2,0,-.2),(-3.4,0,-.2),(0,1,.95),(0,-1,.95)],[(0,4,1,2,3),(0,5,1,2,3)],dk),bm_([(.3,0,1.5),(.3,.05,12),(-3.8,0,1.6),(.7,0,1.4),(.6,.05,11),(4.4,0,1.3)],[(0,1,2),(3,4,5)],sl)]
    def camf(f): q=f/C['n']; return (-1.7+1.2*q,-17.5+1.2*q,3.3),(.1+.8*q,30,6.6),27,14,7
cam=bpy.data.cameras.new('c'); co_=link(bpy.data.objects.new('c',cam)); sc.camera=co_; cam.sensor_width=36; cam.dof.use_dof=True; cam.clip_start=.05; cam.clip_end=20000
shk={'aerial':.02,'low':.0015,'palm':.006,'sunset':.006}[SHOT]
for f in range(0,C['n']+2):
    p,tg,l,fd,fs=camf(f); j=np.array([math.sin(f*.11)+.5*math.sin(f*.23+1),math.sin(f*.09+2)+.4*math.sin(f*.27),math.sin(f*.13+4)])*shk; p=Vector(np.array(p)+j); co_.location=p; co_.rotation_mode='QUATERNION'; co_.rotation_quaternion=(Vector(tg)-p).to_track_quat('-Z','Y'); cam.lens=l; cam.dof.focus_distance=fd; cam.dof.aperture_fstop=fs; co_.keyframe_insert('location',frame=f); co_.keyframe_insert('rotation_quaternion',frame=f)
sc.render.engine='CYCLES'; cy=sc.cycles; cy.device='CPU'; cy.samples=SPP; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.03; cy.max_bounces=4; cy.diffuse_bounces=2; cy.glossy_bounces=2; cy.transmission_bounces=2; cy.sample_clamp_indirect=6; cy.sample_clamp_direct=0; cy.blur_glossy=.3
cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.denoising_input_passes='RGB_ALBEDO_NORMAL'
sc.render.use_persistent_data=True; sc.render.resolution_x=W; sc.render.resolution_y=W*9//16; sc.render.use_motion_blur=False; sc.frame_end=200
vl=sc.view_layers[0]; vl.use_pass_mist=True; w.mist_settings.start=20; w.mist_settings.depth=900
im=sc.render.image_settings; im.media_type='MULTI_LAYER_IMAGE'; im.file_format='OPEN_EXR_MULTILAYER'; im.color_depth='16'; im.exr_codec='DWAA'
for f in FR:
    fn=f'{OUT}/{SHOT}_{f:04d}.exr'
    if os.path.exists(fn): continue
    t0=time.time(); sea_update(f); [p.pose(f/FPS) for p in palms if not (SHOT=='palm' and False)]
    if SHOT=='sunset':
        for o in boat: o.location=(-95+f*.03,420,.15*math.sin(f*.05)); o.scale=(1.6,1.6,1.6)
    sc.frame_set(f); sc.render.filepath=os.path.abspath(fn)[:-4]; bpy.ops.render.render(write_still=True); print('FRAME',SHOT,f,round(time.time()-t0,1),flush=True)
