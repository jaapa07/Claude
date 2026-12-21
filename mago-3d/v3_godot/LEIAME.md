# RPG Arcano — v3 (Godot 4.3)

Versão completa do jogo em **Godot 4.3** (GDScript): o mesmo mundo, mago, combate e as mesmas 4 magias da versão web,
com a iluminação/sombra do Godot (Forward+), contornos, toon shading em faixas, SSAO, glow e névoa.

## Como executar

**Editor (recomendado):** instale o Godot 4.3 (https://godotengine.org/download), abra o Project Manager →
*Import* → selecione `v3_godot/project.godot` → **F5**. A primeira abertura importa os assets (1–2 min).

**Navegador:** a pasta `RPG_Arcano_v3_web/` (no ZIP) já está exportada. O Godot web não abre via `file://`, então:
```
cd RPG_Arcano_v3_web
python rodar_web.py
```
e o navegador abre em `http://localhost:8060`. A web usa o renderizador *Compatibility* (WebGL 2): sem SSAO e com
sombras mais simples que no editor/desktop.

**Exportar de novo para a web:** Projeto → Exportar → preset *Web* (precisa dos templates 4.3 instalados).

## Controles
WASD andar · Shift correr · Espaço pular · 1–4 ou clique nas magias · arrastar o mouse gira a câmera ·
roda = zoom · P = painel de desempenho.

## Estrutura
| Pasta | Conteúdo |
|---|---|
| `main.tscn` + `scripts/main.gd` | orquestra mundo, jogador, câmera, magias, HUD, sol e partículas ambientes |
| `scripts/mundo.gd` | carrega `assets/mundo/` (GLB do cenário, alturas, vegetação em MultiMesh, colisores) |
| `scripts/jogador.gd` | mago (CharacterBody3D): movimento, pulo, animação procedural, piscar, dano/derrota, XP/nível |
| `scripts/magias.gd` | Orbe Arcano, Bola de Fogo, Lança de Gelo, Escudo Arcano + efeitos (sprites do kit) |
| `scripts/hud.gd`, `minimapa.gd`, `numeros.gd` | interface: retrato, barras, minimapa, barra de magias, números de dano |
| `scripts/materiais.gd` | converte os materiais do GLB para os shaders toon/água/cascata |
| `scripts/visual_rpg_arcano.gd` | o script de visual enviado (sol, céu, SSAO, glow, névoa) |
| `shaders/` | toon em faixas, contorno invertido, água, cascata, sprite aditivo, escudo, vinheta |
| `assets/mundo/` | exportado da versão web por `tools/export_assets.cjs --mundo` (não vai pro git — está no ZIP) |
| `testes/teste_jogo.gd` | teste automático de jogabilidade |

## Teste automático
```
godot --headless --path v3_godot --script res://testes/teste_jogo.gd
```
Confere: nascer no chão, andar, pular, acertar bonecos com as 4 magias, escudo absorvendo dano, subir de nível,
levar dano, derrota e renascimento. Com GPU: `-- --quadros=<pasta>` salva capturas de cada etapa.


## Linhagens, missões e celular (nova versão)

- **Tela inicial:** escolha 2 de 4 afinidades (Fogo, Água, Terra, Ar). O par desperta uma das 6 linhagens
  (Bruma, Forjador, Fulminante, Raiz, Geada, Duna). Magias: 1 e 2 = seus elementos, 3 = magia da linhagem, 4 = Escudo Arcano.
- **Fusão:** lance um elemento e o outro em até 1,5 s; o segundo projétil explode numa versão menor da magia da linhagem.
- **Missões:** O Lago em Chamas (apagar 5 Chamas do Véu: Fogo só as alimenta), O Rito das Constelações
  (círculo de pedras a leste: cai a noite, repita a ordem das runas), A Horta do Moinho (Água e Terra fazem crescer, Fogo queima).
- **Grimório:** tecla G ou botão "Grimório": linhagem, magias, fusões, reações do mundo e crônicas.
- **Celular:** abra a versão web no navegador do celular, na horizontal. Joystick à esquerda, arrastar à direita gira a câmera,
  botões de magia e Pular no canto direito. Para jogar fora do computador, a pasta `RPG_Arcano_v3_web` precisa estar hospedada
  num endereço HTTPS (ex.: GitHub Pages, Netlify, itch.io).
- Teste automático: `godot --headless --path . --script res://testes/teste_jogo.gd` (cobre linhagem, fusão, missões, grimório e toque).
