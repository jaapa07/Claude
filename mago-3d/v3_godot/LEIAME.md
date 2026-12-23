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
WASD andar · Shift correr · Espaço pular · F, C ou botão direito esquiva · 1–5 ou clique nas magias · G grimório · arrastar o mouse gira a câmera ·
roda = zoom · P = painel de desempenho.

## Estrutura
| Pasta | Conteúdo |
|---|---|
| `main.tscn` + `scripts/main.gd` | orquestra mundo, jogador, câmera, magias, HUD, sol e partículas ambientes |
| `scripts/mundo.gd` | carrega `assets/mundo/` (GLB do cenário, alturas, vegetação em MultiMesh, colisores) |
| `scripts/jogador.gd` | mago (CharacterBody3D): movimento, pulo, esqueleto de 9 ossos animado por código (modelo `assets/kit/mago.glb`, gerado por `tools/rig_mago.py`), dano/derrota, XP/nível |
| `scripts/magias.gd` | magias dos 4 elementos, linhagens, Tríades, escudo, mira e marcador de alvo |
| `scripts/inimigos.gd`, `inimigo.gd`, `formas.gd` | acampamentos, comportamento e corpo das criaturas (malhas feitas em código) |
| `scripts/som.gd` + `assets/sons/` | efeitos e as duas músicas (gerados por `../tools/gerar_sons.py`); a de combate entra sozinha |
| `scripts/cenario.gd` | as quatro regiões novas, trilhas, Santuário, Grão-Mestre, cachoeira, pássaros e enfeites da vila |
| `scripts/missoes.gd`, `ato2.gd` | capítulos, faróis e progresso; o segundo ato (5–8) e as tarefas livres |
| `assets/kit/` | aproveitado do pacote de assets enviado: lobo, wyvern, Grão-Mestre, Santuário, retratos e brasões |
| `scripts/hud.gd`, `minimapa.gd`, `numeros.gd` | interface: retrato, barras, minimapa, barra de magias, números de dano |
| `scripts/materiais.gd` | converte os materiais do GLB para os shaders toon/água/cascata |
| `scripts/visual_rpg_arcano.gd` | o script de visual enviado (sol, céu, SSAO, glow, névoa) |
| `shaders/` | toon em faixas, contorno invertido, água, cascata, sprite aditivo, escudo, vinheta |
| `assets/mundo/` | exportado da versão web por `tools/export_assets.cjs --mundo` (não vai pro git — está no ZIP) |
| `testes/` | `teste_jogo.gd` (capítulos 1–4), `teste_ato2.gd` (capítulos 5–9), `vistas.gd` (fotos do cenário), `galeria.gd` (foto das criaturas), `combate.gd` (fotos de combate e menus), `retrato.gd` |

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
  (rito e Silfos/Golens) · 4 O Guardião do Véu (Ondinas e o chefe, que troca de elemento).
- **Segundo ato:** 5 O Bosque Sussurrante (Lumes fugitivos e as raízes da Árvore-Mãe) · 6 Ruínas da Ordem (espelhos de luz e
  a Vigília, três ondas) · 7 O Inverno Preso (aprendizes no gelo e a chama levada contra o tempo) · 8 A Fenda do Véu
  (âncoras que trocam de elemento e o Arauto do Vazio, chefe em três fases) · Epílogo (jogo livre).
- **Tarefas livres:** despertar os 10 cristais (a partir do cap. 2) e Contratos de caça que se renovam (a partir do cap. 3).
- **Santuário Arcano** (leste da vila): recupera vida e mana. **Grão-Mestre** (na praça): repete a orientação do capítulo.
- **Criaturas:** Fagulha (Fogo), Ondina (Água), Golem (Terra), Silfo (Ar), Cepo Raivoso (Terra), Sentinela (Ar), Gélido (Água),
  Lobo das Sombras (Fogo), Wyvern de Cristal (Ar), e os chefes Guardião e Arauto. Derrotadas soltam essências
  (mana) e voltam depois de um tempo.
- **Recompensas:** combo de acertos (mais XP), 15 conquistas, bestiário e crônicas no grimório (G).
- **Progresso salvo:** automático (nível, afinidades, capítulo, grimório). A tela inicial oferece "Continuar".
- **Opções:** botão "Opções": sensibilidade da câmera (o dedo tem o seu próprio controle no celular), volume da música e dos efeitos, e apagar o progresso.
- **Celular:** joystick à esquerda, arrastar à direita gira a câmera, botões de magia, Pular e Esquiva à direita.
- **Esquiva:** arranco curto em que nada acerta o mago. Se um golpe passar por ele no arranco, é uma *esquiva perfeita*:
  +15 de mana e um instante de câmera lenta. As criaturas piscam antes de atacar.
- **Mira:** uma moldura em volta do corpo mostra quem vai receber a magia. Quem está atacando tem prioridade e o boneco de treino
  fica por último; tocar num bicho trava a mira nele. Teste: `res://testes/teste_mira.gd`.
- Teste automático: `godot --headless --path . --script res://testes/teste_jogo.gd` (capítulos 1–4) e `res://testes/teste_ato2.gd`
  (capítulos 5–9). Os dois podem rodar ao mesmo tempo com `XDG_DATA_HOME` diferentes.
- **Desempenho:** no celular o jogo usa sombras leves (mapa de 2048, 2 cascatas). `threaded_cull_minimum_instances` fica alto
  de propósito: a versão web não tem threads e, sem isso, o cenário some quando passa de 1000 objetos.
