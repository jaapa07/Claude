# Rally Pixel: referências e documento de design

Jogo de tênis em duplas, estilo arcade 8 bits, feito em **three.js** em 2.5D: quadra, rede e cenário são 3D; os personagens são sprites de pixel art dentro da cena (billboards). Este documento reúne a pesquisa de referência e as decisões de design.

> O jogo é **original**. Ele usa mecânicas comuns ao gênero de tênis arcade. Não usa personagens, nomes, arte, logotipos nem músicas de nenhum jogo existente.

---

## 1. Referência principal: Mario Tennis (Game Boy Color, 2000)

| Item | O que encontramos |
|---|---|
| Desenvolvedora / editora | Camelot / Nintendo |
| Ano | 2000 (Game Boy Color) |
| Diferencial | Modo história com mecânicas de RPG ("Mario Tour"). Não existe na versão de N64. |
| Estrutura do modo história | O jogador escolhe um protagonista novato, treina, ganha experiência, melhora atributos e sobe no ranking até enfrentar o campeão. |
| Recepção | A crítica elogia a "sensação" do tênis e a progressão por XP. Há reviews que dizem que o modo história compensa a falta de multiplayer. |
| Visual (pela captura enviada) | Vista de cima levemente inclinada. Quadra dura azul-ciano com linhas brancas e o logo da marca no chão, nas duas metades. Partida de duplas, sprites pequenos com contorno escuro e uma cor forte por personagem. |

### Sistema de golpes da família (versão N64, mesma época)

| Golpe | Comportamento descrito |
|---|---|
| Topspin | Golpe básico, com arco alto. Fica mais forte com dois toques. |
| Slice | Trajetória mais baixa, quica menos. |
| Balão (lob) | Arco alto para passar por cima de quem está na rede. |
| Curtinha (drop shot) | Bola fraca que cai logo depois da rede. |
| Golpe carregado | Segurar o botão antes da bola chegar acumula força (faíscas em volta do jogador). |
| Smash em ponto marcado | Um balão fraco marca no chão onde a bola vai cair. Quem ataca dali faz um smash mais forte. |
| Saques | Variações de topspin, slice e um saque forte. |

## 2. Outras referências do gênero

| Jogo | Plataforma / ano | O que interessa |
|---|---|---|
| **Tennis** | NES, 1984 | A base do gênero: vista de cima, controle simples. |
| **Smash Tennis / Super Family Tennis** (Namco) | SNES, 1993 | Arcade de duplas vista de cima, citado como referência de tênis arcade de qualidade. |
| **Tennis Ace** | Master System | Vista de cima nítida e duplas cooperativas no sofá. A câmera muda para a lateral no saque. |
| **Virtua Tennis** (Sega) | Arcade/Dreamcast, 1999 | Fundação do tênis arcade moderno em 3D: posicionamento automático e "timing" de botão. |
| **World Court Tennis** | PC Engine | Mistura partida arcade com modo de aventura, parecido com o modo RPG do GBC. |

## 3. O que levamos para o Rally Pixel

**Levamos (mecânicas do gênero):**
- duplas 2×2 em quadra dura, vista alta e inclinada;
- três golpes básicos (topspin, slice, balão) mais a curtinha;
- carregar o golpe segurando o botão;
- marcador de onde a bola vai quicar e zona de smash quando o adversário dá balão;
- placar de tênis real (0, 15, 30, 40, iguais, vantagem) e saque em diagonal com falta e dupla falta.

**Não levamos:** personagens, nomes, sprites, logos, músicas e telas de qualquer jogo existente.

## 4. Design do jogo

### Visual 2.5D
- **Engine:** three.js r128 (build UMD do cdnjs).
- **Cena 3D:** quadra, linhas, rede com textura de malha, postes, muros com placas, cadeira do árbitro.
- **Personagens:** sprites 16×16 gerados em código como `DataTexture` (sem imagens externas), com filtro *nearest*. São billboards que sempre encaram a câmera. Cada personagem tem vista de frente (time de cima) e de costas (time de baixo), e quadros parado, andando e golpe.
- **Look retrô:** a cena é renderizada em baixa resolução (cerca de 200 a 320 px de altura) e ampliada com `image-rendering: pixelated`.
- **Câmera:** perspectiva de 42°, alta e inclinada, como a do árbitro. Se afasta sozinha em telas em pé (celular).
- **Sombras:** "blob shadows" (círculos achatados), mais baratas que shadow maps e mais fiéis ao estilo 8 bits.
- **Rastro da bola** com a cor do golpe: laranja topspin, azul slice, branco balão, amarelo saque, rosa smash.

### Elenco (original)

| Nome | Time | Papel | Cores |
|---|---|---|---|
| **Tuca** | Você | Fundo de quadra (controlado pelo jogador) | Cabelo amarelo, camisa roxa |
| **Lia** | Você | Rede (IA parceira) | Cabelo verde, camisa branca |
| **Bruno** | Rival | Fundo de quadra (IA) | Cabelo castanho, camisa laranja |
| **Mei** | Rival | Rede (IA) | Cabelo rosa, camisa azul |

### Controles

| Ação | Teclado | Toque |
|---|---|---|
| Mover | Setas / WASD | D-pad |
| Topspin | J / Espaço / Z | A |
| Slice | K / X | B |
| Balão | L / C | Balão |
| Mirar | Direção na hora do golpe: ← → lado, ↑ fundo, ↓ curto | D-pad |
| Curtinha | Slice + ↓ | B + ▼ |
| Carregar | Segurar o botão antes da bola chegar (o jogador pisca e anda mais devagar) | Segurar |
| Smash | Golpear com a bola alta (acima de ~1,75 m) | — |
| Sacar | A (saque forte) ou B (saque com slice), com ← → para mirar no quadrado | A / B |

**Janela de golpe:** apertar e soltar o botão abre uma janela de 0,3 s. Segurar mantém o golpe preparado. No **Fácil**, o golpe é automático quando a bola está ao alcance.

### Regras
- Pontos: 0, 15, 30, 40, Iguais, Vantagem.
- Partida: **primeiro a 4 games**. O saque alterna a cada game.
- Saque em diagonal no quadrado de serviço (simples). Duas faltas seguidas são dupla falta.
- Em jogo valem os corredores de duplas.
- A bola que bate na rede e cai do próprio lado dá ponto ao adversário. Fora ou segundo quique também.
- A devolução de saque precisa esperar o quique.

### Física (unidades em metros)
- Quadra oficial: 23,77 × 10,97 m, rede de 0,914 m, quadrado de saque de 6,40 m.
- Gravidade de 9,8 m/s². A velocidade de cada golpe é calculada para a bola cair no alvo no tempo T, e T aumenta até a bola passar a rede com folga (1,15 m; 1,0 m no slice).

| Golpe | Velocidade base | Restituição no quique | Velocidade mantida |
|---|---|---|---|
| Topspin | 18 m/s | 0,68 | 92% |
| Slice | 15 m/s | 0,40 | 72% |
| Balão | 10 m/s (mín. 1,6 s de voo) | 0,60 | 85% |
| Saque | 21 m/s | 0,62 | 88% |
| Smash | 27 m/s | 0,72 | 95% |

O golpe carregado multiplica a velocidade por até 1,3×.

### IA
- A cada golpe, o jogo simula a trajetória da bola. Para cada IA do time que recebe, calcula o primeiro ponto em que ela alcança a bola, e quem chega antes vai buscar. A parceira Lia só vai se chegar claramente antes do jogador.
- Quem não está buscando volta para casa: o fundo fica em y ≈ ±10,4 e a rede em y ≈ ±3,6, acompanhando a bola lateralmente.
- A mira busca o espaço mais longe dos adversários, com mistura de topspin, slice, balão e curtinha.
- A dificuldade muda a taxa de erro (16% / 10% / 5%) e a velocidade da IA.

## 5. Arquitetura do código (`index.html`)

| Bloco | Responsabilidade |
|---|---|
| `KIND`, `LVL` | Tabelas de golpes e dificuldades |
| `tex()`, `sprite()` | Pixel art em `DataTexture` |
| Cena | Quadra, linhas, logo "RALLY" em fonte 3×5, rede, muros |
| `stepBall`, `sim`, `plan` | Física, simulação e planejamento da IA |
| `shoot`, `humanShot`, `aiShot`, `serve` | Golpes |
| `update`, `endPoint`, `fault` | Regras e máquina de estados (`wait` → `play` → `dead` → `over`) |
| `draw`, `fit` | Renderização e câmera responsiva |
| Entrada | Teclado e botões de toque com pointer capture |

O loop tem passo fixo de 1/60 s. O placar é preservado em recarregamentos ao vivo (`claude.hot.snapshot`).

## 6. Próximos passos (roadmap)

1. **Modo Circuito (RPG):** criar um novato, ganhar XP por partida, distribuir pontos em Força, Velocidade, Controle e Saque, e subir num ranking de 8 rivais originais.
2. **Mais quadras:** saibro (quique alto e lento), grama (quique baixo e rápido), quadra noturna.
3. **Seletor de personagem e parceiro**, cada um com atributos próprios.
4. **Multiplayer local** (dois jogadores no mesmo teclado) e troca de lado a cada game ímpar.
5. **Sons e trilha chiptune** originais, além dos bipes atuais.
6. Animação de saque com lançamento da bola e câmera lateral opcional no saque.

## Fontes

- [Mario Tennis (Game Boy Color), Super Mario Wiki](https://www.mariowiki.com/Mario_Tennis_(Game_Boy_Color))
- [Mario Tennis (Nintendo 64), Super Mario Wiki](https://www.mariowiki.com/Mario_Tennis_(Nintendo_64))
- [Mario Tennis, Nintendo UK](https://nintendo.co.uk/Games/Game-Boy-Color/Mario-Tennis-265988.html)
- [Mario Tennis, review da Nintendo Life](https://www.nintendolife.com/reviews/gbc/mario-tennis)
- [Mario Tennis, Wikipedia](https://en.wikipedia.com/wiki/Mario_Tennis)
- [Smash Tennis, review da Nintendo Life](https://nintendolife.com/reviews/snes/smash_tennis)
- [Tennis Ace (Master System), Retro Replay](https://retro-replay.com/db/sega-master-system/tennis-ace)
- [Retro spotlight: World Court Tennis](https://retroxp.substack.com/p/retro-spotlight-world-court-tennis)
- [The best tennis games, TheGamer](https://www.thegamer.com/the-best-tennis-games-arcade-realistic/)
- [The evolution of tennis video games, HEAD](https://www.head.com/en_HR/rs/stories/the-evolution-of-tennis-video-games)
