"""Entrega expressa: miniplaneta, um dia inteiro em 10 s, em loop."""
from base import *
RP=3.0;PL=emp();gra=mat('grama','#5fae3f',.85,sss=.05,bump=(3,.5),ramp=('#4b9a37','#86c653',1.3));bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=6,radius=RP);add(new(bm),gra,PL)
def ring(m,r,w,h):   # faixa em volta do planeta (plano xz)
    bm=bmesh.new();n=140;P=[(r,-w),(r+h,-w+.03),(r+h,w-.03),(r,w)];v=[[bm.verts.new((q*math.cos(2*pi*i/n),y,q*math.sin(2*pi*i/n))) for q,y in P] for i in range(n)]
    for i in range(n):
        for j in range(3):bm.faces.new((v[i][j],v[(i+1)%n][j],v[(i+1)%n][j+1],v[i][j+1]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);return add(new(bm),m,PL)
ring(mat('calc','#d9cbb0',.8),RP-.05,.52,.075);ring(mat('asfalto','#4a4d59',.75,bump=(30,.2)),RP-.05,.42,.09)
def at(th,ph,r=RP-.02,s=1,yaw=0):
    """ponto na superfície: th gira no sentido da estrada, ph inclina para a câmera (-) ou para trás (+)"""
    M=Matrix.Rotation(R(th),4,'Y')@Matrix.Rotation(R(-ph),4,'X')@Matrix.Translation((0,0,r))@Matrix.Rotation(R(yaw),4,'Z')@Matrix.Scale(s,4);e=emp(PL);e.matrix_local=M;return e
fx=mat('faixa','#ffe9a0',.6)
for i in range(30):box(fx,at(i*12,0,RP+.043),(0,0,0),(.3,.05,.012),0)
CAS=['#f26d5b','#ffd15c','#5fc3d6','#f7f3e8','#f4a3b8','#8f7bd6'];janela=mat('janela','#ffd98a',.2,emit=.0);tel=mat('telha','#c4532f',.6);por=mat('porta','#6b3b22',.5);br=mat('br','#fbfaf5',.4)
def casa(e,c,h=.5,andar=1):
    H_=h*andar;box(mat('c'+c,c,.6),e,(0,0,H_/2),(.62,.52,H_),.03)
    bm=bmesh.new();v=[bm.verts.new(q) for q in((-.38,-.34,H_),(.38,-.34,H_),(.38,.34,H_),(-.38,.34,H_),(-.38,0,H_+.32),(.38,0,H_+.32))]
    for f in((0,1,5,4),(2,3,4,5),(0,4,3),(1,2,5),(3,2,1,0)):bm.faces.new([v[k] for k in f])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);o=add(new(bm),tel,e,smooth=False);k=o.modifiers.new('b','BEVEL');k.width=.03;k.segments=3
    box(por,e,(-.12,-.265,.14),(.13,.03,.28),.01)
    for a in range(andar):
        for x in(.14,) if a==0 else(-.15,.14):box(br,e,(x,-.262,.29+a*h),(.2,.03,.2),.01);box(janela,e,(x,-.275,.29+a*h),(.15,.03,.15),.005)
    box(tel,e,(.18,.1,H_+.28),(.09,.09,.26),.01)
tro=mat('tronco','#7a4b2a',.8);fol=[mat('fo%d'%i,c,.75,sss=.1,bump=(9,.6)) for i,c in enumerate(('#3f9142','#6db33f','#2f7d4f','#f08fb0'))]
def arv(e,k):tube(tro,e,[(0,0,0),(.02,0,.25),(0,0,.45)],.05);[ball(fol[k],e,q,r,seg=20) for q,r in(((0,0,.62),.26),((.17,.03,.5),.18),((-.16,-.05,.52),.19),((.02,-.13,.5),.17))]
def pin(e):tube(tro,e,[(0,0,0),(0,0,.1),(0,0,.2)],.05);[lathe(fol[2],e,(0,0,.15+i*.2),[(.30-.07*i,0),(.12-.02*i,.16),(0,.34)],seg=18) for i in range(3)]
def pal(e):
    tube(tro,e,[(0,0,0),(.07,0,.4),(.2,0,.8)],.045)
    for i in range(7):a=i*2*pi/7;tube(fol[1],e,[(.2,0,.8),(.2+.22*math.cos(a),.22*math.sin(a),.9),(.2+.45*math.cos(a),.45*math.sin(a),.66)],.05,tap=[.6,1.2,.2])
    for q in((.15,-.06,.76),(.24,-.05,.75)):ball(tro,e,q,.045,seg=12)
def monte(e,h):
    lathe(mat('pedra','#8b7f8f',.85,bump=(3,1)),e,(0,0,-.1),[(h*.62,0),(h*.42,h*.35),(h*.2,h*.75),(0,h)],seg=9);lathe(mat('neve','#ffffff',.6,sss=.3),e,(0,0,-.1),[(h*.30,h*.62),(h*.235,h*.72),(h*.19,h*.79),(0,h*1.02)],seg=9)
VENT=[]
def moinho(e):
    lathe(br,e,(0,0,0),[(.2,0),(.13,.8),(.1,.86),(0,.95)]);h=emp(e,(0,-.17,.8));VENT.append(h);ball(tel,h,(0,0,0),.06)
    for i in range(4):x=emp(h);x.rotation_euler=(0,i*pi/2,0);box(br,x,(0,0,.32),(.13,.02,.5),.01)
def vaca(e):
    box(br,e,(0,0,.27),(.42,.22,.24),.09);pt=mat('mancha','#2a2230',.6);ball(pt,e,(.05,-.1,.3),.09,(1,.4,.9));ball(pt,e,(-.13,-.09,.22),.06,(1,.5,1));box(br,e,(.27,0,.38),(.17,.16,.18),.06);ball(mat('foc','#f2a6a6',.6),e,(.35,0,.34),.07,(.7,1,.7))
    for x in(-.14,.14):
        for y in(-.07,.07):tube(br,e,[(x,y,.2),(x,y,.1),(x,y,0)],.03)
    for s in(-1,1):ball(PT,e,(.33,s*.075,.42),.02,seg=12);ball(pt,e,(.24,s*.1,.45),.045,(.5,1,.7))
def lago(e):lathe(mat('areia','#f0dca2',.9),e,(0,0,-.02),[(0,.05),(.62,.05),(.72,.0)]);lathe(mat('agua','#2fa7d8',.04,coat=1),e,(0,0,-.01),[(0,.085),(.52,.085),(.56,.06)])
POSTE=[]
def poste(e):tube(PT,e,[(0,0,0),(0,0,.62),(0,.12,.78),(0,.25,.76)],.02);ball(mat('lamp','#ffdf9a',.3,emit=.1),e,(0,.27,.73),.055)
rnd=random.Random(12);LG_=[]
for i in range(12):poste(at(i*30+8,-10.4))
k=0
for th in range(0,360,15):
    e=at(th,-27-rnd.random()*4,yaw=rnd.uniform(-14,14))
    q=k%8
    if q in(0,3,5):casa(e,CAS[k%6],.42)
    elif q==1:arv(e,rnd.randrange(4))
    elif q==2:pal(e)
    elif q==4:arv(e,3)
    elif q==6:moinho(e)
    else:vaca(e)
    e=at(th+7,18+rnd.random()*6,yaw=rnd.uniform(-10,10))
    if k%6==0:monte(at(th+7,30),1.5)
    elif k%3==1:casa(e,CAS[(k+3)%6],.5,2)
    else:(pin if k%2 else lambda e:arv(e,rnd.randrange(3)))(e)
    k+=1
for th in range(0,360,22):
    for ph in(-15,-43,-58,-74):
        e=at(th+rnd.uniform(-7,7),ph+rnd.uniform(-5,5),yaw=rnd.uniform(0,60));z=rnd.random()
        if ph>-22:
            if z<.5:ball(fol[rnd.randrange(4)],e,(0,0,.05),.13,seg=16)
            elif z<.62:vaca(e)
            continue
        if z<.34:pin(e)
        elif z<.6:arv(e,rnd.randrange(4))
        elif z<.70 and ph==-58 and not any((e.matrix_local.translation-q).length<2.2 for q in LG_):lago(e);LG_.append(e.matrix_local.translation.copy())
        elif z<.86:casa(e,CAS[rnd.randrange(6)],.45)
        elif z<.93:vaca(e)
nuv=mat('nuvem','#ffffff',.9,sss=.4);NU=[]
def nuvem(p,s=1):
    for x,y,z,r in((0,0,0,.3),(.3,.02,-.04,.23),(-.3,0,-.05,.22),(.13,.03,.14,.22),(-.13,-.05,.12,.19)):ball(nuv,p,(x*s,y*s,z*s),r*s,seg=22)
for i in range(7):e=emp();q=emp(e,(0,rnd.uniform(-1.8,1.4),RP+2.0+rnd.random()*1.0));nuvem(q,rnd.uniform(.8,1.25));NU.append((e,i*360/7))
# caminhão: anda para +x, parado no topo enquanto o planeta gira
TR=emp(None,(0,-.0,RP+.045));TR.scale=(1.35,)*3;CB=emp(TR);ver=mat('ver','#e23b2e',.18,coat=1);vid=mat('vidro','#17324a',.05,coat=1);cinz=mat('cinza','#c9ced6',.3,metal=.7)
box(mat('chassi','#2b2d38',.5),CB,(-.1,0,.2),(1.5,.36,.09),.03);box(mat('bau','#fdfbf4',.35,coat=.5),CB,(-.28,0,.62),(1.06,.54,.72),.05);box(ver,CB,(-.28,0,.40),(1.075,.555,.09),.02);text(ver,CB,'expresso',(-.28,-.277,.68),.2)
box(ver,CB,(.52,0,.45),(.44,.52,.46),.09,seg=6);box(vid,CB,(.66,0,.57),(.19,.44,.2),.05);box(vid,CB,(.52,0,.57),(.22,.535,.17),.04);box(cinz,CB,(.74,0,.27),(.05,.5,.09),.02);far=mat('farol','#fff1b8',.2,emit=.3)
for s in(-1,1):ball(far,CB,(.735,s*.17,.37),.05,(.6,1,1),seg=20)
RD=[]
for x in(.5,-.42,-.68):
    for s in(-1,1):w=emp(TR,(x,s*.22,.12));RD.append(w);lathe(PT,w,(0,0,0),[(0,-.06),(.1,-.06),(.13,-.03),(.13,.03),(.1,.06),(0,.06)],seg=28,rot=(pi/2,0,0));box(cinz,w,(0,s*.06,0),(.1,.015,.03),.005);box(cinz,w,(0,s*.06,0),(.03,.015,.1),.005)
FL=light('SPOT',(.8,0,.42),0,(1,.85,.55),.05,(3,0,-.5),TR,spot_size=R(70),spot_blend=.6)
fum=[ball(mat('fumo','#f2f2f2',.95,sss=.4),TR,(0,0,0),.09,seg=16) for _ in range(5)]
# cachorro caramelo
DG=emp();DG.scale=(1.5,)*3;cm=mat('caramelo','#d98c3f',.75,sheen=.4);DB=emp(DG,(0,0,.2));box(cm,DB,(0,0,0),(.36,.16,.17),.07);DC=emp(DB,(.21,0,.13));ball(cm,DC,(0,0,0),.115,(1,.95,.95),seg=26);ball(mat('focd','#f6e3c4',.7),DC,(.1,0,-.03),.06,(1.2,.9,.8),seg=20);ball(PT,DC,(.17,0,-.01),.022,seg=12);LG=ball(LING,DC,(.09,-.02,-.1),.035,(1.1,.8,.4),seg=16)
for s in(-1,1):ball(PT,DC,(.09,s*.055,.04),.018,seg=12)
OR=[ball(mat('orl','#8a5524',.8),DC,(-.03,s*.1,.05),.06,(.6,.4,1.1),seg=16) for s in(-1,1)];RB=emp(DB,(-.18,0,.06));tube(cm,RB,[(0,0,0),(-.08,0,.08),(-.09,0,.18)],.025);PE=[]
for x in(-.12,.12):
    for y in(-.05,.05):h=emp(DB,(x,y,-.05));tube(cm,h,[(0,0,0),(0,0,-.08),(.01,0,-.15)],.026);PE.append(h)
est=mat('est','#fff6d0',1,emit=4);ES=[]
for i in range(150):x=rnd.uniform(-9,9);z=rnd.uniform(-6,15);ES.append(ball(est,None,(x,12+rnd.random()*3,z),rnd.choice((.025,.035,.055)),seg=8))
LUA=emp();ball(mat('lua','#fff3cf',.9,emit=1.6,bump=(4,.6)),LUA,(0,0,0),.75);SOL=emp();ball(mat('sol','#ffc21f',1,emit=2.4),SOL,(0,0,0),.8)
sun=light('SUN',(0,0,10),4,(1,.9,.75),R(3));sm=light('SUN',(0,0,10),0,(.5,.65,1),R(5));C_=ceu();hx=rgb
pp=light('POINT',(0,-.6,RP+1.3),0,(1,.75,.4),.3)
def pose(t):
    a=360*t/10;PL.rotation_euler=(0,R(-a),0)
    f=t/10;ang=2*pi*(f-.0)+pi*.30       # sol: nasce à direita, passa por cima, some à esquerda
    h=math.sin(ang);dia=ease(h,-.25,.3);por_=max(0,1-abs(h)/.38)*ease(h,-.5,0)
    x,z=-6.2*-math.cos(ang),4.4+4.9*h;SOL.location=(x,11,z);LUA.location=(-x,11,4.4-4.9*h)
    sun.rotation_euler=(Vector((0,0,0))-Vector((x,-5,2.5+7*h))).to_track_quat('-Z','Y').to_euler();sun.data.energy=4.6*dia;sun.data.color=mix((1,.93,.82),(1,.52,.25),por_)
    sm.rotation_euler=(-Vector((-4,-5,7))).to_track_quat('-Z','Y').to_euler();sm.data.energy=2.4*(1-dia)
    lo=mix(mix(hx('#1c2a63'),hx('#bfeaff'),dia),hx('#ff9a62'),por_*.85);hi=mix(mix(hx('#070b26'),hx('#3f9fe6'),dia),hx('#5b4fa8'),por_*.7);C_(lo,hi,mix((.12,.18,.5),(.62,.8,1),dia),mix((.95,),(.75,),dia)[0])
    n=1-dia;emit('janela',5*n+.05);emit('lamp',14*n+.1);emit('farol',10*n+.3);FL.data.energy=260*n;emit('est',5*n);pp.data.energy=0
    for o in ES:o.hide_render=n<.15
    for h_ in VENT:h_.rotation_euler=(0,R(t*108),0)
    for e,b in NU:e.rotation_euler=(0,R(b-a*2/7*0-360*t/10*(1)),0)
    CB.location.z=.018*abs(math.sin(t*2*pi*3.5));CB.rotation_euler=(0,R(.9*math.sin(t*2*pi*3)),0);TR.rotation_euler=(0,0,0)
    for w in RD:w.rotation_euler=(0,R(a*RP/.13),0)
    for i,o in enumerate(fum):k=(t*1.6+i/5)%1;o.location=(-.95-.75*k,.1,.2+.38*k);q=.35+1.3*k;o.scale=(q*(1-k*.55),)*3
    # cachorro: corre, pula no baú, viaja, desce
    s1=ease(t,3.6,4.3);s2=ease(t,8.7,9.4);on=s1*(1-s2);th=-R(33-2*math.sin(t*2*pi*.3*0+t*2*pi/2.5))      # posição angular atrás do caminhão
    g=Vector((RP*1.012*math.sin(th),-.0,RP*1.012*math.cos(th)));top=Vector((-.42,0,RP+1.35));p=g.lerp(top,on);p.z+=.75*(bump(t,3.6,4.3)+.6*bump(t,8.7,9.4));DG.location=p;cor=1-on;c=t*2*pi*3
    DG.rotation_euler=(0,th*(1-on)-.5*bump(t,3.6,4.3)+.4*bump(t,8.7,9.4),0);DB.location.z=.2+.05*cor*abs(math.sin(c));DB.rotation_euler=(0,.16*cor*math.sin(c),0)
    if on>.99:DB.location.z=.115
    for i,h_ in enumerate(PE):h_.rotation_euler=(0,(.85*math.sin(c+(0 if i<2 else pi*.7))*cor+(1.35 if i<2 else -1.35)*on),0)
    RB.rotation_euler=(R(28*math.sin(t*2*pi*4)),R(-20*on),0);DC.rotation_euler=(0,R(-14*on+5*math.sin(c)*cor),0);LG.scale=(1.1+.5*math.sin(t*2*pi*4),.8,.4)
    for i,o in enumerate(OR):o.rotation_euler=(0,R(55*on+18*cor*math.sin(c)),0)
    look((.4*math.sin(2*pi*f),-13.2,5.6),(0,0,3.0),42,(0,-.3,RP+.4),1.1)
run(pose)
