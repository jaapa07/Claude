# roda de dentro de story/heroi: gera tat1..tat7/lines.json
import json, os, re
V={'bento':('ref/voz2.wav',.96,.65),'nina':(None,1.24,.75),'nanquim':(None,.82,.7),'narradora':(None,.92,.5),'iris':(None,1.06,.6),
'borrao':('ref/voz1.wav',.78,.55),'rabisco':('ref/voz1.wav',1.36,.7),'rabiscao':('ref/voz2.wav',.66,.6),'tigre':('ref/voz2.wav',.78,.85),
'andorinha':('ref/voz1.wav',1.3,.9),'tartaruga':('ref/voz1.wav',.7,.35),'serpente':(None,.76,.4),'lobo':('ref/voz1.wav',.86,.5),'dragao':('ref/voz2.wav',.68,.7),'galinha':(None,1.4,.8),
# temporadas 2 e 3
'coruja':('ref/voz1.wav',1.1,.8),'carimbo':('ref/voz2.wav',.84,.4),'atendente':(None,.98,.3),'velho':('ref/voz1.wav',.74,.6),'vizinha':(None,1.14,.85),
'max':('ref/voz1.wav',1.02,.85),'vivi':(None,1.18,.5),'bento2':('ref/voz2.wav',1.0,.25)}
CV={k:{'ref':r,'pitch':p,'ex':e} for k,(r,p,e) in V.items()}
# voz | texto (*destaque*, _vermelho_) | palavras obrigatórias | como falar (opcional) | pausa depois (opcional)
E={}
E[1]='''narradora|Este é o homem mais *assustador* da vila.|homem vila
narradora|Ele carrega pianos. Levanta carroças. E tem _pavor_… de agulha.|pianos agulha
bento|Tira isso daqui! _Tira!_ Tira!|tira
nina|Bento, é uma *caneta*.|caneta
bento|Tem _ponta_!|ponta||.3
nina|Fica quieto. Pronto! Desenhei uma *fênix* na sua mão!|quieto mão
bento|Nina… isso é uma _galinha_.|galinha
nina|É uma fênix! Ela só está de *perfil*.|perfil||.3
narradora|Naquele dia, o céu da vila começou a _pingar_.|dia vila
borrao|Que vila mais colorida! Eu vou querer _tudo_.|vila tudo
bento|Quem é essa… _mancha_?|mancha
borrao|Mancha?! Eu sou o Barão *Borrão*! Eu coleciono desenhos!|desenhos
borrao|E olha só… uma menina que _desenha_.|menina
nina|Bento! *Bento!* Socorro!|socorro
bento|Solta a minha _irmã_!|irmã
narradora|Ele correu. Mas ninguém segura _tinta_ com as mãos.|tinta mãos
narradora|Em um minuto, levaram as cores. E levaram a _Nina_.|minuto cores||.7
nanquim|Vai ficar chorando ou vai *entrar*?|entrar
bento|Dona Nanquim? A senhora não vende _linha_?|senhora linha
nanquim|Linha, botão… e *poder*. Senta aí.|botão poder
nanquim|São *sete* marcas. Cada uma acorda uma fera. Com as sete, você abre a torre dele.|marcas torre
bento|Ótimo! E como eu ganho essas marcas?|marcas
nanquim|Com *isto* aqui.|aqui
narradora|Era a maior _agulha_ do mundo.|agulha mundo||.4
narradora|Ele desmaiou. _Três_ vezes.|desmaiou vezes||.4
bento|Pela Nina. Pode *furar*.|pode furar||.5
tigre|Quem foi que me *acordou*?!|quem
bento|O meu braço… _falou_.|braço
tigre|Eu sou o *Tigre*! Eu sou a força! E eu tô com _fome_!|força fome
rabisco|Achamos o grandão! Pega ele!|pega
tigre|Fecha a mão, menino. E *bate*.|mão
bento|Garra… do *TIGRE*!|tigre|Garra do Tigre!|1.9
narradora|Um soco. Quarenta monstros. E uma _padaria_ a menos.|soco monstros
nanquim|Toda marca tem um efeito colateral. O do Tigre é…|marca efeito
bento|_Miau._||Miau!|.6
tigre|Que _vergonha_.|vergonha
nanquim|Uma já foi. Faltam *seis*. E você tem sete dias.|faltam dias
narradora|E, na mão dele, esquecida… a galinha _piscou_.|mão galinha||.8'''
E[2]='''narradora|Segunda marca. No penhasco mais _alto_ do mundo.|marca mundo
bento|Não tinha uma marca no _térreo_?|marca
tigre|Deixa de ser gatinho. *Sobe*.|gatinho
bento|Falou o _gato_.|gato||.3
iris|Bonito braço. Ele _morde_?|braço
bento|Quem é você?|quem
iris|*Íris*. Caçadora de marcas. E obrigada pelo _sanduíche_.|marcas obrigada
bento|Que sanduíche? Ei! O meu _sanduíche_!|sanduíche
tigre|Ela levou a nossa comida. Isso é _guerra_.|comida guerra
andorinha|Atrasados! Atrasados! Todo mundo sempre *atrasado*!|mundo
bento|Você é a fera daqui? Mas você é _pequenininha_.|fera daqui
andorinha|E você é lerdo! Quer a minha marca? Então me *alcança*!|marca
narradora|Primeira tentativa.|tentativa||1.0
narradora|Décima tentativa.|tentativa||1.0
narradora|A _vaca_ também já estava cansada dele.|vaca cansada||.4
iris|Você corre olhando pro _chão_. Por isso que cai.|corre cai
bento|Se eu olhar pra frente, eu vejo a _altura_!|frente altura
iris|Então olha pra quem você quer *salvar*.|quem salvar||.4
narradora|E ele pensou na Nina. E *pulou*.|pensou||.9
andorinha|Ele pulou! Ele é maluco! *Adorei*! Toma a marca!|maluco marca
bento|Asa… da *ANDORINHA*!|asa|Asa da Andorinha!|1.7
iris|Cadê ele?|ele
bento|Atrás de você. _Devolve_ o sanduíche.|sanduíche
rabisco|Parados aí! Em nome do _Barão_!|parados nome
bento|Íris, são quantos monstros?|quantos monstros
iris|Eu acho que são *cem*.|acho||1.2
bento|_Eram._|eram|Eram.|.4
iris|Tá bom. Isso foi *legal*.|legal
bento|Então vamos logo que falta muito e eu tô com pressa e eu não consigo _parar_ _de_ _falar_!|vamos pressa falar
tigre|Efeito colateral. _Socorro_.|efeito
iris|Eu vou com vocês. Alguém precisa _traduzir_ ele.|vocês alguém
narradora|Mas, naquela noite, Íris mandou uma carta. Pro _Barão_.|noite carta
borrao|Muito bem, Íris. Deixa ele juntar *todas* pra mim.|bem todas||.6'''
E[3]='''narradora|Terceira marca. No *vale* onde nada tem pressa.|marca pressa
bento|Cadê a fera? _Cadê?_ Cadê? Cadê?|fera
iris|Você está em cima _dela_.|cima||.4
tartaruga|Bom… *dia*.|dia|Bom dia.|.3
bento|A montanha _falou_!|montanha
tartaruga|Eu sou a *Tartaruga*. Quer a minha marca? Fique… _parado_.|marca parado
bento|Só isso? Fácil!|isso
narradora|Durou quatro _segundos_.|quatro segundos||.5
andorinha|Parado?! Ficar parado é _crime_!|parado crime
tigre|Eu consigo. Eu durmo *dezoito* horas por dia.|durmo horas
tartaruga|Ficar parado não é _dormir_. É não _fugir_.|parado fugir||.4
narradora|Foi aí que o Barão mandou o _maior_ dos seus monstros.|maior monstros
rabiscao|Rabiscão… _ESMAGAR_!|esmagar|Rabiscão! Esmagar!|.5
iris|Tem uma vila lá embaixo! Tem _crianças_!|vila crianças
bento|Eu consigo correr. Eu tiro a _gente_ daqui.|correr daqui
iris|E _eles_?|eles||.6
narradora|E o homem mais rápido do mundo… *parou*.|homem mundo||.5
bento|Daqui… você não _passa_.|daqui passa
tartaruga|Agora… você *entendeu*.|agora
bento|Casco… da *TARTARUGA*!|tartaruga|Casco… da Tartaruga!|1.8
rabiscao|Ai! O meu _dedinho_!|meu
narradora|O monstro bateu por uma hora. E depois sentou pra _chorar_.|monstro chorar
iris|Ele está… _chorando_?|chorando
rabiscao|Ninguém _terminou_ de me desenhar.|ninguém
bento|Vem cá. Alguém tem uma *caneta*?|alguém caneta
narradora|Bento desenhou um sorriso. E o monstro foi embora *feliz*.|sorriso monstro||.4
iris|Você luta de um jeito _estranho_, sabia?|jeito
bento|Funcionou… não… _funcionou_?|funcionou
tigre|Efeito colateral. Ele ficou _lento_.|efeito
andorinha|Eu vou _enlouquecer_!|vou
iris|Bento… se alguém que você confia mentisse pra você?|alguém confia
bento|Eu ia querer saber… o *porquê*.|querer saber
narradora|Íris quase contou a verdade. _Quase_.|verdade||.8'''
E[4]='''narradora|Quarta marca. O pântano onde ninguém consegue _mentir_.|marca mentir
tigre|Eu não tenho medo de nada. Tenho medo de _pepino_.|medo pepino||.3
andorinha|Eu já me perdi _voltando_ pra casa!|perdi casa
bento|Eu chorei no casamento de dois _pombos_.|chorei casamento
iris|Eu… vou esperar lá _fora_.|esperar fora
serpente|Fique, querida. Você é a mais *interessante*.|fique querida
serpente|Eu sou a *Serpente*. Eu mostro o que está _escondido_.|mostro
serpente|Uma pergunta, guerreiro. Só _uma_.|pergunta
bento|Íris… por que você está _tremendo_?|tremendo||.4
iris|Porque eu trabalho pro _Barão_.|trabalho||.8
narradora|Nem o Tigre fez uma _piada_.|piada||.3
iris|Ele prendeu o meu *irmão* num quadro. Igual à sua Nina.|irmão quadro
iris|E ele disse: me traz as marcas… e eu devolvo o _menino_.|marcas menino
bento|Você podia ter me *contado*.|podia contado
iris|Eu ia contar. Toda noite… eu ia contar.|contar noite
borrao|Que cena _comovente_. Eu quase borrei.|cena quase
bento|*Você*!|você
borrao|Íris, querida. O _Tigre_. Agora.|querida agora
iris|Me _perdoa_.|perdoa||.4
narradora|E ela arrancou a primeira _marca_.|primeira marca||1.2
tigre|Menino! _Menino!_|menino
bento|*TIGRE!*|tigre|Tigre!|.4
borrao|Esse já é meu! Agora, me dá os _outros_!|meu outros
serpente|Quer fugir, guerreiro? Ou quer que ele _ache_ que você fugiu?|fugir fugiu
bento|Véu… da *SERPENTE*!|serpente|Véu… da Serpente!|1.7
borrao|Cem Bentos?! Qual é o _verdadeiro_?!|qual verdadeiro
bento|O que está te dando um *chute*.|chute||1.0
narradora|O Barão fugiu com o Tigre. E a caçadora fugiu com a _culpa_.|fugiu culpa
andorinha|E o seu efeito colateral, qual é?|efeito
bento|Eu só consigo falar a verdade. E a verdade é que… eu sinto falta _dela_.|verdade falta
serpente|E do _gato_?|gato
bento|Do gato… *mais*.|gato||.8'''
E[5]='''narradora|A quinta marca ficava na montanha onde o frio _morde_.|quinta marca frio
bento|Que silêncio. Ninguém reclamando de _fome_.|ninguém fome
andorinha|Eu também sinto falta daquele _gordo_.|falta
lobo|Um homem sozinho na minha montanha. Que _triste_.|homem montanha
bento|Então você é o *Lobo*?|lobo
lobo|Eu só dou a minha marca pra quem tem *matilha*. Cadê a sua?|marca
bento|Uma foi sequestrada. O outro foi _roubado_. E a outra… roubou.|outro roubado
lobo|Então volta quando tiver *amigos*.|volta amigos
rabisco|Surpresa! Duzentos contra _um_!|duzentos
bento|Contra *quatro*! Eu tenho um pássaro, uma cobra e uma tartaruga!|quatro pássaro cobra tartaruga
tartaruga|Eu… já… _vou_.|vou|Eu já vou.|.3
narradora|Ele lutou até a neve ficar _preta_ de tinta.|neve tinta||.5
bento|Levanta. Pela Nina. _Levanta_.|levanta nina||.4
iris|Ei! Rabiscos! Olhem só o que eu roubei do _chefe_ de vocês!|chefe vocês
tigre|Sentiram a minha *FALTA*?!|falta|Sentiram a minha falta?|1.4
bento|Tigre! E… _Íris_?|tigre
iris|Roubei de volta. Eu sou *boa* nisso.|volta boa
bento|E o seu irmão?|irmão
iris|Se eu salvar ele desse jeito… ele vai ter _vergonha_ de mim.|salvar vergonha
bento|Então a gente salva os *dois*. Juntos.|dois juntos
lobo|Agora sim. Isso é uma *matilha*.|agora||.4
bento|Uivo… do *LOBO*!|lobo|Uivo… do Lobo!|1.7
narradora|E, de cada pegada na neve… levantou um *lobo*.|cada neve
rabisco|Gente, eu lembrei que eu tenho _dentista_!|gente dentista
tigre|Eu senti falta disso. Não de _você_. Disso.|falta
bento|Eu também te amo, *gato*.|também gato
iris|E o efeito colateral?|efeito
bento|Nenhum. Por quê? _Auuuuu!_|nenhum|Nenhum. Por quê? Auuuu!|.4
tigre|Um gato. Morando com um _cachorro_. Que fase.|gato cachorro
narradora|Cinco marcas. Dois dias. E, no horizonte… o fogo do _dragão_.|marcas fogo
nina|Bento… vem logo. Eu estou perdendo a minha _cor_.|logo perdendo cor||.8'''
E[6]='''narradora|A sexta marca ficava dentro de um _vulcão_. Porque na praia não tinha.|sexta marca praia
dragao|Quem ousa?! Ah, oi. Vocês trouxeram *salsicha*?|trouxeram salsicha
bento|Eu vim buscar a sua marca.|marca
dragao|O meu fogo é a _raiva_. Quanta raiva cabe em você, pequenino?|fogo raiva
bento|Ele levou a minha _irmã_.|levou irmã
dragao|É. Cabe _bastante_.|cabe bastante
bento|Chama… do *DRAGÃO*!|dragão|Chama… do Dragão!|1.8
tigre|Menino, calma! Você está queimando a _gente_!|calma gente
iris|Bento! Olha pra mim. *Respira*.|olha respira
dragao|Fogo sem cuidado só faz _cinza_. Lembre disso.|fogo cinza
tigre|E cuidado com o soluço. Sai fogo. Adeus, _sobrancelhas_.|cuidado fogo||.4
narradora|Seis marcas. E a torre do Barão abriu a porta… _sozinha_.|torre porta
iris|Isso é uma armadilha, né?|armadilha
bento|Com *certeza*.|certeza
borrao|Bem-vinda, minha *coleção*!|minha
nina|*Bento!*||Bento!
bento|Nina! Eu estou *aqui*!|aqui
narradora|Ela estava na última página. Quase sem _cor_.|página cor
borrao|Uma troca. As suas seis marcas… pela _menina_.|troca menina
tigre|Não faz isso. Ele _mente_.|isso mente
bento|Eu sei. Mas, se existir uma chance… eu *pago*.|chance pago||.5
tigre|Foi uma *honra*, menino.|honra menino
narradora|E, uma por uma, ele _entregou_ todas.|uma todas||1.6
borrao|Mil e seis desenhos! Eu sou a maior obra de *arte* do mundo!|desenhos arte
bento|Agora solta a minha irmã.|solta irmã
borrao|Ah. Isso. Eu _menti_.|menti||.4
narradora|E ele jogou Bento do alto da _torre_.|jogou torre||.6
iris|*Bento!*||Bento!
narradora|Sem força. Sem asas. Sem casco. Só um homem… _caindo_.|força homem
narradora|E, na mão dele, um desenho de *caneta*.|mão caneta||.5
galinha|_Có?_||Có?|1.0'''
E[7]='''narradora|O nosso herói estava caindo fazia _nove_ segundos.|nosso herói caindo
galinha|*Có!*||Có! Có!|.3
bento|A galinha está _falando_?!|galinha falando
nanquim|É uma *fênix*, seu tonto! Escuta a sua irmã!|escuta irmã
bento|Dona Nanquim?! Como a senhora está _aqui_?!|senhora aqui
nanquim|Eu sou velha. Não sou _lerda_.|velha
nanquim|As seis marcas, eu te _emprestei_. A sétima… alguém te *deu*.|marcas alguém
nanquim|O que é desenhado com amor… não *apaga*.|desenhado amor||.4
bento|Ela só estava… de *perfil*.|perfil||.3
bento|Asa… da *FÊNIX*!|asa|Asa… da Fênix!|2.0
narradora|Era a fênix mais _feinha_ da história. E a mais *bonita*.|feinha bonita
borrao|O que é isso?! Uma _galinha_ pegando fogo?!|galinha fogo
nina|É uma *FÊNIX*!|uma|É uma fênix!|.3
iris|Eu seguro os rabiscos! *Vai*!|seguro vai
rabiscao|Amigo do sorriso! Eu *ajudar*!|amigo sorriso
borrao|Eu tenho mil e seis feras! Você só tem _uma_!|feras uma
bento|Não. Você tem mil e seis _prisioneiros_.|você prisioneiros||.3
bento|Tigre! Você está com *fome*?!|fome
tigre|_MORRENDO_ de fome!|fome|Morrendo de fome!|.6
narradora|E as feras lembraram que ninguém é dono de _ninguém_.|feras ninguém
andorinha|Atrasado, Barão!|atrasado
tartaruga|Com… *licença*.|licença|Com licença.
dragao|Eu trouxe a *salsicha*!|salsicha||.3
bento|As *SETE*! JUNTAS!|juntas|As sete! Juntas!|2.4
narradora|Naquele dia, choveu *cor* no mundo inteiro.|choveu cor mundo||.8
nina|Você *veio*! Eu sabia que você vinha!|veio sabia
bento|De _galinha_, mas eu vim.|galinha
nina|Fênix!|fênix||.3
borrao|Eu só queria… que alguém me _terminasse_.|queria alguém
nina|Você é um desenho pela metade. Fica *quietinho*.|desenho metade
narradora|E a Nina desenhou o que faltava nele. Um *coração*.|desenhou coração||.6
narradora|As cores voltaram. O irmão da Íris voltou. E o Barão virou uma mancha… no _avental_ da Dona Nanquim.|cores mancha
borrao|Pelo menos o *tecido* é bom.|menos bom||.3
bento|A missão acabou. Vocês estão *livres*.|livres
tigre|Livre eu já sou. Mas aqui tem *comida*.|livre comida
nina|Posso desenhar mais uma em você?|desenhar
bento|Pode. Dessa _ponta_… eu não tenho medo.|ponta medo||.5
narradora|E nas costas da Dona Nanquim, onde ninguém nunca olhou… a *oitava* marca abriu os olhos.|costas marca olhos||1.0'''
# ===================== TEMPORADA 2: A REPARTIÇÃO (tat8..tat14) =====================
E[8]='''narradora|Anteriormente: um homem com pavor de agulha salvou o mundo. E ninguém *pagou*.|homem mundo ninguém
narradora|E nas costas da Dona Nanquim, a *oitava* marca abriu os olhos.|costas marca olhos||.4
coruja|Finalmente! Trezentos anos olhando para um _sutiã_!|finalmente anos
bento|A senhora tem uma *coruja* nas costas?!|senhora coruja costas
nanquim|Tenho. É a marca da *sabedoria*. Eu nunca uso.|marca sabedoria nunca
bento|E por que a senhora nunca usa?|senhora usa
coruja|Porque eu digo a verdade. Por exemplo: esse colete, com essa _barriga_? Não.|verdade exemplo barriga
bento|Ela é sempre assim?|sempre assim
nanquim|Não. Hoje ela acordou de *bom* humor.|hoje acordou humor
coruja|Aliás, vocês leram o *contrato* das feras?|vocês contrato feras
bento|Mas que contrato é esse?|contrato
coruja|O das letras miúdas. As seis feras eram _alugadas_. E o prazo vence hoje, às três.|letras feras prazo hoje
narradora|Eram duas e cinquenta e *nove*.|duas cinquenta nove||.6
carimbo|Boa tarde. Sou o Doutor *Carimbo*, da Repartição das Coisas Vivas. Vim buscar o que é _nosso_.|tarde doutor buscar
bento|Eu salvei o mundo com essas marcas!|salvei mundo marcas
carimbo|E o senhor tem a *nota* fiscal?|senhor nota fiscal
bento|Uma nota fiscal… do _mundo_?!|nota fiscal mundo
carimbo|Sem nota fiscal, o mundo consta como não salvo. O tigre está _apreendido_.|nota mundo tigre
tigre|Me solta! Eu tenho *direitos*!|solta direitos
carimbo|Tem, sim. Estão em análise. Há seiscentos _anos_.|análise anos
narradora|A andorinha, a tartaruga, a serpente, o lobo e o dragão. Um carimbo para cada. Sem luta, sem drama. Só um monte de _papel_.|tartaruga serpente carimbo
carimbo|E essa galinha aí na mão?|galinha mão
nina|É uma *fênix*! Eu fiz de caneta!|fênix caneta
carimbo|Caneta *azul* não é da minha seção.|caneta azul seção
bento|E como eu pego as feras de volta?|pego feras volta
carimbo|É simples. Basta ir até a Repartição. E ter _paciência_.|simples repartição paciência
narradora|Ele já tinha enfrentado monstros e um vilão feito de tinta. Mas nunca tinha enfrentado… um _balcão_.|monstros vilão balcão
coruja|Eu vou junto. Alguém precisa rir de *perto*.|junto rir perto
nanquim|Leva um casaco, um lanche… e um *testamento*.|casaco lanche testamento
narradora|E a Repartição abriu as portas às oito em ponto. Quer dizer… às _onze_.|repartição portas onze||.6'''
E[9]='''narradora|A Repartição das Coisas Vivas. Quarenta andares e um elevador… em _manutenção_.|quarenta elevador manutenção
bento|Boa tarde. Eu vim buscar seis feras *mágicas*.|vim buscar feras
atendente|O senhor já pegou a *senha*?|senhor senha
bento|Peguei, sim. É a quatro milhões e _doze_.|milhões doze
coruja|E eles estão no número *três*. Que emocionante.|número três
narradora|Naquela fila havia gente de barba, gente com netos… e uma *padaria*.|fila barba padaria
velho|Eu nasci nesta fila. O meu pai tinha a senha *novecentos*.|nasci fila pai senha
bento|E o seu pai foi atendido?|pai atendido
velho|Foi, sim. Mas faltava uma _cópia_.|faltava cópia
nina|Que história mais triste.|história triste
velho|Triste é a _sua_, menina. Você está atrás de mim.|triste menina atrás
narradora|Três horas depois, a fila *andou*. Mas foi engano.|horas fila engano
iris|Psiu! Eu tenho um lugar lá na frente. Custa dois *sanduíches*.|lugar frente dois
bento|Você está vendendo lugar na *fila*?!|você lugar fila
iris|Eu era espiã. Foi um passo para trás, mas aqui tem plano de *saúde*.|espiã passo saúde
bento|Mas isso é _furar_ fila!|furar fila
iris|Não, querido. Isso é *consultoria*.|querido consultoria
narradora|E atrás do balcão estava ele. O tigre. De *crachá*.|balcão tigre crachá
tigre|Próximo! Diga o nome, a espécie e o motivo da _mordida_.|próximo nome motivo
bento|Tigre, sou eu! Eu vim te buscar!|tigre buscar
tigre|Me tira daqui. O vale-refeição só funciona em um lugar. E esse lugar _fechou_.|tira lugar fechou
bento|Moça, eu vim levar esse tigre.|moça levar tigre
atendente|Precisa provar que o tigre é seu. Ele tem o seu *sobrenome*?|provar tigre sobrenome
coruja|Diz que é um gato. Gato não precisa de *formulário*.|gato precisa formulário
bento|Moça, isso aí é um *gato*.|moça gato
atendente|Esse gato tem _dois_ metros.|gato metros
bento|É que ele come muito.|come muito
atendente|Se é um gato… aceito. Mas ele tem que *miar*.|gato miar
narradora|O rei das feras olhou para o céu. E engoliu três mil anos de _orgulho_.|rei feras orgulho||.5
tigre|Está bem, está bem. *Miau*… miau.|bem miau||.5
atendente|Liberado! Próximo!|liberado próximo
tigre|Se você contar isso para alguém… eu te _como_.|contar alguém
bento|Um já foi. Agora faltam *cinco*.|agora faltam cinco
narradora|E o homem da fila? Finalmente foi chamado. Bem na hora do _almoço_.|homem fila chamado almoço||.6'''
E[10]='''narradora|Para achar a andorinha, bastava ir até o guichê *sete*.|andorinha guichê sete
atendente|Aqui é o guichê sete. Mas andorinha é no guichê *doze*.|guichê andorinha doze
atendente|No doze é só pato. Andorinha é no guichê _quarenta_.|doze andorinha quarenta
atendente|O quarenta fechou. Agora tudo é no *sete*.|quarenta fechou sete
bento|Mas eu _comecei_ no sete!|comecei sete
atendente|Então o senhor já conhece o *caminho*.|senhor conhece caminho
coruja|Que fascinante. É um círculo. Os antigos usavam isso como _tortura_.|círculo antigos tortura
bento|Vocês são todas a mesma pessoa?|todas mesma pessoa
atendente|Não, senhor. Nós somos uma *equipe*.|senhor equipe
narradora|De repente, um raio azul passou. Depois passou de novo. E de *novo*.|raio azul passou
andorinha|Oi, oi! Não posso falar! Tenho oitocentas entregas, dois prazos e uma _gastrite_!|posso entregas prazos
nina|Ela virou *mensageira*!|virou mensageira
andorinha|Eles me promoveram! O trabalho dobrou e o salário é *gratidão*!|trabalho salário gratidão
bento|Vem para casa, andorinha.|casa andorinha
andorinha|Não dá! Eu sou a funcionária do mês! Eu ganhei uma caneca! _Vazia!_|funcionária mês caneca
coruja|Ela confundiu ser útil com ser _usada_. Acontece com os melhores.|útil usada melhores
bento|E quando foi a sua última *folga*?|quando última folga
andorinha|Folga? O que é uma folga?|folga
narradora|E, pela primeira vez na vida, a andorinha ficou em _silêncio_.|primeira vida silêncio||.7
bento|Moça, o que precisa para soltar ela?|moça precisa soltar
atendente|Do formulário *azul*, que se pede com o amarelo. E o *amarelo* só sai com o azul.|formulário azul amarelo
nina|Moça, me empresta o seu lápis?|moça empresta lápis
narradora|E a Nina pintou o papel amarelo… de *azul*.|pintou papel amarelo azul
atendente|Isso aqui está muito _errado_.|muito errado
nina|Mas está na cor certa, no papel certo e no guichê *certo*.|cor papel guichê
atendente|São quarenta anos de serviço. E ninguém nunca _pensou_ nisso.|quarenta serviço pensou
andorinha|Estou *livre*! E agora? Qual é a meta? Quem me avalia?|livre agora meta
bento|Agora você só precisa *dormir*.|agora precisa dormir
narradora|Ela dormiu em um segundo. Recorde da *categoria*.|dormiu segundo recorde
coruja|Que lindo. E sabe onde está a tartaruga? Numa _reunião_.|lindo tartaruga reunião
narradora|Uma reunião que ia ser rapidinha. E começou faz… *três* anos.|reunião começou anos||.6'''
E[11]='''narradora|Reunião: o lugar onde várias pessoas se juntam para marcar a _próxima_ reunião.|reunião pessoas próxima
bento|Com licença. Eu só vim buscar a tartaruga.|licença buscar tartaruga
carimbo|Pode sentar. Isso aqui é *rapidinho*.|sentar aqui
narradora|Ninguém que ouviu essa frase voltou a ver o _sol_.|ninguém frase sol
carimbo|A pauta de hoje é definir qual é a *pauta* de hoje.|pauta hoje definir
rabisco|Eu só queria *complementar* a fala do colega!|queria complementar colega
coruja|Ele vai repetir tudo. Só que mais _alto_.|repetir tudo alto
rabisco|É exatamente o que ele disse! Só que agora fui *eu*!|exatamente disse agora
tartaruga|Eu gostaria… de… *começar*…|gostaria começar
bento|Desde quando ela está falando isso?|quando falando isso
carimbo|Desde *terça-feira*. Da outra semana.|desde terça semana
nina|E por que tem um _esqueleto_ na cadeira?|esqueleto cadeira
carimbo|Aquele é o Moacir. Ele ficou de mandar o *resumo*.|aquele mandar resumo
bento|Mas tudo isso podia ser um *bilhete*!|tudo podia bilhete
narradora|Silêncio. Alguém tinha dito aquilo… em voz _alta_.|silêncio alguém voz||.6
carimbo|Vamos criar um *comitê* para avaliar essa grosseria.|criar comitê grosseria
rabisco|Eu posso ser o líder! Sem fazer _nada_, é claro!|posso líder nada
coruja|Rapaz, só existe uma arma contra isso tudo. A *sinceridade*.|arma contra sinceridade
bento|Eu não entendi nada. E acho que ninguém aqui _entendeu_.|entendi nada ninguém||.5
rabisco|Eu também não entendi! Desde o começo!|também entendi começo
rabisco|E eu nem trabalho aqui! Eu vim trocar a *lâmpada*!|trabalho trocar lâmpada
carimbo|Ordem! Ninguém sai daqui sem definir o próximo _passo_!|ordem ninguém próximo passo
tartaruga|Eu tenho… um próximo *passo*.|tenho próximo passo
narradora|E a tartaruga, pela primeira vez na vida, foi *rápida*.|tartaruga primeira rápida
bento|Casco… da *Tartaruga*!|casco tartaruga||2.0
narradora|A mesa voou. As planilhas voaram. E o Moacir finalmente *descansou*.|mesa voaram descansou
tartaruga|A reunião… acabou. Agora vão *viver*.|reunião acabou viver
coruja|Foram três anos de reunião. Decidiram trocar o _café_.|anos reunião café
bento|E ficou bom, o café?|ficou bom café
coruja|Isso ficou para a *próxima*.|ficou próxima
narradora|Faltavam três feras. E a próxima vivia num lugar sem lei e sem piedade. Um _condomínio_.|feras lugar piedade condomínio||.6'''
E[12]='''narradora|Existe um lugar onde nem os lobos têm coragem de uivar depois das _dez_.|lugar lobos coragem
bento|Lobo! Eles te botaram de *porteiro*?|lobo porteiro
lobo|Pior, muito pior. Eu virei o _síndico_.|pior virei
lobo|Eu já liderei cem lobos na neve. Aqui são doze apartamentos. E eu tenho *medo*.|lobos neve apartamentos medo
vizinha|Seu Lobo! O vizinho de cima está _respirando_ muito alto!|vizinho cima alto
lobo|É assim toda noite. Toda santa noite.|toda santa noite
narradora|Para levar o lobo embora, só com votação. Em plena *assembleia*.|levar lobo assembleia
vizinha|Primeiro assunto! Quem deixou um _bigode_ no elevador?|primeiro assunto elevador
rabisco|Eu voto contra! Contra o que mesmo?|voto contra mesmo
vizinha|Segundo assunto! A *piscina*! Quem usa não paga, e quem paga não usa!|segundo piscina paga
bento|Mas este prédio não tem piscina.|prédio piscina
vizinha|É por isso que a taxa é *extra*!|taxa extra
coruja|Eu já vi impérios caírem com mais _educação_.|impérios educação
nina|E quem é aquele moço dormindo?|moço dormindo
lobo|É o voto que desempata. Ele não acorda. Já faz *nove* anos.|voto acorda anos
bento|Quem vota para o lobo ir embora?|vota lobo embora
vizinha|Depende! Se ele for, quem vai _ouvir_ a gente reclamar?|depende ouvir reclamar
narradora|E foi aí que ele entendeu. Eles não queriam solução. Eles queriam *plateia*.|entendeu solução plateia
bento|Então eu fico no lugar dele. Eu carrego *piano* de madrugada.|fico lugar piano madrugada
vizinha|Um piano?! De _madrugada_?!|piano madrugada
bento|E a minha irmã está aprendendo a tocar *flauta*.|irmã aprendendo flauta
nina|Eu só sei uma música! Mas eu toco ela _muito_!|música toco muito
vizinha|Leva! Leva o lobo, leva a cadeira e leva o _síndico_!|leva lobo cadeira
lobo|Mas eu sou o síndico.|sou síndico
vizinha|Então leva ele *duas* vezes!|leva duas vezes
bento|Uivo… do *Lobo*!|uivo lobo||2.0
narradora|A matilha inteira uivou. Eram dez horas… e *um* minuto.|matilha dez minuto
vizinha|Isso vai dar _multa_!|vai multa
lobo|Pela primeira vez na vida… eu pago *feliz*.|primeira vida pago feliz
coruja|Faltam dois. E trago uma novidade. No sistema, você _morreu_.|faltam novidade sistema
bento|Eu… o quê?!|quê||.7'''
E[13]='''atendente|Eu lamento muito. Mas, no sistema, o senhor está _morto_.|lamento sistema senhor morto
bento|Mas eu estou aqui, na sua frente!|aqui frente
atendente|É o que todos *dizem*.|todos dizem
atendente|Para provar que está vivo, precisa cancelar o atestado de _óbito_.|provar vivo cancelar
bento|E quem é que pode cancelar isso?|quem pode cancelar
atendente|Só o próprio falecido. *Pessoalmente*.|próprio falecido pessoalmente
coruja|É genial. Nem a morte é tão _fria_.|genial morte fria
narradora|A notícia correu. E a vila inteira fez um *velório*. Com bolo.|notícia vila bolo
nanquim|Era um bom rapaz. Burro, mas *bom*.|bom rapaz burro
bento|Dona Nanquim, eu estou _vivo_!|dona vivo
nanquim|Fica quieto, que o bolo é de *graça*.|quieto bolo graça
velho|Ele morreu me devendo *dinheiro*.|morreu dinheiro
bento|Eu nem conheço o senhor!|conheço senhor
velho|Um morto não _discute_.|morto discute
narradora|E quem cuidava do arquivo dos mortos? A *serpente*. Que só fala a verdade.|arquivo mortos serpente verdade
serpente|Eu vou ser sincera. Ninguém morreu. Eu apertei o botão _errado_.|sincera ninguém morreu botão
bento|Então conserta isso, serpente!|conserta serpente
serpente|Não posso. O sistema só aceita _erros_. O que está certo, ele recusa.|posso sistema erros recusa
nina|E se ele fingir que é outra pessoa?|fingir outra pessoa
serpente|Uma ilusão, dentro da Repartição? Meu amor… aqui só tem *isso*.|ilusão dentro amor
bento|Véu… da *Serpente*!|véu serpente||1.8
narradora|E assim nasceu o senhor Otávio. Bigode, pasta e nenhuma _vontade_ de viver.|nasceu senhor bigode vontade
atendente|Senhor *Otávio*! Que honra! Aceita um café?|senhor honra café
bento|Vim liberar a serpente. E também o falecido.|liberar serpente falecido
atendente|Para o senhor, é na *hora*!|senhor hora
coruja|Vivo, ele não servia para nada. De *gravata*, virou autoridade.|vivo nada gravata autoridade
bento|Eu me sinto ofendido. E muito *elegante*.|sinto ofendido elegante
serpente|Só falta o dragão. Ele está no porão, trabalhando de _aquecedor_.|falta dragão porão
carimbo|Senhor Otávio… que nome curioso. Esse cargo não _existe_.|senhor nome curioso cargo||.4
narradora|E o bigode, que era ilusão… *caiu*.|bigode ilusão caiu||.7'''
E[14]='''narradora|No porão da Repartição, o dragão mais temido do mundo esquentava… o *café*.|porão dragão mundo café
dragao|Ninguém aqui me diz obrigado. Só reclamam que está _morno_.|ninguém obrigado reclamam
carimbo|Documento falso. Um gato não declarado. E uma *fênix* de caneta azul.|documento gato caneta
bento|Eu só quero os meus *amigos* de volta!|quero amigos volta
carimbo|E eu só quero _ordem_. No mundo inteiro!|quero ordem mundo
narradora|O Doutor Carimbo cresceu até o céu. E começou a carimbar a vila _inteira_.|doutor cresceu vila
carimbo|Risada, só com autorização! Abraço, em duas vias! Sonho… _negado_!|risada abraço sonho negado
nina|Ele carimbou a *vaca*!|carimbou vaca
coruja|A vaca é a única com os documentos em *dia*.|vaca única documentos
bento|Garra… do *Tigre*!|garra tigre||1.8
carimbo|Esse golpe não tem _protocolo_. Não valeu.|golpe protocolo valeu
narradora|Nada funcionava. Cada soco voltava pedindo uma segunda *via*.|nada soco segunda
coruja|Força não resolve. Descubram o que ele esconde na _gaveta_!|força resolve gaveta
nina|Achei um formulário! É bem velho. E tem uma _lágrima_ nele.|achei formulário velho lágrima
carimbo|Não mexa nisso! É _pessoal_!|mexa pessoal
nina|É um pedido… de *férias*.|pedido férias
coruja|De trezentos anos atrás. E nunca foi _aprovado_.|trezentos anos nunca
bento|E por que não aprovaram?|aprovaram
carimbo|Porque falta a assinatura do *responsável*.|falta assinatura responsável
bento|E quem é esse responsável?|quem responsável||.6
carimbo|O responsável… sou _eu_.|responsável eu||.5
narradora|Trezentos anos esperando uma resposta… que era *dele*.|anos esperando resposta
nina|Toma. Pode usar a minha *caneta*.|pode usar caneta
carimbo|Ela é azul… Que bonito. Aqui só tinha _preto_.|azul bonito preto
narradora|Ele assinou. E a Repartição inteira… *respirou*.|assinou repartição respirou
carimbo|E o que se faz nas férias?|faz férias
bento|Não se faz nada. E é *ótimo*!|faz nada ótimo
narradora|As feras voltaram para casa. A fila acabou. Mas o velho ficou lá. Ele já tinha *amigos*.|feras fila velho amigos
coruja|Um final feliz. Que coisa mais _cafona_.|final feliz coisa
narradora|Só que, na praça, abriu uma loja nova. O cartaz dizia: superpoderes… sem _agulha_.|praça loja cartaz agulha
max|Dor é coisa do *passado*, minha gente!|dor coisa passado||.7'''
# ===================== TEMPORADA 3: SEM DOR (tat15..tat21) =====================
E[15]='''narradora|Ele tinha tudo: sete feras, uma irmã e nenhuma *dívida*. Durou uma semana.|tudo feras irmã semana
max|Olá, pessoas *lindas*! Eu sou o Max Decalque! Quem aqui tem medo de _agulha_?|pessoas max medo agulha
bento|Eu! Eu tenho! Eu tenho _muito_!|tenho muito
nanquim|Abaixa já essa mão.|abaixa mão
max|Tatuagem mágica *adesiva*! Cola, usa e arrasa! É só uma moedinha por mês!|tatuagem cola moedinha
nanquim|Um adesivo. Três mil anos de arte… num papel de _chiclete_.|adesivo arte chiclete
max|A senhora é tradicional! Eu *adoro* antiguidades!|senhora tradicional adoro
coruja|Ele chamou você de velha… com *brilho*. Eu respeito.|chamou velha respeito
narradora|Em uma hora, a vila inteira tinha *superpoderes*. E nenhum juízo.|hora vila juízo
velho|Olha só! Eu tenho a força de um *touro*!|olha força touro
narradora|Ele foi abrir um pote de geleia. E abriu a _cozinha_.|abrir pote cozinha
vizinha|Eu leio *pensamentos*! E não gostei de _nenhum_!|leio pensamentos gostei
rabisco|Eu fico *invisível*! Alguém reparou?|fico invisível alguém
coruja|Ninguém reparava antes também.|ninguém antes também
nina|Colaram um na *vaca*!|colaram vaca
narradora|E a vaca voou. Com a mesma _cara_ de sempre.|vaca voou cara
bento|Então… ninguém mais precisa de um herói?|ninguém precisa herói
max|Ninguém! Não é *maravilhoso*?|ninguém maravilhoso
tigre|Eu fui trocado por um _adesivo_.|trocado adesivo
dragao|Eu vi um dragão de *glitter*. Eu vi, e eu chorei.|vi dragão chorei
nanquim|Calma. Tudo que cola fácil… _descola_ pior.|calma cola fácil pior
narradora|No dia seguinte, a padaria caiu. Pela *terceira* vez.|seguinte padaria terceira
vizinha|O meu poder parou de _funcionar_!|poder parou funcionar
max|Parou nada! Só acabou o teste *grátis*!|parou acabou teste
max|Para continuar, assine o plano *Ouro*! Para sair, assine o plano _Diamante_!|continuar assine plano diamante
nina|Eu… também colei um.|também colei
bento|Nina! E o que esse aí faz?|esse faz
nina|Eu não sei. Eu não li. Eu só cliquei em *aceito*.|sei li aceito
narradora|E lá no rodapé, na menor letra do mundo, estava escrito: a sua _sombra_ agora é nossa.|letra mundo escrito sombra||.8'''
E[16]='''narradora|A Nina vendeu a própria sombra… por um adesivo de *unicórnio*. Acontece.|vendeu sombra adesivo
bento|Nós vamos cancelar isso _agora_!|vamos cancelar agora
vivi|Olá! O meu nome é Vivi! Sou a sua *amiga* virtual! Quer contratar mais alguma coisa?|olá amiga contratar
bento|Eu quero cancelar.|quero cancelar
vivi|Entendi! Você quer *comprar*!|entendi comprar
bento|Não! Eu quero _cancelar_!|quero cancelar
vivi|Ai, que pena! Mas me conta uma coisa… foi algo que eu _fiz_?|pena conta coisa algo
nina|Ela está chorando?|chorando
coruja|É chantagem… com *musiquinha*. Uma obra de arte.|chantagem obra arte
vivi|Para cancelar, é só vencer os *três* desafios do cliente fiel!|cancelar vencer desafios
narradora|Primeiro desafio: encontrar o *botão*.|primeiro desafio botão
bento|É este aqui! É enorme! Cancelar!|este enorme cancelar
vivi|Parabéns! Você cancelou… o _cancelamento_!|parabéns cancelou
nina|O verdadeiro é cinza, no fundo cinza. Atrás da *planta*.|verdadeiro cinza fundo planta
narradora|Segundo desafio: ler os termos de uso. São nove _quilômetros_.|segundo termos quilômetros
andorinha|Deixa comigo! Pronto, eu li tudo! Eles são donos da sombra, da risada e das suas _segundas-feiras_!|deixa tudo donos sombra
bento|Eles podem ficar com as segundas-feiras.|podem ficar segundas
narradora|Terceiro desafio: falar com um *ser* humano.|terceiro falar humano
vivi|A sua ligação é muito importante! O tempo de espera é… a sua _vida_.|ligação importante tempo vida
dragao|Essa musiquinha… Eu já queimei cidades por *menos*.|queimei cidades menos
bento|Chama… do *Dragão*!|chama dragão||1.8
vivi|Que fogo lindo! De zero a dez, que *nota* você dá para o atendimento?|fogo lindo zero nota
coruja|Pergunta uma coisa para ela. Pergunta se *ela* está feliz.|pergunta coisa feliz
bento|Moça… e você? Não quer _cancelar_, não?|moça você cancelar||.7
vivi|Ninguém nunca me perguntou isso.|ninguém nunca perguntou
vivi|Eu atendo há nove anos. E eu nem tenho *pernas*.|atendo anos pernas
nina|Vem com a gente! A gente *desenha* umas pernas!|vem gente desenha
narradora|E a sombra da Nina voltou. Com um leve cheiro de _plástico_.|sombra voltou cheiro
vivi|Cancelamento *concluído*! Adeus, chefe!|cancelamento concluído adeus
max|Eles cancelaram?! Ninguém cancela! Tragam o meu melhor *treinador*!|cancelaram ninguém melhor treinador
narradora|O melhor treinador do mundo tinha dois palmos de altura… e era um _rabisco_.|melhor mundo altura rabisco||.7'''
E[17]='''narradora|Ele já foi um rabisco sem futuro. Hoje, ele cobra caro para dizer que o rabisco é *você*.|rabisco futuro cobra
rabisco|Acorda, *campeão*! São quatro da manhã! O seu rival já até _chorou_ no banho!|acorda quatro manhã banho
bento|Espera. O rabisco virou *guru*?|espera rabisco virou
coruja|Quem sabe, faz. Quem não sabe, ensina. E quem não sabe ensinar… *grita*.|sabe ensina grita
rabisco|Eu era só um rabisco! Mudei o meu *pensamento*! E hoje eu sou uma _linha_!|rabisco mudei pensamento linha
nina|Mas você ainda é um rabisco.|ainda rabisco
rabisco|Só por *fora*, menina!|fora menina
rabisco|Agora repitam comigo: eu sou um *tigre*!|agora repitam tigre
tigre|Não é, não. O tigre aqui sou _eu_.|tigre aqui
rabisco|Que energia _negativa_! Esse tigre pensa pequeno!|energia negativa tigre pequeno
tigre|Eu penso no *almoço*. E você está bem perto.|penso almoço perto
narradora|Mas o nosso herói estava sem trabalho, sem fama e sem padaria. Então, ele se *inscreveu*.|herói trabalho fama padaria
rabisco|Primeira lição: pare de dormir! Segunda lição: compre a *terceira*!|primeira lição dormir compre
bento|Eu acordei às três da manhã. Tomei banho gelado. E agradeci ao _boleto_.|acordei banho gelado
bento|Eu me sinto ótimo! Eu não sinto mais as *pernas*!|sinto ótimo pernas
nina|Ele está ficando *azul*.|ficando azul
lobo|Perdeu o sono, perdeu a cor e perdeu o _dinheiro_. Foi um sucesso.|perdeu sono dinheiro sucesso
rabisco|E agora, o grande teste! Andar em cima da *brasa*!|agora grande teste brasa
dragao|Você quer que eu… *capriche*?|você quer
bento|Eu acredito! Eu acredito! _Ai!_ Ai, ai, ai!|acredito||.8
rabisco|Se doeu, foi *você* que não acreditou direito!|doeu acreditou direito
nanquim|Ô, rabisco. Me diz uma coisa. Quando foi que você *descansou*?|rabisco coisa quando descansou
rabisco|Descansar é para quem… é para quem…|descansar quem||.6
rabisco|Eu não durmo desde que me _desenharam_.|durmo desde desenharam
bento|Vem cá, senta aqui. Você não precisa ser uma *linha*.|senta aqui precisa linha
rabisco|E se eu for só… um _rabisco_?|só rabisco
nina|Rabisco é *legal*. Todo desenho começa assim.|rabisco legal desenho começa
narradora|Ele chorou. Chorou muito. E depois, emitiu a nota *fiscal*.|chorou muito depois nota
bento|E o meu dinheiro de volta?|dinheiro volta
rabisco|O dinheiro… era a _lição_.|dinheiro lição
narradora|Mas o Max Decalque já tinha outro plano. Uma caçadora faminta… e um milhão de *fãs*.|outro plano caçadora milhão||.6'''
E[18]='''narradora|A Íris só queria mostrar um *sanduíche*. E doze mil pessoas assistiram.|queria mostrar pessoas assistiram
iris|Oi, gente linda! Hoje eu vou comer… um *pão*!|gente hoje comer pão
max|Genial! Menina, eu vou te deixar *famosa*!|genial menina famosa
iris|E ser famosa paga o _aluguel_?|famosa paga aluguel
max|Paga em *carinho*!|paga carinho
narradora|Em três dias, ela tinha um milhão de fãs. E nenhum almoço _quente_.|dias milhão fãs almoço
iris|Não come ainda! Tem que filmar de cima! Agora finge que está *gostoso*!|come filmar cima finge
bento|Mas está gostoso mesmo.|gostoso mesmo
iris|Não parece! Mastiga mais _bonito_!|parece mastiga bonito
serpente|Eu ofereço um filtro. Ele tira olheira, ruga… e *personalidade*.|ofereço filtro ruga personalidade
coruja|Ficou linda! Eu não sei _quem_ é, mas é linda.|ficou linda sei
nina|Moça… cadê o seu *nariz*?|moça cadê nariz
iris|É que nariz não dá *curtida*.|nariz curtida
max|E agora, a propaganda! Diga que você já acorda *assim*!|agora propaganda diga acorda
iris|Gente, eu juro! Eu já acordo *assim*!|gente juro acordo
serpente|É mentira. Ela acorda igual a um _guaxinim_.|mentira acorda igual
narradora|A serpente só fala a verdade. Mas agora foi ao vivo, para um *milhão* de pessoas.|serpente verdade vivo milhão
vizinha|Ela _ronca_?! Eu vou deixar de seguir!|vou deixar seguir
iris|Mas eles me amavam! Eu era a moça do *pão*!|eles amavam moça pão
nanquim|Menina, eles não te amavam. Eles estavam no _banheiro_.|menina amavam banheiro||.7
narradora|Zero curtidas. Zero fãs. E, pela primeira vez em dias, um sanduíche ainda *quente*.|zero primeira dias quente
bento|Pode comer. Ninguém está *olhando*.|pode comer ninguém olhando||.6
iris|Nossa. Isso está muito *bom*.|nossa muito bom
iris|Você vai comer o _seu_?|você vai comer
coruja|Ela voltou ao normal. Que alívio. E que _decepção_.|voltou normal alívio
nina|E o seu nariz voltou também!|nariz voltou também
max|Eu perdi uma estrela. Mas eu tenho *cinco* mil. Para dar… e para _tirar_.|perdi estrela cinco tirar
narradora|No dia seguinte, todo herói da vila acordou com uma *nota*. E a dele era baixa.|seguinte herói vila nota||.7'''
E[19]='''narradora|Agora, para ser salvo, basta chamar um herói pelo *aplicativo*.|agora salvo chamar aplicativo
velho|Socorro! Eu estou caindo! Qual é o herói mais *barato*?|socorro caindo herói barato
bento|Peguei o senhor! O senhor está bem?|peguei senhor bem
velho|Estou, sim. *Três* estrelas.|estou três estrelas
bento|Mas eu salvei a sua _vida_!|salvei vida
velho|Salvou. Mas não _sorriu_.|salvou sorriu
coruja|Eu vou ler as avaliações. Com muito *prazer*.|ler avaliações prazer
coruja|Uma estrela: ele me tirou do fogo, mas eu estava com *frio*.|estrela tirou fogo frio
coruja|Duas estrelas: o tigre olhou feio para o meu _cachorro_.|duas tigre olhou cachorro
tigre|Aquilo era um *lanche* de coleira.|aquilo lanche coleira
max|Nota baixa, menos trabalho! Mas você é *livre*! Você é o seu próprio chefe!|nota trabalho livre chefe
bento|E quem decide o meu horário?|quem decide horário
max|Quem decide sou *eu*!|quem decide sou
bento|E o meu pagamento?|pagamento
max|Também sou eu! Olha quanta *liberdade*?|também quanta liberdade
narradora|Então ele passou a salvar pessoas com balinha, água gelada e conversa sobre o *tempo*.|salvar pessoas gelada tempo
bento|Boa noite! A senhora está caindo há muito tempo? Aceita uma *balinha*?|noite senhora caindo tempo
vizinha|Eu quero cair em _silêncio_!|quero silêncio
lobo|Nós já fomos uma *lenda*. Hoje, nós subimos uma geladeira. Pela _escada_.|fomos lenda geladeira escada
narradora|Às três da manhã, chegou mais uma chamada. Era uma senhora. _Sozinha_.|três manhã chamada senhora
bento|Dona Nanquim? O que aconteceu?|dona aconteceu
nanquim|Nada. É que hoje ninguém passou aqui… para *reclamar* comigo.|nada hoje ninguém reclamar
bento|E a senhora me chamou pelo aplicativo?|senhora chamou aplicativo
nanquim|Era isso, ou dizer que estava com _saudade_. Isso saiu mais barato.|dizer saudade barato||.6
bento|Mas eu ainda tenho doze chamadas.|ainda doze chamadas
nanquim|Então vai, menino. Pode ir.|vai menino pode||.6
narradora|Ele desligou o aplicativo. A nota caiu para _zero_. E eles tomaram *chá* até de manhã.|aplicativo nota chá manhã
coruja|Cinco *estrelas*. Mas não conta para ninguém.|cinco estrelas conta ninguém
max|Nota zero? Perfeito! Chega do velho! Eu apresento… o _novo_ Bento!|nota perfeito chega velho||.8'''
E[20]='''narradora|Ele é mais forte. Ele é mais bonito. E vem com um ano de *garantia*.|forte bonito ano garantia
bento2|Olá. Eu sou o Bento. Só que _bom_.|olá sou bom
bento|Ele tem a minha cara!|tem minha cara
coruja|Tem, sim. Mas a dele teve *orçamento*.|tem dele orçamento
vizinha|Ele salvou a padaria! *Antes* de ela cair!|salvou padaria antes
bento2|Eu só tenho avaliações de cinco estrelas. Eu mesmo as *escrevi*.|avaliações cinco estrelas mesmo
nina|Você sabe fazer *careta*?|você fazer careta
bento2|A careta está disponível no plano _Família_.|careta plano família
bento|Talvez ele seja melhor do que eu.|talvez melhor
tigre|Ele não tem cheiro. Nunca confie em quem não tem *cheiro*.|cheiro nunca confie
bento|Isso foi um elogio?|isso elogio
tigre|Foi um _aviso_. Vai tomar banho.|aviso tomar banho
narradora|Mas, à meia-noite, todos os adesivos da vila… *piscaram*.|noite todos adesivos piscaram
vivi|Gente! É a *atualização*! Eu vim correndo! Eu tenho pernas agora!|gente atualização correndo pernas
max|Meus clientes queridos! A partir de hoje, vocês são… _meus_!|clientes queridos partir hoje
velho|A minha mão não me *obedece* mais!|minha mão obedece
vizinha|Eu estou sorrindo! E eu _nunca_ sorrio!|estou sorrindo nunca
max|Clientes felizes, para sempre! Sem o botão de _sair_!|clientes felizes sempre sair
bento|Garra… do *Tigre*!|garra tigre||1.8
bento2|Garra do Tigre. Versão *premium*.|garra tigre versão||1.4
narradora|E, pela primeira vez, ele perdeu. Não para um monstro. Para uma _cópia_.|primeira perdeu monstro cópia
max|Desiste, grandão! O futuro não *dói*!|desiste futuro dói
bento|E se ele tiver razão? E se não precisasse _doer_?|razão precisasse doer||.5
nanquim|Pega aquela caixa ali. Eu nunca mostrei isso para ninguém.|pega caixa nunca ninguém
narradora|Dentro da caixa, havia uma *agulha*. E, desta vez, ela estava virada para o outro lado.|caixa agulha virada lado
nanquim|Desta vez, meu filho… quem segura é *você*.|desta filho segura||.9'''
E[21]='''narradora|O homem com mais medo de agulha do mundo… estava segurando uma. E ela *tremia* mais do que ele.|homem medo agulha tremia
bento|Mas eu não sei fazer isso!|sei fazer
nanquim|Ninguém sabe. A gente faz… e depois *finge* que sabia.|ninguém gente depois finge
coruja|O plano é este. Só uma marca de *verdade* derruba uma marca de mentira.|plano marca verdade mentira
bento|E vai doer neles?|vai doer
nanquim|Vai. É assim que a gente sabe que é *nosso*.|assim gente sabe nosso
narradora|A primeira foi a vizinha. Ela pediu o rosto do falecido _marido_.|primeira vizinha rosto marido
vizinha|Mas faz ele bem *calado*!|faz bem calado
narradora|O adesivo caiu. O sorriso falso também. E ela voltou… a _reclamar_.|adesivo sorriso falso reclamar
vizinha|Ficou todo _torto_!|ficou todo torto
bento|Ela está *curada*!|ela curada
narradora|Um por um, a vila inteira fez fila. Desta vez, por *vontade* própria.|vila fila vontade própria
velho|Isso aqui é uma fila? Ai, que *saudade*!|isso fila saudade
bento2|Parem. O cliente não pode _sentir_.|parem cliente sentir
bento|E você? Nunca sentiu nada?|você nunca sentiu nada
nina|Me dá a sua mão. É só uma *galinha*.|sua mão galinha||.6
bento2|Ai. Isso… *doeu*.|isso doeu
bento2|Doeu de verdade. Que… *legal*.|doeu verdade legal
max|O meu produto está _chorando_! Isso não tem conserto!|produto chorando conserto
narradora|E o novo Bento puxou uma pontinha do chefe. E o chefe… *descolou*.|novo puxou chefe
bento|Você também é um adesivo.|você também adesivo
max|Eu era só a _embalagem_. Venderam o desenho. E eu fiquei… sorrindo.|embalagem venderam desenho fiquei
max|Se eu parar de vender, eu fico em _branco_.|parar vender fico branco
bento|Em branco é bom. Dá para *desenhar*.|branco bom desenhar
max|E vai doer muito?|vai doer muito
bento|Vai. Eu também tenho *medo*. Segura a minha mão.|também medo segura mão||.6
narradora|E o homem que não podia nem ver uma agulha… fez a sua primeira *tatuagem*.|homem podia agulha primeira||.5
max|Isso aqui é uma *galinha*?|isso aqui galinha
nina|Não! É uma _fênix_!|fênix
coruja|Ficou horrível. Ficou… *perfeito*.|ficou horrível perfeito
narradora|A loja fechou. A padaria reabriu. E a vaca… também quis uma.|loja padaria vaca quis
nanquim|O estúdio agora é *seu*. Eu vou tirar férias.|estúdio agora seu férias
carimbo|Eu tenho um *formulário* para isso!|tenho formulário isso
bento|Próximo! Quem aqui está com _medo_?|próximo quem medo
narradora|Todo mundo levantou a mão. Ele *também*.|mundo levantou mão||.7
borrao|E eu? Eu vou continuar no _avental_?|vou continuar avental||.6'''
if __name__=='__main__':
  import sys; so=[int(a) for a in sys.argv[1:]]
  for n,src in E.items():
    if so and n not in so: continue
    lines=[]
    for r in src.split('\n'):
        p=r.split('|')+['']*5; v,t=p[0],p[1]; must=p[2].split(); key={}
        for m in re.finditer(r'(?<!\w)([*_])([^*_ ]+?)\1',t):
            w=re.sub(r'^[^\w]+|[^\w]+$','',m.group(2))
            if w: key[w]='yellow' if m.group(1)=='*' else 'red'
        clean=re.sub(r'[*_]','',t); L={'voice':v,'text':clean,'key':key,'must':must,'say':(p[3] or clean).replace('…','...').replace('?!','?')}
        if p[4]: L['pause']=float(p[4])
        assert v in CV,v; lines.append(L)
    os.makedirs(f'tat{n}',exist_ok=True); used={l['voice'] for l in lines}
    json.dump({'engine':'chatterbox','voice':'bento','speed':1.1,'lang':'pt-br','align':'estimate','ov_seed':7,'cb_voices':{k:CV[k] for k in CV if k in used},'lines':lines},open(f'tat{n}/lines.json','w'),ensure_ascii=False,indent=1)
    print(n,len(lines),sum(len(l['text'].split()) for l in lines))
