import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from glb import *
import base64
def q2m(q): x,y,z,w=q/np.linalg.norm(q); return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def m2q(m):
    t=np.trace(m)
    if t>0: s=np.sqrt(t+1)*2; q=[(m[2,1]-m[1,2])/s,(m[0,2]-m[2,0])/s,(m[1,0]-m[0,1])/s,s/4]
    else:
        i=int(np.argmax(np.diag(m))); a,b=(i+1)%3,(i+2)%3; s=np.sqrt(max(1e-12,1+m[i,i]-m[a,a]-m[b,b]))*2; q=[0]*4; q[i]=s/4; q[a]=(m[a,i]+m[i,a])/s; q[b]=(m[b,i]+m[i,b])/s; q[3]=(m[b,a]-m[a,b])/s
    q=np.array(q); return q/np.linalg.norm(q)
def orth(m): u,_,v=np.linalg.svd(m); r=u@v; return r if np.linalg.det(r)>0 else -r
def nrm(v): return v/np.linalg.norm(v)
def frame(d,f): y=-nrm(d); z=f-y*(f@y); z=nrm(z); return np.stack([np.cross(y,z),y,z],1)
class Src:
    def __init__(s,f,m,weapon):
        s.j,s.B=load(f); s.N=s.j['nodes']; s.par={c:i for i,n in enumerate(s.N) for c in n.get('children',[])}; s.m=m
        sk=s.j['skins'][0]; ib=acc(s.j,s.B,sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1).astype(float); s.nm={}
        for k,i in enumerate(sk['joints']): s.nm[s.N[i]['name']]=(i,ib[k],np.linalg.inv(ib[k]))
        P=lambda n:s.nm[n][2][:3,3]; s.P=P; H=m; L=lambda b:s.nm[b]
        left=nrm(P(H['thighL'])-P(H['thighR'])); up=nrm(P(H['head'])-(P(H['thighL'])+P(H['thighR']))/2); up=nrm(up-left*(up@left)); fw=np.cross(left,up); s.fr={}
        for b in('hips','spine','chest','neck','head','clavL','clavR'): s.fr[b]=np.stack([left,up,fw],1)
        for a in'LR':
            ua,fa,ha=P(H['uarm'+a]),P(H['farm'+a]),P(H['hand'+a]); s.fr['uarm'+a]=frame(fa-ua,fw); s.fr['farm'+a]=frame(ha-fa,fw); s.fr['hand'+a]=s.fr['farm'+a]
            th,sh,ft=P(H['thigh'+a]),P(H['shin'+a]),P(H['foot'+a]); s.fr['thigh'+a]=frame(sh-th,fw); s.fr['shin'+a]=frame(ft-sh,fw); s.fr['foot'+a]=s.fr['toe'+a]=np.stack([left,up,fw],1)
        if weapon:
            w=weapon; R_=orth(s.nm[w][2][:3,:3]); k_=R_.T@fw; i_=int(np.argmax(abs(k_))); d=R_[:,i_]*np.sign(k_[i_]); s.fr['sword']=frame(d,nrm(P(H['handR'])-P(H['farmR']))); s.m=dict(m,sword=w); s.wd=(d@left,d@up,d@fw)
        s.hipH=None
    def loc(s,i,ov):
        n=s.N[i]; t=ov.get((i,'translation'),n.get('translation',[0,0,0])); r=ov.get((i,'rotation'),n.get('rotation',[0,0,0,1])); c=ov.get((i,'scale'),n.get('scale',[1,1,1]))
        M=np.eye(4); M[:3,:3]=q2m(np.array(r,float))*np.array(c); M[:3,3]=t
        return np.array(n['matrix']).reshape(4,4).T if 'matrix' in n else M
    def world(s,i,ov,ca):
        if i in ca: return ca[i]
        M=s.loc(i,ov); p=s.par.get(i); ca[i]=s.world(p,ov,ca)@M if p is not None else M; return ca[i]
    def clip(s,name,fps=30):
        a=[a for a in s.j['animations'] if a['name']==name][0]; ch=[]; dur=0
        for c in a['channels']:
            sm=a['samplers'][c['sampler']]; t=acc(s.j,s.B,sm['input']).ravel(); v=acc(s.j,s.B,sm['output']).astype(float)
            if sm.get('interpolation')=='CUBICSPLINE': v=v[1::3]
            ch.append((c['target']['node'],c['target']['path'],t,v,sm.get('interpolation'))); dur=max(dur,t[-1])
        n=int(round(dur*fps))+1; out=[]
        for k in range(n):
            tt=min(k/fps,dur); ov={}
            for nd,pa,t,v,ip in ch:
                i=np.clip(np.searchsorted(t,tt)-1,0,len(t)-2) if len(t)>1 else 0
                if len(t)==1 or ip=='STEP': ov[(nd,pa)]=v[min(i+(len(t)>1 and tt>=t[min(i+1,len(t)-1)]),len(v)-1)]; continue
                f=np.clip((tt-t[i])/(t[i+1]-t[i]+1e-9),0,1); A,B_=v[i],v[i+1]
                if pa=='rotation' and A@B_<0: B_=-B_
                ov[(nd,pa)]=A+(B_-A)*f
            ca={}; G={}; Pw={}
            for b,nm in s.m.items():
                i,ib,_=s.nm[nm]; Mw=s.world(i,ov,ca); G[b]=orth((Mw@ib)[:3,:3])@s.fr[b]; Pw[b]=Mw[:3,3]
            out.append((G,Pw))
        return dur,out
# alvo
OR=['hips','spine','chest','neck','head','clavR','uarmR','farmR','handR','clavL','uarmL','farmL','handL','thighR','shinR','footR','toeR','thighL','shinL','footL','toeL','sword']
PA=dict(spine='hips',chest='spine',neck='chest',head='neck',clavR='chest',uarmR='clavR',farmR='uarmR',handR='farmR',clavL='chest',uarmL='clavL',farmL='uarmL',handL='farmL',thighR='hips',shinR='thighR',footR='shinR',toeR='footR',thighL='hips',shinL='thighL',footL='shinL',toeL='footL',sword='handR')
LEN=dict(thigh=.19,shin=.232,foot=.075)
def footy(G,a): 
    d=np.array([0,-1,0]); k=G['thigh'+a]@d*LEN['thigh']+G['shin'+a]@d*LEN['shin']; f=G['foot'+a]; return min((k+f@np.array([0,-.075,.085]))[1],(k+f@np.array([0,-.075,-.045]))[1])
def bake(s,name,loop,crop=None,speed=1,ground=True,flat=True):
    dur,fr=s.clip(name); 
    if crop: fr=fr[int(crop[0]*30):int(crop[1]*30)+1]; dur=(len(fr)-1)/30
    P0=fr[0][1]['hips']; H=np.linalg.norm(s.P(s.m['thighL'])-s.P(s.m['footL'])); 
    ws=1; fa=[]; Q=[];hp=[]
    # escala mundo
    G0,Pw0=s.clip(name)[1][0]; ll=np.linalg.norm(Pw0['thighL']-Pw0['shinL'])+np.linalg.norm(Pw0['shinL']-Pw0['footL'])
    for G,Pw in fr:
        if 'neck' not in G: q=(m2q(G['chest']),m2q(G['head'])); a,b=q; b=-b if a@b<0 else b; G['neck']=q2m(a+b)
        for a in'LR':
            G.setdefault('clav'+a,G['chest']); G.setdefault('toe'+a,G['foot'+a])
        q=[]
        for b in OR:
            m=G.get(b); 
            if b=='sword' and m is None: m=G['handR']@frame(np.array([0,-.25,1.]),np.array([0,-1.,0]))
            G[b]=m; p=PA.get(b); q.append(m2q(m if p is None else G[p].T@m))
        Q.append(q); sf=min(Pw['footL'][1],Pw['footR'][1]); d=(Pw['hips']-P0)/ll*(LEN['thigh']+LEN['shin']); fy=min(footy(G,'L'),footy(G,'R'))
        hp.append([d[0],d[1],d[2],-fy])
    Q=np.array(Q); hp=np.array(hp)
    for k in range(1,len(Q)):
        s_=np.sum(Q[k]*Q[k-1],1)<0; Q[k][s_]*=-1
    return dict(dur=round(float(dur),4),n=len(Q),loop=loop,q=base64.b64encode(np.round(Q*32767).astype('<i2').tobytes()).decode(),hip=[[round(float(v),4) for v in r] for r in hp])
if __name__=='__main__':
    WM=dict(hips='Hips',spine='Abdomen',chest='Torso',neck='Neck',head='Head')
    for a in'LR': WM.update({'clav'+a:'Shoulder.'+a,'uarm'+a:'UpperArm.'+a,'farm'+a:'LowerArm.'+a,'hand'+a:('Fist.' )+a,'thigh'+a:'UpperLeg.'+a,'shin'+a:'LowerLeg.'+a,'foot'+a:'Foot.'+a})
    KM=dict(hips='hips',spine='spine',chest='chest',head='head')
    for a in'LR': l=a.lower(); KM.update({'uarm'+a:'upperarm.'+l,'farm'+a:'lowerarm.'+l,'hand'+a:'hand.'+l,'thigh'+a:'upperleg.'+l,'shin'+a:'lowerleg.'+l,'foot'+a:'foot.'+l,'toe'+a:'toes.'+l})
    NM=dict(WM); 
    for a in'LR': NM['hand'+a]='Palm.'+a
    w=Src('pk/q/rpgcharacters__Warrior.glb',WM,'Weapon.R'); k=Src('pk/waica/package/assets/knight.glb',KM,'handslot.r'); n=Src('pk/q/knightcharacter__KnightCharacter.glb',NM,None); s=Src('pk/waica/package/assets/skeleton-warrior.glb',KM,'handslot.r')
    print('arma warrior (esq,cima,frente)',np.round(w.wd,2),'kaykit',np.round(k.wd,2))
    cl={}
    for S,pre,L in((w,'w_',[('Idle_Weapon',1),('Idle_Attacking',1),('Idle',1),('Run_Weapon',1),('Run',1),('Walk',1),('Sword_Attack',0),('Sword_AttackFast',0),('Roll',0),('RecieveHit',0),('RecieveHit_2',0),('Death',0),('PickUp',0)]),(k,'k_',[('Idle',1),('Walking_A',1),('Running_A',1),('Jump_Start',0),('Jump_Idle',1),('1H_Melee_Attack_Chop',0),('Dodge_Forward',0),('Death_A',0)]),(n,'n_',[('Jump',0),('Roll_sword',0),('Run_swordRight',1),('swordAttackJump',0),('Walking',1),('Idle_swordRight',1)]),(s,'s_',[('2H_Melee_Idle',1),('Hit_A',0)])):
        for nm,lo in L: cl[pre+nm]=bake(S,nm,lo)
    json.dump({'bones':OR,'parent':PA,'clips':cl},open('work/clips.json','w'),separators=(',',':')); import os; print(len(cl),os.path.getsize('work/clips.json'))
