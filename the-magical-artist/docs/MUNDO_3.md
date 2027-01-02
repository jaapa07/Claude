# Mundo 3: Reino das Ilustrações Congeladas

Plano dos capítulos 19 a 27. A base é `docs/ROTEIRO.md`; aqui está o que se faz com as mãos em cada um, e as duas trocas pedidas: o Reflexo e as nove cópias da Freya. Os capítulos continuam fechados para quem joga o link até o autor aprovar (campo `"rascunho": true` no arquivo da missão).

**Em uma frase:** alguém parou este reino no instante mais feliz de cada pessoa, e Sakray precisa devolver o tempo sem roubar a felicidade.

**O frio.** Regra do mundo inteiro: fora do calor, o frio sobe devagar e avisa quatro vezes (a respiração vira fumaça, a borda da tela cria gelo, a Tinta fala, o coração bate). Só depois ele gasta a vida, e para em 25%: **o frio sozinho nunca derruba**. Fogo se pinta: um traço, e a fogueira nasce do pincel.

**A Tinta muda de jeito.** No deserto ela ficava rouca; aqui ela engrossa e fala devagar, e Sakray a esquenta dentro da capa.

## Os capítulos

| | Lugar | O que se faz de novo | O pincel | Inimigos | Ganha |
|---|---|---|---|---|---|
| 19 **O porto de gelo** | porto preso no gelo, ondas paradas no ar | vencer o frio de fogueira em fogueira; escalar ondas | pinta fogueiras e degraus na onda | Sincelo (estreia), respingo, olho | nada no livro: perde |
| 20 **A raposa que rouba cores** | vila dos telhados de neve | achar a Freya disfarçada de coisa; correr nos telhados sem livro | só o pincel: jogar tinta para revelar quem é coisa e quem é raposa | Sincelo, ladrões | **Raposa** |
| 21 **O mosteiro do silêncio** | mil degraus, o sino | golpe pesado: segurar e soltar; som que quebra gelo | pinta o som: um círculo que cresce no ar e racha o que toca | Monge de Gelo | **Sino de Bronze** |
| 22 **A Fera Sem Rosto** | planície branca | o chão some no meio da luta | redesenha o chão embaixo dos pés | chefe: a Fera | rosto da Freya |
| 23 **A cidade dos momentos** | praça parada no melhor dia | entrar em uma cena parada e mudar um detalhe | retoca a cena como um quadro | Sincelo, Moldura (nova) | uma pena |
| 24 **O recibo** | a estrada da neve, sozinho | tudo o que pedia dupla falha | pinta sozinho o que antes era a dois | Monge de Gelo, Moldura | o nome: *o Apagador* |
| 25 **O castelo de espelhos** | castelo de gelo | ver no espelho o que não se vê na sala | o traço sai invertido do outro lado | chefe: o Reflexo | **Espadas Flutuantes**, rosto do Bjorn |
| 26 **O Escultor** | a oficina no alto do castelo | lutar entre um instante e outro | pinta no tempo parado; tudo acontece quando ele volta | chefe: o Escultor | **Armadura** |
| 27 **Degelo** | tudo de novo, ao contrário | fugir do gelo que se parte, com os quatro amigos | pontes de um traço, em corrida | o próprio gelo | **Vermelho Primeiro** |

**Quem vai junto:** Dylan, Sigrid e Leif no barco; Solveig vigia o leme. Freya entra no 22, Bjorn no 25. No 24 Sakray anda sozinho, e Leif só volta no 27.
**Rostos que voltam:** Freya (22), Bjorn (25), a cidade inteira (27).

## O que cada capítulo conta
- **19.** A água endurece atrás do barco. O porto inteiro acena para o mar, sorrindo, e ninguém pisca. No pé de cada pessoa há a mesma marca de cinzel. Alguém anda roubando o laranja das fogueiras. No fim, é o livro que some. *(detalhe em `docs/capitulos/19_o_porto_de_gelo.md`)*
- **20.** A ladra está em cacos e com frio: as cores roubadas são para se aquecer. Ela não lembra do próprio rosto, então vira qualquer coisa.
- **21.** Bjorn não fala há nove anos porque a última palavra dele acordou a avalanche que levou o mosteiro. Ensina com as mãos. O sino é a primeira voz dele.
- **22.** A Fera não quer matar: ela apaga o que dói olhar. Dentro dela está o rosto da Freya.
- **23.** A avó abraça o neto que já se foi lá fora. O jogador escolhe quem acorda primeiro; ela pede para ser a última.
- **24.** Leif reconhece a letra do recibo. Um senhor educado comprou dele o mapa da vila, sete anos atrás. Sakray vai embora sem ele.
- **25.** O castelo mostra o que cada um não quer ver.
- **26.** O Escultor talhou o último sorriso da esposa e parou o mundo ali. O fim da luta é devolver o instante seguinte a ela.
- **27.** A cidade termina o aceno. A avó se despede direito. No porto, Leif espera. Quem responde por trás do gelo é um **vulto, sem rosto e sem olhos**, e agora com nome: o Apagador.

## Inimigos novos
- **Sincelo** (19): guerreiro de tinta fino, de capa de palha e chapéu largo, dentro de uma casca de gelo. Com a casca, mal se arranha. **Perto do fogo ela derrete** e ele fica lento e mole. A lança é um sincelo comprido, e quebra quando é aparada.
- **Monge de Gelo** (21): pesado, só cai com golpe carregado ou com som.
- **Moldura** (23): um quadro que anda e prende o último golpe do jogador numa pintura; quebrar a pintura devolve o golpe.

## O que o 27 deixou pronto
- **Degelo** (`scripts/world/thaw.gd`, `ice_floe.gd`): água que sobe e desce, placas firmes e finas, balsa, poças, enxurrada, blocos que caem. Quem vem junto salta as placas sozinho.
- **A água** (`assets/environments/gelo/degelo.gdshader`): também é mar congelado (`preso`) e mar de tinta (`tinta`), pronta para a abertura do 28.
- **Gente que acorda** (`Thaw.acorda`): a cor e o movimento voltam de onde pararam.
- **O fim:** Sakray afunda sozinho na tinta, no cais ao lado do farol, depois de soltar a mão de {mapeiro}: "Desenha o caminho até lá embaixo." Os cinco amigos ficam em cima.

## O que o 26 deixou pronto
- **Instante parado** (`scripts/world/still_time.gd`): `StillTime.para(segundos)` congela inimigos, orbes, páginas, amigos e a neve; os golpes dados nesse tempo acontecem de uma vez na volta. Serve a qualquer luta, e é o poder do Escultor no mundo 5.
- **O Escultor** (`scripts/enemy_ai/sculptor_boss.gd`): a luta, sem depender da sala nem dos amigos, e ator nas cenas: `SculptorBoss.atriz(...)`. O palco do capítulo está em `scripts/story/sculptor_fight.gd`.
- **Página da Armadura** (`data/summons/armadura.tres`, `scripts/summoning/armor_summon.gd`).
- **Oficina** (`tools/arte/oficina.py` e `nivel_oficina.py`): arco, pedestal, bloco por talhar, estante de potes, bancada, rosto gigante, parede com janela que abre, cadeira de balanço, blocos que caem, globo de neve.

## O que o 25 deixou pronto
- **Espelho barato** (`scripts/world/mirror.gd`, `"espelho"` na fase): sem segunda câmera, desenha de novo só quem importa do outro lado do vidro e embaixo do chão. Cada um pode existir nos dois lados, só lá ou só cá. Inimigo só do espelho: `{"miragem": true}` na onda.
- **Traço invertido** (`mirror_stroke.gd`): `MirrorStroke.risca(...)` em qualquer cena.
- **Espadas Flutuantes** (`swords_summon.gd`): três lâminas, uma por golpe; acham quem só existe no espelho.
- O modelo do Reflexo já está no jogo: armadura de samurai de gelo, com nada dentro além de uma luz.

## O que o 24 deixou pronto
- **Coisas que só abrem a dois** (`scripts/world/pair_work.gd`): qualquer fase liga com `"pares"` no arquivo. Grade, ponte levadiça e portão. Nascem abertas; a história fecha.
- **Amigo desenhado** (`scripts/npc/drawn_friend.gd`): papel claro com traço azul, no corpo de qualquer personagem. Anda, segura, bate, não fala, e se desfaz.
- **Golpe em dupla** (`scripts/story/pair_blow.gd`): com o amigo ao lado, sem ninguém, ou com o desenho.
- **Estrada** (`tools/arte/estrada.py` e `nivel_estrada.py`): casa do correio, sarilho, grade, ponte, moldura de feira, placa, portão de duas mãos.

## O que o 22 deixou pronto
- **Chão de papel** (`scripts/world/paper_floor.gd`): qualquer fase liga com `"papel"` no arquivo. O chão some folha por folha e o jogador redesenha.
- **A Fera** (`scripts/enemy_ai/beast_boss.gd`): a luta, e também como atriz em cenas: `BeastBoss.atriz(...)`. Com rosto desenhado, pode voltar como amiga.
- **Planície** (`tools/arte/planicie.py` e `nivel_planicie.py`): trenó, casinha, quadro de retratos, boneco de cara lisa.

## O que o 20 deixou pronto
- **`sem_livro`**: qualquer missão pode tirar o livro. **`disguise_hunt`**: procurar o que não é coisa, com pistas de neve, pegada, rabo, tremor e frio.
- **Página da Raposa** (`data/summons/raposa.tres`, `scripts/summoning/fox_summon.gd`).
- **Telhados** (`tools/arte/telhados.py` e `nivel_telhados.py`), chaminé, boneco de neve, toca de pano.

## Chefes
- **Fera Sem Rosto** (22): lobo branco enorme, pelo branco e roxo, cabeça lisa de papel com a borda serrilhada (aprovado). Onde passa a pata, o cenário vira papel. O jogador redesenha o chão; ela hesita toda vez que vê alguém desenhando.
- **O Reflexo** (25): ver abaixo.
- **O Escultor** (26): conta três batidas de martelo, e na terceira o tempo para. No instante parado só o jogador se mexe, e o que ele pintar acontece de uma vez quando o tempo volta.

## As duas trocas
**O Reflexo** não copia golpe nem tem a cara do Sakray: isso o Copiador já fez.
- **A, escolhida: só existe do outro lado.** Um cavaleiro de gelo que se vê no chão e nas paredes de espelho, mas não na sala. O jogador luta olhando o reflexo: bate no ar vazio, no lugar em que o outro está do lado de lá. O pincel atravessa o vidro, e o traço sai invertido. Não pune hábito, pede olhar.
- **B: o que ele teria sido.** No espelho está o menino de dez anos que não correu da porta. Não se luta com ele: acompanha-se, passo a passo, até a porta se fechar. Mais triste, menos chefe.

**As nove cópias da Freya** não são pessoas iguais: isso a pilha do 18 já fez.
- **A, escolhida: nove disfarces.** Ela vira coisa: uma lanterna, um boneco de neve, um barril, uma estátua da rua. O que a entrega é a neve (pegada que acaba no nada, neve derretida em volta) e a cauda que sobrou do lado de fora. Jogar tinta no lugar certo desfaz o disfarce.
- **B: nove cores.** Cada cauda guarda uma cor roubada. Ela solta uma por vez para atrapalhar, e o jogador devolve cada cor ao telhado de onde saiu. Mais bonito, menos divertido de procurar.

## Peso e reaproveitamento
Kits da vila, do navio e do mar com **neve por sombreador** (`mundo_neve.gdshader`): nenhuma textura nova. Peças novas: ondas paradas, barcos presos, gente no gelo, farol. Chão próprio (`gelo/neve.gdshader`). Alvo por capítulo: até 220 MB de textura.

**Medido** (`tools/testes/texturas.gd`, `--toque`, na missão 4 do capítulo 19): de 393 para 263 MB na placa, e de 323 para 202 MB em arquivos. No mesmo aparelho de teste o capítulo 16 dá 365 e o 4 dá 348. Saiu o que só era carregado por engano ou por costume: inimigos e chefes do mundo 2, páginas fora da mão, a pintura do Mascareiro (o passo "cor" tem o nome do arquivo dela), o mato (`folhas_gelo.png`, metade do lado), fundos de outros capítulos, logotipos do menu. As maiores que ficaram: Sakray 24 MB, casas e peças pintadas 37, moradores 18, luta (`ui/lote`) 7,6, Sincelo 6,7, selo 5,3, armas 5,3, mato 5,3, lobo e onça 5,3 cada.
- Fase sem mato: `"sem_mato": true`. Quem só fala de longe: `"so_voz": [...]` no arquivo da missão.

## Modelos prontos
| Quem | Arquivo | Triângulos | Movimentos | Gerador |
|---|---|---|---|---|
| Freya | `assets/characters/moradores/freya.glb` | 11.876 | 18 | `tools/arte/mundo3.py` |
| Sincelo | `assets/creatures/sincelo.glb` (a casca de gelo é uma peça à parte) | 10.630 | 11 | `tools/arte/mundo3.py` |
| Bjorn | `assets/characters/moradores/bjorn.glb`, 2 m | 14.610 | 25: os de morador, espera, reverencia, nao_falo, segura, segurando, solta, sino, martela, varre | `tools/arte/mundo3.py` |
| Monge de Gelo | `assets/creatures/monge.glb`, 2,35 m (a casca é peça à parte) | 10.223 | 9: parado, anda, palma, pisa, dano, quebra, levanta, nasce, morre | `tools/arte/mundo3.py` |
| Fera Sem Rosto | `assets/creatures/fera.glb`, 3 m de altura | 16.715 | 12: parado, anda, corre, investida, patada, bote, avisa, uiva, hesita, dano, cai, caido | `tools/arte/mundo3_fera.py` |
| Moldura | `assets/creatures/moldura.glb`, 1,95 m (a tela recebe o rosto de quem foi preso) | 7.354 | 9: parado, anda, morde, engole, cospe, dano, tonta, nasce, morre | `tools/arte/moldura.py` |
| O Escultor | `assets/creatures/escultor.glb`, 2,25 m. Malha e pintura são do **modelo mandado pelo autor** (visual definitivo); a cabeça e o cabelo são a malha `cabeca`, com folha própria (`escultor_rosto.png`); o pó no nariz é `e.param("po", 0 a 1)` sobre `escultor_po.png`; luz macia em `escultor_rosto.gdshader`. **Ele não usa as mãos**: só a ponta dos dedos sai da manga, e o cajado e o martelo voam ao lado dele, movidos pelo olhar; no aviso de cada golpe os dois ficam azuis (`energia`) e um anel de tinta no chão se fecha onde vai bater | 14.244 | 30, com as três batidas, `tonto`, `devolve` e os do mundo 5: `fios` e `puxado` | `tools/arte/escultor_modelo.py`, `autor.py` e `mundo3.py` (o arquivo original não fica no repositório) |
| O Reflexo | `assets/creatures/reflexo.glb`, 2,3 m sem os chifres (viseira no osso `visor`) | 8.679 | 10: parado, anda, corte, desce, estocada, tonto, dano, entra, visor, morre | `tools/arte/mundo3.py` |

**Situação:** os capítulos 19 a 24 estão abertos para quem joga. O 26 está inteiro e escondido (`"rascunho": true`); o 25 (`docs/capitulos/25_o_castelo_de_espelhos.md`) e o 27 (`docs/capitulos/27_degelo.md`) também. O mundo 3 está inteiro. O modelo do Escultor já está no jogo.

## Ideia do autor: a Freya de tinta, super especial

O autor sugeriu: a Freya em forma de tinta é um **super especial** que o Sakray ganha. Ainda não feito.

Proposta, ainda não aprovada pelo autor:
- **Quando ganha:** no 27, na missão "A volta inteira", quando ela termina a dança que tinha parado. É o presente dela, e ela continua andando com o grupo.
- **Como nasce:** o jogador risca uma volta inteira com o pincel, e a Freya se forma da tinta: azul-noite com bordas azul-elétrico, as nove caudas abertas. Nada aparece pronto.
- **O que faz:** gira uma volta, e as nove caudas batem uma por uma em quem estiver em volta. No fim, a geada prende os inimigos por um instante.
- **Uso:** mais raro que o especial comum, com a barra cheia duas vezes. Contra chefe, tira bastante vida, mas não o prende.
- **Peso:** usa o mesmo modelo dela com a tinta por cima, sem textura nova grande.

**Ela anda com o Sakray como raposa (ideia do autor).** Depois do 22, a Freya acompanha o grupo em forma de raposa branca e vira gente para conversar e nas cenas. No super especial, a raposa salta, se desfaz em tinta e vira a Freya de nove caudas. A raposa do livro (página "raposa", do 22) continua sendo um desenho, de tinta escura: as duas não podem se confundir.

## Para o autor rever
Escolhas feitas para não parar. Todas são fáceis de trocar: nomes em `data/elenco.json`, falas no gerador do capítulo, desenhos guardados.

| O quê | Ficou | A outra opção |
|---|---|---|
| O Reflexo (25) | só existe no espelho | o menino que não correu |
| As nove da Freya (20) | nove disfarces de coisa | nove cores soltas |
| Nome do inimigo do gelo | Sincelo (o gelo que pende do beiral) | Geada |
| Fim do 19 | a raposa leva o livro | ela leva só a chama do farol, e o livro some no começo do 20 |
| **Freya** | **APROVADA pelo autor: opção 1** (branco, faixa vermelha, saia azul, muitas caudas) | desenhos 2 e 3 guardados |
| **Fera Sem Rosto** | **APROVADA pelo autor: opção 1** (lobo branco, pelo branco e roxo, cabeça lisa de papel com borda serrilhada) | urso sem rosto |
| Sincelo, desenho | guerreiro de chapéu largo (opção 1), com capa de palha no modelo 3D em vez da armadura do desenho | duende de pingentes, menor e mais engraçado |
| Bjorn | opção 1: cabelo comprido preso e barba curta, com o colar de contas e as manoplas por cima | monge careca com o colar de contas; rapaz magro de camisa branca |
| Monge de Gelo, desenho | capuz sem rosto, robe claro, punhos e ombros de gelo | barba de gelo; armadura cinza |
| O Escultor, rosto | o **retrato das falas** (`escultor.webp`) foi **aprovado pelo autor** ("está ótimo"); a cabeça 3D foi refeita a partir dele e espera o olhar do autor | nenhuma: o retrato não muda |
| O Escultor, corpo | homem de prata, calmo e triste (opção 1), escolhido pela coordenação; o autor ainda não comentou o corpo | metade gelo, de preto |
| A despedida (26) | um quadro de tela cheia, ele com pó no nariz e ela rindo, atrás das falas (`assets/environments/gelo/quadro_po.webp`) | sem o arquivo, a cena volta sozinha para a câmera de perto |
| Fim do 20 | ela devolve o livro e deixa meia página, que Sakray termina | ela só devolve o livro, e a página vem do rosto, no 22 |
| Nome da Freya no 20 | continua "???" até o rosto voltar, no 22 | ela diz o nome na toca |
| Fundo do 19 | montanhas, sol baixo e castelo longe | mais frio e sem sol; montanha refletida |
| O frio | gasta a vida até 25% e para | nunca gasta a vida, só deixa lento |
| A última palavra do Bjorn (21) | "Cheguei!", gritada de alegria na volta de uma viagem | um grito de aviso, que chegou tarde |
| Bjorn fala? (21) | não fala; o sino é a voz dele, e ele fica no mosteiro | ele diz uma palavra só no fim do capítulo |
| Os outros monges (21) | onze, parados sorrindo atrás do gelo, para acordar depois | a avalanche levou todos, e sobraram as tigelas |
| Segurar o ataque (21 em diante) | o voo guiado continua, e cheio vira golpe pesado ao soltar | o golpe pesado toma o lugar do voo guiado |
| Errar a hora na avalanche (21) | Bjorn segura a neve com as mãos e a luta segue | perde vida e repete a onda |
| Fim da luta com a Fera (22) | sem último golpe: ele desenha um rosto nela, e ela fica com ele | ela some quando o rosto da Freya sai |
| Nome da loba (22) | Floco, dado pelas crianças ("Ela era pequena") | continua sem nome |
| A Fera dá página? (22) | não: dá o rosto da Freya e uma amiga | vira página do livro |
| Perder para a Fera (22) | recomeça na fase da luta em que estava | recomeça do começo |
| Atravessar o branco (22) | o sino abre o ar, o vento empurra de volta, e ninguém perde | o vento tira vida |
| Onde a Freya reencontra o grupo (22) | esperando na beira da planície | já sai do mosteiro com eles |
| Quem acorda no 23 | três, na ordem que o jogador quiser; quem acorda antes ajuda antes nas lutas | só uma pessoa acorda, e as outras ficam para o 27 |
| O neto da avó (23) | é uma estátua de gelo feita pelo Escultor; ela sempre soube | ela não sabe, e descobre só no 27 |
| O que Sakray muda na cena da avó (23) | nada nos dois: pinta uma lanterna ao lado | não muda nada e vai embora |
| A dança (23) | dá uma volta inteira e para com três batidas de cinzel | a roda acorda de vez, e a cidade para só no 27 |
| Quem entrega o recibo (23) | a menina da bola de neve, a pedido da avó | o papel está preso no pé de uma estátua |
| A briga (24) | Leif admite tudo, sem se defender, e é Sakray quem vai embora | Leif foge antes de contar |
| A ponte do mapa (24) | está debaixo do branco e não se vê: é preciso confiar e andar | ela aparece quando a Tinta a pinta |
| Quem ele desenha no portão (24) | {mapeiro}, por escolha, sem perdoar ainda | Sigrid, e o Leif só no 27 |
| O círculo na casa azul (24) | é o dedo do jogador que marca, na lembrança do Leif | a cena só é vista |
| O fio roxo (24) | amarra o recibo, foge contra o vento e reaparece no portão, sem explicação | não aparece antes do mundo 5 |
| O livro escreve sozinho (24) | "Viu? Sozinho, o seu traço fica mais firme." assinado | a letra só volta no 25 |
| Por que ela ria (26) | havia pó de gelo no nariz dele, e ele lavou o rosto | uma piada que só os dois conheciam |
| O motivo do riso (26) | ele entregou o motivo ao Apagador em troca do martelo que para o tempo | o martelo sempre foi dele |
| O fim da esposa (26) | {signe} pede a janela aberta, vê a neve e vira neve encostada nele | ela acorda e fica, doente |
| O nome do Escultor (26) | {edvin}, dito uma vez só, por ela | ninguém diz o nome dele |
| O globo de neve (26) | ele oferece os pais de Sakray num instante parado, e Sakray recusa porque ele não sabe do que eles riem | nenhum pedido, a luta começa direto |
| O fio roxo (26) | escorrega do pulso dele e vai embora; ele nunca o tinha visto | Sakray guarda o fio |
| O Escultor depois da luta (26) | fica e segura a escada enquanto o gelo derrete | desce com o grupo para a praça |
| O bigode do {dylan} (26) | fica até o fim da escada | some assim que o tempo volta |
| Onde estava o Vermelho Primeiro (27) | no fundo da xícara do neto, que a {avo} continuou servindo | guardado no castelo |
| O nome do neto (27) | {neto}, dito pela primeira vez na casa de chá | ela nunca diz o nome |
| O neto (27) | é de gelo mesmo, e vira neve quando ela abre os braços | ele era de verdade e acorda |
| O botão da despedida (27) | um só, "Ficar junto"; quem solta é ela | o jogador solta |
| A dança da {freya} (27) | o Escultor bate a quarta batida, no tempo, e ajuda a terminar | ninguém interrompe |
| {mapeiro} (27) | Sakray continua bravo e anda do lado dele mesmo assim | o perdão vem inteiro, no porto |
| As vinte moedas (27) | compram lenha para um fogo só | ele as joga no mar |
| Quem cai na tinta (27) | só Sakray, que solta a mão de {mapeiro} e pede que ele desenhe o caminho | os dois caem juntos |
| Quem vai com ele no 25 | sozinho na primeira missão; os outros seguiram de longe | o grupo inteiro já entra junto |
| A primeira palavra do Bjorn (25) | "Cheguei.", baixinho | o próprio nome, ou um grito que não derruba nada |
| O recado no espelho (25) | "Cinco. Que sala cheia. Uma hora alguém sai." | só as três batidas, sem letra |
| A altura da dificuldade do Reflexo (25) | perto de 1 minuto e 15 de luta, com duas ou três puxadas | mais curto, sem a fase das três imagens |
