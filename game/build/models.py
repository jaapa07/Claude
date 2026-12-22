"""Modela carabina (fictícia), mãos com luva e drone; assa cor/rugosidade/metal/normal com desgaste de aresta.
uso: python models.py <trabalho> <hand.glb dir> [res] ; eixo do cano = +Y, cima = +Z"""
import bpy,bmesh,math,sys,os,random
from mathutils import Vector,Matrix,Euler
W=os.path.abspath(sys.argv[1]); HD=os.path.abspath(sys.argv[2]); RES=int(sys.argv[3]) if len(sys.argv)>3 else 1024
random.seed(3); bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; CO=sc.collection
KIND={}  # material de origem -> parâmetros
def mk(name,col,rough,metal,wear,wearcol=(.42,.41,.4),grain=0,wearmetal=1,emit=None):
    m=bpy.data.materials.new(name); KIND[name]=dict(col=col,rough=rough,metal=metal,wear=wear,wc=wearcol,grain=grain,wm=wearmetal,emit=emit); return m
mk('metal',(.018,.018,.02),.42,1*.0+.6,.55); mk('steel',(.09,.09,.095),.33,1,.5,(.5,.5,.5)); mk('poly',(.022,.022,.023),.62,0,.25,(.07,.07,.07),1,0)
mk('tan',(.19,.135,.08),.6,0,.4,(.3,.24,.17),1,0); mk('brass',(.62,.4,.13),.28,1,.2,(.8,.6,.3)); mk('hole',(.002,.002,.002),.9,0,0); mk('glass',(.01,.012,.02),.05,0,0)
mk('shell',(.16,.17,.17),.45,.1,.75,(.45,.43,.4)); mk('orange',(.55,.14,.02),.5,0,.6,(.4,.38,.36)); mk('red',(.9,.05,.02),.3,0,0,emit=1)
mk('paintred',(.40,.035,.02),.42,.0,.6,(.20,.09,.04),wearmetal=.2); mk('olive',(.075,.085,.04),.55,0,.6,(.3,.29,.26)); mk('white',(.62,.61,.57),.5,0,.4,(.3,.28,.24),wearmetal=0); mk('yellow',(.62,.40,.03),.5,0,.5,(.3,.28,.25)); mk('dark',(.03,.032,.035),.5,.2,.6)
PART=[];cur=[]
def add(me,mat,loc=(0,0,0),rot=(0,0,0),bevel=.0012,seg=2,sharp=.6):
    ob=bpy.data.objects.new(mat,me); CO.objects.link(ob); ob.matrix_world=Matrix.Translation(loc)@Euler(rot).to_matrix().to_4x4(); me.materials.append(bpy.data.materials[mat])
    for p in me.polygons: p.use_smooth=True
    me.set_sharp_from_angle(angle=sharp)
    if bevel:
        m=ob.modifiers.new('b','BEVEL'); m.width=bevel; m.segments=seg; m.limit_method='ANGLE'; m.angle_limit=sharp; m.harden_normals=True
    cur.append(ob); return ob
def fin(bm): me=bpy.data.meshes.new('m'); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); return me
def box(mat,c,s,rot=(0,0,0),bevel=.0012,taper=None,**k):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
    for v in bm.verts:
        t=1 if not taper or v.co.y<0 else taper; v.co=Vector((v.co.x*s[0]*t,v.co.y*s[1],v.co.z*s[2]*t))
    return add(fin(bm),mat,c,rot,bevel,**k)
def poly(mat,pts,w,c=(0,0,0),bevel=.002,seg=2):  # perfil lateral (y,z) com espessura w
    bm=bmesh.new(); f=bm.faces.new([bm.verts.new((-w/2,y,z)) for y,z in pts]); r=bmesh.ops.extrude_face_region(bm,geom=[f])
    for v in r['geom']:
        if isinstance(v,bmesh.types.BMVert): v.co.x+=w
    return add(fin(bm),mat,c,(0,0,0),bevel,seg)
def tube(mat,prof,c=(0,0,0),rot=(-math.pi/2,0,0),n=28,bevel=0,sharp=.6): # perfil (r,ao longo do cano)
    bm=bmesh.new(); R=[[bm.verts.new((0,0,z))]*n if r<1e-6 else [bm.verts.new((r*math.cos(i*6.28318/n),r*math.sin(i*6.28318/n),z)) for i in range(n)] for r,z in prof]
    for a,b in zip(R,R[1:]):
        for i in range(n):
            q=[a[i],a[(i+1)%n],b[(i+1)%n],b[i]]; q=[v for j,v in enumerate(q) if v is not q[j-1]]
            if len(q)>2: bm.faces.new(q)
    return add(fin(bm),mat,c,rot,bevel,sharp=sharp)
def cut(ob,cs):
    bm=bmesh.new()
    for c,s,rot,cyl in cs:
        M=Matrix.Translation(c)@Euler(rot).to_matrix().to_4x4()@Matrix.Diagonal((*s,1))
        if cyl: bmesh.ops.create_cone(bm,segments=20,cap_ends=True,radius1=.5,radius2=.5,depth=1,matrix=M)
        else: bmesh.ops.create_cube(bm,size=1,matrix=M)
    me=bpy.data.meshes.new('cut'); bm.to_mesh(me); bm.free(); k=bpy.data.objects.new('cut',me); CO.objects.link(k)
    m=ob.modifiers.new('bool','BOOLEAN'); m.object=k; m.operation='DIFFERENCE'; m.solver='EXACT'; bpy.context.view_layer.objects.active=ob
    ob.modifiers.move(len(ob.modifiers)-1,0); bpy.context.view_layer.update()
    bv=ob.modifiers.get('b'); dg=bpy.context.evaluated_depsgraph_get()
    if bv: bv.show_viewport=False; dg.update()
    nm=bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); old=ob.data; ob.modifiers.remove(m); ob.data=nm
    for p in nm.polygons: p.use_smooth=True
    nm.set_sharp_from_angle(angle=.6)
    if bv: bv.show_viewport=True
    bpy.data.objects.remove(k)
def group(name):
    global cur; g=cur; cur=[]; PART.append((name,g)); return g
def rail(y0,y1,z,x=0,rot=0,w=.021):
    n=round((y1-y0)/.01)
    M=Matrix.Rotation(rot,4,'Y'); 
    def pl(c,s,**k): v=M@Vector(c); return box('metal',(v.x+x,v.y,v.z+Z),s,(0,rot,0),**k)
    Z=0 if rot==0 else z; zz=z if rot==0 else .0
    pl((0,(y0+y1)/2,zz+(0 if rot==0 else .027)),(w*.75,y1-y0,.006),bevel=.0006)
    for i in range(n): pl((0,y0+(i+.5)*(y1-y0)/n,zz+(.005 if rot==0 else .032)),(w,.0055,.0055),bevel=.0009)
# ================= carabina. origem = topo do cabo; boca em y~.52
up=poly('metal',[(-.105,.03),(-.105,.066),(-.085,.074),(.115,.074),(.118,.03)],.036,bevel=.003)
cut(up,[((.02,.035,.053),(.02,.066,.021),(0,0,0),0),((-.02,-.09,.071),(.03,.03,.01),(0,0,0),0)])
box('steel',(.0125,.03,.053),(.006,.062,.018),bevel=.0015)                                   # ferrolho visto pela janela
box('metal',(.021,.035,.0405),(.0035,.07,.0045),bevel=.001); poly('metal',[(-.01,.045),(-.022,.05),(-.022,.064),(-.004,.06)],.012,(.018,0,0),.002)
low=poly('metal',[(-.105,.031),(.118,.031),(.118,.012),(.088,.004),(.086,-.035),(.03,-.04),(.028,-.006),(-.03,-.006),(-.07,.0),(-.105,.012)],.031,bevel=.003,seg=3)
cut(low,[((0,.058,-.03),(.024,.05,.05),(0,0,0),0)])
poly('metal',[(.03,-.006),(.03,-.030),(.026,-.0345),(-.028,-.0345),(-.031,-.03),(-.031,-.006),(-.027,-.006),(-.027,-.0305),(.026,-.0305),(.026,-.006)],.014,bevel=.001)
for x,y,z,r in((.0165,.105,.02,.0035),(.0165,-.06,.017,.0035),(.0165,-.012,.004,.003),(-.0165,.105,.02,.0035),(-.0165,-.06,.017,.0035),(-.0165,-.012,.004,.003)): tube('steel',[(0,0),(r*.4,0),(r*.4,.0008),(r*.7,.002),(r,.0014),(r,-.002)],(x,y,z),(0,math.pi/2*(1 if x>0 else -1),0),16)
box('steel',(-.0185,-.038,.012),(.006,.02,.006),(.5,0,0),bevel=.0015); tube('steel',[(0,.004),(.005,.004),(.006,.0),(.006,-.004)],(-.0165,-.038,.0135),(0,-math.pi/2,0),18)
box('metal',(-.018,.04,.012),(.006,.02,.028),bevel=.002); box('metal',(.018,.075,-.004),(.007,.013,.009),bevel=.002)
box('steel',(0,-.112,.068),(.05,.01,.007),bevel=.002); box('metal',(0,-.1,.068),(.016,.035,.007),bevel=.001)
rail(-.1,.118,.078)
# cabo
gp=poly('poly',[(-.026,-.004),(-.074,.006),(-.083,-.004),(-.079,-.018),(-.105,-.098),(-.103,-.107),(-.055,-.112),(-.05,-.106),(-.036,-.06),(-.033,-.048),(-.03,-.03)],.029,bevel=.007,seg=4)
for s in(-1,1):
    for i in range(9): box('poly',(s*.0148,-.06-i*.0033,-.025-i*.0085),(.0016,.03,.0035),(-.27,0,0),bevel=.0007)
# guarda-mão com recortes
hg=tube('metal',[(.0195,.118),(.0245,.118),(.0245,.415),(.0195,.415),(.0195,.118)],(0,0,.05),n=8,bevel=.0025); hg.data.transform(Matrix.Rotation(math.pi/8,4,'Z'))
cut(hg,[((0,.155+i*.044,.05),(.09,.028,.0095),(0,a,0),0) for i in range(6) for a in(0,)]+[((0,.155+i*.044,.05),(.09,.028,.0085),(0,a,0),0) for i in range(6) for a in(math.pi/4,-math.pi/4)])
rail(.118,.415,.078); box('metal',(0,.267,.0745),(.014,.297,.006),bevel=.001)
for a in(math.pi/2,-math.pi/2): rail(.32,.41,.05,rot=a)
# cano, bloco de gás, quebra-chama
tube('steel',[(.0,.09),(.0085,.09),(.0085,.40),(.0075,.402),(.0075,.47)],(0,0,.05),n=24); tube('metal',[(.0075,.462),(.0105,.464),(.0105,.476),(.0098,.477),(.0112,.48),(.0112,.522),(.0098,.524),(.0045,.524),(.0045,.48)],(0,0,.05),n=24)
br=cur[-1]; cut(br,[((0,.502,.05),(.04,.028,.004),(0,a,0),0) for a in(.4,.4+math.pi/3,.4+2*math.pi/3)])
tube('hole',[(0,.482),(.0046,.482)],(0,0,.05)); tube('steel',[(.003,.12),(.003,.38)],(0,0,.066),n=10)
# coronha
tube('metal',[(0,-.105),(.0165,-.105),(.0165,-.11),(.0148,-.111),(.0148,-.29),(0,-.29)],(0,0,.05),n=24); tube('steel',[(.0148,-.112),(.019,-.112),(.019,-.12),(.0148,-.12)],(0,0,.05),n=12)
st=poly('poly',[(-.185,.074),(-.31,.073),(-.325,.066),(-.327,-.055),(-.32,-.062),(-.3,-.058),(-.29,-.03),(-.2,.022),(-.185,.026)],.034,bevel=.006,seg=4); cut(st,[((0,-.268,.012),(.06,.05,.022),(.55,0,0),0)])
box('poly',(0,-.331,.005),(.036,.012,.132),bevel=.004,seg=3)
# carregador curvo + munição
import itertools
def mag(c):
    P=[];Q=[]
    for i in range(9): t=i/8; y=.058+.03*t*t; z=-.01-.155*t; P.append((y-.0295,z-.006*t)); Q.append((y+.0295,z+.012*t))
    poly('tan',P+Q[::-1],.022,bevel=.003,seg=3)
    for s in(-1,1):
        for i in range(6): t=.42+i*.085; y=.058+.03*t*t; box('tan',(s*.0113,y,-.01-.155*t),(.0016,.046,.0045),(.12+.25*t*.4,0,0),bevel=.0007)
    box('tan',(0,.0885,-.168),(.027,.068,.012),(.3,0,0),bevel=.003,seg=3); tube('brass',[(0,.03),(.0045,.03),(.0048,.032),(.0048,.074),(.0035,.077),(.0033,.082),(0,.09)],(.003,0,-.006),n=14)
base=group('gun'); mag(0); group('mag')
# mira red-dot
box('metal',(0,.0,.0865),(.026,.05,.009),bevel=.002); tube('metal',[(.0178,-.036),(.0205,-.036),(.0205,-.028),(.019,-.026),(.019,.026),(.021,.028),(.021,.04),(.018,.04),(.0165,.036),(.0165,-.034),(.0178,-.036)],(0,.0,.1085),n=36)
tube('metal',[(0,.012),(.008,.012),(.0095,.01),(.0095,0)],(.019,.004,.1085),(0,math.pi/2,0),20); tube('metal',[(0,.01),(.0075,.01),(.0085,.008),(.0085,0)],(0,.004,.1265),(0,0,0),20)
for s in(-1,1): box('steel',(s*.0145,0,.086),(.005,.013,.006),bevel=.0015)
# lanterna/laser lateral
box('metal',(-.034,.365,.05),(.006,.03,.016),bevel=.002); tube('metal',[(0,.325),(.010,.325),(.0115,.328),(.0115,.385),(.014,.392),(.014,.412),(.0125,.412),(.0118,.405),(0,.405)],(-.045,0,.05),n=24)
sight=group('sight')
# ================= drone sentinela (eixo frente = +Y), ~0,9 m
def drone():
    b=poly('shell',[(-.2,.0),(-.17,.075),(.02,.1),(.17,.06),(.23,-.005),(.16,-.06),(-.12,-.07)],.2,bevel=.028,seg=3)
    cut(b,[((0,-.06,.1),(.09,.16,.03),(0,0,0),0),((.1,.02,.0),(.03,.2,.02),(0,0,0),0),((-.1,.02,.0),(.03,.2,.02),(0,0,0),0)])
    for i in range(5): box('metal',(0,-.12+i*.03,.082),(.085,.012,.012),(.6,0,0),bevel=.002)
    poly('orange',[(-.13,.045),(-.13,.06),(.1,.06),(.13,.045)],.204,bevel=.003)
    tube('metal',[(0,-.02),(.052,-.02),(.058,.0),(.058,.03),(.048,.036),(.044,.022),(0,.022)],(0,.205,-.015),n=36); tube('glass',[(0,.032),(.02,.03),(.036,.024),(.043,.014)],(0,.205,-.015),n=28); tube('red',[(0,.0355),(.013,.033),(.017,.028)],(0,.205,-.015),n=20)
    for s in(-1,1): tube('glass',[(0,.012),(.012,.01),(.017,0)],(s*.066,.196,.02),n=18); tube('metal',[(.018,.012),(.022,.01),(.022,-.03)],(s*.066,.196,.02),n=18)
    tube('metal',[(0,-.1),(.026,-.1),(.026,.03),(.017,.036),(.017,.17),(.021,.172),(.021,.2),(.009,.2),(.009,.17)],(0,.07,-.105),n=20); box('metal',(0,.03,-.08),(.045,.1,.05),bevel=.006); box('poly',(.045,.0,-.105),(.045,.1,.06),bevel=.006); tube('hole',[(0,.18),(.0092,.18)],(0,.07,-.105))
    for sx in(-1,1):
        for sy in(-1,1):
            c=Vector((sx*.32,sy*.27-.01,.045)); a=Vector((sx*.09,sy*.1-.01,.02)); d=c-a
            o=box('shell',(a+c)/2,(.05,d.length,.032),(math.asin(d.z/d.length),0,math.atan2(-d.x,d.y)),bevel=.008,taper=.7); 
            tube('metal',[(0,-.05),(.026,-.05),(.034,-.04),(.034,.022),(.028,.03),(0,.03)],c,(0,0,0),24); tube('steel',[(0,.03),(.01,.03),(.01,.05),(0,.054)],c,(0,0,0),14)
            tube('shell',[(.176,-.028),(.186,-.03),(.19,-.02),(.19,.028),(.184,.034),(.176,.03),(.174,0),(.176,-.028)],c,(0,0,0),44)
            for k in range(3): t=k*2.094+.5; box('shell',c+Vector((math.cos(t)*.105,math.sin(t)*.105,-.018)),(.145,.012,.012),(0,0,t),bevel=.002)
    for s in(-1,1): poly('metal',[(-.1,-.06),(-.07,-.06),(-.09,-.15),(.12,-.15),(.13,-.165),(-.12,-.165)],.014,(s*.085,0,0),.003); tube('poly',[(0,0),(.003,0),(.0015,.17),(0,.17)],(s*.06,-.15,.06),(.35,0,0),8)
drone(); dr=group('drone')
def rotor():
    bm=bmesh.new()
    for k in range(3):
        M=Matrix.Rotation(k*2.094,4,'Z'); L=[]
        for i in range(8):
            t=i/7; r=.014+t*.152; ch=.03*(1-.55*t)*(0.55+min(t*4,1)*.45); an=.5-.36*t
            L.append([bm.verts.new(M@Vector((r,x*ch*math.cos(an),x*ch*math.sin(an)+z))) for x,z in((-.5,0),(0,.0022),(.5,0),(0,-.0008))])
        for a,b in zip(L,L[1:]):
            for i in range(4): bm.faces.new((a[i],a[(i+1)%4],b[(i+1)%4],b[i]))
        bm.faces.new(L[-1])
    add(fin(bm),'poly',(0,0,.045),bevel=0)
rotor(); ro=group('rotor')

# ================= escopeta (mesma empunhadura e altura de mira da carabina)
sr=poly('metal',[(-.105,.018),(-.105,.066),(-.085,.077),(.15,.077),(.16,.07),(.16,.012),(.09,.004),(-.03,-.004),(-.075,.0)],.034,bevel=.004,seg=3)
cut(sr,[((.02,.04,.052),(.02,.085,.024),(0,0,0),0),((0,.05,.005),(.022,.085,.014),(0,0,0),0)])
box('steel',(.0115,.04,.052),(.006,.08,.02),bevel=.002); box('steel',(0,.05,.012),(.02,.08,.003),bevel=.001)
poly('metal',[(.03,-.002),(.03,-.030),(.026,-.0345),(-.028,-.0345),(-.031,-.03),(-.031,-.004),(-.027,-.004),(-.027,-.0305),(.026,-.0305),(.026,-.002)],.014,bevel=.001)
poly('steel',[(.004,-.004),(-.004,-.012),(-.002,-.026),(-.007,-.027),(-.011,-.014),(-.008,-.002)],.006,bevel=.001)
poly('poly',[(-.026,-.004),(-.074,.006),(-.083,-.004),(-.079,-.018),(-.105,-.098),(-.103,-.107),(-.055,-.112),(-.05,-.106),(-.036,-.06),(-.033,-.048),(-.03,-.03)],.029,bevel=.007,seg=4)
poly('poly',[(-.1,.064),(-.1,.022),(-.16,.012),(-.3,-.052),(-.328,-.058),(-.332,.052),(-.325,.062)],.034,bevel=.008,seg=4); box('poly',(0,-.339,-.002),(.036,.014,.118),bevel=.005,seg=3)
tube('steel',[(.0,.15),(.0125,.15),(.0125,.56),(.0095,.56),(.0092,.5),(0,.5)],(0,0,.062),n=28); tube('metal',[(0,.15),(.0135,.15),(.0135,.50),(.0125,.512),(0,.512)],(0,0,.031),n=26)
box('metal',(0,.485,.047),(.03,.02,.052),bevel=.004,seg=3); tube('hole',[(0,.5601),(.009,.5601)],(0,0,.062))
rail(-.09,.14,.080)
# alça e massa com pontos de fibra
tube('metal',[(.0078,-.004),(.0105,-.004),(.0105,.004),(.0078,.004),(.0078,-.004)],(0,-.055,.1085),n=28); box('metal',(0,-.055,.0915),(.012,.016,.018),bevel=.002)
poly('metal',[(.505,.07),(.545,.07),(.538,.1),(.522,.1)],.007,bevel=.001); tube('red',[(0,.0),(.0022,.0),(.0022,.022),(0,.022)],(0,.512,.1055),n=12)
for i in range(5):   # cartuchos no suporte lateral
    tube('paintred',[(0,0),(.0092,0),(.0092,.046),(.008,.05),(0,.05)],(-.0265,.012+i*.0215,.022),(0,0,0),16); tube('brass',[(0,-.013),(.0104,-.013),(.0104,-.011),(.0095,-.01),(.0095,.002)],(-.0265,.012+i*.0215,.022),(0,0,0),16)
box('poly',(-.0195,.055,.026),(.007,.115,.03),bevel=.003)
group('sgun')
pm=tube('poly',[(.0145,.185),(.0215,.19),(.0235,.2),(.0235,.33),(.0215,.342),(.0145,.345),(.0145,.185)],(0,0,.034),n=20,bevel=.0015)
for i in range(9): tube('poly',[(.0225,-.0035),(.0252,-.0015),(.0252,.0015),(.0225,.0035)],(0,.205+i*.0148,.034),n=20)
for x in(-.0125,.0125): box('steel',(x,.14,.03),(.003,.11,.008),bevel=.0008)
group('spump')
# ================= drone kamikaze (pequeno, carga vermelha na frente)
def arms(pts,c0,r,h,m,thr=.02):
    for x,y,z in pts:
        c=Vector((x,y,z)); a=Vector((x*.3,y*.3,c0)); d=c-a; box(m,(a+c)/2,(.03,d.length,.018),(math.asin(d.z/d.length),0,math.atan2(-d.x,d.y)),bevel=.004)
        tube('metal',[(0,-.03),(thr,-.03),(thr*1.25,-.02),(thr*1.25,.012),(0,.016)],c,(0,0,0),20); tube(m,[(r,-h),(r+.007,-h),(r+.009,0),(r+.007,h),(r,h),(r-.002,0),(r,-h)],c,(0,0,0),36)
        for k in range(3): t=k*2.094+.3; box(m,c+Vector((math.cos(t)*(r/2+.01),math.sin(t)*(r/2+.01),-h*.7)),(r-.01,.008,.007),(0,0,t),bevel=.001)
tube('dark',[(0,-.17),(.05,-.17),(.075,-.12),(.085,.0),(.08,.06),(0,.06)],n=28,bevel=.004); tube('paintred',[(.078,.06),(.088,.065),(.09,.15),(.07,.21),(.03,.235),(0,.24)],n=28)
for i in range(3): tube('yellow',[(.0885,.085+i*.03),(.0925,.087+i*.03),(.0925,.097+i*.03),(.0885,.099+i*.03)],n=28)
tube('metal',[(0,.23),(.012,.23),(.012,.275),(.016,.277),(.016,.285),(0,.287)],n=14); tube('red',[(0,.03),(.016,.026),(.024,.012),(.024,0)],(0,.06,.09),(-math.pi/2+.35,0,0),18); tube('metal',[(.024,-.03),(.03,-.03),(.03,.01),(.024,.014)],(0,.06,.09),(-math.pi/2+.35,0,0),18)
for i in range(4): box('metal',(0,-.13+i*.028,.078),(.07,.01,.02),(.4,0,0),bevel=.002)
arms([(-.2,.12,.03),(.2,.12,.03),(-.2,-.16,.03),(.2,-.16,.03)],0,.105,.02,'dark'); group('kami')
# ================= drone pesado (blindado, 6 rotores, canhões duplos)
b=poly('olive',[(-.42,.02),(-.36,.16),(-.05,.22),(.28,.17),(.44,.03),(.36,-.12),(-.3,-.15)],.36,bevel=.04,seg=3); cut(b,[((0,-.2,.2),(.2,.22,.06),(0,0,0),0)]+[((s*.18,-.02,.03),(.05,.42,.05),(0,0,0),0) for s in(-1,1)])
for i in range(7): box('metal',(0,-.29+i*.03,.175),(.19,.012,.03),(.6,0,0),bevel=.002)
for s in(-1,1):
    poly('dark',[(-.3,-.1),(-.34,.06),(-.1,.15),(.2,.12),(.33,.0),(.24,-.11)],.03,(s*.215,0,0),bevel=.008); [tube('steel',[(0,.006),(.008,.006),(.011,0)],(s*.231,y,z),(0,s*math.pi/2,0),12) for y,z in((-.26,-.06),(-.27,.05),(-.1,.115),(.17,.09),(.26,.0),(.2,-.08))]
    poly('yellow',[(-.06,-.02),(.02,.04),(.07,.04),(-.01,-.02)],.006,(s*.234,0,0),bevel=.001); poly('yellow',[(.05,-.02),(.13,.04),(.18,.04),(.10,-.02)],.006,(s*.234,0,0),bevel=.001)
    box('metal',(s*.15,.12,-.17),(.08,.34,.08),bevel=.01); tube('metal',[(0,.0),(.03,.0),(.03,.08),(.02,.09),(.02,.34),(.027,.342),(.027,.40),(.013,.40),(.013,.36)],(s*.15,.27,-.17),n=22); tube('hole',[(0,.37),(.0135,.37)],(s*.15,.27,-.17)); box('olive',(s*.15,-.04,-.2),(.1,.16,.1),bevel=.012)
    for i in range(5): tube('metal',[(.021,.1+i*.045),(.025,.105+i*.045),(.025,.115+i*.045),(.021,.12+i*.045)],(s*.15,.27,-.17),n=18)
box('dark',(0,.36,.09),(.26,.05,.12),(-.5,0,0),bevel=.012); tube('metal',[(.066,-.02),(.082,-.02),(.082,.03),(.068,.038),(.062,.02)],(0,.40,.0),n=32); tube('glass',[(0,.03),(.04,.026),(.064,.008)],(0,.40,.0),n=28); tube('red',[(0,.036),(.018,.033),(.026,.026)],(0,.40,.0),n=20)
tube('poly',[(0,0),(.004,0),(.002,.3),(0,.3)],(.1,-.3,.14),(.3,0,0),8); arms([(-.52,.34,.08),(.52,.34,.08),(-.62,-.03,.08),(.62,-.03,.08),(-.52,-.40,.08),(.52,-.40,.08)],.04,.2,.045,'olive',.032); group('heavy')
# ================= objetos
r=.29;p=[(0,.02),(r-.03,.02),(r-.025,0),(r,0),(r,.02),(r-.008,.03)]
for z in(.29,.58): p+=[(r-.008,z-.035),(r+.004,z-.012),(r+.004,z+.012),(r-.008,z+.035)]
p+=[(r-.008,.85),(r,.86),(r,.88),(r-.025,.88),(r-.03,.862),(0,.862)]
tube('paintred',p,rot=(0,0,0),n=40); tube('yellow',[(r-.007,.40),(r-.0045,.402),(r-.0045,.468),(r-.007,.47)],rot=(0,0,0),n=40); tube('steel',[(.035,0),(.035,.018),(0,.018)],(.16,0,.862),(0,0,0),12); group('barrel')
box('olive',(0,0,.09),(.34,.18,.18),bevel=.01); box('olive',(0,0,.185),(.35,.19,.03),bevel=.006); box('steel',(.176,0,.15),(.008,.05,.07),bevel=.002); box('yellow',(0,-.0915,.095),(.2,.004,.05),bevel=.001); pipe_=[box('steel',(0,0,.215),(.12,.02,.008),bevel=.003),box('steel',(-.055,0,.207),(.01,.02,.02),bevel=.002),box('steel',(.055,0,.207),(.01,.02,.02),bevel=.002)]
for i in range(6): tube('brass',[(0,0),(.006,0),(.006,.03),(.004,.038),(0,.05)],(-.06+i*.024,-.095,.08),(0,0,0),12)
group('ammo')
box('white',(0,0,.08),(.3,.2,.16),bevel=.022,seg=4); box('dark',(0,0,.08),(.304,.204,.012),bevel=.002); 
for a in((.09,.026),(.026,.09)): box('olive',(0,0,.162),(a[0],a[1],.006),bevel=.001); box('olive',(0,-.1015,.115),(a[0]*.7,.005,a[1]*.7),bevel=.001)
box('dark',(0,-.11,.165),(.09,.02,.02),bevel=.005); group('med')
tube('olive',[(0,-.045),(.016,-.045),(.027,-.034),(.031,-.01),(.031,.012),(.026,.034),(.014,.044),(0,.044)],rot=(0,0,0),n=24,bevel=.001); tube('yellow',[(.0305,-.006),(.0322,-.005),(.0322,.003),(.0305,.004)],rot=(0,0,0),n=24); tube('steel',[(0,.044),(.011,.044),(.011,.062),(0,.066)],rot=(0,0,0),n=16); box('steel',(.021,0,.03),(.005,.012,.075),(0,.22,0),bevel=.001); tube('steel',[(.009,-.001),(.011,0),(.009,.001),(.007,0),(.009,-.001)],(-.02,0,.056),(math.pi/2,0,0),18); group('nade')
# ================= mãos
def hand(side,wrist,rot,curl,thumb,spread=0,trig=None,name='h'):
    before=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{HD}/{side}.glb'); new=[o for o in bpy.data.objects if o not in before]
    arm=[o for o in new if o.type=='ARMATURE'][0]; ms=[o for o in new if o.type=='MESH' and o.find_armature()][0]
    sg=1 if side=='right' else -1
    # palma: eixo de flexão calculado pela própria mão
    B=arm.data.bones; P=lambda b:B[b].head_local.copy()
    ax=(P('index-finger-phalanx-proximal')-P('pinky-finger-phalanx-proximal')).normalized()
    fw=(P('middle-finger-phalanx-proximal')-P('wrist')).normalized(); pn=ax.cross(fw)*sg  # normal da palma
    D={b.name:Matrix.Identity(4) for b in B}; ch=lambda f:[b.name for b in B if b.name.startswith(f)]
    def turn(b,axis,ang):   # ossos do modelo não têm hierarquia: aplica na cadeia inteira
        c=ch(b.split('-')[0]); c=c[c.index(b):]; h=D[b]@B[b].head_local; T=Matrix.Translation(h)@Matrix.Rotation(ang,4,axis)@Matrix.Translation(-h)
        for k in c: D[k]=T@D[k]
    for f in('index','middle','ring','pinky'):
        for j,c in zip(('proximal','intermediate','distal'),curl[f] if isinstance(curl,dict) else curl): turn(f'{f}-finger-phalanx-{j}',ax,c*sg)
    for b,axis,c in thumb: turn('thumb-'+b,{'ax':ax,'fw':fw,'pn':ax.cross(fw)}[axis],c)
    for pb in arm.pose.bones: pb.matrix_basis=B[pb.name].matrix_local.inverted()@D[pb.name]@B[pb.name].matrix_local
    bpy.context.view_layer.update()
    m=bpy.data.meshes.new_from_object(ms.evaluated_get(bpy.context.evaluated_depsgraph_get())); M=ms.matrix_world.copy(); m.transform(M); w=arm.matrix_world@P('wrist')
    # base ortonormal da mão -> (x=ax, y=fw, z=palma)
    F=Matrix((ax,fw,ax.cross(fw))).transposed(); F=(arm.matrix_world.to_3x3()@F)
    F.col[1]=(F.col[1]-F.col[0]*F.col[0].dot(F.col[1])).normalized(); F.col[2]=F.col[0].cross(F.col[1])
    m.transform(Matrix.Translation(-w)); m.transform(F.inverted().to_4x4())
    for o in new: bpy.data.objects.remove(o)
    bm=bmesh.new(); bm.from_mesh(m); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0004); bm.to_mesh(m); bm.free()
    m.materials.clear(); m.materials.append(bpy.data.materials['glove'])
    ob=bpy.data.objects.new(name,m); CO.objects.link(ob); ob.matrix_world=Matrix.Translation(wrist)@rot.to_4x4()
    for p in m.polygons: p.use_smooth=True
    s=ob.modifiers.new('s','SUBSURF'); s.levels=1; d=ob.modifiers.new('d','DISPLACE'); d.strength=.0022; d.mid_level=0
    return ob
def sleeve(a,b,r0,r1,name):
    a,b=Vector(a),Vector(b); d=b-a; L=d.length; bm=bmesh.new(); n=40; rs=[]; from mathutils import noise
    for i in range(46):
        t=i/45; r=r0+(r1-r0)*t**.8; ring=[]
        for k in range(n):
            u=k/n*6.28318; fold=.0042*math.sin(t*46+2.2*math.sin(u+t*3)+u)*(.35+.65*noise.noise((math.cos(u)*1.3,math.sin(u)*1.3,t*5)))+.004*noise.noise((math.cos(u)*2,math.sin(u)*2,t*9))
            q=r+fold+(.004 if t<.03 else 0); ring.append(bm.verts.new((math.cos(u)*q,math.sin(u)*q*.92,t*L)))
        rs.append(ring)
    for x,y in zip(rs,rs[1:]):
        for i in range(n): bm.faces.new((x[i],x[(i+1)%n],y[(i+1)%n],y[i]))
    me=fin(bm); ob=bpy.data.objects.new(name,me); CO.objects.link(ob); me.materials.append(bpy.data.materials['sleeve'])
    for p in me.polygons: p.use_smooth=True
    ob.matrix_world=Matrix.Translation(a)@d.to_track_quat('Z','Y').to_matrix().to_4x4(); return ob
bpy.data.materials.new('glove'); bpy.data.materials.new('sleeve'); HS=1
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'hands.py')).read())
