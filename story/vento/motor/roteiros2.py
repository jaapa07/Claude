"""Scripts of the two comedy seasons. m1..m7 = MARMITA PRO REI DEMONIO, v1..v7 = VOVO SUPREMA. python3 roteiros2.py [folder of the job file]
voices: f narrator; m Zeca; a the delivery app; p Pipoca (baby dragon); d Demon King; h Astolfo the hero; g dragon mother / guards
        n Vovo Nana; t Teo; k Lorde Kuro; c Bigode the cat; j ninjas"""
import json, os, re, sys
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FEM = 'fang'                                                                    # voices made from the female reference
EX = dict(f=.55, a=.35, n=.6, g=.65, m=.75, p=.8, d=.65, h=.75, t=.8, k=.6, c=.45, j=.75)
EP = {
'm1': ("O pedido", """
f|Esse é o *Zeca.:yellow* O pior entregador do reino.|.35
f|Ele já entregou sopa de *cabeça:yellow* pra baixo.|.35
f|Já entregou um bolo… *sentado:red* em cima dele.|.5
a|Novo pedido. Uma marmita. Gorjeta: mil moedas de *ouro.:yellow*|.4
m|*Mil?:yellow* Aceito! Aceito! Aceito!|.4
a|Deseja ler o *endereço?:teal*|.35
m|Ler é pra quem tem *tempo!:yellow*|.6
a|Destino: castelo do Rei *Demônio.:red* Fim do mundo, número seis.|.8
m|Dá pra *cancelar?:red*|.4
a|Dá. A multa é a sua *alma.:purple*|.6
m|E parcela?|.6
f|O Zeca olhou pra marmita. A marmita estava *quentinha.:yellow*|.35
a|Atenção. Se a comida esfriar, o cliente destrói o *mundo.:red*|.5
m|Por causa de uma *marmita?:yellow*|.35
a|Na última vez, foi por causa de um *guardanapo.:red*|.7
f|Então ele subiu na bicicleta, respirou fundo, e pedalou como um *herói.:teal*|.7
a|Você está indo pro lado *errado.:red*|.7
f|Mas tinha alguém escondido dentro da mochila. E estava com *fome.:purple*|.5
f|Você aceitaria essa entrega por mil moedas? Comenta aí!|.4""", 'EP 2: O DRAGÃO DO PEDÁGIO'),
'm2': ("O dragão do pedágio", """
f|O Zeca tem uma marmita, uma bicicleta, e *nenhum:red* juízo.|.35
f|No meio da ponte, tinha um *dragão.:red* E uma cancela.|.5
g|Aqui é pedágio. São *dez:yellow* moedas.|.35
m|Moça, eu só tenho uma nota de *cinquenta.:yellow*|.5
g|Eu não tenho *troco.:red*|.7
f|Os dois se olharam em silêncio por *quatro:yellow* minutos.|.8
m|Aceita *cartão?:teal*|.35
g|A maquininha *derreteu.:red*|.4
g|Toda semana *derrete:red* uma.|.7
f|Foi aí que a mochila *arrotou.:purple*|.6
p|Oi. O arroz tá *ótimo.:yellow*|.5
m|Tem um bicho *comendo:red* a entrega!|.4
g|*Pipoca?:yellow* Meu filho! Eu te procurei a semana inteira!|.4
p|Mãe, na frente dos meus *amigos,:red* não!|.6
g|Você achou o meu bebê. Pode passar de *graça.:teal*|.4
p|Eu vou com ele, mãe. Ele tem *farofa.:yellow*|.5
g|Então leva o *casaco!:yellow*|.4
p|Mãe, eu sou de *fogo!:red*|.7
f|E assim o Zeca ganhou um parceiro. E perdeu metade do *arroz.:red*|.5
f|A sua mãe também manda levar casaco? Comenta aí!|.4""", 'EP 3: A FLORESTA SEM SINAL'),
'm3': ("A floresta sem sinal", """
f|Existe uma floresta de onde ninguém *volta.:red*|.35
f|Não é por causa dos monstros. É porque *não:red* pega sinal.|.6
a|Vire à direita. Vire à *esquerda.:yellow* Recalculando.|.35
a|Boa *sorte.:red*|.7
m|Ela me *abandonou!:red*|.4
p|Pergunta pra *árvore.:teal*|.4
m|Árvore não *fala,:yellow* Pipoca.|.5
g|Falo, sim. E você pisou no meu *pé.:red*|.6
m|Desculpa! A senhora sabe o *caminho?:teal*|.35
g|Sei. Segue reto, passa a pedra, vira onde era a *padaria.:yellow*|.6
m|Onde *era?:red*|.35
g|*Fechou:red* faz trezentos anos.|.8
f|Eles passaram pela mesma pedra onze *vezes.:yellow*|.35
f|Na décima segunda, a pedra deu *boa:teal* noite.|.7
p|Zeca, sente esse cheiro? É o *cheiro:yellow* da marmita.|.35
m|E daí? Ela tá na *mochila.:yellow*|.5
p|Não. O cheiro vem lá da *frente.:red*|.6
f|No meio do caminho, tinha um homem brilhando. Comendo a *marmita:red* deles.|.6
f|Quem é esse ladrão de marmita? Comenta aí o seu palpite!|.4""", 'EP 4: O HERÓI DE VERDADE'),
'm4': ("O herói de verdade", """
f|Esse homem brilhando é o *Astolfo.:yellow* O herói escolhido.|.35
f|Ele tem espada, capa, e um vento *particular:teal* no cabelo.|.6
h|Cidadão! Eu *salvei:yellow* esta marmita de você!|.4
m|Você *comeu:red* o bife!|.4
h|O bife era do *mal.:purple*|.7
h|Eu vou derrotar o Rei Demônio com o poder da *amizade!:yellow*|.4
p|E cadê os seus *amigos?:teal*|.9
h|Estão… *ocupados.:red*|.8
f|Então apareceu um monstro de pedra, do tamanho de um *prédio.:red*|.4
h|Afastem-se! Eu preciso *gritar:yellow* o nome do meu golpe!|.4
h|Lâmina Sagrada Suprema da Luz Eterna do Amanhecer Dourado da…|.2
f|O monstro *bateu:red* nele antes.|.7
m|Com licença, seu monstro. O senhor já *almoçou?:yellow*|.8
f|Ninguém nunca tinha *perguntado.:teal*|.6
f|O monstro ganhou a *salada.:teal* E chorou de emoção.|.4
p|Finalmente alguém quis a *salada.:yellow*|.6
h|Impossível! Ele venceu sem *gritar!:red*|.6
f|Só que começou a nevar. E a marmita começou a *esfriar.:red*|.5
f|Qual seria o nome do seu golpe? Comenta aí!|.4""", 'EP 5: A MARMITA ESFRIOU'),
'm5': ("A marmita esfriou", """
a|Atenção. A marmita está *morna.:red*|.4
f|No topo da montanha, fazia menos *quarenta:teal* graus.|.35
f|Estava tão frio que a palavra do Zeca *congelava:teal* no ar.|.5
m|Que *frio!:teal*|.7
f|E caía no *pé:red* dele.|.6
a|A marmita está *fria.:red* Fim do mundo em três minutos.|.4
m|Pipoca, *esquenta:red* ela!|.35
p|Eu nunca soltei fogo. Eu só solto *fumacinha.:purple*|.6
m|Todo mundo começa *pequeno.:yellow* Tenta!|.6
p|Ah, ah, *atchim!:yellow*|.8
f|Saiu uma *faísca.:yellow* Do tamanho de um grão de arroz.|.5
h|Que vergonha. Eu esquento com o meu *brilho!:yellow*|.5
f|Ele queimou a própria *capa.:red*|.7
m|Pipoca, lembra da sua mãe, na frente de todo mundo, te chamando de *bebê.:yellow*|.7
p|Ela me chamou de *quê?:red*|.6
p|Eu! Não! Sou! *Bebê!:red*|.9
f|A montanha inteira *derreteu.:red* Virou verão. Tinha gente de sunga.|.6
a|Marmita quente. E levemente *tostada.:yellow*|.6
f|E atrás da neve, apareceu o *castelo.:purple*|.5
f|O que te deixa bravo na hora? Comenta aí!|.4""", 'EP 6: O INTERFONE DO CASTELO'),
'm6': ("O interfone do castelo", """
f|O castelo do Rei Demônio. A porta mais *assustadora:red* do mundo.|.4
f|E do lado da porta, um *interfone.:yellow*|.6
g|Quem *é?:red*|.4
m|É a *marmita.:yellow*|.5
g|Que *marmita?:red*|.4
m|A que *pediram.:yellow*|.4
g|Quem *pediu?:red*|.6
m|O Rei *Demônio!:purple*|.4
g|Qual *bloco?:teal*|.9
f|Quarenta minutos depois, o portão *abriu.:teal*|.5
f|Tinha mil degraus. E o elevador estava em *manutenção.:red*|.5
a|Desde o ano *trezentos.:yellow*|.6
h|Um herói não teme uma *escada!:yellow*|.7
f|No degrau doze, ele pediu *água.:teal*|.6
f|Lá em cima, um exército de *esqueletos:red* esperava por eles.|.5
p|Zeca, eles estão *armados!:red*|.4
m|Não. Olha direito. Eles estão segurando *balões.:yellow*|.9
f|E a porta do trono *abriu:purple* sozinha.|.4
d|Você está *atrasado.:red*|.7
f|Por que os esqueletos têm balões? Comenta aí a sua teoria!|.4""", 'EP 7: O REI DEMÔNIO'),
'm7': ("O Rei Demônio", """
d|Entregador. Você demorou *sete:red* dias.|.5
m|Senhor… foi o *trânsito.:yellow*|.6
f|O Rei Demônio se levantou. O castelo inteiro *tremeu.:red*|.5
h|Prepare-se, monstro! Lâmina Sagrada Supre…|.2
d|*Senta.:red*|.35
h|Sim, *senhor.:yellow*|.7
f|O rei abriu a marmita, bem *devagar.:red*|.5
f|Dentro tinha meio arroz, zero bife, e um *dragão:yellow* dormindo.|.6
m|Eu posso *explicar.:red*|.6
d|Isso é… *farofa?:yellow*|.8
f|E uma lágrima caiu no *trono.:teal*|.5
d|Hoje é o meu *aniversário.:yellow* Eu convidei o mundo inteiro.|.4
d|Todo ano eu convido. E ninguém *vem.:red*|.8
m|A gente *veio.:teal*|1.0
f|Naquela noite, o Fim do Mundo teve a melhor *festa:yellow* da história.|.4
f|A mãe do Pipoca levou bolo. E o *casaco.:yellow*|.5
h|Então esses são… os meus *amigos!:teal*|.6
f|No fim, o rei deu cinco *estrelas.:yellow*|.35
d|Só não dei seis, porque faltou o *guardanapo.:red*|.7
f|Quem você convidaria pra essa festa? Comenta aí, que a próxima temporada já está chegando!|.4""", 'VEM AÍ: VOVÓ SUPREMA'),
'v1': ("O chinelo", """
f|Durante cinquenta anos, uma guerreira venceu *todas:yellow* as batalhas do mundo.|.4
f|Ninguém sabia o rosto dela. Só o nome: a *Suprema.:red*|.6
f|Hoje ela tem setenta e oito anos. E *joelho:yellow* ruim.|.6
n|Téo! Vem tomar *café!:yellow*|.4
t|Vó, tem trinta *ninjas:red* no quintal!|.4
n|Eles limparam o *pé?:yellow*|.8
j|Velha! Entregue o pergaminho *secreto!:purple*|.4
n|*Velha:red* é a sua educação.|.5
t|Vó, corre! Eles têm *espadas!:red*|.5
f|A vovó suspirou. Abaixou devagar. E tirou o *chinelo.:red*|.8
f|O vento *parou.:teal* Os pássaros fugiram.|.5
j|É só um *chinelo!:yellow*|.6
f|*Não:red* era só um chinelo.|1.0
f|Ele fez a *curva.:yellow* Acertou os trinta. E voltou pra mão dela.|.7
t|Vó… quem é *você?:teal*|.6
n|Eu sou a sua avó. E o seu café tá *esfriando.:yellow*|.7
f|Mas um ninja escapou. E não levou o pergaminho. Levou a receita do *bolo.:red*|.7
n|Agora é *pessoal.:red*|.6
f|A sua avó também tem o golpe do chinelo? Comenta aí!|.4""", 'EP 2: A RECEITA ROUBADA'),
'v2': ("A receita roubada", """
f|Roubaram a receita do bolo de fubá da *vovó.:yellow*|.4
t|Vó, é só um *bolo.:yellow*|.8
f|Foi a última vez que o Téo *disse:red* isso.|.6
n|Essa receita tem duzentos anos. E um ingrediente *secreto.:purple*|.4
t|E qual *é?:teal*|.3
n|Se eu contar, não é *secreto.:yellow*|.6
f|Então ela arrumou a *mala.:teal* Um casaco, outro casaco, e mais um casaco.|.5
t|Vó, tá *quarenta:red* graus!|.35
n|Vai que *esfria.:teal*|.7
f|O rastro dos ninjas ia até o topo do penhasco mais *alto:red* do reino.|.4
t|A senhora vai *escalar?:yellow*|.35
n|Com esse joelho? Eu vou de *ônibus.:yellow*|.8
f|O ônibus chegou *antes:yellow* dos ninjas.|.6
j|Como ela chegou *primeiro?:red*|.35
n|Idoso tem *preferência.:yellow*|.7
f|Ela abriu a bolsa. Tinha *bala:teal* de dezessete anos atrás.|.5
f|Um ninja aceitou. Está *grudado:red* no céu da boca até hoje.|.7
j|A receita já está com o nosso mestre! O Lorde *Kuro!:purple*|.5
f|E a vovó ficou *pálida.:red* Ela conhecia esse nome.|.5
f|O que a sua avó carrega na bolsa? Comenta aí!|.4""", 'EP 3: O TREINAMENTO'),
'v3': ("O treinamento", """
t|Vó, me ensina a *lutar!:yellow*|.4
n|Primeiro, você vai aprender a técnica mais *difícil.:red*|.5
n|Buscar pão, e voltar com o *troco:yellow* certo.|.8
f|O Téo treinou *três:yellow* dias e três noites.|.4
f|Lavou *louça:teal* embaixo da cachoeira.|.4
f|Carregou todas as sacolas em uma viagem *só.:red*|.6
t|Meus *dedos!:red*|.5
n|Dedo cresce *de:yellow* novo.|.35
t|Não *cresce,:red* vó!|.6
f|E veio a prova final. Dobrar um lençol de *elástico.:purple*|.9
f|Mestres *enlouqueceram:red* tentando.|.6
t|É *impossível!:red* Ele não tem canto!|.5
n|O canto está dentro de *você.:teal*|.8
f|O Téo fechou os olhos. Respirou. E *dobrou.:yellow*|1.0
f|A montanha *aplaudiu.:teal*|.6
c|Miau. Quer dizer… parabéns. *Miau.:yellow*|.8
t|Vó, o gato *falou!:red*|.4
n|Que gato? Eu não tenho *gato.:red*|.9
f|O Bigode morava naquela casa há seis *anos.:purple*|.6
f|Você sabe dobrar lençol de elástico? Seja sincero, e comenta aí!|.4""", 'EP 4: O GATO ESPIÃO'),
'v4': ("O gato espião", """
c|Tá bom, eu confesso. Eu sou um *espião.:purple*|.4
c|O Lorde Kuro me paga em *sardinha.:yellow*|.5
t|Você *traiu:red* a gente!|.35
c|Eu sou um *gato.:yellow* O que você esperava?|.7
f|O interrogatório foi *cruel.:red* A vovó ligou o aspirador.|.6
c|Eu falo! Eu falo *tudo!:red*|.5
c|O castelo dele fica no céu. E só entra quem vencer o *torneio.:yellow*|.5
f|O Torneio das Mil *Lâminas.:red* Os guerreiros mais fortes do planeta.|.4
f|E a vovó, com uma *sacolinha.:yellow*|.7
j|Eu treinei quarenta anos no *vulcão!:red*|.5
n|Quarenta anos? E nunca arrumou uma *namorada?:yellow*|.9
f|Ele saiu *chorando.:teal*|.5
j|Eu sou invencível! Eu não sinto *dor!:red*|.4
n|E a sua mãe, você *ligou:yellow* pra ela?|.8
f|Ele *desistiu:red* também.|.6
f|Ela venceu quarenta e sete lutas *sentada.:yellow*|.5
c|Essa mulher é um *monstro.:purple*|.4
f|Só faltava a final. E o último adversário era o *Téo.:red*|.7
f|Qual pergunta da sua família te derruba? Comenta aí!|.4""", 'EP 5: AVÓ CONTRA NETO'),
'v5': ("Avó contra neto", """
f|A final do torneio. *Avó:yellow* contra neto.|.5
t|Eu entrei escondido, vó. Eu quero provar que eu *cresci.:teal*|.4
n|Cresceu mesmo. Essa calça tá *curta.:yellow*|.7
t|Vó, na frente de todo mundo, *não!:red*|.5
f|O Téo atacou com tudo que ele *aprendeu.:teal*|.4
t|Golpe das Sacolas *Infinitas!:yellow*|.6
f|A vovó desviou *tricotando.:purple*|.7
t|Técnica do Lençol *Fantasma!:teal*|.5
f|E ela *sumiu:red* embaixo do lençol.|.9
f|Pela primeira vez em cinquenta anos, alguém *acertou:yellow* a Suprema.|.6
t|Vó? Vó, a senhora tá *bem?:red*|.8
f|Ela estava *dormindo.:yellow*|.5
f|Embaixo do lençol estava tão *quentinho.:yellow*|.8
c|O vencedor é… o *menino?:red*|.5
f|O Téo ganhou o torneio. E a vovó ganhou uma *soneca.:teal*|.6
n|Eu deixei ele *ganhar.:yellow*|.35
c|A senhora tava *roncando.:red*|.6
f|E então o céu se abriu. E uma escada *preta:purple* desceu.|.5
f|Quem ganha: a sua avó ou você? Comenta aí!|.4""", 'EP 6: O LORDE KURO'),
'v6': ("O Lorde Kuro", """
f|No topo do céu, o Lorde *Kuro:purple* esperava no escuro.|.5
k|Finalmente. Eu esperei trinta *anos:red* por este momento.|.5
n|Que *escuridão:yellow* é essa? Vai estragar a vista, menino.|.6
f|E ela acendeu a *luz.:yellow*|.8
k|Não! A luz *não!:red* Estragou o clima!|.5
t|Vó, a senhora *conhece:teal* ele?|.5
f|A vovó olhou bem. Limpou os *óculos.:teal* Olhou de novo.|.6
n|*Quinho?:yellow*|1.0
k|O meu nome é Lorde Kuro! O Imperador das *Trevas!:purple*|.5
n|Eu troquei a sua *fralda,:yellow* Quinho.|.8
f|Os ninjas se olharam. Um deles *anotou.:yellow*|.6
f|Ele foi o melhor *aluno:teal* da vovó. Até o dia em que foi embora.|.6
k|Você me *expulsou!:red*|.4
n|Eu mandei você levar o *lixo,:yellow* e você nunca mais voltou!|.9
k|Chega! Com a receita, eu tenho o poder *supremo!:red*|.5
f|Ele comeu o bolo inteiro. E ficou do tamanho de uma *montanha.:red*|.6
c|Isso é muito *fermento.:yellow*|.6
f|E a vovó calçou os *dois:red* chinelos.|.6
f|Você já fugiu de levar o lixo? Comenta aí!|.4""", 'EP 7: O INGREDIENTE SECRETO'),
'v7': ("O ingrediente secreto", """
f|Um lorde do tamanho de uma *montanha.:red* Contra uma vovó de um metro e meio.|.5
k|Nem o seu *chinelo:yellow* me alcança agora!|.5
n|Téo. Segura a minha *bolsa.:red*|.8
f|O mundo inteiro fez *silêncio.:teal*|.7
n|Chinelo Duplo. *Estilo:yellow* Domingo de Manhã!|1.1
f|O céu *rachou:red* no meio.|.5
f|Mas o Quinho não *caiu.:red*|.6
k|Não doeu! O que dói é outra *coisa!:purple*|.6
k|O meu bolo nunca ficou igual ao *seu!:red* Eu segui a receita!|.7
f|E a vovó *entendeu.:teal*|.6
n|Menino, você comeu *sozinho?:yellow*|1.0
k|Eu… *comi.:red*|.7
n|Então faltou o *ingrediente.:yellow* Esse bolo só funciona com a mesa cheia.|.9
f|O Lorde Kuro foi *encolhendo.:teal* Até ficar do tamanho de um neto.|.7
k|Desculpa, *vó.:teal*|.6
n|Desculpado. Agora leva o *lixo.:yellow*|.9
f|Trinta anos depois, ele *levou.:yellow*|.6
f|E até hoje, todo domingo, tem bolo. Com trinta ninjas, um gato espião, e pé *limpo.:teal*|.6
f|Marca a sua avó, ou alguém que faz o melhor bolo do mundo. E comenta: qual história vem agora?|.4""", 'OBRIGADO POR ASSISTIR')}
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
    if len(sys.argv) > 1: json.dump([j for j in J if not os.path.exists(j['out'])], open(sys.argv[1] + '/v2t.json', 'w'), ensure_ascii=False)
