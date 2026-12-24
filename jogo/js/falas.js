// Falas da campanha. Cada cena começa com "# nome"; cada linha é "quem.humor texto"
// (humor: n neutro, f feliz, b bravo, t triste, s susto; sem humor = neutro). "aviso" é o narrador.
// "# nome?condição" é outra versão da mesma cena, para outro momento da história (a última que vale ganha).
const TEXTO = `
# intro
aviso Doze anos atrás, numa noite sem lua.
aviso Água gelada. Alguém segura o seu braço esquerdo com toda a força e grita um nome por cima das ondas.
aviso Você nunca consegue ouvir que nome é.
teo.s De novo esse sonho... E o braço tremendo, como sempre.
teo.s Espera. O farol... apagou? Em cem anos isso nunca aconteceu!
aviso Três riscos de luz saem da lanterna, cruzam o céu e somem atrás da ilha.
aviso Lá embaixo, no cais, um homem de máscara branca vê a luz fugir. Ele ergue a mão, como quem chama. Ou como quem dá tchau.
teo.b Ei! Quem está aí?
aviso Téo pisca. No cais não há mais ninguém.
teo Dona Berê deve estar lá em cima. É melhor eu correr.
# bere0
bere.s Téo! A Chama saltou da lanterna, como se alguém tivesse chamado por ela!
teo.s Vó, tinha um homem de máscara no cais!
bere No cais? Eu olhei daqui de cima a noite inteira, menino. Não tinha ninguém.
bere.t A Chama é a última brasa do primeiro sol. Ela não quis ir com quem chamou. Partiu-se em três centelhas e fugiu.
bere.t Uma caiu no gelo dos nórdicos, outra nas areias do Egito. A terceira foi para o Santuário da Maré.
bere.t Sem a luz do farol, o mar vai subir até cobrir a vila.
iara.b Eu tenho o mapa dos portais. E um cajado. E pouca paciência.
teo.f Iara! Você vem junto?
iara.f Alguém precisa cuidar de você. Vamos pela ponte, ao sul.
# bere1?norte
bere.f Uma centelha! Dá para sentir daqui, parece um forno aberto. Agora falta o portal dourado, no sul da ilha.
bere.t Provem a sopa antes de ir. Falta alguma coisa, não falta? Limão, acho. Que bobagem. Aqui em casa ninguém gosta de limão.
# bere1?sol&!norte
bere.f Uma centelha! Dá para sentir daqui, parece um forno aberto. Agora falta o portal azul, no norte da ilha.
bere.t Provem a sopa antes de ir. Falta alguma coisa, não falta? Limão, acho. Que bobagem. Aqui em casa ninguém gosta de limão.
# bere1?norte&sol
bere.t Três batidas de sino. Eu contei da cama. Vêm da praia do leste, e daquele lado não ancora barco nenhum.
# bere1?sino
bere.f A água recuou! O portão do Santuário está livre. É seguir a estrada até o fim. E levem casaco.
# bere2?relume
bere.f O farol está aceso e a vila está fazendo barulho. Agora vão. Quem espera, espera melhor com sopa no fogo.
# nino_praia
nino.s Téo! Eu vi o homem de máscara! Ele estava em pé EM CIMA da água!
teo.s Você falou com ele?!
nino Perguntei quem ele era. Ele disse que não era ninguém.
nino.t Aí ficou olhando para a sua casa um tempão. Com cara de quem esqueceu a chave.
teo Que cara? Você não disse que ele estava de máscara?
nino.b Dava para ver pelo ombro!
# nino_praia?fim
nino.s Téo! Eu esqueci de contar! Na noite em que o farol apagou, eu vi um homem de máscara em pé EM CIMA da água!
teo.s Você ESQUECEU?!
nino Perguntei quem ele era. Ele disse que não era ninguém.
nino.t Aí ficou olhando para a sua casa um tempão. Com cara de quem esqueceu a chave.
teo Que cara? Ele não estava de máscara?
nino.b Dava para ver pelo ombro!
# nino_quinta
nino.f Eu já sei de quem é o quarto prato da Dona Berê!
teo.s De quem?!
nino.f Do Seu Tonho! Ele janta lá toda quinta!
iara E nos outros seis dias?
nino.t ... Aí eu já não sei.
# ninoFim?fim
nino.f Você lutou com um gigante DE VERDADE? Que tamanho? Faz com a mão! Não, com as DUAS mãos!
# ninoFim?relume
nino.t Todo mundo diz que eu fiquei de vidro. Eu não lembro de nada. Só fiquei com uma cãibra no dedo de apontar.
# ninoFim?c9fim
nino.f A sua mãe me deu limonada. Eu bebi tudo e disse que estava ótima. Aí ela me deu MAIS.
# pegadas
aviso Na areia, uma fila de pegadas sai do cais e chega até a água. E continua por cima dela.
teo.s Pegada não fica em cima da água.
iara.s Estas ficaram. Téo... elas são de vidro.
aviso Vem uma onda. As pegadas se quebram, uma por uma, sem fazer barulho.
teo.b Vamos achar essa Chama antes dele.
# chefe_norte
hrym Um homem de máscara veio pedir esta luz. Não levou. Com ela no meu escuro, o inverno não acaba nunca.
teo.s O homem de máscara passou por AQUI?
sigrun.b Depois, Téo! Ele levanta a clava antes de bater! Defendam e contra-ataquem!
# venceu_norte?sol
sigrun.f O martelo! E a segunda centelha.
thor.f ISSO! Senti o trovão voltar daqui de baixo! Levem a minha bênção!
iara.f Duas. A última está no Santuário da Maré. É seguir a estrada até o fim.
# sol_chega
sigrun.s O chão está QUENTE. Por que o chão está quente?
iara.f É areia, Sigrún. No sol.
sigrun.b No Norte, o chão sabe o lugar dele.
teo.f Quer que eu carregue você?
sigrun.b Quero que ninguém comente isso em Valhalla.
# venceu_sol?!norte
anubis Ela volta amanhã à noite. Ela sempre volta. Mas hoje Rá navega em paz.
isis.f E a primeira centelha é de vocês. Minhas asas vão junto.
iara.b Uma. Faltam duas. O portal azul fica ao norte da ilha.
# tonho
tonho O mar anda nervoso. Peguei três peixes, e um deles pediu desculpa.
tonho As lanternas azuis curam e guardam o seu progresso. Use sem dó.
tonho.f E eu pago bem por bicho vencido! A lista de caçadas está no seu menu, em Missões.
# tonho?w2
tonho.f Para onde hoje, faroleiro? O barco já está com saudade de balançar.
# tonho?relume
tonho.f Passei esse tempo todo de vidro e nem senti. O joelho até melhorou.
# tonho?c8fim
tonho.f A maré voltou a puxar a rede. Hoje peguei três peixes, e os três pediram licença.
# tonho?c9fim
tonho.s A sua mãe me encomendou um balde de limão. Um BALDE, Téo.
# c2tonho
tonho.t Téo, venha ver isto. Achei à deriva, de manhã bem cedo.
aviso Um barco inteiro, com vela e remos. Tudo virou vidro, até a espuma presa no casco.
iara.s Vidro... e está frio. Isto não é obra do Guardião.
tonho.t A vela tem o desenho de uma casa do Norte, da outra margem. Chama-se Brisanorte. Eu pescava lá quando era moço.
teo.b Então é para lá que a gente vai.
tonho.f Eu sabia que você ia dizer isso. Seu pai falava igualzinho.
teo.t O senhor conheceu bem o meu pai, não é?
tonho.t Caetano foi o melhor faroleiro que Areluz já teve. Saiu numa noite sem lua, com uma lanterna na mão. Faz dez anos.
tonho O barco está pronto. Quando quiser viajar, é só falar comigo aqui no cais.
# c2chega
sigrun.f Midgard! Sintam esse ar. Pinho, neve e fumaça de lareira.
thor.f HÁ! Vocês demoraram! Eu vim voando e já tomei três sopas!
anubis Aquele porto... a água não se mexe.
iara.t O mar virou vidro ali também. Vamos falar com quem manda na vila.
# hilda0
hilda.t Sejam bem-vindos a Brisanorte, se é que ainda se pode chamar isto de boas-vindas.
hilda Primeiro parou a maré. Depois os barcos. Quem estava pescando naquela noite... também parou.
teo.s As pessoas viraram vidro?
hilda.t Meu filho mais velho está lá, sentado no barco, de mão erguida. Parece que vai me dar tchau.
sigrun.t Senhora... nós vamos trazê-lo de volta. Palavra de valquíria.
hilda.b E desde essa noite, um lobo uiva na ilha de Lyngvi. Todos ouvem. Os velhos dizem que é Fenrir, e que a culpa é dele.
hilda Há um andarilho no cais que não tem medo de nada. Ele perguntou por vocês pelo nome.
# hilda1
hilda O andarilho está no cais, olhando a água parada. Falem com ele.
# hilda2
hilda.t Toda manhã eu levo pão até a beira do vidro. Sei que ele não come. Levo assim mesmo.
# hilda3
hilda.f O lobo parou de uivar. Pela primeira vez em semanas, as crianças dormiram a noite inteira.
hilda O mar continua de vidro, mas agora temos esperança. Obrigada, de coração.
# hilda4
hilda.f Vocês viram? O mar se mexe! E o meu filho entrou pela porta pedindo pão, como se tivesse saído ontem!
# odin0
andarilho Um mar que não anda é um relógio que parou. A pergunta é: quem parou o relógio?
anubis.s Eu conheço esse olhar. Quer dizer... o único que sobrou.
andarilho.f Um viajante cansado perde muita coisa pelo caminho. Eu troquei um olho por um gole de água. Foi um bom negócio.
sigrun.s Meu senhor O...
andarilho.f Andarilho. Me chame de Andarilho, menina, que hoje estou de folga.
andarilho Escutem. Há muito tempo os deuses prenderam o lobo Fenrir com uma fita chamada Gleipnir. Fina como seda, forte como o mundo.
andarilho.t A fita está se desfazendo. Se o lobo escapar, ninguém mais vai ter tempo de pensar no mar.
teo E quem conserta uma fita dessas?
andarilho Quem fez. Os anões Brokk e Sindri, na mina de Nidavellir, a leste daqui. Só que ninguém tem notícia da mina há dias.
andarilho.f Levem casaco. Lá embaixo faz calor, mas o caminho é gelado.
# odin1
andarilho Nidavellir fica a leste, onde a montanha solta fumaça. A montanha sempre avisa quando está de mau humor.
# odin2
andarilho Seis coisas impossíveis fizeram a primeira Gleipnir. Por isso não existem mais no mundo: foram gastas ali.
andarilho.f Já reparou que gato anda sem barulho e que montanha não tem raiz? Agora você sabe o motivo.
# odin3
andarilho A ilha de Lyngvi fica ao norte do lago. Vá com a fita numa mão e com a cabeça no lugar.
# odin4?w3
andarilho Kemet? Levem água. E nunca aceitem adivinhação de esfinge antes do almoço.
# odin4?relume
andarilho.f Eu sempre soube como isso ia acabar. Mentira. Eu tinha só um palpite e um olho aberto.
# odin4
andarilho.f Um lobo solto que decide ficar. Em todos os meus anos, essa história eu ainda não tinha ouvido.
andarilho A grande árvore, Yggdrasil, fica a oeste. As três irmãs que cuidam dela sabem mais do que eu. E olha que eu detesto admitir isso.
# mina_chega
aviso O ar treme de calor. Trilhos antigos descem para o escuro, e de longe vem um som de martelo, sem ritmo nenhum.
iara.s Ninguém martela assim. Parece uma máquina com soluço.
teo.b Fiquem juntos. Vamos descer.
# antes_fornalha
brokk.s NÃO ENTREM AQUI! Quer dizer, entrem! Mas primeiro desliguem ESSA COISA!
sindri.b Eu AVISEI para não dar nome a ela! Quando a gente dá nome, ela acha que é gente!
teo.s Aquilo é... uma fornalha?
brokk.t É a Gertrudes. Era tão boazinha...
# depois_fornalha
brokk.t Descanse, Gertrudes. Você assava um pão de centeio como ninguém.
sindri.f Obrigado, forasteiros. Quatro dias trancados com o meu irmão! Eu já estava torcendo pela fornalha.
sigrun Mestres, a Gleipnir está se rompendo. Precisamos de outra.
sindri.s A Gleipnir?! Impossível! E digo impossível com todas as letras, porque é disso que ela é feita.
brokk Barulho do passo de um gato. Barba de mulher. Raiz de montanha. Tendão de urso. Fôlego de peixe. Saliva de passarinho.
sindri Barba, raiz e tendão eu ainda tenho guardados num pote. Faltam os outros três.
iara.t Mas essas coisas não existem mais.
sindri.f Não existem PARA QUEM PROCURA. Tentem encontrar sem procurar demais. Eu vou montar uma forja em Brisanorte e espero vocês lá!
# sindri1
sindri O barulho do passo de um gato: há uma gata cinzenta aqui na vila que se acha dona de tudo. Falem com ela com respeito.
sindri O fôlego de um peixe: procurem no lago congelado, ao sul da mina. E a saliva de passarinho: há um ninho no alto do passo do norte.
# sindri2
sindri.s Os três?! Vocês conseguiram os TRÊS?
brokk.f Chega para lá, que esse fole é meu!
aviso Os irmãos trabalham sem trocar uma palavra. Quando acabam, a forja está vazia, e nas mãos de Sindri há uma fita que quase não se vê.
sindri.f Gleipnir. A segunda da história. Não pesa nada, não aparece direito e não arrebenta nunca.
brokk Um aviso: a primeira só segurou o lobo porque alguém pôs a mão na boca dele, como garantia.
sigrun.t O deus Týr. Ele perdeu a mão naquele dia. Foi ele quem me ensinou a lutar.
# sindri3
sindri.f Fornalha nova, vida nova! Esta se chama Gertrudes Segunda.
brokk.b Eu queria Matilde.
# reflexo_nome
teo O meu nome eu não posso dar. Mas posso arranjar um só para você. Que tal... Oét?
reflexo.s Oét?
teo.f É Téo, lido pelo seu lado.
reflexo.t Oét. Oét... Este não arrebenta.
aviso O reflexo repete o nome bem baixinho e vira água, devagar, como quem pega no sono.
helga.b QUEM me botou no barril? E QUEM MEXEU NO MEU ENSOPADO?!
# reflexo_manta
teo Você está tremendo. Toma.
aviso Téo tira a manta da mochila e põe nos ombros dele. A manta também fica do avesso.
reflexo.t Eu devolvo.
teo.f Não precisa.
reflexo Eu devolvo. Coisa dos outros a gente devolve. Aprendi hoje.
aviso O reflexo vira água, com manta e tudo.
helga.b QUEM me botou no barril? E QUEM MEXEU NO MEU ENSOPADO?!
# reflexo_vai
teo.b A fita volta com a gente. E você volta para a água.
reflexo.t Já estou voltando. Eu sempre volto.
aviso O reflexo sorri com a boca de Téo e se desfaz.
helga.b QUEM me botou no barril? E QUEM MEXEU NO MEU ENSOPADO?!
# hilda_certeza
hilda.f De primeira! Nem o meu avô, que era juiz, acertava de primeira. Isto era o prêmio de quem achasse o ladrão. É de vocês.
# hilda_palpite
hilda A fita voltou, e é isso que importa. Só peçam desculpa ao pessoal que vocês apontaram. Fiquem com isto, pelo trabalho.
# carinho
ari Moço... eu posso fazer carinho no senhor?
anubis.b Eu sou Anúbis, guia dos mortos e guardião da balança. Não sou cachorro.
ari.t Tá bom. Desculpa.
aviso O menino vai embora arrastando os pés na neve. Anúbis olha para o céu. Olha para o menino. Suspira.
anubis ... Rápido. E ninguém conta para ninguém.
aviso A orelha esquerda de Anúbis balança sozinha.
anubis.f Um pouco mais para trás. Isso. Aí.
sigrun.f Bom garoto.
anubis.b EU OUVI ISSO.
# gata0
gata Miau.
teo Com licença, dona gata. A senhora poderia nos emprestar... o barulho do seu passo?
aviso A gata olha para Téo. Olha para Sigrún. Passeia bem devagar por cima do muro. Não se ouve nada.
# gata_ok
aviso Todos ficam quietos, sem respirar. E então, bem baixinho, vem um tum, tum, tum. Macio como neve caindo.
iara.f Eu ouvi! Ela deixou a gente ouvir!
gata Miau.
teo.f Acho que ela disse “de nada”.
# gata_no
aviso A gata boceja, vira de costas e lambe a pata. Parece que a resposta não agradou.
# gata1
gata Prrr.
# antes_espirito
aviso Debaixo do gelo do lago, uma luz azul acompanha os passos do grupo.
iara Um lume muito velho. Os peixes dormem em volta dele. O fôlego deles sobe em bolhas, estão vendo?
anubis.b Ele não vai entregar de graça.
# depois_espirito
aviso A luz se apaga devagar. Uma única bolha sobe, atravessa o gelo e pousa na mão de Iara, sem estourar.
iara.f O fôlego de um peixe. Que coisa mais delicada.
# antes_ninho
sigrun O ninho fica lá em cima. Se a mãe perceber a gente...
aviso A mãe percebeu.
# depois_ninho
sigrun.t Desculpe, dona harpia. É por uma boa causa.
aviso No ninho, um filhote abre o bico e espirra bem no rosto de Téo.
teo.s Eca! Quer dizer... pronto. Saliva de passarinho.
anubis.f Vou fingir que isso não foi engraçado.
# lyngvi_chega
aviso A ilha de Lyngvi. As árvores crescem todas viradas para o mesmo lado, como se fugissem de alguma coisa.
sigrun.t Aqui os deuses mentiram para ele. Disseram que era uma brincadeira, para ver se ele arrebentava a fita.
teo.s E ele acreditou?
sigrun.t Ele era filhote, Téo. Filhote acredita.
# antes_fenrir
fenrir Outra fita. Outra corda. Vocês não aprendem nada novo?
teo.b Foi você quem transformou o mar em vidro?
fenrir EU? Eu uivo para AVISAR! Há semanas eu grito, e ninguém nesta terra entende a língua dos lobos!
sigrun.b Então deixe a gente ajudar!
fenrir Da última vez que alguém falou isso, eu fiquei mil anos amarrado a uma pedra. Mostre seus dentes, valquíria.
# depois_fenrir
fenrir Chega... você luta como ele. Como o velho Týr.
sigrun.t Foi ele quem me ensinou. Ele falava de você, sabia? Dizia que perdeu a mão, mas que o que doeu foi perder o amigo.
aviso O lobo fica em silêncio por muito tempo. A fita Gleipnir brilha no chão, entre os dois.
sigrun Eu não vou amarrar você. Se quiser, segure a outra ponta. Assim nenhum dos dois manda no outro.
fenrir ...
aviso Com todo o cuidado, o maior lobo do mundo pega a ponta da fita com os dentes.
fenrir Então escutem. Eu vi uma luz acesa num farol, do outro lado do mar. E vi quem mais olhou para ela.
fenrir O Mar de Antes. A água que já existia quando não existia nada. Ele quer que tudo volte a ficar quieto. Parado. Liso.
iara.s A maré de vidro.
fenrir Ele já chegou às raízes da grande árvore. Se Yggdrasil virar vidro, os nove mundos quebram com ela.
fenrir E digam ao povo do farol que aprenda a contar. Uma noite, há doze anos, um barco passou perto da minha ilha. Eram três cabeças. O seu povo só fala de duas.
teo.t Três?
# fenrir1
sigrun.f Você pode ficar de olho no mar por nós?
fenrir Mil anos nesta ilha, e é a primeira vez que alguém me pede um favor. Vão até a árvore. Eu fico.
# urd_chega
aviso Yggdrasil. O tronco sobe até sumir nas nuvens. Mas metade das folhas não balança, e brilha como vidro.
anubis.t No Egito, a árvore da vida guarda o nome de cada pessoa. Eu nunca tinha ouvido uma árvore gemer.
# urd0
urd Vocês chegaram.
verdandi Vocês estão chegando.
skuld.f Vocês vão chegar! Ah, não, espera. Já foi. Errei o tempo de novo.
iara.s As Nornas! Urd, Verdandi e Skuld. O que foi, o que é e o que ainda vai ser.
urd.t Todo dia nós regamos as raízes com a água do poço. Todo dia, desde o começo do mundo.
verdandi.t Hoje a água está virando vidro dentro do balde.
skuld.s E amanhã... eu olho para amanhã e não vejo nada! Nada! Só um espelho!
teo O que a gente pode fazer?
urd Lá embaixo, nas raízes, dorme a fonte de Mímir, a mais antiga. A água dela ainda corre.
verdandi Mas um filhote de Nidhogg está roendo o caminho. Ele tem medo, e com medo ele morde.
skuld.f Tragam a água de Mímir! Ah, ele vai cobrar. Ele sempre cobra. Já cobrou um olho de um certo viajante.
# urd1
verdandi A fonte de Mímir fica no fundo das raízes. A entrada é logo ao lado da árvore.
# antes_filhote
aviso Um dragão jovem se encolhe contra a raiz. A ponta da cauda dele já é de vidro.
iara.t Ele está com dor. Coitadinho.
sigrun.b Coitadinho nada, ele vai avançar! Defendam!
# depois_filhote
aviso O filhote se deita, cansado. Iara pousa a mão na cauda dele, e o vidro racha e cai.
iara.f Pronto, pronto. Já passou.
mimir Muito bonito. Agora, qual de vocês vai beber?
teo.s Quem falou?
mimir Aqui na água. Fui sábio, perdi a cabeça, e a cabeça continuou sábia. Chamo-me Mímir.
mimir Um gole da minha fonte custa uma coisa que não se compra de volta. Quero uma lembrança. A mais querida.
iara.b Então leve uma das minhas!
mimir Não, menina. O rapaz. Ele carrega um rosto que olha todas as noites antes de dormir.
teo.t ... O rosto do meu pai.
# mimir_sim
aviso Téo se ajoelha e toca a água. Vê um homem com uma lanterna, que se vira na porta e sorri. Então a imagem se desfaz.
teo.t Eu lembro que ele existiu. Lembro da lanterna, da voz. Mas o rosto... não tem mais nada ali.
iara.t Téo...
mimir Está pago. Levem a água. E guarde isto, rapaz: um rosto perdido ainda pode olhar para você.
# urd2
urd.f A água de Mímir. Fazia uma era que ninguém pagava esse preço.
verdandi.f As folhas estão se mexendo. A árvore respira.
skuld.t Mas não basta. O vidro continua subindo de um lugar ainda mais fundo. De Helheim.
urd.t No reino de Hel, as almas estão ficando sem reflexo. Se os mortos param, os vivos param também.
verdandi A descida está aberta, ao norte da árvore. Garm, o cão, vigia a porta. Não corram dele.
iara.t Helheim... Foi para lá que a minha mestra foi.
# bigode
aviso Téo anda na frente, em silêncio. O grupo anda atrás, num silêncio diferente.
sigrun Ele tinha barba. O seu pai. Aposto. Uma barba grande, com um passarinho morando dentro.
anubis Bigode. Todo pai tem bigode. No Egito é quase lei.
iara.f Eu sei a resposta e não vou dizer. Só digo que as orelhas são de família.
aviso Todo mundo olha para as orelhas de Téo.
teo.f Barba, bigode, orelhudo e com um passarinho. Se eu cruzar com um homem desses, eu corro.
teo.t ... Obrigado.
sigrun.b Pelo quê? O passarinho é sério.
# urd1?c3c
verdandi.f Eu cuido do agora. É o trabalho mais curto que existe. Pronto, acabou. Pronto, começou de novo.
# urd3?c8fim
skuld.f Eu também estou em Areluz! Quer dizer, vou estar. Quer dizer, já fui. Se me virem por lá, mandem um abraço para mim.
# urd4?w3
urd.f O que foi, já foi. Eu só rego.
verdandi.f Hoje a água está ótima.
skuld.f Amanhã também! Eu acho!
# urd3
skuld.f Eu vi uma coisa! Vocês, lá embaixo, discutindo com um cachorro enorme! Ou isso já aconteceu?
# hel_chega
aviso Não é escuro, como contam. É uma luz de fim de tarde que nunca acaba. As almas andam devagar, em fila.
anubis.f Muito bem organizado. Eu daria os parabéns a quem cuida disto.
iara.t Vocês ouviram? Alguém chamou o meu nome.
# antes_garm
aviso Um cão do tamanho de uma casa, com o peito manchado, se levanta diante do portão.
anubis Deixem comigo. Eu entendo de cães. Bom garoto... quem é o guardião mais dedicado do outro mundo? Quem é?
garm GRRRRRAAAU!
anubis.s Não era ele.
# depois_garm
aviso Garm se senta, ofegante, e oferece a pata.
anubis.f Agora sim. Bom garoto.
# antes_valvidro
hel Parem aí, vivos. Eu sou Hel, e este salão é meu. Ou era, até ela chegar.
aviso Uma valquíria feita inteira de vidro está de pé diante do trono. O rosto dela é um espelho.
sigrun.s Eu conheço essa armadura. É Göndul, a minha irmã de voo. Ela sumiu no ano passado!
hel.t Ela desceu para salvar uma alma e se olhou no Mar de Antes. Não consegui trazê-la de volta. Façam o que eu não pude.
# depois_valvidro
aviso O vidro se quebra. Por baixo dele, uma moça de cabelos claros abre os olhos.
sigrun.t Göndul! Göndul, sou eu!
hel Ela vai dormir por um tempo. Depois volta para casa. Tem a minha palavra, e eu não costumo dar a minha palavra.
iara.t Senhora... minha mestra está aqui? Ela se chama Alma. Ela me ensinou a ouvir a maré.
hel Está. E pediu que eu lhe desse um recado: “Pare de pedir desculpas, menina. O feitiço não falhou. Eu é que já estava indo.”
iara.t ...
teo.t Iara?
iara.f Eu estou bem. Estou bem mesmo. Faz cinco anos que eu queria ouvir isso.
hel Antes de se quebrar, o espelho falou. Alguém está ensinando o Mar a andar. Um homem sem rosto, que se chama Ninguém.
hel Ele procura um livro nas terras do Sul. O livro de Tot, onde está escrito como o mundo começou. E como se desfaz.
anubis.b O arquivo de Tot fica em Kemet. No Egito. Temos que chegar antes dele.
hel.t Mais uma coisa. Falta uma página nos meus dois livros, no dos mortos e no dos vivos. Foi recortada com muito capricho. Quem estava nela deve ter ido parar num lugar que junta o que se perde.
# urd4
skuld.f Agora eu vejo amanhã de novo! É pouquinho, mas é um amanhã!
urd O Livro de Tot fala de um pacto. Nós vimos quem assinou, e ficamos caladas. Tivemos vergonha de contar.
verdandi.t Perguntem a Tot. É melhor que ouçam de quem escreveu.
anubis Kemet, então. Vou levar vocês para a minha casa. Usem roupa leve.
# menfis_chega
aviso Kemet. O sol bate no Nilo, mas o rio não brilha: reluz, duro, de uma margem à outra.
anubis.b O Nilo parou. O Nilo nunca parou. Nem quando os deuses brigaram.
# nefru0
nefru.s Senhor Anúbis! O senhor voltou! Eu sou Nefru, escriba do arquivo. Quer dizer, era. Quer dizer, o arquivo se trancou por dentro!
anubis Respire, Nefru. O que aconteceu?
nefru.t Um homem de máscara pediu para ver o Livro de Tot. Eu disse que não podia. Ele olhou para mim, e eu... eu esqueci a cor dos olhos da minha mãe.
teo.t Eu sei como é.
nefru As estátuas acordaram para proteger o livro. Agora elas não deixam entrar nem quem trabalha lá! O arquivo fica a oeste.
nefru Elas fazem perguntas. Eu respondia a todas, quando elas ainda gostavam de mim.
# nefru3
nefru.f Já estou na página doze! A mão dói, mas é a dor certa.
nefru O senhor Set? Continua no Passo dos Ladrões, ao sul. Dizem que ele está fazendo plateia para si mesmo.
# nefru3?serket
nefru.f Página vinte e nove! Errei uma vírgula na criação do mundo. Se amanhã nascer um sol a mais, fui eu.
# nefru3?mar
nefru.f Página quarenta! Acabei! Agora só falta o senhor Tot corrigir. Eu já estou suando.
# nefru3?c9fim
nefru.f Castanhos! Os olhos da minha mãe são CASTANHOS! Acordei lembrando e corri até a casa dela, só para conferir!
# nefru1
nefru.t O arquivo fica a oeste, depois das palmeiras. Digam às estátuas que eu mandei lembranças.
# arq_chega
aviso Prateleiras de pedra sobem até onde a vista alcança. Cada papiro sussurra uma palavra, e todos sussurram ao mesmo tempo.
iara.f É o lugar mais bonito que eu já vi na vida.
teo.f Iara, a gente veio impedir o fim do mundo.
iara.f Eu sei! Mas olha essas PRATELEIRAS!
# antes_escriba
escriba Leitor sem registro. Leitor sem registro. Multa por atraso: a eternidade.
anubis.b É o Escriba de Bronze. Tot o construiu para contar os livros. Ele leva o serviço a sério demais.
# depois_escriba
escriba Multa... perdoada. Boa leitura.
iara.f Que educado, no fim das contas.
# livro
aviso No centro do salão, um livro aberto. As letras se arrumam sozinhas na língua de quem lê.
iara “No começo havia só água, sem margem e sem onda. No Norte a chamaram de Ginnungagap, o abismo. No Sul, de Nun, o oceano.”
iara.s “São o mesmo mar. O Mar de Antes. Ele não odeia o mundo. Ele só sente falta do silêncio.”
anubis.t Continue.
iara “O primeiro sol se apagou, e sobrou só uma brasa. Os deuses do Norte e do Sul fizeram um pacto: esconderam a brasa num farol pequeno, com cara de luz comum, para que o Mar não reparasse nela e continuasse dormindo.”
teo.s A Chama. O Guardião não roubou nada. Ele estava escondendo de novo.
sigrun.t “Escondam-na.” Foi o que ele disse.
teo.t E eu acendi o farol mais forte do que nunca. Dá para ver do outro lado do mundo.
ninguem Não se culpe, faroleiro. Eu chamei a Chama, e ela se partiu em três para não vir. Vocês juntaram tudo para mim. Obrigado.
# antes_ninguem1
teo.b É você! O homem do cais!
ninguem Eu sou Ninguém. É um nome que descansa. Entregue o livro e volte para casa enquanto há casa.
teo.b Por que você está fazendo isso?
ninguem Porque no silêncio ninguém se perde no mar.
# depois_ninguem1
ninguem Você luta com raiva. Seu braço treme do lado esquerdo. Sempre tremeu.
teo.s O que você disse?
aviso Ninguém ergue a mão. O livro vira vidro e se parte. Ele guarda uma única página e some dentro de um espelho.
anubis.b A página do ritual! Ele levou a página do ritual!
iara Eu li antes de quebrar. Para acordar o Mar por inteiro, ele precisa atravessar as doze horas da noite. O Duat.
anubis.s Só há um jeito de entrar no Duat estando vivo: na barca de Rá. E só um deus viaja na proa dela.
sigrun Quem?
anubis.b Set. O que matou Osíris.
# nefru2
nefru.t O livro... todo o livro? Bom. Eu sei de cor até a página quarenta. Vou começar a escrever hoje mesmo.
nefru O senhor Set? Dizem que ele se esconde no Passo dos Ladrões, ao sul. Os mercadores não passam mais por lá.
anubis.b Meu tio nunca foi bom em se esconder. Ele gosta de plateia.
nefru Ah, senhor Anúbis! O pacto tem três assinaturas. Um corvo, um sol e um farolzinho com um B embaixo. Ninguém nunca soube de quem é.
# passo_chega
aviso Um desfiladeiro vermelho. O vento passa pelas pedras e faz um som de risada.
anubis.t Quando eu era criança, ele me contava histórias. Isso é a parte que ninguém pergunta.
# antes_serket
set.f Sobrinho! Cresceu! Ainda usa esse colar horrível?
anubis.b Set. Você vai nos levar ao Duat.
set Vou, é? Que coragem. Gostei. Mas primeiro me ajudem com um probleminha de oito patas que está bem atrás de vocês.
# depois_serket
set.f Olha só. O menino do farol sabe usar essa espada.
anubis.b Chega de brincadeira. Você sabe o que está acontecendo com o Nilo?
set.b Claro que eu sei! Quem você acha que fica na proa da barca TODA NOITE enfiando a lança na garganta de Apófis? EU! Desde antes de você nascer!
teo.s Espera. Você defende o sol?
set.t Eu fiz uma coisa horrível, rapaz. A pior de todas. E no dia seguinte alguém tinha que proteger o sol, e só eu era forte o bastante.
set Não apaga o que eu fiz. Nem é para apagar. Mas a barca sai do mesmo jeito.
anubis.t ... Você nunca me contou isso.
set.f Você nunca me visitou. A barca está encostada no poente, a oeste do deserto. Não se atrasem: o sol não espera.
# barca_chega
aviso A Barca dos Milhões de Anos flutua um palmo acima da areia. A vela é feita de luz de fim de tarde.
teo.s Isso é o SOL?
isis.f Só a parte dele que descansa. Bem-vindos a bordo.
# ra0
ra.t Hum? Quem é? Ah. Visitas. Desculpem, a esta hora eu já sou velho.
isis Rá nasce menino a cada manhã e envelhece ao longo do dia. À noite, precisa atravessar o Duat para nascer de novo.
ra.t São doze horas, doze portões. Toda noite eu passo. Só que ontem... eu quase não passei. O escuro estava liso.
set.b O tal Ninguém está lá dentro, acordando coisa que eu já matei umas dez mil vezes.
anubis Nós vamos na frente e limpamos o caminho, senhor.
ra.f Quatro crianças para salvar um velho. Muito bem. Cada portão tem um porteiro, e cada porteiro só abre para quem o respeita.
ra Quando quiserem, desçam pela proa.
# ra1
ra.t A noite está comprida hoje. Mas estou com vocês. Um pouquinho de sol em cada passo.
# duat_chega
aviso O Duat. Um rio corre sem água, e as estrelas ficam embaixo.
anubis Fiquem perto de mim. Aqui eu conheço cada pedra. Ou conhecia.
# antes_ammit
ammit Coração. Coração. Cheiro de coração pesado.
teo.s Essa é a Ammit?! Você disse que ela já tinha almoçado!
anubis.t Isso foi há muito tempo. Ammit, sou eu.
ammit É o seu que está pesado, Anúbis. Conte para eles.
anubis.t ... Eu sabia do pacto. Quando vocês chegaram ao meu portão atrás de uma centelha, eu já sabia o que essa luz ia acordar.
sigrun.s E não disse nada?!
anubis.t Vi vocês responderem com a verdade na minha balança. E tive vergonha de não fazer o mesmo.
# depois_ammit
ammit Mais leve. Bem mais leve. Podem passar.
teo.b Você devia ter contado.
anubis.t Devia.
teo.t Eu também acendi sem perguntar nada a ninguém. Então estamos quites. Mas da próxima vez, fala.
anubis Da próxima vez, eu falo.
# antes_apofis2
aviso A décima segunda hora. No fim do rio, a serpente de sempre. Só que agora dá para ver através dela.
set.s Ele transformou Apófis em vidro. Desse jeito ela não sente a minha lança!
ninguem Uma noite só, que não acaba. Sem naufrágio, sem despedida. Não é tão ruim assim, é?
aviso A máscara sorri. O queixo do homem, embaixo dela, não.
teo.b Você não vai apagar o sol!
ninguem Não vou apagar nada. Vou só pedir que ele fique quieto.
# depois_apofis2
aviso A serpente se parte em mil pedaços de luz. No horizonte, um risco dourado.
ramenino.f Bom dia.
isis.f Olhem para ele! É um menino!
set.f Exibido. Todo dia a mesma coisa.
ramenino.f Eu vi para onde o homem sem rosto fugiu. Do alto eu vejo tudo. É o Mar Partido, onde o mundo já quebrou uma vez.
ramenino Levem um pedacinho do meu olho. Com ele, o barco de vocês enxerga o caminho mesmo na neblina.
set.b E, sobrinho... aparece mais.
anubis.f Eu apareço.
# ra2
ramenino.f Está um dia lindo, não está? Fui eu que fiz!
# amanhecer
aviso A barca encosta na areia. Foram doze horas de noite, e nenhum dos quatro pregou o olho.
ramenino Você não vai dormir?
sigrun Valquíria não dorme em serviço. Eu vigio.
ramenino.f Eu também! Eu vigio o dia inteiro. Quer revezar?
sigrun.s Revezar?
ramenino.f Você dorme, e eu fico olhando. Depois a gente troca. É assim que eu faço com a lua.
aviso Sigrún fecha os olhos por um segundo. No segundo seguinte, já está roncando.
iara.f Ela ronca em nórdico antigo.
anubis.t Deixem. Acho que ninguém nunca tinha dito a ela que podia.
# caco_chega
aviso O Mar Partido. Pedaços de céu boiam na água como cacos de um prato. Entre eles, uma vila feita de barcos velhos.
iara.s Reparem nas pessoas. Elas não têm reflexo.
# cora0
cora Mais náufragos? Ah, não. Vocês ainda têm sombra. Então vieram por vontade própria, que é bem pior.
cora Eu sou Cora. Esta é Porto Caco. Todo mundo aqui se perdeu no mar, em algum lugar, em algum ano. O Mar Partido junta o que se perde.
teo.s Todo mundo que se perdeu no mar... vem parar aqui?
cora Quase todos. Por quê, procura alguém?
teo.t Meu pai. Um faroleiro. Eu... não sei dizer como ele é.
cora.t Houve um faroleiro. Chegou há uns dez anos. Foi ele quem me tirou da água. Depois subiu a Torre de Cristal, para falar com o Mar, e pedir que ele parasse de afogar gente.
cora.t Nunca desceu. Quem desceu de lá foi Ninguém.
iara.s Téo... talvez Ninguém tenha feito mal a ele.
teo.b Então eu vou perguntar pessoalmente.
cora Ah, e Cora nem é o meu nome. É o que estava escrito na tábua em que eu boiava. Gostei e fiquei com ele.
aviso Ela olha para o braço esquerdo de Téo um pouco mais do que seria educado.
# cora1
cora A torre fica no meio de tudo, não tem como errar. Cuidado com os espelhos. Eles levam para algum lugar, mas nem sempre para onde a gente quer.
aviso Ela volta para a rede cantarolando, bem desafinada. Téo percebe que está batendo o pé, no ritmo certo.
# cora1?ninguem2
cora.t Vocês desceram. Todo mundo aqui parou de remar para ver. Ninguém tinha descido daquela torre antes.
cora E o faroleiro? ... Não precisa dizer. Eu vejo pela sua cara.
# limonada
cora Vocês quatro. Sentem aí. Com essa cara não se salva nem canoa.
aviso Cora serve cinco copos de uma coisa amarela, com caquinhos de céu boiando no lugar do gelo.
iara.s Isso é limonada? Onde a senhora arranjou limão no meio do mar?
cora Caiu de um navio. Cem caixas. Todo mundo já enjoou, menos eu.
cora.f Prova, menino, e me diz a verdade: limão demais?
# limao_sim
teo.f Demais.
cora.f Ótimo.
aviso Ela ri alto. Téo fica com a sensação de já ter ouvido essa piada, muito tempo atrás.
# limao_nao
teo Está... ótima.
aviso Um olho de Téo se fecha sozinho. Depois o outro.
cora.f Você mente muito mal, menino. Isso é bom. Toma mais um copo.
# torre_chega
aviso A Torre de Cristal. Em cada parede, centenas de reflexos. Nenhum deles se mexe junto com você.
sigrun.b Aquele ali piscou para mim. Eu NÃO pisquei.
# antes_ninguem2
ninguem Você veio até aqui. Teimoso. Isso também não mudou.
teo.b Onde está o faroleiro?! O que você fez com o meu pai?!
ninguem ... O faroleiro ofereceu um trato ao Mar. O nome dele, o rosto dele, tudo. Em troca, nenhum barco mais afundaria em Areluz.
teo.t Um trato...
ninguem O Mar cumpriu. Pense bem, rapaz. Em dez anos, quantos barcos afundaram na sua ilha?
iara.s Nenhum...
ninguem Agora falta só a luz. Me dê a Chama, e ninguém mais vai se perder. Em lugar nenhum.
# depois_ninguem2
aviso A máscara de Ninguém racha de cima a baixo. Por trás dela há um rosto. Iara leva as mãos à boca.
iara.s Não pode ser.
teo.b O quê? Quem é? Iara, quem é ele?!
ninguem.t Você... não me conhece?
teo.b Eu nunca vi você na minha vida.
aviso A mão dele cai. Por um instante, parece que vai dizer um nome. Então o Mar fala pela boca dele.
ninguem É melhor assim.
aviso Ele toca o peito de Téo. A Chama sai como um suspiro. Muito longe, em Areluz, o farol se apaga.
iara.t Téo, a gente precisa voltar para casa. Agora. No caminho eu... no caminho eu conto.
# vidro_chega
aviso A Vila do Farol. As galinhas pararam no meio do passo. A fumaça ficou presa no ar, acima da chaminé. Tudo é de vidro.
teo.t Nino. Seu Zito. Acordem. Por favor.
iara.t Ali em cima! A janela do farol está acesa! É uma vela!
# bere_vidro
bere.t Téo? É você, meu filho? Venham para perto. Enquanto esta vela durar, o vidro não entra aqui.
teo.t Vó, eu perdi a Chama. O homem de máscara levou. A Iara viu o rosto dele, e passou a viagem inteira sem conseguir me contar.
bere.t Conte, Iara. Ele precisa ouvir.
iara.t Era o seu pai, Téo. Era o Caetano.
teo.s ...
teo.t Ele me perguntou se eu não o conhecia. E eu disse que nunca tinha visto aquele homem na vida.
bere.t Ele deu o rosto para salvar a vila. Você deu a lembrança dele para salvar uma árvore. Vocês dois são iguais. Teimosos, e generosos até doer.
anubis.t Um nome dado pode ser devolvido. Mas alguém precisa chamá-lo pelo nome no fundo do Mar. E para descer lá sem virar vidro, é preciso luz própria.
bere A Chama nunca foi só uma. O primeiro farol foi aceso com quatro luzes: a coragem de quem volta, a palavra de quem cumpre, a verdade de quem julga e a voz de quem escuta.
sigrun Quatro luzes. Nós somos quatro.
bere.f Pois é. Eu não sou boba. Cada um de vocês tem um lugar onde essa luz espera. Vão buscar, que eu cuido da vela.
# bere_provas
bere.t A de Téo está na gruta do primeiro farol, aqui mesmo em Areluz. A de Sigrún, nos campos de Valhalla, em Midgard. A de Anúbis, no Salão das Duas Verdades, em Kemet. E a de Iara, na biblioteca que afundou no Mar Partido.
bere A vela ainda dura. Mas não se demorem.
# pteo_chega
aviso A gruta do primeiro farol. Nas paredes, desenhos de criança feitos com carvão: um menino, um homem, uma lanterna.
teo.t Fui eu que fiz. A gente vinha aqui quando chovia.
aviso Num deles, o homem tem cinco braços.
# antes_pteo
aviso No fundo da gruta, uma armadura vazia segura uma lanterna apagada. Quando ela fala, é com a voz de Téo.
prova_teo Você acendeu o farol para salvar a vila, ou para que ele visse a luz e voltasse?
teo.t ... Para que ele voltasse.
prova_teo Então por que ainda está aqui?
teo.b Porque agora sou eu que vou buscar!
# depois_pteo
aviso A lanterna se acende sozinha. A luz é pequena, dourada, e não treme.
teo.f A coragem de quem volta. É morna.
iara.f Combina com você.
# psig_chega
aviso Os campos de Valhalla. Milhares de escudos fincados na neve, e cada um tem um nome gravado.
sigrun.t São os que eu trouxe. Eu lembro de cada um. Era a minha tarefa: escolher quem caía e trazer para cá.
# antes_psig
prova_sig Sigrún. Desobediente. Você se recusou a escolher.
sigrun.b Eram crianças com lanças maiores do que elas! Eu não ia escolher nenhuma!
prova_sig Quebrou a sua palavra de valquíria.
sigrun.b Não. Eu fiz outra, melhor. Prometi que ninguém mais ia cair do meu lado. E ESSA EU CUMPRO!
# depois_psig
prova_sig.t Göndul tinha razão sobre você. Leve a luz, irmã.
sigrun.f A palavra de quem cumpre. Viram? Eu disse que era teimosia, mas tinha outro nome.
# panu_chega
aviso O Salão das Duas Verdades. A balança está parada no meio, à espera.
anubis Quarenta e dois juízes sentavam aqui. Hoje a cadeira do réu é minha.
# antes_panu
prova_anu Anúbis, guia dos mortos. Você pesou milhões de corações. Quem pesou o seu?
anubis.t Ninguém. Eu tinha medo do resultado.
prova_anu E agora?
anubis Agora tenho três amigos que sabem quanto ele pesa e ficaram mesmo assim. Pode pesar.
# depois_panu
aviso A pena e o coração ficam lado a lado, sem se mexer.
anubis.f A verdade de quem julga. É leve. Eu não esperava que fosse tão leve.
# piara_chega
aviso A biblioteca afundada. Os livros flutuam abertos, como peixes. Se você fizer silêncio, dá para ouvir as páginas virando.
iara.t Foi aqui. Foi aqui que a minha mestra segurou o teto para eu sair.
# antes_piara
prova_iar Menina que escuta a maré. Por que você fala tão pouco do que ouve?
iara.t Porque uma vez eu avisei tarde demais.
prova_iar E o que a maré está dizendo agora?
iara Está dizendo... “socorro”. O Mar de Antes não está com raiva. Ele está com medo. Ninguém nunca perguntou nada a ele.
prova_iar Então prove que a sua voz chega até lá.
# depois_piara
aviso Todos os livros se fecham ao mesmo tempo, como um aplauso.
iara.f A voz de quem escuta. Mestra Alma, a senhora ouviu? Eu falei alto!
# bere_relume
bere.t Chegaram bem na hora. A vela está no fim.
aviso Quatro luzes giram em volta do pavio: dourada, branca, violeta e azul. Então viram uma só.
aviso O farol acende. A luz corre pela vila, e o vidro escorre como água de chuva.
nino.s ...e aí o bicho pisca e... ué? Por que está todo mundo chorando?
bere.f Não é nada, Nino. Entrou um cisco no olho da vila inteira.
teo Vó, eu vou descer. Vou buscar o meu pai.
bere.t Eu sei. Leve isto. É o gorro que eu fiz para ele quando era pequeno. Se ele não lembrar de mais nada, talvez se lembre do frio que sentia nas orelhas.
tonho.f A Iara me contou da torre. O barco está pronto, faroleiro. É voltar ao Mar Partido, e de lá só dá para ir para baixo.
# vespera
aviso Naquela noite, a vila dorme de janela aberta, para a luz do farol entrar. O grupo não dorme.
teo.t Amanhã a gente desce.
# vespera_iara
aviso Iara está na escada do farol, com o caderno fechado no colo.
iara Anotei tudo aqui. Cada pista, cada receita, cada vez que você disse “deixa comigo”.
teo.f E quantas foram?
iara.f Cento e doze. Noventa deram errado.
teo E por que você ainda vem junto?
iara.t Porque nas outras vinte e duas eu estava lá para ver.
aviso Os dois ficam ali, sem dizer nada, até a luz dar trinta voltas. Iara também anota isso.
# vespera_sigrun
aviso No terreiro, Sigrún luta com o espantalho do Zito. O espantalho está perdendo feio.
sigrun.b Ele me olhou torto.
teo.f Você está com medo de amanhã?
sigrun.t Em Valhalla dizem que valquíria não sente medo. Eu sempre achei que tinha vindo com defeito.
teo Eu tremo desde pequeno. Olha o braço.
sigrun.f Então treme do meu lado. Dois tremendo juntos parece que é de propósito.
# vespera_anubis
aviso Anúbis está no cais. Do lado dele, uma caneca de chocolate que ninguém tocou.
teo Não vai beber?
anubis Estou esperando que alguém me ofereça. É uma regra boba, mas é minha.
teo.f Anúbis, eu te ofereço esta caneca, que já era sua.
anubis.f Aceito a oferenda.
anubis.t Eu acompanhei milhões de pessoas até o fim do caminho. Nenhuma voltou para tomar chocolate comigo.
teo Amanhã, então. Depois do almoço.
anubis.f Vou pôr na agenda.
# cora2?c8fim
cora.f Olha! Eu tenho reflexo! Passei a manhã inteira fazendo careta para mim mesma.
cora.t É engraçado. Eu achei que ia me reconhecer.
# cora2
cora.s A torre desabou para dentro! Agora tem um buraco no mar, e ele respira.
cora.t Se encontrar o faroleiro... diga que Porto Caco inteira ainda deve a vida a ele.
# mar_chega
aviso O Mar de Antes. Não há água, nem peixe, nem fundo. Só silêncio, e um caminho que aparece sob os seus pés.
fenrir AUUUUUUU!
sigrun.f É o Fenrir! Ele está uivando lá de cima, para a gente saber de que lado fica a saída!
teo Vamos.
# mar2_chega
thor.f Podem ir, podem ir! Deste andar cuido eu! E o Loki, se ele parar de reclamar!
loki.f Eu não reclamo, eu narro. Alguém precisa contar como vocês foram heroicos. E como eu ajudei.
# antes_eco
aviso Um golem de runas apagadas barra a passagem. No peito dele, as centenas de coisas que o Mar já engoliu.
iara Ele é feito de tudo o que se perdeu. Olhem, tem até um sapatinho.
# depois_eco
aviso O golem se desfaz com cuidado, como quem devolve um brinquedo emprestado.
# mar3_chega
set.f Vai, sobrinho! Eu seguro este portão. É só mais uma noite de trabalho.
isis Eu juntei catorze pedaços de quem eu amava, Téo. Você só precisa juntar um. Vá.
# mar4_chega
teo.t Estou ouvindo passos. Do lado esquerdo. Ele manca um pouco, como eu.
# antes_ninguem3
ninguem Eu pedi que você ficasse em casa.
teo Você nunca me pediu isso. Você pediu que eu cuidasse do farol. Eu cuidei.
ninguem Eu não lembro.
teo.t Eu também não. Dei o seu rosto para o Mímir. Então estamos os dois no escuro, está bem? A gente começa daqui.
ninguem.b Vá... embora... O Mar não me larga, eu não consigo...
teo.b ENTÃO EU PUXO!
# depois_ninguem3
aviso A máscara cai. Téo olha para um homem que nunca viu. Tira o gorro do bolso e coloca nele, puxando bem as orelhas.
teo.t O seu nome é Caetano. Você era faroleiro. Você tinha uma lanterna, e ria alto, e me carregava nos ombros. Eu não lembro do seu rosto, mas lembro de você.
caetano.t ... Está frio aqui.
teo.f Está. Vamos para casa, pai.
caetano.s Téo? Você... você cresceu. Seu braço esquerdo ainda treme quando você ergue a espada.
teo.f É, me disseram.
aviso Na água escura, um rosto se vira na porta e sorri. Desta vez, a imagem não se desfaz.
aviso A máscara rola para longe, no escuro, como uma moeda. Ninguém repara que ela não parou.
iara.s Téo! O Mar! Ele está acordando!
# antes_mar
mar POR QUE HÁ TANTO BARULHO.
iara Porque a gente está vivo! Desculpa! Eu sei que você está com medo!
mar ERA TUDO QUIETO. ERA TUDO UM. DEPOIS VEIO A LUZ, E TUDO COMEÇOU A IR EMBORA.
teo É verdade. As coisas vão embora. Mas elas também voltam. Olha quem está aqui do meu lado.
mar EU NÃO SEI VOLTAR.
sigrun.b Então segure na nossa mão. Só que primeiro PARE DE QUEBRAR O MUNDO!
# depois_mar
mar ... ISSO DÓI. É ISSO, ENTÃO, UMA ONDA?
iara.f É! É uma onda! Você fez uma onda! Agora faz outra!
aviso Bem devagar, pela primeira vez desde antes de tudo, o Mar de Antes sobe. E desce. E sobe de novo.
mar ELA FOI EMBORA. E VOLTOU.
teo.f É a maré. Bem-vindo.
aviso Em Brisanorte, um pescador termina de acenar para a mãe. No Nilo, a água volta a correr. Em Porto Caco, as pessoas se debruçam no cais e encontram o próprio reflexo.
caetano.f Rapaz... quem é que está cuidando do farol?
teo.f Ai. Ninguém!
caetano.f Muito engraçado.
# fim_geral
bere.f Lave as mãos, Caetano, que a sopa está esfriando. Está esfriando há dez anos.
caetano.t Mãe...
bere.t Ande logo, antes que eu chore dentro da panela.
nino.s Seu Caetano, é verdade que o senhor foi o vilão?
caetano.f Fui. Mas de folga eu era boa pessoa.
anubis Eu não choro. Guias dos mortos não choram. É areia.
sigrun.f Estamos longe do deserto, Anúbis.
anubis.f É areia que eu trouxe.
teo.f Ei, Iara. O que a maré está dizendo agora?
iara.f Hum... Está dizendo “até amanhã”.
# bere_fim
bere.f O farol, a sopa e todo mundo em casa. Não preciso de mais nada. Só que tragam o prato de volta.
# caetano_fim
caetano Dez anos sem limpar essa lente. Me passa o pano, filho. Com a mão ocupada eu penso melhor.
teo Pai. Naquela noite, no cais, quando a Chama fugiu... era o senhor?
caetano.t Era a máscara. Ela mandou a minha mão chamar a luz, e a mão obedeceu. Depois, sozinha, a mão deu tchau para você.
teo.t Eu vi.
# skuld_torre
skuld.f Oi! Eu vi que vocês iam me perguntar o que eu estou fazendo aqui!
teo O que você está fazendo aqui?
skuld.f Viu? Então. Eu olhei para depois de amanhã e tem um farol lá que não acaba. Trinta andares, e cada um com um susto.
skuld É o Farol Sem Fim. Eu abro a porta. Vocês sobem. Se cansarem, descem com o que juntaram.
iara.s E se a gente cair?
skuld.f Aí vocês voltam com metade. Eu já vi. Não doeu tanto.
# skuld_torre2
skuld.f Vocês de novo! Eu sabia! Quer dizer, desta vez eu chutei.
# fenrir_vila
fenrir Disseram que aqui davam sopa.
nino.f ELE DEIXOU EU SUBIR NAS COSTAS DELE!
`;
/** conversas do grupo (botão "Conversar"): [quando aparece, título, linhas] */
const PAPOS = `
# iara|A espada do Téo
iara Téo, por que você segura a espada com as duas mãos?
teo.f Porque com uma só o braço esquerdo treme. Desde pequeno.
iara Desde aquele sonho?
teo.t É o meu pai me segurando na água, por esse braço. Só pode ser. Acho que ficou a marca.
iara.f Meu cajado também treme. Mas é de medo.
teo.f O meu também. Eu só falo que é do braço.
# sigrun|Asas
teo Sigrún, valquíria não voa?
sigrun.t Voa. As minhas asas ficaram em Valhalla quando eu desobedeci.
iara.t Você sente falta?
sigrun.f Sinto. Mas com elas eu nunca tinha pisado na areia da praia. Faz cócegas!
# anubis|O que Anúbis come
teo Anúbis, você come?
anubis Oferendas. Pão, cerveja, às vezes um pato.
teo.s E se ninguém oferecer nada?
anubis.t ...
iara.f Toma um pedaço do meu sanduíche.
anubis.f Aceito a oferenda.
# boss|Depois do Guardião
iara.t Eu não paro de pensar no que o Guardião falou. “Escondam-na.”
teo Esconder de quem? O fundo do mar já é bem escondido.
sigrun De alguém que mora mais fundo ainda.
teo.s Obrigado, Sigrún. Eu não ia dormir mesmo.
# s_c2chega|Enjoo
teo.f Nada como uma viagem de barco!
sigrun.t Eu enfrentei gigantes. Enfrentei dragões. E fui derrotada por uma canoa.
anubis Eu falei para olhar o horizonte e respirar. É o que eu digo às almas na travessia.
sigrun.b Isso NÃO ajudou, Anúbis!
# c2b|O filho de Hilda
iara.t Ele estava com a mão erguida. Será que sabia o que ia acontecer?
anubis Quem está de vidro não sente o tempo. Para ele, ainda é aquela noite.
teo.b Então a gente vai fazer a manhã chegar logo.
# fornalha|Nomes
teo Se eu fosse dar um nome para a minha espada...
sigrun.f Toda boa arma tem nome! A minha lança se chama Promessa.
anubis A minha foice se chama Foice.
iara.f Criativo.
teo.f Vou chamar a minha de Gertrudes. Em homenagem.
# fenrir|Filhotes
sigrun.t Eu cresci ouvindo que Fenrir era o fim do mundo.
teo E ele só queria ser avisado das coisas.
iara.t Quantos monstros será que eram só alguém que ninguém escutou?
anubis Alguns. Outros eram monstros mesmo. O difícil é que a voz é parecida.
# filhote|O rosto
iara.t Téo... você quer que eu descreva o seu pai? Eu era pequena, mas lembro dele.
teo.t Não. Se você contar, vai ser a sua lembrança. Eu queria a minha.
iara Está bem.
teo.f Mas pode ficar aqui do lado.
iara.f Eu já estava.
# valvidro|A mestra Alma
iara.f Ela falou “pare de pedir desculpas”. É a cara dela! Ela dizia isso toda hora!
teo.f E você pedia desculpas por pedir desculpas.
iara.f Desculpa.
sigrun.f IARA!
# s_menfis_chega|Roupa leve
anubis Eu avisei para usarem roupa leve.
sigrun.b Isto É a minha armadura leve.
teo.f Você está fervendo?
sigrun.b Estou MORNA. Com DIGNIDADE.
# escriba|Multa
iara.t Será que eu ainda devo algum livro para a biblioteca da mestra?
teo.f Iara, a biblioteca afundou.
iara.s Isso não muda o prazo de devolução!
# ninguem1|O lado esquerdo
teo.t Ele sabia do meu braço. Como é que ele sabia?
sigrun Talvez tenha observado você lutar.
teo.t Ele disse “sempre tremeu”. Sempre, Sigrún.
anubis.t ...
teo O que foi, Anúbis?
anubis.t Nada. Uma conta que não está fechando.
# serket|Tios
teo.f O Set é... engraçado?
anubis.b Ele é a pior pessoa que eu conheço.
anubis.t Ele também me ensinou a assobiar. Eu não sei onde guardar as duas coisas.
sigrun Guarde as duas. Uma não precisa caber dentro da outra.
# ammit|A verdade
anubis.t Vocês ainda não disseram se me perdoam.
teo.f Precisa dizer?
anubis Eu trabalho com registros. Gosto de tudo por escrito.
iara.f Então anota aí: perdoado. Assinado, Iara.
sigrun.f Assinado, Sigrún. Com uma ressalva sobre a cerveja que você bebeu.
# s_caco_chega|Cacos de céu
iara.f Peguei um pedaço de céu! Tem uma nuvem dentro, olha!
teo.f Guarda. No dia em que chover, a gente usa.
# c6a|Reflexos
sigrun.t Uma senhora me pediu para descrever o rosto dela. Faz trinta anos que ela não se vê.
teo.t E o que você falou?
sigrun.f Que ela tinha olhos de quem ganha discussão. Ela riu muito.
# c7a|No barco, à noite
teo.t Eu gritei com ele, Iara. Perguntei o que ele tinha feito com o meu pai.
iara.t Você não sabia.
teo.t Ele sabia. E ficou ouvindo.
iara.t Então vamos lá dizer outra coisa.
# pteo|Desenhos de carvão
iara.f Você desenhava muito mal.
teo.f Era arte moderna.
iara.f O seu pai tem cinco braços nesse aqui.
teo.f Ele carregava muita coisa!
iara Dois são dele. Um é seu, que está no colo.
teo.t E os outros dois?
iara.t Não sei. Mas estão segurando você.
# psig|Promessa
teo.f Então a sua lança se chama Promessa por causa disso.
sigrun.f Eu achei que você nunca ia perguntar.
# panu|Leve
anubis.f Estou me sentindo estranho. Leve. É ruim?
iara.f Isso se chama alívio, Anúbis.
anubis Vou precisar de um tempo para me acostumar.
# piara|Falar alto
sigrun.f Iara, você gritou dentro de uma biblioteca.
iara.s Eu GRITEI dentro de uma BIBLIOTECA!
anubis E ninguém pediu silêncio.
iara.f Os livros bateram palma, Anúbis. PALMA.
# relume|Antes de descer
sigrun Se a gente não voltar...
teo A gente volta. É a minha luz, lembra? A coragem de quem volta.
anubis.f Eu guiei milhões na descida. Vai ser a primeira vez que eu guio na subida.
iara.f Então vamos. Quanto antes a gente descer, antes a gente sobe.
# sino|Quem falta?
iara.t “Três subiram, dois voltaram.” Você e o seu pai são dois.
teo Meu pai sempre disse que íamos só nós.
iara.t Ou ele sempre achou.
# gleipnir&!roubo|Uma vila inteira de suspeitos
sigrun.b Foi o Brokk. Olha a cara dele.
anubis É a cara dele mesmo.
teo.f Vamos olhar as coisas antes de olhar as caras.
# roubo|A mão trocada
teo.t O reflexo tinha a minha cara, Iara. Até a cicatriz do queixo. Do lado errado.
iara.f Eu ia saber na hora.
teo Como?
iara.f Ele pediu desculpa. Você nunca pede.
# c6a|Cabelo azul
sigrun.f Já repararam? A Cora tem o cabelo da mesma cor do cabelo do Téo.
teo Muita gente tem cabelo azul.
sigrun Quantos você conhece?
teo.t ... Dois.
# mf_cartas|Assinado, Ninguém
teo.t Ele jogava cartas no mar. Então uma parte dele queria ser achada.
anubis Alguém que quer mesmo sumir não numera as rolhas.
# mf_terceira|Chinelo
sigrun.f Uma mortal de chinelo assinou com Odin e Rá.
teo.f É bem a cara da minha família.
# c8fim&!prato|Uma conta que não fecha
iara Anotei tudo no caderno. Três subiram no barco. Dois voltaram. Quatro pratos, três pessoas.
teo.t Você já sabe, não sabe?
iara.t Eu acho. Mas quem tem que dizer é você.
# tabua|O braço esquerdo
teo.t Meu braço treme quando eu ergo a espada. Eu sempre achei que era medo.
sigrun.t Era alguém segurando.
# cartas|O nome
teo.f Marina. Ma-ri-na.
iara.f Vai gastar.
teo.f Esse não gasta.
# vesp_iara&c8fim|Cento e treze
teo.f Deixa comigo!
iara.f Cento e treze.
teo.s Você ainda está contando?
iara.f Vou contar até acabar o caderno. Depois eu compro outro.
# vesp_sigrun&c8fim|De propósito
sigrun.f Tremi a descida inteira. Você reparou?
teo.f Não. Achei que era o chão.
sigrun.f Viu? De propósito.
# vesp_anubis&c8fim|Depois do almoço
teo Já almocei. Cadê a caneca?
anubis.f Esquentando desde as nove da manhã.
anubis.t ... Você voltou.
teo.f Estava na agenda, ué.
# s_limonada|Limão
iara.f Você fez uma careta igualzinha à da Dona Berê.
teo Que careta?
iara A de quem procura uma coisa na sopa e não acha.
# s_amanhecer|O ronco
sigrun.b Eu NÃO ronquei.
anubis Recitou metade de uma saga.
iara.f A metade com os dragões. Muito boa.
# oet|Oét
iara Você deu um nome para um reflexo.
teo Todo mundo precisa de um.
iara.t É. Só que tem gente por aí apagando os dos outros. Você foi e fez o contrário.
# c_homem&!norte&!sol|Ombro de quem esqueceu a chave
iara Um homem de máscara, em pé em cima da água, olhando para a sua casa.
teo Para a minha não, para o farol. Todo mundo olha para o farol.
iara.t O Nino disse “para a sua casa”. Eu anotei com as palavras dele.
`;
const HUM = { n: 'n', f: 'f', b: 'b', t: 't', s: 's' };
const linhas = b => { const L = [], C = []; for (const l of b) { const m = /^(\w+)(?:\.(\w))? (.+)$/.exec(l); if (!m) continue; L.push([m[1], m[3]]); C.push(HUM[m[2]] || 'n'); } return [L, C.join('')]; };
export const FALAS = {}, CLIMAS = {}, CONVERSAS = [], VARIA = {};
/** lê um texto de cenas; as versões por momento ficam em VARIA: nome → [[condição, chave]] */
export function leCenas(txt, F, C) { for (const b of txt.trim().split(/^# /m).slice(1)) { const [q, ...r] = b.trim().split('\n'), n = q.trim(), [nome, se] = n.split('?'); [F[n], C[n]] = linhas(r); if (se) (VARIA[nome] ||= []).push([se, n]); } }
leCenas(TEXTO, FALAS, CLIMAS);
for (const b of PAPOS.trim().split(/^# /m).slice(1)) { const [n, ...r] = b.trim().split('\n'), [se, titulo] = n.split('|'), [L, C] = linhas(r); CONVERSAS.push({ se, titulo, L, C }); }
export { linhas };
