# VIRA-LATA: 10 episódios. O menino do sapato trocado e o cachorro caramelo. Roda de dentro de story/heroi: python3 ../viralata/roteiros.py [N...]
import sys; sys.path.insert(0,'.')
from serie import faz
A,B='ref/voz1.wav','ref/voz2.wav'
V={'narradora':(None,.92,.5),'tomas':(B,1.2,.75),'farofa':(A,.96,.65),'mae':(None,1.02,.5),'enrico':(A,1.14,.7),'valentina':(None,1.2,.6),'helena':(None,1.1,.8),'diretora':(None,.76,.55),'antenor':(B,.76,.65),'falcao':(A,.8,.55),'locutor':(B,.88,.75)}
# voz|texto (*amarelo*, _vermelho_)|pausa depois
E={}
E[1]='''
narradora|Este é o Tomás. Hoje, ele entra na escola mais chique do país. De _cara_ no chão.|.6
tomas|Foi de propósito! É assim que entra gente *importante*!
narradora|O Tomás ganhou uma bolsa no Colégio Monte Dourado. Lá, até o lixo tinha *motorista*.
narradora|O uniforme era emprestado. Cabiam dois meninos lá *dentro*.
narradora|E os sapatos vieram de uma doação. Um vermelho. E um *azul*.
enrico|Olha só! O sapato dele veio com _defeito_!
valentina|Querido, o circo fica na *outra* rua.
narradora|Todo mundo riu. E, bem nessa hora, a sola do sapato vermelho… *abriu*.|1.2
narradora|Ficou igualzinha a uma _boca_.
tomas|Gente… o meu sapato está com *fome*.|.8
narradora|Ninguém riu. Só uma menina, lá no fundo, *quase* riu.
helena|Desculpa! É que ele tem mais dente que o meu *tio*!
diretora|Silêncio! Aqui, nós rimos só na sexta-feira. Das três às três e *quinze*.
enrico|Qual é o seu sobrenome, _vira-lata_?
tomas|É Silva. E qual é o *seu*?
enrico|Eu tenho *quatro* sobrenomes!
tomas|Puxa. Quatro… e nenhum deles é _educado_?|.8
narradora|Foi a melhor resposta do dia. E custou o _lanche_ dele.
narradora|Na saída, todo mundo foi embora de carro. Um menino foi de *helicóptero*.
narradora|O Tomás foi a pé. Na chuva. Com o sapato de boca _aberta_.|.8
tomas|Pode rir, sapato. Mas ri *direito*.|.7
narradora|Ele sentou na calçada. E dividiu o último pedaço de pão com um cachorro *caramelo*.
tomas|Eu acho que eu não nasci para _isso_.|1.0
farofa|Nasceu, sim. E esse pão está _duro_.|1.0
tomas|Você… você _falou_?
farofa|Falei. Agora, fecha essa boca. A sua e a do *sapato*.|.6'''
E[2]='''
tomas|Gente do céu! O cachorro fala! O cachorro _fala_!
farofa|Grita mais alto. O outro bairro ainda não *ouviu*.
narradora|O Tomás levou o cachorro para casa. Deu banho, deu comida e deu um *nome*.
tomas|Você vai se chamar *Farofa*.
farofa|Eu tinha pensado em *Alexandre*.
narradora|A casa tinha um cômodo só. A sala era o quarto. E o quarto era a *cozinha*.
mae|Filho, de onde veio esse *cachorro*?
tomas|Mãe, ele fala! Fala, Farofa! _Fala_!
farofa|Au! Au! Au!|.8
mae|Que bonitinho. Agora, vai *dormir*, filho.
narradora|A mãe dele costurava até as duas da manhã. E colava o sapato até as *três*.
farofa|Menino, eu tenho um faro especial. Eu farejo o *futuro*.
tomas|E o meu futuro tem cheiro de *quê*?
farofa|O seu futuro cheira a *pastel*.|.8
tomas|Eu vou vender *pastel*?
farofa|Não sei. O faro é bom, mas não vem com _legenda_.
narradora|No dia seguinte, a aula era sobre as *férias*.
valentina|Eu fui para Paris. Achei _pequeno_.
enrico|Eu fui esquiar na Suíça. O meu pai comprou a *montanha*.
diretora|E você, Tomás? Para onde você *foi*?|1.0
narradora|Ele travou. E o Farofa apareceu na _janela_.
farofa|Regra número um. Quem conta a piada primeiro é o *dono* dela.|.7
tomas|Eu fui para a fila do *posto*. Quatorze dias, com tudo incluso!|.8
tomas|Tinha vista para a parede. E, no último dia… eu fui *atendido*!|1.1
narradora|A Helena riu. O zelador riu. E até a Valentina riu, *escondida*.
enrico|Vocês estão rindo _dele_!
tomas|Não. Dessa vez, eles estão rindo *comigo*.|.8
farofa|Olha aí o cheiro. É *pastel*.|.6'''
E[3]='''
narradora|O Enrico convidou a escola inteira para a festa dele. Até o *Tomás*.
enrico|Pode vir. Vai ser muito _engraçado_.
farofa|Isso cheira a _armadilha_. E a camarão.
narradora|A casa tinha três piscinas. Uma para nadar, uma para olhar e uma para o *cavalo*.
narradora|O Tomás mal entrou. E alguém colocou uma *bandeja* na mão dele.
valentina|Garçom! Eu quero um suco sem _suco_.
tomas|Mas eu sou *convidado*!
enrico|Com esse sapato? Você é convidado a _servir_!|.8
narradora|Todo mundo pegou o celular. Era a hora dele _chorar_.|.7
farofa|Regra número dois. Tropeçou? Faz virar *dança*.
tomas|Boa noite, senhoras e senhores! Eu serei o pior garçom da vida de *vocês*!
narradora|Ele serviu água no chapéu. E serviu camarão no *bolso*.
tomas|O senhor pediu gelo? Tem um aqui na minha *meia*!
narradora|Uma tia riu. Um tio engasgou. E o cavalo saiu da piscina para *assistir*.
helena|Moço! O meu prato está _vazio_!
tomas|Isso é comida chique, senhora. Quanto mais caro, menos *vem*!|.9
narradora|A festa inteira batia palma. Ninguém olhava mais para o _Enrico_.
enrico|Essa festa é _minha_!
narradora|Ele correu para empurrar o Tomás. Mas o Farofa tinha deixado um *presente* no chão.|1.8
enrico|Que nojo! Isso aqui é _cocô_?
farofa|É arte *moderna*.|.7
narradora|No fim da noite, o pai do Enrico quis *pagar* o garçom.
tomas|Eu não sou garçom, senhor. Eu sou *convidado*.|1.0
narradora|E ele levou um camarão no guardanapo. Para a *mãe*.|.7
mae|Filho, isso é um *camarão*! E como foi a festa?
tomas|Foi boa, mãe. Eles *riram*.|.9
narradora|Ela não perguntou do quê. Mas, naquela noite, usou o dobro da *cola*.|.7
farofa|Amanhã, às oito da noite. Eu farejei um *palco*.|.6'''
E[4]='''
narradora|O palco ficava nos fundos de uma pizzaria. Entre o forno e o _banheiro_.
farofa|Está sentindo? É o cheiro do *futuro*.
tomas|Isso é cheiro de _esgoto_!
farofa|O futuro passa por *lá*.
antenor|Boa noite! Hoje o microfone está aberto! Quem tem *coragem*?
narradora|De dia, o seu Antenor era o porteiro da escola. De noite, ele era *apresentador*.
antenor|Com vocês… o menino do sapato *colorido*!
narradora|Tinha nove pessoas na plateia. Três estavam _dormindo_.
tomas|Oi. Oi, gente. Vocês já viram um… *pombo*?|1.6
narradora|Silêncio. Uma azeitona caiu no _chão_.|1.2
tomas|Então. O pombo… tem… _asa_.|1.4
narradora|Um homem pediu a conta. Ele tinha acabado de *chegar*.
tomas|Por que é que o pombo… desculpa, eu esqueci a _piada_.|1.0
narradora|Só uma pessoa riu a noite toda. Mas era da mesa do *lado*.
narradora|Ele saiu correndo pela porta dos fundos. E chorou do lado do _lixo_.
tomas|Foi a pior noite da minha *vida*!
farofa|Foi mesmo. Eu quase virei _gato_.|.8
tomas|Era para você dizer que foi *bom*!
farofa|Regra número três. Todo mundo é ruim *antes*.|.8
farofa|Você falou de pombo. Cadê a *sua* vida?
tomas|A minha vida não tem _graça_.
farofa|Ontem, você tomou banho de caneca cantando *ópera*.|.6
narradora|Nessa hora, o seu Antenor apareceu. Com um pedaço de *pizza*.
antenor|Eu já vi mil pessoas naquele palco. Só sete *voltaram*.
tomas|E o que aconteceu com as *sete*?
antenor|As sete ficaram *boas*.|1.0
narradora|O Tomás pegou um caderno. E escreveu tudo o que já tinha _doído_.|.7
enrico|Olha o que eu filmei. Vamos ver quem é que ri *agora*.|.6'''
E[5]='''
narradora|Na sexta-feira, o Tomás acordou *famoso*. Do pior jeito _possível_.
narradora|O vídeo do pombo tinha dois milhões de visualizações. E uma *musiquinha*.
valentina|Olha lá! É o menino do _pombo_!
narradora|Fizeram a camiseta do pombo. A dança do pombo. Um pombo de verdade pediu *desculpa*.
enrico|Faz o pombo para a gente, _vira-lata_!
narradora|A escola inteira cantou. Até a estátua do *fundador*.|.6
tomas|Eu não volto mais para aquela _escola_!
narradora|Ele se escondeu debaixo da cama. Mas a cama era o *sofá*. Metade dele ficou para fora.
mae|Filho, a sua perna está *aparecendo*.
tomas|Mãe, está todo mundo rindo de _mim_.|.7
mae|Sabe o que eu faço quando a linha *embola*?
tomas|A senhora joga _fora_?
mae|Não. Eu puxo a ponta certa. E ela vira *roupa*.|1.0
narradora|De madrugada, ele ouviu um barulho. Era ela. Colando o sapato de *novo*.
narradora|Os dedos dela tinham cola. E um monte de furinho de _agulha_.|1.0
tomas|Farofa… qual é a ponta *certa*?
farofa|Regra número quatro. Se eles vão rir, *você* escolhe do quê.|.6
narradora|No dia seguinte, ele entrou na escola. Vestido de *pombo*.|1.6
diretora|Tomás! Que falta de _postura_ é essa?
tomas|Desculpa, diretora! É que eu durmo no *fio*!
tomas|Bom dia, meus fãs! Autógrafo, só com *milho*!|.8
narradora|A escola caiu na gargalhada. Mas, agora, quem mandava na piada era *ele*.
enrico|Para! Não é para _gostar_ dele!
helena|Faz mais uma! Eu estou *filmando*!
narradora|O segundo vídeo teve vinte milhões. E um título *novo*.
narradora|Ele virou o menino que riu *primeiro*.|.8
antenor|Tomás! Tem fila na porta da pizzaria! Dobrando a *esquina*!|.6'''
E[6]='''
narradora|A pizzaria tinha nove cadeiras. E trezentas *pessoas*.
antenor|Tem gente sentada no _forno_! Está desligado. Eu acho.
tomas|Farofa, eu vou _desmaiar_.
farofa|Regra número cinco. Acha um rosto que você *ama*. E conta para ele.
narradora|Lá no fundo, em pé, de avental… estava a *mãe* dele.|.9
tomas|Boa noite! Eu sou o Tomás. E estes são os meus *sapatos*!
tomas|Um é vermelho, o outro é azul. Eles não se falam desde a _doação_!|1.1
narradora|A primeira risada veio lá do fundo. E era da *mãe*.
tomas|Na minha escola, um menino tem três piscinas. E toma banho de _perfume_!|1.0
tomas|Ele me perguntou quantos banheiros eu tenho. Eu falei: depende. Quantas _barrigas_ você tem?|1.2
narradora|O povo chorava de rir. Um homem riu tanto que perdeu a _sobrancelha_.
tomas|E, se alguém aí riu do meu sapato… pode rir! Mas ri *direito*!|1.4
narradora|O sapato abriu a boca. E a pizzaria veio _abaixo_.|.8
narradora|Foram dez minutos de palmas. Quem contou foi o *Farofa*.
mae|Esse menino aí… é o *meu* filho.|1.0
narradora|Na saída, tinha um homem de óculos escuros. De _noite_.
falcao|Eu sou o Falcão. Eu fabrico *estrelas*.
falcao|Programa de televisão. Contrato. E sapato *novo*.
tomas|Um sapato *novo*?
falcao|Só tem um detalhe. O cachorro não _combina_.|.8
farofa|Esse homem não tem cheiro de _nada_. Isso é grave.
tomas|Farofa, é a *televisão*!
farofa|Eu sei. E eu não estou sentindo cheiro de *pastel*.|1.0
narradora|O Tomás olhou para a mãe. Olhou para as mãos *dela*.|.8
tomas|Com esse dinheiro, ela nunca mais vai colar _sapato_.|.8
narradora|E ele assinou. Sem ler a última _página_.|.7'''
E[7]='''
narradora|O sapato novo brilhava tanto que dava para se ver nele. Mas ele não se _reconhecia_.
falcao|Cabelo novo. Roupa nova. E *dente* novo.
tomas|Mas esse dente já era *meu*!
narradora|Ensinaram ele a andar, a sorrir e a nunca mais falar em _pastel_.
falcao|E aqui estão as suas *piadas*.
tomas|Mas essas piadas são sobre gente como a minha _mãe_.|.8
falcao|É disso que o povo _ri_, garoto.
farofa|Regra número seis. Nunca ria de quem te deu *colo*.|.7
tomas|Você é só um cachorro! O que é que você entende de _televisão_?|1.1
narradora|O Farofa não respondeu. Foi a primeira vez que ele ficou *quieto*.|1.0
locutor|Ao vivo, para o país inteiro! Com vocês, o *Tomás* Silva!
narradora|Na primeira fila, estava a mãe dele. De vestido novo. Costurado por *ela*.|.8
tomas|Sabe a minha mãe? Ela costura tão mal… que a linha pediu _demissão_!|1.1
narradora|A plateia riu. Riu muito. E ele _continuou_.
tomas|Ela cola sapato de madrugada! Parece até uma _assombração_!|1.1
narradora|Todo mundo estava rindo. Menos uma *pessoa*.|1.2
narradora|A mãe dele levantou. Ajeitou o vestido. E saiu, bem _devagar_.|1.5
tomas|Mãe? Mãe, é só uma _piada_!|1.0
falcao|Continua, garoto! A audiência está _subindo_!
narradora|Em casa, o Enrico assistia sozinho. E desligou a *televisão*.
enrico|Ele ficou igualzinho a _mim_.|1.0
narradora|O Tomás olhou para baixo. E não reconheceu os próprios _pés_.|1.0
narradora|Ele correu até a rua. Mas ela já tinha ido _embora_.
tomas|Farofa! Farofa, me *ajuda*!|1.1
narradora|Mas, na porta, só tinha uma _coleira_.|1.3
narradora|E, no lixo do estúdio… um sapato vermelho. De boca _fechada_.|1.0'''
E[8]='''
narradora|Às três da manhã, não tinha barulho de *cola* na casa.|.7
tomas|Mãe… a senhora está *acordada*?
mae|Estou acordada, filho.|.8
tomas|Eu fiz todo mundo rir da _senhora_.
mae|Fez. E sabe o que doeu? É que a piada nem era *sua*.|1.2
tomas|Por favor, me *perdoa*.
mae|Eu já perdoei. Mas você vai lavar a louça até os quarenta *anos*.|1.0
narradora|De manhã, ele devolveu o sapato, o contrato e o *dente*.
falcao|Se você sair por essa porta, nunca mais vai ser _ninguém_!
tomas|Eu já fui ninguém. A comida era *melhor*.|1.0
narradora|E ele foi procurar o *Farofa*.
narradora|Procurou na praça, no mercado e na fila do *posto*.
tomas|Vocês viram um cachorro caramelo? Ele é muito _mal-educado_!
narradora|Apareceram quarenta e dois cachorros caramelos. Nenhum deles _falava_.|.9
helena|Eu fiz um cartaz! Eu desenhei o *Farofa*!
tomas|Helena… isso é uma _batata_.
helena|É uma batata com *saudade*!
narradora|Até a Valentina ajudou. Ela emprestou o *motorista*.
enrico|Tomás! Eu vi o seu cachorro! Ele está na porta da *escola*!
tomas|Por que você está me *ajudando*?
enrico|Porque eu tenho três piscinas. E ninguém para nadar _comigo_.|1.2
narradora|O Farofa estava lá. Na chuva. Na mesma *calçada*.|1.0
tomas|Farofa! Me desculpa! Você tinha *razão*!|1.0
narradora|O cachorro olhou para ele. Abanou o rabo. Abriu a boca. E *falou*…|.9
farofa|Au! Au! Au!|1.5
tomas|Fala comigo, Farofa. Por favor… _fala_ comigo.|1.3'''
E[9]='''
narradora|Fazia uma semana que o Farofa não falava. Ele só _latia_.
tomas|Qual é a regra número sete? Late uma vez para sim e duas para *não*!
farofa|Au! Au! Au!|.7
tomas|Três? O que é que quer dizer _três_?
narradora|Ele tentou de tudo. Cócegas, biscoito e curso de *inglês*.
antenor|Menino, sábado é o Festival do Riso! No maior teatro da *cidade*!
tomas|Eu não posso ir. Sem o Farofa, eu não sei ser _engraçado_.|.9
helena|Tomás, eu preciso mostrar uma *coisa* para você.|.7
narradora|A Helena tinha filmado tudo. Desde o primeiro *dia*.
helena|Olha só este vídeo. É o dia da *chuva*.|.9
narradora|No vídeo, tinha um menino, um cachorro e um pedaço de *pão*.|.7
tomas|Nasceu, sim. E esse pão está _duro_.|1.6
tomas|Espera. Essa voz… é a *minha* voz.|1.3
helena|Sempre foi *você*, Tomás.|.9
narradora|Ela mostrou a escola. Mostrou a festa. Mostrou o lixo da *pizzaria*.|.6
tomas|Regra número três. Todo mundo é ruim *antes*.|1.2
narradora|Toda vez que o cachorro falava… era a boca dele que se _mexia_.|1.2
tomas|Quer dizer que eu estou ficando _maluco_?
helena|Não. Você só não acreditava em você. Então, colocou a sua voz em quem *acreditava*.|1.4
tomas|Então, aquelas regras… eram todas *minhas*?|1.0
narradora|O cachorro lambeu o nariz dele. Essa ideia, sim, foi do *cachorro*.|1.0
mae|Filho, a sola do sapato abriu de _novo_.
tomas|Deixa assim, mãe. Ele tem muita coisa para *dizer*.|1.0
narradora|Só tinha um problema. O dono do festival era o _Falcão_.
falcao|Que pena, garoto. O seu nome não está na _lista_.|.8
enrico|O nome dele, não. Mas o *meu* está.|.7'''
E[10]='''
narradora|O maior teatro da cidade. Duas mil pessoas. E um menino de sapato *trocado*.
enrico|Boa noite. Eu tenho quatro sobrenomes. E nenhuma _piada_.
enrico|Por isso, eu dou a minha vez para o meu *amigo*.|1.0
falcao|Isso é contra as _regras_!
antenor|Eu sou porteiro há trinta anos! E esta porta está *aberta*!
tomas|Boa noite. Eu sou o Tomás Silva. E eu vim pedir *desculpa*.|1.0
narradora|O teatro inteiro ficou em silêncio. Até o *pombo*.
tomas|Eu contei uma piada sobre a minha mãe. E ela era _mentira_.
tomas|A verdade é que ela costura tão bem… que costurou um filho *inteiro*.|1.3
tomas|Sozinha. De madrugada. Com o que *sobrava*.|1.4
mae|Esse menino borrou a minha _maquiagem_!
tomas|Mãe, a senhora nem usa *maquiagem*!
mae|É cola, filho! É _cola_!|1.4
narradora|E o teatro explodiu de *rir*.|.6
tomas|Já me chamaram de _vira-lata_. E eu fui descobrir o que é isso.
tomas|Vira-lata é o cachorro que ninguém comprou. Mas que alguém *escolheu*.|1.4
narradora|A Helena chorou. A diretora chorou. E nem era *sexta-feira*.
diretora|Hoje, eu vou rir até as _quatro_!
tomas|Então, se alguém rir do seu sapato, da sua casa ou do seu *jeito*…
tomas|Levanta essa cabeça. E fala bem alto *comigo*!|.7
tomas|Pode rir! Mas ri *direito*!|2.0
narradora|Duas mil pessoas ficaram de pé. E cada uma tirou um *sapato*.|1.0
narradora|Elas trocaram com quem estava do lado. Um vermelho. Um *azul*.|1.0
valentina|Eu troquei o meu por um chinelo! Eu nunca fui tão *feliz*!
falcao|Garoto! Eu pago o _dobro_!
tomas|Obrigado. Mas o senhor não tem cheiro de _nada_.|1.0
narradora|Anos depois, ele abriu um teatro só dele. Criança não paga. Cachorro também *não*.
narradora|Na porta, tem uma estátua. De um sapato de boca *aberta*.|.8
narradora|E, do outro lado da rua… uma barraca de *pastel*.|1.5
tomas|Farofa… você estava *certo*.|1.2
narradora|A mãe dele nunca mais precisou colar sapato. Só colava quando dava *saudade*.|1.0
narradora|E o Farofa ficou velhinho, do lado do palco. Sem nunca mais dizer _nada_.|1.3
narradora|Porque todo mundo sabe que cachorro não _fala_.|1.6
farofa|Ele acreditou mesmo *nisso*.|1.8'''
if __name__=='__main__': faz(E,V,'vir')
