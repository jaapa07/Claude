"""sons.py: sound cues of episodes 19 to 24, compact. word@line[+s] type vol  ->  EP/sfx.json"""
import json,os,re
A=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
X={
'natal':("0:.7 Primeira@1:.35 falando@15:.6 vazia@15:.15 acender@17:.45 pavê@17:1",
 "Natal@0+.6 thud .5|emprego@1 sting .5|ensaiando@1 tick .5|comer@2 hit .5|falta@3 thud .5|rua@5 sting .5|aparece@5 whoosh .6|pronto@5 thud .7|Cada@7 tick .5|meias@7 thud .6|lei@9 whoosh .4|Natal@9 hit .5|adeus@9 whoosh .6|Não@10 hit .6|entregador@11 whoosh .5|quatro@13 click .6|entrou@13+.2 thud .8|apartamento@13 sting .45|falando@15 tick .4|vazia@15 thud .4|acender@17 tick .6|luzinhas@17 tick .5|chamar@17 whoosh .5|pavê@17 hit .7"),
'wifi':("0:.7 Primeira@1:.35 Silêncio@5:.1 barba@5:.4 nada@13:.6 horrível@15:.25 pegou@17:1",
 "Wi-Fi@0+.6 thud .5|fio@1 tick .5|macarrão@1 whoosh .6|oi@3 tick .5|senha@3 sting .5|barba@5 hit .6|dezenove@5 thud .7|arrasado@7 sting .5|família@7 thud .5|geladeira@9 click .5|opinião@9 thud .5|xampu@11 tick .5|idiomas@11 hit .4|nada@13 hit .6|bem@13 whoosh .4|terceiro@15 thud .5|horrível@15 sting .5|telhado@17 whoosh .5|pegou@17 hit .7"),
'boleto':("0:.7 Primeira@1:.35 desfile@5:.9 amado@7:.35 malinha@11:.2 noventa@13:.5 felicidade@15:.3 correio@17:1",
 "boleto@0+.6 thud .5|sobrar@1 tick .6|fazer@1 thud .5|devolver@3 sting .5|feriado@5 hit .6|desfile@5 whoosh .5|campainha@7 click .7|ninguém@7 thud .5|talher@9 tick .7|vinte@9 thud .5|Desempregado@11 sting .5|porta@11 thud .6|você@11 tick .4|noventa@13 hit .5|parcelasse@15 sting .5|Não@16 hit .6|juros@17 tick .5|correio@17 thud .8"),
'sogra':("0:.7 Primeira@1:.35 festa@3:1 domingo@5:.2 Acabou@7:.35 defender@11:.5 chorar@15:.2 campainha@17:.7",
 "sogra@0+.6 thud .5|metade@1 tick .5|silêncio@1 thud .6|festa@3 hit .6|discurso@3 whoosh .4|domingo@5 tick .5|lasanha@5 sting .6|Acabou@7 thud .6|feijão@7 tick .5|espirrava@9 whoosh .6|meia@9 hit .5|briga@11 hit .5|você@11 tick .5|doce@13 tick .5|não@13 thud .8|chorar@15 sting .5|Vazio@15 thud .5|campainha@17 click .8|lasanha@17 whoosh .5|doente@17 hit .7"),
'banho':("0:.7 Primeira@1:.3 cabeça@3:.8 encontro@4:.35 vento@5:.6 resposta@7:.4 artistas@9:.8 indígenas@11:.5 comemorar@13:.7 cheiro@13:.2 chuva@15:1 dentro@17:.4",
 "banho@0+.6 thud .5|elevador@1 click .6|pessoa@1 sting .6|janela@3 whoosh .5|cachorro@3 hit .5|vento@5 whoosh .7|metros@5 thud .5|Acabavam@7 thud .5|chuveiro@7 hit .5|depois@7 tick .4|artistas@9 hit .5|nota@9 sting .4|mundo@11 thud .5|indígenas@11 whoosh .4|comemorar@13 tick .5|dono@13 sting .6|chuva@15 whoosh .8|cantando@15 hit .5|dentro@17 thud .7"),
'fofoca':("0:.7 Primeira@1:.35 Corta@3:.6 sumir@5:.3 você@7:.1 minutos@11:.5 guardados@13:.2 explodia@13:.7 jornalismo@15:1 janela@17:.15 maior@17:1",
 "fofoca@0+.6 thud .5|emprego@1 sting .5|carreira@1 tick .5|Corta@3 click .7|seca@3 whoosh .5|tchau@3 thud .5|quem@3 sting .4|sumir@5 whoosh .6|rápido@5 hit .5|outro@7 tick .5|você@7+.6 tick .3|Pois@9 thud .5|cinquenta@11 tick .6|maldade@11 thud .4|guardados@13 click .5|explodia@13 hit .9|frente@15 tick .5|trás@15 tick .5|jornalismo@15 hit .7|janela@17 whoosh .5|maior@17 sting .6")}
def P(s): s=s.replace('+',' + '); return re.sub(r'\+ \.','+ 0.',s)
def faz(X):
    for e,(b,s) in X.items():
        B=[dict(at=0 if x.split(':')[0]=='0' else x.split(':')[0],level=float(x.split(':')[1])) for x in b.split()]
        J=[dict(at=P(x.split()[0]),type=x.split()[1],vol=float(x.split()[2])) for x in s.split('|')]
        json.dump(dict(mixkit=False,music=dict(level=-15),bed=B,sfx=J),open(f'{A}/{e}/sfx.json','w'),ensure_ascii=False,indent=1)
        L=[l['text'].split() for l in json.load(open(f'{A}/{e}/lines.json'))['lines']]; n=lambda w:re.sub(r'[^\w-]','',w).lower()
        for q in B+J:
            if q['at']==0: continue
            w,i=q['at'].split(' ')[0].split('@')
            if n(w) not in map(n,L[int(i)]): print('MISSING',e,q['at'])
if __name__=='__main__': faz(X)
