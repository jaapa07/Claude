# PEIDÃO GENIAL: 7 episódios. Roda de dentro de story/heroi: python3 ../genial/roteiros.py [N...]
import sys; sys.path.insert(0,'.')
from serie import faz
A,B='ref/voz1.wav','ref/voz2.wav'
V={'narradora':(None,.92,.5),'beto':(B,1.22,.75),'duda':(None,1.16,.75),'valtinho':(A,1.08,.75),'pacoca':(A,1.38,.55),'norma':(None,.8,.55),'diretor':(B,.74,.6),'cifrao':(A,.8,.55),'fedorao':(B,.6,.8)}
# voz|texto (*amarelo*, _vermelho_)|pausa depois
E={}
E[1]='''
narradora|Toda sala de aula tem um silêncio *sagrado*. O silêncio da prova de matemática.|1.5
narradora|Todo mundo olhou para o _Beto_.
beto|Dessa vez, não fui eu! Foi a *cadeira*!
valtinho|Foi o Beto! O Beto é um _peidão_!
narradora|A turma inteira riu. Até o retrato na *parede* riu.
valtinho|Peidão! Peidão! _Peidão_!
norma|Silêncio! Abram as janelas. E, depois, abram o _telhado_.
narradora|O Beto tinha dez anos, nota dez em tudo, e um intestino com opinião *própria*.
beto|Professora, eu posso ir ao *banheiro*?
norma|Beto, você pode ir para _casa_.
narradora|Ninguém sentava perto dele. Tinha a fileira um, a fileira dois… e a zona de _evacuação_.
narradora|Só uma pessoa sentava ao lado dele. Era a menina *Duda*.
duda|Oi! O meu nariz é entupido desde o dia em que eu *nasci*!|.4
beto|Você não sente *nada*?
duda|Eu sinto *amizade*.|.5
pacoca|E eu sinto _tudo_.
narradora|Aquele era o Paçoca, o hamster da turma. Ele corria na roda, e ninguém sabia o *motivo*.||Aquele era o Paçoca, o rámister da turma. Ele corria na roda, e ninguém sabia o motivo.
pacoca|Eu corro para longe. A roda é que não *ajuda*.
narradora|No recreio, o Valtinho pegou o *microfone* da escola.
valtinho|Atenção, escola! O Beto vai fazer uma apresentação! De _gás_!
narradora|Quatrocentas crianças taparam o nariz. Ao mesmo *tempo*.
beto|Eu queria ser _invisível_.
pacoca|Invisível não resolve, amigo. O problema é o _cheiro_.
narradora|Naquela tarde, o Beto ficou sozinho na sala. E soltou um. Bem *triste*.|1.5
narradora|E a lâmpada queimada, lá no teto… *acendeu*.|1.0
beto|Paçoca… você *viu* isso?
pacoca|Eu vi. E, infelizmente, eu também _senti_.|.6'''
E[2]='''
narradora|No dia seguinte, o Beto chegou na escola com um segredo. E com dois pratos de *feijão* na barriga.
beto|Duda, eu preciso te mostrar uma *coisa*.
duda|Se for uma lagartixa, eu já *vi*.
narradora|Os dois se trancaram no *laboratório*. O Paçoca foi junto. Contra a vontade.
beto|Segura esta lâmpada. E não faz *pergunta*.|1.6
duda|Beto! Você é uma _tomada_!
narradora|Eles testaram tudo. O feijão acendia uma lâmpada. O ovo ligava o *ventilador*.
duda|E o que é que o repolho *liga*?|1.6
narradora|O repolho ligou o alarme de _incêndio_.
pacoca|Eu sou pequeno, gente. O meu pulmão é do tamanho de uma _ervilha_.
narradora|O Beto anotou tudo no *caderno*. Conta, desenho, seta, mais conta.
duda|Você fez isso tudo de *cabeça*?
beto|É só a força do gás, vezes o tempo, dividido pela _vergonha_.
narradora|Foi aí que a Duda entendeu. O gás era comum. Genial… era o *menino*.|.5
norma|O que é que está acontecendo _aqui_?
beto|Nada, professora! É um trabalho sobre… o *vento*!
norma|Ótimo. Então, você vai apresentar na feira de *ciências*.
beto|Na frente da escola _inteira_?
norma|E do prefeito. E da *televisão*.
narradora|O Valtinho estava atrás da porta. E ele escutou… _tudo_.
valtinho|O peidão vai aparecer na televisão? Ah, eu não _perco_ isso.
duda|Beto, a gente precisa construir uma *máquina*.
beto|Eu já desenhei. Vai precisar de um capacete, uma mangueira… e um *penico*.
narradora|Eles trabalharam a noite toda. E, às seis da manhã, ela ficou *pronta*.
beto|Eu apresento… a Turbo Pum *Três Mil*!
pacoca|Três mil? E o que foi que aconteceu com as *outras*?|.5
duda|A gente não fala sobre _isso_.|.6'''
E[3]='''
narradora|A feira de ciências tinha um vulcão, outro vulcão, mais um vulcão… e tinha também o *Beto*.
diretor|Bem-vindos! Este ano, temos doze vulcões! E uma coisa com um _penico_.
narradora|O Valtinho chegou antes de todo mundo. E trocou o feijão do Beto… por _pimenta_.
valtinho|Hoje, o peidão vai pegar _fogo_.
beto|Boa tarde. O meu nome é Beto. E eu transformo vergonha em *energia*.
narradora|Ninguém bateu palma. Lá no fundo, uma avó _tossiu_.
duda|Come o feijão, Beto! A plateia está *esperando*!
beto|Esse feijão está meio… está muito… está _quente_!|.6
pacoca|Eu vou me esconder dentro do *vulcão*.
narradora|A barriga do Beto fez um barulho que não existe em nenhum *idioma*.|1.2
beto|Todo mundo para _trás_!|3.0
narradora|A máquina voou. Os doze vulcões entraram em erupção. E o prefeito perdeu a *peruca*.
diretor|O meu _ginásio_!
valtinho|Viram só? Ele é um perigo! Ele é um _peidão_!
narradora|E a escola inteira repetiu. Peidão. Peidão. _Peidão_.
norma|Beto… vai para a _diretoria_.
beto|Eu só queria mostrar uma coisa *boa*.|.5
duda|Espera! Alguém trocou o feijão! Isso aqui é _pimenta_!
narradora|Mas ninguém escutou. Ninguém escuta quem senta do lado do _peidão_.
beto|Acabou, Duda. Eu nunca mais vou soltar *nenhum*.
duda|Beto, isso é impossível. Eu perguntei para a minha *médica*.
narradora|Ele guardou o caderno. Guardou a máquina. E passou uma semana inteira comendo *alface*.
pacoca|Uma semana de ar puro. Eu até _chorei_.
narradora|Só que, na sexta-feira, às oito da noite, a cidade inteira fez um *barulho*.|.8
narradora|Era o barulho de tudo… _desligando_.|1.0
duda|Beto… você está com *fome*?|.6'''
E[4]='''
narradora|A cidade estava sem luz. Sem elevador. Sem televisão. E, pior… sem *internet*.
diretor|Socorro! Eu estou preso no elevador! Com a minha _sogra_!
narradora|No hospital, o gerador tossiu. Tossiu de novo. E _apagou_.
norma|Tem um bebê nascendo lá dentro! No _escuro_!
narradora|O Valtinho estava na porta. O bebê era a irmãzinha *dele*.
valtinho|Alguém ajuda a minha _mãe_!|.5
duda|Beto! Só você consegue acender esse *hospital*!
beto|Eu não consigo. Eu comi alface a semana _inteira_.
duda|Então, come! Come *tudo*!
narradora|A rua inteira abriu a geladeira. Veio feijão. Veio ovo. Veio uma maionese de _domingo_.
pacoca|Domingo de que *mês*?
beto|Liga a mangueira. Bota o capacete. E, Duda… tira todo mundo de _perto_.
duda|Turbo Pum Três Mil… *ligada*!
beto|Por todo mundo que já riu de *mim*!|3.2
narradora|Acendeu o corredor. Acendeu a sala. Acendeu o hospital *inteiro*.
norma|Nasceu! É uma *menina*!
narradora|E, quando ela respirou pela primeira vez… bom. Ela _chorou_ muito.
pacoca|Oi, menina. Não se assusta. O mundo cheira *assim* mesmo.
narradora|Depois, acendeu a rua. Acendeu o bairro. E, no fim, a *cidade* toda.
diretor|O elevador abriu! Eu estou *livre*!
valtinho|Beto… você salvou a minha *irmã*.
beto|E como é que ela vai se *chamar*?
valtinho|A minha mãe escolheu… *Luz*.|.6
narradora|E a cidade inteira gritou a mesma palavra. Só que, agora, com *carinho*.
valtinho|Peidão! Peidão! *Peidão*!
narradora|E, dentro de um carro muito comprido, um homem de gravata sorriu. Com dente de _ouro_.
cifrao|Esse menino não é um menino. É um _cofre_.|.6'''
E[5]='''
narradora|Em um dia só, o Beto já era *famoso*. Teve entrevista, camiseta e boneco que apita.
valtinho|Eu sempre acreditei nele! Eu sou o melhor *amigo*!
duda|Você trocou o feijão dele por _pimenta_!
valtinho|Era só um *tempero*.
cifrao|Boa tarde, campeão. Eu sou o Doutor *Cifrão*. Eu compro coisas.
beto|Que tipo de *coisa*?
cifrao|Tudo o que tem preço. E, principalmente… o que ainda não _tem_.
narradora|Ele abriu uma mala. Dentro, tinha um contrato de novecentas *páginas*.
pacoca|Eu li a letra miúda. Aqui diz que a sua barriga pertence à _empresa_.
beto|Mas aqui diz que eu ganho uma *piscina*.
duda|Beto, não assina! Ele não quer você. Ele quer o _gás_!
beto|Você está com inveja. Todo mundo me *adora* agora.
narradora|A Duda não falou nada. E olha que ela fala até _dormindo_.|.7
narradora|E o Beto… _assinou_.
narradora|Ganhou terno. Ganhou motorista. E ganhou um assessor só para pedir *desculpa* por ele.
cifrao|Senhoras e senhores, chegou o novo pum em lata! O nome dele é Pum *Premium*! Só cem reais!
narradora|As pessoas compravam, abriam… e desmaiavam com *elegância*.
cifrao|Tem sabor campo. Tem sabor praia. E tem sabor reunião de _família_.
narradora|Só que vender uma latinha por dia era pouco. O Doutor Cifrão queria um _milhão_.
cifrao|Beto, venha conhecer a sua nova *sala*.
narradora|A sala não tinha janela. Tinha uma cadeira, um cano… e uma montanha de *feijão*.
beto|E a minha *piscina*?
cifrao|Também é de _feijão_.|.5
narradora|A porta fechou. E a maçaneta só existia do lado de _fora_.|.9
beto|Duda… você tinha *razão*.
narradora|Mas a cadeira do lado estava _vazia_.|.8'''
E[6]='''
narradora|No café da manhã, feijão. No almoço, feijão. E a sobremesa… era feijão com _chantilly_.
cifrao|Mais rápido! Eu já vendi dez mil *latas*!
beto|Eu quero ir para *casa*.
cifrao|Casa? Isso está na página oitocentos. Você não _leu_?
narradora|Do lado de fora, a Duda olhava a fábrica. Com raiva. E com *saudade*.
pacoca|Ele foi um bobo. Mas ele é o *nosso* bobo.
valtinho|Eu quero ajudar. Eu conheço todas as portas que não pode *abrir*.
duda|Você? O campeão mundial de _maldade_?
valtinho|Ele acendeu a luz para a minha *irmã* nascer.|.5
narradora|Eles entraram pelo cano. De verdade. Era um cano muito _feio_.
pacoca|Menina do nariz entupido, me leva no *colo*.
narradora|Lá dentro, tinha um tanque do tamanho de um prédio. Com um mês inteiro de gás _preso_.
duda|Beto! A gente veio te *buscar*!
beto|Duda! Me desculpa! Eu fui um _peidão_!
duda|Isso você sempre foi. O problema é que você ficou muito _metido_.|.5
cifrao|Ninguém sai daqui! Esse gás é _meu_!
narradora|Ele puxou a alavanca errada. E o tanque começou a _tremer_.|1.0
beto|A pressão passou do limite! Eu fiz a conta! Isso vai _explodir_!|2.8
narradora|Mas o gás não foi embora. Ele se juntou. Abriu os olhos. E ficou de *pé*.|.6
fedorao|Eu sou… o _Fedorão_!
pacoca|Eu quero a minha *roda* de volta.
fedorao|Um mês preso numa lata! Agora, quem fica presa… é a _cidade_!
cifrao|Calma! A gente pode assinar um *contrato*!
narradora|O Fedorão comeu o contrato. As novecentas páginas. E arrotou a _multa_.|.8
beto|Ele é feito de tudo o que eu segurei. Toda a minha _vergonha_.
duda|Então, como é que a gente *vence* isso?
beto|Eu não sei. Pela primeira vez… a conta não *fecha*.|.6'''
E[7]='''
narradora|O Fedorão cobriu o sol. Os passarinhos voltaram a pé. E as flores pediram _demissão_.
fedorao|Respirem! Respirem bem _fundo_!
beto|Turbo Pum Três Mil! Força *total*!|2.0
narradora|O Fedorão engoliu tudo. E ficou _maior_.
fedorao|Obrigado. Eu estava com *fome*.
beto|A culpa é minha. Eu sou só um _peidão_.
narradora|A escola inteira estava escondida no *ginásio*. Em silêncio. O mesmo silêncio da prova.|.5
narradora|E, naquele silêncio sagrado… alguém *soltou* um.|1.6
narradora|Todo mundo procurou o Beto. Mas o Beto estava lá _fora_.|.9
valtinho|Gente… fui *eu*.
valtinho|E, naquele dia da prova… também fui _eu_.|.7
duda|Você deixou o Beto levar a *culpa*? O ano inteiro?
valtinho|Eu fiquei com medo de vocês rirem de _mim_.
norma|Já que hoje é o dia da verdade… aquele barulho do giz nunca foi o *giz*.
diretor|E a sirene do recreio… sou *eu*.|.5
pacoca|A minha roda faz barulho. Mas nem todo barulho é da *roda*.
narradora|Um por um, todo mundo levantou a *mão*. Quatrocentas crianças. Nove professores. E um hamster.
beto|Espera! Ele é feito de vergonha! Se ninguém tiver vergonha… a conta *fecha*!
duda|Escola! Todo mundo junto! Quando chegar no *três*!
norma|Um. Dois. *Três*!|3.4
fedorao|Não! Por que é que vocês estão… _rindo_?
narradora|Estavam rindo, sim. Mas, dessa vez, ninguém ria do Beto. Todo mundo ria *com* ele.
narradora|E o Fedorão foi ficando pequeno, bem pequeno. No fim, ele coube dentro de um *pote*.
fedorao|Eu posso morar no *laboratório*?
narradora|Hoje, ele acende a escola inteira. De graça. E quem limpa os banheiros é o Doutor _Cifrão_.
narradora|O Beto ganhou uma medalha. E um convite para estudar onde os *gênios* estudam.
beto|Sem a minha amiga Duda, eu não vou para lugar *nenhum*.
duda|Gente, olha só! O meu nariz *desentupiu*!|1.2
duda|Nossa! Beto… era isso o tempo _todo_?
beto|O ano *inteiro*.|.5
duda|Eu sento do seu lado mesmo *assim*.|.7
narradora|E, na segunda-feira, teve prova de matemática. Aquele silêncio *sagrado*.|1.7
norma|Muito bem. Quem é que *foi*?|.6
narradora|E a turma inteira… levantou a *mão*.|.7'''
if __name__=='__main__': faz(E,V,'gen')
