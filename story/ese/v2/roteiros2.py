"""roteiros2.py: scripts of episodes 25 to 31, same format as roteiros.py (argv 1: the voice jobs)"""
import sys
from roteiros import escreve
R={
'anonovo':'''f|E se não existisse *Ano-Novo?:yellow*|.35
m|Primeira coisa: a dieta ia ter que começar *hoje.:red* E não na segunda, depois do dia primeiro.
f|E as promessas de fim de *ano?:pink*
m|Acabavam. E a academia ia perder doze meses de mensalidade, de quem foi só *duas:yellow* vezes.
f|E pular as sete *ondas?:blue*
m|Ia ser só uma pessoa de branco, pulando no mar, numa terça-feira. E o salva-vidas *preocupado.:red*
f|E a cueca amarela, pra chamar *dinheiro?:green*
m|Ficava na gaveta. Ela tenta há trinta anos. E o dinheiro nunca ligou de *volta.:yellow*
f|E a *lentilha,:green* coitada?
m|Só é convidada uma vez por ano. Igual àquele *primo.:blue*
f|E por que o ano acaba em *dezembro?:yellow*
m|Essa é de verdade: a palavra dezembro vem do número *dez.:red* No calendário romano antigo, o ano começava em março.
f|Então a gente ia parar de *contar?:pink*
m|Hoje ia ser o dia setecentos e quarenta *mil.:yellow* Do mesmo ano. E o boleto continua vencendo.
f|E os fogos, à *meia-noite?:pink*
m|Os cachorros iam mandar uma carta de *agradecimento.:green* Assinada com a pata.
f|Mas e a chance de *recomeçar?:blue*
m|Aí, numa noite qualquer, alguém ia olhar pro relógio, e contar: três, dois, *um.:yellow* Só pra poder tentar de novo.
f|E a *dieta?:red*
m|Segunda-feira.
f|E você? Qual promessa você nunca *cumpre?:pink* Comenta aí! E feliz *Ano-Novo!:yellow*''',
'mae':'''f|E se não existisse *mãe:yellow* no mundo?|.35
m|Primeira coisa: ninguém ia achar mais *nada:red* dentro de casa. O Brasil inteiro procurando a outra meia.
f|Mas eu já olhei tudo, e não tá lá *dentro!:pink*
m|Aí ela abre a mesma gaveta, e acha em dois segundos. Isso não é mãe. É *radar.:yellow*
f|E o casaco, na hora de *sair?:blue*
m|Todo mundo ia passar *frio.:blue* Porque quem sente o seu frio é ela.
f|E o pote de plástico *emprestado?:green*
m|Esse ia ser livre. Hoje, quem perde a tampa do pote não volta pra *casa.:red*
f|E quando ela fala o nome *completo?:red*
m|Silêncio total. Até quem não é filho para, e pensa: o que foi que eu *fiz?:yellow*
f|E o que diz a *ciência?:blue*
m|Essa é de verdade: o bebê conhece a *voz:yellow* da mãe antes mesmo de nascer.
f|E quando você chega *tarde?:pink*
m|Não ia ter ninguém na sala, no escuro, fingindo que tava vendo *televisão.:yellow*
f|Então quem ia cuidar da *gente?:green*
m|Uma equipe. Médica, cozinheira, motorista, detetive e juíza. Quarenta pessoas. E ninguém ia lembrar do *casaco.:blue*
f|E o que ia fazer mais *falta?:pink*
m|O telefone tocando. E, do outro lado, aquela pergunta: você já *comeu?:yellow*
f|E você? Qual é a frase da sua *mãe?:pink* Comenta aí!''',
'cachorro':'''f|E se não existisse *cachorro?:yellow*|.35
m|Primeira coisa: ninguém ia fazer *festa:yellow* quando você chega em casa. E olha que você só foi até o portão.
f|E o carteiro, ia ser *feliz?:blue*
m|Ia trabalhar tranquilo. E com um vazio no peito. Aquilo era o único *exercício:green* dele.
f|E o barulho de *madrugada?:blue*
m|Você ia ter que levantar, e olhar. Hoje ele late, a gente grita: não é *nada!:red* E volta a dormir.
f|E quando cai comida no *chão?:pink*
m|Ia ficar no chão. Hoje, ela nem chega a *encostar.:yellow*
f|E com quem a gente ia falar com voz de *bebê?:pink*
m|Com o gerente do banco. Quem é o gerente mais *lindo?:yellow* Quem é?
f|E há quanto tempo ele anda com a *gente?:blue*
m|Essa é de verdade: há pelo menos quinze mil *anos.:yellow* Foi o primeiro animal que virou nosso amigo.
f|E o gato, ia assumir o *cargo?:green*
m|Assumia de manhã. E pedia demissão antes do *almoço.:red*
f|Então a casa ia ficar mais *limpa?:green*
m|Sem pelo, sem lama, sem chinelo comido. E sem ninguém te esperando na *porta.:blue*
f|Ai, não. E *agora?:pink*
m|Agora um lobo ia chegar perto da fogueira, de mansinho. E alguém ia dizer: quem é o lobinho mais *lindo?:yellow*
f|E você? Qual é o nome do seu *cachorro?:pink* Comenta aí!''',
'academia':'''f|E se não existisse *academia?:yellow*|.35
m|Primeira coisa: ninguém ia saber que você treina. Sem foto no espelho, o músculo nem *cresce.:red*
f|E o dinheiro da *mensalidade?:green*
m|Esse ia sobrar. É o único lugar em que a gente paga doze meses, e vai três *dias.:yellow*
f|E quem senta no aparelho, só pra mexer no *celular?:pink*
m|Ia pro banco da praça. É confortável, e ninguém pergunta: falta *quantas?:red*
f|E o treino de *perna?:blue*
m|Continuava igual. Ninguém fazia *antes,:yellow* ninguém ia fazer depois.
f|E aquela música *alta?:pink*
m|Ia pra cozinha. Dona Lúcia levantando dois sacos de arroz, no ritmo, com *grito:red* no final.
f|E o que quer dizer *ginástica?:blue*
m|Essa é de verdade: vem do grego, e quer dizer treinar *pelado.:red* Era assim que eles faziam.
f|Ainda bem que isso *mudou!:pink*
m|Ainda bem. Imagina a fila do *supino.:yellow*
f|Então como a gente ia ficar *forte?:green*
m|Do jeito antigo. Subindo a escada com todas as compras, numa viagem *só.:yellow*
f|E o que ia fazer *falta?:pink*
m|Aquele desconhecido, que te ajuda com o peso, e grita: é só você! Enquanto ele levanta tudo *sozinho.:yellow*
f|E você? Treina, ou só *paga?:pink* Comenta aí!''',
'churrasco':'''f|E se não existisse *churrasco?:yellow*|.35
m|Primeira coisa: o domingo ia acabar ao meio-dia. Sem ninguém dizendo: a carne já tá *saindo.:red*
f|E ela tava saindo *mesmo?:pink*
m|Nunca. Essa frase é da uma da tarde. A carne é das *quatro.:yellow*
f|E o dono da *churrasqueira?:red*
m|Perdia o *trono.:yellow* Ele não deixa ninguém encostar no espeto. Nem o bombeiro.
f|E aquele primo que só traz *gelo?:blue*
m|Esse ia ser descoberto. Quinze churrascos. Quinze sacos de gelo. Nenhuma *carne.:red*
f|E quem não come *carne?:green*
m|Também ia sofrer. O pão de *alho:yellow* era só dele. E ninguém respeitava.
f|E o que a ciência diz do *fogo?:red*
m|Essa é de verdade: tem cientista que defende que cozinhar ajudou o nosso *cérebro:pink* a crescer.
f|Então churrasco deixa a gente mais *inteligente?:green*
m|Até a terceira hora. Depois, alguém pega o *violão.:yellow*
f|E o cachorro da *casa?:pink*
m|Entrava em *greve.:red* Ele trabalhava embaixo da mesa, todo domingo, sem salário.
f|Então ia ser o fim do *domingo?:blue*
m|Até alguém juntar quatro tijolos, uma grelha e um vizinho. E dizer: é só uma carninha, coisa *rápida.:yellow*
f|E você? Bem passada, ou mal *passada?:pink* Comenta aí!''',
'mentira':'''f|E se não existisse *mentira?:yellow*|.35
m|Primeira coisa: ninguém mais ia dizer, tô chegando. Ia dizer: eu ainda tô no *banho.:blue*
f|E a entrevista de *emprego?:pink*
m|Qual é o seu maior defeito? Acordar. E por que você quer trabalhar aqui? *Boleto.:red*
f|E ganhar presente de *aniversário?:green*
m|Obrigado! É horrível. Vou dar pra minha *tia.:yellow*
f|E aquele botão: li e *concordo?:blue*
m|Ia mudar. Não li, não vou ler, e *concordo.:red*
f|E quando a amiga corta o *cabelo?:pink*
m|Ficou diferente. Diferente de *bom.:red*
f|Mas a gente mente *tanto:blue* assim?
m|Essa é de verdade: num estudo, seis em cada dez pessoas *mentiram,:yellow* numa conversa de dez minutos.
f|Seis em cada dez? Eu nunca *minto!:pink*
m|Sete em cada *dez.:red*
f|Então o mundo ia ser *melhor?:green*
m|Mais honesto, sim. E com muito menos convite pra *festa.:yellow*
f|E não ia sobrar nem uma *mentirinha?:pink*
m|Só uma. A sua avó pergunta se a comida tá boa. Queimou tudo. E você responde: é a melhor do *mundo.:yellow*
f|E você? Qual foi a sua última *mentirinha?:pink* Comenta aí!''',
'gravidade':'''f|E se não existisse *gravidade?:yellow*|.35
m|Primeira coisa: o pão nunca mais ia cair com a manteiga pra baixo. Ele ia pro *teto.:yellow*
f|E a *balança?:pink* Me diz que é verdade!
m|Todo mundo ia pesar zero quilo. A melhor segunda-feira da *história.:green*
f|E o café da *manhã?:blue*
m|Você ia ter que caçar o café. De *canudo.:yellow* Pela sala.
f|E como ia ficar o *futebol?:green*
m|Com um chute só, a bola ia parar em *Saturno.:yellow* E o juiz ia dar quarenta anos de acréscimo.
f|E o gato, que derruba tudo da *mesa?:pink*
m|Ele empurra o copo, e o copo não *cai.:red* O trabalho de uma vida, perdido.
f|E o corpo da gente *muda?:blue*
m|Essa é de verdade: no espaço, o astronauta *cresce.:green* Até uns cinco centímetros. Depois, volta tudo.
f|Então eu ia ficar mais *alta?:green*
m|Ia. Mas ninguém ia ver. Você ia tá no *teto.:yellow*
f|E como ia ser um *beijo?:pink*
m|Lindo. Os dois flutuando, devagar. Até alguém *espirrar.:red*
f|Então ela faz *falta?:pink*
m|Muita. É ela que segura a Lua, o mar, e a gente. A gravidade é o *abraço:yellow* da Terra.
f|E você? Ia voar, ou ia passar *mal?:pink* Comenta aí!'''}
if __name__=='__main__': escreve(R,sys.argv[1])
