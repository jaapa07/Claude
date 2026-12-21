# Elemental Echo v2 (Godot 4)

Uma fatia vertical da nova versão, feita no Godot: a fase completa de **Alvorada**.
Começa na aldeia, passa pela floresta, pelo rio e pelos abismos, segue até o pátio dos selos e termina no **Lobo da Geada**.

- **Jogar no navegador:** https://jaapa07.github.io/Elemental/v2/
- **A v1 continua em:** https://jaapa07.github.io/Elemental/

## Abrir e editar
1. Instale o **Godot 4.8** (versão padrão, não precisa ser .NET).
2. No Godot, clique em *Importar* e escolha `v2/project.godot`.
3. Aperte F5 para jogar.

A cena principal é `main.tscn`. Todo o conteúdo é montado por código a partir do mapa da fase.

## O que já tem
- **Trio com troca instantânea** (teclas 1, 2 e 3, Q ou Tab, ou os retratos). Cada herói tem sua própria sequência de 3 golpes e um golpe carregado:
  - **Aqua:** lança de gelo; prisão de gelo.
  - **Faísca:** explosão; rastro de fogo.
  - **Vento:** tornado; vórtice.
- **Dons de travessia** (tecla E ou o botão da estrela):
  - **Aqua:** desliza e é a única que entra na água.
  - **Faísca:** salta abismos curtos e explode ao cair.
  - **Vento:** plana sobre abismos longos.

  Quem cai no abismo volta ao último chão firme e perde 1 de vida.
- **Esquiva** com quadros de invencibilidade e **mira assistida** (no toque e no controle).
- **Reações elementais** entre heróis:
  - Vapor = Aqua + Faísca
  - Nevasca = Aqua + Vento
  - Tornado de fogo = Faísca + Vento
- **Fraqueza e resistência** por espécie.
- **Inimigos:**
  - Perseguidor: avisa antes de investir.
  - Atirador: mantém distância e atira.
  - Escudeiro: bloqueia de frente; Vento quebra a guarda.

  Um empurrão pode jogá-los no abismo ou na água.
- **Ecos:** troque de herói em cima do selo da sua cor e um eco fica segurando o selo. Com todos os selos ativos, a porta abre.
- **Chefe em 2 fases:**
  - Investida com faixa de aviso e chuva de estilhaços.
  - Na fase 2 ganha uma armadura de gelo que só Faísca quebra.
  - Janelas de contra-ataque com dano extra.
- **Estátuas de salvamento** (curam e salvam), baús de ouro, placas de dica e a NPC Iara.
- **PC:** teclado e mouse, mais controle (gamepad). **Celular:** joystick na metade esquerda da tela e botões à direita, que só aparecem no toque. Em tela em pé, a interface fica maior.
- **Música e efeitos gravados** (CC0, créditos em `assets/CREDITOS.md`), com troca suave de faixa entre exploração, luta e chefe.

## Controles (PC)
| Ação | Teclado / mouse | Controle |
|---|---|---|
| Andar | WASD / setas | analógico esquerdo |
| Atacar (3× = finalizador; segurar = carregado) | J / Espaço / clique esquerdo | A / RT |
| Esquiva | Shift / L / clique direito | B |
| Dom do herói | E / K | X |
| Trocar herói | 1 2 3 / Q / Tab | LB / RB |
| Pausa | Esc / M | Start |

## Como a fase é feita
O mapa (72 × 78 células) está em `levels/alvorada.json` e é gerado por `tools/make_alvorada.py`. Cada caractere é uma célula de 48 px.

**Terreno**

| Caractere | Terreno |
|---|---|
| `#` | rocha |
| `.` | neve |
| `,` | grama |
| `=` | caminho |
| `i` | gelo (escorrega) |
| `~` | água |
| `X` | abismo |

**Objetos de jogo**

| Caractere | Objeto |
|---|---|
| `P` | início do jogador |
| `N` | NPC (Iara) |
| `I` | placa de dica (texto em `hints`, pela posição `"x,y"`) |
| `S` | estátua de salvamento |
| `K` | baú |
| `c` / `s` / `h` | perseguidor / atirador / escudeiro |
| `B` | chefe |
| `A` / `F` / `V` | selos de Aqua, Faísca e Vento |
| `D` | porta |

**Cenário**

| Caractere | Objeto | Caractere | Objeto |
|---|---|---|---|
| `H` | casa (6 modelos, na ordem) | `y` | boneco de neve |
| `Q` | torre do relógio | `f` | fogueira |
| `O` | torre com estandartes | `j` | tronco ou toco |
| `W` | moinho | `b` | cerca |
| `w` | poço | `u` | canoa |
| `m` | feira | `p` | ponte quebrada (não bloqueia) |
| `g` | quadro de avisos | `U` / `v` | pilar / pilar quebrado |
| `q` | carroça | `r` | arco em ruínas |
| `x` | caixas e barril | `e` | cristais e espinhos de gelo |
| `n` | banco | `z` | árvore seca |
| `L` | lampião | `o` / `d` | enfeites de neve / de relva (não bloqueiam) |
| `T` / `t` | árvores | `k` | pedras ou toco pequeno |
| `R` | pedra grande | | |

Tamanho, colisão, luz e balanço de cada objeto ficam na tabela `PROPS` de `scripts/sheets.gd`. Para trocar a arte de um objeto, basta mudar a linha dele ali.

Um shader pinta o terreno a partir de máscaras, com bordas irregulares, paredões nos abismos e água animada. Para criar uma fase nova, copie o script, desenhe o mapa em texto e rode `python3 tools/make_alvorada.py`.

## Arte: de onde vem e como refazer
Tudo fica em `assets/`. Para trocar uma imagem, substitua o arquivo mantendo o nome e o tamanho.

| Arquivo | O que é | Como refazer |
|---|---|---|
| `terreno/*.webp` | neve, calçada, relva, gelo, paredão, água (512 px, emendam nos lados) | `python3 tools/make_texturas.py` |
| `inverno.webp` | casas, árvores e objetos da v1 cobertos de neve (células de 320 px) | `python3 tools/make_inverno.py` |
| `pecas.webp` | peças 3D: Iara, fogueira, ponte, pilares, selos… (células de 256 px) | `python tools/make_pecas.py pasta_temporaria` (precisa de `pip install bpy pillow`) |
| `heroes`, `strikes`, `poderes`, `bestiario`, `beasts`… | arte da v1 | — |

Os scripts de textura e neve precisam de `pip install numpy scipy pillow`. Nada disso é necessário para abrir e jogar.

- **Chão:** `shaders/terrain.gdshader`. As cores da água, do abismo e da luz são os `uniform` do começo do arquivo.
- **Luzes e clima:** `_light` e `_add_mood` em `scripts/main.gd`.
- **Efeitos de golpe:** `fx_slash.gd` (rastro), `fx_burst.gd` (estilhaços), `impacto.gdshader` (clarão) e `hitstop` em `main.gd` (pausa no impacto).

## Testes
```
godot --headless --path . res://tests/test.tscn
```
São 43 verificações automáticas:
- **Mapa:** placas com texto, só Aqua atravessa o rio, selos alcançáveis, porta fecha a arena.
- **Movimento e golpes:** movimento, golpes, finalizador, golpe carregado, reações elementais.
- **Terreno e dons:** água, salto, queda, planar.
- **Ecos e porta:** ecos, porta, salvamento.
- **Inimigos:** escudo, empurrão no abismo.
- **Chefe:** fases, armadura e derrota.
- **Renascer:** voltar depois de perder toda a vida.

## Exportar para a web
```
godot --headless --path . --export-release "Web" ../build/web/index.html
```
A exportação usa a versão sem threads, que funciona no GitHub Pages. O resultado vai para `web/v2/`.

## Próximos passos sugeridos
- Mais reinos: Vulcão, Templo dos Ventos etc., cada um com um mapa em texto e um chefe próprio.
- Animações de ataque dos inimigos (hoje cada um tem um desenho só).
- Exportar para Android (APK/AAB) e iOS pelo próprio Godot.
- Menu de mapa do mundo e progressão entre fases.
