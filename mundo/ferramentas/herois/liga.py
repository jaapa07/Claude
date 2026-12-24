import sys,json,base64,os
from base import *
from collections import Counter
from PIL import Image
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
u_=lambda v:np.asarray(v,float)/(np.linalg.norm(v)+1e-12)
CFG=json.loads('{}')
exec(open('cfg.py').read())
def faz(m):
    C=CFG[m];s=M(C['src'],C.get('rot',0));lb=np.load(C['src']+'/lb.npy');P,Nn,UV,I,F,c=s.P,s.Nn,s.UV,s.I,s.F,s.c;nome={v:k for k,v in N.items()};H=C['alt'];J={k:np.array(v,float) for k,v in C['J'].items()}
    # o que ficou no braço mas está longe do osso volta para a região vizinha
    viz_=defaultdict(set)
    for L in s.E.values():
        for i in range(len(L)-1): viz_[L[i]].add(L[i+1]);viz_[L[i+1]].add(L[i])
    for l in 'DE':
        S_1,E_1,H_1=J['om'+l],J['co'+l],J['mao'+l];H_2=H_1+u_(H_1-E_1)*.05;seg=lambda a,b:np.linalg.norm(c-(a+np.clip(((c-a)@(b-a))/((b-a)@(b-a)),0,1)[:,None]*(b-a)),axis=1);d=np.minimum(seg(S_1,E_1),seg(E_1,H_2));fora=set(np.where((lb==N['b'+l])&(d>C.get('braco',{}).get(l,.055)))[0]);n0_=len(fora)
        while fora:
            muda={t_:Counter(lb[q] for q in viz_[t_] if q not in fora and lb[q]!=N['b'+l] and lb[q]!=N['arma']).most_common(1) for t_ in fora};muda={k:v[0][0] for k,v in muda.items() if v}
            if not muda: break
            for k,v in muda.items(): lb[k]=v;fora.discard(k)
        print('  braço',l,'soltou',n0_-len(fora))
    viva=lb!=N['frag'];cx,cz=J['bacia'][0],J['bacia'][2]
    saias={'saiaD','saiaE','saiaT'}
    def pode(a,b,p):
        a,b=sorted((a,b));q={a,b};y=p[1]
        if 'corpo' in q:
            o=(q-{'corpo'}).pop()
            if o in('bD','bE'): S=J['omD' if o=='bD' else 'omE'];return y>S[1]-C.get('axila',.12) and np.linalg.norm(p-S)<.135
            if o in('pD','pE'): return y>J['quE'][1]-.05
            if o=='capa': return y>C.get('capaY',.68)
            if o=='cabelo': return y>C.get('cabY',.84) or C.get('tranca')
            if o in saias: return True
        if q<=saias: return True
        if 'capa' in q and q&saias: return bool(C.get('saiacapa')) and y<.35
        if q=={'capa','cabelo'}: return False
        return False
    par={}
    def f(a):
        while par[a]!=a: par[a]=par[par[a]];a=par[a]
        return a
    for t in np.where(viva)[0]:
        for v in F[t]: par[(t,v)]=(t,v)
    cnt=Counter()
    for (a,b),L in s.E.items():
        for i in range(len(L)-1):
            t,q=L[i],L[i+1]
            if not(viva[t] and viva[q]): continue
            if lb[t]==lb[q] or pode(nome[lb[t]],nome[lb[q]],(c[t]+c[q])/2):
                for v in(a,b): par[f((t,v))]=f((q,v))
            else: cnt['/'.join(sorted((nome[lb[t]],nome[lb[q]])))]+=1
    sid={};S_=lambda t,v:sid.setdefault(f((t,v)),len(sid));FS=-np.ones((len(F),3),int)
    for t in np.where(viva)[0]: FS[t]=[S_(t,v) for v in F[t]]
    ns=len(sid);sp=np.zeros((ns,3));s2v={};s2l={}
    # etiqueta do setor: a que mais aparece nele
    vot=defaultdict(Counter)
    for t in np.where(viva)[0]:
        for k in range(3): sp[FS[t,k]]=P[I[t,k]];s2v[FS[t,k]]=I[t,k];vot[FS[t,k]][lb[t]]+=1
    s2l={i:v.most_common(1)[0][0] for i,v in vot.items()}
    print(m,'cortes',dict(cnt),'setores',ns)
    ec=Counter()
    for t in np.where(viva)[0]:
        for k in range(3): ec[(FS[t,k],FS[t,(k+1)%3])]+=1
    nxt=defaultdict(list)
    for a,b in ec:
        if (b,a) not in ec: nxt[b].append(a)
    lacos=[]
    for b0 in list(nxt):
        while nxt[b0]:
            L=[b0];a=nxt[b0].pop();g=0
            while a!=b0 and nxt.get(a) and g<4000: L.append(a);a=nxt[a].pop();g+=1
            if a==b0 and len(L)>2: lacos.append(L)
            elif a!=b0: break
    tinge={}
    for reg,(regra,alvo) in C.get('tinge',{}).items():
        k=s.K[I].mean(1).astype(float) if s.K.shape[0]==len(P) else s.K.astype(float);R_,G_,B_=k.T;X_,Y_,Z_=c.T;m_=(lb==N[reg])&eval(regra);v_=np.where(np.isin(np.arange(len(P)),np.unique(I[(lb==N[reg])&~m_])))[0];u0=UV[v_[np.argmin(abs(s.K[v_].astype(float)-np.array(alvo)).sum(1))]]
        for t_ in np.where(m_)[0]: tinge[t_]=u0
        print('  tinge',reg,int(m_.sum()))
    vid={};vo=[];vs=[]
    def Vf(o,q):
        if (o,q) not in vid: vid[(o,q)]=len(vo);vo.append(o);vs.append(q)
        return vid[(o,q)]
    tuv={}
    def Vt(t,k):
        if t not in tinge: return Vf(I[t,k],FS[t,k])
        i=Vf((I[t,k],'t'),FS[t,k]);vo[i]=I[t,k];tuv[i]=tinge[t];return i
    tri=[[Vt(t,k) for k in range(3)] for t in np.where(viva)[0]];tl=[lb[t] for t in np.where(viva)[0]]
    extra=[];solto_=[];nbase=len(vo)
    for L in lacos:
        q=np.array([sp[i] for i in L]);n0=np.zeros(3)
        for i in range(len(L)): n0+=np.cross(q[i]-q.mean(0),q[(i+1)%len(L)]-q.mean(0))
        n0=u_(n0);cc_=np.array([s.K[s2v[i]] for i in L],float);cc_=cc_ if nome[s2l[L[0]]]!='cabelo' else cc_*np.where(cc_.sum(1,keepdims=True)<np.percentile(cc_.sum(1),60),9,1);uv0=UV[s2v[L[int(np.argmin(abs(cc_-np.median(cc_,0)).sum(1)))]]];alvo_=C.get('tampacor',{}).get(nome[s2l[L[0]]])
        if alvo_: v_=np.unique(I[lb==s2l[L[0]]]);uv0=UV[v_[np.argmin(abs(s.K[v_].astype(float)-np.array(alvo_)).sum(1))]]
        lim=C.get('tampa',{}).get(nome[s2l[L[0]]],C.get('lasca',.034));base=nbase+len(extra);extra+=[(L[i],uv0,u_(n0+1.2*Nn[s2v[L[i]]]) if alvo_ else n0,sp[L[i]]) for i in range(len(L))];solto_+=[bool(alvo_)]*len(L)
        # fecha pela menor diagonal; triângulo comprido vira lasca, então fica aberto (o material mostra o avesso)
        R=list(range(len(L)))
        while len(R)>2:
            m_=len(R);dg=[np.linalg.norm(q[R[i-1]]-q[R[(i+1)%m_]]) for i in range(m_)];i=int(np.argmin(dg));a_,b_,c_=R[i-1],R[i],R[(i+1)%m_]
            if max(dg[i],np.linalg.norm(q[a_]-q[b_]),np.linalg.norm(q[b_]-q[c_]))<lim: tri.append([base+a_,base+b_,base+c_]);tl.append(s2l[L[0]])
            R.pop(i)
    # pesos
    B=['bacia','tronco','cabeca','omE','omD','coE','coD','quE','quD','joE','joD','capa1','capa2','capa3','espada','escudo','cabelo1','cabelo2','aba','peE','peD'];bi={b:i for i,b in enumerate(B)}
    lab=np.array([s2l[i] for i in range(ns)]);w=np.zeros((ns,len(B)));X,Y,Z=sp.T
    def add(msk,b,v): w[msk,bi[b]]+=np.broadcast_to(v,X.shape)[msk]
    e=lambda n:lab==N[n];G={}
    py=J['cabeca'][1];cab=ss(py-.012,py+.022,Y);cor=C['cintura'];tor=ss(cor-.045,cor+.02,Y)
    lat={}
    for l,sg in(('E',1),('D',-1)): S=J['om'+l];lat[l]=ss(-.014,.032,(X-S[0])*sg)*ss(S[1]-.17,S[1]-.13,Y)*(1-.75*ss(S[1]+.015,S[1]+.07,Y))
    qy=J['quE'][1];esq=ss(cx-.032,cx+.032,X);co=C.get('coxa',.6)*ss(qy+.035,qy-.07,Y)
    # tronco e cabeça
    q=e('corpo');r=1-cab;add(q,'cabeca',cab)
    for l in 'ED': add(q,'om'+l,r*lat[l])
    r=r*(1-lat['E']-lat['D']);add(q,'tronco',r*tor);r=r*(1-tor);add(q,'bacia',r*(1-co));add(q,'quE',r*co*esq);add(q,'quD',r*co*(1-esq))
    for l,sg in(('E',1),('D',-1)):
        q=e('b'+l);S,E,Hm=J['om'+l],J['co'+l],J['mao'+l];u1,u2=u_(E-S),u_(Hm-E);a=ss(-.035,.02,(sp-S)@u_(u1+np.array([sg*.6,0,0])));k=ss(-.024,.024,(sp-E)@u_(u1+u2));add(q,'tronco',1-a);add(q,'om'+l,a*(1-k));add(q,'co'+l,a*k)
        q=e('p'+l);Q,K,A=J['qu'+l],J['jo'+l],J['pe'+l];u1,u2=u_(K-Q),u_(A-K);b=ss(Q[1]-.045,Q[1]+.025,Y);k=ss(-.03,.03,(sp-K)@u_(u1+u2));g=ss(A[1]+.012,A[1]-.03,Y);add(q,'bacia',b);add(q,'qu'+l,(1-b)*(1-k));add(q,'jo'+l,(1-b)*k*(1-g));add(q,'pe'+l,(1-b)*k*g)
    # capa: presa nos ombros, solta para baixo; o que cobre o braço acompanha o braço
    def capa(q,f=1.,alto=0.):
        t=np.maximum(ss(.545,.71,Y),alto);b=ss(.47,.545,Y);k1=ss(.33,.47,Y);k2=ss(.19,.33,Y);la=C.get('manto',0)*(lat['E']+lat['D'])*t
        add(q,'omE',C.get('manto',0)*lat['E']*t);add(q,'omD',C.get('manto',0)*lat['D']*t);add(q,'tronco',(t-la));r=1-t;add(q,'bacia',r*b);r=r*(1-b);add(q,'capa1',r*k1*f);add(q,'capa2',r*(1-k1)*k2*f);add(q,'capa3',r*(1-k1)*(1-k2)*f);add(q,'bacia',r*(1-f))
    capa(e('capa'))
    if C.get('saia')=='aba': q=e('saiaT');k=ss(.585,.52,Y);add(q,'bacia',1-k);add(q,'aba',k)
    elif C.get('saia'):
        q=e('saiaD')|e('saiaE')|e('saiaT');fi=np.degrees(np.arctan2(X-cx,Z-cz));tras=ss(95,150,abs(fi));d=ss(C['saiaY'],C['saiaY']-.2,Y)*C.get('saiaK',.85);le=ss(-.03,.03,X-cx);r=1-tras;add(q,'bacia',r*(1-d));add(q,'quE',r*d*le);add(q,'quD',r*d*(1-le))
        t=tras;k0=ss(.56,.44,Y)*.75;k1=ss(.33,.47,Y);k2=ss(.19,.33,Y);add(q,'bacia',t*(1-k0));add(q,'capa1',t*k0*k1);add(q,'capa2',t*k0*(1-k1)*k2);add(q,'capa3',t*k0*(1-k1)*(1-k2))
    q=e('cabelo')
    if C.get('tranca'): t=ss(py+.0,py-.07,Y);add(q,'cabeca',1-t);add(q,'tronco',t)
    elif C.get('cabelo'): p0,dv=(np.array(v,float) for v in C['cabelo']);uu=(sp-p0)@dv/(dv@dv);k1=ss(0,.4,uu);k2=ss(.4,.95,uu);add(q,'cabeca',1-k1);add(q,'cabelo1',k1*(1-k2));add(q,'cabelo2',k1*k2)
    arma=C['arma']['osso'];add(e('arma'),arma,1.)
    if C.get('arma2'):
        for b,v in C['arma2'].items(): add(e('arma2'),b,v)
    ruim=w.sum(1)<1e-6
    if ruim.any(): print('sem peso',ruim.sum());w[ruim,bi['tronco']]=1
    w/=w.sum(1,keepdims=True)
    viz=[set() for _ in range(ns)]
    for t in np.where(viva)[0]:
        a,b,d=FS[t];viz[a]|={b,d};viz[b]|={a,d};viz[d]|={a,b}
    rig=e('arma')|(e('arma2')&(np.array([len(C.get('arma2') or {})<2]*ns)));ii=np.concatenate([[i]*len(v) for i,v in enumerate(viz)]);jj=np.concatenate([list(v) for v in viz]);g=np.bincount(ii,minlength=ns)
    for it in range(6):
        q=np.zeros_like(w);np.add.at(q,ii,w[jj]);q/=g[:,None];q=.5*w+.5*q;q[rig]=w[rig];w=q
    # pose neutra
    c0=np.array([cx,0,cz]);R0={k:J[k]-c0 for k in('bacia','tronco','cabeca','omE','omD','quE','quD')};MM={b:np.eye(4) for b in B}
    def rot(a,b): a,b=u_(a),u_(b);v=np.cross(a,b);co_=a@b;k=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+k+k@k/(1+co_)
    def Mt(R,fr,to): q=np.eye(4);q[:3,:3]=R;q[:3,3]=to-R@fr;return q
    eixo=lambda d,k:np.eye(3)+(k-1)*np.outer(u_(d),u_(d));RY=lambda g:(lambda a:np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]))(np.radians(g));RX=lambda g:(lambda a:np.array([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]]))(np.radians(g));dn=lambda a:np.array([np.sin(a),-np.cos(a),0.])
    for b in('bacia','tronco','capa1','capa2','capa3','aba'): MM[b]=Mt(np.eye(3),c0,np.zeros(3))
    MM['cabeca']=MM['cabelo1']=MM['cabelo2']=Mt(RY(C['cab'][0])@RX(C['cab'][1]),J['cabeca'],R0['cabeca'])
    hx=(J['quE'][0]-J['quD'][0])/2;R0['quE'][:]=[hx,R0['quE'][1],0];R0['quD'][:]=[-hx,R0['quD'][1],0]
    L1=np.mean([np.linalg.norm(J['co'+l]-J['om'+l]) for l in 'ED']);T1=np.mean([np.linalg.norm(J['jo'+l]-J['qu'+l]) for l in 'ED']);T2=np.mean([np.linalg.norm(J['pe'+l]-J['jo'+l]) for l in 'ED'])
    for l,sg in(('E',1),('D',-1)):
        S,E,Hm=J['om'+l],J['co'+l],J['mao'+l];d=E-S;a=dn(sg*.2);MM['om'+l]=Mt(rot(d,a)@eixo(d,L1/np.linalg.norm(d)),S,R0['om'+l]);R0['co'+l]=R0['om'+l]+a*L1;d2=Hm-E;a2=dn(sg*.1);tw=C.get('torce',{}).get(l,0);MM['co'+l]=Mt(RY(tw)@rot(d2,a2),E,R0['co'+l]);R0['mao'+l]=R0['co'+l]+RY(tw)@(a2*np.linalg.norm(d2))
        Q,K,A=J['qu'+l],J['jo'+l],J['pe'+l];dw=np.array([0,-1.,0]);yp=C.get('pe',{}).get(l,0);d=K-Q;MM['qu'+l]=Mt(RY(yp*.4)@rot(d,dw)@eixo(d,T1/np.linalg.norm(d)),Q,R0['qu'+l]);R0['jo'+l]=R0['qu'+l]+dw*T1;d=A-K;MM['jo'+l]=Mt(RY(yp*.8)@rot(d,dw)@eixo(d,T2/np.linalg.norm(d)),K,R0['jo'+l]);R0['pe'+l]=R0['jo'+l]+dw*T2;MM['pe'+l]=Mt(RY(yp),A,R0['pe'+l])
    desce=J['peE'][1]-R0['peE'][1] # pernas esticadas passam do chão: o corpo sobe
    for i,yy in enumerate((.54,.4,.26)): R0['capa%d'%(i+1)]=np.array([0,yy,-.055-.02*i])
    R0['aba']=np.array([0,.565,J['aba'][2]-cz if 'aba' in J else .06])
    Rcb=MM['cabeca'][:3,:3]
    if C.get('cabelo'): R0['cabelo1']=(MM['cabeca']@np.r_[C['cabelo'][0],1])[:3];R0['cabelo2']=(MM['cabeca']@np.r_[np.array(C['cabelo'][0])+.45*np.array(C['cabelo'][1]),1])[:3]
    else: R0['cabelo1']=R0['cabeca']+[0,.02,-.03];R0['cabelo2']=R0['cabeca']+[0,-.06,-.05]
    # arma em eixo próprio: +y para a ponta (lança, cajado, arco) ou lâmina em -y (espada); origem na empunhadura
    A=C['arma'];ye=u_(np.array(A['ponta'],float)-np.array(A['pega'],float))*A.get('sinal',1);ref=np.array(A.get('frente',[0,0,1]),float);ze=u_(ref-(ref@ye)*ye);xe=np.cross(ye,ze);ES=np.eye(4);ES[:3,:3]=np.stack([xe,ye,ze],1);ES[:3,3]=A['pega'];MM[arma]=np.linalg.inv(ES);mao='coE' if arma=='escudo' else 'coD';naMao=MM[mao]@ES
    # cilindros: fecham o vão da mão e completam o cabo
    vw=w[np.array(vs)];WV=[vw]+[w[[x[0] for x in extra]]] if extra else [vw];WV=np.concatenate(WV);VP=np.array([P[o] for o in vo]+[x[3] for x in extra]);VN=np.array([Nn[o] for o in vo]+[x[2] for x in extra]);VU=np.array([tuv.get(i,UV[o]) for i,o in enumerate(vo)]+[x[1] for x in extra]);pano=[lb_==N['capa'] for lb_ in lab[np.array(vs)]]+[lab[x[0]]==N['capa'] for x in extra]
    for a,b,r0,r1,cor in A.get('cilindros',[]):
        a,b=np.array(a,float),np.array(b,float);d=u_(b-a);p=u_(np.cross(d,[.3,.1,.9]));q=np.cross(d,p);am=np.where(lb==N['arma'])[0];vv=np.unique(I[am]);cc=s.K[vv].astype(float);uv0=UV[vv[np.argmin(abs(cc-np.array(cor)).sum(1))]];nb=len(VP);n=7;ang=np.arange(n)*2*np.pi/n;an=np.cos(ang)[:,None]*p+np.sin(ang)[:,None]*q
        VP=np.concatenate([VP,a+an*r0,b+an*r1]);VN=np.concatenate([VN,an,an]);VU=np.concatenate([VU,np.repeat(uv0[None],2*n,0)]);ww=np.zeros((2*n,len(B)));ww[:,bi[arma]]=1;WV=np.concatenate([WV,ww]);pano+=[False]*(2*n)
        for i in range(n): j=(i+1)%n;tri+=[[nb+i,nb+j,nb+n+i],[nb+j,nb+n+j,nb+n+i]]
        for i in range(1,n-1): tri+=[[nb+n,nb+n+i,nb+n+i+1],[nb,nb+i+1,nb+i]]
    tri=np.array(tri);ei=(tri[:,0]>=nbase)&~np.array([False]*nbase+solto_+[False]*(len(VP)-nbase-len(solto_)))[tri[:,0]];dw=np.max([abs(WV[tri[:,i]]-WV[tri[:,(i+1)%3]]).sum(1) for i in range(3)],0);print('  tampas',int(ei.sum()),'ponte entre ossos',int((ei&(dw>.7)).sum()));tri=tri[~(ei&(dw>.7))]
    T4=np.einsum('vb,bij->vij',WV,np.stack([MM[b] for b in B]));RP=np.einsum('vij,vj->vi',T4[:,:3,:3],VP)+T4[:,:3,3];IT=np.linalg.inv(T4[:,:3,:3]).transpose(0,2,1);RN=np.einsum('vij,vj->vi',IT,VN);RN/=np.linalg.norm(RN,axis=1,keepdims=True)+1e-9
    bainha=None
    if C.get('bainha'): # espada guardada: a lâmina segue o eixo medido da bainha, com a guarda encostada na boca
        LB=np.concatenate([lab[np.array(vs)],np.array([lab[x[0]] for x in extra],int),np.full(len(VP)-len(vs)-len(extra),-1)]);b=RP[LB==N['arma2']];m=b.mean(0);vt=np.linalg.svd(b-m,full_matrices=False)[2];yb=vt[0]*np.sign(vt[0][1]);zb=vt[1];bainha=np.eye(4);bainha[:3,:3]=np.stack([np.cross(yb,zb),yb,zb],1);bainha[:3,3]=m+yb*(((b-m)@yb).max()+C['bainha'])+vt[2]*np.sign(vt[2][0])*.004
    # tudo sobe 'desce' (a arma não: o eixo dela é próprio)
    sobe=(1-WV[:,bi[arma]])[:,None]*np.array([0,desce,0]);RP=RP+sobe
    for k in R0: R0[k]=R0[k]+[0,desce,0]
    naMao[1,3]+=desce;R0['maoE'];WR=WV.copy()
    for l in 'ED': WR[:,bi['jo'+l]]+=WR[:,bi['pe'+l]]
    nb_=len(B)-2;WR=WR[:,:nb_];o4=np.argsort(-WR,axis=1)[:,:4];w4=np.take_along_axis(WR,o4,1);w4/=w4.sum(1,keepdims=True);w8=np.round(w4*255).astype(int);w8[:,0]+=255-w8.sum(1)
    pr=RP*H;mn,mx=pr.min(0),pr.max(0);p16=np.round((pr-mn)/(mx-mn)*65535).astype('<u2');b64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
    m4=lambda q:[round(float(x),5) for x in np.block([[q[:3,:3],q[:3,3:]*H],[q[3:,:]]]).T.ravel()]
    D={'alt':H,'min':[float(round(x,5)) for x in mn],'tam':[float(round(x,5)) for x in mx-mn],'ossos':B[:nb_],'junta':{k:[round(float(x)*H,4) for x in v] for k,v in R0.items()},arma:m4(naMao),**({'bainha':m4(bainha+np.array([[0,0,0,0],[0,0,0,desce],[0,0,0,0],[0,0,0,0]]))} if bainha is not None else {}),'pos':b64(p16),'nor':b64(np.round(RN*127).astype('i1')),'uv':b64(np.round(np.clip(VU,0,1)*65535).astype('<u2')),'osso':b64(o4.astype('u1')),'peso':b64(w8.astype('u1')),'pano':b64(np.packbits(np.array(pano)).astype('u1')),'idx':b64(tri.astype('<u2'))}
    os.makedirs('saida',exist_ok=True);nm=C['id'];txt=json.dumps(D);open(f'saida/{nm}.js','w').write(f'// Gerado por ferramentas/liga.py a partir do modelo de {C["nome"]}: malha em pose neutra, pesos dos ossos e juntas, em metros.\nexport default {txt};\n')
    # texturas
    if '--tex' in sys.argv or not os.path.exists(f'saida/{nm}-cor.jpg'):
        g=C['src'];ab=lambda i:Image.open([f'{g}/i{i}.{x}' for x in('jpg','png') if os.path.exists(f'{g}/i{i}.{x}')][0 if g!='d' else -1]).convert('RGB');cor=ab(0)
        if C.get('escurece'): cor=cor.point(lambda v:int(v*C['escurece']))
        cor.resize((1024,1024),Image.LANCZOS).save(f'saida/{nm}-cor.jpg',quality=84,optimize=True);ab(2).resize((1024,1024),Image.LANCZOS).save(f'saida/{nm}-relevo.jpg',quality=78,optimize=True);ab(1).split()[2].resize((512,512),Image.LANCZOS).save(f'saida/{nm}-metal.jpg',quality=78,optimize=True)
    print('  ',nm,'v',len(VP),'t',len(tri),'laços',len(lacos),'subiu',round(desce,3),'braço',round(L1,3),'coxa',round(T1,3),'canela',round(T2,3),'kB',len(txt)//1024,[os.path.getsize(f'saida/{nm}-{x}.jpg')//1024 for x in('cor','relevo','metal')])
if __name__=='__main__':
    for m in [a for a in sys.argv[1:] if a[0]!='-'][0]: faz(m)
