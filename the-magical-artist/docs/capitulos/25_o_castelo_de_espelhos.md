# Capítulo 25: O castelo de espelhos

**Em uma frase:** num castelo de gelo em que o espelho mostra o que não está na sala, Sakray aprende a bater onde o reflexo está, e devolve a voz a quem ficou nove anos calado.

**Com Sakray:** entra sozinho; {freya}, {dylan} e {sigrid} chegam pelo portão que ele deixou aberto no 24; {bjorn} desce do mosteiro. {mapeiro} fica do lado de fora, vigiando o portão.
**Novo para as mãos:** olhar o vidro em vez da sala; o traço que sai ao contrário. **Ganha:** as Espadas Flutuantes. **Chefe:** O Reflexo.
**Estado:** rascunho jogável, escondido de quem joga (`"rascunho": true` em `data/missoes/cap25.json`).

## A história
1. **O portão aberto.** O sino do mosteiro parou. Na sala dos espelhos, alguém anda ao lado dele, e só no vidro: é {mapeiro}, ajeitando a mochila. "O que eu não queria era sentir falta." Sininhos que só existem do outro lado ensinam a bater no ar, sem perigo. Depois vêm os primeiros inimigos do espelho, e por fim os amigos, que o seguiram de longe porque ele pediu.
2. **Quatro armaduras.** Três na sala, quatro no espelho. A que sobra é a que morde. Adiante acabou o chão, mas no espelho há uma ponte: ele a desenha no vidro com a mão trocada, e ela passa para cá.
3. **O que cada um vê.** O respiro do capítulo. {freya} se vê sem rosto: tem medo de acordar e ter sido sonho. {dylan} não aparece: "As pessoas olhavam para mim e não tinha ninguém falando." {sigrid} se vê lutando com ninguém. O reflexo de {bjorn} tem rosto, "porque aquele ali ainda não tinha gritado". Um cavaleiro entra no espelho, leva esse rosto e fecha a viseira.
4. **O Reflexo.** Vencido, ele se ajoelha e abre a viseira. Lá dentro não há cara, há uma luz: o rosto de {bjorn}, guardado com cuidado. A primeira palavra dele em nove anos é baixinho: "Cheguei."
5. **Cheguei.** "A neve não caiu por sua causa." "Eu sei. Hoje eu sei." Ele diz o nome e luta ao lado do grupo. As espadas do cavaleiro viram página. Na escada, três batidas de cinzel, e uma letra aparece no vidro, ao contrário: "Cinco. Que sala cheia. Uma hora alguém sai." {freya} corrige a conta: "Somos seis." Tem um lá fora, vigiando o portão.

**O gancho:** a escada que sobe para a oficina do cinzel. O 26 começa ali.
**Não se diz:** quem mandou o cavaleiro guardar rostos, nem o nome do moço do cinzel.

## O espelho
Não há segunda câmera. `scripts/world/mirror.gd` desenha de novo só quem importa (jogador, arma, grupo, inimigos) do outro lado do vidro, achatado, e de cabeça para baixo debaixo do chão. A sala refletida é uma peça única e barata (`ep_eco`). Cada coisa pode existir nos dois lados, só lá ou só cá. Um inimigo que só existe lá recebe golpe no lugar certo da sala, e os desenhos do livro não o enxergam, menos as Espadas Flutuantes.

## O Reflexo
Três partes. Na primeira ele luta visto na parede e no chão. Na segunda a parede embaça, a câmera desce o olhar, e é o chão que mostra. Na terceira há três na parede e um só no chão: o chão não mente. Os avisos no chão da sala são sempre verdadeiros, e o pé dele deixa geada. Cansado, ele se ajoelha atrás do vidro e aparece o botão Puxar: um traço com a mão trocada, e ele cai na sala por uns 7 segundos, com todos batendo junto. Cada puxada tira no máximo 27% da vida, para as três partes sempre aparecerem, e ele se ajoelha ao menos a cada 15 segundos apanhando. Código em `scripts/enemy_ai/mirror_boss.gd` e `scripts/story/mirror_stroke.gd`.

## O traço invertido
O desenho aparece de um lado e a mão vai para o outro. Só o rumo conta, com folga de cerca de 70 graus. Depois de 3,5 segundos sem acertar, a tinta termina o traço sozinha. Não há erro nem castigo.

## As Espadas Flutuantes
Três lâminas em leque nas costas dele. A cada golpe do jogador uma voa, corta e volta. É a única página que acha quem só existe no espelho.

## Onde fica
Fase `espelhos` (`tools/arte/nivel_espelhos.py`, peças em `tools/arte/espelhos.py`): pátio, sala dos espelhos, corredor das armaduras, galeria dos reflexos, salão e escada. Cinco fogueiras, cinco baús.
