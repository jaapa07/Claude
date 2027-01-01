# Capítulo 26: O Escultor

**Em uma frase:** um homem talhou mil vezes o último sorriso da esposa e parou o mundo para não ouvir o resto daquela tarde; Sakray não vence o gelo dele, devolve a ela o instante seguinte.

**Dura** cerca de 25 minutos. **Com Sakray:** {freya}, {dylan}, {sigrid}, {bjorn} e a {tinta}. {mapeiro} continua lá fora, no fogo dele.
**Novo para as mãos:** o tempo que para na terceira batida. Só Sakray se mexe ("tinta que ainda não secou não para"), e o que ele faz acontece de uma vez quando o tempo volta.
**Ganha:** a página **Armadura**.
**Estado:** rascunho jogável, escondido de quem joga (`"rascunho": true` em `data/missoes/cap26.json`).

## A história
1. **Mil vezes o mesmo sorriso.** A escada é cheia de estátuas da mesma mulher, cada uma com uma plaquinha: "Nº 1. Triste demais. De novo." "Nº 871. Quase. Ela ria de alguma coisa. Do quê?" Três batidas, e na terceira todo mundo para no meio da frase. Sakray aproveita para pintar um bigode no {dylan} ("Claro. Ciência."). Logo depois o teto se solta em cima de {freya} e {sigrid}, e ele tem todo o tempo do mundo para pintar um arco.
2. **O depósito dos instantes.** Potes com um espirro, uma palavra quase lembrada, o minuto antes do bolo sair. Um está vazio, com etiqueta de letra bonita: "Um riso, sem o motivo. O motivo eu levo. Deixo um martelo. Grato." Nos vãos o gelo despenca sem parar; quando o tempo para, os blocos ficam no ar e dá para pisar.
3. **A milésima.** Ele está de costas, talhando. Ouve o recado da avó ("Abraço que não acaba não é abraço. É só medo.") e oferece um globo de neve com os pais de Sakray na porta da casa azul. "Eles estão rindo?" "Estão." "Do quê?" "...Não sei." "Então não são eles."
4. **Entre um instante e outro.** A luta. Quando ele cai, está contando: "Quanto tempo faz que ela não respira." Um fio roxo escorrega do pulso dele. "Eu nunca vi isso."
5. **O instante seguinte.** Sakray entra no instante dela e olha para onde ela olha: o nariz do marido, sujo de pó de gelo. Ele lavou o rosto há sete anos e por isso nunca acertou o sorriso. Um traço põe o pó de volta. "Tem pó no seu nariz." "Abre a janela. Eu quero ver a neve." "Se eu abrir, passa." "É. Passa. Abre." Ela vira neve encostada no ombro dele. Ele dá a Sakray a armadura que tinha feito para ela nunca quebrar, e fica para segurar a escada: "Uma batida de cada vez. Desta vez, para deixar ir."

**O gancho:** sete anos de neve vão derreter na mesma tarde, e a cidade está embaixo. "Corre."

**Planta para depois:** o fio roxo que nem ele conhece (mundo 5); o homem educado que chega sempre antes e leva o motivo das coisas; a {avo}, que ainda espera por último (27).

## A luta
| Quando | O que ele faz | O que o jogador faz |
|---|---|---|
| Tempo andando | estocada, talho, espinhos pelo chão, lascas | esquiva, pula, devolve lasca com um golpe; a casca de gelo segura 70% do dano |
| Uma, duas | o martelo; um amigo corre até ele | chega perto |
| Três: tudo para (5 a 6 segundos) | lascas paradas em volta de onde o jogador estava; da segunda fase em diante, um círculo de espinhos nos pés dele | bate (cada golpe vira uma marca), vira lascas, vira o amigo que parou de costas, e sai do círculo |
| O tempo volta | tudo acontece de uma vez | com golpe suficiente ele fica tonto, e a casca não vale |

Um instante só tira no máximo 13% da vida dele. Quem cai recomeça da fase em que estava.

## A Armadura
Cinco placas de luz giram em volta de Sakray (mais uma em cada nível da página). Cada uma segura um golpe e estoura em quem bateu. Quando a última quebra, tudo em volta congela por um instante.

## Para usar no mundo 5
- `scripts/enemy_ai/sculptor_boss.gd`: o chefe. Não conhece a sala, os amigos nem a história; luta em qualquer arena. A versão com fios pode ser outra ficha em `data/chefes.json`.
- `scripts/world/still_time.gd`: o instante parado. `StillTime.para(segundos)` serve a qualquer luta, e é o poder que ele dá depois.
- `scripts/story/sculptor_fight.gd`: o palco deste capítulo (os amigos que param de costas).
- `scripts/story/hammer_beat.gd` (as batidas ouvidas de longe), `next_instant.gd` (as cenas), `scripts/world/workshop.gd` (estátuas, blocos que caem, janela).
- O modelo (`assets/creatures/escultor.glb`) já traz `fios` e `puxado`, os movimentos de quem está preso ao Coordenador; aqui eles não aparecem.
