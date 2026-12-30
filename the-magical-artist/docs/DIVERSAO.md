# O que deixa a luta gostosa

Os números ficam em `data/diversao.json`; mude lá, sem tocar no código. Depois rode:

```bash
python3 tools/testes/confere_dados.py
```

```bash
godot --headless --path . --fixed-fps 60 -- --robo --criterios=res://tools/testes/diversao.gd --missao=8
```

O segundo comando testa cada item abaixo dentro do jogo. `--so=combo` testa só um. Com tela e `--fotos=pasta`, fotografa.

## Traço Vivo (`combo`)

A pincelada embaixo da barra de tinta. Cada golpe tem um tipo: `corte1`, `corte2`, `estocada`, `giro` (no ar), `guiada`, `aparada`, `devolvido`, `especial` e o nome de cada página chamada.

| valor | o que faz |
|---|---|
| `tempo`, `tempo_toque` | segundos até o traço secar (no celular é um pouco mais) |
| `seca` | ao secar, cai um nível e ganha esta fração do tempo para reagir |
| `sem_alvo` | velocidade do tempo quando não há monstro vivo (entre uma leva e outra) |
| `memoria`, `repete` | um tipo que já apareceu `repete` vezes nos últimos `memoria` golpes não faz mais crescer |
| `novo`, `igual` | pontos de um tipo que não estava na memória e de um que estava |
| `cansa` | cada golpe repetido enche menos o tempo; quem só repete perde o traço |
| `niveis` | pontos para x1, x2, x3 e x4 |
| `variado` | quantos golpes diferentes precisam estar na memória para subir a cada nível (só cortar nunca passa de x3) |
| `tinta`, `brilho` | quanto rende cada golpe em cada nível |
| `rastro`, `claro` | largura e luz do rastro da arma |
| `escala`, `volume` | a nota do impacto, em semitons a partir do ré, e a altura do som |

Só apertar atacar chega ao x3 e cansa. Misturar pulo, guarda na hora certa, arma guiada e páginas leva ao x4. Ser ferido acaba com o traço; aparar e defender, não.

## Esquiva perfeita (`esquiva`)

Esquivar bem na hora do golpe: o mundo quase para, uma silhueta de tinta leva o golpe no lugar do Sakray, a tinta volta e o golpe conta para o Traço Vivo. Comemora uma vez por esquiva.

| valor | o que faz |
|---|---|
| `janela` | segundos do começo da esquiva em que ela vale |
| `tinta`, `brilho` | quanto ele ganha |
| `lento`, `ritmo` | quanto dura e quão devagar fica o mundo |
| `folego` | segundos sem poder ser ferido depois |
| `palavra` | o que aparece pintado sobre ele |

## Quase lá e volta rápida (`volta`)

Quem cai volta a jogar em cerca de um segundo e meio, com a vida cheia, sem menu. Enquanto a tinta cobre a tela, o desenho do monstro aparece pintado só até onde o Sakray chegou: "Faltava só 12%". O número é sempre o verdadeiro (enquanto sobra um fio de vida, falta pelo menos 1%); nas lutas em bando, conta quantos faltavam. A melhor marca de cada luta fica salva (`marcas`), vira um risco de ouro na barra do chefe e, quando é passada, "Nova marca!". Qualquer botão adianta. A música não para: fica longe e volta.

| valor | o que faz |
|---|---|
| `cai` | segundos vendo ele cair |
| `cobre`, `mostra`, `lava` | segundos cobrindo a tela, com o cartão à mostra e lavando a tinta |
| `resto` | segundos que o cartão ainda fica por cima do jogo que já recomeçou |
| `surdo` | segundos, desde a queda, em que os botões não adiantam (quem ainda estava batendo não pula sem querer) |

## Retoque (`retoque`)

A mesma tinta que luta também cura. Segurar o livro (Q; no celular, o botão do livro, com um anel que enche): o Sakray vira desenho a lápis e o pincel grande dá voltas nele, enchendo o contorno de tinta dos pés à cabeça. Ele fica parado e pode ser ferido: um golpe, uma esquiva ou qualquer outro comando interrompe, e aí a tinta não se gasta. Quem continua segurando não precisa apertar de novo: assim que ele fica livre, recomeça. Terminado um retoque, continuando a segurar começa outro. Toque curto abre o livro; com a vida cheia, segurar também abre. A Tinta ensina uma vez, quando a vida cai da metade.

| valor | o que faz |
|---|---|
| `espera` | segundos até o aperto deixar de ser um toque |
| `seg` | segundos de cada retoque |
| `custo`, `cura` | tinta que gasta e vida que volta |
| `ensina` | parte da vida abaixo da qual a dica aparece pela primeira vez |

## Três traços (`data/tracos.json`)

Em três momentos da Parte 1 (depois da primeira luta com a lança, da Onça e do Golem) a Tinta oferece três papiros e o jogador fica com um. Um traço não soma porcentagem: ele muda o que um golpe, uma esquiva ou uma página faz. No celular o primeiro toque levanta o papiro e o segundo escolhe, para ninguém ficar com um sem querer.

- A oferta nunca traz três da mesma etiqueta, nem algo que ainda não dá para usar (`precisa`), e a partir da segunda sempre inclui um que combine com o que ele já tem.
- O sorteio fica no jogo salvo (`sorte`): fechar e abrir não troca os papiros. O que sobrou pode voltar em outra oferta.
- Os escolhidos ficam em selos vermelhos ao lado da vida (o selo salta quando o traço age) e na aba "Traços" do livro.

| campo | o que é |
|---|---|
| `etiquetas` | a primeira é a principal; as outras também servem para combinar |
| `texto`, `liga.texto` | o que ele faz (até 64 letras) e o que muda com outro traço da etiqueta `liga.com` (até 36) |
| `dica` | comando e frase que aparecem quando a cena acaba |
| `precisa` | `pagina` (só depois da primeira página) ou `retoque` (só depois de aprender) |

| traço | valores |
|---|---|
| Corte que Volta | `espera` até a repetição, `dano` em relação ao golpe |
| Ponta Molhada | `limite` de manchas quando combina com uma lâmina |
| Espelho | `raio`, `dano`, `forca` da onda |
| Rascunho | `espera` até estourar, `raio`, `dano`, `manchas` |
| Garra Funda | `dano`: quantas vezes mais em quem está manchado |
| Tinta Fiel | `devolve` (parte do custo), `tempo` (quantas vezes mais em cena), `soma` (segundos por esquiva) |
| Passo de Nanquim | `pulo` (força do segundo pulo), `raio` da poça |
| Vento da Página | `alcance`, `vel`, `dur` do voo até o inimigo |
| Contorno Vivo | `anda` (parte da velocidade), `custo` (parte da tinta), `brasa` (segundos) e `dano` do golpe retocado |

`manchas`: `limite` para estourar, `dura` até secar, `descansa` (o mesmo golpe não mancha duas vezes), `raio`, `dano` e `forca` do estouro.

Para criar um traço: uma entrada em `data/tracos.json`, um desenho em `tools/ui/pincel.py` (`tracos`) e o efeito em `scripts/combat/ink_traits.gd`. O que um traço faz sozinho não conta como golpe misturado no Traço Vivo.

## Fraquezas (`fraquezas`)

Cada monstro tem um jeito, e com ele um golpe que dói mais e outro que mal arranha. Não existe resposta que sirva para todos.

| | teme | aguenta |
|---|---|---|
| **Mancha Viva** (rápida) | corte largo, Onça, Golem | ponta da lança, Espada, Olho Vigia |
| **Olho da Tinta** (de longe) | o próprio tiro devolvido, Onça, Manchas | Defensor, Golem |
| **Golem** e **Caco** (pesados) | ponta da lança, Espada, Defensor, Olho Vigia | corte largo, Onça, Manchas |

- **Em cheio:** um risco dourado atravessa o monstro, com som cheio, mais tinta e uma parada de golpe um pouco maior. **Mal arranhou:** risquinho cinza, som seco e quase nada de tinta.
- A carta da página que pega em cheio alguém que está perto ganha moldura dourada e um alvo no canto.
- No livro, a página mostra quem ela vence e a do monstro mostra o que ele teme e aguenta (só com o que o jogador já tem). A Tinta explica uma vez.
- Respingos, a Onça gigante, a arma guiada e o Portal das Luzes ficam fora da conta.

| valor | o que faz |
|---|---|
| `vantagem`, `desvantagem` | quantas vezes o dano |
| `avisa` | segundos entre uma palavra pintada e a próxima do mesmo tipo |
| `ensina_apos` | quantos golpes marcados até a Tinta explicar |
| `golpes` | o símbolo, o nome no livro e quais golpes contam (`corte1`, `corte2`, `giro`, `estocada`, `volta`, `devolvido`) |
| `monstros` | `teme` e `aguenta`: um golpe da lista de cima ou o nome de uma página; `como` copia de outro monstro |

O **Caco do Golem** (`data/enemies/caco.tres`) é um pedaço do Golem que ainda obedece à Sombra: pesado como ele, sem a segunda metade da luta e sem os espinhos no chão. Aparece na luta do portão do castelo, junto de um Olho e de Manchas, onde o jogador usa a página do Golem e o terceiro traço pela primeira vez.

## Pincelada (`pincelada`)

O golpe do próprio pincel, enquanto não existe arma nenhuma: dois arcos curtos de tinta. Quebra o que está no caminho, corta capim e estoura respingos. Assim que a primeira arma nasce do papiro, "atacar" passa a ser ela.

| valor | o que faz |
|---|---|
| `dano`, `alcance`, `dur` | dano por arco, metros até onde a tinta vai e segundos de cada arco |
| `rastro` | segundos que a tinta fica no ar |

## Respingos e o respingo ladrão

O menor monstro do jogo (`data/enemies/respingo.tres`): um pingo de tinta que roubou uma cor. Cai com um golpe, vem em bando de 3 a 5 e só dois pulam de cada vez. Ao estourar, deixa a cor no chão e solta uma gota. Quem está perto do que estourou salta para trás. Serve para as mãos nunca ficarem paradas entre as lutas de verdade: três deles não chegam a tirar 10 de vida.

O ladrão (`data/enemies/ladrao.tres`, passo `perseguicao`) foge com alguma coisa, deixa gotas pelo caminho, cansa e entrega depois de três toques. Ele corre mais devagar quando está longe e para de vez em quando: ninguém fica sem alcançar.

## Vasos, barris, potes e caixotes (`potes`)

Um golpe quebra qualquer um, e o golpe de um monstro também. Eles se partem nos próprios pedaços (tábuas ou cacos, cortados da peça quando o jogo abre), soltam gotas de cor e às vezes uma dourada. O que quebrou continua quebrado no jogo salvo.

| valor | o que faz |
|---|---|
| `chance` | chance de sair uma gota dourada (0.05 = uma em vinte) |
| `garantido` | sem nenhuma dourada até aqui, a próxima quebra traz uma |
| `capim` | chance de um tufo cortado soltar uma gota |

## Gotas de cor (`gotas`)

As do caminho vêm sozinhas quando ele passa perto; apanhadas em seguida, sobem a escala das músicas. Um grupo inteiro rende um prêmio. As que saltam de um vaso voam até ele.

| valor | o que faz |
|---|---|
| `tinta`, `tinta_solta`, `tinta_grupo` | tinta de uma gota do caminho, de uma solta e do grupo completo |
| `seguida` | segundos entre uma e outra para a nota continuar subindo |
| `dourada` | quanto a tinta máxima cresce |
| `escala` | a nota de cada gota seguida, em semitons a partir do ré |

Os lugares ficam em `data/brindes/<mundo>.json`:

- `gotas`: grupos `{"id", "n", "de": [x, y, z], "ate": [x, y, z], "arco", "onda", "ouro"}`. O `y` é contado do chão; `arco` é a altura do meio; `onda` faz a fila serpentear; `ouro: true` faz do grupo gotas douradas à vista, para prêmios difíceis de alcançar. O `id` fica no jogo salvo: não troque o número de um grupo que já existe.
- `coisas`: `[peça, x, z, giro, escala, altura, grupo]`. A altura serve para empilhar. Com `grupo`, a peça só quebra quando a história pede (passo `quebra`) e aguenta dois golpes. O jogo salvo guarda o que quebrou pela posição na lista: **peça nova entra no fim**. Os vasos do cenário que estão perto do caminho também quebram, sem precisar entrar na lista.
- `lacunas`: o prêmio de cada desenho opcional do mundo (lista `lacunas` da fase).

| prêmio | o que faz |
|---|---|
| `vida` | aumenta a vida máxima |
| `cura`, `tinta` | devolve esse tanto |
| `cheio` | enche vida e tinta |
| `gotas` | quantas gotas saltam dali |
| `voz` | `[quem, texto]`: uma fala curta, sem parar o jogo |
| `na_luta` | pode ser pintada no meio da luta: tudo congela até a pincelada acabar |
| `prende` | segundos em que o Golem larga o golpe e olha a luz |

As lanternas do pátio usam `na_luta` e `prende`. Se ele cai, elas se apagam e valem de novo.

O pé da página do livro mostra quantas gotas, douradas e desenhos ele já juntou.

## Fechaduras, baús e penas (`fechaduras`, `baus`, `niveis`)

A lista das fechaduras está na fase (`data/fases/mundo1.json`, "fechaduras"); a cena é `scripts/world/ink_lock.gd`. De perto aparece "Abrir" com o desenho da página que abre. Sem a página aparece "Falta: ???" (ou o nome, se ele já encontrou o monstro), e a fechadura fica anotada na aba Lacres do livro. Quando a página chega, a Tinta lembra. Não há convite no meio de luta.

Todo baú mostra três contornos; o jogador escolhe um e pinta. Quem pula a cena também escolhe.

| Prêmio em `baus` | O que faz |
| --- | --- |
| `gota` | `tinta`: soma na tinta máxima e enche |
| `coracao` | `vida`: soma na vida máxima e cura |
| `pena` | `penas`: Tinta Viva custa 1, Obra-prima custa 2 (`data/niveis.json`) |
| `gotas` | `gotas`: quantas gotas de cor saltam |
| `especial` | enche o círculo da luz |

`nome` e `linha` são o rótulo embaixo do contorno; `aviso` é a frase depois. O número nos textos precisa ser o mesmo dos dados.

`niveis` tem o nome e a frase de cada nível; a força está em `data/niveis.json`. Com uma pena, o livro pergunta qual desenho ela termina, e o dedo completa os traços. A pena guardada fica no canto da página, fora das lutas.

No fim da Parte 1, se ficou algo fechado, o menu oferece "Continuar explorando". Os textos dessa parte estão em `data/missoes/mundo1.json`, "depois"; os nomes dos lugares, em "lugares".

## Noite e luz segura (`noite`)

De noite, um monstro fora da luz é um vulto: o golpe passa por ele e o dele acerta. Dentro da luz ele fica lento e o golpe conta. Tiro devolvido e a pintura especial acertam em qualquer lugar.

- **Lanterna:** acender é fechar um círculo com o dedo. A chama gasta; quando fraca, a tela oferece "Reavivar". A refeita com o Azul não gasta.
- **Olho da Tinta:** de noite ele procura uma lanterna, para na luz, puxa o ar e sopra. Um golpe interrompe.
- **Breu** (`data/enemies/breu.tres`): escuridão coalhada que fecha o caminho. Só quebra dentro da luz.
- **Defesa:** se todas as lanternas ficam apagadas por `folga` segundos, a onda recomeça como estava, com a vida cheia. Onda vencida cedo adianta o relógio (`dispara` vezes mais depressa).
- **Quem ajuda:** o `guardiao` segura um monstro, a `menina` joga gotas de tinta, o `menino` conta uma estrela e ela cai iluminando o chão por 5 segundos.
- **Página Lanterna:** uma luz que anda com o Sakray e vai na frente quando ele guia a arma.
- **Casa às escuras:** só a Lanterna mostra o que há nela. Cada achado pede um traço diferente e deixa uma luzinha; o breu foge de canto em canto, apaga tudo no fim e a Lanterna o espanta.
- **Vaga-lumes:** `vaga: true` num grupo de gotas. Só existem de noite; `so` prende o grupo a uma missão.
- **Desenhos de giz** (`segredos` em `data/brindes`): só a luz mostra. Achar todos solta uma gota dourada.
- **Tinteiro Azul:** perto de algo quebrado, segurar o livro (ou tocar no tinteiro, ou F) molha o pincel por `molhado` segundos.

| valor | o que faz |
|---|---|
| `lento` | velocidade do monstro dentro da luz |
| `dura` | segundos de uma chama cheia durante a defesa |
| `reaviva` | abaixo desta carga a tela oferece "Reavivar" |
| `sopro` | segundos que o Olho leva para apagar |
| `segura_a`, `segura_dano`, `segura_seg` | distância, dano e intervalo da ajuda do `guardiao` |
| `gotas_seg`, `estrela_seg` | intervalo das outras duas ajudas |

`tools/testes/noite.gd` confere tudo isto: `--robo --capitulo=2 --missao=1 --criterios=res://tools/testes/noite.gd`.

## A mata (capítulo 3)
Regra da casa: errar custa embalo, nunca o caminho. A pegada que o vento leva volta em um segundo; o tropeço em cima do lobo só o deixa mais lento; o monte vazio só rende uma bronca.
- **Olhos na neblina** (`scripts/story/fog_eyes.gd`): do rosnado até valer são 0,7 s (`FOLGA`), e os olhos ficam abertos 2 s (`ABERTOS`).
- **Pegada ao vento** (`footprints.gd`): o tempo é a distância dividida por 3,4 m/s, mais 0,9 s. Todas inteiras enchem 30 do brilho especial.
- **Cerca de espinhos** (`ink_fence.gd`): 34 de dano, uma vez por Uivo, três vezes por cerca.
- **Montado no lobo** (`wolf_ride.gd`): 8,2 m/s; o salto vale se ele estiver a mais de 0,45 m do chão quando a raiz chega.

Conferir: `--criterios=res://tools/testes/lobo.gd` com `--capitulo=3 --missao=0`. E `tools/testes/cenas.gd`, do mesmo jeito, abre todos os scripts de cena.

## Explicações (`ensina`)

A Tinta fala cada uma destas frases uma vez por jogo salvo, na primeira vez em que a novidade acontece.
