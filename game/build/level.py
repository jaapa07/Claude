"""Modela o galpão no Blender. uso: python level.py <trabalho>  -> level.blend, level.glb, col.json"""
import bpy, bmesh, math, random, json, sys, os
from mathutils import Vector, Matrix, Euler, noise
W=os.path.abspath(sys.argv[1]); random.seed(7); R=random.uniform
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
# material: tamanho do ladrilho em metros
TILE=dict(floor=3.2,plaster=2.6,green=2.6,brick=1.5,concrete=2.6,roof=2.0,steel=2.0,rust=1.6,cgreen=2.4,cblue=2.4,wood=1.3,plate=.9,debris=1.1,paint=2.0,rubber=1,lamp=1,paper=1,sign=1,leaf=1,card=.9,red=1)
MATS={k:bpy.data.materials.new(k) for k in TILE}
OBJ=[]; COL=[]
def finish(bm,mat,loc=(0,0,0),rot=(0,0,0),grain=False,bevel=0,seg=1,smooth=False,uv=True):
    if bevel:
        es=[e for e in bm.edges if len(e.link_faces)==2 and e.calc_face_angle(0)>.6]
        bmesh.ops.bevel(bm,geom=es,offset=bevel,segments=seg,affect='EDGES',profile=.6,clamp_overlap=True)
    if uv:
        l=bm.loops.layers.uv.get('UV0') or bm.loops.layers.uv.new('UV0'); s=TILE[mat]; o=(R(0,1),R(0,1))
        bm.normal_update()
        cs=[v.co for v in bm.verts]; dim=[max(c[i] for c in cs)-min(c[i] for c in cs) for i in range(3)]
        for f in bm.faces:
            n=f.normal; a=max(range(3),key=lambda i:abs(n[i])); u,v=[(1,2),(0,2),(0,1)][a]
            if grain and dim[v]>dim[u]: u,v=v,u
            for lp in f.loops: c=lp.vert.co; lp[l].uv=(c[u]/s+o[0],c[v]/s+o[1])
    me=bpy.data.meshes.new(mat); bm.to_mesh(me); bm.free()
    me.materials.append(MATS[mat])
    for p in me.polygons: p.use_smooth=smooth or bool(bevel)
    ob=bpy.data.objects.new(mat,me); ob.matrix_world=Matrix.Translation(loc)@Euler(rot).to_matrix().to_4x4()
    sc.collection.objects.link(ob); OBJ.append(ob)
    if bevel or smooth:
        m=ob.modifiers.new('wn','WEIGHTED_NORMAL'); m.keep_sharp=True
        me.set_sharp_from_angle(angle=.7)
    return ob
def box(mat,c,s,rot=(0,0,0),bevel=.012,grain=False,col=False,seg=1,jit=0):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
    for v in bm.verts: v.co=Vector([v.co[i]*s[i]+(R(-jit,jit) if jit else 0) for i in range(3)])
    if col: COL.append([*c,s[0]/2,s[1]/2,s[2]/2,rot[2]])
    return finish(bm,mat,c,rot,grain,bevel,seg)
def lathe(mat,prof,c,rot=(0,0,0),n=32):
    bm=bmesh.new(); rings=[]
    for r,z in prof: rings.append([bm.verts.new((0,0,z))]*n if r<1e-6 else [bm.verts.new((r*math.cos(i*2*math.pi/n),r*math.sin(i*2*math.pi/n),z)) for i in range(n)])
    l=bm.loops.layers.uv.new('UV0'); s=TILE[mat]; o=R(0,1); L=0; mr=max(p[0] for p in prof)
    for k in range(len(prof)-1):
        d=math.dist(prof[k],prof[k+1])
        for i in range(n):
            q=[(rings[k][i],i,0),(rings[k][(i+1)%n],i+1,0),(rings[k+1][(i+1)%n],i+1,1),(rings[k+1][i],i,1)]
            q=[e for j,e in enumerate(q) if e[0] is not q[j-1][0]]
            if len(q)<3: continue
            f=bm.faces.new([e[0] for e in q])
            for lp,(_,a,b) in zip(f.loops,q): lp[l].uv=(a/n*6.283*mr/s+o,(L+b*d)/s+o)
        L+=d
    return finish(bm,mat,c,rot,smooth=True,uv=False)
def pipe(mat,pts,r=.06,n=12):
    cu=bpy.data.curves.new('p','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=max(1,n//4-1); cu.resolution_u=6
    sp=cu.splines.new('POLY'); P=[Vector(p) for p in pts]; out=[P[0]]
    for i in range(1,len(P)-1):   # cotovelos arredondados
        a,b,c=P[i-1],P[i],P[i+1]; d=min(r*3,(b-a).length*.45,(c-b).length*.45); s=b+(a-b).normalized()*d; e=b+(c-b).normalized()*d
        out+=[s*(1-t)**2+b*2*t*(1-t)+e*t*t for t in(0,.25,.5,.75,1)]
    out.append(P[-1]); sp.points.add(len(out)-1)
    for q,p in zip(sp.points,out): q.co=(*p,1)
    t=bpy.data.objects.new('t',cu); sc.collection.objects.link(t); me=bpy.data.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(t)
    bm=bmesh.new(); bm.from_mesh(me); 
    return finish(bm,mat,smooth=True)
def ibeam(mat,a,b,h=.3,w=.16,t=.018,roll=0):
    a,b=Vector(a),Vector(b); L=(b-a).length; bm=bmesh.new()
    x,y=w/2,h/2; pr=[(-x,-y),(x,-y),(x,-y+t),(t/2,-y+t),(t/2,y-t),(x,y-t),(x,y),(-x,y),(-x,y-t),(-t/2,y-t),(-t/2,-y+t),(-x,-y+t)]
    A=[bm.verts.new((p[0],p[1],0)) for p in pr]; B=[bm.verts.new((p[0],p[1],L)) for p in pr]
    for i in range(12): bm.faces.new((A[i],A[(i+1)%12],B[(i+1)%12],B[i]))
    bm.faces.new(A[::-1]); bm.faces.new(B)
    d=(b-a).normalized(); up=Vector((0,0,1)) if abs(d.z)<.9 else Vector((1,0,0)); s=up.cross(d).normalized(); u=d.cross(s)
    q=Matrix((s,u,d)).transposed()@Matrix.Rotation(roll,3,'Z')
    return finish(bm,mat,a,q.to_euler())
X0,X1,Y0,Y1,H=-18,18,-10,10,8.2
# ---- piso
bm=bmesh.new(); bmesh.ops.create_grid(bm,x_segments=1,y_segments=1,size=1)
for v in bm.verts: v.co=Vector((v.co.x*(X1-X0+.8)/2,v.co.y*(Y1-Y0+.8)/2,0))
finish(bm,'floor')
bm=bmesh.new(); bmesh.ops.create_grid(bm,x_segments=1,y_segments=1,size=1)   # pátio externo
for v in bm.verts: v.co=Vector((X1+.4+12+v.co.x*12,v.co.y*20,-.03))
finish(bm,'debris')
# ---- paredes com vãos
def wall(axis,pos,a,b,wins,out):
    def seg(m,u0,u1,z0,z1,th=.4,off=0,bv=.015):
        if u1-u0<.01: return
        c=[(u0+u1)/2,pos+out*(th/2-off),(z0+z1)/2]; s=[u1-u0,th,z1-z0]
        if axis=='y': c[0],c[1]=c[1],c[0]; s[0],s[1]=s[1],s[0]
        box(m,c,s,bevel=bv)
    ed=a
    for (u,w,z0,z1) in wins+[(b,0,0,0)]:
        lo,hi=u-w/2,u+w/2
        seg('green',ed,lo,0,2.0,.43,.03); seg('plaster',ed,lo,2.0,5.2); seg('brick',ed,lo,5.2,H+.3)
        if w:
            if z0>0: seg('green',lo,hi,0,2.0,.43,.03); seg('plaster',lo,hi,2.0,z0); seg('concrete',lo-.12,hi+.12,z0-.02,z0+.1,.62,.12,.02)
            seg('brick',lo,hi,z1,H+.3); seg('concrete',lo-.25,hi+.25,z1-.02,z1+.26,.5,.06,.02)
        ed=hi
GL=[]
def window(axis,pos,u,w,z0,z1,nc,nr):
    def b(cu,cz,su,sz,d=.05):
        c=[cu,pos,cz]; s=[su,d,sz]
        if axis=='y': c[0],c[1]=c[1],c[0]; s[0],s[1]=s[1],s[0]
        box('paint',c,s,bevel=0)
    for i in range(nc+1): b(u-w/2+w*i/nc,(z0+z1)/2,.075 if i%3==0 else .035,z1-z0,.09 if i%3==0 else .05)
    for j in range(nr+1): b(u,z0+(z1-z0)*j/nr,w,.075 if j in(0,nr,nr//2) else .035)
    for i in range(nc):
        for j in range(nr):
            k=random.random()
            if k<.27: continue
            GL.append((axis,pos,u-w/2+w*(i+.5)/nc,z0+(z1-z0)*(j+.5)/nr,w/nc,(z1-z0)/nr,k))
S=[(x,4.2,2.6,6.7) for x in(-15,-9,-3,3,9,15)]; N=[(-9,3.4,4.9,7),(3,3.4,4.9,7),(15,3.4,4.9,7)]
wall('x',Y0,X0-.4,X1+.4,S,-1); wall('x',Y1,X0-.4,X1+.4,N,1)
wall('y',X0,Y0,Y1,[(-6,1.3,0,2.3)],-1); wall('y',X1,Y0,Y1,[(1,6.4,0,5)],1)
for u,w,a,b in S: window('x',Y0-.2,u,w,a+.08,b,6,7)
for u,w,a,b in N: window('x',Y1+.2,u,w,a+.08,b,6,4)
# porta de pessoas (fechada) e portão de correr entreaberto
box('cgreen',(X0-.12,-6,1.14),(.07,1.24,2.26)); box('steel',(X0-.05,-5.5,1.05),(.1,.05,.16),bevel=.008)
for k in range(9): box('cblue',(X1-.13,-1.92+k*.46,2.5),(.05,.44,5.0),bevel=.01); box('paint',(X1-.17,-2.14+k*.46,2.5),(.05,.05,5),bevel=.008)
for z in(.12,1.7,3.3,4.9): box('paint',(X1-.2,-.08,z),(.06,4.2,.12))
ibeam('steel',(X1-.18,-3,5.25),(X1-.18,7,5.25),.2,.12)
# ---- colunas, treliças, telhado
CX=(-12,-6,0,6,12)
for x in CX:
    for y in(-1,1):
        box('concrete',(x,y*(10-.28),3.55),(.5,.56,7.1),bevel=.03,seg=2,col=True); box('concrete',(x,y*(10-.4),7.0),(.62,.8,.25),bevel=.03)
        for z in(2.2,4.4): box('steel',(x,y*(10-.565),z),(.54,.025,.1),bevel=.004)
    ibeam('steel',(x,-9.7,7.25),(x,9.7,7.25),.26,.18); ibeam('steel',(x,-9.7,8.1),(x,9.7,8.1),.2,.16)
    for i in range(12):
        y0=-9.6+i*1.6; a,b=(7.3,8.05) if i%2 else (8.05,7.3)
        for d in(-.05,.05): box('steel',(x+d,y0+.8,7.67),(.012,math.hypot(1.6,.75),.07),rot=(math.atan2(b-a,1.6),0,0),bevel=0)
        box('steel',(x,y0,7.68),(.13,.012,.62),bevel=0); box('steel',(x,y0,7.42),(.02,.34,.2),bevel=0)
for y in[-9+1.5*i for i in range(13)]: ibeam('steel',(X0,y,8.26),(X1,y,8.26),.14,.07,.01)
def corr(mat,c,lx,ly,rot=(0,0,0),pitch=.2,amp=.035,trap=False):   # chapa ondulada (ondas ao longo de x)
    bm=bmesh.new(); n=round(lx/pitch); xs=[]
    prof=[(0,0),(.32,0),(.5,1),(.82,1)] if trap else [(i/6,.5-.5*math.cos(i/6*6.283)) for i in range(6)]
    for i in range(n): xs+=[((i+u)*lx/n-lx/2,h*amp) for u,h in prof]
    xs.append((lx/2,0)); l=bm.loops.layers.uv.new('UV0'); s=TILE[mat]; o=(R(0,1),R(0,1))
    r=[[bm.verts.new((x,y,z)) for x,z in xs] for y in(-ly/2,ly/2)]
    for i in range(len(xs)-1):
        q=(r[0][i],r[0][i+1],r[1][i+1],r[1][i]); f=bm.faces.new(q[::-1] if mat=='roof' else q)   # telhado: assa a face de baixo
        for lp in f.loops: lp[l].uv=(lp.vert.co.x/s+o[0],lp.vert.co.y/s+o[1])
    return finish(bm,mat,c,rot,smooth=not trap,uv=False)
for i in range(18):
    for j in range(8):
        x=X0+1+i*2; y=-8.75+j*2.5
        if j==3 and i in(2,3,6,7,8,12,13): continue
        if (i,j) in((4,5),(7,4),(14,2)): continue
        t=.12 if (i,j) in((5,5),(9,3)) else 0
        corr('roof',(x,y,8.36+R(0,.012)-t),2.06,2.56,(R(-.004,.004)+t*.5,t*.8,0))
# ---- passarela norte
for i in range(9):
    x=-17+i*2; box('plate',(x,9,3.6),(1.985,1.7,.04),bevel=.004); 
    ibeam('steel',(x-1,8.15,3.5),(x-1,9.98,3.5),.12,.08); box('steel',(x-1,8.18,4.2),(.05,.05,1.15),bevel=.004)
    if i%3==0: ibeam('steel',(x-1,8.2,0),(x-1,8.2,3.46),.16,.16); box('steel',(x-1,8.2,.02),(.3,.3,.04)); COL.append([x-1,8.2,1.7,.1,.1,1.7,0])
for z in(4.2,4.75): pipe('steel',[(-18,8.18,z),(-.95,8.18,z)],.022,8)
box('steel',(-9.5,8.18,3.72),(17,.012,.18),bevel=0)
# escada
for k in range(13): box('plate',(.05+k*.27,9,3.5-k*.27),(.28,1.0,.035),bevel=.004)
for y in(8.48,9.52): box('steel',(1.7,y,1.78),(4.9,.02,.24),rot=(0,math.pi/4,0),bevel=.004); pipe('steel',[(-.9,y,4.7),(-.1,y,4.7),(3.5,y,1.05),(3.5,y,0)],.022,8)
RAMP=[[-.08,3.5,3.62,0,8.45,9.55]]   # x0,x1,z0,z1,y0,y1
COL.append([-9.05,9,3.6,9.05,.86,.02,0]); COL.append([-9.45,8.18,4.2,8.55,.03,.6,0])
# ---- tubulação e dutos
for k,(z,r,m) in enumerate(((5.95,.13,'rust'),(6.3,.07,'paint'),(6.5,.05,'steel'))): pipe(m,[(-18,9.6-r,z),(5+k*.3,9.6-r,z),(5+k*.3,9.6-r,.0)],r,16)
for x in(-16,-13,-10,-7.4,-4.5,-1.5,1.5,4): box('steel',(x,9.55,6.2),(.04,.5,.9),bevel=.004)
pipe('rust',[(-17.75,-9.6,0),(-17.75,-9.6,6.9),(-17.75,4,6.9),(-17.75,4,0)],.11,16)
for p in((5,9.47,2),(5.3,9.53,2.8),(-17.75,-9.6,3)): lathe('steel',[(0,-.05),(.2,-.05),(.2,.05),(0,.05)],p,n=20)
# ponte rolante
for y in(-9.15,9.15): ibeam('steel',(X0,y,6.75),(X1,y,6.75),.34,.2)
for d in(-.35,.35): ibeam('paint',(7.5+d,-9.1,6.75),(7.5+d,9.1,6.75),.5,.22,.025)
box('cblue',(7.5,2.5,6.55),(1.1,1.0,.5)); lathe('rust',[(0,-.4),(.22,-.4),(.22,.4),(0,.4)],(7.5,2.5,6.15),(0,math.pi/2,0),24)
for d in(-.06,.06): pipe('steel',[(7.5+d,2.5,6),(7.5+d,2.5,4.0)],.009,6)
box('paint',(7.5,2.5,3.85),(.2,.12,.4),bevel=.03); pipe('rust',[(7.5,2.5,3.7),(7.5,2.5,3.5),(7.62,2.5,3.38),(7.5,2.5,3.27),(7.4,2.5,3.37)],.028,10)
# ---- contêineres (6,06 x 2,44 x 2,59)
def container(m,c,yaw,open_=False):
    M=Matrix.Translation(c)@Matrix.Rotation(yaw,4,'Z'); L,Wd,Ht=6.06,2.44,2.59; k=len(OBJ)
    for y in(-1,1):
        for z in(.08,Ht-.06): box(m,(0,y*(Wd/2-.05),z),(L,.1,.14 if z<1 else .1),bevel=.008)
        for x in(-1,1): box(m,(x*(L/2-.07),y*(Wd/2-.07),Ht/2),(.14,.14,Ht),bevel=.012)
        o=corr(m,(0,y*(Wd/2-.03),Ht/2),L-.28,Ht-.22,(math.pi/2,0,0 if y<0 else math.pi),.278,.036,True)
        for x in(-1,1):
            for z in(.06,Ht-.06): box('steel',(x*(L/2-.085),y*(Wd/2-.075),z),(.19,.17,.13),bevel=.01)
    for z in(.08,Ht-.06): box(m,(-L/2+.05,0,z),(.1,Wd,.14)); box(m,(L/2-.05,0,z),(.1,Wd,.14))
    corr(m,(-L/2+.03,0,Ht/2),Wd-.28,Ht-.22,(math.pi/2,0,-math.pi/2),.25,.036,True)
    corr(m,(0,0,Ht-.03),L-.1,Wd-.1,(0,0,0),.26,.018,True); box('wood',(0,0,.13),(L-.1,Wd-.1,.03),bevel=0,grain=True)
    for y in(-1,1):   # portas
        box(m,(L/2-.03,y*.56,Ht/2),(.05,1.09,Ht-.26),bevel=.008)
        for d in(.2,.42,): pipe('steel',[(L/2+.03,y*(d*1.9-.1),.08),(L/2+.03,y*(d*1.9-.1),Ht-.08)],.017,8); box('steel',(L/2+.05,y*(d*1.9-.2),1.05),(.02,.3,.045),bevel=.004)
        for z in(.5,1.3,2.1): box('steel',(L/2+.005,y*1.1,z),(.05,.12,.12),bevel=.005)
        for z in(.6,1.0,1.6,2.2): box(m,(L/2,y*.56,z),(.045,.95,.09),bevel=.015)
    for o in OBJ[k:]: o.matrix_world=M@o.matrix_world
    COL.append([c[0],c[1],c[2]+Ht/2,L/2,Wd/2,Ht/2,yaw])
container('cgreen',(-3.2,5.2,0),.05); container('cblue',(10.6,-5.6,0),1.42); container('cblue',(12.2,6.2,0),math.pi+.08)
container('cgreen',(12.0,6.0,2.6),math.pi-.04)
# ---- caixotes, paletes
def crate(c,s,yaw):
    k=len(OBJ); w,d,h=s; M=Matrix.Translation(c)@Matrix.Rotation(yaw,4,'Z'); t=.022; n=max(3,round(h/.16))
    for (a,b,dx) in((w,d,0),(d,w,math.pi/2)):
        for sg in(-1,1):
            j=len(OBJ)
            for i in range(n): box('wood',(0,-b/2+t/2,h*(i+.5)/n),(a-.004,t,h/n-.007),grain=True,bevel=.003)
            for x in(-1,1): box('wood',(x*(a/2-.05),-b/2-t/2,h/2),(.1,t,h),grain=True,bevel=.004)
            for z in(.05,h-.05): box('wood',(0,-b/2-t/2,z),(a-.2,t,.1),grain=True,bevel=.004)
            box('wood',(0,-b/2-t/2+.003,h/2),(math.hypot(a-.2,h-.2)-.06,t*.8,.09),rot=(0,math.atan2(h-.2,a-.2),0),grain=True,bevel=.003)
            r=Matrix.Rotation(dx+(math.pi if sg>0 else 0),4,'Z')
            for o in OBJ[j:]: o.matrix_world=r@o.matrix_world
    m=max(3,round(d/.17))
    for i in range(m): box('wood',(0,-d/2+d*(i+.5)/m,h+t/2),(w+.04,d/m-.008,t),grain=True,bevel=.003)
    for o in OBJ[k:]: o.matrix_world=M@o.matrix_world
    COL.append([c[0],c[1],c[2]+h/2,w/2+.02,d/2+.02,h/2+.01,yaw])
for a in(((-9.2,-3.4,0),(1.2,1.0,1.0),.2),((-8.0,-3.2,0),(.9,.9,.8),-.15),((-9.1,-3.4,1.03),(.8,.75,.6),.5),((3.6,-1.2,0),(1.3,1.1,1.1),-.3),((4.9,-.9,0),(1,1,.9),.35),((3.7,-1.2,1.13),(.9,.9,.8),.15),
 ((-13.6,6.6,0),(1.4,1.1,1.2),.1),((-12.1,6.8,0),(1,1,.9),-.2),((2.2,-7.8,0),(1.2,1.2,1.1),.06),((14.8,-1.2,0),(1.2,1,1),.7)): crate(*a)
def pallet(c,yaw):
    k=len(OBJ); M=Matrix.Translation(c)@Matrix.Rotation(yaw,4,'Z')
    for y in(-.52,0,.52):
        box('wood',(0,y,.011),(1.2,.1,.022),grain=True,bevel=.003); box('wood',(0,y,.111),(1.2,.1,.022),grain=True,bevel=.003)
        for x in(-.52,0,.52): box('wood',(x,y,.061),(.14,.1,.078),bevel=.004)
    for i in range(7): box('wood',(-.54+i*.18,0,.133),(.13,1.14,.022),grain=True,bevel=.003)
    for o in OBJ[k:]: o.matrix_world=M@o.matrix_world
for i in range(8): pallet((-5.5+R(-.04,.04),-8.3+R(-.04,.04),i*.146),R(-.06,.06))
COL.append([-5.5,-8.3,.6,.62,.6,.6,0]); pallet((-11,1.4,0),.6); pallet((7.6,-8.4,0),.2)
# ---- tambores
def drum(m,c,lie=None):
    r=.29;p=[(0,.02),(r-.03,.02),(r-.025,0),(r,0),(r,.02),(r-.008,.03)]
    for z in(.29,.58): p+=[(r-.008,z-.035),(r+.004,z-.012),(r+.004,z+.012),(r-.008,z+.035)]
    p+=[(r-.008,.85),(r,.86),(r,.88),(r-.025,.88),(r-.03,.862),(0,.862)]
    rot=(0,0,R(0,6)) if lie is None else (math.pi/2,0,lie)
    lathe(m,p,c if lie is None else (c[0],c[1],.295),rot,36)
    if lie is None: lathe('steel',[(.035,0),(.035,.018),(0,.018)],(c[0]+.16,c[1],c[2]+.862),n=12); COL.append([c[0],c[1],.44,.27,.27,.44,0])
    else: COL.append([c[0]+.43*math.sin(lie),c[1]-.43*math.cos(lie),.29,.29,.44,.29,lie])
for a in(('cblue',(-1.2,-2.2,0)),('rust',(-.55,-2.45,0)),('cblue',(-.75,-1.85,0)),('rust',(6.5,3.6,0)),('cgreen',(7.1,3.9,0)),('cblue',(6.6,4.3,0)),('rust',(-15.9,3.0,0)),('cgreen',(-15.3,3.3,0)),('rust',(16.6,-7.8,0)),('cblue',(15.9,-8.2,0))): drum(*a)
drum('rust',(.8,-3.2,0),.9); drum('cgreen',(-6.6,1.0,0),2.3)
# ---- barreiras de concreto
def jersey(c,yaw,L=2.2):
    bm=bmesh.new(); pr=[(-.3,0),(.3,0),(.3,.09),(.16,.34),(.09,.86),(-.09,.86),(-.16,.34),(-.3,.09)]
    A=[bm.verts.new((-L/2,y,z)) for y,z in pr]; B=[bm.verts.new((L/2,y,z)) for y,z in pr]
    for i in range(8): bm.faces.new((A[i],B[i],B[(i+1)%8],A[(i+1)%8])[::-1])
    bm.faces.new(A); bm.faces.new(B[::-1]); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    finish(bm,'concrete',c,(0,0,yaw),bevel=.022,seg=2); COL.append([c[0],c[1],.43,L/2,.22,.43,yaw])
for a in(((-12.2,-1.4,0),1.45),((-5.2,-.6,0),1.7),((1.2,1.6,0),1.25),((8.2,-1.6,0),1.75),((-2.2,-6.2,0),.1),((8.6,2.0,0),.2)): jersey(*a)
# ---- máquina (prensa) no lado norte-leste, painel elétrico, carretel
k=len(OBJ); M=Matrix.Translation((6.3,7.7,0))
for a in((0,0,.2,2.4,1.5,.4),(-.85,0,1.4,.5,1.2,2.0),(.85,0,1.4,.5,1.2,2.0),(0,0,2.55,2.3,1.3,.5),(0,-.1,.62,1.1,1.0,.45)): box('cgreen',a[:3],a[3:],bevel=.03,seg=2)
lathe('steel',[(0,0),(.2,0),(.2,.95),(.3,.95),(.3,1.1),(0,1.1)],(0,-.1,1.25)); lathe('rust',[(0,0),(.42,0),(.42,.14),(.36,.14),(.36,.05),(.1,.05),(.1,.2),(0,.2)],(-1.1,0,2.0),(0,-math.pi/2,0),36)
box('paint',(.85,-.63,1.5),(.34,.08,.5),bevel=.015)
for i in range(3): lathe('rust',[(0,0),(.025,0),(.025,.03),(0,.03)],(.75+i*.1,-.67,1.62),(math.pi/2,0,0),12)
for o in OBJ[k:]: o.matrix_world=M@o.matrix_world
COL.append([6.3,7.7,1.4,1.2,.75,1.4,0])
for x in(-7.6,-6.9): box('paint',(x,9.78,1.5),(.66,.4,1.7),bevel=.012); box('steel',(x+.24,9.57,1.5),(.03,.03,.14),bevel=.004); [box('paint',(x,9.572,1.0+i*.05),(.4,.012,.02),bevel=0) for i in range(5)]
def reel(c,rot,yaw=0):
    j=len(OBJ); M=Matrix.Translation(c)@Euler((rot,0,yaw)).to_matrix().to_4x4()
    for z in(-.36,.3): lathe('wood',[(.06,z),(.62,z),(.62,z+.06),(.06,z+.06)],(0,0,0),n=40)
    lathe('rubber',[(.3,-.3)]+[p for i in range(9) for p in((.36,-.3+i*.066+.005),(.385,-.3+i*.066+.033),(.36,-.3+i*.066+.061))]+[(.3,.3)],(0,0,0),n=32)
    for o in OBJ[j:]: o.matrix_world=M@o.matrix_world
reel((-14.6,-7.6,.36),0); COL.append([-14.6,-7.6,.36,.55,.55,.36,0]); reel((6.2,-6.6,.62),math.pi/2,.4); COL.append([6.2,-6.6,.62,.6,.36,.62,.4])
def tire(c,rot=(0,0,0)):
    p=[(.3+.0,-.09),(.36,-.115),(.47,-.115),(.505,-.085),(.515,-.03),(.515,.03),(.505,.085),(.47,.115),(.36,.115),(.3,.09),(.31,0),(.3,-.09)]
    lathe('rubber',p,c,rot,44)
for i in range(4): tire((-16.6+R(-.03,.03),-4+R(-.03,.03),.12+i*.235))
COL.append([-16.6,-4,.5,.46,.46,.5,0]); tire((-15.75,-3.5,.5),(math.pi/2-.22,0,.9))
# ---- entulho
def rock(c,s,m='debris'):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=2 if s>.1 else 1,radius=1); o=Vector((R(0,99),R(0,99),0)); q=[R(.6,1.2) for _ in range(3)]
    pl=[(Vector((R(-1,1),R(-1,1),R(-1,1))).normalized(),R(.45,.8)) for _ in range(7)]
    for v in bm.verts:
        for n,d in pl:
            e=v.co.dot(n)-d
            if e>0: v.co-=n*e
        v.co*=1+.12*noise.noise(v.co*2.5+o); v.co=Vector([v.co[i]*s*q[i] for i in range(3)])
    ob=finish(bm,m,c,(R(0,6),R(0,6),R(0,6))); ob.data.set_sharp_from_angle(angle=.5); 
    for p in ob.data.polygons: p.use_smooth=True
for cx,cy,n,rad in((-9.6,8.6,70,1.3),(-1.0,8.9,40,.9),(16.6,3.9,45,1.0),(0.6,-9.0,50,1.1)):
    for i in range(n):
        a=R(0,6.28);d=rad*random.random()**.6; s=R(.05,.24)*(1.15-d/rad*.6); y=cy+d*math.sin(a)*.7
        rock((cx+d*math.cos(a),max(-9.8,min(9.8,y)),max(.02,(1-d/rad)*rad*.33+R(-.05,.03))),s)
for i in range(230):
    s=R(.012,.05); rock((R(-17.5,17.5),R(-9.6,9.6),s*.3),s)
for i in range(16): box('wood',(R(-16,16),R(-8,8),.02),(R(.4,1.5),R(.05,.12),.024),rot=(0,0,R(0,3.1)),grain=True,bevel=.003)
for i in range(46):
    bm=bmesh.new(); bmesh.ops.create_grid(bm,x_segments=3,y_segments=3,size=1); b=R(.01,.05)
    for v in bm.verts: v.co=Vector((v.co.x*.105,v.co.y*.148,b*(v.co.x*v.co.y)**2+.006+R(0,.008)))
    finish(bm,'paper',(R(-16,16),R(-8,8),0),(0,0,R(0,6)),smooth=True)
# ---- luminárias
LAMPS=[]
for i,(x,y) in enumerate([(-15,-3),(-15,4),(-9,-3),(-9,4),(-3,-3),(-3,4),(3,-3),(3,4),(12,-3),(12,4)]):
    pipe('steel',[(x,y,8.2),(x,y,6.55)],.012,6); lathe('paint',[(.03,.42),(.09,.4),(.11,.24),(.12,.2),(.3,.03),(.33,0),(.32,.0),(.29,.03),(.11,.19),(0,.19)],(x,y,6.15),n=32)
    on=i in(1,4,9); lathe('lamp' if on else 'steel',[(0,0),(.05,.01),(.07,.06),(.05,.12),(0,.15)],(x,y,6.2),n=16)
    if on: LAMPS.append([x,y,6.12])
for x in(-14,-8,-2): box('paint',(x,9,3.42),(1.25,.16,.06)); lathe('lamp',[(0,-.58),(.018,-.58),(.018,.58),(0,.58)],(x,9,3.37),(0,math.pi/2,0),12)
for a,b,s in(((-18,-5,7),(-12,-2,7.2),1.2),((-12,-2,7.2),(-6,-4,7.2),1.6),((0,3,7.2),(6,6,7.2),1.4),((6,6,7.2),(12,1,7.2),1.7),((-6,7,7.2),(0,3,7.2),1.0)):
    pipe('rubber',[(a[0]+(b[0]-a[0])*t/16,a[1]+(b[1]-a[1])*t/16,a[2]+(b[2]-a[2])*t/16-s*4*(t/16)*(1-t/16)) for t in range(17)],.018,8)

# ---- detalhes: prateleiras, bancada, placas, folhas, papelão, pátio
def rack(c,yaw,L=2.6,D=.6,H_=2.5):
    j=len(OBJ); M=Matrix.Translation(c)@Matrix.Rotation(yaw,4,'Z')
    for x in(-L/2,L/2):
        for y in(-D/2,D/2): box('cblue',(x,y,H_/2),(.06,.06,H_),bevel=.004)
        for k in range(5): box('cblue',(x,0,.25+k*.5),(.03,math.hypot(D,.45),.03),rot=(math.atan2(.45 if k%2 else -.45,D),0,0),bevel=0)
    for z in(.2,1.0,1.8):
        for y in(-D/2,D/2): box('paint',(0,y,z),(L,.045,.1),bevel=.004)
        for i in range(7): box('wood',(-L/2+.2+i*(L-.4)/6,0,z+.06),(.3,D-.02,.02),grain=True,bevel=.002)
        x=-L/2+.25
        while x<L/2-.3:
            w=R(.25,.5); h=R(.18,.46); k=random.random()
            if k<.6: box('card',(x+w/2,R(-.05,.05),z+.071+h/2),(w,R(.32,.46),h),rot=(0,0,R(-.12,.12)),bevel=.006); 
            elif k<.8: lathe(random.choice(('rust','cgreen','paint')),[(0,0),(.11,0),(.11,.24),(.1,.26),(0,.26)],(x+.14,R(-.08,.08),z+.07),n=20); w=.28
            x+=w+R(.03,.22)
    for o in OBJ[j:]: o.matrix_world=M@o.matrix_world
    COL.append([c[0],c[1],H_/2,L/2,D/2+.05,H_/2,yaw])
rack((-9,-9.45,0),0); rack((3.4+5.2,-9.5,0),0,2.4); rack((-17.55,7.2,0),math.pi/2,2.4)
# bancada com torno e ferramentas
j=len(OBJ); M=Matrix.Translation((-14.6,9.35,0))
box('wood',(0,0,.86),(2.2,.75,.07),grain=True,bevel=.008); [box('steel',(x,y,.41),(.07,.07,.82),bevel=.004) for x in(-1,1) for y in(-.3,.3)]; box('wood',(0,0,.25),(2.1,.65,.03),grain=True)
box('steel',(-.7,-.2,.99),(.16,.3,.18),bevel=.02); box('steel',(-.7,-.4,1.02),(.2,.05,.1),bevel=.008); pipe('steel',[(-.86,-.5,1.0),(-.54,-.5,1.0)],.009,8); box('cgreen',(.55,.1,.99),(.45,.24,.2),bevel=.02); pipe('steel',[(.4,.1,1.1),(.4,.1,1.16),(.7,.1,1.16),(.7,.1,1.1)],.01,8)
for i in range(7): box('steel',(-.2+i*.1,R(-.25,0),.905),(R(.016,.03),R(.14,.26),.014),rot=(0,0,R(-.6,.6)),bevel=.003)
for o in OBJ[j:]: o.matrix_world=M@o.matrix_world
COL.append([-14.6,9.35,.45,1.1,.4,.45,0])
# extintores
for x,y,s in((-5.55,-9.6,1),(12.45,-9.6,1),(-11.55,9.6,-1)):
    lathe('red',[(0,0),(.075,0),(.08,.02),(.08,.42),(.05,.49),(.025,.5),(.025,.55),(0,.55)],(x,y,.75),n=24); box('steel',(x,y+s*.03,1.32),(.05,.12,.04),bevel=.005); pipe('rubber',[(x,y+s*.06,1.3),(x+.09,y+s*.08,1.2),(x+.09,y+s*.03,.9)],.011,8)
# placas: atlas de 4x2
def sign(i,c,w,h,axis):   # axis: normal da placa
    n=Vector(axis); u=Vector((0,0,1)).cross(n); bm=bmesh.new(); l=bm.loops.layers.uv.new('UV0'); a,b=(i%4)/4,1-(i//4+1)/2
    P=[(-1,-1),(1,-1),(1,1),(-1,1)]; V_=[bm.verts.new(Vector(c)+u*(x*w/2)+Vector((0,0,1))*(y*h/2)+n*.012) for x,y in P]; f=bm.faces.new(V_)
    for lp,(x,y) in zip(f.loops,P): lp[l].uv=(a+(.005+.99*(x+1)/2)/4,b+(.005+.99*(y+1)/2)/2)
    finish(bm,'sign',uv=False)
for a in((0,(-12,-9.44+.0,2.9),.5,.7,(0,1,0)),(1,(-7.25,9.575,1.75),.36,.36,(0,-1,0)),(2,(6,9.44,2.9),.5,.7,(0,-1,0)),(3,(-17.985,-4.6,2.5),.8,.45,(1,0,0)),(4,(-5.55,-9.95,1.75),.3,.42,(0,1,0)),(4,(12.45,-9.95,1.75),.3,.42,(0,1,0)),(5,(-17.985,1.6,3.6),3.0,1.5,(1,0,0)),(6,(17.985,-6.2,3.4),2.6,1.3,(-1,0,0)),(7,(0,-9.44,2.9),.5,.7,(0,1,0)),(7,(12,9.44,2.9),.5,.7,(0,-1,0))): sign(*a)
# folhas secas trazidas pelo vento, mais densas perto do portão e das janelas
for i in range(420):
    if i<200: x=18-abs(random.gauss(0,3.4)); y=1+random.gauss(0,2.4)
    elif i<330: x=R(-17,17); y=-9.7+abs(random.gauss(0,1.1))
    else: x=R(-17,17); y=R(-9,9)
    bm=bmesh.new(); w=R(.018,.035); L=w*R(1.4,2); k=R(.004,.022); Q=[bm.verts.new(v) for v in((0,-L,k*.4),(w,-.1*L,k),(0,0,0),(-w,-.1*L,k),(0,L,k*.7))]
    bm.faces.new((Q[0],Q[1],Q[2])); bm.faces.new((Q[0],Q[2],Q[3])); bm.faces.new((Q[1],Q[4],Q[2])); bm.faces.new((Q[2],Q[4],Q[3])); finish(bm,'leaf',(x,max(-9.8,min(9.8,y)),.004),(R(-.12,.12),R(-.12,.12),R(0,6.28)))
for c,s,r in(((13.6,-.3,.0),(.6,.45,.4),.3),((-10.6,-4.6,0),(.5,.4,.35),-.4),((-3.6,-9.3,0),(.6,.5,.45),.1),((16.9,5.2,0),(.55,.5,.4),.8)): box('card',(c[0],c[1],s[2]/2),s,rot=(0,0,r),bevel=.008); COL.append([c[0],c[1],s[2]/2,s[0]/2,s[1]/2,s[2]/2,r])
# pátio: muro, prédio, pilha de contêineres, poste
box('plaster',(33,0,1.3),(.3,40,2.6)); box('concrete',(33,0,2.65),(.45,40,.12)); box('brick',(41,6,5),(9,17,10)); box('concrete',(36.4,6,10.1),(.5,17.4,.4))
for y in range(5):
    for z in(3.2,7): box('steel',(36.47,-.5+y*3.2,z),(.06,1.7,2.1),bevel=0)
container('cgreen',(27.5,-6.2,0),1.5); container('cblue',(27.7,-6.0,2.6),1.56); container('cblue',(25.6,8.8,0),.3); COL[-3:]=[]
lathe('steel',[(.09,0),(.09,.4),(.06,.5),(.05,7.5),(0,7.5)],(23,5.2,0),n=16); pipe('steel',[(23,5.2,7.4),(22.6,5.2,7.7),(21.6,5.2,7.7)],.035,10)
# ---- junta tudo e abre a UV do lightmap
dg=bpy.context.evaluated_depsgraph_get()
bpy.ops.object.select_all(action='SELECT'); bpy.context.view_layer.objects.active=OBJ[0]
bpy.ops.object.convert(target='MESH'); bpy.ops.object.join(); lv=bpy.context.object; lv.name='level'
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
me=lv.data
if 'UVMap' in me.uv_layers: me.uv_layers.remove(me.uv_layers['UVMap'])
u=me.uv_layers.new(name='UV1'); me.uv_layers.active=u
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.dissolve_degenerate(threshold=1e-5); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=1.1,island_margin=0,area_weight=0,correct_aspect=False,scale_to_bounds=False)
bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale()
bpy.ops.object.mode_set(mode='OBJECT')
import numpy as np
k={'steel':.55,'roof':.6,'rubber':.6,'lamp':.3}; u=me.uv_layers['UV1']; w=np.ones(len(me.loops),'f')
names=[m.name for m in me.materials]
for p in me.polygons:
    f=k.get(names[p.material_index],1)
    if p.center.x>18.5: f=.15
    elif p.center.z>5.5: f=min(f,.7)
    w[p.loop_start:p.loop_start+p.loop_total]=f
a=np.empty(len(w)*2,'f'); u.uv.foreach_get('vector',a); print('nan antes',np.isnan(a).sum()); a=(a.reshape(-1,2)*w[:,None]).ravel(); u.uv.foreach_set('vector',a)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT')
bpy.ops.uv.pack_islands(shape_method='AABB',scale=True,rotate=True,margin_method='FRACTION',margin=.0006)
bpy.ops.object.mode_set(mode='OBJECT')
tri=sum(len(p.vertices)-2 for p in me.polygons)
print('TRIS',tri,[l.name for l in me.uv_layers])
json.dump(dict(col=COL,ramp=RAMP,lamps=LAMPS,glass=GL),open(W+'/col.json','w'))
bpy.ops.wm.save_as_mainfile(filepath=W+'/level.blend')
bpy.ops.export_scene.gltf(filepath=W+'/level.glb',export_format='GLB',use_selection=True,export_materials='EXPORT',export_yup=True)
