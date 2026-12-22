"""Utilitários de modelagem (Blender) do parque."""
import bpy, bmesh, math, random
from mathutils import Vector, Matrix, Euler, noise
random.seed(11); R=random.uniform; bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
TILE=dict(deck=2.6,pool=1.6,coping=1.7,sand=2.4,grass=3.2,rock=3.4,wood=1.5,dark=1.6,thatch=1.4,white=1,steel=1,blue=1,yellow=1,red=1,green=1,orange=1,bark=1.2,glass=1)
MATS={k:bpy.data.materials.new(k) for k in TILE}; OBJ=[]; COL=[]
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

def smooth(pts,n,closed=False):   # Catmull-Rom
    P=[Vector(p) for p in pts]; m=len(P); out=[]
    g=(lambda i:P[i%m]) if closed else (lambda i:P[max(0,min(m-1,i))])
    for i in range(m if closed else m-1):
        a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
        for k in range(n): t=k/n; out.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    if not closed: out.append(P[-1])
    return out
def resample(P,st,closed=False):
    Q=P+[P[0]] if closed else P; L=[0]
    for a,b in zip(Q,Q[1:]): L.append(L[-1]+(b-a).length)
    n=max(2,round(L[-1]/st)); out=[]; j=0
    for i in range(n if closed else n+1):
        s=L[-1]*i/n
        while j<len(Q)-2 and L[j+1]<s: j+=1
        out.append(Q[j].lerp(Q[j+1],(s-L[j])/max(1e-9,L[j+1]-L[j])))
    return out
def off(P,d):   # desloca contorno fechado (anti-horário) para fora
    n=len(P); o=[]
    for i in range(n): t=(P[(i+1)%n]-P[i-1]).normalized(); o.append(P[i]+Vector((t.y,-t.x))*d)
    return o
