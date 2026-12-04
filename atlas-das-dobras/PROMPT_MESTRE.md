# Atlas das Dobras — Regras e direcionamento para a IA construir o jogo completo

> **Como usar:** cole este arquivo inteiro como prompt para o agente de código (Claude Code ou outro) num repositório vazio.
> O agente deve ler tudo antes de escrever qualquer linha e seguir as seções na ordem.
> Este documento é a **única fonte de verdade**. Nada de improvisar gênero, estilo ou escopo fora dele.

---

## 0. Missão em uma frase

Construir **Atlas das Dobras**, um RPG de aventura em **diorama de papel 3D**, com personagens recortados em papel,
**combate por turnos com comandos de precisão** encenado num **livro pop-up que se abre como palco**,
parceiros com habilidades de campo, um hub que muda com o progresso e **arte, animação, efeitos, música e sons autorais e completos**.
Jogável no navegador do início ao fim, sem placeholders.

---

## 1. Regras inegociáveis (ler primeiro)

### 1.1 Originalidade (proibido copiar)
O jogo é **inspirado nos princípios de design** de RPGs de papel (diorama, comandos de ação, parceiros, plateia reativa),
mas **tudo é original**:

- **Proibido:** qualquer nome, personagem, inimigo, item, mapa, diálogo, música, efeito sonoro, logotipo, fonte, paleta-assinatura
  ou layout de HUD de franquias existentes (Nintendo, Paper Mario, Mario, Goomba, Koopa, Toad, Bowser, Star Points, "Tattle", "FP/BP" etc.).
- **Proibido:** imitar a silhueta de personagens conhecidos (chapéu vermelho + macacão, cogumelo na cabeça, casco de tartaruga, etc.).
- **Proibido:** palco de teatro com cortina vermelha e plateia de cogumelos. Nosso palco é **um atlas pop-up** (ver §4.3).
- Nomes de stats e UI são nossos: **Vigor** (vida), **Tinta** (energia de técnicas), **Selos** (capacidade de emblemas), **Folhas** (moeda), **Marcos** (XP).

### 1.2 Não é jogo genérico
- Nada de "asset flip": nenhuma cena pode parecer template (céu azul liso + grama verde + cubo).
- Cada região tem **paleta, material de papel, música, inimigos, NPCs, verbo de exploração e chefe próprios** (§6).
- Todo personagem tem **nome, personalidade e pelo menos 3 falas contextuais**. NPCs reagem ao progresso.
- Humor e texto escritos à mão, em **português do Brasil**, com tom leve e espirituoso.

### 1.3 Não é jogo em Canvas 2D
- **Proibido** desenhar arte, personagens, cenário ou UI com a API Canvas 2D (`getContext('2d')`, `fillRect`, `arc`, `drawImage` em loop de jogo etc.).
- Renderização do mundo: **three.js (WebGL)** com **geometria de papel** (planos recortados, extrusões finas de caminhos SVG, dobras).
  O `<canvas>` do WebGL é só a superfície do renderizador; **nenhum desenho de arte é feito nele à mão**.
- **Toda a UI é HTML + CSS** (menus, HUD, balões de fala, inventário, mapa, galerias), estilizada como papel, com SVG inline para ícones.

### 1.4 Pouco procedural
- **Autoral por padrão.** Personagens, inimigos, cenários, ícones, texturas, animações, músicas e sons são **arquivos autorais versionados** no repositório.
- Procedural **só é permitido** para: partículas (respeitando sprites autorais de cada partícula), leve balanço de vegetação ao vento,
  variação de ±5% em pitch de SFX e jitter de câmera. Nada mais.
- **Proibido:** gerar terreno, níveis, layouts, inimigos, cores, música ou personagens por algoritmo/ruído.
- Mapas são **dados escritos à mão** (JSON/TS) que posicionam peças autorais.

### 1.5 Completo
- Zero placeholders, zero "TODO", zero cubos cinza, zero "Lorem ipsum", zero botão sem função.
- Se algo não couber, **corte escopo de conteúdo** (menos salas), **nunca qualidade** (arte crua, som faltando).
- Cada milestone entregue (§10) precisa estar **polido e jogável**, não esboçado.

---

## 2. Stack técnica

| Camada | Escolha | Regra |
|---|---|---|
| Linguagem | TypeScript estrito | `strict: true`, sem `any` implícito |
| Build | Vite | `npm run dev`, `npm run build`, `npm run preview` |
| 3D | three.js | versão exata fixada no `package.json` |
| UI | HTML + CSS (módulos) | nada de framework pesado; Preact/lit-html opcional |
| Áudio | Web Audio via Howler.js | música em loop com intro, crossfade entre áreas |
| Tweens | Biblioteca de tweens (ex.: GSAP ou @tweenjs) | animações de recorte e UI |
| Dados | JSON/TS tipados em `src/data/` | conteúdo separado da lógica |
| Save | `localStorage` com versão de schema | fallback em memória se indisponível |
| Testes | Vitest (lógica) + Playwright (fluxo jogável) | ver §11 |

- 60 fps em notebook comum; resolução lógica 1280×720 escalável; funciona em tela de celular deitado (controles por toque).
- Entradas: teclado, gamepad (Gamepad API) e toque. Remapeável.
- Se o destino for a plataforma **Patch (patch.gg)**, empacotar como jogo web estático seguindo o `pch` CLI dela; o jogo não depende disso.

---

## 3. Direção de arte (o que torna o jogo reconhecível como *nosso*)

### 3.1 Conceito visual: "cartografia de papelaria"
O mundo é um **atlas artesanal**: papel kraft, cartolina colorida, papel vegetal, papel de mapa com quadriculado e rosa-dos-ventos,
carimbos, fita adesiva de papel, alfinetes, linha de costura, manchas de nanquim.

- **Personagens:** recortes em papel **com borda branca de 3–4 px** (como adesivo recortado à tesoura), sombra projetada suave e **espessura visível** quando giram.
- **Cenário:** camadas de papelão em profundidade (diorama), cada camada com **textura de fibra de papel** e **borda ligeiramente irregular de corte**.
- **Luz:** quente, de "luminária de mesa", com sombra de contato sob cada peça.
- **Linhas de nanquim** contornam elementos importantes (interativos têm contorno mais grosso).

### 3.2 Paleta por região (cada uma é fixa; não inventar outras)
| Região | Papel-base | Cores-chave |
|---|---|---|
| Hub: Vila do Compasso | kraft + papel de mapa | ocre, azul-marinho, vermelho-carimbo |
| 1. Bosque das Lanternas | cartolina verde-musgo | verde-musgo, âmbar de lanterna, marrom-casca |
| 2. Deserto dos Relógios | papel areia granulado | areia, cobre, turquesa |
| 3. Cidade Suspensa | papel vegetal translúcido | céu pálido, branco, amarelo-pipa |
| 4. Teatro dos Ecos | papel camurça escuro | vinho, dourado-velho, lilás |
| 5. Arquipélago de Tinta | papel aquarela | azul-nanquim, coral, creme |
| 6. Ferrovia de Cristal | papel metalizado + cartão | prata, ciano, carvão |
| 7. Montanha dos Espelhos | papel espelhado + branco | branco gelo, prisma (arco-íris suave) |
| 8. Arquivo do Mundo | papel antigo, páginas | sépia, preto-nanquim, ouro |

### 3.3 Produção dos assets (autorais, como arquivos)
- **Sprites de personagens e inimigos:** arquivos **SVG escritos à mão** em `assets/art/characters/<id>/`,
  **separados em partes** (cabeça, tronco, braço E/D, perna E/D, acessórios, olhos, boca) para animação de recorte.
  - Mínimo por personagem jogável/parceiro: **3 expressões de rosto** (neutro, alegre, preocupado) + **boca de fala**.
  - Cada SVG é rasterizado no build (script `tools/rasterize.ts`, com `sharp` ou `resvg`) para **WebP 2× com borda branca e grão de papel aplicados**.
- **Peças de cenário:** SVGs autorais (árvores, casas, pedras, pontes, placas) → no jogo viram planos texturizados ou **extrusões finas** (2–6 mm de "cartão").
- **Texturas de papel:** 6 texturas de fibra/grão autorais (SVG com filtros `feTurbulence` **renderizados uma vez no build** para PNG; isso é ferramenta de textura, não conteúdo procedural).
- **Ícones de UI:** SVG inline, traço de nanquim, consistentes (mesma espessura, mesmos cantos).
- **Fontes:** uma display "manuscrita de cartógrafo" e uma de texto legível, ambas com licença OFL (Google Fonts), carregadas localmente.
- **Licenças:** se usar algum asset CC0 externo (ex.: SFX), registrar autor, link e licença em `CREDITS.md` e na galeria de créditos do jogo. Nada de licença incerta.

### 3.4 Animação (keyframes autorais, não procedurais)
- Animações de recorte definidas em `src/data/anim/<id>.json`: trilhas de rotação/posição/escala por parte, com easing.
- Clipes mínimos por personagem: `idle`, `walk`, `run`, `jump`, `land`, `talk`, `hurt`, `victory`, `attack_*`, `defend`, `ko`.
- **Giro de papel:** ao virar de lado, o personagem gira no eixo Y mostrando a borda fina (≈120 ms).
- **Squash & stretch** autorais em saltos e golpes.
- Entrada de cenário: peças **se desdobram/levantam** como pop-up ao entrar numa sala (keyframes por peça definidos no JSON da sala).

### 3.5 Efeitos (VFX)
Cada efeito tem **sprites autorais** (SVG → WebP) e uma definição em `src/data/vfx/*.json`. Mínimo:

| Efeito | Visual |
|---|---|
| Acerto normal | estrela de papel recortado + "POF" em letra carimbada |
| Acerto perfeito | carimbo "EXATO!" girando + chuva de recortes dourados |
| Defesa perfeita | escudo de papel vegetal que trinca |
| Dano recebido | personagem amassa (squash) e volta; pedacinhos de papel |
| Tinta (técnica) | traço de nanquim desenhando o golpe no ar |
| Rasgo no mundo | buraco com bordas desfiadas e fundo de "página em branco" quadriculada |
| Restaurar rasgo | pena desenha o contorno, cor preenche em aquarela, peças voltam ao lugar |
| Folhas (moeda) | folhinha de papel girando com brilho |
| Subir de nível | atlas se abre, página vira, carimbo de "Marco" |
| Transição de sala | página virando (dobra animada em three.js) |
| Chegada de chefe | o livro pop-up se abre em dupla página com título do chefe em letras recortadas |

---

## 4. Sistemas de jogo

### 4.1 Exploração
- Diorama 3D com câmera lateral-isométrica suave que acompanha o jogador. Salas conectadas por portas, trilhas e cortes de página.
- Ações base do protagonista: **andar/correr**, **pular**, **Carimbar** (golpe de carimbo no chão: ativa interruptores, quebra blocos de papelão, inicia combate com vantagem) e **interagir**.
- **Pena de Cartógrafo (habilidade-assinatura):** áreas "apagadas" do mapa (rasgos/páginas em branco) são **redesenhadas** segurando o botão de ação enquanto se gasta **Nanquim de campo** (recurso coletado em potes pelo mundo). Restaura pontes, escadas, NPCs presos e baús.
- Cada parceiro dá **um verbo de campo** (§6). Bloqueios **comunicam visualmente** o verbo necessário (ex.: rachadura com símbolo de toupeira).
- Inimigos visíveis no mapa (sem encontro aleatório). Tocar o inimigo inicia combate; acertá-lo com Carimbo antes dá **primeiro golpe**.
- Segredos por sala: pelo menos 1 em 3 salas tem algo escondido (baú, Folha rara, página de diário, "Retalho Perdido").

### 4.2 Combate por turnos com comandos de precisão
Máquina de estados: `exploração → encontro → seleção de ação → janela de precisão → resolução → turno inimigo (defesa ativa) → recompensa`.

- **Menu radial de papel** (cartões dobrados ao redor do personagem): `Pena`, `Carimbo`, `Técnicas`, `Itens`, `Tática` (trocar parceiro, fugir, defender, examinar).
- **Comandos de ação**, cada um com tutorial próprio e **cinco tipos distintos**:
  1. *Momento exato:* aperte quando o golpe toca o alvo.
  2. *Segurar e soltar:* encha a barra (pena de tinta enchendo) e solte na zona marcada.
  3. *Sequência:* 3–5 teclas mostradas como carimbos.
  4. *Alternância rápida:* esquerda/direita para "dobrar" o papel mais rápido.
  5. *Mira:* mova um alvo de bússola e confirme.
- **Defesa ativa:** apertar no momento do golpe inimigo reduz dano em 1; **perfeita** (janela menor) anula e devolve 1.
- **Examinar** (com o parceiro ativo): ficha do inimigo em cartão de catálogo, com comentário do parceiro (texto único por inimigo × parceiro principal).
- **Fraquezas legíveis:** inimigos com espinhos não podem ser carimbados; voadores caem se atingidos por Pena; blindados mostram armadura que racha.
- Ataques básicos **não** gastam Tinta; técnicas gastam.
- **Recompensas:** Marcos (XP), Folhas, às vezes item. Inimigos muito fracos dão 0 Marcos (anti-grind).

### 4.3 O Palco Pop-up e a Plateia de Marginália
- Ao iniciar combate, a câmera **mergulha numa página do Atlas** que se abre em **pop-up**: o cenário da região se ergue como dobradura,
  com moldura de lombada e cantoneiras de livro (NUNCA cortina de teatro).
- **Plateia de Marginália:** pequenos desenhos de nanquim nas margens da página (bonequinhos, peixinhos, corujas rabiscadas) que
  aparecem conforme o jogador vai bem.
  - Acertos "EXATO!" fazem a plateia vibrar e enchem o **Medidor de Margem**, que alimenta **Técnicas de Atlas** (golpes especiais, §4.4).
  - Rabiscos travessos às vezes jogam objetos (borracha = cura 1; tachinha = dano 1). Comando de ação para pegar/desviar.
- Cenário do palco pode **mudar no meio da luta** (página vira): vento, chuva de tinta, luz apagada. Isso é autorado por chefe, não aleatório.

### 4.4 Progressão
- Base: **Vigor 10, Tinta 5, Selos 3**. A cada **100 Marcos**, o jogador escolhe **+5 Vigor**, **+5 Tinta** ou **+3 Selos**.
- **Emblemas** (equivalente a medalhas, nome e arte nossos): equipados com custo em Selos. 40 emblemas no jogo completo, cada um com ícone SVG próprio. Ex.: *Ponta Fina* (+1 dano com Pena), *Dobra Dupla* (Carimbo acerta 2×), *Papel Encerado* (−1 dano de fogo).
- **Técnicas de Atlas:** 6 especiais desbloqueados pelos 8 Selos de região, pagos com o Medidor de Margem. Cada um com **minigame de comando próprio** e animação autoral longa (2–4 s).
- **Ferramentas permanentes** (upgrade da Pena e do Carimbo) em 2 níveis: madeira → latão → prata.
- **Parceiros sobem de nível** com "Retalhos Raros" (3 níveis), mudando sprite (acessório novo) e ganhando técnica.

### 4.5 Parceiros
- Um ativo por vez; trocar custa o turno do parceiro. Cada um tem: **ataque básico, técnica, suporte, verbo de campo** e diálogo de exame.
- Parceiro anda atrás do jogador no mapa, comenta salas novas e dá **dicas opcionais** se o jogador ficar parado num puzzle por 60 s.

### 4.6 Economia, itens e lojas
- Moeda: **Folhas**. Lojas no hub e em cada região, com **vendedor próprio** (personagem autoral).
- 20 itens consumíveis (cura, Tinta, ataque, utilitário) com ícone e descrição bem-humorada.
- **Ateliê de Encadernação** no hub: combina 2 itens em 1 (receitas descobríveis, 15 receitas).

### 4.7 Hub vivo: Vila do Compasso
- Cidade vertical em camadas (cais, praça, oficina, biblioteca, porão).
- **Muda a cada capítulo**: NPCs novos, lojas reabrem, decorações, um prédio restaurado pela Pena.
- **Quadro de Pedidos**: missões secundárias (30 no jogo completo; no mínimo 8 por milestone de conteúdo).
- **Arena opcional: Torre das 50 Páginas** (andares de combate sucessivos com descanso a cada 10).
- **Galerias**: Arte (artes conceituais desbloqueáveis), Som (tocador de faixas), Bestiário (cartões de catálogo), Créditos.

### 4.8 Diálogo e narrativa
- **Balões de fala em HTML/CSS** com forma de papel recortado, ponteiro apontando ao falante, texto digitado com "som de lápis" por personagem (timbre próprio).
- Retrato do falante ao lado do balão usando a expressão correta.
- Palavras-chave destacadas em cor do carimbo. Ênfase com balão que "treme" (gritos) ou letras recortadas (ameaças).
- Diálogo em `src/data/dialogue/<capitulo>.json` com condições por flag.

### 4.9 Salvamento
- Salvar em **Marcadores de Página** (pontos seguros) e ao concluir capítulos. 3 slots.
- Persistir: inventário, emblemas, stats, parceiros, flags, posição segura, colecionáveis, galerias, opções.
- Nunca salvar no meio do combate. Migração de schema versionada.

### 4.10 Acessibilidade e opções
- Janela de precisão ajustável (Normal / Ampla / Assistida-automática), legendas sempre ligadas, tamanho de texto, alto contraste, reduzir tremor de câmera, volumes separados (música, SFX, vozes de lápis), remapeamento.

---

## 5. Elenco (original)

### Protagonista
**Tomo Ruma**, cartógrafo aprendiz de papel-cartão bege com cachecol listrado azul-marinho, óculos redondos de aro de arame,
bolsa de mapas a tiracolo, **Pena de Cartógrafo** (caneta-tinteiro gigante) e **Carimbo** de madeira no cinto.
Silencioso nas falas (responde com gestos e escolhas de resposta), expressivo na animação.

### Guia
**Rosa-dos-Ventos ("Rosinha")**, uma bússola de papel dobrado que flutua ao lado de Tomo, fala muito, explica regras e faz piadas sobre direção.

### Antagonista
**O Encadernador**, figura alta feita de capas de couro e linha de costura, que está **desmontando o Atlas do Mundo** para reencaderná-lo "do jeito certo", apagando o que não gosta.
Agentes: **Traças Grampeadoras** (inimigos recorrentes, tropa) e **Mestre Guilhotina** (minichefe recorrente).

### Parceiros (um por região)
| # | Parceiro | Animal / material | Verbo de campo | Técnica de combate |
|---|---|---|---|---|
| 1 | **Besouro Ferrolho** | besouro de cartão envernizado | empurrar e acionar mecanismos | Casco Giratório (sequência) |
| 2 | **Areia Fennec** | raposa-do-deserto de papel crepom | revelar inscrições ocultas | Leitura de Rastros (baixa defesa) |
| 3 | **Pipa Andorinha** | pássaro de papel de seda | planar entre plataformas | Rajada (mira, atinge voadores) |
| 4 | **Véu Mariposa** | mariposa de papel vegetal | ocultar presença | Pó de Sombra (inimigos erram) |
| 5 | **Pinça Maré** | caranguejo de papel aquarela | navegar / carregar o grupo na água | Beliscão Duplo (alternância) |
| 6 | **Turfa Toupeira** | toupeira de papelão ondulado | perfurar paredes e chão | Túnel Surpresa (ataca o chão) |
| 7 | **Prisma Camaleão** | camaleão de papel holográfico | inverter perspectiva (girar a sala 90°) | Cópia (imita técnica inimiga) |
| 8 | — | (todos reunidos no Arquivo) | combinação | Técnica de Atlas final |

Cada parceiro: SVG em partes, 3 expressões, 11 clipes de animação, 2 técnicas, 20+ falas, comentário de exame para cada inimigo da sua região.

---

## 6. Campanha (8 regiões + prólogo)

Estrutura obrigatória de cada região: **entrada → vila/ponto seguro → rota principal → 2 ramificações → masmorra → chefe → atalho de volta ao hub**.
Princípio: **cada capítulo apresenta um problema local, ensina um verbo novo, testa o verbo num puzzle e cobra domínio no chefe.**

| Cap. | Região | Problema local | Verbo novo | Masmorra | Chefe (2–3 fases, regra legível) |
|---|---|---|---|---|---|
| P | Vila do Compasso | o mapa da vila foi rasgado; Rosinha cai do céu | Pena e Carimbo | Porão da Biblioteca | **Traça-Rainha** (aprende defesa ativa) |
| 1 | Bosque das Lanternas | as lanternas se apagaram e os vagalumes de papel fugiram | empurrar (Ferrolho) | Raiz Oca | **Guardião de Casca** — armadura só abre após contra-ataque perfeito |
| 2 | Deserto dos Relógios | o tempo parou no oásis | revelar (Fennec) | Pirâmide de Ampulhetas | **Colosso de Areia** — vulnerável após alinhar 3 relógios no palco |
| 3 | Cidade Suspensa | as pipas que seguram a cidade estão sendo cortadas | planar (Pipa) | Torre de Vento | **Maestro dos Ventos** — plataformas do palco se movem no compasso da música |
| 4 | Teatro dos Ecos | Tomo perde o próprio nome e outra figura o usa | ocultar (Véu) | Coxias Infinitas | **Máscara Dupla** — troca de padrão e "rouba" a identidade de um parceiro |
| 5 | Arquipélago de Tinta | um mar de nanquim engole as ilhas | navegar (Pinça) | Gruta do Tinteiro | **Leviatã de Nanquim** — inunda metade do palco por turnos |
| 6 | Ferrovia de Cristal | um passageiro sumiu do trem noturno (investigação) | perfurar (Turfa) | Vagão-Cofre | **Locomotiva Viva** — pistas coletadas antes reduzem suas fases |
| 7 | Montanha dos Espelhos | reflexos estão substituindo os moradores | inverter perspectiva (Prisma) | Salão de Espelhos | **Regente Prismático** — clones; só o reflexo verdadeiro tem sombra |
| 8 | Arquivo do Mundo | o Encadernador reencaderna a realidade | combinação de todos | Estantes Vivas | **O Encadernador** — 3 fases: capa, costura, página em branco |

- Minichefes: 2 por região (16 no total), incluindo **Mestre Guilhotina** em 3 aparições com regras novas.
- Inimigos: **5 espécies por região** (40 no total), cada uma com SVG, 6+ clipes, padrão de ataque legível e ficha de exame.
- Selos: cada chefe entrega um **Selo do Atlas**; ao voltar ao hub, a página correspondente do Atlas gigante na praça é restaurada (cena autoral).

---

## 7. Áudio (autoral)

- **Música composta nota a nota** em arquivos MIDI ou em partitura em código (`assets/music/src/*.mid` ou `.ts`) e **renderizada no build** para OGG/MP3 com um SoundFont de licença livre (ex.: GeneralUser GS ou FluidR3, com crédito).
  Isso é composição autoral, não música procedural.
- Faixas mínimas (jogo completo): título, hub (3 variações conforme o progresso), 1 tema de exploração por região, 1 tema de masmorra por região, batalha normal, batalha de minichefe, batalha de chefe (1 por região, com mudança de fase), vitória, derrota, loja, Torre das 50 Páginas, créditos. **≈ 35 faixas.**
- Instrumentação temática: hub = acordeão + violão; bosque = flauta doce + marimba; deserto = oud + percussão; cidade suspensa = flautas e sinos; teatro = cravo + contrabaixo pizzicato; arquipélago = steel drum + cordas; ferrovia = metais com swing; espelhos = celesta + vidro; arquivo = órgão + coro.
- **SFX:** papel amassando, dobra, recorte de tesoura, carimbo, pena raspando, folha virando, passos por material (grama de papel, areia, madeira, vidro).
  Gerar por gravação/edição de bancos **CC0** (com crédito) **ou** sintetizar uma vez no build e salvar como arquivo. No jogo, SFX são **arquivos**, nunca síntese em tempo real.
- "Voz" de diálogo: blips de lápis com timbre por personagem (arquivos curtos, 3 variações cada).

---

## 8. HUD e UI (HTML/CSS)

- HUD no topo como **tiras de papel presas com fita**: Vigor (coração de papel), Tinta (tinteiro), Selos, Marcos, Folhas.
- Em combate: Vigor/Tinta do parceiro, Medidor de Margem nas laterais da página, ordem de turno em marcadores de livro.
- Menus de pausa em **fichário** com abas: Equipe, Emblemas, Itens, Atlas (mapa), Diário de Missões, Opções.
- Tela de título: o Atlas fechado na mesa, abre com página virando; logo **"Atlas das Dobras"** em letras recortadas autorais.
- Tudo com **foco visível**, navegável por teclado/gamepad e toque.

---

## 9. Estrutura do projeto

```
atlas-das-dobras/
  index.html
  package.json            # versões exatas fixadas
  vite.config.ts
  CREDITS.md
  README.md               # como rodar, controles, estrutura
  tools/
    rasterize.ts          # SVG → WebP 2x com borda e grão
    render-music.ts       # MIDI → OGG com SoundFont
    validate-content.ts   # checa ids, referências, assets ausentes
  assets/
    art/characters/<id>/*.svg
    art/enemies/<id>/*.svg
    art/scenery/<regiao>/*.svg
    art/vfx/*.svg
    art/ui/*.svg
    art/paper/*.svg
    music/src/*.mid
    sfx/*.ogg
    fonts/*
  src/
    main.ts
    core/        # loop, input, estado, save, áudio, câmera
    render/      # cena three.js, peças de papel, pop-up, transições
    world/       # salas, colisão, interações, Pena, verbos de parceiros
    battle/      # máquina de estados, comandos de ação, IA inimiga, plateia
    ui/          # HUD, menus, diálogo, galerias (HTML/CSS)
    data/
      rooms/<regiao>/*.json
      enemies/*.json
      partners/*.json
      items.json  badges.json  recipes.json  quests.json
      dialogue/*.json
      anim/*.json  vfx/*.json
  tests/
    unit/        # combate, progressão, save, condições de diálogo
    e2e/         # Playwright: jogar prólogo até o chefe, salvar/carregar
```

Regras de código: conteúdo **100% em dados**; sistemas genéricos lendo dados; nenhum texto de jogo hardcoded na lógica.
`tools/validate-content.ts` roda no `npm run build` e **falha** se algum id, sprite, som ou fala referenciado não existir.

---

## 10. Ordem de construção (milestones) e critérios de aceite

Entregar nesta ordem. **Não começar o próximo sem o anterior aceito.** Commitar ao fim de cada um.

### M1 — Fundação + Prólogo completo (vertical slice)
Título, Vila do Compasso (4 telas), Porão da Biblioteca, Tomo + Rosinha, Pena e Carimbo, 3 inimigos, combate completo com os 5 tipos de comando,
palco pop-up + plateia de marginália, chefe Traça-Rainha, save/load, 6 faixas de música, todos os SFX de base, HUD, pausa, opções.
**Aceite:** jogável do título ao fim do prólogo sem nenhum placeholder; arte e som finais; 60 fps; testes passando.

### M2 — Capítulo 1 + sistemas de progressão
Bosque das Lanternas completo, Besouro Ferrolho, emblemas (12), itens (10), lojas, subir de nível, quadro de pedidos (4 missões), mudança do hub.
**Aceite:** loop "explorar → lutar → evoluir → voltar ao hub" fechado e divertido.

### M3 a M9 — Capítulos 2 a 8
Um capítulo por milestone, com parceiro, inimigos, minichefes, chefe, músicas, NPCs, missões e mudança no hub.

### M10 — Conteúdo opcional e polimento
Torre das 50 Páginas, galerias, Ateliê de Encadernação completo, créditos finais, balanceamento, acessibilidade revisada.

### Aceite final do jogo completo
- Jogável do início ao fim sem softlock; derrota leva ao último Marcador com opção de tentar de novo.
- Todo verbo de parceiro é **necessário** pelo menos 3 vezes e **útil** depois do seu capítulo.
- Todo chefe ensina sua regra no cenário antes e a cobra em 2–3 fases.
- Missões, recompensas, galerias e opções persistem no save.
- **Nenhum asset, nome ou música de terceiros** fora do `CREDITS.md`; nada da Nintendo.
- `npm run build` gera pasta estática que roda em qualquer servidor.

---

## 11. Qualidade e verificação (o agente deve fazer sozinho)

1. Após cada milestone, rodar `npm run build` e os testes.
2. Rodar **Playwright** jogando de verdade: iniciar jogo, andar, abrir combate, acertar comando, vencer, salvar, recarregar, conferir estado.
3. Tirar **screenshots** de cada sala nova e de cada combate e **olhar** para eles: comparar com §3 (borda branca, grão, paleta, sombra, contorno). Se parecer genérico, refazer a arte.
4. Checklist de "não genérico" por sala: tem paleta da região? tem pelo menos 5 peças autorais de cenário? tem um NPC ou detalhe de história? tem um segredo ou interação?
5. Nunca marcar algo como pronto sem ver rodando.

---

## 12. Prompt único para colar no agente

```
Você vai construir o jogo "Atlas das Dobras" seguindo à risca o arquivo PROMPT_MESTRE.md deste repositório.
Leia o arquivo inteiro antes de começar. Ele é a única fonte de verdade.

Regras que você não pode quebrar:
- Tudo original: nenhum nome, personagem, arte, música ou layout de franquias existentes.
- Nada de Canvas 2D: mundo em three.js com geometria de papel; toda UI em HTML/CSS.
- Pouco procedural: arte, animação, mapas, música e sons são arquivos autorais versionados.
- Sem placeholders: corte escopo de conteúdo, nunca qualidade.

Trabalhe por milestones (seção 10), na ordem. Em cada milestone:
1. planeje os arquivos e dados necessários;
2. produza os assets autorais (SVG em partes, animações JSON, música MIDI, SFX);
3. implemente os sistemas lendo dados;
4. rode build, testes e Playwright, tire screenshots e revise contra a seção 3;
5. corrija o que estiver genérico ou quebrado;
6. faça commit com mensagem descrevendo o milestone.

Comece pelo M1. Ao terminar cada milestone, informe o que foi entregue,
o que foi verificado (com os resultados reais) e siga para o próximo.
```
