extends Node
## Autoload "Game": quem está em cena, o que já foi conquistado e as ações de teclado, mouse, controle e toque.

signal pagina_ganha(nome: String)
signal mudou                                   # vida, tinta, páginas: a tela confere de novo
signal aviso(texto: String)

const NOVO := {
	"parte": 1, "missao": 0, "passo": 0, "vida_max": 100.0, "tinta_max": 100.0,
	"paginas": [], "imagens": {}, "artefatos": [], "salvos": [], "vestigios": [], "memorias": [], "feitas": [], "arma": "", "atalhos": [], "especial": false,
}

var dados: Dictionary = NOVO.duplicate(true)
var jogador: PlayerController
var nivel: WorldLevel
var cam: CameraRig
var combate: CombatManager
var invocacoes: SummonManager
var missoes: MissionManager
var hud: Hud
var cena := false                              # a história está no comando: ninguém ataca
var toque := false                             # celular ou tablet
var _congela := 0.0

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	toque = DisplayServer.is_touchscreen_available()
	_acoes()

func _process(dt: float) -> void:
	if _congela > 0.0:                         # parada curtinha no impacto dos golpes
		_congela -= dt / maxf(Engine.time_scale, 0.001)
		if _congela <= 0.0: Engine.time_scale = 1.0

## O tempo quase para por um instante (impacto, aparada perfeita).
func congela(seg: float, escala := 0.06) -> void:
	if _congela > seg: return
	_congela = seg
	Engine.time_scale = escala

func novo_jogo() -> void: dados = NOVO.duplicate(true)

func tem(pagina: String) -> bool: return pagina in dados.paginas

func ganha_pagina(nome: String) -> void:
	if tem(nome): return
	dados.paginas.append(nome)
	if SummonManager.ficha(nome) and dados.atalhos.size() < 4 and nome not in dados.atalhos: dados.atalhos.append(nome)
	pagina_ganha.emit(nome)
	mudou.emit()

# ---------------------------------------------------------------- ações
func _acoes() -> void:
	var teclas := {
		"esquerda": [KEY_A, KEY_LEFT], "direita": [KEY_D, KEY_RIGHT], "fundo": [KEY_W, KEY_UP], "frente": [KEY_S, KEY_DOWN],
		"pular": [KEY_SPACE], "esquivar": [KEY_SHIFT], "atacar": [KEY_J], "defender": [KEY_K], "especial": [KEY_R, KEY_L],
		"livro": [KEY_Q, KEY_TAB], "pagina_1": [KEY_1], "pagina_2": [KEY_2], "pagina_3": [KEY_3], "pagina_4": [KEY_4],
		"usar": [KEY_E, KEY_ENTER], "pausa": [KEY_ESCAPE, KEY_P],
	}
	var botoes := {
		"pular": JOY_BUTTON_A, "esquivar": JOY_BUTTON_B, "atacar": JOY_BUTTON_X, "especial": JOY_BUTTON_Y, "defender": JOY_BUTTON_RIGHT_SHOULDER,
		"livro": JOY_BUTTON_LEFT_SHOULDER, "pagina_1": JOY_BUTTON_DPAD_LEFT, "pagina_2": JOY_BUTTON_DPAD_UP, "pagina_3": JOY_BUTTON_DPAD_RIGHT, "pagina_4": JOY_BUTTON_DPAD_DOWN,
		"usar": JOY_BUTTON_RIGHT_STICK, "pausa": JOY_BUTTON_START,
	}
	var eixos := {"esquerda": [JOY_AXIS_LEFT_X, -1.0], "direita": [JOY_AXIS_LEFT_X, 1.0], "fundo": [JOY_AXIS_LEFT_Y, -1.0], "frente": [JOY_AXIS_LEFT_Y, 1.0]}
	for a: String in teclas:
		if not InputMap.has_action(a): InputMap.add_action(a, 0.25)
		for k: int in teclas[a]:
			var e := InputEventKey.new(); e.physical_keycode = k; InputMap.action_add_event(a, e)
		if botoes.has(a):
			var b := InputEventJoypadButton.new(); b.button_index = botoes[a]; InputMap.action_add_event(a, b)
		if eixos.has(a):
			var m := InputEventJoypadMotion.new(); m.axis = eixos[a][0]; m.axis_value = eixos[a][1]; InputMap.action_add_event(a, m)
	for par: Array in [["atacar", MOUSE_BUTTON_LEFT], ["defender", MOUSE_BUTTON_RIGHT]]:
		var c := InputEventMouseButton.new(); c.button_index = par[1]; InputMap.action_add_event(par[0], c)

## Direção pedida (x = lado, y = profundidade), de -1 a 1.
func direcao() -> Vector2: return Input.get_vector("esquerda", "direita", "fundo", "frente")
