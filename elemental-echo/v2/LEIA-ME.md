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
O mapa está em `levels/alvorada.json` e é gerado por `tools/make_alvorada.py`. Cada caractere é uma célula de 48 px.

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

**Objetos**

| Caractere | Objeto |
|---|---|
| `P` | início do jogador |
| `N` | NPC |
| `I` | dica |
| `S` | estátua de salvamento |
| `T` / `t` | árvores |
| `R` | pedra |
| `H` | casa |
| `L` | poste |
| `K` | baú |
| `c` | perseguidor |
| `s` | atirador |
| `h` | escudeiro |
| `B` | chefe |
| `A` / `F` / `V` | selos de Aqua, Faísca e Vento |
| `D` | porta |

Um shader pinta o terreno a partir de máscaras, com bordas irregulares, paredões nos abismos e água animada. Para criar uma fase nova, copie o script, desenhe o mapa em texto e rode `python3 tools/make_alvorada.py`.

## Testes
```
godot --headless --path v2 res://tests/test.tscn
```
São 39 verificações automáticas:
- **Movimento e golpes:** movimento, golpes, finalizador, golpe carregado, reações elementais.
- **Terreno e dons:** água, salto, queda, planar.
- **Ecos e porta:** ecos, porta, salvamento.
- **Inimigos:** escudo, empurrão no abismo.
- **Chefe:** fases, armadura e derrota.
- **Renascer:** voltar depois de perder toda a vida.

## Exportar para a web
```
godot --headless --path v2 --export-release "Web" ../build/web/index.html
```
A exportação usa a versão sem threads, que funciona no GitHub Pages. O resultado vai para `web/v2/`.

## Próximos passos sugeridos
- Mais reinos: Vulcão, Templo dos Ventos etc., cada um com um mapa em texto e um chefe próprio.
- Arte de chão em tiles e animações de ataque dos inimigos.
- Exportar para Android (APK/AAB) e iOS pelo próprio Godot.
- Menu de mapa do mundo e progressão entre fases.
