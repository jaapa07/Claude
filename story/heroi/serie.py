# serie.py: ferramentas comuns dos roteiros. faz(E,V,prefixo) grava <prefixo>N/lines.json; trilha(M,X,prefixo) grava music.json e sfx.json
import json, os, re, sys
def anc(t):
    ws=[w for w in re.findall(r'\w+',re.sub(r'[*_]','',t)) if len(w)>3]; k=sorted(ws,key=len)[-2:]; return [w.lower() for w in ws if w in k]
def faz(E,V,pre):
    CV={k:{'ref':r,'pitch':p,'ex':e} for k,(r,p,e) in V.items()}; so=[int(a) for a in sys.argv[1:]]
    for n,src in E.items():
        if so and n not in so: continue
        lines=[]
        for r in src.strip().split('\n'):
            p=r.split('|')+['']*3; v,t=p[0],p[1]; key={}; assert v in CV,v
            for m in re.finditer(r'(?<!\w)([*_])([^*_]+?)\1',t):
                for w in m.group(2).split(): key[re.sub(r'^\W+|\W+$','',w)]='yellow' if m.group(1)=='*' else 'red'
            clean=re.sub(r'[*_]','',t); L={'voice':v,'text':clean,'key':key,'must':anc(t),'say':(p[3] or clean).replace('…','...').replace('?!','?')}
            if p[2]: L['pause']=float(p[2])
            lines.append(L)
        os.makedirs(f'{pre}{n}',exist_ok=True); used={l['voice'] for l in lines}
        json.dump({'engine':'chatterbox','voice':'narradora','speed':1.1,'lang':'pt-br','align':'estimate','ov_seed':7,'cb_voices':{k:CV[k] for k in CV if k in used},'lines':lines},open(f'{pre}{n}/lines.json','w'),ensure_ascii=False,indent=1)
        print(pre,n,len(lines),sum(len(l['text'].split()) for l in lines))
OK=set('knock thud hit whoosh tick click hiss creak sting heartbeat rumble glass growl alarm drip weld servo engine applause choir keys rain victory sad gurgle hum siren ring ball boom fart'.split())
def trilha(M,X,pre):
    for n in M:
        L=json.load(open(f'{pre}{n}/lines.json'))['lines']; W=[set(re.findall(r'[\w-]+',l['text'].lower())) for l in L]
        def ck(a):
            if a=='0': return 0
            m=re.match(r'(.+)@(\d+)([+-][\d.]+)?$',a); w,i=m.group(1),int(m.group(2))
            if w not in W[i]: print('SEM',n,a,'|',L[i]['text'])
            return a
        mu=sorted([{'at':ck(p.split()[0]),'mood':p.split()[1]} for p in M[n].split('|')],key=lambda m:0 if m['at']==0 else int(re.search(r'@(\d+)',m['at']).group(1)))
        fx=[{'at':0,'type':'file:fx/music.wav','vol':.5}]
        for p in X[n].split('|'):
            a,t,v=p.split(); assert t in OK,p; fx.append({'at':ck(a),'type':t,'vol':float(v)})
        json.dump(mu,open(f'{pre}{n}/music.json','w'),ensure_ascii=False); json.dump({'mixkit':False,'roomtone':False,'music':'off','bed':[{'at':0,'level':.3}],'sfx':fx},open(f'{pre}{n}/sfx.json','w'),ensure_ascii=False)
