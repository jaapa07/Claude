"""O pescador da lua: um astronauta fisga uma estrela, mas não é o único com fome."""
from base import *
C_=ceu();C_(rgb('#e58ab8'),rgb('#0d1140'),(.35,.35,.85),.75)
# lua crescente: contorno 2D com volume
cv=bpy.data.curves.new('l','CURVE');cv.dimensions='2D';cv.fill_mode='BOTH';cv.extrude=.12;cv.bevel_depth=.34;cv.bevel_resolution=10
P=[(2.6*math.cos(R(a)),2.6*math.sin(R(a))) for a in range(107,338,6)];c0=(.72,.86);r0=2.02;Q=[(c0[0]+r0*math.cos(R(a)),c0[1]+r0*math.sin(R(a))) for a in range(314,128,-6)]
m_=9
for i in range(m_):   # afina as duas pontas
    w=((m_-i)/m_)**1.6*.93
    for a_,b_ in((len(P)-1-i,i),(i,len(Q)-1-i)):
        p,q=P[a_],Q[b_];c=((p[0]+q[0])/2,(p[1]+q[1])/2);P[a_]=tuple(x+(y-x)*w for x,y in zip(p,c));Q[b_]=tuple(x+(y-x)*w for x,y in zip(q,c))
s=cv.splines.new('POLY');s.points.add(len(P+Q)-1)
for p,q in zip(s.points,P+Q):p.co=(*q,0,1)
s.use_cyclic_u=True;lm=mat('lua','#ffd672',.75,sss=.3,emit=.32,bump=(1.7,.9));LU=emp(None,(-.35,0,1.6));add(bpy.data.objects.new('l',cv),lm,LU,rot=(pi/2,0,0))
for x,z,r in((-2.05,-.55,.24),(-1.35,-1.75,.32),(-.2,-2.2,.2),(-2.25,.55,.15),(1.0,-2.0,.17),(-1.75,-1.1,.12)):lathe(lm,LU,(x,-.44,z),[(r*1.25,.03),(r*1.05,-.05),(r*.8,.0),(r*.4,.05),(0,.06)],rot=(pi/2,0,0),seg=30)
# astronauta sentado na ponta de baixo
AS=emp(LU,(1.0,-.12,-.80));br=mat('traje','#f7f7fb',.45,coat=.3,bump=(30,.12));lar=mat('laranja','#ff7a2f',.4,coat=.4);cz=mat('cinza','#aab0c4',.4,metal=.4);BO=emp(AS)
ball(br,BO,(0,0,.42),.4,(1,.85,1.12));box(cz,BO,(-.1,.38,.55),(.55,.3,.75),.1);box(lar,BO,(0,-.35,.4),(.26,.08,.18),.03)
for i,c in enumerate(('#e23b2e','#ffd23f','#49c26b')):ball(mat('bt%d'%i,c,.3,emit=.6),BO,(-.075+i*.075,-.4,.42),.022,seg=12)
CA=emp(BO,(0,-.02,1.08));ball(br,CA,(0,0,0),.46);ball(mat('viseira','#1b1330',.04,coat=1,metal=.2),CA,(0,-.13,.0),.40,(1,.92,.82));lathe(lar,CA,(0,0,-.36),[(.27,-.05),(.33,-.03),(.33,.03),(.27,.05)])
for s in(-1,1):ball(cz,CA,(s*.45,0,0),.11,(.6,1,1))
tube(cz,CA,[(.2,.1,.4),(.24,.12,.58),(.24,.12,.7)],.015);ball(mat('ant','#ff4a3a',.3,emit=3),CA,(.24,.12,.73),.045,seg=16)
olh=mat('olho','#9ff3ff',.3,emit=5);OL=[ball(olh,CA,(s*.14,-.49,.02),.05,(1,.35,1.5),seg=20) for s in(-1,1)];BC=ball(olh,CA,(0,-.485,-.13),.05,(1.2,.3,.45),seg=20)
PR=[]
for s in(-1,1):h=emp(AS,(s*.18+.02,-.25,.18));tube(br,h,[(0,0,0),(.02,-.3,.0),(.02,-.42,-.42)],.14,tap=[1,1.05,.9]);ball(lar,h,(.02,-.5,-.52),.17,(.85,1.3,.75));PR.append(h)
BE=emp(BO,(-.34,-.05,.68));tube(br,BE,[(0,0,0),(-.16,-.2,-.16),(.0,-.42,-.2)],.115);ball(lar,BE,(.04,-.46,-.2),.12)
BD=emp(BO,(.34,-.05,.68));tube(br,BD,[(0,0,0),(.18,-.18,-.12),(.2,-.42,-.06)],.115);ball(lar,BD,(.2,-.47,-.05),.12);VA=emp(BD,(.2,-.47,-.05));VP=[]
vm=mat('vara','#8a4f2a',.4,coat=.5)
vc=bpy.data.curves.new('v','CURVE');vc.dimensions='3D';vc.bevel_depth=.024;vc.resolution_u=16;vs=vc.splines.new('BEZIER');vs.bezier_points.add(2);add(bpy.data.objects.new('v',vc),vm);vc2=bpy.data.curves.new('f','CURVE');vc2.dimensions='3D';vc2.bevel_depth=.008;fs=vc2.splines.new('BEZIER');fs.bezier_points.add(1);FIO=add(bpy.data.objects.new('f',vc2),mat('fio','#ffffff',.3,emit=1.2))
# estrela
ST=emp();bm=bmesh.new();a=[bm.verts.new((.46*(1 if i%2==0 else .52)*math.sin(i*pi/5),0,.46*(1 if i%2==0 else .52)*math.cos(i*pi/5))) for i in range(10)];f=bm.verts.new((0,-.2,0));b=bm.verts.new((0,.2,0))
for i in range(10):bm.faces.new((a[i],f,a[(i+1)%10]));bm.faces.new((a[(i+1)%10],b,a[i]))
bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);o=add(new(bm),mat('estrela','#ffc93a',.35,coat=.5,emit=1.4),ST);k=o.modifiers.new('b','BEVEL');k.width=.07;k.segments=4;k=o.modifiers.new('s','SUBSURF');k.levels=k.render_levels=2
SE=[ball(PT,ST,(s*.1,-.2,.04),.042,(1,.5,1.35),seg=18) for s in(-1,1)];SM=ball(BOCA,ST,(0,-.2,-.07),.045,(1.2,.4,.7),seg=18);SL=light('POINT',(0,-.45,0),35,(1,.75,.3),.2,p=ST)
# baleia: corpo de revolução ao longo de x
WH=emp();WB=emp(WH);baz=mat('baleia','#35509e',.3,coat=.6,sss=.1,bump=(7,.15));bar=mat('barriga','#e9e6ff',.4,coat=.4,sss=.2)
pf=[(0,2.1),(.5,2.02),(.95,1.65),(1.18,1.05),(1.2,.4),(1.02,-.4),(.68,-1.3),(.36,-2.1),(.16,-2.75),(0,-2.95)];lathe(baz,WB,(0,0,0),pf,rot=(0,pi/2,0));lathe(bar,WB,(.06,0,-.16),[(r*.96,z*.96) for r,z in pf[:7]]+[(0,-1.7)],rot=(0,pi/2,0),sc=(1,1,1))
for i in range(5):tube(mat('sulco','#b9b4e6',.5),WB,[(1.7,-.35+.02*i,-.72-.0*i-.09*i),(1.0,-.62+.09*i,-.93-.055*i),(.0,-.6+.1*i,-.88-.06*i)],.014)
for s in(-1,1):
    o=ball(baz,WB,(.35,s*1.15,-.55),.62,(.42,1.0,.13),(R(-s*32),0,R(-s*28)));o=ball(baz,WB,(-3.0,s*.55,.12),.62,(.5,1.05,.12),(0,0,R(s*26)))
    ball(BR,WB,(1.35,s*.98,.1),.17);ball(PT,WB,(1.41,s*1.09,.1),.115,seg=20);ball(BRI,WB,(1.46,s*1.19,.15),.03,seg=10)
WJ=emp(WB,(1.1,0,-.45));ball(BOCA,WJ,(.42,0,.05),.78,(1.0,.95,.5));ball(bar,WJ,(.4,0,-.2),.84,(1.05,1,.36));rx_=random.Random(3)
for i in range(40):
    u=rx_.uniform(-1.6,1.3);v=rx_.uniform(-.2,1.2);r=1.2*math.sqrt(max(0,1-((u-.3)/2.9)**2));ball(mat('pinta','#cfe0ff',.3,emit=1.6),WB,(u,-r*math.cos(v)*.985,r*math.sin(v)*.985),rx_.choice((.018,.028,.04)),seg=8)
# mar de nuvens
rn=random.Random(5);NV=[];nm=[mat('nv%d'%i,c,.95,sss=.5) for i,c in enumerate(('#f3d3ee','#d8c4f5','#ffd9d6','#c3b8f2'))]
for i in range(360):
    y=rn.uniform(-3.2,13);x=rn.uniform(-3.4-.42*(y+5),3.4+.42*(y+5));r=rn.choice((.3,.42,.55,.8))*rn.uniform(.9,1.15)*(1+.03*y);NV.append((ball(nm[rn.randrange(4)],None,(x,y,-3.0-rn.random()*.35-(.45 if y<-1 else 0)),r,(1.12,1,.92),seg=20),rn.random()*6,-3.0-rn.random()*.35-(.45 if y<-1 else 0)))
SP=[ball(nm[i%4],None,(0,0,-9),rn.uniform(.1,.26),seg=16) for i in range(34)];SV=[(rn.uniform(-1.6,1.6),rn.uniform(-1,1),rn.uniform(2.2,5.0),rn.random()<.5) for _ in SP]
es=mat('es','#fff4d6',1,emit=5)
for i in range(190):z=rn.uniform(-1,13);ball(es,None,(rn.uniform(-9,9),14+rn.random()*3,z),rn.choice((.02,.03,.05)),seg=8)
light('AREA',(-4,-6,6),520,(1,.82,.66),3,(0,0,1));light('AREA',(5,3,5),620,(.55,.6,1),3,(0,0,1));light('AREA',(0,1.5,-2.2),240,(1,.5,.75),4,(0,0,2));light('AREA',(3.5,-6,1),110,(.7,.8,1),2.5,(.5,0,.5))
def pose(t):
    fis=ease(t,2.0,2.2)*(1-ease(t,3.5,3.8));pux=mola(t,3.3,.9);com=5.98;foi=t>=com;alegre=ease(t,4.1,4.4)*(1-ease(t,5.6,5.9))
    LU.location=(-.35,0,1.6+.07*math.sin(t*2*pi/5));LU.rotation_euler=(0,R(1.5*math.sin(t*2*pi/5)+3*bump(t,5.9,7.2)),0)
    tr=math.sin(t*46)*fis
    BO.rotation_euler=(R(6*fis-10*bump(t,3.2,4.2)),R(8*fis-9*bump(t,3.25,4.1)+4*math.sin(t*6)*alegre),0);BO.location=(0,0,.05*abs(math.sin(t*9))*alegre)
    vira=ease(t,7.3,7.8);CA.rotation_euler=(R(16*ease(t,0,.1)*(1-ease(t,3.4,3.9))*(1-.0)-6*alegre+5*bump(t,8.6,9.3)),R(-9*vira+7*math.sin(t*2)*(1-vira)*.4),R(24*(1-ease(t,3.9,4.3))*1.0+14*(1-vira)*ease(t,3.9,4.3)-6*vira))
    pk=1 if (t%2.3)>.13 else .1;su=ease(t,6.0,6.2)*(1-ease(t,7.3,7.5))
    for o in OL:o.scale=(1+.5*su,.35,(1.5+.6*su-.9*alegre-.75*ease(t,8.3,8.5))*pk)
    BC.scale=(1.2-.3*su+1.0*alegre,.3,.45+1.5*su+.35*alegre)if t<7.6 else(1.5,.3,.22)
    for i,h in enumerate(PR):h.rotation_euler=(R(9*math.sin(t*2.6+i*2.2)+10*alegre*math.sin(t*11+i*pi)),0,0)
    dar=ease(t,8.2,8.6);BE.rotation_euler=(R(-95*alegre+16*math.sin(t*16)*alegre-10*dar),R(18*alegre+52*dar),R(-28*dar));BD.rotation_euler=(R(3*fis-26*pux*(1-vira*.7)+tr*1.5),R(-30*dar*.6),0)
    bpy.context.view_layer.update();h=VA.matrix_world.translation
    el=R(30-12*fis+26*pux*(1-ease(t,6.6,7.4)*.6)+1.5*math.sin(t*2)+tr*2);L=1.55;d=Vector((math.cos(el)*.86,-.35,math.sin(el)));mid=h+d*L*.55;tip=h+d*L+Vector((.0,0,-.55*fis-.16*bump(t,3.3,5.9)-.02+.03*tr))
    for q,c in zip(vs.bezier_points,(h-d*.25,mid,tip)):q.co=c;q.handle_left_type=q.handle_right_type='AUTO'
    comp=3.3-1.75*pux+.05*math.sin(t*2.4)+.22*fis+.75*ease(t,5.3,5.9);sw=.42*math.exp(-max(0,t-4.0)*.55)*math.sin((t-4.0)*4.2) if t>3.6 else .02*math.sin(t*2)
    if foi:comp=1.05+.3*math.exp(-(t-com)*1.4)*math.cos((t-com)*9);sw=.7*math.exp(-(t-com)*.7)*math.sin((t-com)*5+1)
    ponta=tip+Vector((math.sin(sw)*comp,0,-math.cos(sw)*comp))
    for q,c in zip(fs.bezier_points,(tip,ponta)):q.co=c;q.handle_left_type=q.handle_right_type='VECTOR'
    ST.location=ponta+Vector((0,0,-.42));ST.rotation_euler=(0,-sw*1.1,R(14*math.sin(t*3)));vis=t>3.0 and not foi
    for o in desc(ST):o.hide_render=not vis
    SL.data.energy=(35 if vis else 0);medo=ease(t,5.35,5.6)
    for o in SE:o.scale=(1+.35*medo,.5,1.35+.5*medo)
    SM.scale=(1.2-.3*medo,.4,.7+.9*medo)
    # salto da baleia: parábola da esquerda para a direita passando pela estrela em t=com
    u=(t-com)/1.25;sx=ST.location if not foi else pose.alvo
    if not foi:pose.alvo=ST.location.copy()
    alvo=Vector((1.55,-.55,.05));X=alvo.x-1.45+2.7*u;Z=alvo.z-.42+2.0*u-4.3*u*u;WH.location=(X,alvo.y-.35,Z);dz=(2.0-8.6*u)/2.7;WH.rotation_euler=(R(6),-math.atan(dz),0)
    WB.scale=(1.0,1,1);WJ.rotation_euler=(0,R(34*ease(t,com-.75,com-.25)*(1-ease(t,com+.0,com+.14))),0)
    for o in desc(WH):o.hide_render=not(com-1.45<t<com+1.6)
    for o,f,z in NV:o.location.z=z+.09*math.sin(t*1.2+f)
    for i,(o,(a_,b_,v_,s_)) in enumerate(zip(SP,SV)):
        t0,x0=(com-1.02,-2.4) if s_ else(com+1.0,4.0);k=t-t0;o.hide_render=not(0<k<1.5);o.location=(x0+a_*k*1.1,-1.2+b_*k,-2.9+v_*k-3.6*k*k);q=max(.05,1-k*.55);o.scale=(q,q,q)
    ze=ease(t,7.3,9.4);look((.5+.05*t-.1*ze,-13.6+3.6*ze,1.3+.35*ze),(-.05+.7*ze,0,.75+.75*ze),36+8*ze,(.8,-.3,1),2.2)
pose.alvo=Vector((1.5,-.5,0))
if A.part.split('/')[0]!='0' or A.t:pose(5.97)
run(pose,exp=.25)
