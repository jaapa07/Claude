# clima (palavra@linha) e efeitos de cada episódio -> music.json e sfx.json. Roda de dentro de story/heroi
import json,re
M={1:"0 chefe|perder@0+0.3 silence|vamos@1 vila|chegou@7 heroi|buraco@9 silence|cem@10 corrida|céu@11 aviso|se@14 silence|vez@15+0.7 heroi|correu@16 corrida|desculpa@17 vila|ele@18 corrida|até@19 silence|era@19 chefe|escorregou@22 silence|fim@23 vazio|ele@25 corrida|irmã@25 vila|obrigado@27 silence|gente@27 triste"}
X={1:"menino@0 cai .5|perder@0 quebra .9|vamos@1-0.1 rebobina .5|vila@3 seleciona .5|dito@4 seleciona .3|vezes@4 moeda .3|batata@4 pisa .4|botão@6 seleciona .5|chegou@7 start .5|ouro@7 moeda .5|vermelha@7 moeda .5|vidas@7 moeda .7|três@9 tic .5|passos@9 tic .6|caiu@9 pulo .5|buraco@9 cai .7|buraco@9+0.6 explode .6|vezes@10 chuva .7|vezes@10+2.2 explode .7|vermelho@11 alarme .5|aviso@11 seleciona .6|acabou@12 dano .5|desligado@12 dano .6|botão@13 seleciona .6|uma@14 dano .4|vez@15+0.75 start .9|vez@15+0.7 explode .6|vez@15+1.6 pronto .5|pulou@16 pulo .7|pulou@16+0.2 moeda .4|pulou@16+0.4 moeda .4|batata@16-0.5 pulo .5|batata@16-0.1 pisa .9|vinte@18 pisa .6|batatas@18 pisa .6|pediu@18 pisa .5|desculpa@18 moeda .4|todas@18 moeda .4|tremeu@19-0.5 treme .9|chefão@19 explode .6|manhã@20 fogo .5|fome@21 pronto .5|ele@22 fogo .6|pulou@22 pulo .7|fogo@22 fogo .6|faltava@22 pulo .4|escorregou@22 dano .6|escorregou@22+0.3 cai .7|escorregou@22+1.4 explode .8|fim@23-0.1 morre .6|lembrança@23 seleciona .5|qualquer@24 tic .5|preciso@24 tic .5|voltar@24+0.4 seleciona .7|voltar@24+1.05 quebra .9|venceu@25 pulo .6|venceu@25+0.1 explode .8|torradeira@25 vence .6|correndo@25 seleciona .3|conseguiu@26 moeda .4|conhece@27+0.5 esquece .7"}
FX=set('pulo moeda dano seleciona start explode cai morre vence pisa tic pronto rebobina alarme treme fogo quebra esquece chuva'.split())
for n in M:
    L=[set(re.findall(r'\w+',l['text'].lower())) for l in json.load(open(f'pix{n}/lines.json'))['lines']]
    def ck(a):
        if a=='0': return 0
        m=re.match(r'(.+)@(\d+)([+-][\d.]+)?$',a); assert m[1] in L[int(m[2])],a; return a
    json.dump([{'at':ck(p.split()[0]),'mood':p.split()[1]} for p in M[n].split('|')],open(f'pix{n}/music.json','w'),ensure_ascii=False)
    fx=[{'at':0,'type':'file:fx/music.wav','vol':.5}]
    for p in X[n].split('|'): a,t,v=p.split(); assert t in FX,p; fx.append({'at':ck(a),'type':f'file:fx/{t}.wav','vol':float(v)*.7})
    json.dump({'mixkit':False,'roomtone':False,'music':'off','bed':[{'at':0,'level':0}],'sfx':fx},open(f'pix{n}/sfx.json','w'),ensure_ascii=False)
