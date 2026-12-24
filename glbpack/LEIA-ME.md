# glbpack

Personagens realistas, itens, cenários e sprites para jogos de futebol, tênis, skate e snow.

| Pasta | O que tem |
|---|---|
| `personagens/` | 18 pessoas em GLB, com esqueleto, rosto e movimentos. Texturas de 2048 px, 28 a 49 mil triângulos. |
| `itens/` | 42 itens que o atleta usa, veste ou carrega: bolas, raquetes, skates, pranchas, capacetes, óculos, taças. |
| `cenarios/` | 54 peças de cenário: campo, gol, quadras, rampas, pista de skate, montanha, pinheiros, teleférico. |
| `animacoes/` | Os movimentos sem personagem, um GLB por esporte. |
| `sprites/` | Os personagens em PNG transparente, uma imagem por movimento, com um JSON por atleta. Também retratos e fotos dos itens e cenários. |
| `leve/` | Os mesmos personagens, itens e cenários para celular: texturas de 1024 px e menos triângulos. |
| `pacote.json` | Lista de tudo: arquivos, medidas, duração de cada movimento e instante do contato com a bola. |
| `CREDITOS.md` e `licencas/` | Autores e licenças. Alguns itens pedem que o nome do autor apareça nos créditos do jogo. |

Dentro de cada pasta há uma por esporte: `futebol`, `tenis`, `skate` e `snow`.

Os GLB são glTF 2.0 comuns, sem compressão especial. Foram abertos e conferidos no three.js 0.188 e no Godot 4.4.1.

## Personagens

| Arquivo | Quem é | Esporte | Altura | HD | Leve |
|---|---|---|---|---|---|
| `futebol/fut_camisa10.glb` | Camisa 10 | Futebol | 1,83 m | 8,6 MB | 3,1 MB |
| `futebol/fut_zagueiro.glb` | Zagueiro | Futebol | 1,80 m | 7,1 MB | 2,6 MB |
| `futebol/fut_volante.glb` | Volante | Futebol | 1,81 m | 7,5 MB | 2,6 MB |
| `futebol/fut_goleiro.glb` | Goleiro | Futebol | 1,80 m | 7,5 MB | 2,8 MB |
| `futebol/fut_atacante.glb` | Atacante | Futebol | 1,74 m | 8,8 MB | 3,2 MB |
| `tenis/ten_regata.glb` | Tenista de regata | Tênis | 1,81 m | 6,4 MB | 2,0 MB |
| `tenis/ten_polo.glb` | Tenista de polo | Tênis | 1,82 m | 7,7 MB | 2,4 MB |
| `tenis/ten_saque.glb` | Tenista do coque | Tênis | 1,75 m | 7,8 MB | 2,7 MB |
| `tenis/ten_voleio.glb` | Tenista da viseira | Tênis | 1,73 m | 7,8 MB | 2,9 MB |
| `skate/ska_afro.glb` | Skatista black power | Skate | 1,87 m | 8,7 MB | 2,5 MB |
| `skate/ska_franja.glb` | Skatista de moletom | Skate | 1,73 m | 7,8 MB | 2,3 MB |
| `skate/ska_bone.glb` | Skatista de boné | Skate | 1,81 m | 6,5 MB | 1,9 MB |
| `skate/ska_rabo.glb` | Skatista de rabo de cavalo | Skate | 1,82 m | 6,6 MB | 1,9 MB |
| `skate/ska_loiro.glb` | Skatista loiro | Skate | 1,81 m | 5,5 MB | 1,6 MB |
| `snow/nev_laranja.glb` | Snowboarder laranja | Snow | 1,83 m | 9,8 MB | 3,7 MB |
| `snow/nev_violeta.glb` | Snowboarder violeta | Snow | 1,74 m | 10,0 MB | 3,8 MB |
| `snow/nev_oliva.glb` | Snowboarder de gorro | Snow | 1,82 m | 8,5 MB | 3,2 MB |
| `snow/nev_corrida.glb` | Snowboarder de corrida | Snow | 1,87 m | 9,6 MB | 3,8 MB |

As pessoas, os times e as marcas são inventados.

### Movimentos

**Futebol:** `idle`, `idle_olhar`, `walk`, `jog`, `run`, `sprint`, `strafe_left`, `strafe_right`, `run_back`, `shot`, `shot_left`, `penalty_kick`, `pass_short`, `pass_lob`, `volley`, `bicycle_kick`, `header`, `chest_control`, `juggle`, `knee_juggle`, `slide_tackle`, `throw_in`, `fall_hit`, `get_up`, `hands_on_hips`, `protest`, `hands_on_head`, `sad`, `clap`, `wave`, `celebrate`, `celebrate_fist`, `celebrate_point_sky`, `celebrate_knee_slide`, `celebrate_flip`, `celebrate_cartwheel`, `celebrate_dance`, `celebrate_trophy`, `gk_idle`, `gk_side_left`, `gk_side_right`, `gk_dive_left`, `gk_dive_right`, `gk_catch`, `gk_hold`, `gk_throw`, `gk_drop_kick`.

**Tênis:** `idle`, `ready`, `split_step`, `walk`, `jog`, `run`, `sprint`, `strafe_left`, `strafe_right`, `run_back`, `forehand`, `backhand`, `slice`, `volley_fh`, `volley_bh`, `lunge_fh`, `lunge_bh`, `bounce_ball`, `serve`, `smash`, `fist_pump`, `cheer`, `frustrated`, `sad`, `wave`, `clap`, `trophy`.

**Skate:** `idle`, `walk`, `run`, `push`, `ride`, `crouch`, `ollie`, `kickflip`, `shove_it`, `grind_5050`, `manual`, `turn_left`, `turn_right`, `grab`, `air`, `brake`, `fall`, `get_up`, `victory`.

**Snow:** `walk`, `run`, `idle`, `glide`, `carveLeft`, `carveRight`, `brake`, `tuck`, `jumpCharge`, `takeoff`, `airIdle`, `grab`, `spin`, `flip`, `landSoft`, `landHard`, `grind`, `push`, `hit`, `fall`, `recover`, `victory`, `defeat`, `liftIdle`, `liftEnter`, `liftExit`, `jump360`, `jumpFlip`, `jumpGrab`.

O `pacote.json` traz o nome em português de cada um, a duração e se o movimento roda em ciclo.

### Rosto

Todo personagem tem 7 expressões no rosto, com força de 0 a 1:

| Nome | Expressão |
|---|---|
| `blink` | olhos fechados |
| `smile` | sorriso |
| `jawOpen` | boca aberta |
| `shout` | grito |
| `effort` | esforço |
| `sad` | tristeza |
| `browUp` | sobrancelhas para cima |

Quase todos os movimentos já usam o rosto: os atletas piscam, fazem força no chute e no saque e sorriem na comemoração. Para escolher a expressão pelo jogo, aplique o valor depois do movimento:

```js
// three.js, a cada quadro
mixer.update(dt);
atleta.scene.traverse(m => { if (m.morphTargetDictionary) m.morphTargetInfluences[m.morphTargetDictionary.smile] = 0.8; });
```

```gdscript
# Godot
for m: MeshInstance3D in atleta.find_children("*", "MeshInstance3D"):
	if m.find_blend_shape_by_name("smile") >= 0:
		anim.mixer_applied.connect(func(): m.set("blend_shapes/smile", 0.8))
```

## Itens

**Futebol (10):** `apito`, `barreira_boneco`, `bola_classica`, `bola_moderna`, `bola_moderna_laranja`, `cone`, `cones_disco`, `cones_disco_pilha`, `escada_agilidade`, `trofeu_copa`.

**Tênis (10):** `bola`, `bone`, `bone_vermelho`, `cesto_bolas`, `garrafa`, `raquete_azul`, `raquete_verde`, `raquete_vermelha`, `trofeu`, `viseira`.

**Skate (8):** `capacete_skate`, `capacete_skate_preto`, `cone`, `joelheira`, `longboard`, `skate_1`, `skate_2`, `skate_3`.

**Snow (14):** `bota_snow`, `bota_snow_preta`, `capacete_neve`, `capacete_neve_preto`, `gorro`, `oculos_1`, `oculos_2`, `oculos_3`, `oculos_4`, `oculos_5`, `snowboard_1`, `snowboard_2`, `snowboard_3`, `snowboard_sem_fixacao`.

## Cenários

**Futebol (10):** `arquibancada`, `arquibancada_grande`, `banco_reservas`, `bandeirinha_escanteio`, `campo`, `gol`, `gol_mini`, `placa_publicidade`, `placa_publicidade_verde`, `refletor`.

**Tênis (7):** `banco`, `cadeira_juiz`, `placar`, `quadra_grama`, `quadra_rapida`, `quadra_saibro`, `rede`.

**Skate (13):** `caixote`, `corrimao`, `corrimao_escada`, `escada`, `funbox`, `half_pipe`, `piramide`, `piso_pista`, `pista_completa`, `quarter_pipe`, `rampa_kicker`, `rampa_manual`, `spine`.

**Snow (24):** `bandeira_slalom_azul`, `bandeira_slalom_vermelha`, `box_neve`, `cabana`, `kicker_neve`, `montanha`, `pedra_neve`, `pinheiro_1`, `pinheiro_neve_1`, `pinheiro_neve_2`, `pinheiro_neve_3`, `pinheiro_neve_fundo`, `pinheiro_neve_simples`, `piso_neve`, `piso_neve_fofa`, `placa_pista_azul`, `placa_pista_preta`, `placa_pista_verde`, `placa_pista_vermelha`, `rail_neve`, `rede_protecao`, `teleferico_cabo`, `teleferico_cadeira`, `teleferico_torre`.

Medidas, número de triângulos e título de cada um estão em `pacote.json`. As redes, o gol, a quadra, o campo e as rampas estão em tamanho oficial ou real.

## Medidas e encaixes

- 1 unidade é 1 metro. +Y é para cima.
- Todo personagem olha para +Z. A esquerda dele é +X.
- Skate e prancha apontam o bico para +Z.
- A origem fica no chão, no centro. Na raquete, fica no meio do cabo. Em bonés e capacetes, fica no ponto `socket_head`. Nos óculos, entre os olhos.
- Pistas, quadras e campo ficam com o piso em y = 0.

Cada atleta tem cinco pontos de encaixe no esqueleto:

| Osso | Para prender |
|---|---|
| `socket_hand_r`, `socket_hand_l` | raquete ou outro objeto na mão |
| `socket_head` | boné, viseira, gorro, capacete |
| `socket_board` | skate ou prancha; acompanha as manobras, solta na queda e vai para a mão quando ele anda a pé |
| `socket_ball` | bola; faz a trajetória do chute, do golpe ou da defesa. No movimento de levantar a taça, prenda a taça aqui |

Todos os atletas usam os mesmos ossos, com nomes do Unreal. Por isso um movimento de um atleta toca em qualquer outro: o jogador de futebol pode sacar ou andar de skate. Entre atletas de alturas diferentes, o pé pode ficar 1 a 2 cm fora do chão. Num movimento emprestado, a expressão do rosto pode não vir junto; o three.js mostra um aviso no console, sem efeito no jogo.

A pasta `animacoes/` tem os mesmos movimentos sem ninguém, só com os ossos: um arquivo por esporte. Serve para usar em outro personagem com esqueleto do Unreal ou para carregar os movimentos uma vez só.

### Boné, viseira, gorro e capacete

Prenda a peça em `socket_head`: ela já vem no lugar e no tamanho certos. Ligue também a forma `hat`, que abaixa o cabelo por baixo dela. Como os movimentos comandam o rosto, aplique o valor depois de cada quadro:

```js
// three.js
const bone = await loader.loadAsync('glbpack/itens/tenis/bone.glb');
atleta.scene.getObjectByName('socket_head').add(bone.scene);
// a cada quadro, depois de mixer.update(dt):
atleta.scene.traverse(m => { if (m.morphTargetDictionary) m.morphTargetInfluences[m.morphTargetDictionary.hat] = 1; });
```

```gdscript
# Godot
prender(atleta, "socket_head", load("res://glbpack/itens/tenis/bone.glb").instantiate())
for m: MeshInstance3D in atleta.find_children("*", "MeshInstance3D"):
	if m.find_blend_shape_by_name("hat") >= 0:
		m.set("blend_shapes/hat", 1.0)
		anim.mixer_applied.connect(func(): m.set("blend_shapes/hat", 1.0))
```

`ska_bone`, `ten_voleio`, `nev_oliva` e `nev_corrida` já usam boné, viseira, gorro e capacete no próprio modelo.

### Dados de cada movimento

Em `pacote.json`, e também dentro do próprio GLB, cada movimento traz os números que o jogo precisa. Tempos em segundos, distâncias em metros.

| Campo | O que diz |
|---|---|
| `repete` | se o movimento roda em ciclo (dentro do GLB, chama-se `loop`) |
| `contato` | instante em que o pé, a mão ou a raquete toca a bola; no skate e no snow, o toque no chão |
| `ponto_contato` | onde a bola está nesse instante, a partir dos pés do atleta |
| `solta_bola` | instante em que a bola sai da mão |
| `velocidade` | velocidade para mover o atleta sem o pé escorregar, em m/s |
| `deslocamento` | quanto o osso `root` anda no movimento inteiro |
| `decolagem`, `pop`, `apice`, `pouso` | instantes do salto |
| `altura` | altura do salto, que já está no osso `root` |
| `altura_sugerida` | movimentos só de voo do snow, como `grab`, `spin` e `flip`: ficam no nível do chão, e o jogo sobe o atleta mais ou menos essa altura |
| `giro`, `inclinacao` | nas curvas, graus por segundo e graus de inclinação |

## Usar no three.js

```js
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const loader = new GLTFLoader();
const [atleta, raquete] = await Promise.all([
  loader.loadAsync('glbpack/leve/personagens/tenis/ten_regata.glb'),
  loader.loadAsync('glbpack/leve/itens/tenis/raquete_azul.glb'),
]);
atleta.scene.traverse(m => { if (m.isMesh) { m.castShadow = true; m.frustumCulled = false; } });
atleta.scene.getObjectByName('socket_hand_r').add(raquete.scene);
scene.add(atleta.scene);

const mixer = new THREE.AnimationMixer(atleta.scene);
let atual;
function tocar(nome) {
  const clipe = THREE.AnimationClip.findByName(atleta.animations, nome);
  const acao = mixer.clipAction(clipe).reset();
  acao.setLoop(clipe.userData.loop ? THREE.LoopRepeat : THREE.LoopOnce);
  acao.clampWhenFinished = true;
  acao.play();
  if (atual) acao.crossFadeFrom(atual, 0.15);
  atual = acao;
}
tocar('ready');
// a cada quadro: mixer.update(segundosDesdeOUltimoQuadro)
```

Para pôr o mesmo atleta várias vezes em cena, copie com `SkeletonUtils.clone(atleta.scene)`, de `three/addons/utils/SkeletonUtils.js`.

## Usar no Godot 4

Copie a pasta `glbpack` para dentro do projeto e espere a importação terminar.

```gdscript
extends Node3D

const ATLETA := preload("res://glbpack/leve/personagens/tenis/ten_regata.glb")
const RAQUETE := preload("res://glbpack/leve/itens/tenis/raquete_azul.glb")
var anim: AnimationPlayer

func _ready() -> void:
	var atleta: Node3D = ATLETA.instantiate()
	add_child(atleta)
	anim = atleta.find_child("AnimationPlayer")
	prender(atleta, "socket_hand_r", RAQUETE.instantiate())
	tocar("ready", true)

func prender(atleta: Node3D, encaixe: String, objeto: Node3D) -> void:
	var osso := BoneAttachment3D.new()
	osso.bone_name = encaixe
	atleta.find_child("Skeleton3D").add_child(osso)
	osso.add_child(objeto)

func tocar(nome: String, repete := false) -> void:
	anim.get_animation(nome).loop_mode = Animation.LOOP_LINEAR if repete else Animation.LOOP_NONE
	anim.play(nome, 0.15)
```

Os atletas olham para +Z. Para virar um deles para um ponto, use `atleta.look_at(ponto, Vector3.UP, true)`.

## Sprites

`sprites/personagens/<esporte>/<atleta>.json` descreve as imagens do atleta. Para cada vista e movimento ele diz o arquivo, o tamanho do quadro em pixels, colunas, linhas, número de quadros, quadros por segundo, se repete, e a `ancora`: o ponto do chão, de 0 a 1 dentro do quadro. `pixelsPorMetro` é a escala da vista.

| Esporte | Vistas |
|---|---|
| Futebol | `lado` e `8dir` (visto de cima, 8 direções, uma por linha). O goleiro também tem `frente` |
| Tênis | `costas` e `frente`, com raquete |
| Skate | `lado`, com skate |
| Snow | `costas` e `lado`, com prancha |

Alguns movimentos saem do lugar, como o carrinho. Neles, `desloca` traz para cada quadro quantos pixels somar à posição do sprite: x para a direita e y para baixo, contados desde o começo do movimento. `velocidade`, `contato`, `solta_bola`, `decolagem` e `pouso` são os mesmos dos modelos 3D.

`sprites/retratos/` tem o rosto de cada atleta para menus. `sprites/itens/` e `sprites/cenarios/` têm a foto de cada item e cenário em 768 px, com fundo transparente. As bolas também têm uma tira `_rolando` com 16 quadros de 192 px.

No Godot, este script monta todas as animações de uma vista:

```gdscript
extends AnimatedSprite2D

@export_file("*.json") var ficha := "res://glbpack/sprites/personagens/futebol/fut_camisa10.json"
@export var vista := "lado"

func _ready() -> void:
	var dados: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(ficha))
	var clipes: Dictionary = dados.vistas[vista].clipes
	sprite_frames = SpriteFrames.new()
	centered = false
	for nome: String in clipes:
		var c: Dictionary = clipes[nome]
		var folha: Texture2D = load(ficha.get_base_dir().path_join(c.arquivo))
		var w := int(c.quadro[0])
		var h := int(c.quadro[1])
		sprite_frames.add_animation(nome)
		sprite_frames.set_animation_speed(nome, c.fps)
		sprite_frames.set_animation_loop(nome, c.loop)
		for i in int(c.quadros):
			var corte := AtlasTexture.new()
			corte.atlas = folha
			corte.region = Rect2(i % int(c.colunas) * w, i / int(c.colunas) * h, w, h)
			sprite_frames.add_frame(nome, corte)
	animation_changed.connect(func() -> void:
		var c: Dictionary = clipes[animation]
		offset = -Vector2(c.quadro[0] * c.ancora[0], c.quadro[1] * c.ancora[1]))
	play("jog")
```

## Licença

As peças de outros autores podem ser usadas em jogo comercial, seguindo a licença de cada uma. Veja `CREDITOS.md`: alguns objetos pedem o nome do autor nos créditos, e o texto da licença das pessoas acompanha os modelos.
