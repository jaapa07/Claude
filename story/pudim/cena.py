"""cena.py: "Quem comeu o pudim?" modelado, animado e renderizado no Blender (módulo bpy 4.5, Cycles).
python cena.py --t 3,8.5 --out stills            quadros soltos (tempo em segundos)
python cena.py --part 0/2 --out frames           metade dos quadros do filme, para rodar em paralelo
1 unidade = uns 10 cm. Bancada em z=0. Suspeitos em y=0 olhando para -y; o gato fica em y=-5.6 olhando para +y."""
import bpy,bmesh,math,random,sys,os,json,argparse
from mathutils import Vector,Euler
ap=argparse.ArgumentParser();ap.add_argument('--t');ap.add_argument('--part',default='0/1');ap.add_argument('--out',default='frames')
ap.add_argument('--w',type=int,default=720);ap.add_argument('--spp',type=int,default=40);ap.add_argument('--fps',type=int,default=12);ap.add_argument('--threads',type=int,default=0);ap.add_argument('--seg')
A=ap.parse_args();random.seed(4);pi=math.pi;R=math.radians
D0=1.9                                   # abertura: o pudim inteiro, antes da primeira fala
J=json.load(open('falas.json'));FA=J['falas'];FIM=J['fim']+D0
for f in FA:f['a']+=D0;f['b']+=D0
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
def limbs(root,zs,xs,hip,y=0,m=LIMB,hs=.095,L=.62):
    arms=[]
    for s in(-1,1):
        e=emp(root,(s*xs,y,zs));tube(m,e,[(0,0,0),(s*.17,-.03,-L*.45),(s*.13,-.09,-L)],.042);ball(BR,e,(s*.13,-.1,-L-.05),hs);arms.append(e)
        tube(m,root,[(s*hip,y,.55),(s*hip*1.05,y-.02,.3),(s*hip*1.05,y,.07)],.05);ball(m,root,(s*hip*1.1,y-.08,.065),.15,(.8,1.35,.55))
    return arms
CH={}
def reg(n,root,body,eyes,m,arms,mw,lid0=-52):CH[n]=dict(root=root,body=body,eyes=eyes,m=m,arms=arms,lid=lid0,x=root.location.x,mw=mw)
X=dict(celular=-2.5,acucar=-1.22,frio=.02,chocolate=1.27,pao=2.52)

# celular
r=emp(None,(X['celular'],0,0));b=emp(r,(0,0,.5));casco=mat('casco','#23356b',.22,coat=1,metal=.3)
box(casco,b,(0,0,1.02),(1.0,.17,2.0),.085,seg=6);tela=mat('tela','#5cc8f5',.12,coat=1,emit=.42);box(tela,b,(0,-.075,1.02),(.88,.04,1.84),.02)
box(PT,b,(0,-.1,1.86),(.26,.02,.055),.01);aw=mat('aviso','#ffffff',.3,emit=.55);box(aw,b,(0,-.1,1.66),(.7,.02,.2),.01);ln=mat('linha','#5b8fb5',.5);box(ln,b,(-.07,-.113,1.69),(.42,.01,.03),.0);box(ln,b,(-.14,-.113,1.63),(.28,.01,.03),.0)
bad=ball(mat('badge','#f0301e',.2,coat=1),b,(.48,-.06,1.98),.17,(1,.6,1));text(BR,b,'9',(.48,-.175,1.98),.2)
lidc=mat('lidcel','#4db4e6',.3)
ey=[eye(b,(s*.21,-.09,1.22),.165,lidc) for s in(-1,1)];m=mouth(b,(0,-.105,.82),.13)
arms=limbs(r,1.35,.5,.22);tube(mat('cabo','#f4f4f0',.4),b,[(0,.02,.05),(0,.1,-.25),(-.3,.5,-.44),(-1.1,.9,-.46),(-2.6,1.1,-.45)],.03);box(BR,b,(0,.01,.0),(.16,.08,.14),.02);reg('celular',r,b,ey,m,arms,.13)
LT=bpy.data.lights.new('tela','AREA');LT.energy=9;LT.color=(.45,.85,1);LT.size=.8;lo=bpy.data.objects.new('tela',LT);C.objects.link(lo);lo.parent=b;lo.location=(0,-.2,1);lo.rotation_euler=(R(90),0,0)

# açúcar: saco de papel
r=emp(None,(X['acucar'],0,0));b=emp(r,(0,0,.48));papel=mat('papel','#f6f0e2',.75,bump=(5,.55))
bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=9,use_grid_fill=True)
for v in bm.verts:
    z=v.co.z+.5;puff=1+.16*math.sin(pi*min(z*1.05,1));v.co=Vector((v.co.x*1.02*puff*(1-.1*z),v.co.y*.62*puff*(1-.62*max(0,z-.72)/.28),z*1.32))+Vector([random.uniform(-.012,.012) for _ in range(3)])
o=add(new(bm),papel,b);s=o.modifiers.new('s','SUBSURF');s.levels=s.render_levels=1
box(papel,b,(0,-.02,1.36),(.92,.2,.16),.03);box(mat('papel2','#e4d9c2',.8,bump=(5,.5)),b,(0,-.13,1.33),(.93,.03,.13),.01)
rosa=mat('rosa','#ee4f7f',.35,coat=.4);bm=bmesh.new()
gr=[[bm.verts.new((( i/12-.5)*1.06,-.345-.03*math.sin(pi*i/12)+(.03 if j else 0)*0, 1.0+j*.24)) for j in range(2)] for i in range(13)]
for i in range(12):bm.faces.new((gr[i][0],gr[i+1][0],gr[i+1][1],gr[i][1]))
o=add(new(bm),rosa,b,(0,-.035,-.02));o.modifiers.new('s','SOLIDIFY').thickness=.02;text(BR,b,'açúcar',(0,-.42,1.1),.25)
ey=[eye(b,(s*.2,-.32,.74),.135,mat('lidac','#efe4cc',.7)) for s in(-1,1)];m=mouth(b,(0,-.375,.45),.1)
for s in(-1,1):ball(mat('blush','#f79ab0',.7),b,(s*.38,-.335,.55),.085,(1,.3,.7))
arms=limbs(r,1.05,.55,.24);reg('acucar',r,b,ey,m,arms,.1)
cub=mat('cubo','#ffffff',.6,sss=.4,bump=(40,.5));
for q in((-.52,-.62,.09,.3),(-.3,-.85,.09,1.0),(-.42,-.7,.27,.7)):box(cub,None,(X['acucar']+q[0]+.95,q[1],q[2]),(.18,.18,.18),.02,(0,0,q[3]))

# frio: termômetro de cachecol
r=emp(None,(X['frio'],0,0));b=emp(r,(0,0,.45));azul=mat('azul','#1f8fd0',.1,coat=1,sss=.2);vid=mat('vidro','#e8f8ff',.04,trans=.92,coat=1)
ball(azul,b,(0,0,.55),.56);lathe(vid,b,(0,0,1.0),[(0,1.32),(.12,1.3),(.21,1.2),(.23,1.05),(.23,0),(.2,-.02)]);tube(azul,b,[(0,0,.9),(0,0,1.2),(0,0,1.5)],.09);tube(BR,b,[(0,.03,1.5),(0,.03,1.8),(0,.03,2.15)],.085)
for i in range(6):box(LIMB,b,(.12,-.19,1.32+i*.15),(.13 if i%2==0 else .08,.02,.022),.005,(0,0,.5))
la=mat('la','#d8321f',.9,sheen=.8,bump=(26,.9));o=ball(la,b,(0,0,1.05),.36,(1.12,1.12,.38));tube(la,b,[(.25,-.3,1.02),(.36,-.46,.82),(.42,-.56,.5)],.1,tap=[1,1.05,1.25])
nv=mat('neve','#ffffff',.55,sss=.5,bump=(14,.5));ball(nv,b,(0,0,2.32),.2,(1.15,1.15,.6));ball(nv,b,(.1,-.05,2.28),.12)
ey=[eye(b,(s*.2,-.47,.68),.15,mat('lidfr','#2fa3e2',.2,coat=1)) for s in(-1,1)];m=mouth(b,(0,-.55,.4),.1,(R(-14),0,0));arms=limbs(r,.95,.5,.2);reg('frio',r,b,ey,m,arms,.1)

# chocolate: barra mordida, embalagem vermelha, papel dourado
r=emp(None,(X['chocolate'],0,0));b=emp(r,(0,0,.48));cho=mat('choc','#5a2c17',.28,coat=.45,sss=.08);box(cho,b,(0,0,.98),(1.0,.2,1.7),.04)
ps=[]
for i in range(2):
    for j in range(4):
        if (i,j)==(1,3):continue
        ps.append(box(cho,b,(-.245+i*.49,-.1,.34+j*.415),(.44,.13,.37),.05))
bm=bmesh.new()
for q in((.5,1.86,.24),(.28,1.93,.17),(.56,1.6,.17)):bmesh.ops.create_uvsphere(bm,u_segments=24,v_segments=12,radius=q[2],matrix=__import__('mathutils').Matrix.Translation((q[0],0,q[1])))
cut=add(new(bm),None,b);cut.hide_render=True;o=[x for x in b.children if x.type=='MESH' and x is not cut]
for x in o:
    k=x.modifiers.new('b','BOOLEAN');k.object=cut;k.operation='DIFFERENCE';k.solver='EXACT';k.use_self=True
ouro=mat('ouro','#e9b949',.25,metal=1,bump=(9,1));bm=bmesh.new();n=40;ring=[]
for i in range(n):
    a=2*pi*i/n;c_,s_=math.cos(a),math.sin(a);x=.56*(abs(c_)**.35)*(1 if c_>0 else -1);y=.19*(abs(s_)**.5)*(1 if s_>0 else -1)-.02
    zt=.80+(.10 if i%2 else -.02)+random.uniform(-.03,.03);ring.append((bm.verts.new((x,y,.45)),bm.verts.new((x*1.03,y*1.12,zt))))
for i in range(n):bm.faces.new((ring[i][0],ring[(i+1)%n][0],ring[(i+1)%n][1],ring[i][1]))
o=add(new(bm),ouro,b,smooth=False);o.modifiers.new('s','SOLIDIFY').thickness=.015
box(mat('verm','#c9231a',.4,coat=.5),b,(0,-.02,.34),(1.14,.42,.62),.05);text(mat('letra','#ffd98a',.3,metal=.7),b,'70% cacau',(0,-.245,.34),.2)
ey=[eye(b,(s*.23,-.17,1.36),.16,mat('lidch','#6b371e',.3,coat=.4)) for s in(-1,1)];m=mouth(b,(0,-.19,1.0),.12);arms=limbs(r,1.2,.55,.23);reg('chocolate',r,b,ey,m,arms,.12,lid0=8)

# pão francês de touca
r=emp(None,(X['pao'],0,0));b=emp(r,(0,0,.45));cro=mat('crosta','#d98b35',.5,coat=.15,sss=.1,bump=(7,.5),ramp=('#b8621c','#eeb055',3));o=ball(cro,b,(0,0,.85),.62,(.93,.8,1.42),seg=64)
mio=mat('miolo','#fbe6b8',.8,sss=.3,bump=(16,.8))
for z,x in((1.12,.33),(.78,.4),(.42,.33)):ball(mio,b,(x,-.33,z),.17,(.55,.34,1.0),(0,R(38),R(35)))
tou=mat('touca','#2f62b8',.85,sheen=.7,bump=(30,.6));lathe(tou,b,(0,0,1.42),[(.56,-.05),(.53,.12),(.42,.34),(.26,.5),(0,.58)]);tube(tou,b,[(0,0,1.8),(.2,-.02,2.05),(.5,-.06,1.98),(.68,-.1,1.68)],.2,tap=[1.35,1,.65,.3]);ball(BR,b,(.7,-.1,1.6),.13)
lathe(mat('pelucia','#ffffff',.95,sheen=1,bump=(24,1)),b,(0,0,1.38),[(.5,-.1),(.6,-.09),(.64,0),(.6,.09),(.5,.1)],sc=(1,.92,1))
ey=[eye(b,(s*.2,-.44,1.02),.135,mat('lidpa','#e2a04a',.5)) for s in(-1,1)];m=mouth(b,(0,-.5,.74),.09);arms=limbs(r,1.0,.52,.2);reg('pao',r,b,ey,m,arms,.09,lid0=80)
bol=ball(mat('bolha','#f2fbff',.02,trans=1,coat=1),b,(.1,-.68,.86),.2);bol.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['IOR'].default_value=1.05

# ---------- gato detetive ----------
G=emp(None,(0,-5.6,0));GH=emp(G,(0,.15,2.55));pel=mat('pelo','#4a5068',.7,sheen=.6);pb=mat('pelob','#fdf8ee',.7,sheen=.4)
corpo=ball(mat('camisa','#eef0f4',.8,sheen=.3,bump=(60,.15)),G,(0,-.35,.4),1.35,(1,.85,1.35));cab=ball(pel,GH,(0,0,0),1.22,(1.1,.95,.93),seg=48)
foc=[ball(pb,GH,(s*.27,1.02,-.32),.36,(1,.8,.82)) for s in(-1,1)];foc.append(ball(pb,GH,(0,.96,-.56),.3,(1.05,.7,.7)))
ball(mat('nariz','#e8788a',.3,coat=.6),GH,(0,1.34,-.12),.12,(1.25,.7,.8))
for s in(-1,1):
    o=lathe(pel,GH,(s*.78,.0,.72),[(.46,0),(.36,.35),(.17,.75),(0,.93)],rot=(R(-6),R(s*24),0),sc=(1,.5,1));lathe(mat('orelha','#e59aa2',.7,sss=.3),GH,(s*.78,.11,.74),[(.3,0),(.24,.3),(.1,.6),(0,.72)],rot=(R(-6),R(s*24),0),sc=(1,.5,1))
    for k in(-1,0,1):tube(mat('bigode','#ffffff',.4),GH,[(s*.42,1.12,-.3+k*.07),(s*1.0,1.18,-.27+k*.17),(s*1.62,1.0,-.36+k*.28)],.011,tap=[1.3,1,.3])
iris=mat('iris','#d9e04a',.08,coat=1,emit=.12)
GE=[eye(GH,(s*.47,.86,.18),.33,mat('lidga','#3f455c',.7),iris,True,front=1) for s in(-1,1)]
GM=mouth(GH,(0,1.17,-.6),.17,(R(-12),0,pi));GL=ball(LING,GH,(0,1.2,-.5),.15,(1,1.2,.35))
car=mat('caramelo','#8a3606',.06,coat=1,sss=.12)
CARA=[]
for x,y,z,q,a,c_ in((.34,1.30,-.36,.15,1.25,.8),(.46,1.245,-.46,.11,1,1.3),(.24,1.30,-.48,.09,1,1.2),(.36,1.26,-.6,.055,.8,1.9),(.57,1.17,-.33,.06,1.2,.8),(-.40,1.27,-.42,.075,1.2,.9)):CARA.append(ball(car,GH,(x,y,z),q,(a,.38,c_),(0,R(x*20),R(-x*40))))
fel=mat('feltro','#7a5230',.9,sheen=.5,bump=(40,.35));CHA=emp(GH,(0,-.08,.86));CHA.rotation_euler=(R(-7),R(5),0)
lathe(fel,CHA,(0,0,0),[(.70,.0),(.95,-.02),(1.25,.0),(1.42,.09),(1.44,.12),(1.24,.04),(.95,.03),(.80,.06),(.77,.3),(.72,.62),(.6,.76),(.35,.72),(0,.66)]);lathe(mat('fita','#1d1a22',.4),CHA,(0,0,.06),[(.79,.02),(.815,.04),(.80,.2),(.77,.22)])
cas=mat('casaco','#c49a62',.8,sheen=.3,bump=(50,.25))
for s in(-1,1):
    box(cas,G,(s*.62,.62,1.36),(.95,.12,.85),.05,(R(-24),R(s*28),R(-s*20)))
    PW=tube(cas,G,[(s*1.15,-.1,1.1),(s*1.35,.75,.55),(s*1.05,1.55,.3)],.36,tap=[1.1,1,.82]);
PATA=[emp(G,(s*1.0,1.75,.24)) for s in(-1,1)]
patas=[ball(pb,e,(0,0,0),.33,(1,1.15,.72)) for e in PATA];ball(cas,G,(0,-.42,.3),1.42,(1.02,.86,1.2));box(mat('grav','#b3271c',.5),G,(0,.80,.95),(.24,.07,.95),.03,(R(-20),0,0));box(MC['grav'],G,(0,.70,1.42),(.26,.14,.2),.06,(R(-25),0,0))
def fur(o,n,l,m,seed=1):
    o.modifiers.new('p','PARTICLE_SYSTEM');ps=o.particle_systems[-1];ps.seed=seed;t=ps.settings;t.type='HAIR';t.count=n;t.hair_length=l;t.hair_step=3;t.render_step=3;t.child_type='INTERPOLATED';t.rendered_child_count=12;t.child_percent=2;t.child_length=1
    t.roughness_2=.02;t.clump_factor=.25;t.root_radius=.9;t.tip_radius=.15;t.radius_scale=.012;t.brownian_factor=.02;t.effector_weights.gravity=0;t.material=1;t.normal_factor=.012;t.tangent_factor=.012;t.use_modifier_stack=False
for o,n,l in((cab,3600,.13),(foc[0],700,.09),(foc[1],700,.09),(foc[2],500,.09),(patas[0],500,.09),(patas[1],500,.09)):fur(o,n,l,None)

# ---------- pudim, prato ----------
PX=(0,-1.95,0);louca=mat('louca','#eef3f6',.12,coat=1);lathe(louca,None,PX,[(0,.05),(.6,.05),(.82,.09),(1.12,.2),(1.15,.215),(1.13,.235),(.8,.13),(.58,.095),(0,.095)]);lathe(mat('frisoz','#2a5fae',.2,coat=1),None,PX,[(1.0,.183),(1.04,.2),(1.04,.206),(1.0,.19)])
PUD=emp(None,(PX[0],PX[1],.1));flan=mat('flan','#f2b84b',.22,sss=.55,coat=.6);lathe(flan,PUD,(0,0,0),[(.24,0),(.72,0),(.74,.05),(.66,.55),(.6,.66),(.48,.71),(.36,.68),(.27,.55),(.24,0)])
lathe(car,PUD,(0,0,.01),[(.26,.5),(.35,.70),(.48,.735),(.62,.68),(.675,.56),(.66,.54)])
for i in range(13):
    a=i*2*pi/13+random.uniform(-.12,.12);l=random.uniform(.12,.42);pp=[(.655+.06*q,.57-l*q) for q in(0,.5,1)];tube(car,PUD,[(r_*math.cos(a),r_*math.sin(a),z) for r_,z in pp],.055,tap=[1.1,.8,1.15]);ball(car,PUD,(pp[2][0]*math.cos(a),pp[2][0]*math.sin(a),pp[2][1]),.066,seg=20)
lathe(car,PUD,(0,0,0),[(0,.0),(.8,.0),(.88,.012),(.9,.0)]);cer=ball(mat('cereja','#c40f22',.1,coat=1,sss=.2),PUD,(.0,-.46,.83),.12);tube(mat('cabinho','#5b7a2a',.5),PUD,[(0,-.46,.93),(.05,-.44,1.1),(.14,-.42,1.22)],.012)
RES=emp(None,(PX[0],PX[1],.1))
bm=bmesh.new();ce=bm.verts.new((0,0,.022));rr=[bm.verts.new((rad*math.cos(a),rad*math.sin(a),.004)) for i in range(40) for a in[2*pi*i/40] for rad in[.5+.13*math.sin(3*a+1)+.09*math.sin(5*a)]]
r2=[bm.verts.new((v.co.x*.88,v.co.y*.88,.024)) for v in rr]
for i in range(40):bm.faces.new((rr[i],rr[(i+1)%40],r2[(i+1)%40],r2[i]));bm.faces.new((r2[i],r2[(i+1)%40],ce))
add(new(bm),car,RES);
for i in range(9):a=random.uniform(0,6.28);q=random.uniform(.15,.75);ball(flan,RES,(q*math.cos(a),q*math.sin(a),.04),random.uniform(.03,.075),(1,1,.75),seg=16)
tube(mat('cab2','#5b7a2a',.5),RES,[(.35,-.35,.05),(.42,-.3,.09),(.5,-.2,.07)],.012)
inox=mat('inox','#d8dde2',.16,metal=1);ball(inox,None,(1.25,-2.5,.07),.24,(.75,1.2,.22),(0,0,R(-24)));tube(inox,None,[(1.35,-2.25,.08),(1.55,-1.8,.13),(1.8,-1.25,.06)],.035,tap=[.8,.8,1.5])
for i in range(4):ball(car,None,(-.5-i*.32,-3.0-i*.3+(i%2)*.12,.004),.075-.008*i,(1,1.2,.16),seg=20)   # pingos que vão até o gato

# ---------- cozinha ----------
mad=mat('madeira','#8a5128',.32,coat=.35,bump=(2.2,.25,(1,9,9)),ramp=('#6d3a19','#a9683a',0));box(mad,None,(0,-.75,-.2),(16,6.1,.4),.08);box(mat('armario','#1f4b52',.5),None,(0,-.6,-2.6),(15.8,5.6,4.4),.05)
aze=[mat('az%d'%i,c,.14,coat=.9) for i,c in enumerate(('#2f7f83','#2a7478','#378d8f','#2f7f83','#266b70'))];wall=emp(None)
box(mat('rejunte','#d3ddd6',.9),wall,(0,2.35,3.4),(16,.2,7.6),0)
for i in range(-9,10):
    for j in range(8):box(aze[random.randrange(5)],wall,(i*.86+(.43 if j%2 else 0),2.22,.46+j*.86),(.81,.1,.81),.035,(R(random.uniform(-.7,.7)),0,R(random.uniform(-.7,.7))),seg=2)
fitam=mat('fitab','#fff3cf',.8)
for i,z in enumerate((1.0,1.6,2.2,2.8)):
    box(fitam,wall,(0,2.155,z),(7.0,.012,.035),0)
    for s in(-1,1):text(fitam,wall,('10','15','20','25')[i],(s*3.75,2.15,z),.3)
box(mat('prat','#a9683a',.4,coat=.2),wall,(0,1.95,4.75),(6.6,.7,.12),.03)
def pote(x,z,c,h=.75,t=None):
    lathe(vid,wall,(x,1.9,z),[(0,.0),(.27,.0),(.3,.05),(.3,h-.1),(.24,h),(.22,h)]);lathe(mat('rolha','#b98a5a',.8),wall,(x,1.9,z+h),[(0,.12),(.22,.12),(.24,.1),(.24,0),(0,0)]);lathe(mat('gr'+c,c,.7,bump=(20,1)),wall,(x,1.9,z+.03),[(0,0),(.25,0),(.27,.04),(.27,h*.6),(0,h*.64)])
for x,c,h in((-2.6,'#7a3f1a',.8),(-1.85,'#e8d9a8',.65),(-1.1,'#b3261c',.9),(1.3,'#4d7a2c',.7),(2.05,'#e2a53a',.9)):pote(x,4.81,c,h)
vaso=mat('vaso','#d9683f',.7);lathe(vaso,wall,(.1,1.9,4.81),[(0,0),(.24,0),(.34,.5),(.38,.5),(.38,.6),(.3,.6),(.28,.5)]);fo=mat('folha','#3f8f46',.45,sss=.2)
for i in range(16):a=i*2.4;ball(fo,wall,(.1+.3*math.cos(a),1.85+.18*math.sin(a),5.55+.28*math.sin(i*1.7)),.17,(.55,.22,1.2),(R(30*math.sin(a)),R(48*math.cos(a)),a),seg=16)
# laterais da bancada
lathe(inox,None,(-4.3,1.0,0),[(0,0),(.62,0),(.6,.1),(.42,.85),(.46,.95),(.62,1.6),(.6,1.66),(.2,1.8),(0,1.82)],seg=8);ball(PT,None,(-4.3,1.0,1.92),.12)
tig=mat('tigela','#f0c23c',.2,coat=.9);lathe(tig,None,(4.35,.7,0),[(0,0),(.4,0),(.45,.08),(.85,.5),(.98,.72),(.93,.72),(.8,.5),(0,.12)])
for x,y,z,c in((4.1,.6,.72,'#d2261c'),(4.65,.85,.74,'#e98a1c'),(4.45,.4,.76,'#7fb53a'),(4.4,.75,1.05,'#d2261c')):ball(mat('fr'+c,c,.2,coat=.8,sss=.1),None,(x,y,z),.32,(1,1,.93))
# fundo do lado do gato: parede, janela com cidade e lua, geladeira
FU=emp(None);box(mat('parede','#274457',.9),FU,(0,-13,3),(30,.2,16),0);box(BR,FU,(-3.6,-12.8,4.4),(4.6,.2,5.2),.05);noite=mat('noite','#14265c',.9,emit=.5);box(noite,FU,(-3.6,-12.68,4.4),(4.2,.1,4.8),0)
box(BR,FU,(-3.6,-12.6,4.4),(.12,.1,4.8),0);box(BR,FU,(-3.6,-12.6,4.4),(4.2,.1,.12),0);ball(mat('lua','#fff2c4',1,emit=5),FU,(-2.6,-12.5,5.8),.5)
for i in range(46):ball(mat('luz%d'%(i%4),('#ffb54a','#ff7a3a','#ffe2a0','#7fd0ff')[i%4],1,emit=9),FU,(-3.6+random.uniform(-2,2),-12.5,2.2+random.random()**1.6*2.2),.06,seg=10)
box(mat('gel','#d9473a',.18,coat=1),FU,(3.6,-11.6,2.6),(3.2,2,9),.35);tube(inox,FU,[(2.3,-10.4,3.2),(2.3,-10.3,4.2),(2.3,-10.4,5.2)],.08);box(PT,FU,(3.6,-10.58,2.6),(3.2,.02,.05),0)
for x,z,c in((3.2,4.6,'#ffd53d'),(4.1,3.9,'#7fd6e8'),(3.9,5.4,'#fbfaf5')):box(mat('im'+c,c,.6),FU,(x,-10.55,z),(.55,.03,.55),.01,(0,R(8*(x-3.6)),0))

# luminária
LUM=emp(None,(0,-1.0,9.5));tube(PT,LUM,[(0,0,0),(0,0,-1.6),(0,0,-3.3)],.03);lathe(mat('lumi','#d9a02c',.25,coat=.9,metal=.4),LUM,(0,0,-4.1),[(.12,.85),(.2,.8),(.3,.6),(.8,.15),(1.02,-.02),(.99,-.03),(.76,.12),(.25,.55)]);bulb=mat('bulbo','#ffdf9a',1,emit=14);ball(bulb,LUM,(0,0,-3.95),.24)
def light(t,n,loc,e,col,size,tgt=None,p=None,**k):
    l=bpy.data.lights.new(n,t);l.energy=e;l.color=col
    if t=='AREA':l.size=size
    else:l.shadow_soft_size=size
    for a,v in k.items():setattr(l,a,v)
    o=bpy.data.objects.new(n,l);C.objects.link(o);o.location=loc;o.parent=p
    if tgt is not None:o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    return o
key=light('SPOT','key',(0,0,-3.9),1500,(1,.80,.55),.35,p=LUM,spot_size=R(105),spot_blend=.7)
fr=light('AREA','frente',(-3.2,-6.8,5.2),210,(1,.86,.72),3,(0,0,1.2));lua=light('AREA','lua',(6.5,-1.5,5.5),260,(.45,.62,1),2.5,(0,0,1));lua2=light('AREA','lua2',(-6.5,1.2,3.6),150,(.4,.6,1),2,(0,0,1))
gk=light('AREA','gk',(2.6,.6,4.6),230,(1,.8,.58),1.8,(0,-5,2.3));gr1=light('AREA','gr',(-3.8,-8.4,4.8),420,(.45,.65,1),2,(0,-5.4,2.6));gr2=light('AREA','gr2',(4,-8,3.5),240,(1,.5,.35),1.6,(0,-5.4,2.4));fl=light('AREA','fun',(0,-9,8),120,(.5,.65,1),4,(0,-13,3))
W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[0].default_value=(.035,.055,.12,1);W.node_tree.nodes['Background'].inputs[1].default_value=.6
LUZ=[(o,o.data.energy) for o in(key,fr,lua,lua2,gk,gr1,gr2,fl,lo)]

def desc(o):
    for c in o.children:yield c;yield from desc(c)
GATO=[o for o in desc(G) if o.type!='EMPTY'];PAR=[o for o in desc(wall) if o.type!='EMPTY'];FUN=[o for o in desc(FU) if o.type!='EMPTY']
# modificadores viram malha de uma vez (os pelos ficam): cada quadro monta mais rápido
dg=bpy.context.evaluated_depsgraph_get()
for o in list(C.objects):
    if o.type=='MESH' and o.modifiers and not o.particle_systems:
        me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));o.modifiers.clear();o.data=me
# ---------- animação: tudo é função do tempo ----------
cl=lambda x,a=0,b=1:max(a,min(b,x))
def ease(t,a,b):x=cl((t-a)/(b-a));return x*x*(3-2*x)
def pop(t,a,d=.45):
    x=(t-a)/d
    return 0 if x<=0 else 1 if x>=1 else 1-math.cos(x*pi*2.2)*(1-x)**2.0*1.0
def bump(t,a,b):return math.sin(pi*cl((t-a)/(b-a)))
def boca(q,t):
    for f in FA:
        if f['q']==q and f['a']<=t<f['b']:
            e=f['boca'];i=(t-f['a'])*24;k=int(i);return e[min(k,len(e)-1)]*.6+e[min(k+1,len(e)-1)]*.4
    return 0
def fala(i):return FA[i]['a'],FA[i]['b']
def pisca(t,s):
    p=(t+s*1.37)%(2.7+s*.33);return math.sin(pi*p/.2) if p<.2 else 0
CORTE=[0,FA[1]['a']-.45,FA[2]['a']-.35,FA[3]['a']-.3,FA[4]['a']-.3,FA[5]['a']-.35,FA[6]['a']-1.15,FA[7]['a']-.35,FA[8]['a']-.2,FA[8]['b']+.25,FA[10]['a']-.45,FIM]
APAGA=FA[10]['b']+.12;NOMES=['celular','acucar','frio','chocolate','pao']
cam=bpy.data.cameras.new('c');CAM=bpy.data.objects.new('c',cam);C.objects.link(CAM);S.camera=CAM;cam.sensor_fit='VERTICAL';cam.sensor_height=32;cam.dof.use_dof=True
def look(p,q,lens,f,fs=2.2,roll=0):
    CAM.location=p;CAM.rotation_euler=(Vector(q)-Vector(p)).to_track_quat('-Z','Y').to_euler();CAM.rotation_euler.rotate_axis('Z',roll);cam.lens=lens;cam.dof.focus_distance=(Vector(f)-Vector(p)).length;cam.dof.aperture_fstop=fs
def pose(t):
    sh=max(i for i in range(11) if t>=CORTE[i]-1e-6);u=(t-CORTE[sh])/(CORTE[sh+1]-CORTE[sh]);tt=t-CORTE[sh]
    som=0 if t<.95 else 1                                   # pudim some no apagão
    esc=1.0
    if .85<t<1.35:esc=.02
    elif 1.35<=t<1.65:esc=(.9,.15,1)[int((t-1.35)*10)%3]
    if t>APAGA:esc=.012
    for o,e in LUZ:o.data.energy=e*(esc if o is not lua and o is not lo and o is not gr1 else max(esc,.10 if t>APAGA else .3))
    lo.data.energy=9*(1 if t<APAGA+.5 else .25);bulb.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=14*esc
    iris.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.12 if t<APAGA else 2.4
    for o in PUD.children:o.hide_render=som==1
    for o in RES.children:o.hide_render=som==0
    PUD.scale=(1+.02*math.sin(t*11)*math.exp(-t*2.2),)*2+(1-.04*math.sin(t*11)*math.exp(-t*2.2),)
    LUM.rotation_euler=(R(1.6*math.sin(t*1.5)),R((3.4 if sh in(0,1,7) else 1.8)*math.sin(t*1.9)),0)
    pao_ac=ease(t,FA[6]['a']-.12,FA[6]['a']+.03)
    for i,n in enumerate(NOMES):
        c=CH[n];b=boca(n,t);fa=b>0 or any(f['q']==n and f['a']-.1<t<f['b']+.1 for f in FA);br=math.sin(t*2.6+i*1.3)
        z=.0;rx=ry=rz=0;sq=1+.012*br;gx=gz=0;lid=c['lid'];al=[8+3*br,8-3*br];af=[0,0]
        if fa:sq+=.05*b;z+=.05*b;ry+=2.5*math.sin(t*7+i);rx-=3*b
        if sh==0:gz=-26 if 1.4<t<FA[0]['b']-.35 else 6;gx=(26 if i<2 else -26)*(1 if t>FA[0]['b']+.1 else 0);lid=min(lid,-56) if n in('acucar','frio') else lid
        if sh==1:gx=22*math.sin(t*2.2+i*.4);z+=.03*abs(math.sin(t*16+i*2)) if tt>.6 else 0;ry+=1.6*math.sin(t*30+i) if n!='pao' else 0
        if n=='celular' and sh==2:
            a=FA[2]['a'];k=pop(t,a-.05);al=[8+118*k+8*math.sin(t*13),8+118*k-8*math.sin(t*13)];af=[25*k]*2;gz=6;lid=-62;z+=.16*bump(t,a,a+.32)
        if n=='acucar' and sh==3:
            a,e=fala(3);k=pop(t,a+1.15);al=[22+20*b,15];af=[35*k,70*k];gz=14;lid=-58;rx-=5;ry+=5*math.sin(t*3);z+=.2*bump(t,a+1.2,a+1.5)
        if n=='frio':
            q=1 if sh==4 else .35;ry+=1.9*q*math.sin(t*52);c['body'].location.x=.018*q*math.sin(t*61)
            if sh==4:al=[42,42];af=[62,62];lid=-60
        if n=='chocolate':
            if sh==5:gx=34*math.cos(cl((t-FA[5]['b']-.02)/.2)*pi) if t>FA[5]['b']-.1 else 34*0+10;lid=8 if t<FA[5]['b'] else -10+20*0;al=[30+10*b,8];ry+=4*ease(t,CORTE[5],CORTE[5]+.6)
            if sh==8:k=pop(t,FA[8]['a']+1.0);al=[10,12+30*k];af=[0,75*k];lid=-6;gz=18;rx-=4;ry-=3
        if n=='pao':
            s_=math.sin(t*2.1);lid=80-140*pao_ac+(18 if t>FA[6]['b']+.2 else 0);ry+=(6*s_+4)*(1-pao_ac);rx+=5*(1-pao_ac)*(1+s_);z+=.32*bump(t,FA[6]['a']-.1,FA[6]['a']+.28);sq+=.12*bump(t,FA[6]['a']-.05,FA[6]['a']+.2)
            al=[8+70*pop(t,FA[6]['a']-.1)*(1-ease(t,FA[6]['a']+.6,FA[6]['a']+1))]*2
            bol.hide_render=pao_ac>.2;q=.35+.75*(.5+.5*s_);bol.scale=(q,q,q);bol.location=(.1,-.60-.2*q,.86)
        if sh>=8:
            if n!='chocolate' and sh==8:gx=(X['chocolate']-c['x'])*0+0;gz=16
            if sh==8:z+=.12*bump(t,FA[8]['a']+1.3+i*.05,FA[8]['a']+1.6+i*.05);lid=min(lid,-56) if n!='chocolate' else lid
            gz=max(gz,14)
        lp=pisca(t,i) if n!='pao' or pao_ac>.9 else 0
        c['root'].location.z=z;c['root'].rotation_euler=(R(rx),R(ry),R(rz));c['root'].scale=(1/math.sqrt(sq),1/math.sqrt(sq),sq)
        for e in c['eyes']:e['pv'].rotation_euler=(R(-gz),0,R(gx));e['lid'].rotation_euler=(R(lid+(82-lid)*lp),0,0)
        w=1.0-.25*b if fa else .8;c['m'].scale=(w,1,.16+1.0*b if n!='acucar' or b else .2)
        if n=='pao' and pao_ac<.5:c['m'].scale=(.45,1,.4+.15*s_)
        for s,a in enumerate(c['arms']):sg=-1 if s==0 else 1;a.rotation_euler=(R(-af[s]),R(-sg*al[s]),0)
    # gato
    b=boca('gato',t);br=math.sin(t*2);nod=0;yaw=0;gx=0;gz=-4;lid=-22+8*0;hr=0;GL.scale=(.01,.01,.01);GL.location=(0,1.2,-.5)
    for f in FA:
        if f['q']=='gato' and f['a']<t<f['b']:nod=4*math.sin((t-f['a'])*4.2)
    if sh==7:yaw=16*math.sin((t-CORTE[7])*1.45-.9);gx=-yaw*.8;lid=-4;hr=4*math.sin(t*1.2)
    if sh==8:lid=-30
    if sh==9:
        T=tt;lid=-62+0*T;gx=0
        if T>.55:gx=30
        if T>1.0:gx=-30
        if T>1.45:gx=0
        k=bump(T,1.55,2.25);v=ease(T,1.65,2.15)
        if k>.02:GL.scale=(.95,.6,1.4);GL.rotation_euler=(R(-15),R(-35+75*v),0);GL.location=(.05+.34*v,1.24+.13*k,-.60+.20*k);lid=-40;b=max(b,.45*k);gx=20
        if t>FA[9]['a']-.4:lid=-62;gx=0;yaw=-5;hr=7
    if sh==10:lid=-14;nod+=2
    GH.location.z=2.55+.03*br+.05*b;GH.rotation_euler=(R(nod-4*b+(-6 if sh==7 else 0)),R(hr),R(yaw));GM.scale=(1.0,1,.1+1.15*b)
    lp=pisca(t,7) if sh!=9 else 0
    if t>APAGA:lp=1 if APAGA+.75<t<APAGA+.92 else 0;lid=-40;gx=0
    for e in GE:e['pv'].rotation_euler=(R(gz if sh<9 else 0),0,R(gx));e['lid'].rotation_euler=(R(lid+(82-lid)*lp),0,0)
    PATA[1].location=(1.0,1.75,.24);PATA[0].location=(-1.0,1.75,.24+(.35*bump(t,FA[7]['a']+.9,FA[7]['a']+1.25) if sh==7 else 0)+(.5*bump(t,APAGA-.42,APAGA+.05)))
    for o in GATO:o.hide_render=sh not in(7,9,10)
    lamb=sh==10 or (sh==9 and tt>1.95)
    for n_,o in enumerate(CARA):o.hide_render=o.hide_render or (n_<5 and (sh==7 or lamb))
    fofo=ease(t,FA[9]['a']-.4,FA[9]['a']-.05) if sh==9 else 0
    for e in GE:e['pv'].scale=(1+1.35*fofo,1+.1*fofo,1+.12*fofo)
    for o in FUN:o.hide_render=sh not in(7,9,10)
    for o in PAR:o.hide_render=sh in(7,9,10)
    # câmera
    e=ease(u,0,1)
    if sh==0:k=ease(t,FA[0]['b']-.75,FA[0]['b']+.25);look((.9-1.0*u,-6.4+.7*u,2.5-.5*k),(-.45*k,-1.95+1.6*k,.45+1.0*k),46-6*k,(-.2*k,-2.3+1.9*k,.4+.6*k),1.8)
    elif sh==1:look((-.9+1.8*e,-10.8+.3*u,2.1),(-.08+.16*e,.2,1.75),27,(0,0,1),3.5)
    elif sh in(2,3,4,5,6):
        n=NOMES[sh-2];x=X[n];dx=(.75,-.6,.5,-.7,.35)[sh-2];zz=dict(celular=1.6,acucar=1.3,frio=1.5,chocolate=1.5,pao=1.55)[n];d=dict(celular=6.6,acucar=6.0,frio=6.7,chocolate=6.2,pao=6.5)[n]
        look((x+dx*(1-.35*u),-d+.55*u,zz-.05),(x+.02,0,zz),62,(x,-.3,zz),1.5,R((-3,3,0,-4,2)[sh-2]))
    elif sh==7:look((.55-.5*u,-.35-.75*e,1.35+.1*u),(0,-5.0,2.75),36,(0,-4.6,2.7),1.8,R(3-3*u))
    elif sh==8:look((X['chocolate']-.55+.25*u,-6.9+.9*e,1.55),(X['chocolate']-.12,0,1.55),50,(X['chocolate'],-.2,1.8),2.0)
    elif sh==9:look((.12,-.6-.75*ease(u,0,.75),2.45),(0,-4.8,2.45),32,(0,-4.4,2.4),1.8)
    elif sh==10:look((.62-.2*u,4.7,4.5-.15*u),(0,-3.6,1.75),31,(0,-4.6,2.5),2.4)
    for o in(gk,):o.data.energy*=1 if sh in(7,9,10) else 0
    fr.data.energy*=(1 if sh not in(7,9,10) else 0)

# ---------- render ----------
S.render.engine='CYCLES';cy=S.cycles;cy.device='CPU';cy.samples=A.spp;cy.use_adaptive_sampling=True;cy.adaptive_threshold=.12;cy.adaptive_min_samples=4;cy.use_denoising=True;cy.denoiser='OPENIMAGEDENOISE';cy.max_bounces=4;cy.diffuse_bounces=1;cy.glossy_bounces=2;cy.transmission_bounces=4;S.world.light_settings.distance=3;cy.use_fast_gi=True;cy.ao_bounces_render=1;cy.transparent_max_bounces=4;cy.caustics_reflective=cy.caustics_refractive=False;cy.sample_clamp_indirect=4;cy.blur_glossy=1
S.render.use_persistent_data=True;S.render.resolution_x=A.w;S.render.resolution_y=A.w*16//9;S.render.image_settings.file_format='PNG';S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.35
S.cycles_curves.shape='RIBBONS' if hasattr(S,'cycles_curves') else None
if A.threads:S.render.threads_mode='FIXED';S.render.threads=A.threads
os.makedirs(A.out,exist_ok=True)
import time
if A.t:L=[(f'{float(x):06.2f}',float(x)) for x in A.t.split(',')]
else:
    p,n=map(int,A.part.split('/'));N=int(FIM*A.fps);L=[(f'{i:04}',i/A.fps) for i in range(N)][p::n]
print('CORTES',[round(x,2) for x in CORTE],'APAGA',round(APAGA,2),'FIM',FIM,flush=True)
for nm,t in L:
    f=os.path.abspath(f'{A.out}/{nm}.png')
    if os.path.exists(f) and not A.t:continue
    k=time.time();pose(t);S.render.filepath=f;bpy.ops.render.render(write_still=True);print('Q',nm,round(time.time()-k,1),flush=True)
