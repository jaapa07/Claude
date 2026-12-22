# roda de dentro de story/heroi: gera tat1..tat7/lines.json
import json, os, re
V={'bento':('ref/voz2.wav',.96,.65),'nina':(None,1.24,.75),'nanquim':(None,.82,.7),'narradora':(None,.92,.5),'iris':(None,1.06,.6),
'borrao':('ref/voz1.wav',.78,.55),'rabisco':('ref/voz1.wav',1.36,.7),'rabiscao':('ref/voz2.wav',.66,.6),'tigre':('ref/voz2.wav',.78,.85),
'andorinha':('ref/voz1.wav',1.3,.9),'tartaruga':('ref/voz1.wav',.7,.35),'serpente':(None,.76,.4),'lobo':('ref/voz1.wav',.86,.5),'dragao':('ref/voz2.wav',.68,.7),'galinha':(None,1.4,.8)}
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
if __name__=='__main__':
  for n,src in E.items():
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
