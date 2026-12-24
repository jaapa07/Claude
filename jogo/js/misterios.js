// Mistérios: as cenas, o caderno de pistas, as deduções e os encontros com escolha pelo mapa.
import { linhas, leCenas } from './falas.js';
const CENAS = `
# bere_mesa
bere E não demorem, que a mesa fica posta. Quatro pratos, como sempre.
iara Quatro? Mas na sua casa só moram a senhora e o Téo.
bere Um é do Caetano, que eu não deixo de pôr. E o outro é do...
aviso Dona Berê conta nos dedos. Para. Conta de novo.
bere.t Que coisa. Ponho esse prato todo dia, e não sei de quem ele é.
# sino_ouve
aviso Três badaladas, longe. Graves, como se viessem de dentro da água.
iara.s Vocês ouviram? Um sino!
teo É sino de barco. Mas para aquele lado só tem a praia do leste. Ninguém ancora lá.
anubis No Egito, três batidas chamam quem se esqueceu de voltar.
sigrun No Norte, três batidas abrem um portão.
iara.s Um portão... O do Santuário está preso pela maré! E se for esse sino que manda nela?
# nau_chega
aviso Um barco inteiro, partido ao meio, preso nas pedras. Por dentro as tábuas estão secas, como se o mar tivesse pedido licença.
teo.t Eu brincava nesta praia. Este barco nunca esteve aqui.
iara.t Ele não está velho, Téo. Está esquecido. É diferente.
# p_gem
aviso Na popa havia um nome pintado. Metade da tábua foi arrancada. Sobraram três letras: “GEM”.
teo Viagem? Paisagem? Carruagem?
iara.f Quem é que põe o nome de um barco de “Carruagem”?
teo.f Alguém que enjoa no mar.
# p_diario
aviso Um diário de bordo, escrito por duas pessoas. A primeira letra é torta e apertada.
teo.s É a letra do meu pai!
iara “Noite boa. Ela ri do meu enjoo e rema melhor do que eu. O menino dormiu segurando no remo.”
sigrun E a segunda letra? É redonda, bonita.
iara.s Não está apagada. Eu VEJO as palavras. Só que, quando chego no fim da linha, já esqueci o que estava escrito.
teo.t “Ela”? Meu pai sempre disse que naquele barco só ia a gente. Eu e ele.
# antes_sineiro
sineiro Uma batida para quem foi. Uma batida para quem ficou.
teo.b E a terceira?
sineiro A terceira é para quem ninguém lembra. Doze anos eu bato. Doze anos, e ninguém pergunta.
# depois_sineiro
aviso O velho sineiro baixa o martelo. Sem a luta, ele só parece cansado.
sineiro.t Eu era o sino deste barco. Fiquei com o último recado. Mas o recado tinha um nome, e o nome foi embora.
teo.t Quem estava a bordo?
sineiro Três subiram. Dois voltaram. Leve o badalo, rapaz. A maré obedece a ele, e o portão do Santuário também.
aviso Três batidas. Longe, no fundo do mar, alguma coisa se destranca.
anubis.t Eu guio todos os que partem. Todos. E não me lembro de ninguém deste barco.
iara.s Então quem não voltou... também não morreu?
# roubo0
aviso Naquela noite, todos dormem na casa de Hilda. De manhã, a caixa da fita está aberta. E vazia.
sindri.s SUMIU! A Gleipnir sumiu! Não dá para fazer outra, eu não tenho outro gato!
hilda.b A neve em volta das casas está lisa. Quem pegou a fita ainda está na vila.
sigrun.b Então vamos achar. Olhem tudo: chão, água, bicho, gente. Ladrão sempre esquece alguma coisa.
iara Quando a gente tiver certeza, conta para a Hilda. Certeza, Téo. Não palpite.
# r_pegada
aviso Pegadas finas saem do mar de vidro e entram na vila. Só de ida, nenhuma de volta.
sigrun Pé pequeno, descalço. E olhem aqui: o dedão está do lado errado. Nos dois pés.
iara.s Como se a pessoa andasse dentro de um espelho.
# r_tina
aviso As tinas de água da vila estão todas viradas de boca para baixo. Nenhuma está furada.
teo Quem é que vira uma tina boa?
anubis Quem não quer passar perto do próprio reflexo. Ou de onde ele deveria estar.
# r_gato
aviso A gata cinzenta está com o pelo arrepiado, olhando para a panela de ensopado.
gata.b FFFFFF!
teo.f Nem ela quer mais o ensopado.
iara Ela adorava aquele ensopado, Téo. Só desde ontem é que não chega perto.
# r_ari
ari.s Eu vi! Eu vi o tio Brokk de madrugada, escondendo um embrulho!
ari E a dona Helga me deu tchau com a mão errada. Ela faz tudo com a direita, e hoje está mexendo a panela com a esquerda!
# r_brokk
brokk.s Ladrão, EU? O embrulho é um martelo! É presente! Amanhã é aniversário do Sindri!
brokk.b E vocês vão fingir surpresa, ouviram? SURPRESA!
# r_leif
leif Barco nenhum entrou nem saiu. Se alguém veio de fora, veio andando por cima do mar.
# r_fio
aviso Na rede de Leif, presa num nó, uma linha prateada, fina como cabelo. Ela brilha sozinha.
sigrun.b A Gleipnir! Ou um pedaço dela!
iara Ou uma linha. A gente não sabe. Vou anotar com ponto de interrogação.
# r_hilda
hilda Já sabem quem foi? Olhem tudo de novo: o chão perto do cais, as tinas, os bichos. E criança repara em cada coisa...
# acusa_brokk
brokk.b Eu FIZ a fita! Por que eu ia roubar a minha própria fita?! Se bem que ela ficou linda.
hilda Não foi ele. Procurem melhor.
# acusa_leif
leif.s Eu? Eu tenho medo até de rede de pesca!
hilda Leif não levanta da cama antes do sol. Procurem melhor.
# acusa_leif?r_fio
leif.s Eu?! Essa linha prateada é um cabelo da minha avó! Dá sorte na pesca! Quer dizer, dava.
hilda Leif não levanta da cama antes do sol. Procurem melhor.
# acusa_ari
ari.t Se eu tivesse uma fita mágica, eu já tinha contado para todo mundo.
hilda Isso é verdade. Procurem melhor.
# antes_reflexo
hilda.s Helga? Ela mora aqui desde antes de mim!
sigrun Dona Helga, a senhora pode escrever o seu nome na neve? Com a mão que quiser.
helga Quarenta anos de ensopado, e foi uma criança que reparou na mão.
teo.b Onde está a Helga de verdade?
helga Dormindo, no barril de peixe. Eu não machuquei ninguém. Só queria saber como é ficar do lado quente.
aviso O rosto dela escorre como água. Por baixo há um rapaz de cabelo azul. É igual a Téo, só que do avesso.
reflexo Quando ele apaga alguém, sobra um de nós. Sem dono, sem nome. Me empresta o seu, faroleiro?
# depois_reflexo
aviso O reflexo trinca de leve. Ele não parece bravo. Parece com frio.
reflexo.t Toma a fita. Era bonita. Nunca me deram nada que não arrebentasse.
teo.t Espera. “Quando ele apaga alguém.” Ele quem?
reflexo O homem de máscara. Mas ele não foi o primeiro a perder o nome. A primeira deu o dela por vontade própria. É por isso que ninguém sente falta.
iara.s “Dela”?
aviso O reflexo dá de ombros. Ele treme inteiro, como água em dia de vento.
# t_relevo
aviso Um relevo gasto na parede. Uma mulher segura uma lanterna sobre as ondas. De um lado dela há um homem com um olho só. Do outro, um sol com rosto.
sigrun.s O homem é Odin! E quem é ela? Não conheço essa deusa.
anubis Não é deusa. Olhe os pés. Ela está usando chinelo.
# t_broche
aviso Na janela de Dona Berê, uma caixa de costura aberta. Entre os botões há um broche de latão, muito velho, em forma de farol. Atrás, uma letra: B.
teo É da vó. Era da avó dela. E da avó da avó.
iara.s Téo... o papiro de Nefru. A terceira assinatura.
# t_lampiao
aviso No lampião da tenda de Bastet há uma letra gravada. Um B, com duas orelhas de gato.
teo.s Um B!
bastet O lampião é meu, a letra é minha e o bigode também. E assinar, querido, eu só assino com a unha.
# terceira
bere.f Olha só. Demoraram, hein?
teo.b Vó! A senhora SABIA do pacto?
bere.t A avó da minha avó emprestou a lanterna para os deuses esconderem a brasa. Era o melhor lugar do mundo: luz dentro de luz. Chamava-se Benedita. Odin assinou com um corvo. Rá, com um sol. Ela não sabia escrever. Desenhou um farol.
bere.t E ficou combinado: enquanto houver alguém da nossa família nesta ilha, alguém vai fazer companhia para o Mar.
teo.t Por que a senhora nunca me contou?
bere.t Fiquei com medo de você achar pesado.
teo É pesado, vó.
bere.f Eu sei. Por isso a gente reveza.
# n_porta
aviso As placas das portas de Mênfis foram raspadas. Com cuidado, sem lascar a madeira. Começaram pelas casas onde há crianças.
iara.t Alguém está apagando os nomes. Será que é ele? O homem da máscara?
sigrun Ele não teria esse cuidado com a madeira.
# n_cal
aviso Atrás dos vasos, um balde de cal e um pincel. No chão, marcas redondas e pequenas, uma ao lado de cada passo.
teo Pegadas de três pés?
anubis.f Duas pernas e uma bengala.
# n_mascara
aviso Atrás de um vaso, uma máscara branca de papel, com dois furos e um elástico.
teo.s É dele! Do homem de máscara! Ele esteve AQUI!
anubis Ele usa elástico?
# n_sabah
sabah Roubar nome? Nome não se vende, querido. Já tentei.
sabah Mas sumiu um saco de cal da minha tenda. E deixaram o dinheiro certinho no lugar. Ladrão que paga! Fiquei até emocionada.
# merit
velha.f Pois é. Me pegaram. Com oitenta e dois anos.
teo Mas por quê, dona Merit?
velha.t O homem de máscara andava de noite, lendo as portas em voz alta. Cada nome que ele lia, alguém acordava com um pedaço faltando. O Nefru esqueceu a cor dos olhos da mãe.
velha.b Ora, se ele precisa LER, eu tiro o que tem para ler! Comecei pelas crianças.
anubis.f Quatro mil anos de tribunal, e este é o crime mais honesto que eu já julguei.
velha.f Guardei todos aqui, bordados num pano. Quando isso acabar, eu pinto de volta. Com letra mais bonita.
# merit?n_mascara
velha.f Pois é. Me pegaram. Com oitenta e dois anos.
teo Mas por quê, dona Merit?
velha.t O homem de máscara andava de noite, lendo as portas em voz alta. Cada nome que ele lia, alguém acordava com um pedaço faltando. O Nefru esqueceu a cor dos olhos da mãe.
velha.b Ora, se ele precisa LER, eu tiro o que tem para ler! Comecei pelas crianças.
teo E a máscara de papel, atrás do vaso?
velha.f É do Tui. Ele brinca de homem mau. Toda vez que me assusta, ganha um biscoito.
anubis.f Quatro mil anos de tribunal, e este é o crime mais honesto que eu já julguei.
velha.f Guardei todos aqui, bordados num pano. Quando isso acabar, eu pinto de volta. Com letra mais bonita.
# k_pipa
ninov.f Olha só. Você demorou, hein?
teo A gente se conhece?
ninov.t Eu conheço você. Faz tanto tempo que já não sei se foi ontem ou em outra vida. Quer ver a minha pipa? Aqui ela não voa. Falta vento.
aviso Uma pipa muito velha, vermelha, quase cor-de-rosa de tanto sol. Tem um peixe desenhado.
# k_vidro
ninov.t Quando tudo virou vidro, eu estava no meio da vila, contando uma história. Fiquei parado com o dedo no ar. Um dia o vidro trincou, de velho. E não tinha mais ninguém para ouvir o final.
teo.s Que vidro? Em que vila?
ninov Ah. Você ainda não chegou nessa parte. Então eu falei demais.
# k_vidro?ninguem2
ninov.t Quando tudo virou vidro, eu estava no meio da vila, contando uma história. Fiquei parado com o dedo no ar. Um dia o vidro trincou, de velho. E não tinha mais ninguém para ouvir o final.
teo.s O senhor viu a nossa vila? O senhor esteve LÁ?
ninov Ah. Então você já chegou nessa parte. Que pena. Eu queria ter falado antes.
# k_botao
aviso No banco do velho, em cima de um paninho dobrado, um botão de latão com um farol desenhado.
teo.s É igual aos do casaco de faroleiro.
iara Ele era faroleiro? Ou guardou o botão de um?
# pipa_bilhete
aviso Uma pipa vermelha, novinha, amarrada num banco. Preso na linha há um bilhete, com letra de velho e jeito de menino.
iara “Se vocês estão lendo isto, deu certo, e eu não aconteci. Fiquei sessenta e dois anos parado no meio de uma história, com o dedo no ar. O Peixe manda lembranças.”
teo.s Quem escreveu isto?
# k_barco
aviso Um barquinho de madeira. No casco há riscos de canivete, um para cada ano. Iara conta sessenta e dois.
iara.s E tem uma data entalhada na proa. Téo, essa data... ainda não aconteceu.
# ninov
teo.t Nino?
ninov.f Demorou, mas acertou. Eu sempre disse que você era lento.
teo.t O que aconteceu com você?
ninov.t Num amanhã que não presta, você não voltou, e o vidro ficou. Quando eu consegui sair, vim pelo mar procurar vocês. O Mar Partido embaralha os dias. Cheguei antes de tudo começar. Engraçado, não é?
iara.t Sessenta e dois anos sozinho...
ninov.f Sozinho não. Eu tinha o Peixe. E o seu botão, que caiu do casaco no cais, no dia em que você saiu.
ninov Agora escuta: se vocês acenderem aquele farol, este velho aqui não acontece. Eu vou sumir no meio de uma frase. E não quero ninguém chorando, porque aqui o mar já é salg...
ninov.f Calma. Era só um ensaio.
teo.t Eu vou voltar, Nino. Prometo.
ninov.f Eu sei. Hoje eu acordei com vontade de sopa.
# ninov_
ninov.f Peixe! Fica quieto, que o moço está falando comigo.
# pipa_fim
aviso O velho não está mais aqui. No banco há uma pipa vermelha, novinha, puxando a linha como quem quer ir.
iara.s Téo. Tem vento.
teo.t Ele não aconteceu.
teo.f Vai lá, Peixe.
# c1
aviso Uma garrafa na areia. Na rolha, riscado: 1. A letra parece feita com a mão trocada.
iara “Meu recado é curto: não me procure. Quem me procura me perde mais depressa.”
teo Não assinaram?
iara Assinaram, sim. Está escrito: “ninguém”.
# c2
aviso Uma garrafa rolando no porão. Na rolha, riscado: 2.
iara “A maré levou primeiro quem eu mais queria. Depois levou a saudade. A saudade fez mais falta.”
teo Assinado?
iara “Ninguém.”
# c3
aviso Uma garrafa presa no vidro do mar. Na rolha, riscado: 3.
iara “Riscaram um nome do mundo com tanto capricho que só eu ouço o buraco. Ninguém.”
sigrun.t Quem escreveu isto não está bem.
# c4
aviso Uma garrafa entre as raízes da grande árvore. Na rolha, riscado: 4.
iara “Ilha por ilha, eu pergunto por ela. Dizem que nunca existiu. Nos dias de mar liso, eu também digo. Ninguém.”
teo.t “Ela” quem?
# c5
aviso Uma garrafa no lodo do Nilo. Na rolha, riscado: 5.
iara “No fundo do baú achei um vestido. Grande demais para o menino, pequeno demais para mim. Guardei. Não sei de quem é. Ninguém.”
anubis.t Quem escreve isto está de luto. Só não sabe por quem.
# c6
aviso Uma garrafa batendo de leve no cais. Na rolha, riscado: 6.
iara “A primeira letra de tudo ainda é minha. O resto o mar pode levar. Ninguém.”
teo É a última?
iara Parece. A rolha tem um risco embaixo do número. Como quem fecha uma conta.
# c_rolha
aviso Uma caixa cheia de garrafas vazias, iguais às do mar, e um saco de rolhas. Na tampa está escrito: JUBA.
sigrun.b Achamos o carteiro!
iara As garrafas são iguais. A letra da tampa é que não é.
# cartas_d?c_homem&!c7a
iara Todas estão assinadas. A gente é que leu errado.
teo.s “Ninguém” não é falta de assinatura. É o NOME dele! O Nino contou no primeiro dia: “Ele disse que era ninguém”!
sigrun.b O homem que quer parar o mundo joga cartas no mar?
anubis.t Pedindo socorro. Com a mão que a máscara não vigia.
iara.t E ele procura alguém. Uma mulher que ninguém lembra.
# cartas_d?c7a
iara.t Todas estão assinadas. A gente é que leu errado.
teo.t “Ninguém” não é falta de assinatura. É ele. É o meu pai.
sigrun.s Ele parava o mundo de dia e jogava cartas no mar de noite?
anubis.t Pedindo socorro. Com a mão que a máscara não vigiava.
iara.t E ele procurava alguém. Uma mulher que ninguém lembra.
# cartas_d
iara Todas estão assinadas. A gente é que leu errado.
teo.s “Ninguém” não é falta de assinatura. É o NOME dele!
sigrun.b O homem que quer parar o mundo joga cartas no mar?
anubis.t Pedindo socorro. Com a mão que a máscara não vigia.
iara.t E ele procura alguém. Uma mulher que ninguém lembra.
# quarto
aviso A sopa está na mesa. Dona Berê põe os pratos. Um, dois, três, quatro.
bere.f Eu, o Téo, o Caetano e...
aviso A concha para no ar.
teo.f O quarto era sempre o do pai, vó. Agora ele voltou.
bere.t Não, menino. O do seu pai é este, o lascado. Faz doze anos que eu ponho MAIS um. E faz doze anos que eu não sei para quem.
caetano.s ...
teo.s Pai? O que foi?
caetano.t Eu não fui ao mar para fazer um trato, Téo. O trato veio depois. Eu saí para buscar alguém.
teo Quem?
caetano.t Eu não sei. Tem um buraco do tamanho de uma pessoa, e eu NÃO SEI, filho.
teo.t Eu tenho um sonho, pai. Água gelada, e a sua mão segurando o meu braço.
caetano.t Não era a minha mão. Eu estava no leme, do outro lado do barco. Quando cheguei em você, você já estava salvo.
iara.t As pistas. Eu anotei tudo no caderno. Vamos sentar com a Dona Berê e juntar uma por uma.
# prato_falta
iara.t Falta uma coisa. Aquele barco na praia do leste, com metade do nome arrancada. A gente não olhou direito.
bere.t Então vão. Eu seguro a sopa.
# bere_9
bere.t Vá, menino. Eu esquento a sopa quantas vezes precisar.
# roubo_sindri
sindri.t A minha fita... Era tão bonita. Fale com a Hilda, ela está cuidando disso.
# pipa_so
aviso Uma pipa vermelha, novinha, amarrada num banco. Ninguém em Porto Caco sabe de quem é.
# prato_1
teo.t Três subiram no barco, dois voltaram. Meu pai, eu... e quem?
bere Continue, menino.
# prato_2
sigrun O reflexo de Brisanorte contou: a primeira deu o nome por vontade própria. Quando alguém dá o nome, some da lembrança de todo mundo.
bere.t Até da minha. Até da minha!
# prato_3
anubis Hel falou de um lugar que junta o que se perde. Só existe um assim.
iara.s Porto Caco!
# prato_no
iara Não bate com o que está no caderno. Vamos reler.
# nao_cartas1
iara O Juba junta as garrafas que o mar traz, mas não escreve nenhuma. Ele disse que ainda não achou para quem.
# nao_cartas2
anubis Um oceano que numera as rolhas e troca de mão para escrever? Não. Isso é coisa de gente.
# nao_nomes1
sigrun Um espião não deixa o dinheiro da cal na tenda. Espião nenhum é tão educado.
# nao_nomes2
iara.f Ele bem que gostaria. Mas o Tui não alcança a placa nem em cima do camelo.
# nao_nomes3
teo A Sabah foi quem perdeu a cal. Ninguém rouba a si mesmo e ainda deixa o troco.
# nao_terceira1
iara.f Bastet assina com a unha. E nunca na vida calçou um chinelo.
# nao_terceira2
sigrun O Guardião é a tranca, não a assinatura. E o desenho mostra uma mulher.
# nao_velho1
iara O Juca mora a duas casas do velho e nunca chamou ele de pai. E a pipa, de onde veio?
# nao_velho2
teo Ele fala do farol como quem olhava de baixo. E que faroleiro dá o nome de Peixe a um peixe?
# junta
teo.s Coragem. O barco se chamava CORAGEM.
iara.s E a outra metade da tábua...
teo.s “CORA”.
aviso Ninguém fala nada. Lá fora, a maré sobe e desce.
caetano.t Eu a tirei da água, em Porto Caco. Ela agradeceu. Me chamou de “moço”. Eu subi a torre naquele mesmo dia.
bere.t Vai, Téo. Leve a tábua. A sopa eu esquento.
# tabua
teo Dona Cora... aquela tábua em que a senhora boiava. Ainda tem?
cora Está pregada em cima da minha cama. Por quê?
aviso Téo encosta as duas metades. A madeira se encaixa sem um estalo. CORAGEM.
cora.t Estava frio. Eu segurava alguma coisa com toda a força. Um braço. Um bracinho.
teo.t O esquerdo.
cora.t Segurei tão forte que fiquei com medo de machucar.
teo.t Ele ainda treme.
cora.t Menino, qual é o meu nome? Sem ele eu não saio daqui. Já tentei. O mar me traz de volta.
aviso Todas as lanternas de Porto Caco se apagam.
mascara Não adianta perguntar. Ele não sabe. Ninguém sabe.
teo.b A máscara! Meu pai não está mais aí dentro!
mascara Não. Que alívio! Dez anos apertada no rosto de um homem que chorava. Agora não tem ninguém aqui dentro. E eu continuo andando.
mascara O que não tem nome é meu.
aviso Quando as lanternas voltam, Cora não está mais.
iara.b Ela só vence quem não tem nome. Então a gente vai achar o nome! O seu pai deve ter deixado em algum lugar.
# cartas_falta
caetano.t Eu escrevi cartas. Nos dias em que a máscara dormia, eu escrevia e jogava no mar. Se eu deixei o nome em algum lugar, foi nelas. Traga as seis.
# cartas_ok
aviso Seis cartas em cima da mesa, na ordem dos números das rolhas.
caetano.t É a minha letra, com a mão trocada. A máscara vigiava a direita.
iara Se ela vigiava, o senhor não podia escrever o nome. Teria que esconder.
# cartas_no
aviso Caetano balança a cabeça. Não dói. Se fosse isso, ia doer.
# nome
teo Marina.
aviso No fogão, a concha cai sozinha dentro da panela.
bere.t Marina. MARINA! Ela punha limão demais em tudo! Ela cantava desafinado! Meu Deus, Marina!
caetano.t ... Marina.
teo.t Mãe.
iara.t As lembranças estão voltando. Todas de uma vez.
caetano.t Ela deu o nome para tirar você da água, Téo. Eu dei o meu para tirar os outros. E você deu o meu rosto. Que família.
teo.b Desta vez ninguém dá nada. Desta vez a gente só chama.
# palco_chega
aviso Um teatro do tamanho de uma cidade. Todas as cadeiras estão viradas para o palco. Todas estão ocupadas por ninguém.
anubis Um lugar onde se finge ser outra pessoa. Faz sentido.
sigrun.b Eu odeio teatro.
# antes_elenco
mascara Senhoras e senhores ausentes... o elenco!
aviso Quatro figuras sobem ao palco. Têm o rosto de vocês, do avesso.
sigrun.b Eu NÃO fico assim com o cabelo para o outro lado!
iara.f Fica bem, até.
# antes_elenco?oet
mascara Senhoras e senhores ausentes... o elenco!
aviso Quatro figuras sobem ao palco. Têm o rosto de vocês, do avesso.
reflexo Três.
mascara.s Como é que é?
reflexo.f Eu me chamo Oét. Quem tem nome escolhe o próprio papel. Hoje eu sou plateia.
sigrun.b E os outros três são NOSSOS! Eu NÃO fico assim com o cabelo para o outro lado!
# depois_elenco?oet
aviso Os três reflexos se curvam. Na primeira fila, um rapaz do avesso bate palmas de pé.
reflexo.f Ovarb! Quer dizer, bravo!
teo.f Oét!
reflexo Toma, faroleiro. Achei nos bastidores. Eu nunca tinha dado nada para ninguém. É bom, né?
# depois_elenco?manta
aviso Os reflexos se curvam para a plateia vazia. O de Téo tira uma manta dobrada de trás da cortina.
reflexo Eu disse que devolvia.
teo.f Era ele. O de Brisanorte.
iara.f E errou o último golpe de propósito. E dobra manta melhor do que você.
# depois_elenco
aviso Os reflexos se curvam para a plateia vazia. O de Téo pisca um olho.
teo.f Era ele. O de Brisanorte.
iara.f Acho que ele errou o último golpe de propósito.
# antes_mascara
aviso No centro do palco, uma mulher de costas. A máscara flutua acima dela, escolhendo o ângulo.
mascara Último ato! Ela me veste, eu a visto, e o mundo volta a ter um Ninguém. É um papel antigo. Alguém precisa fazer.
teo.b Não precisa, não.
mascara.b Precisa! Quem segura os nomes que vocês largam no mar? Quem se lembra do que vocês esquecem? EU! EU CARREGO TODOS!
iara.t Então é por isso que você pesa tanto.
mascara.b APAGUEM AS LUZES!
# depois_mascara
aviso A máscara cai no meio do palco e gira, gira, como uma moeda. Embaixo dela não há nada.
mascara.t Se eu parar... quem é que se lembra deles?
teo A gente. Revezando.
aviso A máscara para. De dentro dela saem nomes, um por um, bem baixinho, e vão embora pela porta da frente.
iara.t Agora, Téo. Chama.
# chama_cora
aviso Ela vira um pouco a cabeça, por educação. Não é esse.
# chama_marina
teo.b MARINA!
aviso A mulher solta o ar, como quem estava prendendo a respiração há doze anos.
# chama_mae
teo.t Mãe.
aviso Ele falou baixo. Mas ela se vira tão depressa que perde um chinelo.
# volta
marina.t Quem ensinou você a gritar desse jeito, menino?
teo.t Acho que foi a senhora. Eu não lembro. Eu era pequeno.
marina.t Você dormia segurando no remo.
teo.t Está escrito no diário.
marina.f Então eu escrevi direito.
aviso Ela segura o braço esquerdo de Téo. Pela primeira vez na vida, ele para de tremer.
# mesa
marina.f Dona Berê, a senhora pôs limão nisto?
bere.t Pus. Demais. Do jeito que você estragava.
aviso Quatro pratos. Quatro pessoas. Dona Berê conta nos dedos, uma vez só.
caetano.t Oi.
marina.t Oi, moço.
caetano.f Eu fui buscar você.
marina.f Eu reparei. Demorou doze anos e mandou o menino.
nino.s A senhora é a mãe do Téo?! Ele tem MÃE?!
teo.f Tenho.
sigrun.t Entrou areia no meu olho.
anubis.f Eu trouxe bastante. Pode usar.
bere.b E vocês três aí na porta, vão comer em pé? Quinto prato, sexto, sétimo! Sentem!
aviso Na gruta do primeiro farol, o desenho de carvão mudou. O homem tem dois braços. Os outros três são de uma mulher que ri, e do menino que ela carrega no colo.
# oet_vila
reflexo.f !aid moB
teo.f Bom dia, Oét.
reflexo.f .sogima snob oãs siriS .locarac mu ievorp uE
iara.s Ele fez amizade com o siri?
teo.f Fez. E provou um caracol. Não pergunta.
# marina_fim?mentiu
marina.f Prova a sopa e me diz a verdade: limão demais?
teo Está... ótima.
marina.f Você continua mentindo muito mal, menino.
# marina_fim
marina.f Prova a sopa e me diz a verdade: limão demais?
teo.f Demais.
marina.f Ótimo.
# caetano_9
caetano.f Ela já reorganizou a cozinha inteira. Eu não acho mais nada. Nunca fui tão feliz.
# caetano_8
caetano.t A máscara caiu, mas eu ainda sinto o peso dela. É como tirar uma mochila e continuar andando torto. Tomem cuidado, vocês quatro.
`;
/** pistas: id | caso | título | anotação da Iara */
const PISTAS = `
p_prato|prato|Quatro pratos|Dona Berê põe quatro pratos na mesa todo dia. Um é do Caetano. Do outro, ela não sabe o dono.
p_gem|prato|A popa do naufrágio|Metade do nome foi arrancada. Sobrou “GEM”.
p_diario|prato|Duas letras no diário|O pai do Téo escreveu “ela ri do meu enjoo”. A outra letra ninguém consegue lembrar depois de ler.
p_sineiro|prato|O recado do sineiro|“Três subiram. Dois voltaram.” E Anúbis diz que a terceira pessoa não morreu.
p_reflexo|prato|O que o reflexo contou|A primeira pessoa a perder o nome deu o dela por vontade própria. Por isso ninguém sente falta.
p_fenrir|prato|As três cabeças|Fenrir uivou para um barco, doze anos atrás. Viu três pessoas. O povo de Areluz só conta duas.
p_hel|prato|A página recortada|Falta um nome no livro de Hel, no dos mortos e no dos vivos. Essa pessoa está “num lugar que junta o que se perde”.
p_cora|prato|A tábua de Cora|“Cora” não é o nome dela. É o que estava escrito na tábua em que ela boiava.
p_desenho|prato|Cinco braços|No desenho de carvão da gruta, o pai do Téo tem cinco braços.
p_quinta|prato|O palpite do Nino|“É do Seu Tonho, que janta lá toda quinta.” Mas o prato está na mesa todos os dias.
p_sonho|prato|A mão no sonho|Alguém segurou o braço esquerdo do Téo dentro da água. O pai dele estava no leme, do outro lado do barco.
c1|cartas|Carta 1|“Meu recado é curto: não me procure. Quem me procura me perde mais depressa.”
c2|cartas|Carta 2|“A maré levou primeiro quem eu mais queria. Depois levou a saudade. A saudade fez mais falta.”
c3|cartas|Carta 3|“Riscaram um nome do mundo com tanto capricho que só eu ouço o buraco.”
c4|cartas|Carta 4|“Ilha por ilha, eu pergunto por ela. Dizem que nunca existiu. Nos dias de mar liso, eu também digo.”
c5|cartas|Carta 5|“No fundo do baú achei um vestido. Grande demais para o menino, pequeno demais para mim. Guardei.”
c6|cartas|Carta 6|“A primeira letra de tudo ainda é minha. O resto o mar pode levar.”
c_homem|cartas|O homem do cais|O Nino perguntou quem ele era. A resposta: “ninguém”. Depois ficou olhando para a casa do Téo.
c_rolha|cartas|A caixa do Juba|Garrafas vazias, iguais às do mar, e um saco de rolhas. A letra da tampa é diferente.
r_pegada|fita|Pegadas do avesso|Saem do mar de vidro e entram na vila. O dedão está do lado errado.
r_tina|fita|Tinas viradas|Alguém virou todas as tinas de água. Alguém que não quer reflexo por perto.
r_gato|fita|A gata arrepiada|Desde ontem ela não chega perto da panela de ensopado.
r_ari|fita|O que Ari viu|Brokk escondia um embrulho. E Helga, que faz tudo com a direita, mexia a panela com a esquerda.
r_brokk|fita|O embrulho de Brokk|É um martelo, presente de aniversário para Sindri.
r_leif|fita|O cais vazio|Nenhum barco entrou nem saiu.
r_fio|fita|Uma linha prateada|Presa na rede do Leif. É fina como a Gleipnir. Pode ser um pedaço dela?
t_relevo|terceira|A mulher da lanterna|Um relevo no Santuário: Odin, um sol com rosto e, no meio, uma mulher de chinelo.
t_tot|terceira|A terceira assinatura|Nefru sabe de cor: o pacto tem o corvo de Odin, o sol de Rá e o desenho de um farol, com um B.
t_broche|terceira|O broche de latão|Um farolzinho com a letra B. É de família.
t_lampiao|terceira|O lampião de Bastet|Tem um B com orelhas de gato. Ela diz que só assina com a unha.
n_porta|nomes|Portas raspadas|Os nomes foram tirados com cuidado. Começaram pelas casas com crianças.
n_cal|nomes|O balde de cal|Do lado, pegadas de duas pernas e uma bengala.
n_sabah|nomes|O ladrão que paga|Levaram cal da tenda de Sabah e deixaram o dinheiro certo no lugar.
n_mascara|nomes|Máscara de papel|Branca, pequena, com um elástico. Estava escondida atrás de um vaso.
k_pipa|velho|A pipa do velho|Vermelha, muito velha, com um peixe desenhado. Ele conhece o Téo. O Téo não conhece ele.
k_barco|velho|Sessenta e dois riscos|Um por ano, no casco do barquinho. E uma data que ainda não aconteceu.
k_vidro|velho|A história sem final|Ele estava no meio da vila, com o dedo no ar, quando tudo virou vidro.
k_botao|velho|Um botão de faroleiro|De latão, com um farol. Ele guarda num paninho, como se fosse ouro.
`;
/** casos: id | nome | o que se quer saber | dica de onde procurar */
export const CASOS = Object.fromEntries(`
prato|O prato a mais|Para quem é o quarto prato na mesa de Dona Berê?|Esta resposta está espalhada pelo mundo inteiro. Preste atenção no que não encaixa.
cartas|Cartas sem dono|Quem joga essas garrafas no mar?|São seis, numeradas na rolha. Uma em cada porto ou perto dele. E o Nino viu alguém.
fita|O roubo da Gleipnir|Quem roubou a fita?|Olhe o chão, a água e os bichos de Brisanorte. E ouça as crianças.
nomes|Portas sem nome|Quem apaga os nomes das casas de Mênfis?|Há pistas pelas ruas de Mênfis. E a Sabah repara em tudo.
terceira|A terceira assinatura|Quem assinou o pacto junto com os deuses?|Uma pista está no Santuário, outra com Nefru e a última em casa.
velho|O velho da pipa|Quem é o velho de Porto Caco?|Converse com ele mais de uma vez. E olhe o barco dele.
`.trim().split('\n').map(l => { const [id, nome, quer, dica] = l.split('|'); return [id, { id, nome, quer, dica, pistas: [] }]; }));
export const ANOTA = {};
for (const l of PISTAS.trim().split('\n')) { const [id, caso, titulo, txt] = l.split('|'); ANOTA[id] = { id, caso, titulo, txt }; CASOS[caso].pistas.push(id); }
/** dedução: quantas pistas pede, o que mais precisa ter acontecido, pergunta, opções (a primeira é a certa) e com quem falar depois */
Object.assign(CASOS.cartas, { min: 3, se: 'ninguem1', pergunta: 'Quem escreve as cartas?', ops: ['Ninguém', 'Juba, que conta as ondas', 'O Mar de Antes'], cena: 'cartas_d', premio: [['vidro', 6], ['gelG', 1]] });
Object.assign(CASOS.nomes, { min: 3, se: 'c4b', pergunta: 'Quem está apagando os nomes de Mênfis?', ops: ['Dona Merit, a senhora de bengala', 'Um espião do homem de máscara', 'Tui, de travessura', 'Sabah, para vender depois'], quem: 'velha', cena: 'merit', premio: [['ouro', 2400], ['vidro', 6]] });
Object.assign(CASOS.terceira, { min: 3, se: 'c4d', pergunta: 'De quem é a terceira assinatura?', ops: ['Da família de Dona Berê', 'De Bastet, a senhora dos gatos', 'Do Guardião do Santuário'], quem: 'bere', cena: 'terceira', premio: [['vidro', 10], ['gelG', 2]] });
Object.assign(CASOS.velho, { min: 3, se: 'c7a', pergunta: 'Quem é o velho da pipa?', ops: ['Nino, de um amanhã que deu errado', 'O pai de Leif e Juca', 'O primeiro faroleiro'], quem: 'ninov', cena: 'ninov', premio: [['vidro', 8], ['gelG', 2]] });
/** cenas que deixam uma pista no caderno quando terminam */
export const DEIXA = { bere_mesa: 'p_prato', depois_sineiro: 'p_sineiro', reflexo_nome: 'p_reflexo', reflexo_manta: 'p_reflexo', reflexo_vai: 'p_reflexo', depois_fenrir: 'p_fenrir', depois_valvidro: 'p_hel', cora0: 'p_cora', pteo_chega: 'p_desenho', nefru2: 't_tot', nino_praia: 'c_homem', nino_quinta: 'p_quinta', quarto: 'p_sonho' };
/** onde está cada pista: mapa | x,z ou #canto | pista | quando aparece | até quando */
export const LUGARES = `
vila|17.6,17|c1|iara
nau1|#0|p_gem
nau2|#1|p_diario
nau2|#0|c2
santuario|18.6,8.7|t_relevo
brisa|10.2,20.6|c3|c2b
brisa|13.8,21.4|r_pegada|gleipnir|roubo
brisa|19.4,12.6|r_tina|gleipnir|roubo
urd|7.4,17.6|c4|c3a
brisa|11.8,19|r_fio|gleipnir|roubo
menfis|16.6,12.4|n_porta|c4b
menfis|5.4,13.8|n_mascara|c4b
menfis|5.6,18.4|n_cal|c4b
menfis|12.6,20.4|c5|c4b
caco|20.4,11.6|c6|c6a
caco|10.4,16.6|k_barco|c6a
caco|21.6,14.6|k_botao|c6a|relume
caco|20,18.5|c_rolha|c6a
sol|8.4,14.7|t_lampiao|c4d
vila|7.6,7.9|t_broche|c4d
`.trim().split('\n').map(l => { const [m, p, id, se, ate] = l.split('|'); return { m, ...(p[0] === '#' ? { i: +p.slice(1) } : (([x, z]) => ({ x, z }))(p.split(',').map(Number))), id, se, ate }; });
export const ONDE = { c1: 'na praia da Vila do Farol', c2: 'no porão do naufrágio, na praia do leste de Areluz', c3: 'perto do cais de Brisanorte', c4: 'aos pés de Yggdrasil', c5: 'na margem do Nilo, em Mênfis', c6: 'no cais de Porto Caco' };
export const tem = (S, c) => CASOS[c].pistas.filter(p => S.flags[p]).length;
/** só o que é pista de verdade conta para concluir: cada caso tem uma que engana */
const ISCA = ['c_rolha', 'r_fio', 'n_mascara', 't_lampiao', 'k_botao', 'p_quinta'];
export const provas = (S, c) => CASOS[c].pistas.filter(p => S.flags[p] && !ISCA.includes(p)).length;
export const podeDeduzir = (S, c) => !!CASOS[c].ops && !S.flags['m_' + c] && provas(S, c) >= CASOS[c].min && !!S.flags[CASOS[c].se];
/** casos resolvidos contam no menu */
export const resolvido = (S, c) => c === 'prato' ? !!S.flags.c9fim : c === 'fita' ? !!S.flags.roubo : !!S.flags['mf_' + c];
export const abertos = S => Object.keys(CASOS).filter(c => tem(S, c) > 0 || (c === 'fita' && S.flags.gleipnir && !S.flags.pulou_roubo));

// ---------- encontros ----------
/* @ id | mapa,x,z | quando | título  — depois as falas; "?" abre a escolha; "1>" fala da escolha 1; "1$" o que acontece:
   ouro:n · vidro:n · gelM/gelL/gelG:n · ing:nome:n · cura · luta:bando · estrelas:n */
const LISTA = `
@ abobora | mundo,-11.6,4.4 | iara | A carroça de abóboras
aviso Uma carroça parada na estrada. Embaixo dela, um homem ronca. Em cima, a maior abóbora que Téo já viu.
iara.f Ela está olhando para mim.
? O que fazer? / Acordar o homem com jeito / Pegar a abóbora e deixar uma moeda / Deixar dormir
1> aviso O homem acorda num pulo e abraça a roda. “A feira! Perdi a feira de novo!” Ele enche as mãos de vocês de legumes, para não ter que carregar de volta.
1$ ing:legume:3;ing:ovo:1
2> aviso Vocês deixam vinte moedas no chapéu dele. Meia hora depois, a abóbora ainda está olhando para Iara.
2$ ouro:-20;ing:legume:5
3> aviso Vocês cobrem o homem com o casaco dele e seguem. Mais tarde, no fundo da mochila, aparece um gel com um bilhete: “Eu não estava dormindo.”
3$ gelM:2;estrelas:3
@ placas | mundo,5.6,5.4 | vento | Duas placas
aviso Uma encruzilhada com duas placas novas. A da esquerda diz “POR AQUI”. A da direita diz “POR AQUI NÃO”.
teo Isso é letra do Loki?
? Por onde? / Por aqui / Por aqui não / Arrancar as duas placas
1> aviso O caminho dá uma volta inteira e termina atrás de vocês. Na chegada há uma terceira placa: “EU AVISEI”. E um goblin segurando o pincel.
1$ luta:campo
2> aviso Atrás da moita, um baú pequeno e um bilhete: “Ninguém nunca escolhe esta. Que tristeza. L.”
2$ ouro:180;gelL:1
3> aviso Atrás das placas havia mais duas placas. Atrás delas, mais duas. Vocês desistem na décima, mas a madeira é boa e alguém paga por ela.
3$ ouro:90
@ siri | mundo,16.4,2.8 | norte&sol | O siri e a moeda
aviso Um siri do tamanho de um gato segura uma moeda de ouro numa pinça. Com a outra, ele desafia Téo.
? Como resolver? / Lutar pela moeda / Trocar por um gel de maçã / Aplaudir o siri
1> teo.b Muito bem. Eu também tenho pinça.
1$ luta:campo
2> aviso O siri experimenta o gel. Pensa. Entrega a moeda, e mais trinta que estavam enterradas.
2$ gelM:-1;ouro:310
3> aviso O siri faz uma reverência. Depois outra. A plateia pede bis. Todos descansam um pouco e se sentem muito melhor.
3$ cura;estrelas:4
@ trolls | midgard,6.4,4.6 | c2b | Três trolls e uma panela
aviso Três trolls discutem em volta de uma panela vazia. Um quer assado. Outro quer cozido. O terceiro quer dormir.
? O que dizer a eles? / Que o melhor é ensopado / Que já está amanhecendo / Nada, e passar na ponta dos pés
1> aviso Os trolls se entreolham. Ensopado! Ninguém tinha pensado nisso! Eles dividem os ingredientes com vocês, e só um pouco da saliva.
1$ ing:carne:2;ing:cogumelo:2
2> aviso Os três olham para o céu e correm para debaixo da ponte. Deixam para trás a panela, as botas e uma bolsa.
2$ ouro:420;vidro:1
3> aviso O terceiro troll abre um olho.
3$ luta:gelo
@ corvo | midgard,-7.6,-3.4 | c2b | O corvo contador
aviso Um corvo pousa no ombro de Téo e fala, com muita educação: “Memória. Troco memórias por moedas.”
sigrun.s É Munin! Um dos corvos de Odin!
? Aceitar a troca? / Pagar 200 por uma memória / Contar uma memória para ele / Agradecer e seguir
1> aviso “Memória de um ferreiro”, diz o corvo, e deixa cair pedacinhos de vidro vivo na mão de Téo. “Ele não vai mais precisar.”
1$ ouro:-200;vidro:3
2> teo.f Uma vez a Iara leu o mapa de cabeça para baixo e a gente passou três dias numa ilha com uma cabra.
2$ ouro:350;estrelas:4
3> aviso O corvo inclina a cabeça. “Educado. Raro.” E deixa um gel antes de voar.
3$ gelL:2
@ fogueira | midgard,-13.4,10.6 | c2b | A fogueira de ninguém
aviso Uma fogueira acesa, quatro bancos, quatro canecas quentes. Não há pegadas na neve em volta.
iara.t Quatro canecas. É para nós?
? O que fazer? / Sentar e beber / Apagar a fogueira / Deixar lenha e seguir
1> aviso Chocolate. Está perfeito. Quando a última caneca esvazia, a fogueira pisca e diz “de nada”.
1$ cura;gelG:1
2> aviso A fogueira não gosta.
2$ luta:mina
3> aviso Da curva da estrada, vocês olham para trás. Há quatro sombras sentadas nos bancos, brindando para vocês.
3$ vidro:2;estrelas:3
@ camelo | kemet,8.6,1.8 | c4b | O camelo filósofo
aviso Um camelo sentado no meio da estrada olha para o grupo e suspira. “De que adianta ir”, diz ele, “se aqui já é o caminho de alguém que vem?”
anubis É o camelo da Sabah. Ele está sempre assim às terças.
? O que responder? / Que quem fica parado vira duna / Que você também não sabe / Oferecer fruta
1> aviso O camelo se levanta, ofendido, e leva vocês nas costas por um bom pedaço. No alforje, alguém esqueceu dinheiro.
1$ ouro:600;cura
2> aviso “Finalmente”, diz o camelo, com lágrimas nos cílios enormes. “Alguém honesto.” Ele deixa vocês escolherem algo do alforje.
2$ vidro:4
3> aviso O camelo come a fruta, o caroço e um pedaço do mapa. Parece feliz. Isso também é filosofia.
3$ ing:fruta:-1;estrelas:6;gelL:2
@ miragem | kemet,-11,1.6 | c4b | A miragem que insiste
aviso Um lago azul no meio das dunas, com palmeiras e um garçom.
sigrun.b É miragem. Ninguém sirva água para ninguém.
? O que fazer? / Pedir um suco / Jogar areia no lago / Perguntar o preço
1> aviso O suco não existe, mas está uma delícia. Todos ficam descansados de mentira. Funciona do mesmo jeito.
1$ cura
2> aviso O lago espirra. Não era um lago.
2$ luta:duna
3> aviso O garçom some, envergonhado. No lugar dele há uma conta de mil anos atrás, paga adiantado, com troco.
3$ ouro:700
@ nariz | kemet,-7,-10.4 | ninguem1 | A esfinge sem nariz
aviso Uma esfinge enorme, sem nariz. Do lado, um menino com uma pedra na mão e cara de quem não fez nada.
? O que fazer? / Ajudar o menino a colar / Dizer que ficou melhor assim / Chamar um adulto
1> aviso O nariz fica um pouco torto. A esfinge espirra, agradece e cospe um pouco de vidro vivo que guardava desde a última dinastia.
1$ vidro:5
2> aviso A esfinge abre um olho. “Você acha?”, ela pergunta. Ninguém nunca tinha elogiado. Ela paga o elogio em ouro.
2$ ouro:800;estrelas:4
3> anubis Eu sou o adulto. Tenho quatro mil anos. Cola isso, menino.
3$ gelG:1
@ violino | partido,-11.4,3.6 | c6a | O violino no convés
aviso Num barco virado, uma moça toca violino para as gaivotas. As gaivotas foram embora faz tempo. Ela não parou.
? O que fazer? / Sentar e ouvir até o fim / Pedir uma música alegre / Deixar uma moeda
1> aviso A música não tem fim. Mas em algum momento ela para, olha para vocês e diz: “Então era para isso que eu estava ensaiando.”
1$ cura;estrelas:10
2> aviso Ela sabe uma só. É sobre um peixe. O Téo dança. A Iara vai se lembrar disso para sempre.
2$ estrelas:6;ing:peixe:4
3> aviso A moeda cai no estojo e faz a nota que faltava. Ela ri e devolve dez.
3$ ouro:900
@ chuva | partido,10.8,1.4 | c6a | Chuva para cima
aviso Aqui a chuva cai do chão para o céu. As gotas param um instante na altura dos olhos, como se quisessem ver quem é.
? O que fazer? / Beber uma gota / Perguntar para onde ela vai / Virar de cabeça para baixo
1> aviso Tem gosto de primeira vez que choveu no mundo.
1$ cura;gelG:1
2> aviso “De volta”, dizem as gotas. No chão, no lugar de onde elas saíram, há vidro vivo.
2$ vidro:7
3> aviso Agora a chuva está certa, e o resto do mundo é que está errado. Alguma coisa que morava no céu cai do seu lado, também surpresa.
3$ luta:vidro
@ nuvens | partido,-9,-9.4 | ninguem2 | A vendedora de nuvens
aviso Uma menina vende nuvens em potes de geleia. “Esta choveu no dia em que a Dona Ju se casou. Esta tem formato de pato.”
? Qual levar? / A do casamento, para a Dona Ju / A de pato / Nenhuma, mas pagar mesmo assim
1> aviso Vocês soltam a nuvem na janela da velha Ju. Dizem que ela saiu na chuva de camisola, rindo.
1$ ouro:-300;estrelas:12;vidro:4
2> aviso É mesmo um pato. Ele segue vocês por um tempo. Depois vira coelho e perde o interesse.
2$ ouro:-100;gelG:1;estrelas:3
3> aviso A menina fica séria. Guarda o dinheiro. Procura no fundo da caixa e entrega um pote vazio. “É céu limpo”, ela diz. “É o mais caro.”
3$ ouro:-300;vidro:9
`;
export const ENCONTROS = LISTA.trim().split(/^@ /m).slice(1).map(b => {
  const [n, ...r] = b.trim().split('\n'), [id, onde, se, titulo] = n.split(' | '), [m, x, z] = onde.split(','), e = { id, m, x: +x, z: +z, se, titulo, abre: [], sai: [] };
  for (const l of r) { if (l[0] === '?') { const [q, ...o] = l.slice(2).split(' / '); e.pergunta = q; e.ops = o; continue; } const k = /^(\d)([>$]) (.+)$/.exec(l); if (!k) { e.abre.push(l); continue; } const s = e.sai[k[1] - 1] ||= { L: [], ef: [] }; k[2] === '>' ? s.L.push(k[3]) : s.ef = k[3].split(';').map(q => q.split(':')); }
  e.abre = linhas(e.abre); for (const s of e.sai) s.L = linhas(s.L); return e;
});
export const FALAS_M = {}, CLIMAS_M = {};
leCenas(CENAS, FALAS_M, CLIMAS_M);
