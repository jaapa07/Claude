# O GUERREIRO PELUDO: 7 episódios. Roda de dentro de story/heroi: python3 ../peludo/roteiros.py [N...]
import sys; sys.path.insert(0,'.')
from serie import faz
A,B='ref/voz1.wav','ref/voz2.wav'
V={'narradora':(None,.92,.5),'tufo':(B,.78,.8),'nina':(None,1.2,.7),'pulga':(None,1.42,.75),'rei':(A,1.04,.7),'guarda':(A,.84,.5),'ogro':(B,.64,.8),'tesoura':(A,1.26,.85),'piolho':(B,1.38,.85),
'ralo':(A,.62,.6),'cera':(None,.76,.7),'secador':(A,.74,.9),'peruca':(None,.66,.65),'claudio':(B,.6,.4)}
# voz|texto (*amarelo*, _vermelho_)|pausa depois
E={}
E[1]='''
narradora|No Reino Liso, ter cabelo era _crime_.
narradora|Barba dava multa. Bigode dava _cadeia_. E sobrancelha… só com *autorização*.
nina|Bom dia! Eu vim renovar a minha *sobrancelha*.
guarda|A da esquerda está _vencida_.
narradora|Até que, um dia, uma bola de *pelo* entrou na cidade.
nina|Que tapete *bonito*!
tufo|Eu não sou um tapete. Eu sou o *Tufo*. O guerreiro peludo.
pulga|E eu sou a Dona *Pulga*. Eu moro no sovaco. É alugado.
narradora|Mas, antes que a guarda chegasse, chegou coisa _pior_.
ogro|Eu sou o Ogro Cobrador! Passem o dinheiro! E o _lanche_!
nina|Alguém faz alguma *coisa*!
tufo|Pode deixar comigo. Eu só preciso me *coçar*.
narradora|Ele coçou a barriga. E o pelo *acordou*.|.5
ogro|Que nojo! Isso está se _mexendo_?
tufo|Golpe do pelo… nó de *marinheiro*!|1.3
narradora|O pelo agarrou o ogro. Deu três voltas. E terminou com um *laço*.
ogro|Me solta! Isso faz _cócegas_!
tufo|Ninguém foge do meu *pelo*. Eu não lavo desde março.
pulga|Março de que *ano*?|.4
ogro|Eu confesso! Eu confesso _tudo_! Só tira isso da minha boca!
narradora|A cidade inteira comemorou. Menos uma *pessoa*.
rei|Quem deixou esse _tapete_ entrar no meu reino?
narradora|Era o Rei *Liso*. Careca, brilhante… e muito _magoado_.
rei|Tragam esse homem. E tragam a _tesoura_.
nina|Tufo, é melhor você *fugir*!
tufo|Fugir? Eu acabei de achar um *pente* aqui dentro.
pulga|Isso é o meu *sofá*!
narradora|E, na sombra, duas lâminas se _abriram_.|.6'''
E[2]='''
narradora|O Rei Liso tinha um *barbeiro*. E ninguém sabia o que era pior. O corte… ou a _conversa_.
tesoura|Olá, meu querido! Vai ser só as *pontinhas*?
nina|É o _Tesourão_! Ele nunca corta só as pontinhas!
narradora|Ele tinha dois metros de lâmina. E nenhuma *noção*.
tesoura|Quem foi que cortou esse cabelo da última vez? Foi um _cavalo_?
tufo|Foi a minha *mãe*.
pulga|Ele ofendeu a mãe. Crianças, para dentro do *umbigo*!
tufo|Golpe do pelo… trança *mortal*!|1.1
tesoura|Cortei! Cortei de novo! E ainda fiz um _degradê_!
narradora|Pela primeira vez, o pelo caiu no _chão_.|.5
nina|Tufo! Olha o seu *braço*!
narradora|O braço estava liso. Fininho. Parecia um _macarrão_.
tufo|Não olhem! Ele é *tímido*!
tesoura|E, agora, eu vou cortar a _franja_!
nina|Tufo, pensa! Quando é que uma tesoura não *corta*?
tufo|Quando ela está de *férias*?
nina|Quando ela está _fechada_!
narradora|Era isso. E, para fechar uma tesoura… basta um bom *elástico*.
tufo|Golpe do pelo… rabo de *cavalo*!|1.3
narradora|O pelo deu doze voltas. E a tesoura _fechou_. Para sempre.
tesoura|Eu não consigo abrir! Eu não consigo nem _fofocar_!
pulga|Esse é o *melhor* dia da minha vida.
narradora|E o pelo do braço? Cresceu de volta em cinco *segundos*.
tufo|É que eu como muito *ovo*.
narradora|No castelo, o rei recebeu a tesoura de volta. Com um *lacinho*.
rei|Se por fora não funciona… então, vamos atacar por _dentro_.
narradora|Ele abriu um pote. E o pote *coçava*.|.6
pulga|Tufo? Eu acho que chegaram uns *vizinhos*.|.6'''
E[3]='''
narradora|De manhã, o Tufo acordou com barulho de *obra*. Dentro da própria _cabeça_.
tufo|Quem é que está usando *furadeira*?
pulga|São os _piolhos_! Eles invadiram tudo! Abriram até uma *padaria*!
nina|Fica parado, que eu vou olhar com a *lupa*.
narradora|Eram quarenta mil piolhos. Com prédio, avenida e *engarrafamento*.
piolho|Cidadãos! Eu sou o prefeito Piolho! E eu prometo… _coceira_ para todos!
tufo|Tem trânsito na minha *orelha*!
pulga|Eles aumentaram o meu *aluguel*! Eu moro aqui faz vinte anos!
piolho|Hoje, a cabeça! Amanhã… a _sobrancelha_!
nina|Tufo, *amarra* eles!
tufo|Eu não consigo amarrar uma coisa que eu não *enxergo*!
pulga|Então, me dá um fio. Hoje, quem luta sou *eu*.
narradora|E a Dona Pulga, do tamanho de um grão de arroz… vestiu a *capa*.
pulga|Golpe da pulga… salto *triplo*!|1.2
narradora|Ela pulou a nuca. Desceu a costeleta. E amarrou a avenida *principal*.
piolho|Fechem as saídas! Chamem a _cavalaria_!
nina|Dona Pulga! Eu conheço uma coisa pior que _veneno_!
pulga|E o que é pior que *veneno*?
nina|A _burocracia_.|.7
pulga|Senhor prefeito, cadê o *alvará* desse prédio?
piolho|O alvará? Ficou… ficou na _outra_ cabeça!
narradora|Em dois minutos, os quarenta mil estavam numa *fila*. Amarrados pela cintura.
tufo|Golpe do pelo… varal de *piolho*!|1.3
narradora|Com uma sacudida, a cidade inteira voou. E pousou… na careca do *rei*.
rei|Por que a minha cabeça está _coçando_? Eu nem tenho cabelo!
piolho|Que terreno *plano*! Vamos construir um _aeroporto_!
nina|Tufo, quando foi o seu último *banho*?
tufo|Eu ainda estou juntando *coragem*.
narradora|Mas, no fundo do banheiro, alguma coisa estava com _fome_.|.6'''
E[4]='''
narradora|O primeiro banho do Tufo precisou de três mangueiras. E de um *bombeiro*.
nina|Fecha os olhos, que eu vou jogar o *xampu*!
tufo|Está ardendo! A água está me _mordendo_!
pulga|Socorro! A minha casa está *alagada*!
narradora|A água ficou preta. Depois, verde. Depois, ela pediu *desculpa*.
narradora|E, então, o ralo _arrotou_.|.9
ralo|Mais… _cabelo_.
nina|Isso foi o *encanamento*?
ralo|Eu sou o Ralo. Eu como tudo aquilo que vocês _perdem_.
narradora|Era um monstro feito de cem anos de cabelo velho. Com dentes de *sabonete*.
tufo|Golpe do pelo… nó *cego*!|1.1
ralo|Obrigado. Tem _condicionador_?
narradora|Quanto mais o Tufo amarrava, mais o Ralo comia. Igual *macarrão*.
nina|Ele está te puxando! *Solta*!
tufo|Eu não consigo! Está *grudado* em mim!
narradora|E o monstro engoliu o guerreiro. _Inteiro_.|.8
pulga|E eu tinha acabado de pagar o *condomínio*!
narradora|Lá dentro, era escuro. Tinha três brincos, uma dentadura… e um *retrato*.
tufo|Esse aqui é o rei? Com _cabelo_?
narradora|No retrato, o Rei Liso tinha a maior cabeleira do mundo. Igualzinha à do *Tufo*.|.6
tufo|Que estranho. O meu pelo está *tremendo*.
nina|Tufo! O que é que um ralo mais *odeia*?
tufo|Ele odeia cócegas?
nina|Não! Ele odeia ficar _entupido_!
tufo|Golpe do pelo… bola de *gato*!|1.3
narradora|O Tufo inflou. O Ralo ficou roxo. E cuspiu tudo de *volta*.
ralo|Eu vou virar *vegetariano*.
narradora|O Tufo saiu limpo. Cheiroso. E do tamanho de uma *nuvem*.
nina|Você está tão *fofinho*!
tufo|Eu sou uma máquina de _guerra_.|.5
rei|Ele achou o meu retrato? Então, acabou a brincadeira. Chamem a _Madame_.
narradora|E, longe dali, uma panela começou a *borbulhar*.|.6'''
E[5]='''
narradora|Existe uma dor pior que espada. Pior que fogo. Pior que _segunda-feira_.
cera|Olá, querido! Você prefere a cera *quente*? Ou a cera pelando?
nina|É a Madame _Cera_! Ela já depilou um *urso*!
cera|E ele voltou no mês *seguinte*.
tufo|Eu não tenho medo de *vela*.
cera|Só vai doer um _pouquinho_.
narradora|Era mentira. É sempre *mentira*.
cera|Eu vou contar até três. Lá vai o *um*!|1.0
tufo|Ai! Ai! E cadê o *três*?
cera|O três é só para dar _esperança_.
narradora|Lá se foi uma tira. Depois, outra. O Tufo estava virando uma *zebra*.
pulga|Arrancaram a minha *garagem*!
tufo|Golpe do pelo… rede de *pesca*!|1.1
cera|Que delícia. Ele veio _sozinho_.
narradora|O pelo grudou na cera. E, quanto mais ele puxava, mais _doía_.
nina|Tufo, para de puxar! *Abraça* ela!
tufo|Abraçar? Ela é toda _melecada_!
nina|Cera só gruda enquanto está *quente*!
narradora|E ninguém abraçava a Madame Cera… fazia muito *tempo*.|.5
tufo|Golpe do pelo… abraço de *urso*!|1.3
cera|Ai, que quentinho. Quer dizer… que _frio_!
narradora|Ela esfriou. Endureceu. E virou uma *vela* de dois metros. Com laço.
pulga|Alguém aqui faz *aniversário*?
narradora|O Tufo venceu. Mas ele estava cansado. Cheio de _buracos_. E dormiu.
narradora|Foi aí que o rei entrou. Sozinho. Com uma *maquininha*.|.6
rei|Eu só vim buscar o que é _meu_.|1.0
narradora|De manhã, a Nina abriu a porta. E tinha um estranho na *cama*.
nina|Quem é você? E cadê o *Tufo*?
tufo|Nina… por que é que está tão _frio_?|.9
pulga|Gente… eu estou morando na *rua*.|.6'''
E[6]='''
narradora|Sem o pelo, o Tufo pesava quarenta quilos. E trinta eram de _vergonha_.
tufo|Não olha! Eu estou só com a cueca de *domingo*!
nina|Espera! Olha aqui! *Sobrou* um pelo!
narradora|No meio do peito, tinha um fio. Um só. Meio *torto*.
tufo|Ele vai se chamar *Cláudio*.
pulga|Eu não caibo no *Cláudio*.
narradora|E, sem o guerreiro peludo, os monstros _voltaram_.
secador|Eu sou o Dragão Secador! Eu tenho três velocidades! Fraco, forte… e _divórcio_!
nina|Tufo, a cidade precisa de *você*!
tufo|Eu não sou mais ninguém, Nina. O herói era o *pelo*.|.5
pulga|O pelo nunca soube dar nó. Quem dava o nó… era *você*.|.6
narradora|O Tufo olhou para as mãos. Fininhas. Peladas. Mas eram as mãos *dele*.
tufo|Nina. Me empresta o seu *cadarço*?
secador|Quem é esse _palito_?
tufo|Eu sou o guerreiro… *pelado*.
secador|Velocidade… _três_!
narradora|O vento levou o telhado. Levou a vaca. E levou a cueca. Por sorte, ele usava *duas*.
tufo|A minha mãe sempre me *avisou*!
narradora|Ele correu em volta do dragão. Com um cadarço. E com muita *fé*.
tufo|Golpe do cadarço… nó de *mãe*!|1.3
narradora|Nó de mãe é aquele que ninguém desamarra. Nem a *mãe*.
secador|Está apertado! Eu estou _superaquecendo_!
narradora|E o dragão queimou o *fusível*.
nina|Você conseguiu! E sem nenhum *pelo*!
tufo|Com licença. O Cláudio *ajudou*.
narradora|A cidade aplaudiu. Todos de olhos fechados. Por *respeito*.
pulga|Gente, olha o castelo! O que é _aquilo_?
narradora|No alto da torre, o rei colocou a cabeleira. E a cabeleira… colocou o _rei_.|.7
rei|Por que é que ela está me _apertando_?
narradora|E a peruca… abriu os *olhos*.|.7'''
E[7]='''
narradora|A Peruca tinha trinta metros de altura. E não tinha *dono*.
peruca|Eu fui puxada. Eu fui esticada. Eu fui _humilhada_. Agora, quem penteia sou *eu*.
narradora|Primeiro, ela amarrou o castelo. Depois, a ponte. Depois, até o *rio*.
rei|Socorro! Ela está me fazendo uma _trança_!
tufo|Aquele é o meu *pelo*!
rei|Não! Esse cabelo é *meu*!
narradora|E era verdade. Há muito tempo, aquela cabeleira era do *rei*.
rei|Eu dizia que ela era feia. Eu escondia ela no _chapéu_.|.4
narradora|E, numa noite, o cabelo fez a mala… e foi _embora_.|.5
narradora|Andou na chuva. E encontrou um menino magrinho, tremendo de *frio*.|.6
tufo|Eu achei que eu tinha *nascido* assim.
pulga|E eu achei que era o *ovo*.
nina|Tufo, ela vai _esmagar_ a cidade!
tufo|Mas eu só tenho o *Cláudio*.
narradora|Um fio. Contra dez *milhões*.
peruca|Um fiozinho? Que _fofo_.
tufo|Cláudio… chegou a sua *hora*.
tufo|Golpe final… o último *fio*!|1.5
narradora|O Cláudio esticou. Esticou. Deu a volta na Peruca. E fez… um *laço*.|.5
peruca|Isso é… um *lacinho*?|.5
narradora|Ninguém nunca tinha enfeitado a Peruca. Só _apertado_.|.4
nina|Majestade! É agora! Pede *desculpa*!
rei|Desculpa. Você nunca foi feia. Eu é que tinha _medo_ de ser diferente.|.7
narradora|A Peruca chorou. Chorou *xampu*.
tufo|Pode voltar para ele. Eu aprendi a dar nó *sozinho*.|.5
narradora|O cabelo pensou. E fez uma coisa que ninguém esperava. Ele se *dividiu*.
narradora|Um pouco para o Tufo. Um pouco para o rei. E um bigode para cada *cidadão*.
nina|O meu é *ruivo*!
rei|A lei mudou! Agora, cada um usa o cabelo que *quiser*!
pulga|E eu ganhei uma *cobertura*!
narradora|E foi assim que o guerreiro peludo amarrou a sua última vítima. Com um *abraço*.|.6
nina|E o *Cláudio*?
narradora|O Cláudio virou *prefeito*.|.5
claudio|Boa noite. Vamos falar de _imposto_.|.6'''
if __name__=='__main__': faz(E,V,'pel')
