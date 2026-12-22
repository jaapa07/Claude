"""Objetos instanciados -> props.blend/props.glb. uso: python props.py <trabalho>"""
import sys,os,math; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from geo import *; import numpy as np
W=os.path.abspath(sys.argv[1]); TILE.update(leaf=1,fabric=1,tube=1); MATS.update({k:bpy.data.materials.new(k) for k in('leaf','fabric','tube')}); G=[]
def group(n):
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in OBJ]; bpy.context.view_layer.objects.active=OBJ[0]; bpy.ops.object.convert(target='MESH'); (len(OBJ)>1) and bpy.ops.object.join(); o=bpy.context.object; o.name=n; o.data.name=n; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); G.append(o); OBJ.clear(); print(n,sum(len(p.vertices)-2 for p in o.data.polygons))
def card(bm,l,M,cell,w,h,nx=2,ny=6,bend=0,fold=0,droop=0,twist=0,x0=0,x1=1):   # tira curva com UV no atlas 2x2; y cresce da base à ponta
    u0,v0=(cell%2)*.5,.5-(cell//2)*.5; g=[]; p=Vector((0,0,0)); a=0
    for j in range(ny+1):
        t=j/ny; row=[]
        for i in range(nx+1):
            s=(i/nx-.5)*2; q=Vector((s*w/2*math.cos(fold*(1-.4*t)),p.y,p.z-abs(s)*w/2*math.sin(fold*(1-.4*t)))); row.append(bm.verts.new(M@(Matrix.Rotation(twist*t,4,'Y')@q)))
        g.append(row); a-=(bend+droop*t)/ny; p+=Vector((0,math.cos(a),math.sin(a)))*h/ny
    for j in range(ny):
        for i in range(nx):
            f=bm.faces.new((g[j][i],g[j][i+1],g[j+1][i+1],g[j+1][i])); f.smooth=True
            for lp,(b,c) in zip(f.loops,((i,j),(i+1,j),(i+1,j+1),(i,j+1))): xx=x0+(x1-x0)*b/nx; lp[l].uv=(u0+.5*(.004+.992*xx),v0+.5*(.004+.992*c/ny))
def leafobj(fn):
    bm=bmesh.new(); l=bm.loops.layers.uv.new('UV0'); fn(bm,l); return finish(bm,'leaf',uv=False)
Rm=lambda a,x:Matrix.Rotation(a,4,x); Tm=lambda *v:Matrix.Translation(v)
# palmeira: 2 variações
for v in range(2):
    random.seed(40+v); H=7.4+v*1.5; lean=(.9,1.5)[v]; tr=[Vector((lean*(k/14)**1.8,0,H*k/14)) for k in range(15)]; bm=bmesh.new(); l=bm.loops.layers.uv.new('UV0'); rg=[]
    for k in range(57):
        t=k/56; c=Vector((lean*t**1.8,0,H*t)); r=(.17-.055*t+.11*math.exp(-t*16))*(1+.085*(k%2)); rg.append([bm.verts.new(c+Vector((math.cos(a)*r,math.sin(a)*r,0))) for a in np.linspace(0,2*math.pi,14,endpoint=False)])
    for k in range(56):
        for i in range(14):
            f=bm.faces.new((rg[k][i],rg[k][(i+1)%14],rg[k+1][(i+1)%14],rg[k+1][i])); f.smooth=True
            for lp,(a,b) in zip(f.loops,((i,k),(i+1,k),(i+1,k+1),(i,k+1))): lp[l].uv=(a/14,b/56*H/1.3)
    finish(bm,'bark',uv=False); top=Vector((lean,0,H))
    def fr(bm,l):
        for i in range(32):
            t=i/31; az=i*2.39996+R(-.15,.15); el=1.32-1.95*t+R(-.1,.1); L=R(3.0,3.8)*(1-.18*(t<.2)); card(bm,l,Tm(*top)@Rm(az,'Z')@Tm(0,.05,.0)@Rm(el,'X'),0,1.5,L,2,9,bend=.75+.5*t,fold=.42,droop=1.15,twist=R(-.25,.25))
    leafobj(fr)
    for i in range(7): a=i*.9; lathe('bark' if i%3 else 'green',[(0,-.13),(.08,-.09),(.11,0),(.08,.09),(0,.13)],(top.x+math.cos(a)*.2,math.sin(a)*.2,H-.12-.05*(i%2)),n=12)
    group(f'palm{v}')
random.seed(3)
def ban(bm,l):
    for i in range(11): t=i/10; az=i*2.4; card(bm,l,Rm(az,'Z')@Tm(0,.06,0)@Rm(1.42-.75*t+R(-.1,.1),'X'),1,1.15*2.0*.62,R(1.7,2.4),4,9,bend=.35+.5*t,fold=.30,droop=1.0+.5*t,twist=R(-.35,.35),x0=.2,x1=.8)
leafobj(ban); group('banana')
def bus(bm,l):
    for i in range(30): az=i*2.4+R(-.3,.3); r=.42*math.sqrt(i/30); card(bm,l,Rm(az,'Z')@Tm(0,r,-.28+.22*(1-i/30)+R(-.05,.2))@Rm(1.35-1.0*(i/30)+R(-.15,.15),'X'),2,1.05,1.05,2,3,bend=.3,fold=.25,droop=.3)
leafobj(bus); group('bush')
def gra(bm,l):
    for i in range(4): card(bm,l,Rm(i*.8+R(-.2,.2),'Z')@Tm(0,0,-.02)@Rm(math.pi/2+R(-.15,.15),'X'),3,.62,.24,1,2,bend=.25,droop=.2)
leafobj(gra); group('grass')
def tre(bm,l):   # copa larga
    for i in range(430):
        th=math.acos(1-1.6*R(0,1)); az=i*2.39996; rr=R(.72,1); n=Vector((math.sin(th)*math.cos(az),math.sin(th)*math.sin(az),math.cos(th))); lump=1+.22*noise.noise(n*2.3); c=Vector((n.x*3.0,n.y*3.0,5.6+n.z*2.3))*1; c=Vector((c.x*rr*lump,c.y*rr*lump,5.3+(c.z-5.3)*rr*lump)); q=n.to_track_quat('Z','Y').to_matrix().to_4x4(); card(bm,l,Tm(*c)@q@Rm(R(0,6.28),'Z')@Tm(0,-.62,0),2,1.35,1.35,1,2,bend=.5,fold=.2)
leafobj(tre); pipe('bark',[(0,0,-.3),(.1,.05,2),(-.05,.1,3.6),(.1,0,5.2)],.2,10); [pipe('bark',[(0,.05,2.6+k*.3),(math.cos(k*1.7)*1.1,math.sin(k*1.7)*1.1,4.3+k*.2)],.09,8) for k in range(5)]; group('tree')
# espreguiçadeira: encosto na cabeceira (+y é o lado dos pés)
for x in(-.30,.30): box('wood',(x,.28,.31),(.05,1.42,.07),bevel=.008,grain=True); box('wood',(x,-.72,.56),(.05,.78,.06),rot=(-.72,0,0),bevel=.008,grain=True); [box('wood',(x,y,.15),(.06,.06,.3),bevel=.006) for y in(-.35,.88)]
for i in range(11): box('wood',(0,-.36+i*.128,.345),(.60,.095,.02),bevel=.004,grain=True)
for i in range(6): t=(i+.5)/6*.74; box('wood',(0,-.44-t*math.cos(.72),.355+t*math.sin(.72)),(.60,.095,.02),rot=(-.72,0,0),bevel=.004,grain=True)
box('fabric',(0,.27,.392),(.58,1.36,.07),bevel=.028,seg=3); box('fabric',(0,-.725,.64),(.58,.74,.07),rot=(-.72,0,0),bevel=.028,seg=3); box('white',(0,-.86,.80),(.44,.24,.08),rot=(-.72,0,0),bevel=.035,seg=3); group('lounger')
# guarda-sol
pipe('wood',[(0,0,0),(0,0,2.62)],.028,12); lathe('dark',[(.26,0),(.26,.06),(.06,.09),(.045,.3)],(0,0,0),n=24); bm=bmesh.new(); l=bm.loops.layers.uv.new('UV0'); n=8; K=6; rg=[]
for k in range(K+1):
    t=k/K; row=[]
    for i in range(n*4): a=i/(n*4)*2*math.pi; sag=.035*math.sin(i%4/4*math.pi)*t; row.append(bm.verts.new((1.48*t*math.cos(a),1.48*t*math.sin(a),2.66-.52*t**1.35-sag)) if k or not i else row[0])
    rg.append(row)
rg.append([bm.verts.new((v.co.x*1.005,v.co.y*1.005,v.co.z-.16+.03*(i%2))) for i,v in enumerate(rg[-1])])
for k in range(len(rg)-1):
    for i in range(n*4):
        q=[rg[k][i],rg[k+1][i],rg[k+1][(i+1)%(n*4)],rg[k][(i+1)%(n*4)]]; q=[e for j,e in enumerate(q) if e is not q[j-1]]; f=bm.faces.new(q)
        for lp in f.loops: lp[l].uv=((i//4)%2*.5+.25,min(1,k/K))
finish(bm,'fabric',smooth=True,uv=False)
for i in range(8): a=i*math.pi/4; pipe('wood',[(math.cos(a)*.03,math.sin(a)*.03,2.2),(math.cos(a)*.78,math.sin(a)*.78,2.42)],.009,6); pipe('wood',[(0,0,2.62),(math.cos(a)*.75,math.sin(a)*.75,2.46),(math.cos(a)*1.46,math.sin(a)*1.46,2.13)],.009,6)
group('umbrella')
# boia, bola, toalha
a=np.linspace(0,2*math.pi,21); lathe('tube',[(.40-.17*math.cos(t),.17*math.sin(t)) for t in a],(0,0,0),n=56); [lathe('white',[(.012,0),(.012,.03),(0,.03)],(math.cos(k)*.4,math.sin(k)*.4,.165),n=10) for k in(.4,)]; [pipe('white',[(math.cos(k-.35)*.56,math.sin(k-.35)*.56,.05),(math.cos(k)*.62,math.sin(k)*.62,.07),(math.cos(k+.35)*.56,math.sin(k+.35)*.56,.05)],.014,8) for k in(0,math.pi)]; group('tube')
lathe('tube',[(0 if abs(abs(t)-math.pi/2)<1e-6 else .2*math.cos(t),.2*math.sin(t)) for t in np.linspace(-math.pi/2,math.pi/2,21)],(0,0,0),n=36); group('ball')
bm=bmesh.new(); bmesh.ops.create_grid(bm,x_segments=16,y_segments=30,size=1)
for v in bm.verts: x,y=v.co.x*.42,v.co.y*.85; v.co=Vector((x+.02*math.sin(y*7),y,.012+.012*noise.noise(Vector((x*6,y*6,1)))))
finish(bm,'fabric',smooth=True); group('towel')
bpy.ops.object.select_all(action='SELECT'); bpy.ops.wm.save_as_mainfile(filepath=W+'/props.blend'); bpy.ops.export_scene.gltf(filepath=W+'/props.glb',export_format='GLB',use_selection=True,export_yup=True)
