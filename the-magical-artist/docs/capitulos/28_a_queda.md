# Capítulo 28: A queda

**Em uma frase:** no fundo do mundo, onde a única luz é o traço dele e toda luz chama alguém, Sakray é caçado por um menino que só quer o lobo de volta.

**Com Sakray:** ninguém. Cai sozinho com a Tinta, e o garoto lobo anda com ele a partir da missão 4, em cacos e sem nome.
**Novo para as mãos:** riscar para enxergar, parar de riscar para se esconder, deixar uma luz longe como isca. **Ganha:** o Lobo vira Matilha. **Chefe pequeno:** a Traça-mãe.
**Estado:** rascunho jogável, escondido de quem joga (`"rascunho": true` em `data/missoes/cap28.json`).

## A história
1. **A queda.** Ele cai e não vê nada passar. Cada traço acende um instante: um portão caindo junto, um bando de desenhos de criança com o rosto apagado, o chão. O último traço vira a rede. Embaixo é o lugar para onde vai o que alguém jogou fora. {mapeiro} viu por onde ele caiu: "Ele segurou a sua mão até você soltar." Há setas riscadas na pedra com a unha.
2. **Quem risca, aparece.** Espinhos que só existem na luz: acender, decorar, andar. Depois as Traças, que comem traço ("O que você faz! E o que eu SOU!"). Uma pilha de folhas acesa longe vira prato, e é nessa hora que se bate. No fim, marcas de garra, fundas e baixas.
3. **Alguém fareja.** Olhos amarelos acompanham de longe. Andar pode; riscar, só quando eles fecham. Por fim o menino derruba Sakray: "Devolve." O Lobo sai do livro sem ninguém abrir. Foi procurando por esse menino que ele perdeu a pata e carregou tanta gente na boca, na mata do capítulo 3. "Seu bobo. Eu estava aqui embaixo."
4. **Três na parede.** O respiro. No ninho há um sol de giz embaixo de dez camadas de tinta, na altura da mão de uma criança. "É a coisa mais velha do abismo." A Tinta conhece esse sol, e deixa passar. O menino riscou o bando na parede para não esquecer; Sakray completa os dois que estavam sumindo, e eles saltam.
5. **A Traça-mãe.** Ela só desce para comer, na maior luz que houver. Vencida, tem a boca cheia de desenho rasgado. Em vez do último golpe, Sakray lhe dá um sol inteiro; ela fica azul e sobe, acesa, para o buraco lá no alto. Na beira do mar negro, uma luz redonda olha de volta: "Caiu alguém. Que barulho."

**O gancho:** a Tinta sabe andar ali. "Eu sabia da seta antes de você acender." "De onde?" "Não sei. É isso que está me dando medo."
**Planta para o 29:** a luz da Traça-mãe é o que {mapeiro} vê lá de cima; é por ela que ele desce.
**Não se diz:** de quem é o sol de giz, nem o nome do menino, nem o da dona do orbe.

## O escuro
`scripts/world/deep_dark.gd`, ligado por `"breu"` no arquivo da fase. Fora da luz, o mundo vira papel preto e a linha escura da pintura passa a brilhar em prata (`papel_preto` em `ink.gdshaderinc`, quando `luz_cor.w` é 2). Nenhuma luz de verdade: são os oito círculos da noite, um dele, até três marcas de golpe e as pilhas.
- **A luz dele** enche a cada golpe, desenho ou página, fica cheia 1,1 segundo e apaga em 2,3. Sobra um pingo, que mostra os pés.
- **A marca** fica onde ele bateu por uns 4 segundos. Golpe pesado dura mais.
- **A pilha de folhas** arde 8 segundos com uma pincelada, e volta a servir depois de 7.
- Nas cenas e nos desenhos a luz fica acesa: ninguém conversa no escuro.
- Fora de luta, espinho e bote assustam e empurram, mas não derrubam ninguém.

## A Traça e a Traça-mãe
A Traça procura a maior luz: pilha, marca e, por último, ele. Comendo, não vê ninguém e apanha 50% mais. No escuro, não acha nada. A mãe voa onde a arma não chega. Solta pó em círculos marcados, sopra (apaga as marcas e empurra) e mergulha em quem estiver aceso; se ele apaga a tempo ou apara, ela bate no chão e fica tonta. Cada pouso tira no máximo 26% da vida, para as três partes aparecerem. Código em `moth_enemy.gd` e `moth_queen.gd`.

## A Matilha
O Lobo continua sendo uma página só. Com a marca `matilha` no jogo salvo, mais dois, menores e com menos da metade da força, saem junto e vão embora junto. Não ocupam lugar.

## Provisórios
O menino usa o corpo do {menino} com uma pele de lobo feita em código (`scripts/npc/wolf_hood.gd`). As Traças são feitas em código (`moth_body.gd`). O orbe é uma esfera com clarão. Tudo está pedido à Arte.

## Onde fica
Fase `queda` (`tools/arte/nivel_queda.py`, desenhos em `tools/arte/abismo.py`): fundo do poço, mata pendurada, clareira do faro, ninho, clareira das asas e beira. Cinco baús.
