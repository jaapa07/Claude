# Capítulo 10: Mar de areia

**Em uma frase:** do outro lado do papiro há um deserto cheio de navios de pé, o sol bebe a tinta de Sakray, e quem trancou a porta por dentro não queria prender ninguém: queria proteger.

**Dura** 20 a 25 minutos. **Com Sakray:** {menina} e {mapeiro}. **Abre o mundo 2.**
**Novo para as mãos:** atravessar de sombra em sombra, e pintar as sombras que faltam. **Estreia:** o Sedento.
**Estado:** pronto e jogável do começo ao fim (`data/missoes/cap10.json`). Falta o autor jogar e aprovar.

## A história
1. **A porta fechada por dentro.** O papiro em branco não aceita azul. {menina} acha óbvio: porta fechada se bate. Sakray pega o giz dela, desenha uma aldrava e bate. Silêncio. Depois, três batidas respondem do outro lado. A porta abre um dedo, e no chão há um recado escrito com pressa: *"Não abra. Ela vem pela sombra."*
2. **Luz.** Do lado de dentro não há ninguém, só pegadas descalças que o vento já come. A primeira coisa que o deserto faz é beber: a tinta sobe da capa de Sakray como fumaça, e a Tinta, que nunca se cala, fica rouca. Ele abre a capa em cima do livro. "Você está me fazendo sombra", ela diz. "Você faz isso todo dia", ele responde. Ele pinta o primeiro toldo.
3. **Os navios de pé.** Navios inteiros plantados na duna, de proa para o céu, com âncoras na areia seca. {mapeiro} já está lá, vendendo sombra: "Fresquinha! Duas por uma." No porão da nau há esteiras para vinte pessoas, chá servido e uma lista de nomes na parede, todos com um traço por cima. Quem riscou chorou em cima: a tinta escorreu. O primeiro Sedento estava embaixo da esteira, só com o chapéu de fora.
4. **A sombra que anda.** Um torii enterrado, um mastro e um papiro do tamanho de uma casa. A letra só aparece na sombra. Sakray pinta a vela, o vento vira o mastro e a sombra varre o papiro como o ponteiro de um relógio: *"Os que esperam a maré: escrevam aqui o nome de quem ela levou."* Só a primeira coluna não foi raspada.
5. **A rua enterrada.** Uma vila com areia até o beiral, e os Sedentos saindo dos telhados. A luta grande: quem faz a sombra escolhe onde se luta. No fim, um deles cai de joelhos e as tiras se abrem em papel. {menina} lê um nome em voz alta, e o papel para de tremer.
6. **A maré que não vem.** A crista, ao pôr do sol. As sombras ficam compridas, e uma delas é comprida demais: uma mão passa pela duna e apaga, uma por uma, as pegadas que eles deixaram. O livro aceso chama a mão: o jogador segura o botão de defesa e cobre a luz com a capa, em três passadas; se soltar, ela para e aponta para eles, a Tinta pede de novo, e depois de seis segundos ele cobre sozinho. Não ataca. Não fala. De noite a tinta volta inteira, e no silêncio se ouve onda quebrando. Vem de baixo. Na areia, uma concha e pegadas descalças que continuam.

O gancho: {menina} põe a concha no ouvido e devolve depressa. "Tem alguém contando." O capítulo 11 começa nas pegadas.

**Não se diz:** quem fechou a porta (é {dylan}, do capítulo 11), quem riscou os nomes (é o Copiador, revelado no capítulo 18) e por que {mapeiro} fecha a cara ao ver a letra da lista: ele a conhece, e só diz que é "letra de gente cansada". **A Sombra** só aparece como mão, sem rosto, sem nome e sem voz.

**Amizade.** Até aqui a Tinta cuidou dele. Neste capítulo é ele quem cuida dela.

## Sol e sombra
- **No sol** a tinta seca 6,5 por segundo. **Nunca a vida.** Sem tinta ele ainda bate, corre, pula e esquiva; só não abre o livro.
- **Na sombra** ela volta 15 por segundo. Andar do começo ao fim sem parar já funciona: a sombra é para quem quer lutar com o livro cheio.
- **Toldo:** entre dois pares de bambu, um traço só, de estaca a estaca. O pano nasce do pincel e **a sombra cresce no chão junto com o traço**. Aperte Pintar perto da corda (E no computador, botão do pincel no celular). Não há tempo para acabar. Depois de 2 tropeços o caminho do traço acende e a Tinta sussurra; no quarto, ela termina o traço sozinha. No celular a margem é maior; no computador, um pouco mais justa.
- Quatro toldos no caminho: um aprende-se, um é livre, um serve ao relógio de sol, um decide a luta da rua.
- O sol nunca seca abaixo de 4 de tinta, e na crista, com ele baixo, seca só um terço.
- De noite não há sol: a regra descansa junto com o jogador.

## O ponteiro e Sombra para três
- **O ponteiro** (missão 4, depois do papiro): a vela do relógio de sol continua presa ao mastro. Pintar o vento empurra a sombra 6,4 m para o lado em que ele olha e leva embora os chapéus. Sedento no sol e sem chapéu seca sozinho, 7,5% da vida por segundo. O vento volta a cada 5 segundos.
- **Sombra para três** (pedido, perto do torii): três Sedentos que já viraram papel esperam no sol. Ele escolhe quem recebe sombra primeiro e desenha o toldo **do formato que quiser**, com o dedo, o mouse ou a direção. A sombra no chão sai igual ao desenho. Ninguém erra: se falta cobrir, continua de onde parou; na terceira vez a Tinta fecha a beirada. Prêmio: tinta máxima +10.
- Por dentro: `sun_hand`, `three_shades`, `paper_three` e `free_awning` em `scripts/story/`. Os toldos ficam em `marcas.toldos` do jogo salvo até o capítulo acabar.

## O Sedento
Guerreiro de tinta magro e alto, corpo azul-marinho quase preto com veios roxos, sem rosto: só um corte aceso debaixo do chapéu. Está enfaixado em páginas arrancadas de um livro, todas com o nome riscado. O chapéu de palha é tão largo que **carrega a própria sombra**. A lança é um cálamo, a caneta de caniço dos escribas.
- **Nasce** enterrado: um chapéu na areia que treme antes de levantar.
- **Estocada** comprida e **varrida** larga, as duas com aviso de mais de meio segundo.
- **Bebe:** na sombra, crava o bico no chão e recupera vida. É a hora de bater.
- **O segredo:** derrube o chapéu (aparando a lança, ou batendo bastante; o bote do Lobo conta muito). No sol, sem ele, o Sedento seca, cobre a cabeça com o braço, apanha mais e sai atrás do chapéu ou da sombra mais perto. **Se você pintou um toldo ali, ele também vai usar.**
- Vencido, o azul sobe por ele e as faixas viram papel.

O resto da turma são monstros conhecidos (respingo, caco, olho), que o sol não muda.

## Números
| | |
|---|---|
| Missões | 6, sendo 2 lutas grandes e 1 de estreia |
| Fase | 160 m, seis lugares: a porta, os navios de pé, o porão da nau, o relógio de sol, a rua enterrada, a crista |
| Força | vida 3,1; dano 1,65; brilho 0,45 |
| Sedento | vida 140, dano 18, anda a 1,9 m/s; perde o chapéu a cada 30% da vida; só golpe pesado o faz cambalear, e o golpe já anunciado ele termina; o aviso dura 0,6 s ou mais |
| Fraquezas do Sedento | teme corte, Lobo e Golem; aguenta ponta, Lanterna e Mancha viva |
| Baús | 5: pincel (duna), Olho (porão, abre depois), Golem (laje do torii), Lanterna (telhado), Onça (crista) |
| Peso do Sedento | 4,8 mil triângulos, 50 ossos, 9 movimentos, textura de 1024 |

## Por dentro
- **Cenário:** `tools/arte/deserto.py` (peças), `tools/arte/nivel_deserto.py` (fase), `tools/arte/deserto_pinturas.py` (fundo e areia). A nau e o porão passam depois por `leve.py ds_nau_castelo=13000 cs_porao=12000`.
- **Sol, sombra e toldos:** `scripts/world/desert.gd` e `awning.gd`. Só existem em fase com `"deserto"` no arquivo. A mancha do chão é uma folha invisível no rumo do sol: a sombra que se vê é sempre a que vale.
- **Sedento:** `tools/arte/deserto_bichos/` (modelo e gestos) e `scripts/enemy_ai/thirsty_enemy.gd`. Os tempos dos golpes seguem os gestos.
- **História:** `data/missoes/cap10.json` e `data/brindes/cap10.json`. Cenas e brincadeiras em `scripts/story/`: `paper_door`, `knock_echo`, `wind_tracks`, `book_shade`, `look_around`, `thirsty_debut`, `thirsty_lesson`, `sundial`, `hats`, `last_page`, `eraser_hand`, `shell_sound`, com `sand_marks` de ajuda para pegadas e sombras na areia.
- **Som:** música `deserto` em `tools/audio/musica.py`; aldrava, responde, seca, toldo, areia, raspa, onda_longe e concha em `tools/audio/efeitos.py`.
- **Conferir o sol, o Sedento e a ajuda do toldo:** `godot --headless --path . --fixed-fps 60 -- --robo --capitulo=10 --missao=1 --criterios=res://tools/testes/sedento_sol.gd`.
- **Fotos e medidas:** `tools/testes/fotos_deserto.gd` (cenário) e `tools/testes/fotos_sedento.gd` (o Sedento de perto).
- **Página:** cada capítulo é uma letra só em `partes.json`; o 10 é "a". O `partes.json` precisa ser refeito com `tools/web/partes.py <cópia> 10 <rascunho>` quando o capítulo entrar no link.
