import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from glb import *; from retarget import q2m
from collections import defaultdict
OUT=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','assets','')
def save(g,blob,f):
    while len(blob)%4: blob.append(0)
    g['buffers']=[{'byteLength':len(blob)}]; js=json.dumps(g,separators=(',',':')).encode(); js+=b' '*(-len(js)%4)
    open(f,'wb').write(struct.pack('<III',0x46546C67,2,28+len(js)+len(blob))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(blob),0x004E4942)+bytes(blob)); print(f.split('/')[-1],28+len(js)+len(blob))
class Buf:
    def __init__(s): s.b=bytearray(); s.v=[]; s.a=[]
    def add(s,a,ty,tg=34962,norm=False,mm=False):
        while len(s.b)%4: s.b.append(0)
        v={'buffer':0,'byteOffset':len(s.b),'byteLength':a.nbytes}; 
        if tg: v['target']=tg
        s.v.append(v); s.b.extend(a.tobytes()); A={'bufferView':len(s.v)-1,'componentType':{'float32':5126,'uint16':5123,'uint8':5121,'int8':5120}[a.dtype.name],'count':len(a),'type':ty}
        if norm: A['normalized']=True
        if mm: A['min']=a.min(0).tolist(); A['max']=a.max(0).tolist()
        s.a.append(A); return len(s.a)-1
def gather(f):
    j,B=load(f); Ns=j['nodes']; out=[]
    def rec(i,M):
        n=Ns[i]; L=np.eye(4)
        if 'matrix' in n: L=np.array(n['matrix']).reshape(4,4).T
        else: L[:3,:3]=q2m(np.array(n.get('rotation',[0,0,0,1]),float))*np.array(n.get('scale',[1,1,1])); L[:3,3]=n.get('translation',[0,0,0])
        M=M@L
        if 'mesh' in n:
            for p in j['meshes'][n['mesh']]['primitives']:
                P=acc(j,B,p['attributes']['POSITION'])@M[:3,:3].T+M[:3,3]; Nn=acc(j,B,p['attributes']['NORMAL'])@np.linalg.inv(M[:3,:3]); Nn/=np.linalg.norm(Nn,axis=1,keepdims=True)+1e-9
                I=acc(j,B,p['indices']).ravel().astype(int) if 'indices' in p else np.arange(len(P)); c=j['materials'][p['material']].get('pbrMetallicRoughness',{}).get('baseColorFactor',[1,1,1,1])[:3]; nm=j['materials'][p['material']]['name']
                if np.linalg.det(M[:3,:3])<0: I=I.reshape(-1,3)[:,::-1].ravel()
                out.append((P,Nn,I,c,nm))
        for c in n.get('children',[]): rec(c,M)
    for r in j['scenes'][0]['nodes']: rec(r,np.eye(4))
    return out
# nome: (arquivo, altura alvo em metros, {material: cor})
S={'poco':('medievalvillage__Well',2.9,{}),'carroca':('medievalvillage__Cart',2.6,{}),'banca1':('medievalvillage__MarketStand_1',2.7,{}),'banca2':('medievalvillage__MarketStand_2',2.7,{}),'caixa':('medievalvillage__Crate',.85,{}),'feno':('medievalvillage__Hay',1.25,{}),'cerca':('medievalvillage__Fence',1.0,{}),'gazebo':('medievalvillage__Gazebo',3.6,{}),'fardo':('medievalvillage__Package_1',.6,{}),
 'portaR':('medievalvillage__Door_Round',2.5,{}),'porta':('medievalvillage__Door_Straight',2.5,{}),'janela1':('medievalvillage__Window_1',.9,{'Windows':(1,.62,.2)}),'janela3':('medievalvillage__Window_3',1.25,{'Windows':(1,.62,.2)}),'caldeirao':('medievalvillage__Cauldron',.9,{}),
 'estandarte':('modulardungeon__Banner',3.2,{'Main':(.5,.02,.03)}),'estandarteP':('modulardungeon__Banner_wall',2.6,{'Main':(.5,.02,.03)}),'barril':('modulardungeon__Barrel',1.0,{}),'saco':('modulardungeon__Bag_Coins',.5,{}),'estatua':('modulardungeon__Statue_Horse',4.6,{'Statue':(.42,.42,.40),'Marble':(.5,.48,.44)}),'fogueira':('survival__Bonfire',.45,{}),'tocha':('modulardungeon__Torch',1.0,{}),'vaso':('modulardungeon__Vase',.8,{}),'pedestal':('modulardungeon__Pedestal2',1.2,{'Marble':(.5,.47,.42)}),'arco':('modulardungeon__Arch',5.2,{'Wall_Dark':(.36,.33,.29),'Wall_Medium':(.42,.39,.34),'Wall_Highlight':(.5,.47,.41)}),'mesa':('modulardungeon__Table_Big',.9,{}),'cadeira':('modulardungeon__Chair',1.25,{}),'armas':('modulardungeon__Sword_WallMount',1.6,{}),'moedas':('modulardungeon__Coin_Pile',.5,{}),
 'moinho':('farmbuildings__TowerWindmill',13.5,{'DarkGrey':(.46,.43,.38),'RoofBlack':(.36,.05,.04),'White':(.82,.78,.66)}),'cercaF':('farmbuildings__Fence',1.15,{'Brown':(.3,.16,.08)}),
 'coluna':('medievaldungeon__Column',5.0,{'Rock':(.52,.49,.43)}),'colunaQ1':('medievaldungeon__Column_Broken',.9,{'Rock':(.52,.49,.43)}),'colunaQ2':('medievaldungeon__Column_Broken2',2.4,{'Rock':(.52,.49,.43)}),'portal':('medievaldungeon__Entrance2',5.5,{'Rock':(.5,.47,.41)}),'candelabro':('medievaldungeon__Candelabrum_tall',1.9,{}),
 'navio':('ships__Sail-ship',19,{}),'bote':('ships__Boat',1.0,{}),'viking':('ships__Viking-boat',8,{}),'vigia':('modularmedievalbuildings__Watchtower',8,{'LightWood':(.3,.17,.09)}),'alvo':('modularmedievalbuildings__Target',1.8,{'White':(.7,.5,.28)}),'boneco':('modularmedievalbuildings__Dummy',1.8,{'DarkWood':(.42,.27,.14)})}
def main():
    b=Buf(); nodes=[]; meshes=[]
    for n,(f,h,cm) in S.items():
        pr=gather(f'pk/q/{f}.glb'); A=np.concatenate([p[0] for p in pr]); lo,hi=A.min(0),A.max(0); s=h/(hi[1]-lo[1]); o=np.array([(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2]); 
        P=[];N=[];C=[];I=[];k=0
        for p,nn,i,c,nm in pr:
            c=next((v for q,v in cm.items() if nm.startswith(q[:12])),c); P.append((p-o)*s);N.append(nn);C.append(np.tile(np.r_[np.clip(np.array(c),0,1)**(1/2.2)*255,255 if nm!='Windows' else 40],(len(p),1)));I.append(i+k);k+=len(p)
        P,N,C,I=map(np.concatenate,(P,N,C,I)); q=np.c_[np.round(P,4),np.round(N,2),C]; u,ix,iv=np.unique(q,axis=0,return_index=True,return_inverse=True); I=iv.ravel()[I]; P,N,C=P[ix],N[ix],C[ix]
        meshes.append({'name':n,'primitives':[{'attributes':{'POSITION':b.add(P.astype(np.float32),'VEC3',mm=True),'NORMAL':b.add(np.c_[np.round(N*127),np.zeros(len(N))].astype(np.int8)[:,:4],'VEC4',norm=True) if 0 else b.add(N.astype(np.float32),'VEC3'),'COLOR_0':b.add(C.round().astype(np.uint8),'VEC4',norm=True)},'indices':b.add(I.astype(np.uint16),'SCALAR',34963),'material':0}]}); nodes.append({'name':n,'mesh':len(meshes)-1})
    save({'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':list(range(len(nodes)))}],'nodes':nodes,'meshes':meshes,'materials':[{'name':'p'}],'bufferViews':b.v,'accessors':b.a},b.b,OUT+'props.glb'); print(len(S),'objetos')
    for f,out,keep,it,cols in(('farmanimal__Horse','horse',['Idle','Run','Walk','Jump'],2,{'Material.003':(.60,.42,.24),'Material.006':(.93,.88,.78)}),('farmanimal__Sheep','sheep',['Idle','Walk','Run'],1,{'White':(.93,.90,.84),'Black':(.16,.13,.13)})):
        j,B=load(f'pk/q/{f}.glb'); mi=next(i for i,n in enumerate(j['nodes']) if 'mesh' in n and 'skin' in n); P=[];C=[];Jn=[];W=[];T=[];k=0
        for p in j['meshes'][j['nodes'][mi]['mesh']]['primitives']:
            a=p['attributes']; q=acc(j,B,a['POSITION']).astype(float); P.append(q);Jn.append(acc(j,B,a['JOINTS_0']));w=acc(j,B,a['WEIGHTS_0']).astype(float); W.append(w/(w.sum(1,keepdims=True)+1e-9)); C.append(np.tile(cols.get(j['materials'][p['material']]['name'],(.5,.5,.5)),(len(q),1))); T.append(acc(j,B,p['indices']).reshape(-1,3).astype(int)+k); k+=len(q)
        P,C,Jn,W,T=map(np.concatenate,(P,C,Jn,W,T)); nj=len(j['skins'][0]['joints']); D=np.zeros((len(P),nj)); [np.add.at(D,(np.arange(len(P)),Jn[:,c]),W[:,c]) for c in range(4)]
        fc=C[T[:,0]]; ext=np.ptp(P,axis=0).max(); u,ix,iv=np.unique(np.round(P/ext*4000).astype(int),axis=0,return_index=True,return_inverse=True); iv=iv.ravel(); X=np.c_[P[ix],D[ix]]; T=iv[T]; ok=(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2]); T=T[ok]; fc=fc[ok]
        for _ in range(it): # Loop
            E=defaultdict(list); 
            for t in T:
                for a,b_,c in((0,1,2),(1,2,0),(2,0,1)): E[tuple(sorted((t[a],t[b_])))].append(t[c])
            nb=defaultdict(set); bd=defaultdict(list)
            for (a,b_),o in E.items():
                nb[a].add(b_);nb[b_].add(a)
                if len(o)==1: bd[a].append(b_);bd[b_].append(a)
            Y=X.copy()
            for v in range(len(X)):
                if v in bd and len(bd[v])==2: Y[v]=.75*X[v]+.125*(X[bd[v][0]]+X[bd[v][1]])
                elif v not in bd and nb[v]: n=len(nb[v]); be=.1875 if n==3 else 3/(8*n); Y[v]=(1-n*be)*X[v]+be*X[list(nb[v])].sum(0)
            m={};new=[]
            for (a,b_),o in E.items(): m[(a,b_)]=len(X)+len(new); new.append((X[a]+X[b_])/2 if len(o)!=2 else .375*(X[a]+X[b_])+.125*(X[o[0]]+X[o[1]]))
            X=np.concatenate([Y,np.array(new)]); g=lambda a,b_:m[tuple(sorted((a,b_)))]; T2=[]
            for a,b_,c in T: p,q,r=g(a,b_),g(b_,c),g(c,a); T2+=[(a,p,r),(p,b_,q),(r,q,c),(p,q,r)]
            T=np.array(T2); fc=np.repeat(fc,4,0)
        P,D=X[:,:3],np.maximum(X[:,3:],0); fn=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); N=np.zeros_like(P); [np.add.at(N,T[:,i],fn) for i in range(3)]; N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12
        vc=np.zeros((len(P),3));ct=np.zeros(len(P)); [(np.add.at(vc,T[:,i],fc),np.add.at(ct,T[:,i],1)) for i in range(3)]; vc/=np.maximum(ct,1)[:,None]
        o=np.argsort(-D,1)[:,:4]; w=np.take_along_axis(D,o,1); w/=w.sum(1,keepdims=True); bb=Buf(); nd=[{k_:v for k_,v in n.items() if k_ not in('mesh','skin','camera')} for n in j['nodes']]; nd[mi]['mesh']=0; nd[mi]['skin']=0; sk=j['skins'][0]
        g={'asset':{'version':'2.0'},'scene':0,'scenes':j['scenes'],'nodes':nd,'materials':[{'name':out}],'meshes':[{'primitives':[{'attributes':{'POSITION':bb.add(P.astype(np.float32),'VEC3',mm=True),'NORMAL':bb.add(N.astype(np.float32),'VEC3'),'COLOR_0':bb.add(np.c_[np.clip(vc,0,1)**(1/2.2)*0+vc*255,np.full(len(vc),255)].round().astype(np.uint8),'VEC4',norm=True),'JOINTS_0':bb.add(o.astype(np.uint8),'VEC4'),'WEIGHTS_0':bb.add(w.astype(np.float32),'VEC4')},'indices':bb.add(T.astype(np.uint16).ravel(),'SCALAR',34963),'material':0}]}],
          'skins':[{**{k_:v for k_,v in sk.items() if k_!='inverseBindMatrices'},'inverseBindMatrices':bb.add(acc(j,B,sk['inverseBindMatrices']).astype(np.float32),'MAT4',None)}],'animations':[]}
        for a in j['animations']:
            if a['name'] in keep: ts={}; A={'name':a['name'],'channels':a['channels'],'samplers':[]}; 
            else: continue
            for s in a['samplers']:
                if s['input'] not in ts: ts[s['input']]=bb.add(acc(j,B,s['input']).astype(np.float32),'SCALAR',None,mm=True)
                v=acc(j,B,s['output']).astype(np.float32); A['samplers'].append({'input':ts[s['input']],'output':bb.add(v,{1:'SCALAR',3:'VEC3',4:'VEC4'}[v.shape[1]],None),'interpolation':s.get('interpolation','LINEAR')})
            g['animations'].append(A)
        g['bufferViews']=bb.v; g['accessors']=bb.a; save(g,bb.b,OUT+out+'.glb'); print(out,len(P),'v',len(T),'t alt',np.ptp(P,axis=0))
main()
