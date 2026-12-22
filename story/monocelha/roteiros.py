import json, os, re
V={'teo':('ref/voz1.wav',1.2,.7),'celso':('ref/voz2.wav',.86,.85),'lia':(None,1.14,.7),'breno':('ref/voz2.wav',1.2,.7),'vo':(None,.84,.8),
'narradora':(None,.92,.5),'liso':('ref/voz1.wav',.84,.4),'pinca':(None,.98,.65),'soldado':('ref/voz1.wav',1.36,.5),'cera':('ref/voz2.wav',.7,.6),
'arvore':('ref/voz1.wav',.72,.4),'fotografo':('ref/voz1.wav',1.1,.7),'aldeao':('ref/voz1.wav',1.28,.9),'juiz':('ref/voz1.wav',1.05,.9),'navalha':('ref/voz2.wav',.98,.5),'espelho':(None,.78,.35),'fio':('ref/voz2.wav',1.5,.85),
'turma':(None,1.24,.8)}
CV={k:{'ref':r,'pitch':p,'ex':e} for k,(r,p,e) in V.items()}
# voice | text (*key* = highlighted, _key_ = red) | must words | say (optional)
E={}
# respiro (s) depois das falas com golpe/piada
PAUSE={1: {10: 0.5, 21: 1.6}, 2: {11: 0.6, 12: 0.6, 13: 0.6, 16: 1.2, 26: 1.6}, 3: {8: 0.7, 19: 0.5, 26: 1.3, 29: 1.7}, 4: {5: 0.5, 13: 0.5, 18: 0.3, 25: 1.5}, 5: {3: 0.3, 7: 1.0, 8: 0.5, 13: 1.0, 21: 1.8}, 6: {2: 0.7, 10: 0.3, 22: 0.6, 23: 1.6}, 7: {11: 0.7, 12: 0.7, 13: 0.7, 14: 0.5, 20: 0.4, 23: 0.9, 25: 1.9, 32: 0.6, 37: 0.6}}
E[1]='''narradora|Esta é a história do *maior* *guerreiro* de todos os tempos.|guerreiro
narradora|É esse aí. O do _pão_ _de_ _queijo_.|queijo
breno|Olha lá, gente! Um _urubu_ pousou na testa dele!|testa
teo|É uma sobrancelha, Breno.|sobrancelha
breno|_UMA!_ Isso! Ele mesmo confessou!|confessou|Uma! Isso! Ele mesmo confessou!
lia|Não liga, Téo. Eu acho que ela tem *personalidade*.|personalidade
teo|Lia, ontem uma _formiga_ se perdeu nela.|formiga
narradora|E amanhã era o dia mais temido do ano. A _foto_ da turma.|foto turma
breno|Vão precisar de uma câmera *panorâmica*!|câmera
narradora|Naquela noite, no banheiro, Téo tomou uma decisão.|banheiro decisão
teo|Desculpa, amiga. É só um _puxãozinho_.|desculpa
celso|Se encostar essa _pinça_ em mim, eu GRITO!|encostar grito|Se encostar essa pinça em mim, eu grito!
teo|A minha sobrancelha… _falou_.|falou
celso|Falei! E tenho *doze* *anos* de reclamação acumulada!|reclamação
celso|Eu sou *Celso*! Guerreiro ancestral! Terror dos mil exércitos!|guerreiro exércitos
teo|Você é _pelo_.|você
celso|Pelo com *HISTÓRIA*!|história|Pelo com história!
soldado|Alvo localizado. Uma sobrancelha. _Raspar_.|alvo sobrancelha
teo|Por que tem um _careca_ saindo do meu espelho?!|careca espelho
celso|É um Soldado _Liso_! Rápido, garoto! Franze a testa!|soldado testa
teo|Esse é o plano?! Fazer _careta_?!|plano careta
celso|FRANZE A *TESTA*!|testa|Franze a testa!
narradora|E foi assim que um menino destruiu um banheiro inteiro… com a *cara*.|banheiro cara
teo|Fui *eu* que fiz isso?!|fiz
celso|NÓS fizemos. Você só entrou com a *testa*.|fizemos testa|Nós fizemos. Você só entrou com a testa.
vo|Téo! Se quebrou a _pia_, vai lavar louça no tanque!|quebrou tanque
teo|Foi só um _espirro_, vó!|espirro
lia|Téo, eu vim devolver o caderno e… tem um _buraco_ no seu espelho.|caderno buraco
breno|E eu vim tirar foto da sua cara e… o que é _isso_?!|foto cara
celso|O *portal*! Segurem em alguma coisa!|portal
breno|Tá me puxando! Mãe! _MÃE!_|puxando|Tá me puxando! Mãe! Mãe!
narradora|Três crianças. Um espelho. E uma *sobrancelha*.|crianças espelho
celso|Bem-vindos… ao *Reino* *de* *Fronte*!|reino
teo|Celso… por que tem uma estátua gigante da minha _avó_?|estátua avó'''
E[2]='''teo|É a minha avó. De espada. Montada num *leão*.|espada leão
celso|*Zuza*, a Implacável! A maior guerreira deste reino!|guerreira reino
teo|Ela faz _crochê_!|crochê
celso|Com *ódio*, aposto.|aposto
narradora|No Reino de Fronte, a força mora nas *sobrancelhas*. Quanto mais pelo, mais *poder*.|força poder
breno|Então aqui ele é, tipo… _importante_?|importante
aldeao|É ELE! A *Monocelha* *Sagrada*! De joelhos, povo!|joelhos|É ele! A monocelha sagrada! De joelhos, povo!
teo|Gente, levanta. Que _vergonha_.|vergonha
lia|Aproveita, Téo! Pede um *lanche*!|lanche
breno|Eu comi aquele _pastel_ estragado e tô sonhando.|pastel sonhando
celso|Atenção, recruta! Primeira lição! Cada careta é um *golpe*!|careta golpe
celso|*Franzida!* Onda de choque!|onda choque
celso|*Levantada!* Você voa!|voa
celso|*Desconfiada!* Escudo!|escudo
teo|E se eu _espirrar_?|espirrar
celso|Nunca. Espirre. Comigo _armado_.|nunca armado
narradora|Três minutos depois… ele _espirrou_.|minutos
breno|Tinha uma _montanha_ ali.|montanha
teo|É. *Tinha*.|tinha
pinca|Que gracinha. O recreio _acabou_.|recreio acabou
celso|Capitã _Pinça_! A mão direita do Imperador Liso!|capitã imperador
pinca|O Imperador quer um mundo _liso_. Sem pelo. Sem diferença. Todo mundo igualzinho.|mundo diferença
lia|Que mundo mais _sem_ _graça_!|graça
pinca|Exército! _Depilem_ todos!|exército todos
teo|Celso… eles são uns *duzentos*.|celso
celso|Coitados. Deviam ter trazido *mais*.|coitados mais
teo|Fran… *ZIDA!*||Franzida!
breno|Ele derrubou todo mundo! Com a *CARA*!|derrubou cara|Ele derrubou todo mundo! Com a cara!
pinca|Muito bem. Mas eu vou levar uma _lembrancinha_.|levar
breno|Por que _eu_?! Eu nem gosto dele!|gosto
teo|Ela levou o _Breno_.|levou
lia|A gente… precisa mesmo *buscar*?|precisa buscar
teo|*Precisa*.|precisa
lia|Téo, ele te chamou de _urubu_.|chamou
teo|Eu sei. Mas ninguém merece ficar *sozinho* num lugar desses.|ninguém sozinho
celso|Garoto… que bonito. Eu me *arrepiei*. Literalmente.|bonito literalmente
narradora|E, no castelo, alguém também sentiu um _arrepio_.|castelo arrepio
liso|*Celso*. Então você voltou.|voltou'''
E[3]='''narradora|Para chegar ao castelo, era preciso atravessar a *Floresta* *dos* *Bigodes*.|castelo floresta
lia|Por que as árvores têm _bigode_?|árvores bigode
celso|E por que as de vocês *não* têm? Que mundo triste.|vocês triste
teo|Aquela ali _piscou_ pra mim.|piscou
arvore|Boa tarde, jovens. Quem passa… paga com uma *piada*.|tarde piada
teo|Eu sei uma! O que o *pente* falou pro _careca_?|pente careca
arvore|Não sei. O quê?|sei
teo|Nada. Eles nunca se *conheceram*.|nunca conheceram
arvore|_Péssima_. Pode passar.|passar
lia|*Rá, rá, rá, rá, rá!* Ai, minha barriga!|barriga|Rá, rá, rá, rá, rá! Ai, minha barriga!
celso|Que som foi esse?! As _folhas_ caíram!|som folhas
lia|É a minha risada. Na escola falam que parece uma _porca_ engasgada.|risada escola
teo|Eu *gosto* dela.|gosto
celso|Silêncio. Sentem esse cheiro? _Cera_ _quente_.|silêncio quente
cera|Eu sou o _Cera_. Eu grudo. Eu puxo. Eu arranco.|sou arranco
teo|Que nojo! Ele tá _pingando_!|nojo
celso|Minha única fraqueza! Recuar! _RECUAR!_|fraqueza recuar|Minha única fraqueza! Recuar! Recuar!
teo|Você não era o terror dos mil *exércitos*?!|terror exércitos
celso|Exércitos! Não _depilação_!|exércitos
teo|*Franzida!* Ih… a onda _grudou_ nele!|onda grudou
cera|Vai doer só um pouquinho. Pra _sempre_.|doer sempre
teo|Eu não consigo mexer a testa! Lia, _corre_!|testa corre
lia|Eu *não* vou te deixar aqui!|deixar
teo|Então escuta! O que a _cera_ falou pro *pelo*?|falou
lia|Agora?! Tá bom! O quê?|agora
teo|Não é você. _Sou_ _eu_ que sou muito *grudenta*.|sou grudenta
lia|*RÁ, RÁ, RÁ, RÁ, RÁ, RÁ!*||Rá, rá, rá, rá, rá, rá!
celso|A cera tá *rachando*! É a lendária *Gargalhada* *Sísmica*!|rachando gargalhada
cera|Para! Faz _cócegas_! Eu tô trincando!|cócegas
teo|Levan… *TADA!*||Levantada!
narradora|E o monstro virou um lindo conjunto de quatrocentas _velas_ perfumadas.|monstro velas
lia|A minha risada… *salvou* a gente?|risada salvou
celso|Menina, neste reino você seria *rainha*.|menina rainha
teo|Porca engasgada, *um*. Monstro, _zero_.|porca monstro
arvore|O amigo de vocês está no castelo. Gritando. Há _seis_ _horas_.|amigo castelo
breno|EU QUERO A MINHA _MÃE_!|quero mãe|Eu quero a minha mãe!
narradora|Mas, quando ninguém olhava, Breno tocou na própria testa… e sentiu um _pelinho_ crescendo.|testa crescendo'''
E[4]='''narradora|Prisão do Castelo Liso. Nenhum _pelo_ entra… e nenhum _pelo_ sai.|prisão castelo
breno|Moça, por favor. Me empresta uma _pinça_. É urgente!|favor urgente
pinca|Que estranho. Nenhum prisioneiro pede _isso_.|estranho prisioneiro
breno|É que eu tenho… *alergia*! A pelo!|alergia
pinca|Vira pra _luz_.|luz
narradora|E lá estava. Bem no meio das duas sobrancelhas. O _fio_ _proibido_.|meio proibido
pinca|Ora, ora. Um monocelha… _disfarçado_.|ora
teo|Larga ele! …*Breno*?|larga
lia|Breno do céu. Isso aí é o que eu tô _pensando_?|céu pensando
breno|Não olha! Não olha pra _mim_!|olha
breno|Eu arranco toda manhã. Desde os *sete* *anos*.|arranco manhã
teo|Então por que você _ria_ de mim?|ria mim
breno|Porque enquanto riam de você… ninguém olhava pra _mim_.|enquanto ninguém
narradora|Todo mundo ficou em silêncio. Até o Celso. Por *três* segundos.|silêncio segundos
celso|Eu tenho _MUITA_ coisa pra falar pra esse garoto!|coisa garoto|Eu tenho muita coisa pra falar pra esse garoto!
teo|Agora não, *Celso*.|agora
pinca|Mas que cena linda! Vou arrancar os _dois_ de uma vez!|cena arrancar
celso|Cuidado! As _Pinças_ _Gêmeas_!|cuidado
teo|*Franzida!* *Desconfiada!* Ela corta tudo!|corta
pinca|Eu já depilei _rei_, menino!|menino
breno|Téo! Ela sempre ataca pela *esquerda*! Eu fiquei seis horas olhando!|ataca esquerda
teo|Breno! *Franze* a testa!|testa
breno|Mas eu só tenho _um_ _fio_!|fio
celso|Um fio basta… se for de *coragem*!|basta coragem
teo|Franzida…||Franzida!
breno|*DUPLA!*||Dupla!
pinca|Minhas pinças! Vocês sabem quanto custa _afiar_ isso?!|sabem custa
lia|Manda a conta pro *Imperador*!|conta imperador
breno|Téo… desculpa. Pelo _urubu_.|desculpa
teo|E pela _taturana_?|taturana
breno|E pela taturana.|taturana
teo|E pelo _capacho_ de porta?|porta
breno|Ah, esse era *bom*, vai.|bom
celso|Esse era *bom*.|bom
pinca|Podem rir. Mas perguntem pro Celso… de _quem_ ele era antes.|perguntem antes
teo|Celso? Do que ela tá _falando_?|falando
celso|De nada. Vamos andando.|nada andando
narradora|E foi a primeira vez que Celso ficou _sem_ _resposta_.|primeira resposta'''
E[5]='''narradora|Só havia um jeito de chegar ao Imperador. Vencer o *Grande* *Torneio*.|imperador torneio
lia|Três campeões que nunca perderam. E a gente nem _almoçou_.|campeões almoçou
juiz|Primeira luta! Téo… contra o _Navalha_!|primeira luta
navalha|Eu corto tão rápido… que você _já_ _perdeu_.|rápido perdeu
teo|Cortou o quê?|cortou
celso|O seu _cadarço_.|seu
teo|Ah, não. Esse tênis era *novo*!|tênis novo
teo|Levan… *TADA!*||Levantada!
juiz|O Navalha foi parar… na *lua*!|parar lua
juiz|Segunda luta! O _Espelho_! Ele mostra o seu maior medo!|segunda medo
espelho|Olha bem, Téo. Está todo mundo _rindo_ de você.|mundo rindo
teo|Eu sei. Eu já tô _acostumado_.|acostumado
teo|Só que hoje… eu tô rindo *junto*.|hoje junto
espelho|Não! Isso não funciona em gente _assim_!|funciona gente
breno|Ele quebrou o espelho com *AUTOESTIMA*!|quebrou espelho|Ele quebrou o espelho com autoestima!
juiz|Grande final! A _Montanha_! Quatrocentos quilos! Zero pelos!|final montanha
teo|Ele tapou o _sol_.|sol
celso|Garoto. É hora do golpe _proibido_.|hora golpe
teo|Qual deles?|qual
celso|O *espirro*.|espirro
lia|TODO MUNDO PRO _CHÃO_!|mundo chão|Todo mundo pro chão!
teo|A… a… a… *ATCHIM!*||Ah, ah, ah, atchim!
narradora|O estádio ficava em cima de um morro. Agora fica do _lado_.|estádio lado
juiz|O vencedor é… o da *sobrancelha*!|vencedor sobrancelha
breno|É meu amigo! Aquele ali é *MEU* *AMIGO*!|amigo|É meu amigo! Aquele ali é meu amigo!
teo|Você ouviu isso, Celso? …*Celso*?|ouviu
celso|Garoto, preciso te contar uma coisa. Antes que _ele_ conte.|contar conte
liso|Tarde demais… velho _amigo_.|tarde amigo
lia|É ele. O _Imperador_ _Liso_.|imperador
liso|Parabéns, Téo. Bonita sobrancelha.|parabéns sobrancelha
liso|Ela era _minha_.|minha
narradora|E, pela primeira vez, Celso _tremeu_.|primeira tremeu'''
E[6]='''liso|Eu tinha a sua idade. E tinha uma *igualzinha*.|idade
liso|Riam de mim. Todo dia. _Todo_ _santo_ _dia_.|riam santo
liso|Até que uma noite, na frente do espelho… eu _puxei_.|noite espelho
celso|Eu gritei. Ele não _parou_.|gritei parou
teo|Celso… você era a sobrancelha _dele_?|sobrancelha
celso|Eu era o melhor *amigo* dele.|melhor amigo
liso|Depois daquilo, nada mais doeu. Nem medo. Nem vergonha. Nem _alegria_.|medo alegria
liso|Num mundo liso, ninguém tem do que rir. Eu vou *salvar* todas as crianças.|mundo crianças
teo|Isso não é salvar. É obrigar todo mundo a se _esconder_!|salvar esconder
liso|Então venha me _parar_.|parar
teo|*Franzida!* *Levantada!* *Desconfiada!*||Franzida! Levantada! Desconfiada!
liso|Eu _inventei_ esses golpes, menino.|golpes menino
breno|Nada pega nele! Ele é liso _demais_!|nada demais
vo|TIRA A MÃO DO MEU *NETO*!|mão neto|Tira a mão do meu neto!
teo|*Vó*?!||Vó?
vo|Deixei o _feijão_ no fogo. Então vai ser rápido.|feijão rápido
lia|A sua avó tá surfando num *rolo* *de* *macarrão*!|avó macarrão
liso|Zuza. Ainda com esse _buço_ ridículo.|ridículo
vo|Esse buço já derrubou gente *maior* que você!|derrubou maior
liso|Chega. Tragam a _Grande_ _Pinça_.|chega grande
celso|Garoto, me solta! Ela vai te _machucar_!|solta machucar
teo|Eu não te *largo*, Celso!|largo
celso|Téo… foi uma *honra* morar na sua testa.|honra testa
narradora|E, num puxão só… _acabou_.|acabou
lia|Téo… a sua _testa_.|testa
teo|Eu não sinto nada. Igual _ele_ falou.|sinto falou
liso|Pronto. Agora você é igual a todo mundo. _De_ _nada_.|pronto igual
vo|Recuar, crianças! Todo mundo no *rolo*!|recuar crianças
narradora|Naquela noite, Téo tinha duas sobrancelhas. Normais. Do jeitinho que ele sempre _pediu_.|noite normais
teo|Eu queria tanto isso. Por que parece que falta _tudo_?|queria falta
vo|Porque falta, meu filho. Mas pelo… *cresce*.|filho cresce
narradora|E, no escuro, bem no meio da testa…|escuro testa
teo|Vó? Tem alguma coisa *coçando*.|coisa'''
E[7]='''narradora|Um fio. Um *único* fio, de dois milímetros de altura.|único altura
fio|Tamanho não é _documento_!|tamanho documento
teo|*CELSO*?! É você?!|você|Celso? É você?
fio|A raiz ficou, garoto! A *RAIZ*!|raiz|A raiz ficou, garoto! A raiz!
breno|Ele voltou! Em versão _econômica_!|voltou
vo|Ao amanhecer, o Imperador vai apontar a Grande Pinça pro mundo de _vocês_.|amanhecer imperador
lia|Pra _escola_ inteira?!|escola
teo|Então a gente vai *agora*.|agora
breno|Contra dez mil soldados. Com _um_ _fio_.|soldados fio
teo|Com um fio. E com *vocês*.|vocês
narradora|E aquela foi a melhor entrada da história das *entradas*.|melhor história
vo|*Rolo* compressor!|compressor
breno|Franzida do *BRENO*!||Franzida do Breno!
lia|*RÁ, RÁ, RÁ, RÁ, RÁ!*||Rá, rá, rá, rá, rá, rá!
pinca|Quer saber? Eu me _demito_.|saber
liso|Você veio me enfrentar… com um _FIO_?|enfrentar fio|Você veio me enfrentar com um fio?
teo|Não. Eu vim te *lembrar* de um amigo.|lembrar amigo
liso|Disparar! Que o mundo inteiro fique _liso_!|disparar mundo
narradora|Só que, do outro lado do espelho, a turma inteira estava *vendo*.|espelho turma
turma|O Téo tá lutando pela gente! Pega a *canetinha*!|lutando
narradora|E, uma por uma, trinta crianças desenharam… uma *monocelha*.|crianças desenharam
turma|*MONOCELHA!* *MONOCELHA!*||Monocelha! Monocelha!
fio|Garoto, eu tô sentindo! Eu tô *CRESCENDO*!|sentindo crescendo|Garoto, eu tô sentindo! Eu tô crescendo!
celso|*CELSO* *VOLTOU!*|voltou|Celso voltou!
teo|Isso é por todo mundo que já chorou no _banheiro_ da escola!|chorou banheiro
teo|Franzida… *FINAL!*|final|Franzida final!
narradora|Caiu o exército. Caiu a torre. Caiu até quem _já_ _estava_ caído.|exército torre
liso|Acabou. Pode _rir_. Todo mundo ri.|acabou
teo|Eu *não*.|não
celso|Ô, Lisandro. Sobrou um *lugarzinho* nessa testa?|sobrou testa
liso|Depois de tudo que eu _fiz_?|depois fiz
celso|Eu deixo um fio com você. O resto… você faz *crescer*.|deixo crescer
liso|Eu tinha esquecido. Faz… *cócegas*.|esquecido cócegas
narradora|E, no dia seguinte, foi o dia da *foto*.|seguinte foto
breno|Ei, Téo! Olha a minha! Já cresceu *três* *milímetros*!|cresceu
teo|Tá *linda*, Breno.|linda
fotografo|Atenção, turma! Todo mundo _sério_!|turma sério
lia|*Rá, rá, rá, rá, rá!*||Rá, rá, rá, rá, rá!
narradora|E ficou a melhor foto da história daquela *escola*.|foto escola
celso|Garoto… aquele menino novo ali no canto. Olha a _orelha_ dele.|menino orelha
teo|O que que tem?|tem
celso|Ela _piscou_ pra mim.|piscou'''
for n,src in E.items():
    lines=[]
    for r in src.split('\n'):
        p=r.split('|'); v,t=p[0],p[1]; must=p[2].split(); say=p[3] if len(p)>3 else None
        key={}
        for m in re.finditer(r'(?<!\w)([*_])([^*_ ]+?)\1',t):
            w=re.sub(r'^[^\w]+|[^\w]+$','',m.group(2))
            if w: key[w]='yellow' if m.group(1)=='*' else 'red'
        clean=re.sub(r'[*_]','',t)
        L={'voice':v,'text':clean,'key':key,'must':must}
        L['say']=(say or clean).replace('…','...')
        if len(lines) in PAUSE[n]: L['pause']=PAUSE[n][len(lines)]
        assert v in CV; lines.append(L)
    os.makedirs(f'mono{n}',exist_ok=True)
    used={l['voice'] for l in lines}
    json.dump({'engine':'chatterbox','voice':'teo','speed':1.1,'lang':'pt-br','align':'estimate','ov_seed':7,'cb_voices':{k:CV[k] for k in CV if k in used},'lines':lines},open(f'mono{n}/lines.json','w'),ensure_ascii=False,indent=1)
    print(n,len(lines),sum(len(l['text'].split()) for l in lines))
