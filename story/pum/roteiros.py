# O GUERREIRO TROVOADA: 7 episódios. Roda de dentro de story/heroi: python3 ../pum/roteiros.py [N...]
import sys; sys.path.insert(0,'.')
from serie import faz
A,B='ref/voz1.wav','ref/voz2.wav'
V={'narradora':(None,.92,.5),'zeca':(B,.9,.75),'canario':(A,1.36,.6),'rosa':(None,1.08,.75),'general':(A,.76,.4),'soldado':(B,1.24,.85),'repolho':(B,.64,.8),'nariz':(A,.66,.6),'lula':(None,.7,.7),'ninja':(A,.94,.35)}
# voz|texto (*amarelo*, _vermelho_)|pausa depois
E={}
E[1]='''
narradora|Todo herói tem um poder. Um voa. O outro tem força. E o Zeca… *soltava*.|1.0
zeca|Desculpa. Foi o *feijão*.
narradora|O Zeca morava na Vila do Feijão. Sozinho. Por motivos _óbvios_.
canario|Boa tarde. Eu sou o canário da mina. Eu aviso quando tem _gás_.|.5
narradora|Ele desmaiava umas nove vezes por *dia*.
rosa|Zeca! A Guerrilha da *Moita* cercou a vila!
soldado|Ninguém se mexe! Nós somos… _arbustos_!
narradora|Eram duzentos soldados disfarçados de planta. E um deles… era só uma *planta*.
soldado|Entreguem o feijão! _Todo_ o feijão!
zeca|O feijão… *não*.
canario|Ah, não. Eu conheço essa *cara*.
rosa|Todo mundo para o _chão_!
zeca|Técnica ancestral… brisa da *tarde*!|1.8
narradora|Primeiro, voaram as folhas. Depois, os galhos. Depois, a *vontade* de lutar.
soldado|Os meus olhos! Eu estou vendo o meu _avô_!
rosa|Funcionou! Eles estão *fugindo*!
narradora|Só a planta de verdade continuou lá. Mas ela mudou de _cor_.
rosa|Zeca, você não tem um problema. Você tem uma *arma*.
zeca|A minha mãe dizia que era falta de _educação_.
canario|E ela tinha *razão*.
narradora|Pela primeira vez, alguém abraçou o Zeca. De máscara. Mas *abraçou*.|.5
narradora|Longe dali, num castelo sem nenhum barulho, um homem ouviu o _estrondo_.
general|Quem… fez… esse _barulho_?
narradora|Era o General *Silêncio*. Ele proibiu o riso. Proibiu o tambor. E usava pantufa.
general|Soltem… o _Repolho_.
canario|Alguém falou repolho? Eu vou escrever o meu *testamento*.|.6'''
E[2]='''
narradora|O General Silêncio tinha um jardim. E, no fundo, tinha uma coisa que ninguém *regava*. De medo.
repolho|Eu sou o _Repolhão_! Trezentas folhas! E nenhum amigo!
rosa|Zeca! Ele está vindo para a *vila*!
zeca|Deixa comigo. Técnica ancestral… vento *norte*!|1.6
repolho|Hum. Que _perfume_. Isso é do meu tempo.
narradora|Não funcionou. O Repolhão também era do *ramo*.
repolho|Agora, é a _minha_ vez.|1.6
narradora|O canário desmaiou antes de *começar*.
canario|Eu estou vendo uma luz. E ela também _fede_.
rosa|Eles estão empatados! É uma guerra *química*!
narradora|A tinta das casas descascou. A vaca pediu para *mudar*.
zeca|Rosa! Eu estou ficando sem _munição_!
rosa|Então, come alguma *coisa*!
narradora|O Zeca olhou em volta. Não tinha feijão. Não tinha ovo. Só tinha… o *inimigo*.
repolho|Por que é que você está com um _garfo_?
narradora|Ele comeu uma folha. Depois, dez. Depois, pediu *sal*.
repolho|Para com isso! Isso é _pessoal_!
canario|Ele comeu repolho *cru*. Foi uma honra voar com vocês.
rosa|Abram as janelas! Não! _Fechem_ as janelas!
zeca|Técnica ancestral… vulcão da *horta*!|2.0
narradora|O Repolhão voou por cima do morro. Do rio. E de três *feriados*.
repolho|Eu era só uma _salada_!
narradora|E, onde ele caiu, nasceu uma *lanchonete*.
zeca|Desculpa, gente. Foi o *repolho*.
canario|Dessa vez, foi *mesmo*.
general|Ele… comeu… o meu _jardim_?|.5
general|Então, chamem… o _Nariz_.
narradora|E, no alto da montanha, duas narinas se *abriram*.|.6'''
E[3]='''
narradora|Dizem que o Nariz sente o cheiro do medo. E do que você comeu na *terça*.
nariz|Macarrão. Com alho. E você não lavou a _mão_.
rosa|Ele está seguindo o nosso *rastro*!
canario|O nosso rastro é fácil. Ele é _verde_.
zeca|Então, eu vou me *segurar*.
narradora|E o Zeca segurou. Por uma hora. Ficou vermelho. Ficou roxo. Ficou *quadrado*.
rosa|Se ele soltar, o Nariz acha a gente. Se ele segurar… ele _explode_!
nariz|Eu sinto cheiro de… _covarde_.
zeca|Eu não sou covarde! Eu sou *educado*!
nariz|Encontrei _vocês_.
narradora|O Nariz puxou o ar. Puxou a cerca. A carroça. E o *canário*.
canario|Aqui dentro é úmido! E tem _cabelo_!
rosa|Ele cheirou o *canário*!
zeca|Solta o meu *amigo*!
nariz|E se eu não soltar? O que é que você vai _fazer_?|.7
narradora|Foi a pior pergunta da *história*.
rosa|Zeca! Espera ele *inspirar*!
narradora|O Nariz encheu o peito. Devagar. Com *orgulho*.
zeca|Técnica ancestral… correio *expresso*!|2.0
nariz|Isso é… isso é… _ovo_?|.6
narradora|Os olhos dele lacrimejaram. E ele nem tinha *olhos*.
nariz|Eu vou… eu vou… _espirrar_!|1.2
narradora|O espirro jogou o canário na lua. E jogou o Nariz… no *mar*.
canario|Eu estou coberto de meleca. E, mesmo assim, foi o ar mais *puro* do dia.
zeca|Você voltou, meu *amigo*!
canario|Não me *abraça*.
narradora|O General riscou mais um nome da lista. Bem devagar. Para não fazer *barulho*.
general|Se por terra não funciona… então, vai ser por _água_.|.6'''
E[4]='''
narradora|Para chegar no castelo, eles tinham que atravessar o Mar da Calma. O nome era _mentira_.
rosa|Regra número um. Dentro do submarino… ninguém *solta* nada.
zeca|E qual é a regra número *dois*?
canario|É a regra número *um*. De novo.
narradora|O submarino era pequeno. Não tinha janela. E, no almoço, teve _feijoada_.
zeca|Rosa… eu não estou me sentindo *bem*.
rosa|Segura, Zeca! *Segura*!
narradora|Foi aí que a guerrilha do mar *atacou*.
soldado|Mergulhadores! Ataquem aquela *lata*!
narradora|Eram cem mergulhadores. E, atrás deles, uma lula com dez _braços_.
lula|Que latinha bonitinha. Será que tem _recheio_?
canario|Tem. E está *vencido*.
rosa|Ela está apertando o casco! A gente vai _afundar_!
zeca|Rosa… abre a *escotilha*.
rosa|Se eu abrir, a gente se _afoga_!
canario|Se você não abrir, é *pior*!
zeca|Técnica ancestral… banho de *espuma*!|2.1
narradora|Primeiro, subiu uma bolha. Depois, mil. E o mar inteiro virou uma *hidromassagem*.
soldado|Comandante! A água está *quentinha*!
lula|Ai, que gostoso. Mais para a *esquerda*.
narradora|A lula relaxou. Soltou o submarino. E, pela primeira vez em cem anos… *sorriu*.
rosa|Ela não era má. Ela só estava *tensa*.
narradora|Até a primeira bolha… _estourar_.|.9
lula|Que _cheiro_ é esse?|.5
narradora|A lula mudou de oceano. E os mergulhadores mudaram de *profissão*.
zeca|Desculpa. Foi a *feijoada*.
rosa|Olhem! O *castelo*!
narradora|Mas, no portão, o General já estava esperando. Com uma _rolha_.|.6'''
E[5]='''
general|Bem-vindos… ao castelo… do _silêncio_.
narradora|Ali, ninguém falava. Ninguém tossia. Até o relógio pedia *desculpa*.
general|Eu não vou lutar com você. Eu vou… _tampar_ você.
rosa|Zeca! Cuidado! Atrás de *você*!
narradora|Foi rápido. Foi cruel. E foi com uma *rolha*.|.6
zeca|O que foi que vocês _fizeram_?
general|Acabou… o _barulho_.
narradora|Passou um minuto. Passaram dois. E a barriga do Zeca começou a *crescer*.
canario|Ele está do tamanho de um *sofá*!
rosa|Agora, ele está do tamanho da *sala*!
zeca|Rosa… os meus pés saíram do _chão_.
narradora|O Zeca virou um *balão*. E saiu pela janela. Dando tchau.
soldado|Atirar no balão? Eu não sou _louco_!
rosa|Canário! Alguém precisa *destampar* o Zeca!
canario|Eu? Eu passei a vida inteira *avisando* sobre esse momento.
rosa|Ele é o seu melhor *amigo*.|.6
canario|Eu odeio quando ela tem _razão_.
narradora|E o canário subiu. Contra o vento. Contra o instinto. Contra a *medicina*.
zeca|Amigo… foge. Isso vai ser _feio_.
canario|Eu nasci para sentir o gás primeiro. Hoje… eu vou sentir *tudo*.|.6
canario|Técnica ancestral… bico da *coragem*!|2.2
narradora|O Zeca deu nove voltas no planeta. E uma no *quarteirão*.
narradora|O telhado do castelo voou. E, lá de dentro, saiu um som *estranho*.|.5
soldado|Gente… isso foi… muito *engraçado*!
narradora|Fazia trinta anos que ninguém *ria* ali. E o General odiou.
canario|Eu não senti nada. Eu acho que eu perdi o _olfato_.
zeca|Parabéns, meu *amigo*!
general|Agora chega. Chamem… o _Silencioso_.|.6'''
E[6]='''
narradora|Todo mundo tem medo do barulho. Mas quem entende do assunto… tem medo do _silêncio_.
narradora|Ninguém viu ele entrar. Ninguém ouviu. Só a planta… _morreu_.|.5
rosa|Zeca, foi *você*?
zeca|Dessa vez, *não*!
canario|Eu não sinto nada. Mas a parede está _derretendo_.
ninja|Eu sou o _Silencioso_. O último ninja do clã do disfarce.
narradora|Ele nunca fazia barulho. Ele só olhava para o lado. E culpava o *cachorro*.
zeca|Luta direito! Luta com *barulho*!
ninja|Barulho é coisa de _amador_.
narradora|O ninja sumiu. E, de repente… o ar _mudou_.|1.0
rosa|Não respirem! Veio da *esquerda*!
zeca|Não! Veio do *elevador*!
narradora|Ele soltou no elevador. Esse homem não tinha _limite_.
zeca|Técnica ancestral… trovão de *verão*!|1.7
ninja|Eu ouvi você chegar. _Todo_ mundo ouviu.
narradora|O Zeca caiu de joelhos. E, pela primeira vez… sentiu *vergonha*.|.4
ninja|Você é uma piada. Todo mundo ri de _você_.|.6
canario|Não. A gente ri *com* ele.|.4
canario|Você solta e culpa o cachorro. Ele solta… e pede *desculpa*.
rosa|Isso se chama *caráter*.
zeca|Eu tenho barulho. Eu tenho cheiro. E eu tenho… *amigos*!
zeca|Técnica ancestral… orquestra *sinfônica*!|2.5
narradora|Teve trompete. Teve tambor. E teve um solo de *tuba*.
ninja|Que coisa linda. Eu nunca consegui fazer um _assim_.
narradora|E, de tanta emoção, o ninja soltou um. Com *som*.|1.2
ninja|Fui eu! Gente, fui *eu*!
narradora|Foi o dia mais feliz da vida dele. E o pior dia do *elevador*.
general|Então… eu mesmo… vou ter que _resolver_.|.6'''
E[7]='''
narradora|O General juntou todo mundo. A Moita. Os mergulhadores. Três mil soldados. Todos de *pantufa*.
general|Hoje… o mundo inteiro… vai ficar em _silêncio_.
narradora|Ele ligou a máquina. E o som do mundo… _acabou_.|.9
narradora|O passarinho abria o bico, e nada. A criança dava risada, e *nada*.
rosa|Zeca! A máquina está sugando até a _música_!
zeca|Então, eu vou soltar o *maior* de todos.
canario|O que foi que você *comeu* hoje?
zeca|Feijão, repolho, ovo, batata-doce… e um pastel da _rodoviária_.|.6
canario|Foi um prazer conhecer a *humanidade*.
zeca|Técnica ancestral… o último *trovão*!|1.0
narradora|E não saiu… _nada_.|.9
zeca|Eu estou *vazio*.
general|Acabou. Trinta anos… esperando… esse _momento_.
narradora|Mas a Rosa reparou numa coisa. O General andava meio *torto*.|.4
rosa|General… faz quanto *tempo*?
general|Do que é que a senhora está _falando_?
rosa|Faz quanto tempo que o senhor está *segurando*?|.8
narradora|Foi o maior silêncio da história. E, no fundo dele… um _ronco_.|1.0
general|Foi no meu casamento. Todo mundo ia ouvir. Então… eu _segurei_.|.5
narradora|Trinta anos. O homem estava segurando fazia trinta *anos*.
zeca|General, olha para mim. Todo mundo *faz*.|.5
general|Até… a _rainha_?
canario|*Principalmente* a rainha.
zeca|A gente solta no três. Eu vou segurar a sua *mão*.
rosa|Um. Dois. *Três*!|3.0
narradora|O castelo caiu. A máquina quebrou. E a lua foi um pouco para o *lado*.
general|Minha nossa! Mas que *alívio*!
narradora|E, com o estouro, o som do mundo voltou. Tudo de uma *vez*.
soldado|Gente! O General está *rindo*!
narradora|A guerra acabou. E os três mil soldados jogaram fora a *pantufa*.
zeca|Eu passei a vida pedindo desculpa. Eu acho que não *precisava*.|.5
canario|Precisava, *sim*.
narradora|Hoje, o Zeca e o General são *vizinhos*. Bem longe de todo mundo.|1.0
zeca|Foi *você*?|.5
general|Foi o *cachorro*.|.6'''
if __name__=='__main__': faz(E,V,'pum')
