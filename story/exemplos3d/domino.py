"""Efeito dominó: a queda é física simulada (Bullet); o ovo é azar mesmo."""
from base import *
C_=ceu();C_(rgb('#f2a48c'),rgb('#f07a6a'),(1,.86,.8),.7);chao=mat('chao','#f58a6c',.42,coat=.25);box(chao,None,(0,0,-.5),(600,600,1),0)
import colorsys
# caminho em espiral que termina reto na frente do ovo
PT_=[];th=0
def esp(s):  # s: distância ao longo da curva
    return s
pts=[];a=0
while a<R(600):r=1.0+.62*a/ (2*pi)*1.0*1.55;pts.append(Vector((r*math.cos(a+pi/2),r*math.sin(a+pi/2),0)));a+=.01
pts=pts[::-1] if False else pts
# trecho reto final, tangente, rumo a +x
fim=pts[-1];tg=(pts[-1]-pts[-4]).normalized();pts=[Vector((p.x,p.y,0)) for p in pts]
N_=[];ac=0;last=pts[0];N_.append((pts[0],(pts[4]-pts[0]).normalized()))
for i in range(1,len(pts)-4):
    ac+=(pts[i]-last).length;last=pts[i]
    if ac>=.40:N_.append((pts[i],(pts[i+4]-pts[i]).normalized()));ac=0
p,d=N_[-1]
for i in range(4):p=p+d*.40;N_.append((p,d))
n=len(N_);DIM=(.13,.52,1.0);DO=[]
for i,(p,d) in enumerate(N_):
    c=colorsys.hsv_to_rgb((.98+.82*i/n)%1,.86,.95);hx='#%02x%02x%02x'%tuple(int(255*q) for q in c);o=box(mat('d%d'%i,hx,.16,coat=1,sss=.05),None,(p.x,p.y,DIM[2]/2),DIM,.035,(0,0,math.atan2(d.y,d.x)));DO.append(o)
CACHE='fisica.json'
def simula():
    S.render.fps=24;bpy.ops.rigidbody.world_add();w=S.rigidbody_world;w.time_scale=TS;w.substeps_per_frame=30;w.solver_iterations=40;col=bpy.data.collections.new('rb');w.collection=col;w.point_cache.frame_end=140
    g=[o for o in C.objects if o.type=='MESH' and o.dimensions.x>50][0]
    for o,t in [(g,'PASSIVE')]+[(o,'ACTIVE') for o in DO]:
        col.objects.link(o);r=o.rigid_body;r.type=t;r.collision_shape='BOX';r.friction=.5;r.restitution=.05;r.use_margin=True;r.collision_margin=.002;r.mass=1
    q=DO[0];q.rotation_mode='XYZ';M=q.matrix_world.copy();z=q.rotation_euler.z;q.matrix_world=Matrix.Translation(q.location+Vector((0,0,-.5)))@Matrix.Rotation(z,4,'Z')@Matrix.Translation((.065,0,0))@Matrix.Rotation(R(13),4,'Y')@Matrix.Translation((-.065,0,.503));F=[]
    for f in range(1,140):S.frame_set(f);dg=bpy.context.evaluated_depsgraph_get();F.append([[*(m:=o.evaluated_get(dg).matrix_world).translation,*m.to_quaternion()] for o in DO])
    json.dump(F,open(CACHE,'w'));bpy.ops.rigidbody.world_remove();S.frame_set(1);print('SIM',n,[next((i/24 for i,f in enumerate(F) if abs(f[k][2]-.5)>.06),None) for k in(0,n//2,n-1)])
TS=1.25
if not os.path.exists(CACHE) or '--sim' in os.environ.get('SIM',''):simula()
FI=json.load(open(CACHE))
for o in DO:o.rotation_mode='QUATERNION'
p,d=N_[-1];ang=math.atan2(d.y,d.x);PAL=emp(None,(p.x,p.y,0));PAL.rotation_euler=(0,0,ang)     # palco local: +x é o rumo da queda
GX=.62;GB=emp(PAL,(GX+.13,0,0));big=mat('grande','#3b2f8f',.14,coat=1);box(big,GB,(-.13,0,1.25),(.26,1.15,2.5),.07,seg=6)
for y,z in((-.3,1.85),(.3,1.85),(-.3,2.2),(.3,2.2),(0,.62)):ball(BR,GB,(-.265,y,z),.1,(.25,1,1));ball(BR,GB,(.005,y,z),.1,(.25,1,1))
box(BR,GB,(.002,0,1.25),(.02,.9,.04),.008)
EX=GX+2.55;OV=emp(PAL,(EX,0,0));OB=emp(OV,(0,0,.34));casc=mat('casca','#fff1df',.4,sss=.35,coat=.15,bump=(40,.05));o=ball(casc,OB,(0,0,.46),.42,(1,1,1.2),seg=56)
for v in o.data.vertices:
    if v.co.z>0:k=v.co.z/.42;v.co.x*=1-.17*k*k;v.co.y*=1-.17*k*k;v.co.z*=1.1
FA_=emp(OB);FA_.rotation_euler=(0,0,R(-38));lc=mat('lidov','#f5dcc2',.5)
EY=[eye(FA_,(s*.155,-.35,.62),.125,lc) for s in(-1,1)];MO=mouth(FA_,(0,-.415,.36),.09)
for s in(-1,1):ball(mat('bch','#ff9d8f',.7),FA_,(s*.27,-.31,.45),.06,(1,.35,.7),seg=18)
LI=mat('perna','#3a2a35',.45,coat=.3);BRA=[]
for s in(-1,1):
    tube(LI,OV,[(0,s*.13,.42),(0,s*.14,.2),(0,s*.14,.04)],.03);sh=ball(LI,OV,(-.0,s*.15,.05),.095,(1.35,.8,.55));e=emp(FA_,(s*.38,-.05,.5));tube(LI,e,[(0,0,0),(s*.14,-.03,-.13),(s*.12,-.08,-.3)],.026);ball(BR,e,(s*.12,-.09,-.34),.06,seg=18);BRA.append(e)
SU=[ball(mat('suor','#9fdcff',.05,coat=1,sss=.2),FA_,(0,0,0),.045,(1,.8,1.4),seg=14) for _ in range(3)]
# ovo frito
FR=emp(PAL,(EX+.5,0,.0));cla=mat('clara','#fffdf6',.16,sss=.4,coat=.9);bm=bmesh.new();m_=64;an=[]
for q,z in((0,.10),(.35,.10),(.7,.085),(.93,.05),(1.0,.0)):an.append([bm.verts.new((q*(.92+.13*math.sin(3*2*pi*i/m_+.6)+.07*math.sin(5*2*pi*i/m_))*math.cos(2*pi*i/m_),q*(.92+.13*math.sin(3*2*pi*i/m_+.6)+.07*math.sin(5*2*pi*i/m_))*math.sin(2*pi*i/m_),z)) for i in range(m_)])
for j in range(4):
    for i in range(m_):bm.faces.new((an[j][i],an[j][(i+1)%m_],an[j+1][(i+1)%m_],an[j+1][i]))
bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=1e-4);bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);add(new(bm),cla,FR)
GE_=emp(FR,(.12,0,.08));ball(mat('gema','#ffae12',.1,sss=.45,coat=1),GE_,(0,0,0),.40,(1,1,.72),seg=48);FG=emp(GE_);FG.rotation_euler=(0,0,R(-12));EF=[eye(FG,(s*.14,-.27,.2),.11,mat('lidg','#ffb93a',.3,coat=.5)) for s in(-1,1)];MF=mouth(FG,(0,-.355,.07),.055)
CC=[]
for i in range(16):
    bm=bmesh.new();a=random.uniform(0,6.28);v=[bm.verts.new((.11*random.uniform(.6,1.2)*math.cos(k*1.57+a),.11*random.uniform(.6,1.2)*math.sin(k*1.57+a),.03*(k%2))) for k in range(4)];bm.faces.new(v);o=add(new(bm),casc,PAL);o.modifiers.new('s','SOLIDIFY').thickness=.018;CC.append((o,random.uniform(-1.2,1.9),random.uniform(-1.7,1.7),random.uniform(1.6,3.2),random.uniform(-9,9)))
W_=lambda x,y,z:PAL.matrix_world@Vector((x,y,z))
bpy.context.view_layer.update();ev=W_(EX,0,.9);cen=Vector((0,0,0))
light('SUN',(-5,-6,8),3.1,(1,.9,.78),R(14));light('SUN',(6,5,5),.7,(.8,.8,1),R(20))
def frente(t):
    f=FI[min(len(FI)-1,int(t*24))];k=max([i for i,q in enumerate(f) if q[2]<.47] or [0]);return k
FR_T=[frente(i/24) for i in range(24*6)]
def suave(t):
    q=[FR_T[int(cl((t+dt)*24,0,len(FR_T)-1))] for dt in [j/24 for j in range(-7,10)]];return sum(q)/len(q)
FIMQ=next((i/24 for i,k in enumerate(FR_T) if k>=n-1),4.4)
T1=FIMQ+.05
print('ultima peça cai em',FIMQ)
def pose(t):
    f=t*24;i=min(len(FI)-2,int(f));k=f-i if i<len(FI)-2 else 1
    for o,a,b in zip(DO,FI[i],FI[i+1]):
        o.location=[x+(y-x)*k for x,y in zip(a[:3],b[:3])];qa=__import__('mathutils').Quaternion(a[3:]);o.rotation_quaternion=qa.slerp(__import__('mathutils').Quaternion(b[3:]),k)
    # dominó gigante: balança, quase cai, volta... e cai
    x=t-T1;g=0
    if x>0:g=15*math.sin(cl(x/1.7)*pi)*(1 if x<1.7 else 0)
    if 1.7<x:g=-3*math.sin((x-1.7)*7)*math.exp(-(x-1.7)*2.5)
    T2=T1+2.75;q=cl((t-T2)/.62)
    if t>T2:g=88.5*q**2.6 if q<1 else 88.5-2.2*abs(math.sin((t-T2-.62)*16))*math.exp(-(t-T2-.62)*9)
    GB.rotation_euler=(0,R(g),0);HIT=T2+.60;mor=t>=HIT
    if g<0:GB.rotation_euler=(0,R(g*.4),0)
    for o in desc(OV):o.hide_render=mor
    for o in desc(FR):o.hide_render=not mor
    medo=ease(t,T1-1.3,T1-.9)*(1-ease(t,T1+1.75,T1+2.0));ali=ease(t,T1+1.75,T1+2.05)*(1-ease(t,T2-.02,T2+.1));pan=ease(t,T2,T2+.12);tr=math.sin(t*58)*(medo*.8+pan)
    OB.location=(.012*tr,0,.34-.05*ali+.02*math.sin(t*3));OB.rotation_euler=(0,R(9*medo+13*pan-3*ali),R(1.5*tr));e=1+.05*medo+.1*pan-.05*ali+.05*bump(t,T1+1.8,T1+2.3);OB.scale=(1/math.sqrt(e),1/math.sqrt(e),e)
    lid=-55+0*medo;lid=lid+125*ali;pis=1 if (t%2.1)<.12 and medo<.1 and ali<.1 else 0
    olha=-21 if medo>.3 or pan>.2 else (18*math.sin(t*1.7))
    for y in EY:y['lid'].rotation_euler=(R(lid+(80-lid)*pis),0,0);y['pv'].rotation_euler=(R(-8*medo-13*pan),0,R(olha));k_=1-.35*max(medo*.7,pan);y['pv'].scale=(k_,1,k_)
    MO.scale=(.9-.1*medo+.35*ali,1,.14+.75*medo*(.6+.4*abs(math.sin(t*30)))+1.1*pan-.05*ali)
    for s,b in zip((-1,1),BRA):b.rotation_euler=(0,R(-s*(8+92*medo+120*pan-35*ali*0)),0)
    for i_,o in enumerate(SU):u=(t*1.5+i_/3)%1;o.hide_render=mor or medo<.4;o.location=((-1,1,.6)[i_]*(.3+.3*u),-.15,.95+.35*u-.6*u*u)
    m=mola(t,HIT,.7);s=.25+.75*m;FR.scale=(s,s,1);z=mola(t,HIT+.18,.6);GE_.scale=(z*1.0+.01,z+.01,z*(1+.12*math.sin((t-HIT)*17)*math.exp(-max(0,t-HIT)*2.6))+.01);GE_.location=(.12,0,.08)
    pi2=1 if .75<t-HIT<.87 or 1.0<t-HIT<1.12 else 0
    for i_,y in enumerate(EF):y['lid'].rotation_euler=(R(-50+130*pi2+20*(t-HIT>1.4)),0,0);aa=(t-HIT)*9*(1 if i_ else -1);w=1-ease(t,HIT+.9,HIT+1.2);y['pv'].rotation_euler=(R(24*math.sin(aa)*w),0,R(24*math.cos(aa)*w))
    MF.scale=(.9,1,.25+.5*(1-ease(t,HIT+.9,HIT+1.1)))
    for o,vx,vy,vz,w in CC:u=t-HIT;o.hide_render=u<0;zz=.35+vz*u-4.9*u*u;v_=u if zz>.02 else (vz+math.sqrt(vz*vz+4*4.9*.33))/9.8;o.location=(EX+.1+vx*v_*.95+.5*(1 if vx>0 else -1)*0,vy*v_,max(.02,zz));o.rotation_euler=(w*v_*(zz>.02),w*.7*v_*(zz>.02),w)
    # câmera acompanha a onda e depois chega no ovo
    kf=suave(t);a,b=N_[int(cl(kf,0,n-1))],N_[int(cl(kf+1,0,n-1))];fp=a[0].lerp(b[0],kf-int(kf));z=ease(t,T1-1.5,T1-.1);z2=ease(t,HIT-.05,HIT+.5)
    dv=(PAL.matrix_world.to_3x3()@Vector((-.10,-1,0))).normalized()
    p1=Vector((fp.x*.55,fp.y*.55-6.6,4.7));q1=Vector((fp.x*.8,fp.y*.8,.35));c2=W_(GX+1.35,0,1.05);p2=c2+dv*(8.4)+Vector((0,0,.75));c3=W_(EX+.35,0,.45);p3=c3+dv*(4.9)+Vector((0,0,1.9))
    P_=p1.lerp(p2,z).lerp(p3,z2);Q_=q1.lerp(c2,z).lerp(c3,z2);tre=.05*math.exp(-max(0,t-HIT)*7)*(t>=HIT)*math.sin(t*90);look(P_+Vector((0,0,tre)),Q_,34+6.5*z+3.5*z2,fp.lerp(ev,z).lerp(c3,z2),2.0+1.2*z)
pose.HIT=T1+3.35
run(pose,exp=.2)
