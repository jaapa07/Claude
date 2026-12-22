"""Modela o parque aquático. uso: python park.py <trabalho> -> park.blend, park.glb, veg.glb, park.json   (Blender: z para cima, água em z=0)"""
import sys,os,json,math; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from geo import *; import geo,numpy as np
from mathutils.geometry import delaunay_2d_cdt
W=os.path.abspath(sys.argv[1]); os.makedirs(W,exist_ok=True); V2=lambda x,y:Vector((x,y)); DK=.16
def inside(p,P):
    c=False; n=len(P); x,y=p[0],p[1]
    for i in range(n):
        a,b=P[i],P[i-1]
        if (a.y>y)!=(b.y>y) and x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x: c=not c
    return c
def dist(p,P,closed=True):
    A=np.array([[q[0],q[1]] for q in P]); B=np.roll(A,-1,0) if closed else A[1:]; A=A if closed else A[:-1]; d=B-A; q=np.array([p[0],p[1]]); t=np.clip(((q-A)*d).sum(1)/np.maximum((d*d).sum(1),1e-9),0,1); return float(np.sqrt(((A+d*t[:,None]-q)**2).sum(1)).min())
# ---------- contornos
LAG=resample(smooth([V2(*p) for p in((-23,1),(-20.5,-6.5),(-13,-10),(-4,-9.6),(4,-12),(12,-11.4),(18.5,-7),(20.5,0),(24,6),(22.5,13),(15,15.6),(8,12.6),(2,11.4),(-5,13),(-13,11.6),(-20,8))],14,True),.45,True)
RC=smooth([V2(*p) for p in((-31,-6),(-25.8,-14),(-28,-24),(-38,-27.5),(-49,-24),(-52.5,-13),(-48,-3),(-39,-1.6))][::-1],16,True); RC=resample(RC,.45,True); RI=off(RC,-1.75); RO=off(RC,1.75)
POOLS=[(LAG,[]),(RO,[RI])]
BC=V2(-23,1.5)   # praia a oeste
def beach(x,y): return max(0,min(1,(13-math.hypot((x+23)*1.0,(y-1.5)*.85))/5))
def depth(x,y,river=False):
    if river: return -1.05
    d=dist((x,y),LAG); b=beach(x,y); deep=-1.35-.25*max(0,min(1,(x-12)/6)); return deep*(1-b)+b*max(deep,DK-.02-d*.135)
def cdt(rings,step,box_=None,keep=None):   # malha plana com contornos exatos
    v=[];e=[]
    for r in rings: o=len(v); v+=[V2(*p[:2]) for p in r]; e+=[(o+i,o+(i+1)%len(r)) for i in range(len(r))]
    xs=[p.x for p in v]; ys=[p.y for p in v]; y=min(ys)+step*.5
    while y<max(ys):
        x=min(xs)+step*(.5+.25*(int(y/step)%2))
        while x<max(xs):
            if keep((x,y)) and min(dist((x,y),r) for r in rings)>step*.45: v.append(V2(x,y))
            x+=step
        y+=step
    a=delaunay_2d_cdt(v,e,[],0,1e-5); return a[0],[f for f in a[2] if keep(sum((a[0][i] for i in f),V2(0,0))/3)]
def sheet(mat,rings,step,keep,z):
    v,f=cdt(rings,step,None,keep); bm=bmesh.new(); q=[bm.verts.new((p.x,p.y,z(p.x,p.y))) for p in v]
    for t in f:
        try: bm.faces.new([q[i] for i in t])
        except ValueError: pass
    [bm.verts.remove(u) for u in list(bm.verts) if not u.link_faces]; bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.normal_update()
    if sum(p.normal.z for p in bm.faces)<0: bmesh.ops.reverse_faces(bm,faces=bm.faces)
    return finish(bm,mat,smooth=True)
def strip(mat,P,prof,closed=True,sm=True):   # varre perfil (dn,z) ao longo do contorno
    bm=bmesh.new(); l=bm.loops.layers.uv.new('UV0'); s=TILE[mat]; n=len(P); Rw=[]
    for dn,z in prof: O=off(P,dn); Rw.append([bm.verts.new((p.x,p.y,z(p) if callable(z) else z)) for p in O])
    L=[0]; [L.append(L[-1]+(P[(i+1)%n]-P[i]).length) for i in range(n)]; vv=[0]
    for a,b in zip(prof,prof[1:]): vv.append(vv[-1]+math.hypot(b[0]-a[0],(1.3 if callable(b[1]) or callable(a[1]) else b[1]-a[1])))
    for k in range(len(prof)-1):
        for i in range(n):
            j=(i+1)%n; f=bm.faces.new((Rw[k][i],Rw[k][j],Rw[k+1][j],Rw[k+1][i]))
            for lp,(u,v) in zip(f.loops,((L[i],vv[k]),(L[i+1],vv[k]),(L[i+1],vv[k+1]),(L[i],vv[k+1]))): lp[l].uv=(u/s,v/s)
    return finish(bm,mat,smooth=sm,uv=False)
# ---------- piscinas
sheet('pool',[LAG],.9,lambda p:inside(p,LAG),lambda x,y:depth(x,y)); sheet('pool',[RO,RI],.9,lambda p:inside(p,RO) and not inside(p,RI),lambda x,y:-1.05)
cop=[(0,DK-.03),(.0,DK+.01),(.03,DK+.035),(.34,DK+.035),(.37,DK+.01),(.37,DK-.08)]
strip('pool',LAG,[(0,lambda p:min(DK-.03,depth(p.x,p.y))),(0,DK-.03)][::1],sm=False); strip('coping',LAG,cop); strip('pool',RO,[(0,-1.05),(0,DK-.03)],sm=False); strip('coping',RO,cop); IR=RI[::-1]; strip('pool',IR,[(0,-1.05),(0,DK-.03)],sm=False); strip('coping',IR,cop)
# ---------- chão: deque, jardim interno, gramado com relevo suave
LO,ROo,RIi=off(LAG,.36),off(RO,.36),off(RI,-.36)
DO=resample(smooth([V2(*p) for p in((-24.0,-9.2),(-20,-19),(-8,-26),(8,-27),(24,-23),(31,-10),(33,6),(33,24),(22,31),(4,27),(-10,21),(-24,17),(-31,8),(-27.5,-1.5))],12,True),.8,True)
def hill(x,y):
    d=min(dist((x,y),DO),dist((x,y),ROo)); g=noise.noise(Vector((x*.06,y*.06,3))); return DK-.03+min(1,d/9)*(.35+.55*g)+max(0,math.hypot(x*.9,y)-46)*.05
BX=[V2(-74,-58),V2(66,-58),V2(66,58),V2(-74,58)]; BX=resample(BX,3,True)
sheet('deck',[DO,LO],1.6,lambda p:inside(p,DO) and not inside(p,LO) and not inside(p,ROo),lambda x,y:DK)
sheet('grass',[BX,DO,ROo],2.2,lambda p:not inside(p,DO) and not inside(p,ROo),hill)
sheet('grass',[RIi],1.5,lambda p:inside(p,RIi),lambda x,y:DK-.02+min(1.1,dist((x,y),RIi)*.16)+.12*noise.noise(Vector((x*.4,y*.4,0))))
# caminho ligando deque ao rio e ponte
def bridge(a,b,w,h):
    a,b=Vector(a),Vector(b); d=(b-a); L=d.length; u=d.normalized(); s=Vector((-u.y,u.x,0)); n=int(L/.17); yaw=math.atan2(u.y,u.x)
    zf=lambda t:DK+h*math.sin(math.pi*t)**.9
    for i in range(n): t=(i+.5)/n; p=a+d*t; sl=(zf(min(1,t+.02))-zf(max(0,t-.02)))/(.04*L); box('wood',(p.x,p.y,zf(t)),(.155,w,.05),rot=(0,-math.atan(sl),yaw),bevel=.006,grain=True); 
    for z in(-1,1):
        pts=[a+d*t+s*z*(w/2-.05)+Vector((0,0,zf(t)+.98)) for t in np.linspace(0,1,17)]; pipe('dark',pts,.045,10); pipe('dark',[p-Vector((0,0,.5)) for p in pts],.022,8)
        for t in np.linspace(.02,.98,8): p=a+d*t+s*z*(w/2-.05); box('dark',(p.x,p.y,zf(t)+.5),(.08,.08,1.1),rot=(0,0,yaw),bevel=.01)
        pipe('dark',[a+d*t+s*z*(w/2-.15)+Vector((0,0,zf(t)-.12)) for t in np.linspace(0,1,13)],.09,8)
    BR.append(dict(a=list(a),b=list(b),w=w,h=h))
BR=[]; bridge((-24.4,-17.2,0),(-32.4,-17.2,0),1.9,.62); bridge((-41,-3.9,0),(-41,1.4,0),1.8,.55) if 0 else None
# ---------- rochedo com cascata (norte da lagoa)
def rockb(c,s,seed,mat='rock',sub=4):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1); o=Vector((seed*3.1,seed*7.7,seed))
    for v in bm.verts:
        p=v.co.normalized(); q=p*1.3+o; d=noise.fractal(q,1,2.1,3)*.34; cell=noise.voronoi(q*1.7)[0]; d+=-(cell[1]-cell[0])*.22+.14; r=1+d; p=Vector((p.x*r*s[0],p.y*r*s[1],p.z*r*s[2])); p.z+=.10*s[2]*math.sin(p.z*3.5+noise.noise(q)*2); v.co=p
    finish(bm,mat,c,(0,0,seed*2.3),smooth=True)
FALL=dict(x=-5,y=12.4,w=4.2,z=3.5)
for i,(x,y,z,a,b,c) in enumerate(((-5,16.6,1.0,4.6,3,2.7),(-9.6,14.8,.6,3,2.2,2.6),(-.6,14.9,.5,2.8,2.1,2.4),(-12.8,14.6,.3,2,1.7,1.4),(2.8,14.0,.2,1.9,1.4,1.2),(-7.6,13.1,-.2,1.2,.9,1.1),(-2.3,13.0,-.3,1.2,.9,1.0),(-5,18.6,1.4,6,3,2.6),(-10.6,12.9,-.4,1.0,.8,.8),(.6,12.7,-.4,1.0,.8,.8),(-15.2,14.2,.0,1.1,1,.8),(5.2,14.6,0,1.2,1,.8))): rockb((x,y,z),(a,b,c),i+1)
box('rock',(-5,14.1,1.72),(4.4,3.4,3.5),bevel=.25,seg=2,jit=.12)
for x,y,s,k in((-43,-12,1.3,21),(-37.6,-19.5,1.0,22),(-41.5,-20.5,1.5,23),(14,-14.2,.7,24),(25.5,-2.4,.8,25),(-17,13.6,.9,26),(-26.5,9.5,.8,27),(28,16.5,1.1,28)): rockb((x,y,.25),(s,s*.8,s*.75),k,sub=3)
# ---------- cogumelo d'água e jatos
MUSH=(3.0,-3.0); lathe('white',[(.17,-1.4),(.17,2.4),(.24,2.55),(.2,2.7)],(*MUSH,0),n=24); lathe('red',[(0,3.32),(.5,3.27),(1.05,3.08),(1.45,2.78),(1.55,2.58),(1.5,2.56),(1.35,2.66),(.9,2.78),(.2,2.7)],(*MUSH,0),n=48)
for i in range(9): a=i*2.4; r=.35+.75*((i*37)%10)/10; z=3.30-.36*r*r*.75-.02; lathe('white',[(0,.03),(.09,.02),(.13,-.01)],(MUSH[0]+r*math.cos(a),MUSH[1]+r*math.sin(a),z),rot=(-r*.45*math.sin(a),r*.45*math.cos(a),0),n=16)
# ---------- torre e toboáguas
TW=(27.5,20.5); SL=[]
def tower(cx,cy,H,s=2.6):
    for x in(-1,1):
        for y in(-1,1): box('dark',(cx+x*s,cy+y*s,(H+2.7)/2),(.26,.26,H+2.7),bevel=.02)
    for z in(H*.36,H*.68,H):
        for k in(-1,1): box('dark',(cx+k*s,cy,z-.16),(.12,2*s,.24)); box('dark',(cx,cy+k*s,z-.16),(2*s,.12,.24))
    for k in(-1,1):
        for z0,z1 in((.2,H*.36),(H*.36,H*.68),(H*.68,H-.3)): 
            for q in(-1,1): a,b=Vector((cx+q*s,cy+k*s,z0)),Vector((cx-q*s,cy+k*s,z1)); pipe('dark',[a,b],.045,8)
    n=int((2*s+.5)/.16)
    for i in range(n): box('wood',(cx-s-.25+(i+.5)*.16,cy,H),(.15,2*s+.5,.045),bevel=.006,grain=True)
    # telhado de palha
    bm=bmesh.new(); l=bm.loops.layers.uv.new('UV0'); e=s+1.25; z0=H+2.45; ap=bm.verts.new((0,0,z0+2.5)); N_=40; rg=[]
    for k in range(9): t=k/8; rr=e*(.06+.94*t); zz=z0+2.45*(1-t)**1.12-.0; rg.append([bm.verts.new((rr*math.copysign(abs(math.cos(a))**.72,math.cos(a)),rr*math.copysign(abs(math.sin(a))**.72,math.sin(a)),zz+.05*math.sin(i*2.7+k))) for i,a in enumerate(np.linspace(0,2*math.pi,N_,endpoint=False))])
    rg.append([bm.verts.new((v.co.x*.97,v.co.y*.97,v.co.z-.24-.07*(i%3))) for i,v in enumerate(rg[-1])]); rg.append([bm.verts.new((v.co.x*.3,v.co.y*.3,z0+1.6)) for v in rg[8]])
    for k in range(len(rg)-1):
        for i in range(N_):
            f=bm.faces.new((rg[k][i],rg[k+1][i],rg[k+1][(i+1)%N_],rg[k][(i+1)%N_]))
            for lp,(u,v) in zip(f.loops,((i,k),(i,k+1),(i+1,k+1),(i+1,k))): lp[l].uv=(u/N_*e*6.5/1.4,1-v*.52/1.4)
    for i in range(N_): f=bm.faces.new((ap,rg[0][i],rg[0][(i+1)%N_])); 
    finish(bm,'thatch',(cx,cy,0),smooth=True,uv=False)
def rail(P,h=1.0):
    pipe('dark',[Vector(p)+Vector((0,0,h)) for p in P],.04,8); pipe('dark',[Vector(p)+Vector((0,0,h*.55)) for p in P],.022,8)
    for a,b in zip(P,P[1:]):
        a,b=Vector(a),Vector(b); n=max(1,round((b-a).length/1.3))
        for i in range(n+1): p=a.lerp(b,i/n); box('dark',(p.x,p.y,p.z+h/2),(.07,.07,h),bevel=.008)
HT=9.4; tower(*TW,HT)
# escada em lances atrás da torre (lado leste)
STAIR=[]; x0,y0=TW[0]+3.6,TW[1]-2.6; z=DK; k=0; H_=(HT-DK)/4
for k in range(4):
    a=Vector((x0+(k%2)*1.45,y0 if k%2==0 else y0+5.6,z)); b=Vector((x0+(k%2)*1.45,y0+5.6 if k%2==0 else y0,z+H_)); n=13; STAIR.append(dict(a=list(a),b=list(b)))
    for i in range(n): p=a.lerp(b,(i+.5)/n); box('wood',(p.x,p.y,p.z+H_/n/2-.03),(1.3,.44,.05),bevel=.008,grain=True)
    for s in(-.62,.62): pipe('dark',[a+Vector((s,0,-.05)),b+Vector((s,0,-.05))],.07,8); rail([a+Vector((s,0,0)),b+Vector((s,0,0))])
    y=b.y+(.75 if k%2==0 else -.75); lx=x0+.72; box('wood',(lx,y,b.z-.02),(2.9,1.4,.06),bevel=.01,grain=True); [box('dark',(lx+q,y+w,b.z/2),(.14,.14,b.z),bevel=.012) for q in(-1.35,1.35) for w in(-.6,.6)]; z=b.z
box('wood',(TW[0]+3.25,y0-.75,HT-.02),(1.2,1.4,.06),bevel=.01,grain=True)
s=2.72; c=TW; rail([(c[0]+s,c[1]-s+1.6,HT),(c[0]+s,c[1]+s,HT),(c[0]-s,c[1]+s,HT)]); rail([(c[0]-s,c[1]-.6,HT),(c[0]-s,c[1]+.5,HT)]); rail([(c[0]-s,c[1]-s,HT),(c[0]-1.0,c[1]-s,HT)]); rail([(c[0]+.7,c[1]-s,HT),(c[0]+s,c[1]-s,HT)])
def slide(name,ctrl,r,mat,closed=False,mat2=None,lanes=1):
    P=resample(smooth(ctrl,14),.35); n=len(P); T=[(P[min(n-1,i+1)]-P[max(0,i-1)]).normalized() for i in range(n)]; U=[]; B=[]
    cur=[(T[min(n-1,i+3)]-T[max(0,i-3)]) for i in range(n)]
    for i in range(n): s_=T[i].cross(Vector((0,0,1))).normalized(); u=s_.cross(T[i]); bank=max(-.75,min(.75,cur[i].dot(s_)*1.15)); U.append((u*math.cos(bank)+s_*math.sin(bank)).normalized()); 
    for _ in range(6): U=[((U[max(0,i-1)]+U[i]+U[min(n-1,i+1)])/3).normalized() for i in range(n)]
    B=[T[i].cross(U[i]).normalized() for i in range(n)]
    if lanes>1:
        w=lanes*.72; pr=[(-w/2-.06,.34),(-w/2,.34)]
        for q in range(lanes):
            c0=-w/2+(q+.5)*.72; pr+=[(c0-.30,.05),(c0-.2,0),(c0+.2,0),(c0+.30,.05)]+([(c0+.36,.24)] if q<lanes-1 else [])
        pr+=[(w/2,.34),(w/2+.06,.34)]; cyc=False
    elif closed: pr=[(r*math.sin(a),r-r*math.cos(a)) for a in np.linspace(0,2*math.pi,29)[:-1]]; cyc=True
    else: pr=[(r*1.02*math.sin(a),r-r*math.cos(a)) for a in np.linspace(-1.75,1.75,19)]; pr=[(pr[0][0]-.07,pr[0][1]-.01)]+pr+[(pr[-1][0]+.07,pr[-1][1]-.01)]; cyc=False
    for shell in range(1 if closed else 2):
        bm=bmesh.new(); l=bm.loops.layers.uv.new('UV0'); q=[(a,b-(.03 if shell else 0)) for a,b in pr]; rg=[[bm.verts.new(P[i]+B[i]*a+U[i]*b) for a,b in q] for i in range(n)]; m=len(q)
        for i in range(n-1):
            for j in range(m if cyc else m-1):
                f=(rg[i][j],rg[i][(j+1)%m],rg[i+1][(j+1)%m],rg[i+1][j]); f=bm.faces.new(f if not shell else f[::-1])
                for lp in f.loops: lp[l].uv=(j/m,i*.35)
        bm.normal_update(); bm.faces.ensure_lookup_table()
        if closed: f=bm.faces[0]; c_=P[0]+U[0]*r; (f.normal.dot(f.calc_center_median()-c_)<0) and bmesh.ops.reverse_faces(bm,faces=bm.faces)
        else:
            f=bm.faces[(m-1)//2]; up=U[0].dot(f.normal)>0
            if up==bool(shell): bmesh.ops.reverse_faces(bm,faces=bm.faces)
        finish(bm,mat if not shell else (mat2 or mat),smooth=True,uv=False)
    # flanges e pilares
    st=int(2.45/.35)
    for i in range(st,n-2,st):
        if closed: rq=[(a*1.055,(b-r)*1.055+r) for a,b in pr]; rq2=[(a*1.0,b) for a,b in pr]
        else: rq=[(a*1.03,b-.075) for a,b in pr]; rq2=[(a,b-.012) for a,b in pr]
        bm=bmesh.new(); bm.loops.layers.uv.new('UV0'); A=[[bm.verts.new(P[i]+T[i]*t+B[i]*a+U[i]*b) for a,b in Q] for t,Q in((-.05,rq2),(-.05,rq),(.05,rq),(.05,rq2))]; m=len(rq)
        for k in range(3):
            for j in range(m if cyc else m-1): bm.faces.new((A[k][j],A[k+1][j],A[k+1][(j+1)%m],A[k][(j+1)%m]))
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces); finish(bm,mat2 or mat,uv=False)
    for i in range(int(3.2/.35),n-int(2.5/.35),int(5.2/.35)):
        p=P[i]-U[i]*.1; 
        if p.z<.9 or any(abs(p.x-TW[0])<3.4 and abs(p.y-TW[1])<3.4 for _ in(0,)): continue
        sd=B[i] if (i//14)%2 else -B[i]; h=Vector((sd.x,sd.y,0)).normalized(); f=p+h*(r*lanes*.55+.75)
        low=any((f.x-q.x)**2+(f.y-q.y)**2<1.1 and q.z<p.z-1 for q in P)
        if low: f=p-h*(r*lanes*.55+.75)
        g=-1.6 if inside((f.x,f.y),LAG) else DK; pipe('steel',[(f.x,f.y,g),(f.x,f.y,p.z+.35)],.10,14); pipe('steel',[(f.x,f.y,p.z-.75),p-Vector((0,0,.02))],.055,10); lathe('steel',[(.24,0),(.24,.03),(.11,.05)],(f.x,f.y,max(g,DK if g>0 else g)),n=16)
    SL.append(dict(name=name,r=r,closed=closed,lanes=lanes,p=[[round(x,3) for x in q] for q in P],u=[[round(x,3) for x in q] for q in U]))
hx,hy=TW; z=HT
slide('azul',[(hx-2.4,hy-1.7,z+.02),(hx-4.2,hy-1.8,z-.12),(hx-7.4,hy-1.2,z-.75),(hx-10.4,hy+1.6,z-1.55),(hx-11.2,hy+5.6,z-2.35),(hx-8.4,hy+8.8,z-3.1),(hx-4.2,hy+8.6,z-3.85),(hx-2.4,hy+5.4,z-4.55),(hx-4.8,hy+2.2,z-5.25),(hx-8.6,hy+1.2,z-5.95),(hx-12.0,hy-.6,z-6.7),(hx-13.2,hy-3.4,z-7.5),(hx-13.0,hy-6.6,z-8.25),(hx-12.6,hy-8.6,.42),(hx-12.4,hy-10.0,.22)],.62,'blue')
slide('amarelo',[(hx-.2,hy-2.4,z+.02),(hx-.2,hy-4.4,z-.18),(hx+1.4,hy-7.4,z-1.0),(hx+5.2,hy-8.8,z-1.9),(hx+8.2,hy-6.2,z-2.8),(hx+7.6,hy-2.4-7.4,z-4.2),(hx+4.0,hy-12.6,z-5.3),(hx-.4,hy-12.4,z-6.3),(hx-3.2,hy-9.6,z-7.2),(hx-5.4,hy-8.9,z-8.2),(hx-7.4,hy-9.2,.45),(hx-8.6,hy-9.6,.25)],.66,'yellow',closed=True,mat2='orange')
# escorregador largo de 4 raias, na torre baixa
T2=(27.2,-1.0-4.2); H2=5.6; c=T2
for x in(-1.7,1.7):
    for y in(-1.8,1.8): box('dark',(c[0]+x,c[1]+y,(H2+1)/2),(.22,.22,H2+1.0),bevel=.02)
for i in range(22): box('wood',(c[0]-1.75+i*.166,c[1],H2),(.155,3.9,.045),bevel=.006,grain=True)
rail([(c[0]-1.75,c[1]+1.85,H2),(c[0]+1.75,c[1]+1.85,H2),(c[0]+1.75,c[1]+.8,H2)]); rail([(c[0]+1.75,c[1]-.8,H2),(c[0]+1.75,c[1]-1.85,H2),(c[0]-1.75,c[1]-1.85,H2)])
a,b=Vector((c[0]+9.3,c[1],DK)),Vector((c[0]+1.9,c[1],H2)); STAIR.append(dict(a=list(a),b=list(b)))
for i in range(28): p=a.lerp(b,(i+.5)/28); box('wood',(p.x,p.y,p.z+.07),(.29,1.4,.05),bevel=.008,grain=True)
for s in(-.68,.68): pipe('dark',[a+Vector((0,s,-.05)),b+Vector((0,s,-.05))],.075,8); rail([a+Vector((0,s,0)),b+Vector((0,s,0))]); [box('dark',(a.lerp(b,t).x,a.y+s,a.lerp(b,t).z/2),(.13,.13,a.lerp(b,t).z),bevel=.01) for t in(.35,.7)]
slide('raias',[(c[0]-1.5,c[1],H2+.03),(c[0]-2.5,c[1],H2-.05),(c[0]-4.2,c[1],H2-1.35),(c[0]-5.6,c[1],H2-2.1),(c[0]-7.2,c[1],H2-3.35),(c[0]-8.6,c[1],H2-4.0),(c[0]-10.2,c[1],.55),(c[0]-11.4,c[1],.16),(c[0]-13.2,c[1],.06)],.5,'green',mat2='blue',lanes=4)
# ---------- quiosque de palha com bar
def kiosk(cx,cy,r,h):
    for i in range(8): a=i*math.pi/4+.39; box('dark',(cx+math.cos(a)*r*.82,cy+math.sin(a)*r*.82,h/2),(.2,.2,h),rot=(0,0,a),bevel=.03)
    bm=bmesh.new(); l=bm.loops.layers.uv.new('UV0'); n=64; rg=[]
    for k in range(12): t=k/11; rr=r*1.25*(.03+.97*t); zz=h-.25+2.9*(1-t)**1.2; rg.append([bm.verts.new((rr*math.cos(a)*(1+.012*math.sin(i*5.1+k)),rr*math.sin(a)*(1+.012*math.sin(i*3.7)),zz+.04*math.sin(i*2.3+k*1.9))) for i,a in enumerate(np.linspace(0,2*math.pi,n,endpoint=False))])
    rg.append([bm.verts.new((v.co.x*.985,v.co.y*.985,v.co.z-.26-.09*((i*7)%4)/3)) for i,v in enumerate(rg[-1])]); rg.append([bm.verts.new((v.co.x*.35,v.co.y*.35,h+1.35)) for v in rg[11]])
    for k in range(len(rg)-1):
        for i in range(n):
            f=bm.faces.new((rg[k][i],rg[k+1][i],rg[k+1][(i+1)%n],rg[k][(i+1)%n]))
            for lp,(u,v) in zip(f.loops,((i,k),(i,k+1),(i+1,k+1),(i+1,k))): lp[l].uv=(u/n*r*6.28/1.4,1-v*.5/1.4)
    finish(bm,'thatch',(cx,cy,0),smooth=True,uv=False)
    for i in range(20):   # balcão
        a=i/20*2*math.pi
        if 4<=i<=5: continue
        a2=a+math.pi/20; q=r*.52; box('wood',(cx+math.cos(a2)*q,cy+math.sin(a2)*q,.62),(.10,q*.325,1.0),rot=(0,0,a2),bevel=.01,grain=True); box('dark',(cx+math.cos(a2)*(q+.06),cy+math.sin(a2)*(q+.06),1.15),(.5,q*.36,.06),rot=(0,0,a2),bevel=.012,grain=True)
        if i%2==0:
            b=(cx+math.cos(a2)*(q+.85),cy+math.sin(a2)*(q+.85)); lathe('wood',[(0,.80),(.17,.80),(.18,.76),(.15,.73),(0,.73)],(*b,DK),n=20); [pipe('dark',[(b[0]+math.cos(w)*.1,b[1]+math.sin(w)*.1,DK+.74),(b[0]+math.cos(w)*.19,b[1]+math.sin(w)*.19,DK)],.016,8) for w in(.5,2.07,3.64,5.2)]
    lathe('dark',[(.16,0),(.14,h+2.2),(0,h+2.2)],(cx,cy,0),n=14); lathe('wood',[(.95,1.5),(.95,1.54),(.16,1.54)],(cx,cy,DK),n=28); lathe('wood',[(.75,1.95),(.75,1.99),(.16,1.99)],(cx,cy,DK),n=28)
    for i in range(26): a=i*.483; q=.62+.2*(i%2); c_=('green','orange','glass','red','yellow')[i%5]; lathe(c_,[(0,0),(.035,0),(.037,.17),(.013,.23),(.013,.30),(0,.30)],(cx+math.cos(a)*(q-.18*(i%3==0)),cy+math.sin(a)*(q-.18*(i%3==0)),DK+(1.54 if i%3 else 1.99)),n=12)
KI=(-14.5,-16.6); kiosk(*KI,3.6,2.75)
# muro baixo, guarda-corpo do salva-vidas
def guard(x,y,yaw):
    j=len(OBJ); M=Matrix.Translation((x,y,DK))@Matrix.Rotation(yaw,4,'Z')
    for a in(-.55,.55): pipe('white',[(a,-.6,0),(a*.8,-.35,1.9)],.045,10); pipe('white',[(a,.75,0),(a*.8,.35,1.9)],.045,10); [pipe('white',[(-.75*(1-k*.05),.72-k*.09,.35+k*.4),(.75*(1-k*.05),.72-k*.09,.35+k*.4)],.025,8) for k in range(4)] if a>0 else None
    box('red',(0,0,1.92),(1.05,.8,.06),bevel=.015); box('red',(0,.38,2.4),(1.0,.06,.8),rot=(-.15,0,0),bevel=.015); [box('white',(q,0,2.2),(.07,.75,.05),bevel=.01) for q in(-.5,.5)]
    lathe('red',[(0,1.32),(.25,1.25),(.9,.98),(.95,.93),(.9,.94),(0,1.26)],(0,.1,2.75),n=8); pipe('white',[(0,.42,1.9),(0,.12,4.05)],.025,8); lathe('red',[(.36,-.055),(.42,-.03),(.42,.03),(.36,.055),(.29,.03),(.29,-.03),(.36,-.055)],(0,-.52,1.25),rot=(math.pi/2-.12,0,0),n=32)
    for o in OBJ[j:]: o.matrix_world=M@o.matrix_world
guard(1.5,-13.6,math.pi); guard(-27.0,4.2,math.pi/2*3) if 0 else None
# ---------- instâncias (posições para o jogo): espreguiçadeiras, guarda-sóis, vegetação
INS={k:[] for k in('lounger','umbrella','palm','banana','bush','grass','tree','towel')}
def put(k,x,y,yaw=0,s=1,z=None,**q): INS[k].append([round(v,3) for v in(x,y,z if z is not None else DK if inside((x,y),DO) else hill(x,y),yaw,s)]+list(q.values()))
def free(x,y,m): return not inside((x,y),LAG) and dist((x,y),LAG)>m and (not inside((x,y),ROo) or inside((x,y),RIi)) and math.hypot(x-KI[0],y-KI[1])>4.6+m and math.hypot(x-hx-1,y-hy)>6.5 and not(abs(y-T2[1])<2.2 and x>12) and not(abs(y+17.2)<1.8 and -36<x<-20) and all(math.hypot(x-r[0],y-r[1])>r[2]+m*.5 for r in((-5,17,6),(-9.6,14.8,3),(-.6,14.9,3)))
for i in range(9):   # fileiras voltadas para a água
    a=-6.2+i*3.15; 
    if abs(a-1.5)<1.4: continue
    for q in(-.62,.62): put('lounger',a+q,-16.0-.10*abs(i-4),math.pi+R(-.07,.07),1)
    put('umbrella',a,-17.0,R(0,6),1,c=i%4)
for i in range(6):
    a=8.5+i*2.9; put('umbrella',a-3.2,21.3+.2*i,R(0,6),1,c=(i+1)%4) if i<4 else 0
    if i<4: [put('lounger',a-3.2+q,20.2+.2*i,R(-.07,.07),1) for q in(-.62,.62)]
for i in range(5): y=-1+i*3.1-1.2*0; x=-27.6-.22*(i-2)**2; put('umbrella',x-.9,y+4.4,R(0,6),1,c=(i+2)%4); [put('lounger',x,y+4.4+q,-math.pi/2+R(-.06,.06),1) for q in(-.62,.62)]
N0=0
for x,y,s in((-25.6,-10.6,1),(-19,-14.6,.9),(-8.5,-19.8,1.08),(3,-20.6,1.0),(13.6,-21,.94),(21.6,-15.6,1.1),(27.6,-12.6,.95),(31.4,-1,1.05),(-14.6,17.4,1.1),(1.6,18.6,.92),(6.4,16.4,1.05),(-20,14.6,.96),(-28.5,-1.8,1.02),(-40,-12.5,1.12),(-37.5,-16.2,.9),(-43.5,-17,1.0),(-39.5,-21.5,.95),(-45,-10,.88),(-30,14,1.05),(35.5,12,1.1),(36,27,1),(18,33,1.05),(2,31,.95),(-14,25,1.1),(-55,-22,1),(-56,-6,.96),(-44,3,1.04),(-36,3,.9),(-30,-31,1.08),(-16,-29,.95),(4,-31,1.02),(20,-29,1.1),(33,-22,.92),(39,-6,1.06)): put('palm',x,y,R(0,6.28),s*R(.95,1.06))
random.seed(5); T_=0
while len(INS['bush'])<300 and T_<9000:
    T_+=1; x,y=R(-60,50),R(-46,46); e=min(dist((x,y),DO),dist((x,y),ROo),dist((x,y),RIi))
    if (not inside((x,y),DO)) and free(x,y,1.0) and (.6<e<3.4 or (math.hypot(x*.9,y)>43 and random.random()<.25)): put('bush' if random.random()<.72 else 'banana',x,y,R(0,6.28),R(.75,1.35))
for x,y in((-12.5,17),(-7.4,19.4),(-1.5,18.6),(-14.6,15.6),(4.2,15.8),(-3.2,20.8),(-10,18.8)): put('banana',x,y,R(0,6),R(.9,1.25),z=.5); put('bush',x+.9,y+.4,R(0,6),R(.8,1.2),z=.4)
T_=0
while len(INS['tree'])<170 and T_<9000:
    T_+=1; a=R(0,6.283); r=R(47,68); x,y=r*math.cos(a)*1.05-4,r*math.sin(a)*.86
    if abs(x+4)<69 and abs(y)<57 and all((x-t[0])**2+(y-t[1])**2>9 for t in INS['tree']) and not(x>0 and y<-20 and abs(math.atan2(y,x)+1.0)<.42): put('tree',x,y,R(0,6),R(.8,1.5))
T_=0
while len(INS['grass'])<2600 and T_<40000:
    T_+=1; x,y=R(-58,46),R(-40,42)
    if not inside((x,y),DO) and (not inside((x,y),ROo) or inside((x,y),RIi)): put('grass',x,y,R(0,6),R(.6,1.3))
for k in('bush','banana','grass','palm','tree'):
    for q in INS[k]:
        if inside(q,RIi): q[2]=round(DK-.02+min(1.1,dist(q,RIi)*.16),3)
print({k:len(v) for k,v in INS.items()},flush=True)
# ---------- junta, UV do lightmap
exec(open(os.path.dirname(os.path.abspath(__file__))+'/join.py').read())
