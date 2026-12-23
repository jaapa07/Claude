"""Scripts of the 10 pm season: h1..h7 = A POUSADA DAS 22H (horror and drama, a joke now and then). python3 roteiros3.py [folder of the job file]
voices: f narrator; l Lia; o Seu Osmar, the innkeeper; t Tobias; d Davi, the brother; e the thing that copies his voice; v the Camareira; c the Camareira with her own voice"""
import json, os, re, sys
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FEM = 'flvc'                                                                    # voices made from the female reference
EX = dict(f=.42, l=.55, o=.40, t=.75, d=.55, e=.40, v=.40, c=.55)
EP = {
'h1': ("O quarto treze", """
f|Existe uma pousada que só *aparece:yellow* depois das dez da noite.|.5
f|A Lia achou ela na chuva, procurando o *irmão.:teal* Ele sumiu faz um ano.|.6
o|Boa noite, *Lia.:red* A gente estava te esperando.|.6
l|Eu não falei o meu *nome.:red*|.9
o|Quarto *treze.:yellow* São só três regras.|.4
o|Não abra a *porta:red* depois das dez. Não *responda:red* se te chamarem.|.5
o|E o café da manhã é até as *nove.:teal*|.6
l|E se eu *perder:yellow* o café?|.5
o|Fique tranquila. Ninguém nunca *chegou:red* até o café.|.9
f|No corredor, as portas tinham marcas de *unha.:red*|.5
f|Do lado de *dentro.:red*|.9
f|Dez horas em ponto. A luz *apagou.:red*|.7
f|E alguém bateu. Três *vezes.:yellow*|1.0
e|Lia? Sou *eu.:teal* Abre a porta.|.8
f|Era a voz do *irmão:teal* dela.|.5
l|*Davi?:teal*|1.0
e|Que bom que você *respondeu.:red*|.9
f|Foi aí que ela percebeu. A batida não vinha da *porta.:yellow*|.6
f|Vinha de dentro do *armário.:red*|1.2
f|Você abriria esse armário? Comenta aí!|.4""", 'EP 2: DENTRO DO ARMÁRIO'),
'h2': ("Dentro do armário", """
f|Tem alguém batendo. Do lado de dentro do *armário.:red*|.6
l|Davi? É *você?:teal*|.9
f|A porta abriu sozinha. Bem *devagar.:red*|.9
t|Não me machuca! Eu tenho medo de *fantasma!:yellow*|.5
l|Você *é:teal* um fantasma.|.7
t|Onde? Onde ele *está?:red*|.7
f|O nome dele é Tobias. Está no quarto treze faz quarenta *anos.:yellow*|.5
l|Quem falou com a voz do meu *irmão?:teal*|.5
t|Fala baixo. Foi a *Camareira.:red*|.7
f|No corredor, um carrinho de limpeza começou a *ranger.:red*|.7
t|Ela passa toda noite. Se você *respirar,:red* ela escuta.|.6
f|O carrinho foi chegando. E *parou:red* na porta deles.|.9
f|A Lia prendeu a respiração. O Tobias também. Ele nem *precisava.:yellow*|.6
f|A maçaneta *girou.:red*|1.0
f|Depois, silêncio. Ela foi *embora.:teal*|.7
f|E por baixo da porta, entrou um *bilhete.:yellow*|.6
v|Volto à meia-noite. Deixei uma toalha limpa na sua *cama.:red*|.9
f|A Lia olhou pra cama. A toalha já estava *lá.:red*|.8
f|E tinha alguém deitado *embaixo:red* dela.|1.2
f|Você dormia nesse quarto? Comenta aí!|.4""", 'EP 3: A PAREDE DE FOTOS'),
'h3': ("A parede de fotos", """
f|Embaixo da toalha não tinha ninguém. Só um recado: *saia:red* do quarto.|.5
f|Então a Lia fez a pior escolha do mundo. Foi pro *corredor.:red*|.6
t|Eu vou atrás. Se der ruim, dá ruim em *você:yellow* primeiro.|.6
f|Na parede, tinha uma foto de cada *hóspede.:teal*|.5
f|Todos sorrindo. Todos olhando pra *ela.:red*|.7
l|Tobias, esse aqui é *você.:teal*|.5
t|Nossa. Eu era *bonito.:yellow*|.6
f|Embaixo, a data de entrada. E nenhuma data de *saída.:red*|.8
f|Foi aí que ela achou o *Davi.:teal*|.8
l|É o meu irmão. Ele tá com o casaco que eu *dei.:teal*|.8
f|Ela piscou. E a foto *mudou.:red*|.8
f|O Davi não estava mais sorrindo. Estava *gritando.:red*|1.0
t|Lia, tem um quadro *novo:yellow* aqui do lado.|.7
f|A moldura estava vazia. Com o nome *dela.:red*|.8
f|E lá dentro, bem devagar, começou a aparecer um *rosto.:red*|.9
l|Tobias, quebra o *quadro!:red*|.4
t|Eu atravesso as coisas, *Lia!:yellow*|.6
f|Ela quebrou. E todas as fotos viraram a *cabeça.:red*|.8
f|No fundo do corredor, alguém apagou a primeira *luz.:red*|1.0
f|Você olharia pra trás? Comenta aí!|.4""", 'EP 4: O CORREDOR SEM FIM'),
'h4': ("O corredor sem fim", """
f|A Lia correu. Passou pelo quarto dez, pelo onze, pelo *doze.:yellow*|.4
f|Depois do doze, veio o dez de *novo.:red*|.7
t|Eu corro aqui faz quarenta anos. E não perdi um *quilo.:yellow*|.6
l|Esse corredor não tem *fim!:red*|.5
t|Tem. Mas ele só acaba pra quem anda de *costas.:teal*|.7
f|De costas, você não vê pra onde *vai.:yellow*|.5
f|Mas vê o que vem *atrás.:red*|.9
f|A Camareira. Três metros de altura. E *nenhum:red* rosto.|.8
v|Quarto treze. Está na hora da *limpeza.:red*|.7
t|Não corre! Ela gosta de *silêncio.:teal* Canta alguma coisa!|.5
f|A Lia cantou a música que fazia o irmão *dormir.:teal*|.8
f|E a Camareira *parou.:teal*|.9
f|De onde devia ter um olho, caiu uma *lágrima.:teal*|.9
v|Eu *conheço:teal* essa música.|.9
f|As luzes piscaram. E uma porta *abriu.:yellow*|.6
f|Ela não tinha número. Tinha uma palavra: *restaurante.:red*|.7
t|Até que enfim. Tô com uma *fome.:yellow*|.6
f|Lá dentro, sentado na mesa, estava o *Davi.:teal*|.8
f|E ele estava *sorrindo:red* igual na foto.|1.0
f|Você entraria? Comenta aí!|.4""", 'EP 5: O CAFÉ DA MANHÃ'),
'h5': ("O café da manhã", """
f|A mesa era enorme. Os hóspedes comiam em *silêncio.:yellow*|.5
f|E nenhum deles tinha *sombra.:red*|.8
l|Davi! Sou eu, a *Lia!:teal*|.8
d|Desculpa, moça. Eu te *conheço?:red*|1.0
f|Cada colher daquela sopa apaga uma *lembrança.:red*|.6
f|Ele já tinha tomado *trezentas.:red*|.8
o|Sente-se. Hoje a sopa está com gosto de *infância.:purple*|.7
t|Tem sem *glúten?:yellow*|.8
o|Se você não comer, ele fica. Se você comer, ficam os *dois.:red*|.7
f|A Lia não comeu. Ela segurou a mão *gelada:teal* do irmão.|.6
l|Você tinha medo do escuro. Eu deixava a minha luz *acesa.:yellow*|.7
l|E eu dizia: enquanto tiver luz, eu tô *aqui.:yellow*|1.0
d|Enquanto tiver luz… *Lia?:teal*|1.0
f|Todos os hóspedes pararam de comer. Ao mesmo *tempo.:red*|.8
f|E viraram o pescoço. Mais do que um pescoço *vira.:red*|.8
o|Que pena. Eu gostava de vocês *dois.:red*|.6
f|E o Seu Osmar tirou o *sorriso.:red*|.6
f|Com as *mãos.:red*|1.0
f|O que tinha embaixo? Comenta aí!|.4""", 'EP 6: O DONO DA POUSADA'),
'h6': ("O dono da pousada", """
f|Embaixo do sorriso não tinha um rosto. Tinha outra *boca.:red*|.7
o|Toda pousada tem fome, menina. A minha come *lembranças.:purple*|.6
t|E eu aqui preocupado com o *glúten.:yellow*|.6
f|Eles correram pro porão. Lá, tinha um berço *vazio.:teal*|.7
f|E a foto de uma mulher, com um *bebê:teal* no colo.|.7
l|A Camareira foi a *primeira:teal* hóspede.|.6
f|Ela entregou todas as lembranças, pra salvar o *filho.:teal*|.7
f|Até esquecer o próprio *rosto.:red*|1.0
t|Lia, essa música que você *canta…:teal*|.7
t|A minha *mãe:teal* cantava pra mim.|1.1
f|O bebê cresceu. Voltou pra procurar a mãe. E a pousada *apagou:red* ele também.|.8
f|O Tobias passou quarenta anos se escondendo da própria *mãe.:red*|1.1
f|A porta do porão *rachou.:red*|.6
v|Quarto treze. Hora da *limpeza.:red*|.8
l|Tobias, se *esconde!:yellow*|.6
t|Não. Dessa vez, *não.:teal*|.9
f|E ele abriu a *porta.:yellow*|1.0
f|Será que ela vai lembrar dele? Comenta aí!|.4""", 'EP 7: O CHECK-OUT'),
'h7': ("O check-out", """
f|O Tobias parou na frente dela. Tremendo. E *cantou.:teal*|.8
v|Eu conheço essa *música.:teal*|.8
t|Oi, mãe. Desculpa a *demora.:teal*|1.0
f|E no lugar do vazio, apareceu um *rosto.:yellow*|.9
c|Você *cresceu,:teal* meu filho.|1.0
o|*Não!:red* Quem lembra, vai embora!|.6
f|As fotos caíram da parede. Cada hóspede lembrou do próprio *nome.:yellow*|.6
f|E a pousada começou a se *engolir.:red*|.6
l|Tobias, *vem!:yellow*|.5
t|Eu já morri, Lia. Só hoje que eu *reparei.:yellow*|.8
t|Vai. Enquanto tiver luz, eu tô *aqui.:teal*|1.0
f|A Lia e o Davi correram. E a porta fechou *atrás.:red*|.8
f|De manhã, só tinha mato. E uma mesa com *café.:yellow*|.6
d|Olha, Lia. A gente *chegou:teal* no café.|.9
f|Hoje, a Lia dorme com a luz *acesa.:yellow*|.5
f|Toda noite, às dez, ela pisca duas vezes. É o *Tobias.:teal*|.9
f|Mas ontem, ela piscou *três.:red*|1.1
o|Boa noite, Lia. O seu quarto está *pronto.:red*|1.1
f|Se a sua luz piscar hoje, não responda. Boa noite.|.6""", 'ATÉ AMANHÃ, ÀS 22H')}
if __name__ == '__main__':
    J = []
    for n, (tit, txt, prox) in EP.items():
        d = f'{A}/{n}'; os.makedirs(d + '/vo', exist_ok=True); L = []
        for i, r in enumerate(txt.strip().split('\n')):
            v, t, p = r.split('|'); key = {}
            def c(m): key[m[1]] = m[2]; return m[1]
            t = re.sub(r'\*([^*:]+):(\w+)\*', c, t); assert '*' not in t and v in EX, (n, i, t)
            L.append({"v": v, "text": t, "key": key, "pause": float(p)}); fem = v in FEM
            J.append(dict(text=t, ref=f"{A}/ep1/ref_{'f' if fem else 'm'}.wav", out=f"{d}/vo/raw{i:02d}_a.wav", ex=EX[v], cfg=.45 if fem else .4, temp=.7))
        json.dump({"engine": "files", "asr_lang": "pt", "whisper": "small", "lead": 1.6, "titulo": tit, "prox": prox, "lines": L}, open(d + '/lines.json', 'w'), ensure_ascii=False, indent=1)
        print(n, tit, len(L), 'lines', sum(len(l['text'].split()) for l in L), 'words')
    if len(sys.argv) > 1: json.dump([j for j in J if not os.path.exists(j['out'])], open(sys.argv[1] + '/v3t.json', 'w'), ensure_ascii=False)
