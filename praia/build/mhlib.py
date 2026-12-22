"""Lê os dados CC0 do MakeHuman (pacotes anny e ara3d-data) e monta corpos por combinação de formas."""
import numpy as np,json,gzip,os,struct,functools
def cfg(anny,ara): global A,B; A=anny; B=ara
@functools.lru_cache(None)
def base():
    V=[];T=[];F={};g=None
    for l in open(A+'/3dobjs/base.obj'):
        p=l.split()
        if not p: continue
        if p[0]=='v': V.append([float(x) for x in p[1:4]])
        elif p[0]=='vt': T.append([float(x) for x in p[1:3]])
        elif p[0]=='g': g=p[1]; F.setdefault(g,[])
        elif p[0]=='f': q=[[int(y)-1 for y in x.split('/')[:2]] for x in p[1:]]; q=q if len(q)==4 else q+[q[0]]; F[g].append(q)
    return np.array(V),np.array(T),{k:np.array(v) for k,v in F.items() if v}
@functools.lru_cache(None)
def target(n):
    f=f'{A}/targets/{n}.target.gz'; I=[];D=[]
    for l in gzip.open(f,'rt'):
        p=l.split()
        if p and p[0][0]!='#': I.append(int(p[0])); D.append([float(x) for x in p[1:4]])
    return np.array(I,int),np.array(D).reshape(-1,3)
def pack(n):
    d=gzip.open(f'{B}/proxies/{n}.pack').read(); assert d[:4]==b'MHP1'; L=struct.unpack('<I',d[4:8])[0]; h=json.loads(d[8:8+L].rstrip(b'\0 ')); o=8+L; R={'meta':h['meta']}
    for a in h['arrays']: t=np.dtype(dict(Uint32Array='u4',Uint16Array='u2',Float32Array='f4',Uint8Array='u1',Int16Array='i2',Int32Array='i4',Int8Array='i1')[a['type']]); R[a['name']]=np.frombuffer(d,t,a['length'],o+a['offset'])
    return R
def morph(sex,age,race,muscle,weight,height,extra={}):
    """sex 'male'|'female', age 0 (jovem) a 1 (idoso), muscle/weight/height 0..1 (0.5 médio)"""
    v=base()[0].copy(); tri=lambda x,a,b,c:[(a,max(0,1-2*x)),(b,1-abs(2*x-1)),(c,max(0,2*x-1))]
    def add(n,w):
        if w>1e-4: i,d=target(n); v[i]+=d*w
    for ag,wa in(('young',1-age),('old',age)):
        for r,wr in race.items(): add(f'macrodetails/{r}-{sex}-{ag}',wa*wr)
        for m,wm in tri(muscle,'minmuscle','averagemuscle','maxmuscle'):
            for q,wq in tri(weight,'minweight','averageweight','maxweight'):
                w=wa*wm*wq; add(f'macrodetails/universal-{sex}-{ag}-{m}-{q}',w); add(f'macrodetails/height/{sex}-{ag}-{m}-{q}-{"max" if height>.5 else "min"}height',w*abs(2*height-1))
    for n,w in extra.items(): add(n,w)
    return v
def fit(pk,v):
    r=pk['refs'].reshape(-1,3); w=pk['weights'].reshape(-1,3); o=pk['offsets'].reshape(-1,3) if 'offsets' in pk else 0; s=[abs(v[a][k]-v[b][k])/d for k,(a,b,d) in enumerate(pk['meta']['scale'])]
    return (v[r]*w[...,None]).sum(1)+o*np.array(s)
