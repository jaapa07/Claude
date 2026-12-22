"""Objetos da praia -> objetos.glb. uso: python props.py <trabalho>  (usa os utilitários de ../parque/build)"""
import sys,os,math; A=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,A+'/../../parque/build'); from geo import *; import numpy as np
W=os.path.abspath(sys.argv[1]); TILE.update(leaf=1,fabric=1,tube=1,granito=1); MATS.update({k:bpy.data.materials.new(k) for k in('leaf','fabric','tube','granito')}); G=[]
def group(n):
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in OBJ]; bpy.context.view_layer.objects.active=OBJ[0]; bpy.ops.object.convert(target='MESH'); (len(OBJ)>1) and bpy.ops.object.join(); o=bpy.context.object; o.name=n; o.data.name=n; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); G.append(o); OBJ.clear(); print(n,sum(len(p.vertices)-2 for p in o.data.polygons))
def blob(mat,sub,fn):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1)
    for v in bm.verts: v.co=fn(v.co.normalized())
    return finish(bm,mat,smooth=True)
# matacões de granito: esfera cortada por planos, arredondada
for i in range(6):
    random.seed(60+i); pl=[(Vector((R(-1,1),R(-1,1),R(-.5,1))).normalized(),R(.62,.92)) for _ in range(9)]; sc3=(R(.95,1.25),R(.8,1.05),R(.62,.85)); o=Vector((i*7.1,3,1))
    def f(n):
        d=1.; 
        for q,c in pl:
            t=n.dot(q)
            if t>.05: d=-math.log(math.exp(-d*11)+math.exp(-c/t*11))/11
        d*=1+.10*noise.noise(n*1.3+o)+.05*noise.noise(n*3.1+o)+.022*noise.noise(n*8+o)+.010*noise.noise(n*19+o); s=noise.noise(Vector((n.x*1.2,n.y*1.2,n.z*5))+o); d-=.035*max(0,1-abs(s)*14)
        return Vector((n.x*d*sc3[0],n.y*d*sc3[1],n.z*d*sc3[2]))
    blob('granito',5 if i<3 else 4,f); group(f'rocha{i}')
# copas da mata (de perto e de longe)
for i in range(3):
    o=Vector((i*5.3,1,2)); f=lambda n:n*(1+.20*noise.noise(n*1.7+o)+.17*noise.noise(n*3.6+o)+.10*noise.noise(n*7+o))*Vector((1,1,1)).length/1.732
    g=lambda n:Vector((f(n).x,f(n).y,f(n).z*.78)); blob('leaf',4,g); group(f'copa{i}'); blob('leaf',2,g); group(f'copaL{i}')
# cadeira de praia: armação de alumínio e lona
for x in(-.27,.27): pipe('steel',[(x,.30,.02),(x,-.18,.42),(x,-.52,.98)],.012,8); pipe('steel',[(x,-.42,.02),(x,.24,.36)],.012,8); pipe('white',[(x*1.06,-.28,.55),(x*1.06,.16,.55)],.018,8); pipe('steel',[(x,.16,.55),(x,.20,.33)],.010,8)
for y,z0 in((.30,.02),(-.42,.02)): pipe('steel',[(-.27,y,z0),(.27,y,z0)],.012,8)
bm=bmesh.new(); l=bm.loops.layers.uv.new('UV0'); pr=[(.26,.33),(.16,.27),(.0,.23),(-.12,.25),(-.19,.36),(-.28,.54),(-.39,.74),(-.52,.98)]; rg=[[bm.verts.new((x,y,z-.025*(1-(x/.26)**2))) for x in np.linspace(-.26,.26,7)] for y,z in pr]
for k in range(7):
    for i in range(6):
        f=bm.faces.new((rg[k][i],rg[k][i+1],rg[k+1][i+1],rg[k+1][i]))
        for lp,(a,b) in zip(f.loops,((i,k),(i+1,k),(i+1,k+1),(i,k+1))): lp[l].uv=(a/6,b/7)
finish(bm,'fabric',smooth=True,uv=False); group('chair')
# canga
bm=bmesh.new(); bmesh.ops.create_grid(bm,x_segments=18,y_segments=30,size=1)
l=bm.loops.layers.uv.new('UV0')
for f in bm.faces:
    for lp in f.loops: lp[l].uv=(lp.vert.co.x*.5+.5,lp.vert.co.y*.5+.5)
for v in bm.verts: x,y=v.co.x*.52,v.co.y*.92; v.co=Vector((x+.03*math.sin(y*5),y+.02*math.sin(x*9),.022+.022*noise.noise(Vector((x*5,y*5,1)))))
finish(bm,'fabric',smooth=True,uv=False); group('canga')
# prancha
def pran(n):
    y=n.y; w=.27*max(0,1-abs(y)**2.6)**.62; return Vector((n.x/max(1e-6,math.hypot(n.x,n.z))*w*(1 if abs(y)<.9999 else 0),y*.98,n.z/max(1e-6,math.hypot(n.x,n.z))*.034*max(0,1-abs(y)**6)+.09*max(0,y)**3.2))
blob('white',5,pran); pipe('dark',[(0,-.95,.036),(0,0,.036),(0,.9,.10)],.004,6); [box('dark',(x,-.80+.1*(x==0)*-1,-.08),(.008,.10,.12),bevel=.003) for x in(-.09,0,.09)]; group('prancha')
# baleeira: casco de duas proas
def casco(off,mat,z0=0,z1=1,open_=True):
    bm=bmesh.new(); l=bm.loops.layers.uv.new('UV0'); NN=36; K=9; g=[]
    for i in range(NN+1):
        t=i/NN*2-1; bw=(1-abs(t)**2.5)**.75*.92-off; sheer=.78+.42*abs(t)**2.4; keel=.0+.34*abs(t)**5; row=[]
        for j in range(K+1):
            q=z0+(z1-z0)*j/K; s=math.sin(q*math.pi/2)**.62 if q>0 else 0; row.append((max(0,bw)*s,t*3.1*(1+.045*q*abs(t)),keel+(sheer-keel)*q**1.45+(off if j==0 else 0)))
        g.append(row)
    for sd in(-1,1):
        V=[[bm.verts.new((a*sd,b,c)) for a,b,c in row] for row in g]
        for i in range(NN):
            for j in range(K):
                q=[V[i][j],V[i+1][j],V[i+1][j+1],V[i][j+1]]; f=bm.faces.new(q if (sd>0)!=(off>0) else q[::-1])
                for lp in f.loops: lp[l].uv=(lp.vert.co.y/1.5,lp.vert.co.z/1.5)
    return finish(bm,mat,smooth=True,uv=False)
casco(0,'white',0,.62); casco(0,'blue',.62,.90); casco(-.004,'red',.90,1); casco(.05,'wood',0,1)
for sd in(-1,1): pipe('wood',[(sd*max(.0,(1-abs(t)**2.5)**.75*.92),t*3.24,.80+.42*abs(t)**2.4) for t in np.linspace(-1,1,25)],.032,8)
bm=bmesh.new(); pr=[]
for i in range(33): t=(i/32*2-1)*.93; bw=(1-abs(t)**2.5)**.75*.92-.05; sh=.78+.42*abs(t)**2.4; ke=.34*abs(t)**5; q=max(0,(.42-ke)/(sh-ke))**(1/1.45); pr.append((bw*math.sin(q*math.pi/2)**.62,t*3.1))
vs=[(bm.verts.new((-a,b,.42)),bm.verts.new((a,b,.42))) for a,b in pr]
for a,b in zip(vs,vs[1:]): bm.faces.new((a[0],a[1],b[1],b[0]))
finish(bm,'wood'); [box('wood',(0,y,.62),(1.62*(1-abs(y/3.1)**2.5)**.75,.26,.04),bevel=.01) for y in(-1.75,-.6,.6,1.75)]; [box('wood',(0,s*3.17,.78),(.07,.12,1.0),rot=(s*-.22,0,0),bevel=.02) for s in(-1,1)]
[pipe('wood',[(x,-1.7,.72),(x+.1,1.9,.76)],.025,8) for x in(-.2,.18)]; group('baleeira')
# posto de guarda-vidas
for x in(-1.1,1.1):
    for y in(-1.0,1.0): pipe('wood',[(x*1.25,y*1.25,-.6),(x,y,2.3),(x,y,4.4)],.075,10)
for s in(-1,1): pipe('wood',[(-1.3,s*1.17,.5),(1.12,s*1.03,2.2)],.04,8); pipe('wood',[(s*1.3,-1.17,.5),(s*1.12,1.03,2.2)],.04,8)
[box('wood',(-1.32+i*.165,0,2.3),(.155,2.9,.04),bevel=.006,grain=True) for i in range(17)]
for z in(2.7,3.05): box('wood',(.68,1.38,z),(1.4,.035,.10),bevel=.006,grain=True); [box('wood',(s*1.38,0,z),(.035,2.8,.10),bevel=.006,grain=True) for s in(-1,1)]
for x in(-1.38,1.38): box('wood',(x,1.38,2.75),(.07,.07,.9),bevel=.008); box('wood',(x,-1.38,2.75),(.07,.07,.9),bevel=.008)
box('red',(0,-.9,3.35),(2.3,.05,2.05),bevel=.01); [box('red',(s*1.12,-.35,3.35),(.05,1.1,2.05),bevel=.01) for s in(-1,1)]; box('yellow',(0,-.93,3.7),(2.3,.03,.35),bevel=.005)
for s in(-1,1): box('red',(0,s*.82,4.72),(3.1,1.80,.05),rot=(s*-.36,0,0),bevel=.01)
[box('wood',(-.45,1.55+i*.24,2.15-i*.27),(.75,.22,.04),bevel=.006) for i in range(9)]; [pipe('wood',[(x,1.42,2.3),(x,3.75,-.35)],.04,8) for x in(-.85,-.05)]
pipe('steel',[(1.45,-1.45,2.2),(1.45,-1.45,6.3)],.025,8); box('fabric',(1.45,-1.0,5.95),(.012,.9,.6),bevel=0); group('posto')
# passarela de madeira sobre a restinga (módulo de 2 m ao longo de y)
[box('wood',(R(-.01,.01),-.93+i*.133,.40+R(-.004,.004)),(1.7,.122,.035),bevel=.005,grain=True) for i in range(15)]
for x in(-.82,.82): box('wood',(x,0,.33),(.06,2.0,.12),bevel=.006); box('wood',(x,-.9,.45),(.09,.09,1.9),bevel=.01); pipe('wood',[(x,-1,1.36),(x,1,1.36)],.035,8); pipe('wood',[(x,-1,.92),(x,1,.92)],.02,6)
group('passarela')
# quiosque
for a in np.linspace(0,2*math.pi,7)[:-1]: pipe('wood',[(2.5*math.cos(a),2.5*math.sin(a),-.4),(2.5*math.cos(a),2.5*math.sin(a),2.7)],.09,10)
lathe('thatch',[(3.5,2.35),(3.55,2.42),(2.4,3.10),(1.2,3.80),(.12,4.45),(0,4.5)],(0,0,0),n=48); lathe('thatch',[(0,4.3),(1.2,3.68),(3.5,2.35)],(0,0,0),n=48)
for i in range(44): a=i/44*2*math.pi; (abs(a-math.pi*1.5)>.35) and box('wood',(1.95*math.cos(a),1.95*math.sin(a),.52),(.03,.27,1.04),rot=(0,0,a),bevel=.004,grain=True)
lathe('wood',[(1.72,1.05),(2.25,1.05),(2.25,1.11),(1.72,1.11),(1.72,1.05)],(0,0,0),n=48); box('white',(0,-.5,.5),(1.2,.6,1.0),bevel=.03); [lathe(('green','orange','glass','yellow')[i%4],[(0,0),(.035,0),(.035,.17),(.013,.22),(.013,.27),(0,.27)],(-.5+i*.11,-.5,1.0),n=12) for i in range(10)]; group('quiosque')
# frescobol: raquete e bolinha; caixa térmica
bm=bmesh.new(); 
lathe('wood',[(0,-.006),(.095,-.006),(.10,0),(.095,.006),(0,.006)],(0,.21,0),n=32); box('dark',(0,.055,0),(.032,.13,.022),bevel=.006); group('raquete')
box('blue',(0,0,.17),(.52,.32,.32),bevel=.03,seg=2); box('white',(0,0,.36),(.54,.34,.07),bevel=.025,seg=2); pipe('white',[(-.28,0,.28),(-.24,0,.46),(.24,0,.46),(.28,0,.28)],.012,8); group('caixa')
bpy.ops.object.select_all(action='SELECT'); bpy.ops.wm.save_as_mainfile(filepath=W+'/objetos.blend'); bpy.ops.export_scene.gltf(filepath=W+'/objetos.glb',export_format='GLB',use_selection=True,export_yup=True)
