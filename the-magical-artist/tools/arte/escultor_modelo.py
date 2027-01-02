"""O Escultor do autor pronto para o jogo: a malha e a pintura são dele. Aqui só entram o que faltava para se mexer: regiões, cortes onde o pano estava colado, pesos, cabelo caindo para trás, queixo redondo."""
import sys; sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from autor import *
T_,H_,K_,MR,ML,DR,DL,SA,BR,BL=range(10)
def rotula():
    P,N,U,F,img=le('escultor',2.25); im=cv2.resize(img,(1024,1024),interpolation=cv2.INTER_AREA); Pw,G=topo(P,F); C=corfaces(im,U,F); h=cv2.cvtColor((C/255).astype(np.float32)[None],cv2.COLOR_RGB2HSV)[0]; m=Pw[G].mean(1); fn=uni(np.cross(Pw[G[:,1]]-Pw[G[:,0]],Pw[G[:,2]]-Pw[G[:,0]])); x,y,z=m.T; ax=np.abs(x)
    pele=((h[:,0]<45)|(h[:,0]>330))&(h[:,1]>.10)&(h[:,2]>.35); prata=(h[:,1]<.27)&(h[:,2]>.45)&~pele; 
    hw=np.interp(-y,[-1.45,-1.29,-1.15,-.95,-.89,-.67,-.53,-.42],[.155,.19,.235,.275,.31,.36,.42,.45])
    bo=(y<.12)|(y<.34)&(ax>.13)&(ax<.32)&(h[:,2]<.44)&(h[:,1]>.5)&(z>-.11)&(z<.1)
    sem={K_:pele&(y>1.84)&(ax<.10), H_:prata&((y>2.03)|(y>1.2)&(z<-.16)&(ax<.25)|(x<-.33)&(y>1.42)&(y<1.8)|(z<-.12)&(y>1.22)|(x<-.295)&(y>1.56)&(y<1.9)|(x>.29)&(y>1.45)&(y<1.9)&(z<-.06)), T_:(y>1.45)&(y<1.88)&(ax<.13)&(z>-.02)&~pele|(y>1.30)&(y<1.9)&(ax<.19)&~prata&(z<0)&(z>-.14)|(x>0)&(x<.222)&(y>1.28)&(y<1.62)&(z<0)&(z>-.12)&~prata|(y>1.40)&(y<1.6)&(ax<.172)&(z>-.05)|(y>1.72)&(y<1.9)&(ax<.24)&(ax>.1)&(z>-.06), DR:pele&(y<1.45)&(x<0), DL:pele&(y<1.45)&(x>0), SA:(y<1.3)&(ax<.10+.2*(1.45-y))&(y>.45)|(y<1.22)&(y>.45)&(ax<hw-.015)&(z>-.16)&((x>0)|(z>0))|(y<.5)&(y>.34)|(y<.4)&(y>.13)&((ax<.10)|(ax>.33)|(z<-.125)|(h[:,2]>.55)&(h[:,1]>.5))|(x>.10)&(h[:,1]<.36)&(h[:,2]>.55)&(y<1.2)&(y>.45)&(z>-.13)&(ax<hw+.05)|(x>.1)&(fn[:,0]>.3)&(np.abs(ax-hw)<.06)&(z>-.10)&(z<.2)&(y<1.08)&(y>.45), BR:bo&(x<0), BL:bo&(x>0),
      MR:(ax>hw+.035)&(x<0)&(y>.75)&(y<1.5)&~prata&~pele|(x<-.24)&(y<1.68)&(y>1.45)&(z>-.05), ML:(ax>hw+.03)&(x>0)&(y>.75)&(y<1.5)&~pele|(x>.24)&(y<1.68)&(y>1.45)&(z>-.08)}
    lab=regioes(Pw,G,C,sem); a,b,_=vizin(G)
    for _ in range(3):                                      # ilhotas passam para a vizinha maior
        k=lab[a]==lab[b]; _,c=connected_components(coo_matrix((np.ones(k.sum()),(a[k],b[k])),(len(G),)*2),False); t=np.bincount(c)
        for i in np.where(t<26)[0]:
            f=np.where(c==i)[0]; s=np.isin(a,f)^np.isin(b,f); v=np.r_[a[s],b[s]]; v=v[~np.isin(v,f)]
            if len(v): lab[f]=np.bincount(lab[v]).argmax()
    lab[(x<-.29)&(y>1.56)&(y<1.9)]=H_
    lab[(lab==T_)&(z<-.15)&(y<1.78)]=H_; lab[(lab==ML)&(z>-.045)&(y<1.1)&(fn[:,0]>0)&(y>.5)]=SA
    for l,c,cx in ((BR,-1,-.13),(BL,1,.315)): lab[(y<.34)&(np.abs(x-cx)<.085)&(np.abs(z-.0)<.085)&(h[:,2]<.62)|(y<.13)&(x*c>.06*c)&(np.abs(x-cx)<.2)]=l
    lab[(lab==K_)&(y<1.965)&~pele&(h[:,2]>.6)]=T_; X=x-CX; br=h[:,1]<.34; lab[(lab==T_)&(np.abs(X)>.142)&(y>1.27)&(y<1.63)&br&(z>-.09)&(X<0)]=MR; lab[(lab==T_)&(X>.140)&(y>1.2)&(y<1.63)&br&(z>-.09)]=ML; lab[np.isin(lab,(MR,ML))&(np.abs(X)<.172)&(y>1.2)&(y<1.63)&~br&(z<.03)]=T_      # a tira branca ao lado do cinto é manga; o azul das costas é casaco
    sb=np.where(X<0,np.interp(-y,[-1.44,-1.33,-1.2,-.98,-.84,-.70],[.139,.171,.214,.255,.294,.339]),np.interp(-y,[-1.44,-1.29,-1.15,-.95,-.89,-.67],[.169,.208,.253,.292,.324,.384])); k=(lab==SA)&(np.abs(X)>sb-.004)&(z<.03)&(y>.74)&(y<1.45); k|=(lab==T_)&(np.abs(X)>np.maximum(sb,.165))&(y<1.5)&(y>1.18)&(z<.08)&((X<0)|(z>-.05)); lab[k&(X<0)]=MR; lab[k&(X>0)]=ML      # a beira da manga que encosta na saia
    return P,N,U,F,Pw,G,C,h,m,lab,img
CX=.058
JU=dict(head=(0,1.975,.015),juba1=(0,1.93,-.09),juba2=(0,1.56,-.17),ombro=(.200,1.840,.035),coto=(.285,1.575,.030),punho=(.368,1.305,.115),dedo=(.382,1.180,.150))
def prepara():
    P,N0,U,F,Pw,G,C,h,m,lab,img=rotula(); cor_mao=(np.median(C[(lab==K_)&(m[:,1]>1.97)],0))/255; P=Pw.copy(); P[:,0]-=CX; UV=U[F]; NC=N0[F]
    mao_=[]; pinta=np.zeros(img.shape[:2],np.uint8)
    for l,lb,c in (('R',DR,-1),('L',DL,1)):                    # as mãos do autor, recolhidas: só a ponta dos dedos sai da manga, no tom do rosto
        f=lab==lb; v,g=np.unique(G[f],return_inverse=True); g=g.reshape(-1,3); q=P[v]; o,b=[np.array(JU[k])*[c,1,1] for k in ('punho','dedo')]; d=uni(b-o); t=(q-o)@d; q=o+(t-.118)[:,None]*d+(q-o-t[:,None]*d)*(.62+.14*ss(.08,.16,t))[:,None]; mao_.append(solda_cantos(q,g,UV[f],normais_de(q,g),{'hand_'+l:np.ones(len(q))},np.full(len(q),.93)))
        for u in UV[f]: cv2.fillPoly(pinta,[np.round(u*img.shape[1::-1]).astype(np.int32)],1)
    pinta=cv2.dilate(pinta,np.ones((9,9)))>0; img=img.copy(); ga=(cor_mao*255/np.median(C[np.isin(lab,(DR,DL))],0))[::-1]; img[pinta]=(img[pinta]*ga).clip(0,255).astype(np.uint8)
    fica=~np.isin(lab,(DR,DL)); G,UV,lab,NC=G[fica],UV[fica],lab[fica],NC[fica]
    # cabelo: as mechas que voavam para o lado caem para trás, encostadas nas costas
    from pincel import raster
    cor=np.isin(lab,(T_,MR,ML,SA)); k=500; z,_,_=raster((P[:,0]+1)*k,(2.3-P[:,1])*k,-P[:,2],G[cor],1200,1000); fundo=np.where(z>-1e8,-z,.05)      # o ponto mais de trás da roupa
    from scipy import ndimage as nd; fundo=nd.minimum_filter(fundo,15); hv=np.setdiff1d(np.unique(G[lab==H_]),np.unique(G[lab==K_])); p=P[hv]; ys=[-2.1,-1.97,-1.9,-1.75,-1.5,-1.2]; w=np.interp(-p[:,1],ys,[.125,.112,.09,.10,.125,.12]); w2=np.interp(-p[:,1],ys,[.008,.012,.022,.065,.105,.10]); x=p[:,0]; lim=np.where(np.abs(x)>w,np.sign(x)*(w+w2*np.tanh((np.abs(x)-w)/(w2*2.2))),x); t=ss(2.12,2.06,p[:,1]); nx=x+(lim-x)*t
    fz=fundo[((2.3-p[:,1])*k).astype(int).clip(0,1199),((nx+1)*k).astype(int).clip(0,999)]; quanto=np.abs(nx-x); alvo=fz-.022-.10*np.abs(x-nx)*.5; nz=np.where((p[:,2]>alvo)&(quanto>.004),p[:,2]+(alvo-p[:,2])*ss(.004,.05,quanto)*t,p[:,2]); des=np.stack([nx-x,0*x,nz-p[:,2]],1)
    D=np.zeros_like(P); D[hv]=des; gh=G[lab==H_]; e=np.unique(np.sort(np.concatenate([gh[:,[0,1]],gh[:,[1,2]],gh[:,[2,0]]]),1),axis=0); A=coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(len(P),)*2).tocsr(); d=np.maximum(np.asarray(A.sum(1)).ravel(),1)[:,None]; pr=np.zeros(len(P),bool); pr[hv]=True
    for _ in range(6): D=np.where(pr[:,None],.5*D+.5*(A@D)/d,0)
    P=P+D; x=P[hv,0]; yy=P[hv,1]; w=np.interp(-yy,ys,[.125,.112,.09,.10,.125,.12]); w2=np.interp(-yy,ys,[.008,.012,.035,.075,.105,.10])*1.5; P[hv,0]=np.where((np.abs(x)>w)&(yy<2.1),np.sign(x)*(w+w2*np.tanh((np.abs(x)-w)/w2)),x)
    # rosto: duas divisões na pele, com a curva das normais; o queixo ganha ponta redonda
    for i in range(2): pe=lab==K_; nv=np.zeros_like(P); fn=areas(P,G); [np.add.at(nv,G[pe][:,j],fn[pe]) for j in range(3)]; P,G,UV,lab,o=divide(P,G,UV,lab,pe,uni(nv+1e-15)); NC=NC[o]
    pe=np.unique(G[lab==K_]); q=P[pe]; s=(q[:,2]>.045)&(q[:,1]<2.03)&(q[:,1]>1.945); baixo=ss(2.03,1.965,q[:,1])*ss(.05,.10,q[:,2])*s; P[pe,1]+=baixo*(np.minimum(.020*(np.abs(q[:,0])/.036)**2,.022)-.006); P[pe,0]*=1-.10*baixo*ss(.02,.05,np.abs(q[:,0]))
    gp=G[lab==K_]; e=np.unique(np.sort(np.concatenate([gp[:,[0,1]],gp[:,[1,2]],gp[:,[2,0]]]),1),axis=0); A=coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(len(P),)*2).tocsr(); d=np.maximum(np.asarray(A.sum(1)).ravel(),1)[:,None]; dentro=np.setdiff1d(pe,np.unique(G[lab!=K_])); f=np.zeros(len(P)); f[dentro]=1; f*=ss(2.055,2.01,P[:,1])*.45+.10; f*=np.where(P[:,2]>.155,.25,1.)
    for _ in range(4):
        for s in (.5,-.51): P=P+(s*f)[:,None]*((A@P)/d-P)*(f[:,None]>0)
    # nós: cada parte que se mexe sozinha leva os seus vértices; manga e tronco só ficam juntos no ombro
    part=np.select([np.isin(lab,(MR,ML)),np.isin(lab,(BR,BL)),np.isin(lab,(H_,K_))],[1,2,3],0); nb=np.zeros(len(P),bool); nb[G[part==0]]=True; junto=nb&(P[:,1]>1.63); pv=np.repeat(part[:,None],3,1); pv=np.where((pv==1)&junto[G],0,pv); ch,inv=np.unique(pv.ravel()*len(P)+G.ravel(),return_inverse=True); G=inv.reshape(-1,3); sol=np.zeros(len(G),bool); _,cc=connected_components(coo_matrix((np.ones(len(G)*2),(np.r_[G[:,0],G[:,1]],np.r_[G[:,1],G[:,2]])),(len(ch),)*2),False); tc=np.bincount(cc[G[:,0]],minlength=cc.max()+1); sol=tc[cc[G[:,0]]]<16; print('   cacos soltos',sol.sum()); G,UV,lab,NC,part=G[~sol],UV[~sol],lab[~sol],NC[~sol],part[~sol]; P=P[ch%len(P)]; pn=ch//(len(nb)); n=len(P); classe=np.zeros(n,int); classe[G.ravel()]=np.repeat(lab,3)
    x,y,z=P.T; ax=np.abs(x); W={b:np.zeros(n) for b in ('hips','spine','chest','head','juba1','juba2','saia','arm_R','fore_R','hand_R','leg_R','shin_R','foot_R','arm_L','fore_L','hand_L','leg_L','shin_L','foot_L','manga_R','manga_L')}
    a=ss(1.70,1.56,y); b=ss(1.50,1.38,y); W['hips']+=a*b; W['spine']+=a*(1-b); W['chest']+=1-a                                                  # tronco
    def mist(s,novo):
        for k in W: W[k]=W[k]*(1-s)+novo.get(k,0)*s
    # mangas: do ombro ao cotovelo, do cotovelo ao punho; o pano que pende vai com o antebraço
    for l,c in (('R',-1),('L',1)):
        A_,B_,D_=[np.array(JU[i])*[c,1,1] for i in ('ombro','coto','punho')]; sobe=ss(1.64,1.50,y+.15*(ax-.285)); mao=ss(1.345,1.305,y)*(np.hypot(x-D_[0],z-D_[2])<.055); br={'arm_'+l:1-sobe,'fore_'+l:sobe*(1-mao),'hand_'+l:sobe*mao}; lado=x*c>0; man=(pn==1)&lado; s=np.where(man,ss(1.90,1.80,y)*ss(.15,.22,ax)+ss(1.66,1.60,y),0).clip(0,1); s=np.where((pn==0)&lado&(y>1.6),ss(.155,.27,ax)*np.where(np.isin(classe,(MR,ML)),1.,.60)*ss(1.61,1.72,y),s); mist(s,br)
        eixo=np.interp(-y,[-B_[1],-D_[1]],[B_[2],D_[2]]); cai=man*ss(1.42,1.10,y+.35*ss(.03,-.12,z-eixo)*0)*(1-mao)*(np.hypot(x-D_[0],z-D_[2])>.05); cai=np.maximum(cai,man*ss(-.02,-.15,z-.06)*ss(1.50,1.36,y)); mist(cai*.92,{'manga_'+l:1.})
    # saia: quadril em cima, pernas embaixo; a frente ainda tem um osso seu, que dobra quando ele ajoelha
    sa=(pn==0)&(y<1.34); q_=ss(1.34,.72,y)*.80; L=ss(-.19,.19,x-.02); j=ss(.98,.55,y); s=sa*q_; nov={'leg_L':L*(1-.85*j),'shin_L':L*.85*j,'leg_R':(1-L)*(1-.85*j),'shin_R':(1-L)*.85*j}; mist(s,nov); zs=z[(pn==0)&(y<.9)]; fr=.62*ss(*np.percentile(zs,[45,92]),z)*ss(.84,.42,y)*sa; mist(fr,{'saia':1.})
    for l,c in (('R',BR),('L',BL)): k=classe==c; pe_=ss(.155,.095,y); mist(((pn==2)&k)*1.,{'foot_'+l:pe_,'shin_'+l:1-pe_})
    cab=pn==3; h1=ss(1.965,1.80,y)*ss(.03,-.03,z); h2=ss(1.64,1.38,y); pel=np.zeros(n,bool); pel[G[lab==K_]]=True; h1=np.where(pel,0,h1); mist(cab*1.,{'head':1-h1,'juba1':h1*(1-h2),'juba2':h1*h2}); gola=cab&pel; mist(gola*ss(1.965,1.90,y),{'chest':1.})
    W=alisa_pesos(W,G,n,5,.5,np.where(pn==2,0,1.))
    # cortes tampados, menos a gola (a pele do pescoço passa por dentro)
    pesc=set(np.where((pn==0)&(y>1.84)&(ax<.13))[0].tolist()); lp=part; P,G,UV,lab,W=tampa(P,G,UV,lab,W,img,part,pesc); n0=len(NC)
    cant=normais_de(P,G); nn=cant.copy(); dur=np.isin(lab[:n0],(T_,MR,ML,SA,BR,BL)); nn[:n0][dur]=uni(NC[dur]); ao=np.ones(len(P)); ca=np.isin(lab,(H_,K_)); pv=np.zeros(len(P),bool); pv[G[lab==K_]]=True
    # a pele do rosto: normal lisa, sem aresta
    fn=areas(P,G); nv=np.zeros_like(P); [np.add.at(nv,G[lab==K_][:,j],fn[lab==K_]) for j in range(3)]; nn[lab==K_]=uni(nv+1e-15)[G[lab==K_]]
    img=img[...,::-1]; corpo=solda_cantos(P,G[~ca],UV[~ca],nn[~ca],W,ao); pele=cv2.resize(img,(2048,2048),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    frente=(lab[ca]==K_); c3=P[G[ca]].mean(1); esc=np.where(frente&(c3[:,1]>1.94)&(c3[:,2]>.02),2.6,np.where(frente,1.5,1.)); u2,rosto,T,tri,ba=folha_de(img,UV[ca],esc,2048); cabeca=solda_cantos(P,G[ca],u2,nn[ca],W,ao); pos=np.zeros(rosto.shape,np.float32); pos[T]=(P[G[ca][tri[T]]]*ba[T][...,None]).sum(1); eh=np.zeros(T.shape,bool); eh[T]=frente[tri[T]]
    import mundo2 as M2; corpo=M2.cola(corpo,*mao_)
    return dict(corpo=corpo,cabeca=cabeca,pele=pele,rosto=rosto,pos=pos,eh=eh,T=T,mao=mao_)
def limpa_rosto(d):
    """Os pingos brancos na pele, perto da orelha e da têmpora, e a marca do pó como segunda pintura."""
    r,pos,eh=d['rosto'],d['pos'],d['eh']; h=cv2.cvtColor(r,cv2.COLOR_RGB2HSV); lado=eh&(np.abs(pos[...,0])>.034)&(pos[...,1]>1.95)&(pos[...,1]<2.075)&(pos[...,2]<.135); ruim=lado&~(((h[...,0]<42)|(h[...,0]>335))&(h[...,1]>.16)); ruim=cv2.dilate(ruim.astype(np.uint8),np.ones((9,9)))>0; ruim&=lado; bom=lado&~ruim; a=bom.astype(np.float32); s=0;p=0
    for g,f in ((6,1.),(20,.03),(60,.001)): s=s+cv2.GaussianBlur(a,(0,0),g)*f; p=p+cv2.GaussianBlur(r*a[...,None],(0,0),g)*f
    k=cv2.GaussianBlur(ruim.astype(np.float32),(0,0),2.)[...,None]*lado[...,None]; d['rosto']=np.where(s[...,None]>1e-9,r*(1-k)+p/np.maximum(s,1e-9)[...,None]*k,r); print('   pingos limpos',int(ruim.sum()))
    v=d['cabeca']['p']; s=(np.abs(v[:,0])<.02)&(v[:,1]>2.01)&(v[:,1]<2.09); nz=v[s][np.argmax(v[s,2])]; rng=np.random.default_rng(5); bo=lambda a:(lambda x:(x-x.mean())/x.std())(cv2.GaussianBlur(rng.normal(size=r.shape[:2]).astype(np.float32),(0,0),a)); man=bo(9.)*.55+bo(3.)*.45; D=np.linalg.norm(pos-nz,axis=2); e=np.linalg.norm(pos-nz-[.034,.002,-.040],axis=2); d['po']=(eh*(ss(.026,.008,D)*ss(-1.1,.2,man)+.55*ss(.015,.004,e)*ss(-.2,.8,man))).clip(0,1); d['nariz']=nz; return d
if __name__=='__main__':
    d=limpa_rosto(prepara()); c,k=d['corpo'],d['cabeca']; print('corpo',len(c['f']),'cabeça',len(k['f']),'nariz',d['nariz'].round(4)); a=np.array
    for n,i in (('pele',d['pele']),('rosto',d['rosto']),('po',np.repeat(d['po'][...,None],3,2))): cv2.imwrite(os.path.join(os.environ['PASTA'],f'x_{n}.png'),(i[...,::-1].clip(0,1)*255).astype('u1'))
    P=np.vstack([c['p'],k['p']]); F=np.vstack([c['f'],k['f']+len(c['p'])]); nc=len(c['f']); t1,t2=tex((d['pele'][...,::-1]*255),c['uv'],c['f']),tex(d['rosto'][...,::-1]*255,k['uv'],k['f'])
    def T(t,b): o=np.zeros((len(t),3)); s=t<nc; o[s]=t1(t[s],b[s]); o[~s]=t2(t[~s]-nc,b[~s]); return o
    o=[vista(P,F,T,0,a([0,2.08,0]),.36,fio=False),vista(P,F,T,35,a([0,2.08,0]),.36,fio=True),vista(P,F,T,90,a([0,2.08,0]),.36,fio=False),vista(P,F,T,0,a([0,1.13,0]),2.35,fio=False),vista(P,F,T,90,a([0,1.13,0]),2.35,fio=False),vista(P,F,T,180,a([0,1.13,0]),2.35,fio=False)]; cv2.imwrite(os.path.join(os.environ['PASTA'],'ver_escultor.jpg'),np.vstack([np.hstack(o[:3]),np.hstack(o[3:])]),[1,90])
