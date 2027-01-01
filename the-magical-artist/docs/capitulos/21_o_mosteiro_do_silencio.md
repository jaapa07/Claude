# Capítulo 21: O mosteiro do silêncio

**Em uma frase:** Sakray sobe mil degraus até um homem que não fala há nove anos, aprende a lutar com as mãos dele e descobre que o som também se pinta.

**Com Sakray:** {dylan}, {sigrid} e {mapeiro}. A raposa ficou embaixo: "Montanha tem ouvido."
**Novo para as mãos:** o golpe pesado (segurar e soltar) e pintar o som. **Ganha:** a página do **Sino de Bronze**.
**Estado:** rascunho jogável, escondido de quem joga (`"rascunho": true` em `data/missoes/cap21.json`).

## A história
1. **Mil degraus.** {mapeiro} conta os degraus e se perde. Lá em cima alguém bate num sino e nada se ouve. No portão, um Monge de Gelo: cortar não adianta. Um vulto chega andando devagar e o desmancha com uma palma. {dylan} vai gritar "obrigado"; ele aponta a neve do alto e pede silêncio.
2. **Doze tigelas.** O pátio varrido, a mesa posta para doze, só uma tigela com chá, nove riscos na lanterna. Sakray devolve a voz dele. Ele pode falar. Ele não quer. Ensina com as mãos: fechar, esperar, abrir.
3. **A mão pesada.** Nos pátios de cima os dois lutam lado a lado. Os monges de neve param igual a ele: "A neve lembra. Faz rascunho de quem passou por aqui."
4. **O som tem forma.** Nenhum sininho toca. "Se ninguém ouve o som, talvez dê para ver." Sakray pinta um círculo em volta do sino, o som aparece, cresce, acorda o sino seguinte e racha o gelo que toca.
5. **A primeira palavra.** O sino grande está preso no gelo. Na neve, ele escreve a última palavra que disse: **"Cheguei!"** Voltava de viagem, feliz, e gritou do portão. A montanha respondeu com a avalanche. Desta vez eles batem no sino juntos e a neve se parte ao meio. Atrás do gelo estão os onze, de pé, sorrindo, olhando para o portão. "Eles ouviram você chegar."

**O fim:** ele não volta a falar. Puxa a tora, e o sino fala por ele. Fica com os onze e toca para mostrar o caminho.
**O gancho:** lá embaixo, na planície, uma coisa grande e branca responde. Ela não tem cara.
**Não se diz:** o nome dele (continua "???" até o 25) e quem parou os onze. Só que não foi a neve: "Como no porto."

## O golpe pesado
Segurar o ataque: a arma voa guiada, como sempre, e agora também se enche em 0,6 segundo. Quando brilha, soltar faz ela subir e cair de ponta. Acerta em volta, gasta 6 de tinta e quebra gelo. Antes da lição, segurar continua fazendo só o voo. Fica salvo em `pesado`. Código em `scripts/combat/mind_weapon.gd`.

## O som
Um círculo de tinta que cresce (`scripts/world/sound_ring.gd`). O que ele alcança, ouve: sino acorda sino, gelo racha, monge se ajoelha, e cai neve do alto com a sombra avisando. Sino coberto de neve não passa o som adiante: é preciso limpar. Paredes de gelo (`ice_wall.gd`) pedem som, peso, ou primeiro um e depois o outro.

## A avalanche
Três ondas descem atrás do campanário. Um círculo azul fecha em volta do sino e fica dourado na hora de soltar o golpe. Cedo demais, o som se perde e dá para bater de novo. Se a onda chega, as mãos dele seguram. Ninguém perde.

## O Monge de Gelo
Lento e pesado. Corte, lança e quase toda página só arranham (8%) e nunca o derrubam. Golpe pesado, som, a palma do {bjorn}, o Portal das Luzes e um aparo na hora certa racham a casca: ele se ajoelha por 3 segundos e tudo entra. Ataca com a palma (abre a mão 0,9 segundo antes) e com o pisão, um anel no chão que se pula.

## A página do Sino
O sino desce do alto e toca três vezes. Cada toque é um círculo que fere, deixa lento e racha gelo. Forte contra o Monge e o Sincelo; a Mancha Viva aguenta.

## Onde fica
Fase `mosteiro` (`tools/arte/nivel_mosteiro.py`, peças em `tools/arte/mosteiro.py`): pé da montanha, três lances de escada, portão, pátio das doze tigelas, pátios de cima, caminho dos sinos com um abismo para pintar a ponte, e o campanário. Doze fogueiras, cinco baús. Não tem textura nova: o fundo é a pintura da serra.
