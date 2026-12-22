"""The scripts of O ULTIMO VENTO, ep 2 to 7. python3 roteiros.py -> epN/lines.json + jobs for the voices (argv[1] = folder of the job files).
voices: f narrator, m Ren, y Yuna (narrator voice, brighter), v the Devourer (Ren's voice, far down), k Kaito. *word* = coloured caption."""
import json, os, re, sys
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EP = {
2: ("O outro lado do vento", """
f|Ren pulou no *portal:purple*. E caiu… pra *cima!:yellow*|.45
f|Do outro lado, o mundo estava de *cabeça:yellow* pra baixo.|.35
f|Ilhas voando. Cachoeiras *subindo.:teal* E nenhum som.|.6
m|Cadê o *vento?:teal*|.5
f|Preso. Cada vento que o monstro comeu virou uma *lanterna.:yellow*|.35
f|Eram milhares. E uma delas chamava o *nome:yellow* dele.|.4
y|Ren! Aqui em *cima!:teal*|.4
f|Era a *Yuna.:teal* A última guardiã do vento, presa ali há mil anos.|.4
y|Eu te chamei porque você *escuta:yellow* as folhas. Ninguém mais escuta.|.35
m|Mas eu só *varro:yellow* o chão.|.35
y|Varrer é *conversar:teal* com o vento, bobo.|.5
f|Ela abriu a mão, e soltou um vento bem *pequeno.:teal*|.35
f|Ele deu uma volta, e foi morar na *vassoura:yellow* do Ren.|.6
f|Só que as lanternas começaram a se *apagar.:red*|.5
v|Devolve o que é *meu.:purple*|.5
y|Ele achou a gente! *Corre!:red*|.35
f|A ilha *quebrou:red* embaixo dos pés deles.|.3
m|Segura na *vassoura!:yellow*|.9
f|E pela primeira vez na vida, o Ren *voou.:teal*|.6
f|Agora faltam três sopros perdidos: *fogo,:red* gelo e *tempestade.:purple* Qual você queria ter? Comenta aí!|.4""", 'EP 3: O SOPRO DO FOGO'),
3: ("O sopro do fogo", """
f|O primeiro sopro estava dentro de um *vulcão.:red*|.4
f|Lá embaixo existia uma cidade inteira de *ferreiros.:yellow*|.35
f|Mas fogo sem *vento:teal* não respira. E a cidade virou cinza.|.6
m|Não sobrou *ninguém:red* aqui.|.4
y|Sobrou, sim. *Olha:yellow* pra trás.|.6
f|Um leão de pedra, do tamanho de um *castelo,:yellow* abriu os olhos.|.5
f|Ele era o guardião do fogo. E estava *furioso.:red*|.4
y|Ren, *ataca!:red*|.3
m|Espera. Ele não está com *raiva.:red* Ele está sujo.|.6
f|Mil anos de cinza tinham *apagado:red* o coração dele.|.4
f|Então o Ren fez a única coisa que sabia fazer. Ele *varreu.:yellow*|.6
f|Varreu a pata. Varreu a juba. O leão levantou a *garra…:red*|.7
m|Calma, grandão. Só falta *aqui.:teal*|.7
f|E o coração do leão *acendeu.:red*|.9
f|As forjas acordaram, uma por uma. A cidade inteira voltou a *brilhar.:yellow*|.5
y|Ele te deu o *sopro:red* do fogo!|.4
f|A vassoura do Ren pegou fogo. E não *queimou.:yellow*|.5
f|Mas lá em cima, o céu ficou *branco.:teal* E começou a nevar.|.5
v|Um já foi, menino. *Congela.:teal*|.5
f|Você teria *atacado:red* ou *varrido:yellow* o leão? Comenta aí!|.4""", 'EP 4: O SOPRO DO GELO'),
4: ("O sopro do gelo", """
f|No reino do gelo, até o *tempo:teal* tinha parado.|.4
f|As ondas congelaram no ar. As cachoeiras viraram *vidro.:teal*|.45
m|Yuna, a sua mão está *sumindo!:red*|.4
y|Eu sou feita de vento, Ren. E o vento está *acabando.:red*|.6
f|Eles tinham só até o *amanhecer.:yellow*|.4
f|No meio do lago, o gelo era um *espelho.:teal*|.35
f|E o espelho mostrava o Ren sozinho, com uma vassoura *quebrada.:red*|.5
v|Você não é ninguém. Só um menino que varre o *chão.:purple*|.6
m|É. Eu sou *isso:yellow* mesmo.|.5
m|E esse chão aqui está *precisando.:teal*|.6
f|Ele varreu a neve. E embaixo do gelo, uma coisa enorme *abriu:yellow* o olho.|.7
y|É a *baleia:teal* do inverno! Ela está viva!|.4
f|O Ren encostou a vassoura de fogo no gelo, bem *devagar.:red*|.6
f|Trinc. *Trinc.:teal*|.9
f|E a baleia saiu *voando:teal* pelo céu.|.8
f|Ela cantou. E a cada nota, uma onda voltava a se *mexer.:yellow*|.5
y|O sopro do *gelo:teal* é seu, Ren.|.4
f|Mas a mão da Yuna não *voltou.:red*|.6
m|Falta só *um.:yellow* A gente vai conseguir.|.5
f|Será que dá *tempo?:red* Comenta aí o que você acha!|.4""", 'EP 5: A ARENA DA TEMPESTADE'),
5: ("A arena da tempestade", """
f|O último sopro ficava no lugar mais *alto:yellow* do mundo.|.35
f|Uma arena de pedra, em cima da *tempestade.:purple*|.5
f|E o Devorador já estava lá. *Esperando.:red*|.6
v|Demorou, varredor. O trovão já é *meu.:purple*|.5
m|Então eu vim *buscar.:yellow*|.6
f|Fogo na *direita!:red*|.35
f|Gelo na *esquerda!:teal*|.4
f|A cada golpe, um pedaço da arena *despencava:red* nas nuvens.|.5
y|Os pilares, Ren! O raio sempre cai no mais *alto!:yellow*|.4
f|Ele subiu correndo, pilar por pilar, com o raio *atrás.:purple*|.5
m|Agora! *Tempestade!:purple*|1.2
f|A máscara do monstro *rachou:yellow* no meio.|.5
f|E por trás dela, tinha um olho. Um olho de *gente.:red*|.7
m|Você… é uma *pessoa?:yellow*|.6
f|O Ren parou. Só um *segundo.:red*|.5
f|E um segundo foi o *bastante.:red*|.7
f|Crac. A vassoura se partiu em *duas.:red*|.8
y|Ren! *Não!:red*|.5
f|O monstro levou a Yuna. E o Ren caiu na *escuridão.:purple*|.6
f|Quem é que está atrás da *máscara?:yellow* Comenta o seu palpite!|.4""", 'EP 6: A VERDADE DO DEVORADOR'),
6: ("A verdade do Devorador", """
f|O Ren acordou no lugar onde o vento guarda as *memórias.:yellow*|.45
f|E a memória mais velha tinha *mil:yellow* anos.|.4
f|Um templo novo. Uma árvore pequena. E dois *irmãos.:teal*|.4
f|A Yuna, que cantava pro *vento.:teal* E o Kaito, que varria o *chão.:yellow*|.5
m|Ele era um varredor. Igual a *mim.:yellow*|.6
f|Um dia, o castelo começou a *cair.:red* Alguém tinha que segurar.|.4
k|Deixa comigo, Yuna. Eu *aguento.:yellow*|.5
f|Ele engoliu o vento inteiro, pra salvar a *vila.:yellow*|.5
f|E segurou o castelo sozinho. Um ano. Cem anos. *Mil:red* anos.|.6
f|Ninguém agradeceu. Ninguém *lembrou.:red*|.6
f|E a fome cresceu até virar *monstro.:purple*|.7
m|Ele não é mau. Ele está *cansado.:teal*|.6
f|O Ren olhou pra vassoura quebrada. Amarrou os pedaços com o *lenço.:teal*|.5
f|Ficou torta. Ficou *feia.:yellow* E ficou forte.|.6
f|Enquanto isso, em Kazemori, o céu *rasgou:purple* no meio.|.4
v|Hoje eu *solto:red* o castelo.|.6
f|Mil anos de pedra, em cima da *vila:yellow* inteira.|.5
m|Kaito! Me *espera!:teal*|.6
f|Dá pra *perdoar:teal* o Devorador? Sim ou não? Comenta aí!|.4""", 'EP 7: O ÚLTIMO VENTO (FINAL)'),
7: ("O final", """
f|O castelo caía. E dessa vez, não tinha *vento:teal* pra segurar.|.45
f|O Devorador era maior que as *montanhas.:purple*|.4
v|Acabou, menino. Eu *cansei.:red*|.6
m|Eu sei. Por isso eu vim *ajudar.:yellow*|.6
f|Fogo! Gelo! *Tempestade!:purple* Os três sopros de uma vez.|.8
f|O castelo parou por um segundo. E voltou a *cair.:red*|.5
m|Eu não consigo *sozinho!:red*|.6
f|Foi aí que ele ouviu um *barulho.:yellow*|.5
f|Uma vassoura. Depois dez. Depois a *vila:yellow* inteira.|.5
f|Todo mundo varrendo junto. E as folhas *subiram.:teal*|.8
m|Kaito! Ninguém precisa segurar o céu *sozinho!:yellow*|.7
f|Mil anos depois, alguém disse o *nome:yellow* dele.|.7
f|E a máscara *caiu.:teal*|1.0
k|Obrigado… *varredor.:teal*|.7
f|Ele abriu a boca, e devolveu todos os ventos do *mundo.:teal*|.9
f|O castelo subiu. O céu se *fechou.:yellow* E a Yuna abraçou o irmão.|.6
y|Tchau, Ren. Quando ventar, sou *eu.:teal*|.8
f|Hoje, em Kazemori, o vento nunca para. E o Ren? Ele ainda *varre:yellow* as folhas.|.5
m|Só que agora elas *respondem.:teal*|.9
f|Qual episódio foi o seu *favorito?:yellow* Comenta aí, e me diz qual história vem agora!|.4""", 'OBRIGADO POR ASSISTIR'),
}
if __name__ == '__main__':
    J = []
    for n, (tit, txt, prox) in EP.items():
        d = f'{A}/ep{n}'; os.makedirs(d + '/vo', exist_ok=True); L = []
        for i, r in enumerate(txt.strip().split('\n')):
            v, t, p = r.split('|'); key = {}
            def c(m): key[m[1]] = m[2]; return m[1]
            t = re.sub(r'\*([^*:]+):(\w+)\*', c, t); assert '*' not in t, (n, i, t)
            L.append({"v": v, "text": t, "key": key, "pause": float(p)})
            J.append(dict(text=t, ref=f"{A}/ep1/ref_{'f' if v in 'fy' else 'm'}.wav", out=f"{d}/vo/raw{i:02d}_a.wav", ex={'f': .5, 'y': .7, 'm': .7, 'v': .6, 'k': .5}[v], cfg=.45 if v in 'fy' else .4, temp=.7))
        json.dump({"engine": "files", "asr_lang": "pt", "whisper": "small", "lead": 1.6, "titulo": tit, "prox": prox, "lines": L}, open(d + '/lines.json', 'w'), ensure_ascii=False, indent=1)
        print(n, tit, len(L), 'lines', sum(len(l['text'].split()) for l in L), 'words')
    if len(sys.argv) > 1:
        for k in (0, 1): json.dump(J[k::2], open(f'{sys.argv[1]}/vs{k}.json', 'w'), ensure_ascii=False)
