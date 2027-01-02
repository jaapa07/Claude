# O LOBO E O TREVO: 7 episódios, temporada fechada. Roda de dentro de story/heroi: python3 ../reinos/roteiros.py [N...]
import sys; sys.path.insert(0,'.')
from serie import faz
A,B='ref/voz1.wav','ref/voz2.wav'
V={'narradora':(None,.92,.55),'leif':(B,1.2,.75),'nia':(A,1.0,.75),'torvald':(B,.68,.65),'brana':(None,.78,.65),'corvo':(A,.76,.6),'astrid':(None,1.03,.5),'olaf':(A,.9,.8),'finn':(B,1.0,.8)}
# voz|texto (*amarelo*, _vermelho_)|pausa depois
E={}
E[1]='''
narradora|Este é o menino que podia acabar com a *guerra*. E esta é a menina que ia _acabar_ com ele.|.6
narradora|De um lado da ponte, o *Reino do Gelo*. Guerreiros nórdicos. Barba, machado e bafo de _peixe_.
narradora|Do outro lado, o *Reino do Trevo*. Guerreiros celtas. Tambor, flecha e pintura na _cara_.
narradora|A guerra já durava *doze anos*. E ninguém lembrava direito o _motivo_.
olaf|Foi por causa de uma _ovelha_!
finn|Foi por causa de um _queijo_!
narradora|Não foi. Mas isso, ninguém tinha coragem de *dizer*.|.8
narradora|O Leif tinha doze anos. E um machado maior do que *ele*.
torvald|Hoje você vira homem, meu *neto*. Acerta o primeiro celta que _aparecer_.
leif|Mas e se o primeiro celta for *legal*?
torvald|Não existe celta legal. Eles levaram a sua _mãe_.|.9
narradora|Do outro lado, a Nia ouvia a *mesma* história.
brana|Eles levaram o seu _pai_, Nia. Não perca essa *flecha*.
nia|Eu nunca erro, *vó*.|.7
narradora|O tambor bateu. O chifre tocou. E dois exércitos correram para o meio da _neve_.|.6
narradora|O Leif correu também. Só que para o lado *errado*. Atrás de um _choro_.
leif|Ei! Calma, pequeno. Eu também estou com *medo*.
narradora|Era um filhote de *lobo*. Preso no gelo. No meio da _guerra_.
nia|Larga o machado, nórdico! Ou eu _atiro_!|.8
leif|Eu largo. Mas me ajuda a tirar ele *daqui*?
nia|Você é o pior guerreiro que eu já _vi_.
leif|Eu sei. O meu avô *também* sabe.
narradora|Ela podia atirar. Ele podia fugir. Os dois se *ajoelharam*.|.6
narradora|O lobinho saiu. E, do pescoço do Leif, escapou um *medalhão*. Partido ao _meio_.
nia|Onde você _roubou_ isso?
leif|Não roubei. Estava comigo quando eu *nasci*.
narradora|A Nia ficou branca. E puxou do pescoço a *outra metade*.|1.2
narradora|As duas encaixaram. E, pela primeira vez em doze anos, parou de *nevar*.|.9'''
E[2]='''
narradora|Dois inimigos. Um medalhão. E um lobo que acabou de fazer pipi na _ponte_.
nia|Se alguém perguntar, eu _acabei_ com você.
leif|E se alguém perguntar, eu *corri*. Vão acreditar.
narradora|Combinaram de se ver de novo. À noite. Embaixo da *ponte*.
narradora|O Leif levou peixe seco. A Nia levou pão de *mel*. O lobinho comeu os _dois_.
nia|Ele parece uma pulga. *Pulga*! Pronto. É o nome dele.
leif|É um lobo feroz do norte! Não pode se chamar _Pulga_!
narradora|O lobo feroz do norte se assustou com uma *folha*.|.8
leif|Está bem. Vai ser _Pulga_.
narradora|Aí, eles começaram a fazer *perguntas*.
nia|Quando é o seu *aniversário*?
leif|Na primeira neve do inverno. E o *seu*?
nia|Na primeira neve do _inverno_.|.9
leif|Eu não gosto de *cebola*.
nia|Eu também não gosto de _cebola_.
leif|Eu durmo com um pé para *fora*.
nia|Para com _isso_!|.8
narradora|E o Leif cantou baixinho a única música que a mãe *deixou*.
leif|Dorme, meu floco de neve. O inverno não vai te *levar*.|.5
nia|Dorme, meu trevo pequeno. Eu vou te fazer *voltar*.|1.2
leif|Como é que você _sabe_ o resto?
nia|A minha vó canta. Toda noite. *Chorando*.
narradora|Mesma idade. Mesma música. Mesmo *nariz*.
leif|Nia, eu acho que você é a minha *irmã*.|1.0
narradora|Ela não respondeu. Ela só _abraçou_.
narradora|Doze anos de guerra. E os dois lados choravam pela *mesma* família.
narradora|Mas, em cima da ponte, um *corvo* ouviu tudo.
corvo|Gêmeos. Que coisa _linda_. Vou ter que acabar com isso.|.8'''
E[3]='''
narradora|O rei tem um conselheiro. A rainha tem um conselheiro. E os dois são a _mesma_ pessoa.
corvo|Majestade, os celtas vão _atacar_!
corvo|Majestade, os nórdicos vão _atacar_!
narradora|Ele só trocava o *chapéu*.|.7
narradora|Há doze anos, o Corvo vendia raiva para os dois *lados*. E a guerra pagava _bem_.
narradora|Naquela noite, ele foi até o *rei*. Levando o *machado* do Leif.
corvo|Achei embaixo da ponte. O seu neto tem uma amiga _celta_.|.7
torvald|Isso é *mentira*!
leif|É verdade. Ela não é inimiga. Ela é sua *neta*.
narradora|O salão inteiro parou de _mastigar_.|.9
olaf|Ele disse que ela é *neta*?
leif|Olha o medalhão! A minha mãe teve *dois* bebês!
narradora|O rei tremeu. Ele queria *acreditar*. Mas aí, o Corvo falou mais _baixo_.
corvo|Foram os celtas que levaram a sua filha, majestade. Agora querem levar o _neto_.
narradora|A lei do reino era clara. Quem ajuda o inimigo vai para o _exílio_. É *expulso*. Sozinho. Na neve.
leif|Vô? O senhor me ensinou a *nadar*. Lembra?|.7
torvald|Abram o *portão*. Ele vai _embora_.
narradora|Um rei não pode chorar. Então, ele virou de *costas*.|1.1
narradora|Os guardas abriram o *portão*. E jogaram o Leif na _neve_. Sem casaco. Sem *ninguém*.
narradora|Quase ninguém. O Pulga mordeu o guarda. E foi *junto*.
leif|Você é um lobo muito _feroz_, sabia?
narradora|Enquanto isso, no Reino do Trevo, a Nia contou a mesma verdade. E também ninguém *acreditou*.
brana|Um nórdico no meu sangue? _Nunca_!
nia|Vó, a senhora canta para ele toda *noite*. Só não sabia o _nome_.|1.0
brana|Tranquem a menina na *torre*!
narradora|Da janela da torre, a Nia viu o *irmão* sozinho na tempestade. Depois, ela olhou para o *lençol*.
nia|Ele é o meu irmão. E eu nunca _erro_.|.8'''
E[4]='''
narradora|No exílio do gelo, ninguém dura uma *noite*. O Leif já estava na _segunda_.
leif|Pulga, se eu dormir, você me *morde*. Combinado?
narradora|O Pulga mordia. E chorava. E *mordia* de novo.
narradora|A Nia desceu da torre com sete lençóis e uma *abóbora*.
nia|A abóbora era para _comer_, tá?
narradora|Ela seguiu as pegadas. Até que as pegadas _acabaram_.|1.0
nia|Leif? Cadê você? *Leif*!
narradora|Tinha uma orelha para fora da neve. Uma orelha de *lobo*.
narradora|O Pulga estava deitado em cima dele. Esquentando o que *dava*.|.8
nia|Acorda! Você não pode morrer! Eu acabei de te *achar*!|.9
leif|Você trouxe uma _abóbora_?
nia|Trouxe, seu *bobo*.
narradora|Aí, o Pulga levantou as orelhas. E correu para dentro da *montanha*.
narradora|Era uma caverna de gelo. Azul. *Quieta*. Parecia que ela estava esperando.
leif|Nia, tem alguém aqui _dentro_.|1.2
narradora|Dentro do gelo, tinha uma mulher. E um homem. De mãos *dadas*.
leif|Ela tem o meu *cabelo*.
nia|Ele tem o meu _nariz_.
narradora|Ninguém tinha levado a Astrid. Ninguém tinha levado o *Ronan*.
narradora|Eles fugiram juntos. Para acabar com a _guerra_ antes de ela começar.
narradora|E alguém prendeu os dois no gelo. Com um braço aberto. Do tamanho exato de dois *bebês*.|1.3
leif|Mãe? Eu aprendi a *nadar*.
nia|Pai? Eu nunca _erro_. A vó me ensinou.
narradora|Do gelo, caiu uma gota. *Quente*. Era uma lágrima.
leif|Eles estão *vivos*!|.7
corvo|Estão. E é por isso que vocês não vão _sair_ daqui.|.8'''
E[5]='''
narradora|Só uma coisa quebrava aquele gelo. E o Corvo estava entre eles e a *saída*.
corvo|Doze anos escondendo vocês. E vocês se acham por causa de um _cachorro_.
leif|Ele é um *lobo*!
nia|Foi você! Você começou a _guerra_!
corvo|Eu congelei os pais de vocês. Entreguei um *bebê* para cada reino. E contei uma _mentira_.|.6
corvo|Cada rei achou que o *outro* era o culpado. Em tempo de paz, ninguém escuta um corvo. Na guerra, eu _mando_.
narradora|Ele abriu a capa. E a caverna virou *inverno*.
leif|Nia! Canta a *música*!
narradora|Eles cantaram. Desafinados. Tremendo. De mãos *dadas*.
leif|Dorme, meu floco de neve. O inverno não vai te _levar_.
nia|Dorme, meu trevo pequeno. Eu vou te fazer *voltar*.
narradora|E o gelo começou a _rachar_.|1.1
astrid|Meus filhos. Meus *filhos*.|.8
narradora|Foi só isso. E o Corvo arrancou o *medalhão*.
corvo|Sem isto, eles dormem para _sempre_.
narradora|Ele jogou as duas metades no *abismo*.
narradora|E quem pulou atrás foi o lobo que tinha medo de *folha*.|1.3
leif|Pulga! Não! *Pulga*!|.9
narradora|O gelo fechou de novo. E o Corvo voou para a _ponte_.
corvo|Amanhã, os dois reinos se acabam. E eu fico com o que *sobrar*.
nia|Acabou, Leif. A gente _perdeu_.
leif|Ele tinha medo de tudo. E foi o *primeiro* a pular.|.8
leif|Então, eu também *vou*.
narradora|Não tinha exército. Não tinha medalhão. Só tinha uma *ponte*. E uma noite para chegar.
nia|Qual é o _plano_?
leif|Ficar no *meio*.
narradora|E, lá embaixo, no fundo do abismo, alguém deu um *uivo*.|.9'''
E[6]='''
narradora|O Corvo chegou antes das crianças. E contou a pior _mentira_ de todas.
corvo|Majestade! Os celtas acabaram com o seu _neto_!
corvo|Majestade! Os nórdicos acabaram com a sua _neta_!
narradora|Não era verdade. Mas os dois acreditaram. E levaram *dois mil* guerreiros para a ponte.
torvald|Pelo meu *neto*!
brana|Pela minha *neta*!
narradora|Só que os netos estavam *vivos*. E correndo para o *meio* da batalha.|.5
leif|Chega! Chega de *guerra*!
narradora|Ninguém parou. Era barulho _demais_.
narradora|No meio da confusão, o rei levantou o machado contra uma menina celta. Era a *Nia*.
nia|Espera! Eu sou a irmã do *Leif*! Eu sou a sua *neta*!|.8
narradora|O machado parou no *ar*.
torvald|Os seus olhos! São iguais aos da minha *filha*!|.8
narradora|Mas, do outro lado, a rainha não viu nada disso. Ela só viu um menino *nórdico*. E mirou nele.
nia|Vovó, não! Ele é o meu *irmão*!
narradora|Tarde demais. A flecha já tinha _saído_. E ia direto no *Leif*.|.9
narradora|O rei era velho, pesado e lento. Mas ele correu. E se jogou na *frente* do neto.|1.0
leif|Vovô! Não! *Vovô*!
torvald|Eu virei de costas para você uma vez. Duas, *não*.|.8
brana|O que foi que eu *fiz*?
leif|Foi o *Corvo*! Ele prendeu o pai e a mãe no _gelo_. Eles estão *vivos*!
narradora|Aí, os dois reinos entenderam. Doze anos de guerra. Por causa de uma _mentira_.
narradora|Caiu um machado. Depois, uma flecha. Depois, *duas mil*.|.9
olaf|Então, não foi por causa da _ovelha_?
finn|E nem por causa do *queijo*.
narradora|E todo mundo olhou para o alto da *ponte*. O Corvo tinha sido _descoberto_.
corvo|Paz? Eu vou mostrar para vocês o que é *inverno*!
narradora|E o Corvo cresceu. Até *tapar* o sol.|.9'''
E[7]='''
narradora|O Corvo tinha asas do tamanho de dois *reinos*. Mas, pela primeira vez, os dois reinos estavam do mesmo _lado_.
corvo|Vocês nem sabem lutar *juntos*!
brana|Nórdicos! Levantem os *escudos*! Celtas! Atrás deles!
olaf|Ela está mandando na _gente_?
torvald|Está. E está mandando *bem*.
narradora|Machado e flecha. Tambor e chifre. Barba e *pintura*. Mas o gelo não parava de _crescer_.
leif|Sem o medalhão, a gente não *consegue*!
narradora|Aí, lá do fundo do abismo, subiu um *uivo*.|1.0
narradora|Ele vinha mancando. Tremendo. Com uma *corrente* na boca.
leif|Pulga! É o *Pulga*!
nia|O lobo mais feroz do _norte_!|.7
narradora|As duas metades encaixaram. E o Leif começou a *cantar*. Sozinho.
leif|Dorme, meu floco de neve. O inverno não vai te *levar*.
narradora|Aí, a rainha cantou. Aí, o Olaf. Aí, dois mil guerreiros. *Chorando*.
brana|Dorme, meu trevo pequeno. Eu vou te fazer *voltar*.|.8
corvo|Parem! Ninguém me escuta quando vocês _cantam_!
narradora|Era isso. Sem raiva, ele era só um *passarinho*.|.9
narradora|E a montanha se *abriu*.|1.0
narradora|Duas pessoas vieram andando pela neve. De mãos *dadas*.
astrid|Meus filhos. Como vocês *cresceram*.|1.0
leif|Mãe, eu aprendi a *nadar*.
astrid|E quem foi que te _ensinou_?
leif|Foi o *vovô*.|.8
narradora|O rei estava deitado. Com a cabeça no colo da *filha*. E a neve parecia um cobertor.
torvald|Doze anos te procurando. E você estava de mãos *dadas*. Que bom.|1.2
narradora|Ele fechou os olhos. E, pela primeira vez na vida, não parecia ter *frio*.|1.4
narradora|A ponte ainda existe. E nela tem uma *bandeira*. Um *lobo* e um trevo, lado a lado.
narradora|E, toda primeira neve do ano, dois reinos inteiros cantam para *dormir*.
narradora|O menino que podia acabar com a guerra. E a menina que nunca errava. *Não erraram*.|.8
narradora|Se você está de mal com alguém da sua família, ainda dá *tempo*.|1.2'''
if __name__=='__main__': faz(E,V,'rei')
