// Missões paralelas, falas dos moradores e charadas. A lógica só mexe no jogo salvo (S), sem tela.
import { linhas } from './falas.js';
/* id | dono | quando aparece | título | o que fazer | prêmio
   fazer: caca:bicho:n · acha:nome:mapa,x,z;mapa#i · chefe:bicho:mapa,x,z:nível · fala:pessoa · prova:pergunta?op/op/op:certa
   prêmio: ouro, item×n, peça ou vidro (vidro vivo, para reforçar equipamento) */
const LISTA = `
@ pipa | nino | iara | A pipa do Nino | acha:Pipa vermelha:mundo,-13,7.5 | 120,gelM*2
nino.t A minha pipa voou para fora da vila! Ela é vermelha e tem um peixe desenhado.
teo.f Deixa comigo. Para que lado ela foi?
nino Para o lado da estrada. Eu ia buscar, mas a Dona Berê fez aquela cara.
> nino.t Achou a minha pipa? Ela é vermelha, tem um peixe. O peixe se chama Peixe.
< nino.f PEIXE! Você voltou!
nino.f Toma, juntei essas moedas procurando na areia. Pode ficar com tudo!
@ garrafas | tonho | sigrun | Garrafas na praia | acha:Garrafa com carta:mundo,-17,14;mundo,-24,8;mundo,3,8.5 | 300,gelG*1
tonho.t Têm aparecido garrafas na praia. Com carta dentro. Eu não sei ler direito, mas a letra... a letra eu conheço.
tonho Se achar mais alguma pela ilha, traz para mim?
> tonho Já achou as garrafas? Procure perto da água e da estrada.
< iara “Hoje a luz falhou duas vezes. Troquei o óleo. O menino dormiu no meu colo.” “Sonhei com o fundo do mar. Ele estava acordado.”
teo.t Essa letra...
tonho.t É do seu pai, Téo. Ele jogava uma carta por semana no mar. Dizia que o mar também precisava de notícias.
tonho Fique com elas. E com isto aqui, que ele me deixou guardado.
@ ovos | zito | iara | Galinhas fujonas | acha:Ovo azul:mundo,-10,2;mundo,-6,5.5;mundo,0.5,0 | 150,gelL*2
zito.s As minhas galinhas resolveram botar ovo pela ilha inteira! Ovo azul! Ninguém bota ovo azul!
zito Me traga três e eu descubro se dá para fazer omelete.
> zito São azuis, não tem como confundir. Olhe na beira da estrada.
< zito.f Ficou uma delícia. A língua ficou azul, mas passa.
@ sopa | bere | sigrun | Ervas para a sopa | acha:Erva-da-serra:mundo,6,-4.5;mundo,12,-6.5;mundo,-6.6,-3;mundo,16,-9.5 | 260,gelG*1
bere A sopa pede erva-da-serra, e os meus joelhos pedem para ficar em casa.
teo.f A gente traz, vó.
> bere Ela nasce junto da estrada que sobe para o norte e para o leste. Tem cheiro de limão com chuva.
< bere.t Limão com chuva... Que engraçado. Esse cheiro me deu uma saudade, e eu nem sei de quê.
bere Guardei uma tigela para cada um. E uma a mais, que é costume meu.
teo Para quem é a outra, vó?
bere.t Costume, menino. Só costume.
@ hidromel | thor | norte | Hidromel para Thor | caca:lobisomem:2 | 320,gelG*1
thor.b Uns ulfhednar beberam TODO o meu hidromel! Homens-lobo ladrões! Vinguem o meu barril!
> thor.t O barril se chamava Olaf.
< thor.f Justiça para Olaf! Tomem, bebam a isto. Vocês bebem suco? Bebam suco a isto!
@ gatos | bastet | anubis | Os gatos de Bastet | acha:Gato perdido:sol,20.5,16.5;mundo,10,10.5;mundo,2.5,5.5 | 300,floresta
bastet.t Três dos meus gatos não voltaram para o almoço. Gato não perde almoço.
bastet Se encontrarem, digam apenas “tem peixe”. Eles vão entender.
> bastet Um deles gosta de ficar no canto da vila. Os outros dois adoram estrada.
< bastet.f Miau, miau e miau. Eles disseram que vocês andam fazendo barulho demais, mas que são boa gente.
@ ferroada | isis | anubis | Ferroadas | caca:escorpiao:4 | 350,gelL*3
isis Sete escorpiões já foram meus guarda-costas. Estes de agora não são meus, e estão picando as crianças.
> isis Eles se escondem nas dunas e perto do templo.
< isis.f As crianças já podem brincar descalças de novo. Muito obrigada.
@ filhopao | hilda | c2b | Pão para os pescadores | acha:Barco de vidro:midgard,-14,14.5;midgard,-22,10;midgard,-5,17 | 600,vidro*2
hilda.t Há mais três barcos parados na costa. Eu levaria pão até eles, mas o caminho está cheio de bichos.
hilda Pode parecer bobagem. Mas se eles acordarem de repente, vão estar com fome.
> hilda Os barcos estão na costa do sul e do oeste.
< hilda.f Agora eles sabem que alguém passou por lá. Isso conta. Isso conta muito.
@ lobinho | ari | c2b | O amigo do Ari | acha:Filhote de lobo:midgard,-2,-1.5 | 500,gelG*1
ari.t Eu tinha um amigo filhote de lobo. Os adultos espantaram ele por causa do Fenrir.
ari.t Ele não fez nada! Ele só come biscoito!
> ari Ele tem uma orelha branca. Se chamar “Biscoito”, ele vem.
< ari.f BISCOITO! Mãe, ele pode dormir em casa? Ela disse que não. Ele vai dormir em casa.
@ minerio | sindri | fornalha | Minério de estrela | acha:Minério de estrela:mina1#0;mina2#1;mina3#0 | 700,vidro*4
sindri Deixei três pedras de minério de estrela na mina. Na correria, sabe? Fornalha viva, gritaria, irmão.
> sindri Uma em cada andar da mina, num canto das salas laterais.
< sindri.f Lindas! Tomem uma parte já fundida. É vidro vivo, a única coisa boa que essa maré trouxe. Reforça qualquer arma!
@ rei_troll | brokk | fornalha | O rei dos trolls | chefe:reitroll:midgard,17,4:14 | 900,plumas
brokk.b Um troll se declarou rei da estrada e cobra pedágio. Pedágio! De ANÃO!
> brokk Ele fica na estrada do leste, sentado como se fosse dono da montanha.
< brokk.f Sem rei e sem pedágio! Fiz esta capa com penas que o danado roubou de uma valquíria. Fica melhor em vocês.
@ carta_leif | leif | c2b | Uma carta para a mina | fala:brokk | 400,gelL*3
leif Tenho uma carta para o mestre Brokk. O carteiro é meu primo. E o meu primo tem medo de anão.
> leif O mestre Brokk trabalha na forja, ao lado do irmão. É o mais barulhento.
= brokk.s Uma carta! Deixa eu ver. “Caro cliente, sua barba foi classificada em segundo lugar no concurso.” SEGUNDO?!
brokk.b Quem ficou em primeiro?! O SINDRI?! Tomem, levem o troco. Eu preciso conversar com o meu irmão.
@ draugr_hilda | leif | fenrir | Os que não descansam | caca:draugr:5 | 800,vidro*2
leif.t Desde que a maré parou, os draugr saem dos barcos antigos. Cinco já seria um alívio.
> leif Eles andam pela neve, em volta da vila.
< leif.f Hoje dá para dormir com a porta destrancada. Bom, encostada.
@ colar | freyja | c3a | O colar de Freyja | acha:Colar Brísingamen:raiz2#0 | 1400,freyja
freyja.t O meu colar caiu na raiz da árvore. Brísingamen. Quatro anões, quatro noites... é uma longa história.
sigrun.s Senhora, talvez não na frente da Iara.
iara.s Eu tenho dezesseis anos!
> freyja Ele está em algum canto do segundo andar das raízes. Brilha como o pôr do sol.
< freyja.f Meu querido! Vocês não sabem o que passei por ele. Aceitem o meu arco, eu tenho outros três.
@ lembrancas | verdandi | c3c | Lembranças caídas | acha:Lembrança perdida:hel1#0;hel2#1;hel3#0 | 1200,vidro*3
verdandi.t Quando as almas param, as lembranças escorregam delas. Três caíram em Helheim. São de gente comum, por isso mesmo são importantes.
> verdandi Uma em cada salão. Parecem vaga-lumes.
< verdandi Uma avó ensinando a dar um nó. Um primeiro mergulho. Uma risada na hora errada. Já devolvi a quem pertence.
teo.t ... Que bom que alguém recebe de volta.
@ recado | skuld | c3a | O recado do esquilo | fala:fenrirzinho | 900,gelG*2
skuld.f O esquilo Ratatosk leva insultos da águia lá de cima até o dragão lá de baixo! Só que hoje ele está rouco!
skuld Entreguem este por ele? É para o dragãozinho que vocês... que vocês vão... já encontraram? Ele está ao lado da árvore.
> skuld O dragãozinho está dormindo perto da raiz grande.
= fenrirzinho Grrr?
teo.f “Prezado dragão, a sua cara parece um tamanco.” Assinado, a águia.
aviso O dragãozinho pensa. Pensa bastante. E solta uma gargalhada que cheira a fósforo. Depois empurra umas moedas com o focinho.
@ quiz | skuld | c3c | O jogo do amanhã | prova:Tenho nove filhas e nenhuma mora na mesma casa duas vezes. Elas chegam correndo e voltam de costas. Quem são?/As ondas, filhas de Ægir/As estrelas/As Nornas:0 | 1000,vidro*3
skuld.f Vamos brincar? Eu faço uma pergunta e você responde antes de eu perguntar! Não? Tá bom, depois então.
> skuld Pensa nas filhas de Ægir, o senhor do mar!
< skuld.f ACERTOU! Eu sabia que você ia acertar! Eu ACHO que eu sabia!
@ papiros | nefru | c4b | A biblioteca de cabeça | acha:Papiro raro:arq1#0;arq2#1;arq3#0;arq4#0 | 2000,vidro*4
nefru Quatro papiros ficaram fora do lugar quando as estátuas acordaram. Fora do LUGAR, entendem? Eu não consigo dormir.
> nefru Um em cada andar do arquivo. Por favor, não dobrem a pontinha.
< nefru.f Em ordem. Tudo em ordem. Vocês são pessoas maravilhosas e limpas.
@ gato_tui | tui | c4b | O escaravelho do Tui | acha:Escaravelho dourado:kemet,-6,3;kemet,4,-6;kemet,14,5;kemet,-13,-9 | 1500,gelG*2
tui.t Eu tinha quatro escaravelhos dourados e soltei todos para ver qual voava mais longe. Todos voaram longe.
> tui Eles gostam de ficar perto da estrada, porque lá tem mais... você sabe. Bolinhas.
< tui.f Rá, Ré, Ri e Ró! Faltou o Rú, mas esse eu inventei.
@ caravana | sabah | c4b | A estrada da caravana | caca:ladrao:5 | 1800,sentinela
sabah.b Cinco ladrões! Levaram os meus tapetes, a minha canela e o camelo. O camelo voltou, ele não gostou deles.
> sabah Eles atacam na estrada do sul, perto do Passo.
< sabah.f A canela voltou! E eu tenho uma armadura que ninguém nunca buscou. O tamanho é esse mesmo, ela se ajeita.
@ naga | pescador | c4b | A Senhora do Nilo | chefe:senhoranilo:kemet,-20,6:24 | 2200,vidro*5
pescador.t Tem uma naga enorme na margem de vidro. Ela não deixa ninguém chegar perto. Acho que está chorando.
> pescador Ela fica na margem do oeste.
< pescador.f Ela foi embora cantando! Quando a água voltar, garanto que vai ter peixe para todo mundo.
@ osiris | isisb | c5a | Os pedaços de Osíris | acha:Pedaço da estátua:duat1#0;duat2#0;duat3#1;duat4#0;kemet,8,12;kemet,-9,9;arq2#0 | 4000,egide
isis Há uma estátua de Osíris que se partiu, com esta confusão toda. Sete pedaços. Eu já fiz isso uma vez, com catorze. Mas hoje estou cansada.
sigrun.f Então hoje é a nossa vez, senhora.
> isis Quatro estão no Duat, um no arquivo, e dois pelo deserto. Não tenham pressa. Eu nunca tive.
< isis.t Ele está inteiro. Olhem o sorriso dele. O escultor acertou o sorriso.
isis.f Este escudo cuidou dele por muito tempo. Agora ele cuida de vocês.
@ sombras_set | setb | c5a | Treino com o tio | caca:espectro:4 | 2600,vidro*5
set.f Quer ver se presta para ficar na proa? Derrube quatro espectros antes que eu termine este figo.
> set.f Já comi dois figos.
< set.f Nada mau. Demoraram três figos. O recorde é meu: um figo e meio.
@ horas | rab | c5a | O nome do porteiro | prova:Rá nasce menino e envelhece ao longo do dia. Qual é o nome dele quando nasce, na forma de escaravelho?/Khepri/Sobek/Hathor:0 | 2400,gelG*3
ra.t Eu tenho três nomes: um de manhã, um ao meio-dia e um à noite. Hoje só lembro de dois. Atum é o da noite. Rá é o do meio-dia...
> ra.t O da manhã tem alguma coisa a ver com um escaravelho empurrando o sol.
< ra.f Khepri! Isso! Ah, que alívio. Imagine nascer sem saber o próprio nome.
@ reflexos | cora | c6a | Reflexos perdidos | acha:Reflexo guardado:torre1#0;torre2#1;torre3#0 | 3200,vidro*6
cora.t A torre prende os nossos reflexos. Se achar algum solto, traga. Tem gente aqui que esqueceu o próprio sorriso.
> cora Eles ficam nos cantos dos primeiros andares da torre.
< cora.f Olhe ali. A velha Ju está se penteando pela primeira vez em vinte anos. Obrigada.
@ carta_longe | juca | c6a | Uma carta para casa | fala:leif | 3000,vidro*4
juca.t Eu era pescador em Brisanorte. O meu irmão se chama Leif. Será que ele ainda espera por mim?
juca Se um dia vocês passarem por lá, entreguem isto. Não tem pressa. Aqui nunca tem.
> juca O Leif cuida do cais em Brisanorte. Ele ri pelo nariz.
= leif.s Esta letra... é do Juca! Ele está VIVO?!
leif.t “Leif, o seu barco afundou, mas eu nadei bem.” Era MEU barco, seu irmão desgraçado!
leif.f Digam a ele que a rede dele ainda está pendurada no mesmo lugar. E digam que eu ri. Não digam que eu chorei.
@ lanternas | juba | c6a | Lanternas do mar | acha:Lanterna apagada:partido,-14,9;partido,6,14;partido,13,-3;partido,-5,-13 | 3400,gelG*3
juba O faroleiro deixou quatro lanternas no Mar Partido, para quem chegasse nadando. Apagaram todas.
teo.t Foi ele quem pôs?
juba.t Uma por uma. Remando.
> juba Elas ficam junto dos caminhos. Só precisam que alguém as acenda.
< juba.f Hoje chegou um menino numa tábua. Disse que seguiu as luzes. Você entende o que isso quer dizer?
@ canhoes | cora | ninguem2 | Canhões à deriva | caca:canhao:4 | 3800,vidro*6
cora.b Uns canhões velhos criaram pernas e estão atirando nas casas. É exatamente o que parece.
> cora Eles andam pelo mar partido, perto da torre. Dá para ouvir.
< cora.f Silêncio, enfim. Do tipo bom.
@ flores | bere_v | c7a | Flores para depois | acha:Flor que não virou vidro:mundo,-9,-3;midgard,5,6;kemet,10,-9;partido,9,8 | 4500,vidro*8
bere.t Se a vila acordar, vai estar tudo sem cor. Eu queria flores na mesa quando eles abrissem os olhos.
bere Uma de cada mar seria bonito. Sei que é pedir muito.
> bere Uma em cada terra: Areluz, Midgard, Kemet e o Mar Partido.
< bere.f Que lindas. Vou deixar na janela, para elas verem a luz primeiro.
@ campeao1 | gondul | psig | Desafio de Valhalla | chefe:campeao:midgard,-15,-8:42 | 6000,runico
gondul.f Sigrún! Já estou de pé! E tem um golem se gabando de que nunca perdeu para uma valquíria.
sigrun.b Onde.
> gondul Ele fica na neve do oeste. Bate no peito e faz eco.
< gondul.f Ouvi daqui! Este martelo era meu. Agora é seu, irmã. Eu sempre fui mais de arco.
@ tapete | sabah | panu | O último tapete | acha:Tapete de estrelas:passo1#0;passo2#0 | 5200,vidro*8
sabah.t Lembram dos meus tapetes? Faltam dois, os mais bonitos. Eu ouvi dizer que ficaram no Passo.
> sabah No Passo dos Ladrões, um em cada parte do desfiladeiro.
< sabah.f Ponham os pés aqui. Isso. Agora vocês pisaram num céu. De graça, para amigos.
@ aurora | odinb | relume | O olho do andarilho | prova:O que eu dei em troca de um gole da fonte de Mímir?/Um olho/Uma mão/Um cavalo:0 | 5000,vidro*10
andarilho.f Vocês chegaram longe. Só mais uma pergunta de um velho curioso.
> andarilho Dica: eu sinto falta principalmente quando vou calcular distância.
< andarilho.f Um olho. E faria de novo. Mas confesso que o rosto de um pai é um preço muito maior. Levem isto, vocês vão precisar.
`;
/* a mesma missão, contada depois que o mundo mudou: id | quando */
const TARDE = `
@ filhopao | mar
hilda.f Os três barcos da costa acordaram junto com o meu filho! E acordaram com fome, os coitados.
hilda Eu levaria pão até eles, mas o caminho continua cheio de bichos.
> hilda Os barcos estão na costa do sul e do oeste. Devagar, que eles ainda estão bocejando.
< hilda.f Comeram tudo? Tudo mesmo? Ai, que dia bom.
@ naga | mar
pescador.t A água voltou, mas a naga enorme não quer sair da margem. Acho que ficou com medo de o rio parar de novo.
> pescador Ela fica na margem do oeste.
< pescador.f Ela foi embora cantando, e o rio foi atrás! Hoje tem peixe para todo mundo!
@ reflexos | relume
cora.t A torre desabou e os nossos reflexos fugiram todos ao mesmo tempo. Uns três ainda estão perdidos pelo Mar Partido.
> cora Procurem perto das estradas de vidro. Reflexo assustado corre em linha reta.
< cora.f Olhe ali. A velha Ju está se penteando pela primeira vez em vinte anos. Obrigada.
@ flores | relume
bere.f A vila acordou, mas está tudo meio desbotado ainda. Uma flor de cada mar deixava esta mesa bonita.
> bere Uma em cada terra: Areluz, Midgard, Kemet e o Mar Partido.
< bere.f Que lindas. Vou deixar na janela, bem no caminho da luz.
`;
/** depois que a torre cai, os reflexos estão soltos no mapa do Mar Partido */
const SOLTOS = [['partido', -8, 12.6], ['partido', 11.6, 1.6], ['partido', -11, -7]].map(([m, x, z]) => ({ m, x, z }));
/** moradores: id | fala inicial; "cond> fala" troca a fala quando a condição vale (a última que vale ganha) */
const GENTE = `
@ ari
ari.f Eu queria ser valquíria! Pode menino?
sigrun.f Pode. Mas tem que comer verdura.
mar> ari.f O mar voltou! Eu pulei e ele molhou! ELE MOLHOU!
@ leif
leif O cais é meu, o barco é meu e o frio é de todos.
fenrir> leif O lobo parou de uivar. Agora eu é que não consigo dormir, de tanto silêncio.
mar> leif.f Hoje a onda molhou o meu pé. Eu xinguei e depois pedi desculpa.
@ brokk
brokk.f Quer reforçar a espada? O segredo é bater com carinho. Muito carinho. Com MUITA força.
roubo> brokk.f O Sindri gostou do martelo! Chorou! Ele disse que era a fumaça.
@ freyja
freyja Metade dos guerreiros que caem vem para o meu salão. A outra metade vai para o de Odin. Os meus dançam melhor.
@ fenrirzinho
fenrirzinho Grrrrr... prrr?
iara.f Ele está ronronando.
@ sabah
sabah.f Tecido, tempero, conselho! O conselho é de graça: beba água!
mar> sabah.f O Nilo voltou a andar! Vendi mais hoje do que na semana inteira!
@ tui
tui.f A minha pirâmide de areia ficou mais alta que a do faraó! Se você olhar bem de perto e ficar deitado.
@ pescador
pescador.t Pescar em rio de vidro é fácil. A gente vê todos os peixes. Só não pega nenhum.
mar> pescador.f Peixe! Peixe DE VERDADE! Ele me deu uma rabada na cara! Que dia lindo!
@ velha
velha.t Eu casei nesta margem. O rio fazia tanto barulho que ninguém ouviu o “sim”. Tive que gritar.
mar> velha.f O rio voltou a fazer barulho! Agora mesmo ninguém escuta mais nada nesta rua. Que maravilha.
mar&mf_nomes> velha.f Já pintei a rua inteira de volta, com letra bonita. Só errei um nome. Ele gostou mais do errado.
@ juca
juca.f A vida aqui não é ruim. Só é sempre a mesma hora.
mar> juca.f Hoje anoiteceu! Fazia anos que não anoitecia! Eu fiquei acordado só para ver.
@ juba
juba Eu conto as ondas. Hoje foram zero. Ontem foram zero. Amanhã eu acho que empata.
mar> juba.f UMA! Eu contei UMA!
@ ju
ju.t Menina, me diga uma coisa: de que cor são os meus olhos?
iara.f Castanhos. Com um pouquinho de verde perto do meio.
ju.f Então eu puxei à minha mãe.
mar> ju.f Castanhos! Com verde perto do meio! Você não mentiu nem um pouquinho, menina!
@ gondul
gondul.t Eu me lembro do espelho. Era tão quieto lá dentro. Quase não quis voltar.
gondul.f Mas aí ouvi alguém gritando errado o hino de Valhalla. Só podia ser a Sigrún.
@ setb
set.f A lança é minha, a proa é minha e o humor também. O resto da barca é de Rá.
@ isisb
isis Eu costuro a vela toda manhã. De tarde o sol a desfaz. Eu não me importo. É assim que se cuida de alguém.
@ alma1
alma1 Eu não me lembro do meu nome, mas me lembro do cheiro de pão. É um bom negócio.
@ helga
helga.f Fui a pior cozinheira de Midgard. Aqui ninguém reclama do meu ensopado.
gleipnir&!roubo> helga.f Até logo, até logo! Já vão chegando? Voltem nunca! Quer dizer... sempre!
iara.s Ela está bem?
roubo> helga.b Dormi um dia inteiro num barril de peixe. O ensopado de hoje tem gosto de vingança.
@ zito_v
aviso Zito está parado no meio de uma risada. Dentro do vidro, uma moeda gira no ar sem cair.
@ nino_v
aviso Nino está de vidro, apontando para alguma coisa no céu. Provavelmente um bicho com um “!”.
@ tonho_v
aviso Seu Tonho olha para o mar, com a mão na testa. Ele viu a maré chegar. Não saiu do cais.
`;
/** charadas das estátuas: pergunta | certa | erradas */
const CHAR = {
  norte: ['Que deus perdeu a mão para prender o lobo Fenrir?|Týr|Thor|Balder', 'Dois corvos contam tudo a Odin. Como se chamam?|Hugin e Munin|Geri e Freki|Brokk e Sindri', 'Oito patas e nenhum cansaço. Quem é o cavalo de Odin?|Sleipnir|Fafnir|Ratatosk', 'Uma ponte de três cores leva à casa dos deuses. Qual é o nome dela?|Bifrost|Gleipnir|Yggdrasil', 'Quem corre pelo tronco da grande árvore levando insultos?|O esquilo Ratatosk|O lobo Sköll|O corvo Hugin', 'Um colar que brilha como fogo. De quem é Brísingamen?|De Freyja|De Hel|De Sif'],
  sul: ['Quem inventou a escrita e registra o peso dos corações?|Tot|Hórus|Sobek', 'O coração é pesado contra o quê?|Uma pena|Uma moeda|Um grão de areia', 'Cabeça de falcão, senhor do céu. Quem é o filho de Ísis?|Hórus|Set|Ammit', 'Em quantos pedaços Osíris foi partido?|Catorze|Sete|Doze', 'Quantas horas tem a travessia da noite?|Doze|Dez|Vinte e quatro', 'Um inseto empurra o sol pela manhã. Qual?|O escaravelho|O escorpião|A abelha'],
  mar: ['Quanto mais você tira, maior eu fico. O que eu sou?|Um buraco|O mar|Um segredo', 'Digo o seu nome quando você diz o meu, mas nunca falo primeiro. O que eu sou?|O eco|A sombra|O vento', 'Estou sempre na sua frente, mas você nunca me alcança. O que eu sou?|O amanhã|O horizonte de ontem|O espelho', 'Eu quebro quando você fala comigo. O que eu sou?|O silêncio|O vidro|A onda', 'Tenho cidades sem casas, rios sem água e matas sem árvores. O que eu sou?|Um mapa|Um sonho|Um espelho', 'Quem me tem não me mostra, quem me mostra não me tem mais. O que eu sou?|Um segredo|Um rosto|Um nome'],
};
export const CHARADAS = Object.fromEntries(Object.entries(CHAR).map(([k, l]) => [k, l.map(q => q.split('|'))]));
const cond = (S, c) => c.split('&').every(k => k[0] === '!' ? !S.flags[k.slice(1)] : S.flags[k]);
export const MISSOES = {};
for (const b of LISTA.trim().split(/^@ /m).slice(1)) {
  const [n, ...r] = b.trim().split('\n'), [id, dono, se, titulo, faz, premio] = n.split(' | '), p = { oferta: [], meio: [], fim: [] }; let em = 'oferta'; for (let l of r) { if (l[0] === '>') em = 'meio'; else if (l[0] === '<' || l[0] === '=') em = 'fim'; p[em].push(l.replace(/^[><=] /, '')); }
  const [tipo, ...a] = faz.split(':'), q = { id, dono, se, titulo, tipo, oferta: linhas(p.oferta), meio: linhas(p.meio), fim: linhas(p.fim), premio: premio.split(',').map(x => x.split('*')).map(([k, n]) => +k ? ['ouro', +k] : [k, +n || 1]) };
  if (tipo === 'caca') { q.alvo = a[0]; q.n = +a[1]; } if (tipo === 'fala') q.alvo = a[0]; if (tipo === 'chefe') { q.alvo = a[0]; const [m, x, z] = a[1].split(','); q.onde = [m, +x, +z]; q.nv = +a[2]; q.n = 1; }
  if (tipo === 'acha') { q.item = a[0]; q.pontos = a[1].split(';').map(s => { const [m, i] = s.split('#'); if (i) return { m, i: +i }; const [k, x, z] = s.split(','); return { m: k, x: +x, z: +z }; }); q.n = q.pontos.length; }
  if (tipo === 'prova') { const [t, ...o] = a[0].replace('?', '?|').split('|'), op = (o.join('|') || '').split('/').filter(Boolean); q.pergunta = t; q.ops = op; q.certa = +a[1]; }
  MISSOES[id] = q;
}
const OUTRA = {}; for (const b of TARDE.trim().split(/^@ /m).slice(1)) { const [n, ...r] = b.trim().split('\n'), [id, se] = n.split(' | '), p = { oferta: [], meio: [], fim: [] }; let em = 'oferta'; for (const l of r) { if (l[0] === '>') em = 'meio'; else if (l[0] === '<') em = 'fim'; p[em].push(l.replace(/^[><] /, '')); } OUTRA[id] = [se, { oferta: linhas(p.oferta), meio: linhas(p.meio), fim: linhas(p.fim), ...(id === 'reflexos' ? { pontos: SOLTOS } : {}) }]; }
/** a missão do jeito que ela está agora */
const agora = (S, q) => { if (OUTRA[q.id] && cond(S, OUTRA[q.id][0])) q = { ...q, ...OUTRA[q.id][1] }; if (q.dono !== 'cora' || !S.flags.c9fim) return q; const eu = ([L, c]) => [L.map(([w, t]) => [w === 'cora' ? 'marina' : w, t]), c]; return { ...q, oferta: eu(q.oferta), meio: eu(q.meio), fim: eu(q.fim) }; };
/** Dona Berê é uma só, dentro e fora do vidro */
const dele = (q, d) => q.dono === d || d === 'bere' && q.dono === 'bere_v';
const POVO = {}; for (const b of GENTE.trim().split(/^@ /m).slice(1)) { const [id, ...r] = b.trim().split('\n'), g = [['', []]]; for (const l of r) { const m = /^([\w!&]+)> (.+)$/.exec(l); if (m) g.push([m[1], [m[2]]]); else g[g.length - 1][1].push(l); } POVO[id.trim()] = g.map(([c, l]) => [c, linhas(l)]); }
export const papo = (S, id) => { let o = null; for (const [c, l] of POVO[id] || []) if (!c || cond(S, c)) o = l; return o; };
/** quanto já foi feito de uma missão aceita */
export function feito(S, q) { const e = S.q[q.id]; if (!e) return 0; if (q.tipo === 'caca') return Math.min(q.n, (S.vistos[q.alvo] || 0) - (e.base || 0)); if (q.tipo === 'acha') return q.pontos.filter((_, i) => S.flags[`q_${q.id}${i}`]).length; if (q.tipo === 'chefe') return S.flags['q_' + q.id] ? 1 : 0; return 0; }
export const pronta = (S, q) => (q.tipo === 'caca' || q.tipo === 'acha' || q.tipo === 'chefe') && feito(S, q) >= q.n;
/** o que esta pessoa tem para o grupo agora: missão para entregar, para receber, em andamento ou nova */
export function daPessoa(S, dono) {
  const L = Object.values(MISSOES).map(q => agora(S, q)), a = q => S.q[q.id] && !S.q[q.id].ok; let q = L.find(q => a(q) && q.tipo === 'fala' && q.alvo === dono); if (q) return ['entrega', q]; q = L.find(q => dele(q, dono) && a(q) && (pronta(S, q) || q.tipo === 'prova')); if (q) return ['fim', q];
  q = L.find(q => dele(q, dono) && !S.q[q.id] && cond(S, q.se)); if (q) return ['nova', q]; q = L.find(q => dele(q, dono) && a(q)); return q ? ['meio', q] : null;
}
export const aceita = (S, q) => { S.q[q.id] = { base: S.vistos[q.alvo] || 0 }; };
export const abertas = S => Object.values(MISSOES).filter(q => S.q[q.id] && !S.q[q.id].ok).map(q => agora(S, q)), completas = S => Object.values(MISSOES).filter(q => S.q[q.id]?.ok);
export { cond };
