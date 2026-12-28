# SÓ UMA VIDA: série em pixel art. Roda de dentro de story/heroi: python3 ../pixel/roteiros.py [N...]
# Regra do mundo: herói tem cem vidas, figurante tem uma. Cada CONTINUE custa uma lembrança do Bito.
import sys; sys.path.insert(0,'.')
from serie import faz
A,B='ref/voz1.wav','ref/voz2.wav'
V={'narradora':(None,.92,.5),'bito':(B,1.25,.75),'lila':(None,1.18,.75),'brilho':(A,1.0,.9),'sistema':(None,.76,.3),'torradeira':(B,.6,.85)}
# voz|texto (*amarelo*, _vermelho_)|pausa depois
E={}
E[1]='''
narradora|Este menino só tem uma _vida_. E ele acabou de _perder_.|.6
narradora|Vamos voltar dois *minutos*.|.5
narradora|O Bito era figurante de *videogame*. O trabalho dele era dizer uma *frase*.||O Bíto era figurante de videogame. O trabalho dele era dizer uma frase.
bito|Bem-vindo à *vila*!
narradora|Ele já tinha dito isso nove mil vezes. Para a mesma *batata*.|.5
lila|Bito, você nunca quis dizer outra *coisa*?
bito|Eu quero. Mas eu só tenho esse *botão*.|.4
narradora|Aí, chegou o herói. Espada de ouro, capa vermelha e cem *vidas*.
brilho|Saiam da frente, figurantes! Eu vou salvar o *mundo*!
narradora|Ele deu três passos. E caiu no primeiro _buraco_.|1.0
narradora|Cem _vezes_.|2.2
narradora|O céu ficou _vermelho_. E apareceu um aviso.
sistema|O herói acabou. Se ninguém jogar, este mundo será _desligado_.|.6
lila|Alguém precisa apertar o *botão*!
narradora|Ninguém se mexeu. O herói tinha cem vidas. Figurante só tem _uma_.|.6
bito|Bem-vindo... à minha *vez*.|2.2
narradora|Ele correu. Pulou o primeiro buraco. E pisou em uma *batata*.|.4
bito|Desculpa! Foi sem *querer*!
narradora|Ele derrotou vinte batatas. E pediu desculpa para *todas*.
narradora|Até que o chão tremeu. Era o chefão da primeira _fase_.|.9
torradeira|Um figurante? Eu como heróis no café da _manhã_!
bito|Então, hoje, a senhora vai ficar com *fome*!|.4
narradora|Ele pulou por cima do fogo. Faltava só mais um pulo. E o pé dele _escorregou_.|1.8
sistema|Fim de jogo. Para continuar, pague com uma *lembrança*.|.4
bito|Pode ser qualquer uma! Eu preciso *voltar*!|1.2
narradora|E ele voltou. Venceu a torradeira. E a irmã dele veio *correndo*.
lila|Bito! Você *conseguiu*!|.5
bito|Obrigado, moça. A gente se _conhece_?|1.6'''
faz(E,V,'pix')
