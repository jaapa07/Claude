"""base.py: materiais, geometria, luz e render usados pelos exemplos 3D (Blender bpy 4.5, Cycles).
python planeta.py --t 1,5 --out st       quadros soltos       python planeta.py --part 0/4 --out q_planeta   filme"""
import bpy,bmesh,math,random,sys,os,json,argparse,time
from mathutils import Vector,Euler,Matrix
ap=argparse.ArgumentParser();ap.add_argument('--t');ap.add_argument('--part',default='0/1');ap.add_argument('--out',default='q');ap.add_argument('--w',type=int,default=540);ap.add_argument('--spp',type=int,default=12);ap.add_argument('--fps',type=int,default=12);ap.add_argument('--threads',type=int,default=1)
A=ap.parse_args();random.seed(7);pi=math.pi;R=math.radians
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;C=S.collection
# ---------- materiais ----------
def rgb(h):
    h=h.lstrip('#');return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 if int(h[i:i+2],16)>10 else int(h[i:i+2],16)/3294 for i in(0,2,4))+(1,)
MC={}
def mat(n,c='#888888',rough=.5,sss=0,coat=0,emit=0,metal=0,trans=0,bump=None,ramp=None,sheen=0):
    if n in MC:return MC[n]
    m=bpy.data.materials.new(n);m.use_nodes=True;N=m.node_tree.nodes;K=m.node_tree.links;b=N['Principled BSDF'];I=b.inputs
    I['Base Color'].default_value=rgb(c);I['Roughness'].default_value=rough;I['Metallic'].default_value=metal;I['Coat Weight'].default_value=coat;I['Coat Roughness'].default_value=.08
    I['Transmission Weight'].default_value=trans;I['Sheen Weight'].default_value=sheen
    if sss:I['Subsurface Weight'].default_value=sss;I['Subsurface Radius'].default_value=(.25,.12,.06);I['Subsurface Scale'].default_value=.5
    if emit:I['Emission Color'].default_value=rgb(c);I['Emission Strength'].default_value=emit
    if bump or ramp:
        tc=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');K.new(tc.outputs['Object'],mp.inputs[0])
        nz=N.new('ShaderNodeTexNoise');K.new(mp.outputs[0],nz.inputs['Vector'])
        if bump:
            sc,st=bump[:2];nz.inputs['Scale'].default_value=sc;nz.inputs['Detail'].default_value=5
            if len(bump)>2:mp.inputs['Scale'].default_value=bump[2]
            bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=st;bp.inputs['Distance'].default_value=.05;K.new(nz.outputs[0],bp.inputs['Height']);K.new(bp.outputs[0],I['Normal'])
        if ramp:
            cr=N.new('ShaderNodeValToRGB');K.new(nz.outputs[0],cr.inputs[0]);E=cr.color_ramp.elements
            E[0].position=.35;E[0].color=rgb(ramp[0]);E[1].position=.65;E[1].color=rgb(ramp[1]);K.new(cr.outputs[0],I['Base Color'])
            if not bump:nz.inputs['Scale'].default_value=ramp[2]
    MC[n]=m;return m

# ---------- geometria ----------
def add(o,m,p=None,loc=(0,0,0),rot=(0,0,0),sc=(1,1,1),smooth=True):
    if o.name not in C.objects:C.objects.link(o)
    if m:o.data.materials.append(m)
    o.location=loc;o.rotation_euler=rot;o.scale=sc
    if p:o.parent=p
    if smooth and o.type=='MESH':
        for q in o.data.polygons:q.use_smooth=True
    return o
def new(bm,n='o'):
    me=bpy.data.meshes.new(n);bm.to_mesh(me);bm.free();return bpy.data.objects.new(n,me)
def emp(p=None,loc=(0,0,0)):
    o=bpy.data.objects.new('e',None);C.objects.link(o);o.location=loc;o.parent=p;return o
def ball(m,p,loc,r,sc=(1,1,1),rot=(0,0,0),seg=40):
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=seg,v_segments=seg//2,radius=r);return add(new(bm),m,p,loc,rot,sc)
def box(m,p,loc,dim,bev=.05,rot=(0,0,0),seg=4,sub=0):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1)
    for v in bm.verts:v.co=Vector((v.co.x*dim[0],v.co.y*dim[1],v.co.z*dim[2]))
    if bev:bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(bev,min(dim)*.49),segments=seg,profile=.5,affect='EDGES')
    o=add(new(bm),m,p,loc,rot)
    if bev:o.modifiers.new('w','WEIGHTED_NORMAL').keep_sharp=True
    return o
def lathe(m,p,loc,pts,seg=56,rot=(0,0,0),sc=(1,1,1)):
    bm=bmesh.new();vs=[]
    for i in range(seg):
        a=2*pi*i/seg;vs.append([bm.verts.new((r*math.cos(a),r*math.sin(a),z)) for r,z in pts])
    for i in range(seg):
        for j in range(len(pts)-1):
            q=[vs[i][j],vs[(i+1)%seg][j],vs[(i+1)%seg][j+1],vs[i][j+1]]
            bm.faces.new(q)
    bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=1e-4);bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    o=add(new(bm),m,p,loc,rot,sc);s=o.modifiers.new('s','SUBSURF');s.levels=s.render_levels=2;return o
def tube(m,p,pts,r,loc=(0,0,0),rot=(0,0,0),tap=None):
    c=bpy.data.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=5;c.use_fill_caps=True;c.resolution_u=12
    s=c.splines.new('BEZIER');s.bezier_points.add(len(pts)-1)
    for i,(b,q) in enumerate(zip(s.bezier_points,pts)):
        b.co=q;b.handle_left_type=b.handle_right_type='AUTO';b.radius=tap[i] if tap else 1
    return add(bpy.data.objects.new('t',c),m,p,loc,rot)
def text(m,p,s,loc,size,rot=(pi/2,0,0),ext=.012):
    c=bpy.data.curves.new('x','FONT');c.body=s;c.font=FONT;c.size=size;c.align_x='CENTER';c.align_y='CENTER';c.extrude=ext;c.bevel_depth=.004
    return add(bpy.data.objects.new('x',c),m,p,loc,rot)
FONT=bpy.data.fonts.load(os.path.abspath('kalam.ttf'))

BR=mat('branco','#fbfaf5',.18,coat=.6);PT=mat('preto','#0b0b10',.12,coat=1);BOCA=mat('boca','#3a0a12',.5);LING=mat('lingua','#e0566a',.35,sss=.3);LIMB=mat('limb','#2a2230',.45,coat=.3);BRI=mat('brilho','#ffffff',.1,emit=3)
def eye(p,loc,r,lid,iris=None,slit=False,front=-1):
    """olho = globo + pupila que gira (olhar) + pálpebra que gira (piscar)"""
    g=emp(p,loc);g.rotation_euler=(0,0,0 if front<0 else pi);ball(BR if not iris else iris,g,(0,0,0),r)
    pv=emp(g);k=.52 if not slit else .30
    ball(PT,pv,(0,-r*(.80 if not slit else .87),0),r*k,(1,.45,1) if not slit else (1.1,.75,1.75));ball(BRI,g,(-r*.28,-r*.93,r*.36),r*.13,seg=16)
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=40,v_segments=20,radius=r*1.09);bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z<-1e-3],context='VERTS')
    l=add(new(bm),lid,g);so=l.modifiers.new('s','SOLIDIFY');so.thickness=r*.08
    return dict(g=g,pv=pv,lid=l)
def mouth(p,loc,w,rot=(0,0,0)):
    g=emp(p,loc);g.rotation_euler=rot;ball(BOCA,g,(0,0,0),w,(1,.28,1));ball(LING,g,(0,-w*.12,-w*.52),w*.62,(1,.28,.6));return g

def desc(o):
    for c in o.children:yield c;yield from desc(c)
def light(t,loc,e,col,size,tgt=(0,0,0),p=None,**k):
    l=bpy.data.lights.new('l',t);l.energy=e;l.color=col
    if t=='AREA':l.size=size
    elif t=='SUN':l.angle=size
    else:l.shadow_soft_size=size
    for a,v in k.items():setattr(l,a,v)
    o=bpy.data.objects.new('l',l);C.objects.link(o);o.location=loc;o.parent=p;o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
def ceu(amb=1):
    """fundo em degradê vertical para a câmera e luz ambiente separada; devolve função(baixo, cima, cor_amb, força)"""
    W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;N=W.node_tree.nodes;K=W.node_tree.links;b1=N['Background'];b2=N.new('ShaderNodeBackground');mx=N.new('ShaderNodeMixShader');lp=N.new('ShaderNodeLightPath');tc=N.new('ShaderNodeTexCoord');sp=N.new('ShaderNodeSeparateXYZ');cr=N.new('ShaderNodeValToRGB')
    K.new(tc.outputs['Window'],sp.inputs[0]);K.new(sp.outputs['Y'],cr.inputs[0]);K.new(cr.outputs[0],b2.inputs[0]);K.new(lp.outputs['Is Camera Ray'],mx.inputs[0]);K.new(b1.outputs[0],mx.inputs[1]);K.new(b2.outputs[0],mx.inputs[2]);K.new(mx.outputs[0],N['World Output'].inputs[0]);E=cr.color_ramp.elements
    def f(lo,hi,am,st):E[0].color=(*lo[:3],1);E[1].color=(*hi[:3],1);b1.inputs[0].default_value=(*am[:3],1);b1.inputs[1].default_value=st
    return f
cl=lambda x,a=0,b=1:max(a,min(b,x))
def ease(t,a,b):x=cl((t-a)/(b-a));return x*x*(3-2*x)
def bump(t,a,b):return max(0,math.sin(pi*cl((t-a)/(b-a))))
def mola(t,a,d=.6):
    x=(t-a)/d;return 0 if x<=0 else 1 if x>=1 else 1-math.cos(x*pi*2.4)*(1-x)**2
def mix(a,b,k):return tuple(x+(y-x)*k for x,y in zip(a,b))
def emit(n,v):MC[n].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=v
cam=bpy.data.cameras.new('c');CAM=bpy.data.objects.new('c',cam);C.objects.link(CAM);S.camera=CAM;cam.sensor_fit='VERTICAL';cam.sensor_height=32;cam.dof.use_dof=True
def look(p,q,lens,f,fs=2.8,roll=0):
    CAM.location=p;CAM.rotation_euler=(Vector(q)-Vector(p)).to_track_quat('-Z','Y').to_euler();CAM.rotation_euler.rotate_axis('Z',roll);cam.lens=lens;cam.dof.focus_distance=(Vector(f)-Vector(p)).length;cam.dof.aperture_fstop=fs
def run(pose,dur=10,exp=.3):
    dg=bpy.context.evaluated_depsgraph_get()
    for o in list(C.objects):
        if o.type=='MESH' and o.modifiers:me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));o.modifiers.clear();o.data=me
    S.render.engine='CYCLES';c=S.cycles;c.device='CPU';c.samples=A.spp;c.use_adaptive_sampling=True;c.adaptive_threshold=.1;c.adaptive_min_samples=4;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=5;c.diffuse_bounces=2;c.glossy_bounces=2;c.transmission_bounces=5;c.caustics_reflective=c.caustics_refractive=False;c.sample_clamp_indirect=4
    r=S.render;r.use_persistent_data=True;r.resolution_x=A.w;r.resolution_y=A.w*16//9;r.image_settings.file_format='PNG';r.threads_mode='FIXED';r.threads=A.threads
    S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=exp
    os.makedirs(A.out,exist_ok=True);nm0=os.path.basename(sys.argv[0])[:-3]
    if A.t:L=[(f'{nm0}_{float(x):05.2f}',float(x)) for x in A.t.split(',')]
    else:p,n=map(int,A.part.split('/'));L=[(f'{i:04}',i/A.fps) for i in range(int(dur*A.fps))][p::n]
    for nm,t in L:
        f=os.path.abspath(f'{A.out}/{nm}.png')
        if os.path.exists(f) and not A.t:continue
        k=time.time();pose(t);r.filepath=f;bpy.ops.render.render(write_still=True);print('Q',nm,round(time.time()-k,1),flush=True)
