# Como escrever uma missão

Uma missão é uma lista de passos em `data/missoes/<mundo>.json`. O jogo lê o arquivo e executa um passo depois do outro. Missão nova não pede código. Só uma cena que não se repete vira um arquivo em `scripts/story/`.

Quem executa: `scripts/progression/mission_manager.gd`. Cada missão é um ponto de salvamento: ao começar, o jogo salva, enche a vida e devolve 40 de tinta.

## O arquivo

| Campo | O que é |
|---|---|
| `mundo`, `parte`, `titulo` | nome da fase em `data/fases/`, número da parte e título |
| `prologo` | painéis da abertura |
| `portoes` | `[marco, desenho]`: portões de papiro que já nascem fechados |
| `gente` | quem está no caminho: `quem`, `x`, `z`, `lado`, `giz` (desenho no chão) |
| `folhas` | vestígios soltos na fase: `id`, `x`, `z`, `alto` |
| `quedas` | o que a Tinta diz quando o Sakray cai em luta (uma por vez) |
| `missoes` | lista de `{id, titulo, inicio: {x}, passos: [...]}` |

## Um capítulo novo

O capítulo 1 é `data/missoes/mundo1.json`; os outros são `cap02.json`, `cap03.json` e assim por diante. Basta criar o arquivo: quando o capítulo anterior termina, o jogo salva, oferece "Continuar" e abre o seguinte. Páginas, rostos, traços, tinteiros, fechaduras, níveis e o que foi pintado na vila atravessam. Quem escreve o arquivo pode somar estes campos:

| Campo | O que é |
|---|---|
| `fase` | a fase de `data/fases/` onde ele acontece (o capítulo 2 usa `mundo1` de novo) |
| `forca` | `vida` e `dano` dos monstros e `brilho` (quanto cada golpe enche a pintura especial), em vezes. Capítulo 1 = 1 |
| `lacunas`, `lampadas` | as que só existem neste capítulo; a lacuna fica escondida até o passo dela |
| `gente` | onde cada pessoa está quando o capítulo abre |
| `fim` | `frase`: a linha pintada na tela do fim |

O `inicio` de cada missão aceita, além de `x` e `lado`: `noite` (0 dia, 1 noite), `gente` (`[quem, x, z, lado, altura]`), `lampadas` (`{praca_1: "acesa"}`; também `apagada`, `quebrada` e `azul`) `muro`, `portoes` (`{portao_1: 1}`: quanto está aberto) e `golem` (`[x, z, "portao_1"]`: onde ele fica de guarda). É o que deixa começar em qualquer missão com o mundo certo. O `id` da missão não se repete entre capítulos.

`x` é a posição ao longo do caminho, em metros. `z` é a profundidade: negativo vai para o fundo. A altura do chão é calculada pelo jogo.

## Nomes

Nenhum nome de personagem fica escrito em fala ou em código. Use o papel entre chaves: `{menina}`, `{mapeiro}`, `{guardiao}`, `{menino}`, `{heroi}`. O nome de verdade mora em `data/elenco.json`; trocar lá troca no jogo inteiro.

## Os rostos presos

Todos, menos o Sakray, começam como sombra. O estado de cada um fica salvo em `rostos`.

| Estado | Aparência | Nome na fala | Passo que leva até ele |
|---|---|---|---|
| 0 | corpo em cacos, fendas violeta e vermelhas | ??? | começo do jogo |
| 1 | cacos presos por linhas azuis, rosto oco, já fala | ??? | `pintar_pessoa` |
| 2 | a pessoa inteira | o nome de verdade | `rostos`, depois da captura do monstro que a guarda |

Na Parte 1 a Onça guarda a `menina` e o `mapeiro`; o Golem guarda o `guardiao` e o `menino`. Antes do estado 2 ninguém pode dizer o nome da pessoa, nem ela mesma. O conferidor (abaixo) acusa quando uma fala quebra essa regra.

## Passos em que o jogador joga

| Passo | Campos |
|---|---|
| `ir` | `x`; `raio` (0.5); `perto: true` se passar do ponto não vale; `alto`: só vale a esta altura do chão (é para subir) |
| `luta` | `arena: [x1, x2]`, `ondas: [[[monstro, x, z], ...], ...]`; `dist` da câmera, `musica`, `depois` (música seguinte), `volta_x` (onde recomeça) |
| `chefe` | `quem`, `x`, `z`, `arena`, `volta_x`; `objetivo` (texto durante a luta); `entrada` (falas), `cenas: [{nome, vida, ...}]` (cena única quando a vida dele chega na fração `vida`) |
| `perseguicao` | `arena`, `x`, `z`, `rota` (os x entre os quais ele corre), `toques` (3): um respingo foge com alguma coisa e devolve quando é alcançado |
| `segue` | `quem`, `a`: quantos metros atrás do Sakray (0 = para) ou `vai`: x para onde anda sozinho. No `inicio` da missão, a lista `segue` faz o mesmo |
| `lacuna` | `id`, `voz: [quem, texto]`: espera ele chegar à falha do mundo (lista `lacunas` da fase) e a pinta com o dedo |
| `quebra` | `grupo` (peças de `data/brindes` com esse grupo), `dica`: só segue depois que ele quebrar tudo |
| `dica` | `acao`, `texto`: ensina um comando e some quando o jogador faz; `toque` (texto no celular), `pagina` (com `acao: "pagina"`) |
| `lampada` | `que`: `acende` ou `refaz` (o jogador pinta; `id`, ou `ids` para mais de uma), `apaga` ou `quebra` (acontece sozinho) |
| `defesa` | `arena`, `postes` (lanternas a manter), `seg` até acabar, `dura` (segundos de cada chama), `ondas: [{em, quem, voz, sobra}]`, `ajudas: [{quem, que}]` (`segura`, `gotas`, `estrela`), `avisos: [{apagada, seg, quem, texto}]`, `amanhece: true` |
| `rastro` | `pontos: [[x, z], ...]`, `falas: {"2": [quem, texto]}`: marcas que só aparecem dentro da luz; `calma` é o tempo mínimo entre uma e outra, `cor` a cor delas. Dentro de uma sala o x é o da sala |

Quem cai em luta volta com a vida cheia e repete a mesma luta.

As lacunas de tipo `travessia`, `escada`, `crista` e `telhado` nascem do **mapa** (capítulo 5, `scripts/world/map_work.gd`): em vez do gesto de sempre, abre o papel e ele risca o caminho. Campos: `de`, `ate`, `guia: [[u, desvio]]` (um bom traço, para a ajuda e o robô), `gotas: [u]`, `borroes: [[u, desvio, raio]]`, `livre` (o fim fica na altura que ele quiser), `branco` (papel sem desenho), `depois_de` (só existe quando a outra estiver pronta), `sobe_a`/`sobe_b` (as pontas acima do chão), `historia: true` (não oferece "Pintar"; quem abre é o passo). A forma riscada fica salva em `dados.mapa`.

As lacunas da fase que não aparecem em nenhum passo são opcionais: perto de uma, a tela oferece "Pintar". As já pintadas ficam salvas em `lacunas`; o prêmio de cada uma está em `data/brindes`. Enquanto ele pinta, a história espera.

**Ritmo.** Entre uma coisa e outra para as mãos fazerem (bater, quebrar, pular, pintar, pegar) não passe de 20 segundos. O robô mede: `--ritmo` joga no passo de uma pessoa e lista os maiores intervalos.

**Pedidos.** O que alguém pede no caminho, e ele só faz se quiser. Ficam na lista `pedidos` do capítulo, fora das missões (o número da missão no jogo salvo não muda): `{id, x, de, ate, raio, convite, objetivo, chama: [quem, texto], passos: [passos de missão], premio: {vida, tinta, gotas, pena}, depois: [quem, texto]}`. `vivo` é quem ou o que fica na fase por causa do pedido (um roteiro de `scripts/story/`). O convite só aparece enquanto a história espera num passo `ir` ou `apanha`, a partir da missão `de`, e sempre em "Continuar explorando". O que foi feito fica em `pedidos` no jogo salvo (`scripts/progression/requests.gd`).

## Passos de cena

| Passo | Campos |
|---|---|
| `fala` | `quem`, `texto`; `cara` (`grito`, `fechado`) |
| `voz` | `quem`, `texto`: fala no alto da tela, sem parar o jogador; `ja: true` toma o lugar da que estava sendo dita (para avisos) |
| `camera` | `de`, `para` (`[x, altura, z]`), `seg`, `fov`; `espera: false` segue sem esperar; `volta: true` devolve ao jogo |
| `pintar_pessoa` | `quem`; `lado_dele` (-1 ou 1) |
| `papiro` | `desenho`, `tam`, `pos`, `giro`, `dist`; `arma` ou `pagina` que sai dele; `cor` e `aura` (a cor corre pelo mundo quando a arma toca o chão), `titulo`, `linha` |
| `portao` | `marco`: pinta o portão e o abre |
| `tracos` | `vez` (1, 2, 3...: quantos ele terá depois desta), `linha` (o que a Tinta diz em cima dos papiros), `antes` (falas), `padrao` (o traço de quem começa um teste no meio): três papiros, o jogador fica com um |
| `captura` | `antes` (falas): o jogador fecha um círculo em volta do chefe vencido, a tinta dele troca o roxo pelo azul e escorre para o livro. O tamanho do círculo de cada chefe está em `LACO` (`scripts/story/capture.gd`) |
| `rostos` | `pessoas: [{quem, falas}]`, `antes`, `depois`; `lado` (para onde a luz sai); `perto: true` acontece na frente do Sakray. Cada rosto volta com um traço em espiral feito pelo jogador |
| `memoria` | `paineis`, `resumo` (vai para o diário), `depois` |
| `painel` | `paineis`, `musica`: uma pintura no meio da missão que não é lembrança (o mapa do vendedor) |
| `vestigio` | `id`, `titulo`, `texto`, `nota`, `depois` |
| `cena` | `nome` do arquivo em `scripts/story/` e os campos que ela pede |

`falas` são sempre listas de `[quem, texto]` ou `[quem, texto, cara]`.

**Painéis pintados pelo jogador.** Em `paineis` e no `prologo`, `"mao": true` entrega a folha só com o lápis: a pintura aparece por onde o dedo passa. `"tintas"` são as cores que respingam. Quem não encosta na tela não fica preso: depois de alguns segundos o pincel pinta sozinho.

**Cenas próprias que já existem**: `chalk_sun` (ele termina o sol de giz de uma pessoa, e a cor corre dali; campos `quem`, `cor`, `aura`, `pede`, `depois`), `blue_house`, `entrance`, `friend`, `light_lesson`, `defender`, `first_blue`, `shadow_voice`.

## Passos da mata (capítulo 3)
O lobo, as sombras e as páginas de papel vivem em `scripts/story/troupe.gd` (`m.bichos`). Posições dentro de `interior` contam a partir do meio da sala.

| Passo | Campos |
|---|---|
| `pegadas` | `que` (`lobo`, `gente`, `monstro`), `pontos: [[x, z]]`, `falas`; `vento: true` faz a pegada se apagar se ele demorar (e voltar logo depois), com `inteiro` e `voou` para a fala do fim |
| `trilhas` | `certa` e `quais: [{que, pontos, falas, fim, emboscada, volta}]`: escolher entre rastros. Dois do mesmo dono? Dê um `nome` a cada um e ponha o nome em `certa` |
| `amarra` | `x`, `z`, `raio`: um nó do fio vermelho, que abre a neblina para sempre |
| `lobo` | `que`: `poe`, `vai`, `gesto`, `olha`, `carrega`, `some`, `aparece` |
| `vulto`, `vultos` | uma sombra (`id`, `que`: `vai`, `pose`, `sorri`, `some`) ou a lista delas |
| `clareia` | `x`, `z`, `raio`: um lugar que fica aberto na neblina |
| `luta` | `lobo: true` luta ao lado dele; `guarda: x` diz qual porta ele cuida |
| `interior` | `luz` (0 a 1): penumbra; as lanternas continuam sendo o ponto mais claro |

`{"tipo": "jogo", "nome": ...}` abre uma cena de `scripts/story/` sem tirar o controle de quem joga:

| `nome` | O que se faz | Campos |
|---|---|---|
| `small_cares` | um traço curto em cada lugar: `contorno` de quem dormia, `manta`, `cerca` de espinhos (fere três Uivos e cede) ou `lume` (lanterna de papel) | `itens: [{que, x, z, k, fala}]`; no `lume`, `sala` é a luz do cômodo depois |
| `fog_eyes` | andar no escuro e parar quando os olhos acendem; quem se mexe chama um Uivo | `ate: [x...]`, `arena`, `falas`, `pego`, `quem` (sombras que vêm atrás) |
| `buried` | o pincel bate mais depressa perto do que está enterrado; uma espiral abre a terra. Com `falsos`, uma sombra (`aponta`) mostra qual monte presta | `itens: [{x, z, peca, k, fala}]`, `falsos`, `aponta`, `erra` |
| `wolf_hunt`, `wolf_approach`, `wolf_ride` | perseguir, chegar de mãos vazias e montar no lobo (`saltos`, `uivos`, `falas` por x) | ver o começo de cada arquivo |
| `jaguar_ride` | a cavalgada do capítulo 6: `pista`, `vel`, `folga` (metros até o branco), `com` (quem vai na garupa), `antes`, `montados`, `chegando`, `falas: {"x": [quem, texto, segundos de riso]}`, `chega`, `branco` (onde ele para), `muro`, `curto` (só dois traços), `sem_pintar`, `fica` | cada pista é uma lista de ladrilhos em `pistas`, no capítulo; os nomes estão em `tools/arte/nivel_carreira.py` |
| `jaguar_lost`, `jaguar_back` | a Onça se apaga e volta pelo molde do menino | capítulo 6 |
| `wall_siege` | defender portões (capítulo 7): `arena`, `portoes: [1, 2, 3]`, `levas: [{quem: [[tipo, portão ou 0, lado, z, vida em vezes]], ritmo, sobra, voz, remenda, noite, musica, foge, fugiu}]`, `max` vivos, `vida` e `dano` nos selos, `golem` (onde ele fica), `ensina` (`ordem` ou `portao`), `selo: false` (portão ainda sem pintura), `deixa` (portão que acaba caído), `avisos: [{quem, texto, caiu / leva / apanha / arde}]` (o resto está no começo do arquivo) |
| `gate_knock` | bater n vezes no portão ou no sino: `x`, `z`, `alvo`, `n`, `som`, `dica`, `falas: {"1": [...]}` |
| `gate_open`, `gate_shut` | um portão se abre e o povo entra (`portao`, `ids`, `antes`, `meio`, `depois`, `fecha`); fecha à vista (`portao`, `golem`) |
| `golem_gift`, `guard_room`, `red_debut`, `red_end` | cenas do capítulo 7 |
| `door_fight` | luta com portas de correr (capítulo 8): `arena`, `portas: ["t1"]` (do bloco `portas` da fase; vazio = todos caem do teto), `levas: [{quem: [[tipo, porta ou "", dx]], ritmo, sobra, voz, volta (segundos até a porta pintada esperar de novo), repete, descanso}]`, `prontas` (já dá para pintar na primeira leva), `chefe: {x, vida, foge, fase}`, `guarda: {palco, id, x, y, z, levou}` (o desenho que o Contrarregra tenta tirar), `avisos: [{quem, texto, leva / feitas / porta / estado}]`. O que cada desenho faz está em `scripts/world/door_power.gd` |
| `shadow_play` | uma peça no papel aceso: `palco` (nome; continua de pé entre passos), `onde: [x, altura, z]`, `tam`, `cena` (0 palco, 1 estrada, 2 janela), `redonda`, `lugar`, `cam` e `faz: [[verbo, ...]]`; os verbos são as funções `_v_...` do arquivo (`luz`, `poe`, `anda`, `pinta`, `plateia`, `fala`...). Os bonecos vêm de `data/palco.json` |
| `false_doors` | o corredor que mente: `rodadas: [[certa, [três desenhos]]]`, `errou`, `certa`, `monstros` (quem sai da porta errada) |
| `ink_rain` | atravessar a chuva pintando guarda-chuvas: `de`, `ate`, `pontos`, `dura`, `monstros: {"1": [[tipo, x, z]]}`, `falas` |
| `roof_chase` | correr atrás do Contrarregra: `de`, `ate`, `frente`, `falas: [[x, quem, texto]]` |
| `hang`, `grin_gate`, `snatch`, `stage_exit`, `last_bow` | cenas do capítulo 8 (`hang` pendura a máscara, o cartaz e as marionetes) |
| `mask_fight` | a luta com o Mestre, uma máscara por vez: `humor` (riso, furia, choro), `arena`, `x`, `vida`, `duplos`, `almofada`, `lugares`, `ajudantes`, `falas` (o que cada momento da luta diz) |
| `mask_crack` | seguir a rachadura da máscara vencida: `humor`, `x`, `vira` (a máscara de baixo; vazio = gente), `antes`, `tracos`, `depois`, `sai` |
| `stage_cue` | pegar a deixa: `id`, `x`, `z`, `deixas` [[ação, fala, [quem, resposta]]], `erra`. A tela sempre diz a tecla ou o botão, sem pressa |
| `rain_road` | a estrada da lembrança, em pedaços: `modo` tira_mestre, comeca, pocas, cansa, senta, acaba |
| `faces_fly`, `free_faces`, `chalk_gift`, `gold_page` | cenas do capítulo 9 |

E `{"tipo": "cena", "nome": "wanted_poster"}` é o retrato falado: uma fala por traço, `que` `monstro` ou `amigo`.

## Passos rápidos

| Passo | Campos |
|---|---|
| `cor` | `ate` (até que x o mundo ganha cor), `seg`, `aura` (raio de cor em volta do Sakray), `espera` |
| `objetivo` | `texto` (vazio apaga) |
| `lugar` | `nome`, `linha`: nome do lugar pintado na tela |
| `musica` | `nome` (`exploracao`, `combate`, `chefe`, `triste` ou vazio), `seg` |
| `interior` | `peca`, `meio`, `x`, `z`, `z0`, `z1`, `dist`, `cam`; `escura: true` deixa a sala só com a luz da Lanterna (que ali não gasta); `sai: true` volta para fora |
| `achado` | só na sala às escuras: `id`, `x`, `z`, `alto`, `tracos` (formas de `scripts/story/dark_room.gd`), `vela: [x, y, z]`, `luz`, `chama`, `antes`, `falas`, `breu: [x, z]` (para onde ele foge), `fixa` (luz de lua, o breu não apaga), `cam`, `fov`, `pe`, `ao_lado`, `luz_x`. O `id` `teto` acende a sala inteira |
| `velas` | só na sala às escuras: o breu apaga tudo e o passo acaba com todas acesas; `sopros`, `antes` |
| `breu_preso` | tira o breu que foge; o de verdade vem no passo `luta` seguinte |
| `apanha` | `grupo` (de `data/brindes`), `n`, `falas: {"3": [quem, texto]}`: apanhar gotas ou vaga-lumes |
| `pagina` | `nome`; `mostra: false` ganha sem o cartão |
| `ganha` | `que` (`tinta`, `vida`, `especial`, `cura`), `quanto`; ou `que: "tinteiro"`, `cor`; ou `que: "ordens"` (as páginas passam a aceitar portão) |
| `noite` | `k` (0 a 1), `seg`, `espera` |
| `muda` | troca o mundo atrás de uma pincelada: `x`, `lado`, `gente`, `noite`, `lampadas`, `seg`, `escuro`; `cobre: false` muda à vista |
| `uivo` | um uivo ao longe |
| `gente` | põe alguém no caminho no meio da missão |
| `muro` | `x`: até onde o Sakray pode ir (sem `x`, livre) |
| `espera`, `salvar`, `fim` | `seg`; os outros não têm campos |

## Exemplo

```json
{"id": "ponte", "titulo": "A ponte quebrada", "inicio": {"x": 40.0}, "passos": [
	{"tipo": "objetivo", "texto": "Atravesse a ponte"},
	{"tipo": "ir", "x": 48.0},
	{"tipo": "luta", "arena": [44.0, 58.0], "ondas": [[["mancha_viva", 52.0]], [["olho", 55.0], ["mancha_viva", 50.0]]]},
	{"tipo": "fala", "quem": "tinta", "texto": "Alguém passou por aqui antes de nós."},
	{"tipo": "cor", "ate": 60.0}
]}
```

## Conferir antes de jogar

```bash
python3 tools/testes/confere_dados.py
```

Aponta papel que não existe, nome dito antes da hora, fala longa demais, imagem ou som que falta.

## O robô que joga

Joga sozinho, sem tela, e imprime cada passo. Termina com um resumo; se travar, sai com erro.

```bash
godot --headless --path . --fixed-fps 60 -- --robo
```

| Opção | O que faz |
|---|---|
| `--capitulo=2` | joga esse capítulo, com o que já teria ganho antes |
| `--teclado` | fica na tela de computador (o toque do robô não traz os botões do celular) |
| `--segue` | no fim do capítulo escolhe "Continuar" e joga o seguinte |
| `--missao=5` | começa na missão 5 (a primeira é 0) |
| `--ate=rio` | para quando a missão `rio` termina |
| `--continua` | escolhe "Continuar" no menu (testa o jogo salvo) |
| `--cai` | perde a primeira luta de propósito e confere se ela recomeça com vida cheia |
| `--pula` | aperta "Pular" em toda cena |
| `--dedos` | joga só com toques na tela e acusa toque que vire outro comando |
| `--baus` | no fim escolhe "Continuar explorando", abre o que ficou para trás e sai pela porta do castelo |
| `--livre` | começa já nessa parte, depois do fim |
| `--premio=2` | o contorno que ele escolhe em todo baú (0, 1 ou 2); com `--dedos` ele varia sozinho |
| `--traca` | escreve a cada segundo onde ele está e para onde quer ir (para achar onde trava) |
| `--ritmo` | joga no passo de uma pessoa (lê, pinta com a mão) e mede quanto tempo as mãos ficam paradas |
| `--parado` | junto de `--ritmo`: ninguém encosta nas folhas da história (elas precisam se pintar sozinhas) |
| `--rumo` | a cada espera fica parado 9 s (ou `--rumo=20`) e escreve o que a tela diz: objetivo, dica, convite, voz e seta. Serve para achar onde alguém ficaria perdido |
| `--desvia` | anda para o lado errado, passa do ponto e recusa o que é opcional |
| `--estreias` | escreve cada arquivo e cada efeito que aparece pela primeira vez no meio do jogo; `[pronto]` é o que já tinha sido preparado |
| `--criterios --missao=8` | não joga a história: mede os critérios da seção 18 do GDD (página pelo livro e por atalho, duração de cada invocação, onça achando o alvo, escudo, resposta do Sakray com três invocações, peso da luta cheia). Com tela e `--fotos=pasta`, fotografa a página virando volume |

**Teste padrão de um capítulo.** Nesta ordem, sempre com `--toque` para ser a tela do celular. Tudo tem de acabar com "travado 0", sem `DEFEITO` e sem `SCRIPT ERROR`:

1. `--robo --toque --capitulo=N` (o caminho certo) e o mesmo com `--dedos`;
2. `--rumo`: leia o que a tela diz em cada espera. Se em alguma parada não houver objetivo, convite ou seta, alguém vai ficar perdido ali;
3. `--desvia`: quem anda para o lado errado e recusa tudo ainda chega ao fim;
4. `--cai`, `--continua` e `--maluco`: cair, voltar do jogo salvo e apertar tudo;
5. `--estreias`: o que estreia no meio do jogo sem `[pronto]` pode dar uma travada no celular;
6. `python3 tools/testes/confere_dados.py`.

Fotos de um momento exato (precisa de tela; em servidor, use `xvfb-run`):

```bash
godot --path . --fixed-fps 60 -- --robo --missao=5 --fotos=/tmp/fotos --passos=onca:7@4.2+8.2,onca:5@3
```

`onca:7@4.2` é a missão `onca`, passo 7, 4,2 segundos depois de ele começar. `--telas=livro0,livro1,livro2,pausa,jogo` fotografa o livro e a pausa.

## Outras opções do jogo

Valem na linha de comando (`-- --nome`) e no endereço da página (`?nome`).

| Opção | O que faz |
|---|---|
| `capitulo=N` | abre esse capítulo |
| `missao=N` | começa direto em uma missão, com o que já teria ganho |
| `toque` | mostra os botões de toque no computador |
| `area=e,t,d,b` | simula a área segura do celular (esquerda, topo, direita, base) |

## Tela de capítulos
No menu, "Capítulos" abre um livro (`scripts/ui/chapter_book.gd`) com uma folha por capítulo que existir em `data/missoes`; de três em diante aparece "Virar a folha". A pintura vem do campo `capa` do arquivo do capítulo (padrão: `vila`).
- Começar por ali monta o que o jogador teria na mão naquele ponto (`MissionManager.simula(0, capítulo)`); o capítulo 1 abre no prólogo.
- O jogo guardado não é tocado: cada capítulo dali tem o seu arquivo (`user://capitulo_N.json`), com "Continuar" e "Do começo". Sem nenhum jogo guardado, o que se começa ali passa a ser o principal.
- Uma luta só de breus não derrota ninguém, porque o breu não ataca. Ponha ao menos um monstro que bate em cada onda; a única exceção de propósito é a despedida na casa sem janelas.
- Teste: `--robo --criterios=res://tools/testes/capitulos.gd` (também confere se objetivo, fala, cartas e painel não se cobrem; use `--toque` e outros tamanhos de janela).

**O branco que vem de trás (capítulo 6).** No passo `cor`, `ate` acima de 5000 inverte a frente: tem cor só depois de `ate - 10000`. O valor desconta a altura do chão: `10000 + x - 0,34 * y`.

## O que o capítulo 9 acrescentou
- `muda` aceita `muro` e `atras`: os limites andam junto com ele, com a tela coberta. Sem isso, o muro antigo empurra o Sakray de volta.
- Na festa, o nono valor de cada pessoa é o rosto (0 pai, 1 mulher, 2 homem, 3 menina; -1 = ainda tomada pela tinta).
- Na fase, `chao_de: {fase, ladrilhos, dx}` reaproveita o chão pintado de outra fase, deslocado.
- No fim, `acima` e `grande` trocam o "Continua no Capítulo N" da última tela.
- Na festa, o corpo `"pai"` é o Mestre depois da luta (o nono valor é o alívio, 0 ou 1), e `que: "alivia"` o alivia à vista.
- `m.guia` diz ao robô para onde ir no meio de uma luta (poça, abrigo).
