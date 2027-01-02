# Capítulo 27: Degelo

**Em uma frase:** sete anos de neve derretem na mesma tarde, e acordar uma cidade é mais difícil do que derreter o gelo dela: alguém tem de levar o calor de pessoa em pessoa, e uma delas pediu para ser a última.

**Dura** cerca de 28 minutos. **Com Sakray:** {freya}, {dylan}, {sigrid}, {bjorn}, a {tinta} e, do canal em diante, {mapeiro}.
**Novo para as mãos:** o degelo. Uma enxurrada que corre atrás dele, placas que afundam, uma rua que vira balsa, e o calor que se carrega na mão e que a água bebe.
**Ganha:** o **Vermelho Primeiro**.
**Estado:** rascunho jogável, escondido de quem joga (`"rascunho": true` em `data/missoes/cap27.json`).

## A história
1. **Corre.** A ladeira do castelo desaba em água atrás deles. Blocos de gelo, buracos, placas finas. A ponte cai, e {bjorn} entra no rio para segurar o arco: "Uma vez a montanha caiu, e eu fiquei parado. Desta vez eu seguro. Pinta."
2. **O chá ainda está quente.** A rua do mercado boia e sobe com a água, com uma luta em cima. Lá no alto, a casa de chá. O gelo derreteu e ninguém acordou: "Derreter não é acordar, menina. Para acordar precisa de calor." A segunda xícara, servida há sete anos para o neto, nunca esfriou. É o Vermelho Primeiro. "Leva. E volte devagar."
3. **De mão em mão.** Ele leva a xícara acesa pela rua. Quem fica dentro do círculo acorda, e quem acordou esquenta o próximo. {padeiro} ainda deve dois pães; {menina_bola} quer saber se acertou a bola de neve. No meio da praça, uma roda vermelha no chão, e o calor anda até o fim das ruas: as cores e os rostos voltam.
4. **A volta inteira.** {freya} termina a dança que parou na primeira volta. Três batidas de cinzel, a praça prende o ar, e então vem a quarta, no tempo: é a oficina marcando o compasso. Depois ele volta sozinho à casa de chá, e a música fica longe.
   - Ela ouve a praça cheia. "Está ouvindo, {neto}?" O único botão da cena é **Ficar junto**.
   - "Naquele dia ventava tanto que eu não ouvi ele ir. Foi isso que doeu. Este aqui eu estou ouvindo."
   - Ele escreve o nome do menino na lanterna. "Ficou torto." "Desculpa." "Não. Ficou igual."
   - "A senhora não precisa soltar." "Eu sei. É por isso que eu consigo." É ela quem abre os braços.
   - "Esfriou." "Quer que eu esquente?" "Não, filho. Chá esfria. É assim que a gente sabe que bebeu com alguém."
5. **O fogo separado.** No canal, as placas que seguram têm uma bandeira com um pato. {mapeiro} marcou uma por uma, e está sozinho no porto, puxando gente congelada para longe da beira que racha. Ninguém o perdoa ali: eles puxam o trenó juntos. "Quem abriu a porta foi ele." "Não me dá isso de graça." "Não é de graça. Eu ainda estou bravo. Mas dá para ficar bravo andando do seu lado." As vinte moedas, que ele nunca gastou, compram lenha "para um fogo só".
6. **A onda termina.** A onda que parou há sete anos ainda está caindo. {mapeiro} sabe por onde a água cabe, e fica embaixo dela para provar: "Da outra vez eu errei de longe." Três costuras vermelhas, um "JÁ" de todo mundo, e o porto termina o aceno.

**O gancho:** a água fica quieta demais, e quem aparece nela não é ele. "Então você já sabe como me chamam. Eu sei o seu nome desde antes de você nascer." O gelo vira tinta embaixo dos pés dele. {mapeiro} segura a mão dele. "Solta. Ela vai levar você também." "Não. Desta vez, não." "Então faz outra coisa por mim. Desenha o caminho até lá embaixo." É Sakray quem solta, e cai sozinho com a {tinta}.

**Planta para depois:** o caminho que {mapeiro} promete desenhar (ele desce por ele no 29); "Vem ver o que ficou embaixo"; a lanterna com o nome do {neto} continua acesa na casa de chá.

## As jogadas novas
| Onde | O que é | Errar custa |
|---|---|---|
| A ladeira | correr com a água atrás; ela empurra para a frente | um pouco de vida |
| A rua que sobe | lutar em cima de uma balsa, com blocos caindo (a sombra avisa) | vida |
| A xícara | o calor é o tamanho do círculo; poça apaga, fogo e gente acordada acendem | nada: ele só não acorda ninguém |
| A dança | pular, bater ou girar quando o anel fecha; a roda só anda com ele | espera a batida seguinte |
| O canal | duas placas em cada salto, e só a do pato segura | um banho gelado: volta para a última firme |
| O trenó | puxar no "JÁ" | o trenó não anda |
| A onda | costurar embaixo dos blocos que caem | vida |

A água gelada nunca derrota ninguém: soma frio e devolve à beira.

## Para usar em outros capítulos
- `scripts/world/thaw.gd` e `ice_floe.gd`: lagos que sobem e descem (`nivela`), placas que afundam, poças, enxurrada, blocos que caem. Liga com "degelo" no arquivo da fase (`tools/arte/nivel_degelo.py`).
- `assets/environments/gelo/degelo.gdshader`: a água. `preso` é o mar congelado e `tinta` é o mar virado tinta: **serve para a abertura do 28**.
- `scripts/story/thaw_state.gd`: deixa o mundo no ponto certo para começar de qualquer missão.
- `scripts/story/whole_turn.gd` (dança em roda com botões), `pull_sled.gd` (força a dois no tempo), `floe_hop.gd`.
- Peças `dg_*` (`tools/arte/degelo.py`): placa, placa fina, balsa, xícara, banco, bandeira do pato, caco, entulho.
