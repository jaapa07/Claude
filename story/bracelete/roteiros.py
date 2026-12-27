# O BRACELETE DA VOVÓ: 10 episódios, 5 artefatos, 1 cofre. Roda de dentro de story/heroi: python3 ../bracelete/roteiros.py [N...]
import sys; sys.path.insert(0,'.')
from serie import faz
A,B='ref/voz1.wav','ref/voz2.wav'
V={'narradora':(None,.92,.5),'davi':(B,1.2,.75),'vo':(None,.8,.6),'genoveva':(A,1.36,.6),'marina':(None,1.16,.75),'murilo':(A,1.06,.75),'professor':(B,.76,.6),'apagador':(B,.6,.8),'alan':(A,.9,.5),'mae':(None,1.02,.5),'barata':(A,.74,.75),'espelho':(A,.84,.65),'jacare':(B,.66,.75),'geladeira':(None,.64,.75)}
# voz|texto (*amarelo*, _vermelho_)|pausa depois
E={}
E[1]='''
narradora|Esta é a história de um menino que virou *rei*. Por causa de uma _galinha_.|.6
narradora|A vovó Carmem cuidava do Davi. E dizia "eu te amo" do jeito *dela*.
vo|Leva o casaco, menino! Come mais um pouquinho. E tira essa mão do _nariz_.
narradora|Um dia, a cadeira dela ficou *vazia*.|1.3
narradora|Os primos herdaram televisão, bicicleta e dinheiro. O Davi herdou uma *caixinha*.
davi|Isso é uma _galinha_?
narradora|Era um bracelete de crochê. Rosa. Com pompom, guizo e uma galinha *sorrindo*.
vo|Davi, meu amor. Use todo dia. Toda hora. E nunca, nunca _tire_.
vo|É feio? É. Mas feio mesmo é sair sem *casaco*.
davi|Eu prometo, *vovó*.|.8
narradora|Prometer em casa foi fácil. Só que, na segunda-feira, tinha _escola_.
narradora|Ele escondeu o braço na mochila. No boné. Dentro de um *pão*.
narradora|Mas o guizo tocava toda vez que ele *respirava*.|1.0
murilo|Gente! O Davi está usando uma _galinha_!
narradora|A escola inteira riu. O professor riu. Até o *bebedouro* riu.
murilo|Ei, rei do galinheiro! Bota um _ovo_!
professor|Silêncio! Davi, essa galinha fez a *matrícula*?
marina|Eu achei *lindo*!
davi|Você está falando *sério*?
marina|Não. É horrível. Mas foi feito com *amor*.|.5
davi|Ela pediu para eu nunca tirar. E eu *prometi*.
narradora|No recreio, o Murilo pegou a bola mais pesada do _ginásio_.
murilo|Galinha voa? Vamos _descobrir_!|1.8
narradora|A bola virou um novelo de *lã*.|.7
davi|Eu não fiz _nada_!
genoveva|Claro que não. Quem fez fui *eu*.|.7
davi|A galinha _falou_?
genoveva|Falei. E fecha essa boca, menino. A sua avó era uma *rainha*.|.6'''
E[2]='''
narradora|O menino levou a galinha para o banheiro. Era uma conversa *particular*.
davi|Você está _viva_?
genoveva|Eu sou a Genoveva. Conselheira real. E esse banheiro está um _nojo_.
davi|A minha avó não era rainha. Ela vendia *pamonha*!
genoveva|Rainha também paga *boleto*, querido.
genoveva|Vai até o guarda-roupa dela. E empurra os *casacos*.
narradora|Atrás dos casacos tinha mais casacos. E mais casacos. E, no fim… uma *porta*.|.9
davi|Que lugar é *este*?
genoveva|O Reino da Vovó. Aqui, as montanhas são de lã. E ninguém passa *fome*.
narradora|Os rios eram de café com leite. E o mosquito era de crochê. Mas _picava_.
narradora|No alto do castelo, tinha um cofre do tamanho de uma *casa*.
davi|O que é que tem lá *dentro*?
genoveva|O poder máximo. E a coroa do próximo *rei*.
narradora|O cofre tinha cinco buracos. Cada um com um *formato*.
genoveva|Um chinelo. Uns óculos. Uma dentadura. Uma colher de pau. E um *casaco*.
davi|Eu vou ter que salvar o reino com uma _dentadura_?
genoveva|Com *respeito*, menino. Com respeito.
narradora|Aí, o céu ficou branco. E uma parte do reino… _sumiu_.|1.0
davi|O que foi _isso_?
genoveva|Foi o _Apagador_. Ele come lembrança. Quem ninguém lembra… *desaparece*.
apagador|Um menino? A Carmem mandou um _menino_?
narradora|Ele era feito de poeira de giz. E da tristeza de quem foi _esquecido_.
apagador|Eu vou apagar a sua avó. Pedacinho por _pedacinho_.
davi|Ninguém apaga a minha *avó*!|1.0
narradora|Foi uma frase linda. Pena que a voz dele *desafinou*.
genoveva|Corre, meu rei! *Corre*!|.8
davi|Por onde a gente *começa*?
genoveva|Pelo mais perigoso. O _chinelo_.|.6'''
E[3]='''
narradora|O primeiro artefato ficava no lugar mais nojento do reino. Debaixo da _pia_.
davi|Por que é que guardaram o chinelo *aqui*?
genoveva|Ninguém guardou. Ele foi _sequestrado_.
barata|Quem entra no meu _palácio_?
narradora|Era o Barão das Baratas. Dois metros de altura. E de *bigode*.
davi|Eu vim buscar o chinelo da minha *avó*!
barata|Esse chinelo matou a minha família inteira! Oitocentas _primas_!
davi|Puxa… eu sinto *muito*.
barata|Obrigado. Eram todas chatas. Mas esse chinelo agora é _meu_!
narradora|O barão abriu as asas. Barata que voa. O pior pesadelo do *Brasil*.|1.8
davi|Ela voa! Socorro! Ela _voa_!
narradora|O Davi correu. A galinha correu. E ela nem tem *perna*.
genoveva|Usa o bracelete! Fala com voz de *vó*!
davi|Mas eu não sei falar igual a uma _vó_!
genoveva|Então, lembra do dia em que você quebrou o *vaso*.|.7
narradora|Era o vaso preferido dela. Ele tinha seis *anos*.
vo|Vem cá, Davi. Eu vou contar até _três_.|.6
narradora|Ele fechou os olhos e esperou a bronca. Mas, no três… ela deu um *abraço*.|1.0
davi|Barão… eu vou contar até _três_.
barata|Você não teria _coragem_!
davi|Um. Dois. _Três_!|2.6
barata|Isso é _trapaça_! O chinelo fez uma curva!|1.4
narradora|O barão se rendeu. E pediu desculpa para a *pia*.
genoveva|Primeiro artefato: o Chinelo que Nunca *Erra*!|.5
narradora|Na segunda-feira, alguém jogou uma bolinha de papel no *Davi*.|1.0
murilo|Ai! De onde veio esse _chinelo_?|.6
davi|Cuidado. Ele faz *curva*.|.6'''
E[4]='''
narradora|O segundo artefato mostrava a *verdade*. Por isso, ninguém queria achar.
narradora|Ele ficava na Floresta dos *Espelhos*.
espelho|Que menino lindo! Que músculos! Que *cabelo*!
davi|Gostei muito *dele*.
genoveva|Ele mente. Ontem, ele me chamou de *magra*.
espelho|Fica aqui comigo. Ninguém nunca mais vai _rir_ de você.|.6
narradora|No espelho, o Davi era alto, forte e popular. E não usava nenhum _bracelete_.
davi|Eu posso ser… *assim*?
espelho|Pode. É só _tirar_ a galinha.|.8
genoveva|Davi! O que a sua avó dizia quando você não achava as *coisas*?
davi|Se eu for aí e *achar*…
vo|Você vai _ver_!|2.0
narradora|E ele viu. Os espelhos racharam. E, atrás do último, estavam os *óculos*.
genoveva|Segundo artefato: os Óculos que Acham *Tudo*!|.5
narradora|Com eles, o Davi viu a verdade da escola *inteira*.
narradora|O professor usava _peruca_. O porteiro dançava balé. E a coxinha não tinha *frango*.
marina|E eu? O que é que você vê em *mim*?
davi|Que você também acha a galinha *bonita*.
marina|Desliga esse negócio _agora_!
narradora|E aí, ele olhou para o *Murilo*.|.7
narradora|O Murilo chorava no banheiro toda terça-feira. Abraçado num *chapéu*.
davi|De quem é esse *chapéu*?
murilo|Era do meu avô. E não é da sua _conta_!|.6
davi|Eu não vou contar para *ninguém*.
murilo|Por que não? Eu sempre _ri_ de você.
davi|Porque eu sei como isso *dói*.|1.0
narradora|Em casa, ele olhou o retrato da avó. O rosto dela estava _apagando_.|.8'''
E[5]='''
narradora|O terceiro artefato estava no fundo de um copo. Um copo do tamanho de um *lago*.
davi|Eu não vou pôr a mão nessa _dentadura_!
genoveva|A sua avó punha na *boca*, querido.
marina|Eu vim ajudar! Eu trouxe boia, lanterna e *sanduíche*!
narradora|A Marina descobriu tudo. Ela anota a vida dos outros num *caderno*.
jacare|Quem está fazendo barulho no meu _lago_?
narradora|Era um jacaré enorme. Feroz. E completamente *banguela*.|.7
jacare|Eu vou _morder_ vocês!
marina|Vai morder com que *dente*?
jacare|Nossa. Isso foi _cruel_.
narradora|Ele abocanhou o Davi mesmo assim. Foi molhado. Foi morno. Foi _horrível_.|1.2
davi|Socorro! Aqui dentro só tem _gengiva_!
jacare|A dentadura é minha! Faz dez anos que eu só tomo *sopa*!
narradora|O Davi podia usar o chinelo. Mas ele lembrou da cozinha da *avó*.
vo|Bicho bravo, quase sempre, é bicho com *fome*.|.6
davi|Do que é que você sente *saudade*?
jacare|De mastigar. E de ter alguém na mesa *comigo*.|.8
narradora|A Marina cortou o sanduíche em mil pedacinhos bem *pequenos*.
jacare|Ninguém nunca cortou mortadela para *mim*.|.7
narradora|Ele chorou tanto que o lago *transbordou*.
jacare|Pode levar a dentadura. Mas vem me visitar no *domingo*.
davi|Eu prometo. E eu cumpro *promessa*!
genoveva|Terceiro artefato: a Dentadura que Morde quem _Mente_!|.5
narradora|Eles testaram na escola. O professor disse que adorava dar *aula*.|1.0
professor|Ai! Está bem! O meu sonho era ser *cantor*!
narradora|Já eram três artefatos. E o Apagador estava contando nos _dedos_.
apagador|Ele não larga o bracelete por medo. Mas vai largar por _vergonha_.|.7'''
E[6]='''
narradora|Toda avó tem uma geladeira. E, no fundo dela, mora o _mal_.
genoveva|O quarto artefato está ali. Dentro do pote de *sorvete*.
davi|Que maravilha! Eu adoro *sorvete*!
narradora|Ele abriu. Era _feijão_. Congelado. Do século *passado*.|1.0
davi|Essa é a maior _traição_ do mundo!
geladeira|Quem deixou a minha porta _aberta_?
narradora|A Geladeira Assombrada acordou. Com dente de gelo e bafo de *cebola*.
geladeira|Você está gastando _energia_!|1.8
marina|Ela congelou o _Davi_!
narradora|Ele virou picolé de menino. Só a galinha ficou para *fora*.
genoveva|Marina! Pega a *colher*!
marina|Ela está presa no _feijão_!
genoveva|Então, fala a frase mais poderosa do *reino*!
marina|Come mais um *pouquinho*!|1.5
narradora|O gelo tremeu. E uma voz fraquinha veio lá de *dentro*.
davi|Não cabe mais nada! Eu estou _cheio_!
vo|Você está magrinho. Come mais um *pouquinho*.|.6
narradora|Arroz. Feijão. Bife. Lasanha. E, do lado da lasanha… outra *lasanha*.
narradora|A cada garfada, o braço dele *crescia*.|1.6
davi|Agora, eu quero a _sobremesa_!|2.4
narradora|Ele levantou a geladeira com uma mão só. E, com carinho, fechou a *porta*.
geladeira|Obrigada. Eu estava com tanto *frio*.|.7
genoveva|Quarto artefato: a Colher de Pau que Alimenta o *Mundo*!|.5
narradora|Só faltava um. Mas, na escola, tinha um aluno *novo*.
narradora|Bonito. Educado. E sem nenhuma _sombra_.|.7
alan|Oi, Davi. Eu gostei de você. Só não gostei da _galinha_.|.7'''
E[7]='''
narradora|O nome dele era Alan. Cabelo perfeito, tênis caro e convite para todo *mundo*.
alan|Sábado tem festa na minha casa. E você vai ser o *rei* da festa.
davi|Eu? O rei da *festa*?
alan|Claro. Só não leva essa galinha. Vão _rir_ de você.
genoveva|Eu não fui com a cara *dele*.
davi|Você não vai com a cara de *ninguém*.
marina|Davi, olha para o chão! Ele não tem _sombra_!
davi|Eu já salvei um reino inteiro! E ainda me chamam de _galinheiro_!
narradora|No sábado, ele ficou uma hora na frente do *espelho*.
genoveva|Você prometeu, *menino*.
davi|É só uma noite. Ela nem vai _saber_.|.9
narradora|E o Davi tirou o _bracelete_.|1.8
narradora|A galinha parou de sorrir. Agora era só um novelo de *lã*.|.7
narradora|A festa era incrível. Todo mundo dançou com ele. E ninguém *riu*.
davi|Hoje é o melhor dia da minha *vida*!
alan|Está vendo? Você não precisa dessas coisas _velhas_.
marina|Davi! Cadê o bracelete da sua *avó*?
davi|Avó? Mas que _avó_?|1.8
narradora|A música parou. E o Alan _sorriu_.
alan|Pronto. Só faltava você _esquecer_.|.8
narradora|O cabelo perfeito caiu. O rosto perfeito caiu. Só sobrou poeira de _giz_.
apagador|Obrigado pela _festa_.|.7
narradora|Ele roubou o chinelo. Os óculos. A dentadura. E a *colher*.
marina|Davi, foge! O que você está fazendo aí _parado_?
davi|Desculpa… quem é *você*?|1.0
narradora|E, em cima da cama, no escuro, ficou uma galinha de crochê. _Sozinha_.|1.0'''
E[8]='''
narradora|No domingo, a cidade acordou limpa. Limpa _demais_.
narradora|Sem foto na parede. Sem nome na praça. Sem receita de *bolo*.
narradora|Os avós esperavam na janela. E ninguém _acenava_.|.5
davi|Mãe, de quem é essa cadeira *vazia*?
mae|Eu não sei, filho. Acho que ela sempre foi _vazia_.|1.0
marina|Davi, olha para mim! A sua avó se chamava *Carmem*!
davi|Desculpa. Eu não conheço nenhuma _Carmem_.|.7
narradora|Só a Marina lembrava. Porque ela anotava tudo no *caderno*.
marina|Dia doze: a avó do Davi me deu bolo. Dia treze: mais bolo. Dia quatorze: dor de *barriga*.
narradora|Só faltava o bracelete. Mas ele não estava mais na *cama*.
narradora|Estava com o _Murilo_.|.8
marina|Você _roubou_ a galinha?
murilo|Eu achei no lixo. E não consegui deixar ela *lá*.
marina|Mas logo *você*?
murilo|O meu avô me deu um chapéu ridículo. Eu nunca usei perto dele. E, depois… não deu mais *tempo*.|1.2
narradora|Os dois correram. E colocaram o bracelete no braço do *Davi*.|1.2
narradora|E não aconteceu… _nada_.
murilo|Essa galinha está _quebrada_!
marina|Não está. Quem tem que lembrar é *ele*.
narradora|Aí, a Marina tirou da mochila a última *arma*.
marina|Bolo de fubá. Do dia *doze*.
murilo|Isso aí tem três _semanas_!
narradora|O Davi deu uma mordida. E a cozinha inteira voltou. O rádio. O café. A *risada*.|1.6
davi|Vovó… *Carmem*.|1.4
genoveva|Até que enfim! Eu dormi de mau *jeito*!
davi|Me desculpa, Genoveva. Eu quebrei a _promessa_.
genoveva|Promessa é igual crochê, menino. Errou o ponto, faz de *novo*.|1.0'''
E[9]='''
narradora|O Apagador já tinha apagado quase tudo. Só faltava arrombar o *cofre*.
apagador|Quatro artefatos! Só falta o _casaco_!
genoveva|Ele nunca vai achar. O casaco não está no *reino*.
davi|E onde foi que ela *guardou*?
genoveva|Dentro da gaveta da sua *avó*.|.8
narradora|Estava embrulhado para presente. Era azul. Era lindo. E só tinha uma *manga*.|.9
davi|Por que é que falta uma *manga*?
genoveva|Porque ela não teve *tempo*.|1.3
narradora|Tinha um bilhete. Para o aniversário do Davi. Para ele não passar *frio*.|1.0
davi|Mas eu não sei fazer _crochê_!
genoveva|Ninguém sabe. Até *fazer*.
narradora|Ele errou o primeiro ponto. Errou o segundo. E furou o _dedo_.
murilo|Eu seguro a lã. Mas, se alguém perguntar, eu _nego_.
marina|Eu leio as instruções. Passo um: não _chorar_.
davi|Esse eu já _errei_.|.8
narradora|Eles trabalharam a noite toda. A manga ficou torta, curta e de outra *cor*.
genoveva|Ficou horrível. Ela ia *amar*.|1.0
genoveva|Quinto artefato: o Casaco que *Abraça*!
narradora|E os três entraram no guarda-roupa. Para a última _batalha_.
apagador|Três crianças e uma _galinha_?
murilo|Ei, monte de pó! Pensa _rápido_!|.8
narradora|O Murilo jogou a bola mais pesada do ginásio. Dessa vez, do lado *certo*.|1.4
marina|Ele soltou os *artefatos*!
narradora|O Davi pegou o chinelo. Os óculos. A dentadura. E a *colher*.
davi|Vovó… essa é por *você*!|2.6
narradora|Foi a maior chinelada da história do *universo*.|.6
narradora|O Davi correu até o cofre. Encaixou quatro artefatos. Só faltava o *casaco*.|.6
apagador|Espera, menino. Eu estou com _frio_.|1.0'''
E[10]='''
narradora|O Apagador estava no chão. Pequeno. Tremendo. E o cofre só precisava do *casaco*.
genoveva|Encaixa, Davi! Você vai ser *rei*!
murilo|Vai logo! Ele quase apagou todo _mundo_!
davi|Por que é que você apaga as *pessoas*?
apagador|Porque ninguém lembra de *mim*.|.8
apagador|Eu já fui a lembrança de alguém. Hoje, eu não sei nem o meu _nome_.|.9
narradora|O Davi olhou para o cofre. Olhou para o casaco. E lembrou de uma *voz*.
vo|Leva o *casaco*.|1.1
davi|Toma. Pode ficar com *ele*.|1.4
murilo|Você ficou _maluco_?
apagador|Uma das mangas é *torta*.
davi|Essa fui eu que *fiz*.|.9
narradora|O Apagador vestiu o casaco. E, pela primeira vez em cem anos, ficou *quentinho*.|1.0
narradora|O giz foi caindo. E, lá dentro, tinha só uma lembrança bem *pequena*.
davi|Você vai se chamar *Fubá*.|.8
narradora|Aí, sem ninguém encostar nele… o cofre *abriu*.|2.2
genoveva|Nunca foi sobre juntar os cinco artefatos. Era sobre dar o *último*.|.9
narradora|Dentro do cofre não tinha ouro. Tinha uma cozinha, um rádio e cheiro de *café*.|.8
vo|Você está *magrinho*.|1.3
davi|Vovó! É a *senhora*!|.9
davi|Eu tirei o bracelete. Eu _esqueci_ a senhora.
vo|E depois voltou. É só isso que *importa*.|.8
vo|Eu não deixei uma galinha feia para você. Eu deixei *coragem*.|.8
vo|Quem não tem vergonha de uma galinha… já pode ser *rei*.|1.0
davi|Eu posso ficar mais um *pouquinho*?
vo|Para o café, pode. Para sempre, _não_.|1.2
genoveva|Eu não estou chorando. Eu só *encolhi* na lavagem.|.6
narradora|E ela colocou a coroa nele. Era de crochê. Rosa. Com *pompom*.|1.8
narradora|As fotos voltaram. Os nomes voltaram. E os avós da janela… ganharam *visita*.|.6
narradora|E o rei Davi fez só uma *lei*.
davi|Todo mundo tem que ligar para a *avó*!|.6
narradora|Na segunda-feira, ele foi para a escola. Com a coroa e com o *bracelete*.|.6
professor|Davi, essa coroa fez a *matrícula*?
murilo|Essa galinha é _ridícula_.|.8
murilo|Faz uma para *mim*?|.9
narradora|E, na hora de sair, um vento frio bateu na *janela*.|.6
vo|Davi… leva o *casaco*.|1.0
narradora|Na cadeira vazia, tinha um casaco azul. Com as duas *mangas*.|1.4'''
if __name__=='__main__': faz(E,V,'bra')
