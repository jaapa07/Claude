# GRILO, O MENOR CRAQUE DO MUNDO: 10 episódios. Roda de dentro de story/heroi: python3 ../craque/roteiros.py [N...]
import sys; sys.path.insert(0,'.')
from serie import faz
A,B='ref/voz1.wav','ref/voz2.wav'
V={'narradora':(None,.92,.5),'grilo':(B,1.25,.75),'manuela':(None,1.16,.75),'jorjao':(A,1.1,.75),'pai':(B,.8,.5),'olga':(None,.74,.65),'treinador':(B,.94,.6),'locutor':(A,.96,.9),'brutamonte':(B,.6,.8),'doutora':(None,1.0,.45)}
# voz|texto (*amarelo*, _vermelho_)|pausa depois
E={}
E[1]='''
narradora|Este é o maior craque do planeta. Ele está ali. Não. Mais para _baixo_.|.7
narradora|O nome dele era Miguel. Mas todo mundo chamava de *Grilo*.
narradora|Ele tinha doze anos. E o tamanho de uma *mochila*.
jorjao|Vamos escolher os times! Eu quero o *Pedro*!
manuela|E eu quero a *cabra*!
narradora|Escolheram todo mundo. Escolheram até o *poste*.
grilo|E eu? Eu jogo no *ataque*!
jorjao|No ataque? Você cabe dentro da minha _chuteira_!
jorjao|Grilo, vai para o _gol_!|.7
narradora|Era sempre assim. O gol era onde eles colocavam quem não _servia_.
narradora|A trave tinha dois metros. Ele tinha um metro e dez. Faltava muito *Grilo*.
grilo|Pelo menos, aqui tem *sombra*.
narradora|No primeiro chute, a bola entrou. E o Grilo entrou *junto*.|1.4
jorjao|Frangueiro! O Grilo é um _frangueiro_!
narradora|Só que ninguém sabia o que ele fazia de *noite*.|.6
narradora|Quando a rua dormia, ele saía escondido. Com uma bola de *meia*.
narradora|Ele driblou o portão. Driblou o varal. E driblou a *cabra*.|1.4
manuela|Eu não acredito no que eu estou _vendo_!
grilo|Manuela! Por favor, não conta para *ninguém*!
manuela|Você joga demais! Por que você fica no _gol_?
grilo|Porque ninguém nunca me *perguntou*.|.9
narradora|No dia seguinte, faltava um minuto. O jogo estava cinco a _cinco_.
jorjao|Grilo! Defende essa bola e não inventa _nada_!
narradora|A bola veio. Ele matou no peito. E, pela primeira vez, não _devolveu_.|.8
jorjao|Volta! Volta para o _gol_!
grilo|Já que ninguém perguntou… eu vou *mostrar*.|.8'''
E[2]='''
narradora|Um goleiro do tamanho de um pinguim estava correndo com a *bola*.
jorjao|Alguém segura esse _menino_!
narradora|O primeiro veio de carrinho. Ele passou por *cima*.
narradora|O segundo abriu as pernas. Foi um erro _clássico_.
grilo|Caneta sem *tampa*!|1.8
narradora|O terceiro era o Jorjão. Ele era tão grande que tinha *clima* próprio.
jorjao|Por aqui, você não _passa_!
grilo|Chapéu de *festa*!|1.8
narradora|A bola passou por cima. E o Grilo passou por *baixo*.
narradora|Só faltava o goleiro do outro time. Que era a *cabra*.
manuela|Cuidado! Ela nunca levou um gol na _vida_!
narradora|Os dois se olharam. A cabra mastigou. O Grilo *piscou*.|.6
grilo|Salto do *Grilo*!|2.6
narradora|A bola entrou no ângulo. E, no campinho, ninguém disse _nada_.|.8
narradora|Foi tanto silêncio que dava para ouvir um bichinho *cantando*.|1.8
grilo|Escutou? Esse sou *eu*.|.5
narradora|E assim nasceu a comemoração mais silenciosa do *mundo*.
jorjao|Foi sorte! Amanhã, você volta para o _gol_!
grilo|Mas eu fiz o gol da *vitória*!
jorjao|Regra é regra! Pequeno fica no _gol_!|.7
narradora|Ele voltou para casa chutando uma *pedrinha*.
pai|E aí, filho? Como é que foi o *jogo*?
narradora|O pai dele vendia pipoca na porta do estádio. Do lado de _fora_.
grilo|Pai, o senhor já jogou *bola*?
pai|Eu? Nunca. Come a sua *pipoca*.|.8
narradora|Era mentira. Atrás da pipoqueira, tinha um par de *luvas*.|.7
narradora|E, do outro lado da rua, uma senhora de binóculo anotava *tudo*.|.8'''
E[3]='''
narradora|A Dona Olga tinha setenta anos, um apito e nenhuma _paciência_.
olga|Menino! Quem foi que te colocou no _gol_?
grilo|Foi todo *mundo*.
olga|Então, todo mundo é _burro_!
narradora|Ela já tinha descoberto nove craques. E demitido _dez_.
olga|Amanhã, sete da manhã, tem peneira no Clube *Trovão*.
grilo|E eu vou jogar no *ataque*?
olga|Você vai jogar onde couber. E você cabe em qualquer *lugar*.
narradora|Na peneira, tinha duzentos meninos. Todos de chuteira *nova*.
narradora|A chuteira dele era do primo. Três números maior. Com *jornal* dentro.
treinador|Um metro e dez? Isso é um jogador ou um _chaveiro_?
grilo|Depende. O senhor perdeu a *chave*?
treinador|Que engraçadinho. Vai para o _gol_.|.8
narradora|De novo. O destino dele tinha *trave*.
manuela|Grilo! Se a bola não vem, vai buscar a *bola*!
narradora|Ele defendeu com a mão. Com o pé. E com a _cara_.|1.4
narradora|Aí, ele jogou a bola para o alto. E saiu correndo *atrás*.
treinador|Goleiro não pode passar do meio do _campo_!
grilo|Elástico de *cueca*!|1.8
narradora|Três meninos caíram. Um deles chamou a _mãe_.
grilo|Pedalada de *triciclo*!|1.8
narradora|A chuteira saiu voando e entrou no gol. E a bola entrou *atrás*.|1.0
treinador|E agora? Valeu a bola ou a _chuteira_?
olga|Valeu o *menino*.|.7
narradora|Ele passou. E ganhou a camisa número *doze*.
treinador|Goleiro reserva. É pegar ou _largar_.
grilo|Eu pego. Goleiro pega *tudo*.|.8'''
E[4]='''
narradora|O Grilo virou jogador do Trovão. Posição: _banco_.
narradora|Ele sentava, e os pés não chegavam no *chão*.
treinador|Grilo, a sua função é muito importante. Segura a *água*.
narradora|Ele segurou a água. Segurou as toalhas. E segurou o _choro_.|.7
narradora|E adivinha quem era o atacante *titular*.
jorjao|Olha só quem veio me servir *água*!
grilo|Pode beber. Eu quase não _cuspi_.
narradora|Chegou o dia da final. E o estádio estava *lotado*.
locutor|Boa tarde, amigos da bola! O Trovão está perdendo de dois a _zero_!
narradora|Do lado de fora, o pai dele ouvia tudo no *radinho*.
treinador|Quem é que pode entrar? Os outros três comeram a _maionese_!
olga|Coloca o *menino*!
treinador|Mas ele é _goleiro_!
olga|E você é treinador. Está todo mundo no lugar _errado_!
narradora|Faltavam cinco minutos. A placa subiu. Número *doze*.|.9
locutor|Entrou alguém! Mas eu não estou vendo _ninguém_!
narradora|O zagueiro também não viu. E esse foi o _problema_.
grilo|Caneta sem *tampa*!|1.6
grilo|Chute do boleto _vencido_!|2.0
locutor|Ninguém consegue escapar desse _chute_!
narradora|Um gol. Dois gols. E, no último segundo, ele olhou para o *Jorjão*.
grilo|Jorjão! Essa é toda *sua*!|1.6
narradora|O Jorjão fez o gol do título. E não soube o que *dizer*.
jorjao|Por que é que você passou a bola para _mim_?
grilo|Porque é muito ruim ficar por *último*.|.9
locutor|Que jogador é esse? Alguém me diz o *nome* dele!
narradora|O estádio fez silêncio. E, lá no meio, um grilo *cantou*.|1.8'''
E[5]='''
narradora|Na segunda-feira, o Grilo saiu no jornal. Em tamanho *real*.
narradora|Sobrou espaço para a previsão do *tempo*.
manuela|Grilo! O seu vídeo tem cem milhões de *visualizações*!
grilo|Cem milhões? Eu não conheço nem *vinte* pessoas!
narradora|Vieram propostas do mundo inteiro. Uma delas veio de *helicóptero*.
olga|É o Atlético Cofrinho. O time mais rico do _planeta_.
grilo|E esse time fica *onde*?
olga|Longe, menino. Do outro lado do _mar_.|.7
narradora|O pai não disse nada. Só mexeu a pipoca mais *devagar*.
pai|Vai, filho. O campinho ficou *pequeno* para você.
grilo|Pai, tudo ficou pequeno. Menos *eu*.
pai|Leva este embrulho. E abre só quando _precisar_.|.8
narradora|Ele guardou no fundo da mala. E *esqueceu*.
narradora|No time novo, o vestiário tinha banheira, sauna e *garçom*.
narradora|Só não tinha chuteira do tamanho dele. Compraram numa loja de *bebê*.
locutor|Começa o jogo! E o Grilo já está com a _bola_!
grilo|Drible do sabonete *molhado*!|1.6
narradora|O zagueiro tentou segurar. E foi parar no *estacionamento*.
grilo|Chapéu de festa! Com *bolo*!|1.6
locutor|É um! É dois! É três! Gente, eu parei de *contar*!
narradora|Foram cinquenta gols em trinta jogos. Um deles foi de *bumbum*.|.6
grilo|Esse foi sem _querer_.
narradora|Ele virou figurinha, boneco e sabor de *sorvete*.
manuela|Grilo, quando é que você volta para *casa*?
grilo|Semana que vem. Eu *prometo*.|.6
narradora|Ele falou isso durante um ano _inteiro_.|.8
narradora|E, do outro lado do campo, alguém muito grande começou a _rir_.
brutamonte|Então, esse é o inseto? Eu vou _pisar_.|.8'''
E[6]='''
narradora|O nome dele era Brutamonte. Ele não entrava em campo. Ele *estacionava*.
narradora|No café da manhã, ele comia doze ovos. Junto com a _galinha_.
brutamonte|Inseto a gente não marca. Inseto a gente _pisa_.
grilo|Calma! Você abaixa, ou eu subo numa *escada*?
locutor|Final do campeonato! O Grilo contra o _Brutamonte_!
narradora|O Grilo passou por baixo dele. Uma vez. Duas vezes. *Nove* vezes.
narradora|O Brutamonte começou a ficar *tonto*.
locutor|Gente do céu! O gigante caiu _sentado_!|1.2
narradora|O estádio inteiro riu. E esse foi o _erro_.
grilo|Quer um banquinho, *gigante*?
manuela|Grilo, passa a bola! Você está *sozinho*!
grilo|Eu não preciso de _ninguém_!|.8
narradora|Ele nunca tinha falado uma coisa _dessas_.
narradora|Faltava um minuto. Era só tocar para o lado. Mas ele quis se *mostrar*.
grilo|Salto do Grilo! Só que *duplo*!|.8
brutamonte|Peguei você, _inseto_.|2.2
narradora|O estádio fez silêncio. Mas, dessa vez, não tinha grilo *nenhum*.|1.6
locutor|Gente… ele não está _levantando_.|1.0
grilo|Doutora, quando é que eu volto a *jogar*?
doutora|Miguel… talvez você não _volte_.|1.4
narradora|No dia seguinte, o time mandou flores. E uma carta de _demissão_.
narradora|O boneco dele entrou em promoção. Leve três e pague _um_.|.6
manuela|Eu trouxe a sua mochila. Ela está maior do que *você*.
grilo|Ela sempre _foi_.|.9
narradora|E a semana que vem, finalmente, *chegou*.|.7
narradora|E o Grilo voltou para casa. De ônibus. E de _muleta_.|1.1'''
E[7]='''
narradora|Só uma pessoa esperava por ele na rodoviária. A *cabra*.|.7
narradora|Ela lembrava dele. Fez carinho. E comeu a _muleta_.
grilo|Ei! Eu estava usando *isso*!
narradora|Os dias passaram. E nada do menino sair do _quarto_.
manuela|Eu trouxe comida, um gibi e uma *fofoca*.
grilo|Eu não quero _nada_.
manuela|Nem a fofoca? Então, o caso é _grave_.|.7
narradora|Uma noite, ele ouviu um barulho no *quintal*.|.9
narradora|Era o pai. Sozinho. Jogando a bola na parede. E *defendendo*.|1.0
grilo|Pai… o senhor é *goleiro*?
pai|Eu fui, filho. Faz muito *tempo*.
narradora|Ele tinha jogado pela seleção. Na final da *copa*.
pai|Eu defendi vinte e nove chutes. O número trinta… _passou_.|1.1
narradora|Ninguém lembrou dos vinte e nove. Só do número _trinta_.|.8
pai|Me chamaram de frangueiro. E eu fui vender pipoca do lado de _fora_.
grilo|Por que é que o senhor nunca me *contou*?
pai|Porque, toda noite, eu via você treinar escondido. E você era tão *feliz*.|.7
narradora|O portão aberto. A roupa no varal. A luz do quintal. Era o pai que deixava tudo *pronto*.|1.2
grilo|O senhor… estava *lá*?
pai|Todas as *noites*.|1.3
narradora|O Grilo abriu o embrulho de jornal. Era um par de *luvas* velhas.|.8
grilo|Mas eu não quero voltar para o _gol_.
pai|O gol não é castigo, filho. É o único lugar de onde a gente vê o campo *inteiro*.|1.0
narradora|Ele colocou as luvas. Ficaram *enormes*.|.6
pai|Vamos treinar. Só que, desta vez, de luz *acesa*.|.9
locutor|Atenção, Goiabânia! Faltam seis meses para a Copa do *Planeta*!
grilo|Seis meses? Eu só preciso de *cinco*.|.8'''
E[8]='''
narradora|O joelho dele estava fraco. Então, o Grilo começou do *começo*.
pai|Aula um. Goleiro não olha para a bola. Goleiro olha para o _medo_ do outro.
grilo|E se o outro não tiver *medo*?
pai|Todo mundo tem, filho. Alguns só são mais *altos*.
narradora|Eles treinaram na chuva. Treinaram na lama. E treinaram na feira, com *melancia*.|1.0
olga|Vocês chamam isso de _treino_?
narradora|Era a Dona Olga. Com o mesmo apito. E um *trator*.
narradora|E ela não veio *sozinha*.|.6
jorjao|Oi, Grilo. Eu vim devolver um *passe*.
grilo|Jorjão! Você ainda é *atacante*?
jorjao|Não. Eu descobri que eu sou bom em ocupar *espaço*.
narradora|O Jorjão tinha virado goleiro. O destino também sabe fazer *piada*.
jorjao|Grilo, você me ensina? Você foi o melhor goleiro que eu já _humilhei_.
grilo|Esse foi o pedido de desculpa mais feio que eu já *ouvi*.|.6
narradora|E todo mundo treinou junto. Até a *cabra*.
manuela|Ela pode jogar. Eu li o *regulamento*!
narradora|No quinto mês, o Grilo correu. No sexto mês… ele *voou*.|1.4
grilo|Drible da roupa no *varal*!|2.0
olga|Agora, sim. Eu vou ligar para a *seleção*.
narradora|O técnico atendeu. Ouviu o nome. E começou a _rir_.
treinador|O Grilo? Aquele chaveiro de joelho _quebrado_?
olga|Ele mesmo! Se ele jogar mal, eu como o meu _apito_!
treinador|Só tem uma vaga. É no banco. Camisa *doze*.
grilo|Eu aceito! Eu já conheço o *banco*!
pai|Filho, eu não entro num estádio faz vinte _anos_.|.7
grilo|Então, está na hora de entrar pela porta da *frente*.|1.0'''
E[9]='''
narradora|A Copa do Planeta tinha trinta e duas seleções. E uma *cabra*.
locutor|Começa a copa! É a Goiabânia contra a gelada _Gelândia_!
narradora|O campo era de gelo. O Grilo escorregou. E *gostou*.
grilo|Drible do picolé *fujão*!|1.6
locutor|Ele está patinando! Três a zero para a *Goiabânia*!
narradora|Depois, veio a Robolândia. Onze robôs. E nenhum *sorriso*.
narradora|Eles calculavam todos os dribles. Menos um que ainda não *existia*.
grilo|Drible do… eu não pensei num *nome*!|1.6
locutor|Deu erro no sistema! O zagueiro pegou _fogo_!
narradora|Na semifinal, a seleção da _Vampirânia_. Eles só jogavam de noite.
grilo|Seu juiz! Acende o *refletor*!|1.4
locutor|Viraram pó! A Goiabânia está na _final_!
narradora|O país inteiro parou. Até quem não gosta de futebol fingiu que *entendia*.
manuela|Eu já sei quem é o adversário. É melhor você *sentar*.
grilo|Eu já estou _sentado_?
manuela|Desculpa. Eu não tinha *percebido*.
narradora|Era a Gigantônia. A mesma que ganhou do pai dele. E o capitão era o _Brutamonte_.|.7
brutamonte|O inseto voltou. Que bom. Eu gosto de pisar duas _vezes_.
grilo|Eu não tenho medo de *você*!
brutamonte|O seu joelho está _tremendo_.
grilo|Ele não está tremendo. Ele está *dançando*.|.7
pai|Filho… eu estou na porta do estádio. E eu não consigo _entrar_.|.8
grilo|Pai, eu tenho orgulho das suas vinte e nove *defesas*.
pai|E do número _trinta_?|.6
grilo|Dele também. Foi ele que trouxe o senhor para *casa*.|1.1
narradora|E, depois de vinte anos, o pipoqueiro atravessou o *portão*.|1.1
locutor|Atenção, planeta! Vai começar a grande _final_!|.8'''
E[10]='''
locutor|Boa noite, planeta! É Goiabânia contra Gigantônia! A final do _século_!
narradora|A Gigantônia entrou em campo. E o campo *afundou*.|.8
brutamonte|Primeiro, eu faço um gol. Depois, eu faço um suco de _inseto_.
narradora|Aos dez minutos, o Brutamonte chutou. A rede foi parar no *estacionamento*.|.8
treinador|Grilo! Larga essa água! Você vai *entrar*!
grilo|Caneta sem tampa! Elástico de cueca! Pedalada de *triciclo*!|2.2
locutor|Passou por um, por dois, por todo mundo! A Goiabânia *empatou*!
jorjao|Esse é o meu amigo! Fui eu que descobri! Mais ou *menos*!
narradora|Um a um. Faltava um minuto. E o Brutamonte partiu com a _bola_.
narradora|O Jorjão se jogou na frente dele. Com o corpo inteiro. E não _levantou_.|1.1
locutor|O goleiro se machucou! E é _pênalti_ para a Gigantônia!|.6
treinador|Acabaram as substituições. Quem é que vai para o _gol_?|1.0
narradora|O estádio ficou em silêncio. Ninguém deu nem um *passo*.
jorjao|Grilo… vai para o *gol*.|1.1
narradora|Era a mesma frase de sempre. Só que, agora, era um *pedido*.|.6
grilo|Pode deixar. Esse lugar eu *conheço*.|.6
narradora|Ele calçou as luvas do pai. E, na arquibancada, o pai dele *levantou*.|1.0
brutamonte|Um goleiro desse tamanho? Eu acerto até *dormindo*!
pai|Não olha para a bola, filho. Olha para o _medo_.
narradora|O Grilo olhou. E, lá no fundo do gigante, tinha um menino. Com medo de _errar_.|.9
grilo|Você também não pode errar *nunca*, não é?|.7
brutamonte|Cala essa _boca_!|2.8
narradora|Foi a defesa número *trinta* da família.|1.3
locutor|Defendeu! O pequenininho _defendeu_!
jorjao|Volta para o gol! Não! Espera! Corre! *Corre*!
narradora|E ele correu. Igual à primeira vez. Do gol até o outro *gol*.|.8
grilo|Salto do *Grilo*!|3.2
locutor|A Goiabânia é campeã do planeta! _Campeã_ do planeta!|.6
narradora|E oitenta mil pessoas ficaram em silêncio. Só para *ouvir*.|2.2
brutamonte|Ei, inseto. Você me ensina esse *pulo*?
grilo|Ensino. Mas, primeiro, você *abaixa*.|.6
narradora|Ele foi eleito o melhor do mundo. Subiu no palco. E sumiu atrás da *taça*.|.8
grilo|Essa taça não é minha. Pai… vem *cá*.|1.0
narradora|E, vinte anos depois, o estádio inteiro aplaudiu aquele *goleiro*.|1.4
narradora|Aí, a cabra comeu a _taça_.|.9
narradora|Meses depois, no campinho, uma menina bem pequena ficou por _último_.
grilo|Ei! Em que posição você quer *jogar*?|.8
narradora|Ninguém nunca tinha *perguntado*.|1.5'''
if __name__=='__main__': faz(E,V,'gol')
