import re,sys,statistics as st,concurrent.futures as cf
a=sys.argv; sys.argv=['x']; src=open('yt.py').read().split('n = 9')[0].replace("mm = re.search(r', ([\\d.,]+ ?(?:mil|mi|bi)?(?: de)?) visualiza', at); ","mm = re.search(r', ([\\d.,]+ ?(?:milh\\w+|mil|bilh\\w+|mi|bi)?)(?: de)? visualiza', at); "); exec(src)
def num(s):
    m=re.match(r'([\d.,]+)\s*(\w*)',s or '')
    if not m or not m[1].strip('.,'): return None
    u=m[2].lower(); x=m[1]
    if u.startswith('bi'): f=1e9
    elif u.startswith('milh') or u=='mi': f=1e6
    elif u=='mil': f=1e3
    else: return float(x.replace('.','').replace(',',''))
    return float(x.replace('.','').replace(',','.'))*f
G={
'Corrida / quem ganha (geral)':['marble race animation','3d race animation who wins shorts','racing simulation shorts funny','corrida simulação animação shorts','blender race simulation'],
'Corrida estilo GP com humor':['formula 1 parody animation','f1 funny animation shorts','grand prix cartoon parody','corrida formula 1 animação engraçada','safety car funny animation'],
'Futebol animado de humor':['football parody animation','soccer animation funny 3d','futebol animação paródia','futebol desenho engraçado shorts','442oons style football cartoon'],
'Boneco palito / luta':['stickman fight animation','stick figure animation funny','stickman pirate animation','animation vs stickman shorts','boneco palito luta animação'],
'Joguinho de anúncio / vida como jogo':['mobile game ads be like','if life was a video game','fake mobile game ads animation','se a vida fosse um videogame','crowd runner game funny animation'],
'Poder inútil / heróis':['useless superpower','superpoder inútil','useless superhero animation','super herói engraçado animação','what if you had useless power'],
'Cidade / construir':['city builder funny shorts','city building game meme','construindo cidade animação engraçada','simcity parody animation','tycoon game parody animation'],
}
Q=[(g,q) for g,l in G.items() for q in l]; R={g:{} for g in G}
with cf.ThreadPoolExecutor(6) as ex:
    for (g,q),(_,r) in zip(Q,ex.map(busca,[q for _,q in Q])):
        if isinstance(r,str): print('ERRO',q,r[:60]); continue
        for v,i,d,t,c,k in r[:20]:
            n=num(v)
            if n is not None: R[g][k]=(n,i,t,c)
for g,d in R.items():
    L=sorted(d.values(),reverse=True); n=[x[0] for x in L]
    print(f"\n## {g}: n={len(n)} mediana={st.median(n):,.0f} >=100mil={sum(x>=1e5 for x in n)/len(n):.0%} >=1mi={sum(x>=1e6 for x in n)/len(n):.0%}")
    for x in L[:6]: print('  ',f"{x[0]:,.0f}",x[1],'|',x[2][:85],'|',x[3],'|',[k for k,v in d.items() if v is x][0])
