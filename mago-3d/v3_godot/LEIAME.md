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


## Jornada: afinidades, capítulos e criaturas

- **Origem:** escolha 1 afinidade (Fogo, Água, Terra ou Ar). Nível 3: desperta a segunda e a sua **Linhagem**
  (6 possíveis: Bruma, Forjador, Fulminante, Raiz, Geada, Duna). Nível 6: a terceira, a **Tríade**
  (Primordial, Tempestuoso, Ancestral, Cataclísmico), cuja Convergência dispara as três linhagens do trio.
- **Magias:** 1–3 elementos, 4 linhagem/Tríade, 5 Escudo Arcano. Slots ainda não despertados aparecem trancados.
- **Fusão:** dois elementos diferentes em até 1,5 s: o segundo explode na magia da linhagem do par.
- **Roda dos elementos:** Água › Fogo › Ar › Terra › Água. Fraqueza = dano em dobro ("FRACO!"); mesmo elemento = metade.
- **Capítulos:** 1 O Primeiro Círculo (treino e horta) · 2 Chamas no Lago (lago e Fagulhas) · 3 O Céu Antigo
  (rito e Silfos/Golens) · 4 O Guardião do Véu (Ondinas e o chefe, que troca de elemento) · Epílogo (jogo livre).
- **Criaturas:** Fagulha (Fogo), Ondina (Água), Golem (Terra), Silfo (Ar) e o Guardião. Derrotadas soltam essências
  (mana) e voltam depois de um tempo.
- **Recompensas:** combo de acertos (mais XP), 10 conquistas, bestiário e crônicas no grimório (G).
- **Progresso salvo:** automático (nível, afinidades, capítulo, grimório). A tela inicial oferece "Continuar".
- **Opções:** botão "Opções": sensibilidade da câmera (mouse e dedo) e apagar o progresso.
- **Celular:** joystick à esquerda, arrastar à direita gira a câmera, botões de magia e Pular à direita.
- Teste automático: `godot --headless --path . --script res://testes/teste_jogo.gd` (cobre a jornada inteira).
