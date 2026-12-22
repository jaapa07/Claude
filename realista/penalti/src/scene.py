import bpy,sys,os,math,time,glob,numpy as np
from mathutils import Vector,Matrix,Euler
a=sys.argv[sys.argv.index('--')+1:]; SHOT=a[0]; FR=eval(a[1]); W=int(a[2]); SPP=int(a[3]); OUT=a[4]
rng=np.random.default_rng(7); G=-11.
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; col=sc.collection
# ---------- shots: T0 = world time at frame 1, sp = playback speed
SH=dict(
 ball =dict(n=52,T0=-3.2,sp=.8,cheer=0),
 back =dict(n=48,T0=-3.0,sp=.8,cheer=0),
 kick =dict(n=58,T0=-.72,sp=.5,cheer=0),
 net  =dict(n=70,T0=.02,sp=.4,cheer=1),
 fly  =dict(n=56,T0=0,sp=1,cheer=1),
 cele =dict(n=74,T0=0,sp=.6,cheer=1))
C=SH[SHOT]; FPS=24
def T_(f): return C['T0']+(f-1)/FPS*C['sp']
def link(o): col.objects.link(o); return o
def mesh(n,v,f,mats=(),uv=None,smooth=False):
    m=bpy.data.meshes.new(n); m.from_pydata(np.asarray(v).tolist(),[],np.asarray(f).tolist() if not isinstance(f,list) else f); 
    if uv is not None: m.uv_layers.new().data.foreach_set('uv',np.asarray(uv,'f4').ravel())
    for x in mats: m.materials.append(x)
    if smooth: m.shade_smooth()
    return m
def obj(n,m): return link(bpy.data.objects.new(n,m))
class N:
    def __init__(s,name):
        s.m=bpy.data.materials.new(name); s.m.use_nodes=True; s.t=s.m.node_tree; s.b=[n for n in s.t.nodes if n.type=='BSDF_PRINCIPLED'][0]
    def n(s,k,**p):
        x=s.t.nodes.new(k); 
        for a,b in p.items(): setattr(x,a,b)
        return x
    def l(s,a,b): s.t.links.new(a,b)
    def set(s,**p):
        for k,v in p.items():
            i=s.b.inputs[k.replace('_',' ')]; 
            if hasattr(v,'is_output'): s.l(v,i)
            else: i.default_value=v
        return s
    def math(s,op,a,b=0.):
        x=s.n('ShaderNodeMath',operation=op)
        for i,v in enumerate((a,b)):
            if hasattr(v,'is_output'): s.l(v,x.inputs[i])
            else: x.inputs[i].default_value=v
        return x.outputs[0]
    def mix(s,f,a,b,bt='MIX'):
        x=s.n('ShaderNodeMix',data_type='RGBA',blend_type=bt)
        for i,v in ((0,f),(6,a),(7,b)):
            if hasattr(v,'is_output'): s.l(v,x.inputs[i])
            else: x.inputs[i].default_value=v
        return x.outputs[2]
def simple(name,c,r=.6,**k): return N(name).set(Base_Color=(*c,1),Roughness=r,**k).m
def emis(name,c,st):
    n=N(name); n.set(Base_Color=(0,0,0,1),Emission_Color=(*c,1),Emission_Strength=st); n.m.cycles.emission_sampling='NONE'; return n.m
IMG=lambda p,nc=False:(lambda i:(setattr(i.colorspace_settings,'name','Non-Color') if nc else None,i)[1])(bpy.data.images.load(os.path.abspath(p),check_existing=True))
# ---------- grass
def grassmat(blade):
    n=N('grass%d'%blade); geo=n.n('ShaderNodeNewGeometry'); mp=n.n('ShaderNodeMapping'); 
    mp.inputs['Location'].default_value=(36/72,14/111,0); mp.inputs['Scale'].default_value=(1/72,1/111,1); n.l(geo.outputs['Position'],mp.inputs['Vector'])
    t=n.n('ShaderNodeTexImage',extension='EXTEND'); t.image=IMG('tex/pitch.png',True); n.l(mp.outputs[0],t.inputs[0]); s=n.n('ShaderNodeSeparateColor'); n.l(t.outputs[0],s.inputs[0]); L,ST,WR=s.outputs[0],s.outputs[1],s.outputs[2]
    c=n.mix(ST,(.026,.070,.012,1),(.060,.130,.020,1))
    if blade:
        at=n.n('ShaderNodeAttribute',attribute_name='h'); c=n.mix(at.outputs['Fac'],(.018,.035,.006,1),c); 
        rn=n.n('ShaderNodeAttribute',attribute_name='r'); c=n.mix(n.math('MULTIPLY',rn.outputs['Fac'],.5),c,(.13,.17,.035,1))
        c=n.mix(n.math('MULTIPLY',L,n.math('GREATER_THAN',at.outputs['Fac'],.25)),c,(.78,.80,.76,1))
        n.set(Base_Color=c,Roughness=.42,Transmission_Weight=0.,Specular_IOR_Level=.45)
        tr=n.n('ShaderNodeBsdfTranslucent'); n.l(c,tr.inputs[0]); mx=n.n('ShaderNodeMixShader'); mx.inputs[0].default_value=.3; n.l(n.b.outputs[0],mx.inputs[1]); n.l(tr.outputs[0],mx.inputs[2])
        out=[x for x in n.t.nodes if x.type=='OUTPUT_MATERIAL'][0]; n.l(mx.outputs[0],out.inputs[0])
    else:
        nz=n.n('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=55; nz.inputs['Detail'].default_value=3; n.l(geo.outputs['Position'],nz.inputs['Vector'])
        c=n.mix(n.math('MULTIPLY',nz.outputs[0],.75),c,(.012,.03,.005,1)); c=n.mix(WR,c,(.07,.045,.022,1)); c=n.mix(1.,c,(.5,.5,.5,1),'MULTIPLY'); c=n.mix(L,c,(.5,.52,.48,1))
        bp=n.n('ShaderNodeBump'); bp.inputs['Strength'].default_value=.5; bp.inputs['Distance'].default_value=.02; n.l(nz.outputs[0],bp.inputs['Height'])
        n.set(Base_Color=c,Roughness=1.,Specular_IOR_Level=0.,Normal=bp.outputs[0])
    return n.m
gm0,gm1=grassmat(0),grassmat(1)
obj('pitch',mesh('p',[(-41,-18,0),(41,-18,0),(41,101,0),(-41,101,0)],[(0,1,2,3)],[gm0]))
obj('track',mesh('p',[(-90,-70,-.02),(90,-70,-.02),(90,150,-.02),(-90,150,-.02)],[(0,1,2,3)],[simple('tr',(.03,.032,.038),.6)]))
def patch(name,nb,h,w):
    x=rng.random((nb,2))-.5; an=rng.random(nb)*6.28; H=h*(.6+.6*rng.random(nb)); wd=w*(.7+.6*rng.random(nb)); ln=rng.normal(0,.35,(nb,2))
    d=np.stack([np.cos(an),np.sin(an)],1)*wd[:,None]/2; v=np.zeros((nb,5,3))
    for i,(t,k) in enumerate(((0,1),(0,-1),(.55,.8),(.55,-.8),(1,0))):
        v[:,i,:2]=x+d*k+ln*(t**1.8*H)[:,None]; v[:,i,2]=t*H*(1-.12*t)
    b=np.arange(nb)[:,None]*5; q=(b+[0,1,3,2]).tolist()+(b+[2,3,4]).tolist()
    m=mesh(name,v.reshape(-1,3),q,[gm1]); 
    A=m.attributes.new('h','FLOAT','POINT'); A.data.foreach_set('value',np.tile([0,0,.6,.6,1],nb).astype('f4'))
    A=m.attributes.new('r','FLOAT','POINT'); A.data.foreach_set('value',np.repeat(rng.random(nb)**2,5).astype('f4')); return m
def grass(cx,cy,r1,r2,look=None):
    near=[patch('gn%d'%i,15000,.024,.0030) for i in range(3)]; far=[patch('gf%d'%i,3200,.024,.0065) for i in range(2)]
    for x in np.arange(math.floor(cx-r2),cx+r2):
        for y in np.arange(max(-17,math.floor(cy-r2)),cy+r2):
            d=math.hypot(x-cx,y-cy)
            if d>r2: continue
            if look is not None and d>2 and (Vector((x-cx,y-cy)).normalized().dot(look.normalized())<.6): continue
            o=obj('g',(near if d<r1 else far)[rng.integers(2)]); o.location=(x,y,0); o.rotation_euler[2]=rng.integers(4)*math.pi/2
# ---------- stadium
HX,HY,RC,CY=42.,60.,14.,41.5
def path(d,n=72):
    r=RC+d; pts=[];nrm=[]
    cor=[(HX-RC,HY-RC,0),(-HX+RC,HY-RC,90),(-HX+RC,-HY+RC,180),(HX-RC,-HY+RC,270)]
    for cx,cy,a0 in cor:
        for k in range(13):
            A=math.radians(a0+k*7.5); pts.append((cx+r*math.cos(A),cy+r*math.sin(A)+CY)); nrm.append((math.cos(A),math.sin(A)))
    return np.array(pts),np.array(nrm)
def sweep(name,prof,mat,uvw=None):
    v=[];n=52
    for d,z in prof: p,_=path(d); v.append(np.c_[p,np.full(n,z)])
    f=[];uv=[]; p,_=path(prof[0][0]); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.r_[p,p[:1]],axis=0),axis=1))]
    for i in range(len(prof)-1):
        for k in range(n):
            f.append((i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k))
            if uvw: uv+=[(-L[k]/uvw,i),(-L[k+1]/uvw,i),(-L[k+1]/uvw,i+1),(-L[k]/uvw,i+1)]
    return obj(name,mesh(name,np.concatenate(v),f,[mat],uv if uvw else None))
conc=simple('conc',(.10,.105,.12),.8); dark=simple('dk',(.02,.022,.028),.7)
def stair(d0,z0,n,dd,dz):
    p=[(d0,0 if z0<5 else z0-1.6),(d0,z0)]
    for r in range(n): p+=[(d0+(r+1)*dd,z0+r*dz),(d0+(r+1)*dd,z0+(r+1)*dz)]
    return p
LOW=(1.,1.3,28,.82,.42); UP=(23.,17.,22,.84,.60)
sweep('low',stair(*LOW),conc); sweep('up',stair(*UP),conc); sweep('und',[(23,15.4),(42,15.4)],dark)
sweep('wall',[(42,0),(42,42)],dark)
rf=simple('roof',(.16,.17,.19),.5); sweep('roof',[(9,38),(9,39.5),(43,43),(43,42),(9,38)],rf)
for r in (14,20,27,34): sweep('truss',[(r,37.6+(r-9)*.11),(r+.35,37.6+(r-9)*.11)],dark)
def ledmat(st):
    n=N('led'); t=n.n('ShaderNodeTexImage'); t.image=IMG('tex/led.png'); u=n.n('ShaderNodeTexCoord'); n.l(u.outputs['UV'],t.inputs[0]); n.set(Base_Color=(0,0,0,1),Emission_Color=t.outputs[0],Emission_Strength=st,Roughness=.3); n.m.cycles.emission_sampling='NONE'; return n.m
lm=ledmat(1.3)
sweep('ribbon',[(22.9,15.5),(22.9,16.7)],ledmat(.8),38)
def board(p0,p1,k):
    p0,p1=np.array(p0),np.array(p1); L=np.linalg.norm(p1-p0); u=L/30
    obj('bd',mesh('bd',[(*p0,.03),(*p1,.03),(*p1,.98),(*p0,.98)],[(0,1,2,3)],[lm],[(k+u,0),(k,0),(k,1),(k+u,1)]))
board((38.5,-15.9+0),(38.5,99),0); board((-38.5,99),(-38.5,-15.9),.3); board((-38,-17.3),(38,-17.3),.12); board((38,100.5),(-38,100.5),.5)
# lamps: visible panels + area lights
lampm=emis('lamp',(1,.97,.92),22.)
lp,ln=path(8.8); v=[];f=[]
seglen=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.r_[lp,lp[:1]],axis=0),axis=1))]
for s in np.arange(1,seglen[-1],2.1):
    if (s%27)>19: continue
    k=np.searchsorted(seglen,s)-1; q=(s-seglen[k])/(seglen[k+1]-seglen[k]); p=lp[k]*(1-q)+lp[(k+1)%52]*q; t=lp[(k+1)%52]-lp[k]; t/=np.linalg.norm(t)
    for z in (38.2,39.0):
        b=len(v); 
        for a1,z1 in((-.75,0),(.75,0),(.75,.55),(-.75,.55)): v.append((*(p+t*a1-ln[k]*.15),z+z1))
        f.append((b,b+1,b+2,b+3))
obj('lamps',mesh('lamps',v,f,[lampm]))
def area(loc,tgt,e,sx,sy,c=(1,.965,.91)):
    l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=e; l.color=c; l.spread=math.radians(130); o=link(bpy.data.objects.new('a',l)); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False
E=95000*.19
for sx in (-1,1):
    for y in (2,41,80): area((sx*48,y,38),(0,min(max(y,0),70),0),E*(2.3 if sx<0 else .45),12,2.5)
area((0,-26,38),(0,12,0),E*.9,18,2.5); area((0,109,38),(0,60,0),E*.9,18,2.5)
# broad fill so the stands read
for sx in (-1,1): area((sx*30,41,46),(sx*62,41,12),1700*1.5,60,6,(.9,.95,1))
area((0,-6,46),(0,-34,10),1300*1.5,50,6,(.9,.95,1)); area((0,92,46),(0,120,10),1300*1.5,50,6,(.9,.95,1))
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.012,.022,.06,1); w.node_tree.nodes['Background'].inputs[1].default_value=.9
# ---------- goal
wh=simple('post',(.85,.85,.85),.25); 
def tube(p,q,r=.06,mat=wh):
    p,q=Vector(p),Vector(q); bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=(q-p).length+r*.6,location=(p+q)/2,vertices=32); o=bpy.context.object; o.rotation_euler=(q-p).to_track_quat('Z','Y').to_euler(); o.data.shade_smooth(); o.data.materials.append(mat)
for g,s in((G,-1),(94.,1)):
    for x in(-3.72,3.72):
        tube((x,g,0),(x,g,2.5)); tube((x,g,2.47),(x,g+s*.95,2.40),.025); tube((x,g+s*.95,2.40),(x,g+s*2.05,0),.02)
    tube((-3.72,g,2.5),(3.72,g,2.5))
ND=np.load('tex/net.npz'); NP,NB=ND['P'],ND['B']; netm=simple('net',(.8,.8,.8),.6)
r_,c_=NP.shape[1:3]; ii=np.arange(r_*c_).reshape(r_,c_); qf=np.stack([ii[:-1,:-1],ii[:-1,1:],ii[1:,1:],ii[1:,:-1]],-1).reshape(-1,4)
netme=mesh('net',ND['rest'].reshape(-1,3),qf,[netm]); no=obj('net',netme); 
def wire(o,t):
    m=o.modifiers.new('w','WIREFRAME'); m.thickness=t; m.use_even_offset=False; m.use_boundary=True
wire(no,.0065)
sv=[];sf=[]
for x in(-3.66,3.66):
    b=len(sv); q=ND['rest'][:,0]; K=20
    for i in range(r_):
        for k in range(K+1): sv.append((x,q[i,1]+( -11-q[i,1])*k/K,q[i,2]))
    for i in range(r_-1):
        for k in range(K): sf.append((b+i*(K+1)+k,b+i*(K+1)+k+1,b+(i+1)*(K+1)+k+1,b+(i+1)*(K+1)+k))
wire(obj('snet',mesh('sn',sv,sf,[netm])),.0065)
fo=obj('net2',mesh('n2',ND['rest'].reshape(-1,3)*[1,-1,1]+[0,83,0],qf,[netm])); wire(fo,.0065)
# ---------- ball
def ballpos(T):
    if T<=0: return np.array([0,0,.112])
    if T<.30: 
        T1=.42; return np.array([2.6*T/T1,-11*T/T1,.11+(2.0-.11)*T/T1+4.9*(T1*T-T*T)*.55])
    k=min((T-.30)*240,len(NB)-1.001); i=int(k); return NB[i]*(1-k+i)+NB[i+1]*(k-i)
bpy.ops.mesh.primitive_uv_sphere_add(segments=256,ring_count=128,radius=.11); ball=bpy.context.object; bm=ball.data; bm.shade_smooth()
co=np.empty(len(bm.vertices)*3); bm.vertices.foreach_get('co',co); co=co.reshape(-1,3); H=np.load('tex/ballh.npy'); u=co/.11
yy=np.clip(((np.pi/2-np.arcsin(np.clip(u[:,2],-1,1)))/np.pi*H.shape[0]).astype(int),0,H.shape[0]-1); xx=((np.arctan2(u[:,1],u[:,0])+np.pi)/2/np.pi*H.shape[1]).astype(int)%H.shape[1]
co*=(1-.012*(1-H[yy,xx]))[:,None]; bm.vertices.foreach_set('co',co.ravel())
n=N('ball'); g=n.n('ShaderNodeTexCoord'); outs=[]
for p in('tex/ball.png','tex/ballh.png'):
    t=n.n('ShaderNodeTexEnvironment'); t.image=IMG(p,p.endswith('h.png')); mp=n.n('ShaderNodeMapping'); mp.inputs['Rotation'].default_value=(0,0,math.pi/2*0); n.l(g.outputs['Object'],mp.inputs[0]); n.l(mp.outputs[0],t.inputs[0]); outs.append(t.outputs[0])
# env-texture lookup u is mirrored vs. ours; pattern is symmetric so geometry uses the same lookup below
bp=n.n('ShaderNodeBump'); bp.inputs['Distance'].default_value=.0012; bp.inputs['Strength'].default_value=.7; n.l(outs[1],bp.inputs['Height']); n.set(Base_Color=outs[0],Roughness=.33,Normal=bp.outputs[0],Coat_Weight=.25,Coat_Roughness=.2); bm.materials.clear(); bm.materials.append(n.m)
ball.rotation_mode='XYZ'
for f in range(0,C['n']+2):
    T=T_(f); ball.location=ballpos(T); ball.rotation_euler=(.5+max(0,T)*(-9 if T<.45 else -9*.45/max(T,.01)-3*(1-.45/max(T,.01))),.3,.7+max(0,min(T,.5))*14); ball.keyframe_insert('location',frame=f); ball.keyframe_insert('rotation_euler',frame=f)
def fcs(act): return act.layers[0].strips[0].channelbags[0].fcurves
for c in fcs(ball.animation_data.action):
    for k in c.keyframe_points: k.interpolation='LINEAR'
# ---------- players
SKIN={}
def player(name,clip,loc,rot,cf0,T_at_cf0,kit,gloves=None,skin=(1,1,1),speed=1.):
    """clip frame cf0 happens at world time T_at_cf0"""
    bf=set(bpy.data.objects); bpy.ops.import_scene.fbx(filepath='chr/Shannon.fbx'); new=set(bpy.data.objects)-bf; arm=[o for o in new if o.type=='ARMATURE'][0]; ms=[o for o in new if o.type=='MESH']
    bf=set(bpy.data.objects); bpy.ops.import_scene.fbx(filepath=f'anim/{clip}.fbx'); an=[o for o in set(bpy.data.objects)-bf if o.type=='ARMATURE'][0]; act=an.animation_data.action.copy()
    k=FPS/C['sp']/30/speed; 
    f_at=lambda cf:1+((cf-cf0)/30/speed+T_at_cf0-C['T0'])/C['sp']*FPS
    for c in fcs(act):
        n_=len(c.keyframe_points); q=np.empty(n_*2,'f4'); c.keyframe_points.foreach_get('co',q); q[0::2]=[f_at(x) for x in q[0::2]]; c.keyframe_points.foreach_set('co',q)
        for kp in c.keyframe_points: kp.interpolation='LINEAR'
        c.update()
    arm.animation_data_create(); arm.animation_data.action=act
    try: arm.animation_data.action_slot=act.slots[0]
    except Exception as e: print('slot',e)
    for o in set(bpy.data.objects)-bf: bpy.data.objects.remove(o)
    root=link(bpy.data.objects.new(name,None)); arm.parent=root; root.location=loc; root.rotation_euler[2]=rot
    for o in ms:
        part=o.name.split('_')[1].split('.')[0]; m=o.data.materials[0].copy(); o.data.materials[0]=m; nt=m.node_tree; b=[x for x in nt.nodes if x.type=='BSDF_PRINCIPLED'][0]
        o.modifiers.new('s','SUBSURF').render_levels=1 if part in('Body','Shirt','Shorts','Socks') else 0
        sk=b.inputs['Base Color'].links[0].from_socket if b.inputs['Base Color'].links else None
        tint=kit.get(part) or (skin if part=='Body' else None)
        if tint and sk:
            x=nt.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; nt.links.new(sk,x.inputs[6]); x.inputs[7].default_value=(*tint,1); s2=x.outputs[2]
            if part=='Body' and gloves:
                at=nt.nodes.new('ShaderNodeAttribute'); at.attribute_name='glove'; y=nt.nodes.new('ShaderNodeMix'); y.data_type='RGBA'; nt.links.new(at.outputs['Fac'],y.inputs[0]); nt.links.new(s2,y.inputs[6]); y.inputs[7].default_value=(*gloves,1); s2=y.outputs[2]
            nt.links.new(s2,b.inputs['Base Color'])
        if part=='Body': 
            b.inputs['Subsurface Weight'].default_value=.12; b.inputs['Subsurface Radius'].default_value=(.012,.005,.003); b.inputs['Subsurface Scale'].default_value=.6
            for l in list(b.inputs['Roughness'].links): nt.links.remove(l)
            b.inputs['Roughness'].default_value=.42
            if gloves:
                me=o.data; hb={g.index for g in o.vertex_groups if 'Hand' in g.name}; wv=np.array([min(1,sum(g.weight for g in v.groups if g.group in hb)) for v in me.vertices],'f4'); A=me.attributes.new('glove','FLOAT','POINT'); A.data.foreach_set('value',(wv>.5).astype('f4'))
                q=np.empty(len(wv)*3,'f4'); me.vertices.foreach_get('co',q); nn=np.empty(len(wv)*3,'f4'); me.vertices.foreach_get('normal',nn); s=1/ o.matrix_world.to_scale()[0]; q=q.reshape(-1,3)+nn.reshape(-1,3)*(wv>.5)[:,None]*.0075*s; me.vertices.foreach_set('co',q.ravel())
        elif part in('Shirt','Shorts','Socks'):
            for l in list(b.inputs['Roughness'].links): nt.links.remove(l)
            b.inputs['Roughness'].default_value=.62; b.inputs['Specular IOR Level'].default_value=.3; b.inputs['Sheen Weight'].default_value=.15
        if part in('Shirt','Shorts'):
            for x in nt.nodes:
                if x.type=='NORMAL_MAP': x.inputs['Strength'].default_value=2.0
        if part=='Hair':
            if sk:
                x=nt.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; nt.links.new(sk,x.inputs[6]); x.inputs[7].default_value=(.35,.3,.27,1); nt.links.new(x.outputs[2],b.inputs['Base Color'])
            for q in('Roughness','Specular IOR Level','Specular Tint'):
                for l in list(b.inputs[q].links): nt.links.remove(l)
            b.inputs['Roughness'].default_value=.55; b.inputs['Specular IOR Level'].default_value=.12
        for i in('Metallic',):
            for l in list(b.inputs[i].links): nt.links.remove(l)
            b.inputs[i].default_value=0
    return root
YEL=dict(Shirt=(.88,.50,.02),Shorts=(.018,.045,.24),Socks=(.85,.85,.85)); GK=dict(Shirt=(.02,.42,.22),Shorts=(.012,.05,.035),Socks=(.02,.42,.22))
KL=(1.0,2.82,0); TAN=(.80,.60,.47)
def striker_kick(): player('st','Soccer_Penalty_Kick',KL,0,24,0,YEL,skin=TAN)
def keeper_idle(): player('gk','Goalkeeper_Idle',(0,G+.15,0),math.pi,1,C['T0']-.4,GK,gloves=(.95,.25,.03))
def keeper_dive(): player('gk','Goalkeeper_Diving_Save',(-.1,G+.1,0),math.pi,28,.385,GK,gloves=(.95,.25,.03))
# ---------- crowd
names=[os.path.basename(x)[:-4] for x in sorted(glob.glob('crowd/*.npz'))]; CR={k:dict(np.load(f'crowd/{k}.npz')) for k in names}
cm={}
def cmat(c,i):
    if (c,i) not in cm:
        n=N(f'c_{c}{i}'); p=f'crowd/{c}_{i}.png'; at=n.n('ShaderNodeAttribute',attribute_name='tint')
        if os.path.exists(p): t=n.n('ShaderNodeTexImage'); t.image=IMG(p); base=t.outputs[0]
        else: base=None
        b2=n.mix(at.outputs['Alpha'],base if base else (.05,.04,.03,1),at.outputs['Color']); n.set(Base_Color=b2,Roughness=.75,Specular_IOR_Level=.2); cm[c,i]=n.m
    return cm[c,i]
TEAM=[(.62,.38,.03)]*7+[(.03,.06,.25)]*3+[(.5,.5,.5)]*3+[(.03,.14,.07)]*1+[(.03,.03,.035)]*5+[(.14,.14,.15)]*3+[(.28,.03,.03)]
seatm=simple('seat',(.02,.04,.13),.45)
NP_=8; blocks=[]
for bi in range(14):
    vs=0;F=[];UV=[];MI=[];TI=[];per=[];mats=[seatm]
    for k in range(NP_):
        if rng.random()<.04: continue
        c=names[rng.integers(len(names))]; d=CR[c]
        clip=rng.choice(['Cheering','Victory','Cheering','Cheering_2','Clapping'] if C['cheer'] else ['Breathing_Idle','Breathing_Idle','Clapping','Cheering_2','Cheering'])
        h=.93+.12*rng.random(); per.append((c,'P_'+clip,rng.random()*4,(k-3.5)*.56+rng.normal(0,.05),rng.normal(0,.05),h,rng.normal(0,.22),vs))
        F.append(d['F']+vs); vs+=len(d['V']); UV.append(d['UV'].reshape(-1,2)); t=TEAM[rng.integers(len(TEAM))]; cl=d['CLO']; q=np.zeros((len(cl),4),'f4'); q[cl==1]=(*t,.93); 
        q[cl==2]=(*((.012,.009,.007) if rng.random()<.8 else (.10,.05,.02)),1); TI.append(np.repeat(q,3,0)); base=len(mats); mats+=[cmat(c,i) for i in range(int(d['nimg']))]; MI.append(d['MI']+base)
    # seats
    sv=[];sF=[]
    for k in range(NP_):
        x=(k-3.5)*.56
        for (x0,x1,y0,y1,z0,z1) in((x-.22,x+.22,.18,.55,.40,.44),(x-.22,x+.22,.52,.57,.42,.80)):
            b=vs+len(sv); sv+=[(X,Y,Z) for Z in(z0,z1) for Y in(y0,y1) for X in(x0,x1)]
            for q in((0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)): sF+= [(b+q[0],b+q[1],b+q[2]),(b+q[0],b+q[2],b+q[3])]
    F.append(np.array(sF)); UV.append(np.zeros((len(sF)*3,2))); TI.append(np.zeros((len(sF)*3,4),'f4')); MI.append(np.zeros(len(sF),int))
    F=np.concatenate(F); m=bpy.data.meshes.new(f'cb{bi}'); nv=vs+len(sv); m.vertices.add(nv); m.loops.add(len(F)*3); m.polygons.add(len(F)); m.loops.foreach_set('vertex_index',F.ravel().astype('i4')); m.polygons.foreach_set('loop_start',np.arange(len(F),dtype='i4')*3)
    for x in mats: m.materials.append(x)
    m.polygons.foreach_set('material_index',np.concatenate(MI).astype('i4')); m.uv_layers.new().data.foreach_set('uv',np.concatenate(UV).astype('f4').ravel())
    A=m.color_attributes.new('tint','FLOAT_COLOR','CORNER'); A.data.foreach_set('color',np.concatenate(TI).ravel()); blocks.append((m,per,np.array(sv),nv))
def crowd_pose(t):
    for m,per,sv,nv in blocks:
        out=np.zeros((nv,3)); 
        for c,clip,ph,x,y,h,r,o in per:
            d=CR[c]; PM=d[clip]; k=((t+ph)*15)%(2*len(PM)-2); k=k if k<len(PM)-1 else 2*len(PM)-2-k; i=min(int(k),len(PM)-2); M=PM[i]*(1-k+i)+PM[i+1]*(k-i)
            v=np.c_[d['V'],np.ones(len(d['V']))]; B=M[d['I']]; p=np.einsum('nk,nkij,nj->ni',d['W'],B,v)[:,:3]*h; cr,sr=math.cos(r),math.sin(r)
            hx=M[0][:3,3]*0; out[o:o+len(p)]=np.c_[p[:,0]*cr-p[:,1]*sr+x,p[:,0]*sr+p[:,1]*cr+y,p[:,2]]
        out[nv-len(sv):]=sv; m.vertices.foreach_set('co',out.astype('f4').ravel()); m.update()
crowd_pose(0)
cc=0
CAMD=dict(ball=(0,1),back=(0,-1),kick=(1,.1),net=(0,1),fly=None,cele=(0,-1))[SHOT]; CAMP=dict(ball=(0,-1),back=(0,6),kick=(-4,-1),net=(1,-15),fly=None,cele=(0,9))[SHOT]
for (d0,z0,nr,dd,dz),occ in((LOW,.96),(UP,.92)):
    for r in range(nr):
        p,nm=path(d0+(r+.45)*dd); P2=np.r_[p,p[:1]]; sl=np.linalg.norm(np.diff(P2,axis=0),axis=1); cs=np.r_[0,np.cumsum(sl)]
        s=2.6
        while s<cs[-1]-2:
            k=np.searchsorted(cs,s)-1; q=(s-cs[k])/sl[k]; x=P2[k]*(1-q)+P2[k+1]*q; t=(P2[k+1]-P2[k])/sl[k]; aisle=1.3 if int(s/4.55)%4==3 else 0
            s+=4.55+aisle
            if rng.random()>occ: continue
            if CAMD is not None:
                v=Vector((x[0]-CAMP[0],x[1]-CAMP[1])).normalized()
                if v.dot(Vector(CAMD).normalized())<.55: continue
            o=obj('c',blocks[rng.integers(len(blocks))][0]); o.location=(x[0],x[1],z0+r*dz); o.rotation_euler[2]=math.atan2(t[1],t[0]); cc+=1
print('blocks',cc)
# ---------- shots
cam=bpy.data.cameras.new('c'); co_=link(bpy.data.objects.new('c',cam)); sc.camera=co_; cam.sensor_width=36; cam.dof.use_dof=True; cam.dof.aperture_blades=0; cam.clip_end=500
def ease(x): return x*x*(3-2*x)
def shake(f,a): return np.array([math.sin(f*.21)+.6*math.sin(f*.47+1),math.sin(f*.17+2)+.5*math.sin(f*.53),math.sin(f*.25+4)+.5*math.sin(f*.41+3)])*a
extra=None
if SHOT=='ball':
    player('st','Soccer_Idle',(1.0,3.2,0),0,20,C['T0'],YEL,skin=TAN); grass(-.3,-.9,4,16,Vector((.2,1)))
    def camf(f):
        q=f/C['n']; return (np.array([-.42+.22*q,-.95+.10*q,.115+.02*q])+shake(f,.0012),(.24,1.2,.36),40,np.interp(q,[0,.5,.85],[.93,.93,4.1]) if True else 0,2.4)
elif SHOT=='back':
    player('st','Breathing_Idle',(.75,3.0,0),0,20,C['T0'],YEL,skin=TAN); keeper_idle(); grass(1.6,6.3,5,19,Vector((-.15,-1)))
    def camf(f):
        q=f/C['n']; return (np.array([1.75-.25*q,6.6-.7*q,1.25])+shake(f,.006),(.15,-6,1.25),42,3.4,2.2)
elif SHOT=='kick':
    striker_kick(); grass(-3.7,-1.2,6,17,Vector((1,.45)))
    def camf(f):
        q=ease(f/C['n']); return (np.array([-3.7,-1.25,.42])+shake(f,.006),(.4,1.35-1.5*q,.86-.1*q),30,4.2,2.0)
elif SHOT=='net':
    striker_kick(); keeper_dive(); grass(.7,-16,6,19,Vector((.1,1)))
    def camf(f):
        q=ease(f/C['n']); return (np.array([.7,-16.1,.62])+shake(f,.008),(1.75+.25*q,-11,1.22-.12*q),27,4.7,2.8)
elif SHOT=='fly':
    grass(0,0,0,0); 
    def camf(f):
        q=f/C['n']; return (np.array([30-13*q,104-11*q,30-9*q]),(-3,14,1.5),23,60,8)
elif SHOT=='cele':
    player('st','Victory_2',(0,3.5,0),0,8,0,YEL,skin=TAN); grass(.6,7,5,18,Vector((-.05,-1)))
    CN=420; cp=np.c_[rng.uniform(-9,9,CN),rng.uniform(-12,7,CN),rng.uniform(1,11,CN)]; cax=rng.normal(size=(CN,3)); cs_=rng.uniform(4,11,CN); cph=rng.random(CN)*6.28
    cmats=[simple('cf%d'%i,c,.35) for i,c in enumerate([(.9,.6,.02),(.02,.12,.6),(.85,.85,.85),(.02,.4,.12)])]
    cfm=mesh('cf',np.zeros((CN*4,3)),(np.arange(CN)[:,None]*4+[0,1,2,3]).tolist(),cmats); cfm.polygons.foreach_set('material_index',rng.integers(0,4,CN).astype('i4')); obj('cf',cfm)
    def extra(f):
        T=T_(f); c=cp+np.c_[.35*np.sin(T*2+cph),.25*np.cos(T*1.7+cph),-1.1*T*np.ones(CN)*(1+.3*np.sin(cph))]; v=np.zeros((CN,4,3))
        for i in range(CN):
            R=Matrix.Rotation(cph[i]+cs_[i]*T,3,Vector(cax[i])); 
            for j,q in enumerate(((-1,-.6),(1,-.6),(1,.6),(-1,.6))): v[i,j]=c[i]+np.array(R@Vector((q[0]*.032,q[1]*.032,0)))
        cfm.vertices.foreach_set('co',v.astype('f4').ravel()); cfm.update()
    def camf(f):
        q=ease(f/C['n']); return (np.array([.95-.7*q,6.6+1.0*q,.55])+shake(f,.007),(0,0,1.95+.25*q),25,3.4+.9*q,2.5)
if SHOT=='kick':
    K=90; kv=np.c_[rng.normal(0,.5,K),rng.uniform(-3.2,-.3,K),rng.uniform(.5,2.6,K)]; kp=np.c_[rng.normal(0,.06,K),rng.normal(0,.08,K),np.full(K,.02)]; ks=rng.uniform(.006,.02,K); ka=rng.normal(size=(K,3)); km=mesh('kb',np.zeros((K*3,3)),(np.arange(K)[:,None]*3+[0,1,2]).tolist(),[simple('kbm',(.05,.12,.02),.5)]); obj('kb',km)
    def extra(f):
        T=max(0,T_(f)); c=kp+kv*T+np.array([0,0,-4.9*T*T]); c[:,2]=np.maximum(c[:,2],-.05 if T==0 else .012); v=np.zeros((K,3,3))
        for i in range(K):
            R=Matrix.Rotation(T*14+i,3,Vector(ka[i]))
            for j,q in enumerate(((-1,-.12),(-1,.12),(1,0))): v[i,j]=c[i]+np.array(R@Vector((q[0]*ks[i],q[1]*ks[i],0)))
        if T==0: v[...,2]-=1
        km.vertices.foreach_set('co',v.astype('f4').ravel()); km.update()
for f in range(0,C['n']+2):
    p,t,l,fd,fs=camf(f); co_.location=p; co_.rotation_mode='QUATERNION'; q=(Vector(t)-Vector(p)).to_track_quat('-Z','Y'); co_.rotation_quaternion=q; cam.lens=l; cam.dof.focus_distance=fd; cam.dof.aperture_fstop=fs
    co_.keyframe_insert('location',frame=f); co_.keyframe_insert('rotation_quaternion',frame=f); cam.dof.keyframe_insert('focus_distance',frame=f)
# ---------- render
sc.render.engine='CYCLES'; cy=sc.cycles; cy.device='CPU'; cy.samples=SPP; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.03; cy.max_bounces=4; cy.diffuse_bounces=2; cy.glossy_bounces=2; cy.transparent_max_bounces=12; cy.transmission_bounces=2; cy.sample_clamp_indirect=4; cy.caustics_reflective=False; cy.caustics_refractive=False
cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.denoising_input_passes='RGB_ALBEDO_NORMAL'
sc.render.use_persistent_data=True; sc.render.resolution_x=W; sc.render.resolution_y=W*9//16; sc.render.use_motion_blur=SHOT!='fly'; sc.render.motion_blur_shutter=.5
vl=sc.view_layers[0]; vl.use_pass_mist=True; sc.world.mist_settings.start=8; sc.world.mist_settings.depth=170; sc.world.mist_settings.falloff='LINEAR'
im=sc.render.image_settings
try: im.media_type='MULTI_LAYER_IMAGE'
except Exception as e: print(e)
im.file_format='OPEN_EXR_MULTILAYER'; im.color_depth='16'; im.exr_codec='DWAA'
sc.frame_end=200
if a[-1]=='nop': raise SystemExit
for f in FR:
    fn=f'{OUT}/{SHOT}_{f:04d}.exr'
    if os.path.exists(fn): continue
    t0=time.time(); crowd_pose((f-1)/FPS*max(C['sp'],.6)); 
    if SHOT in('net',): 
        k=int(np.clip((T_(f)-.30)*240,0,len(NP)-1)); netme.vertices.foreach_set('co',NP[k].ravel()); netme.update()
    if extra: extra(f)
    sc.frame_set(f); sc.render.filepath=os.path.abspath(fn)[:-4]; bpy.ops.render.render(write_still=True); print('FRAME',SHOT,f,round(time.time()-t0,1),flush=True)
