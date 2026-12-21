# Estado global, dados do jogo e salvamento (autoload "Game").
extends Node

const HERO_NAMES := ["Aqua", "Faísca", "Vento"]
const HERO_COLORS := [Color("4fc3ff"), Color("ff7a3d"), Color("6fe08a")]
# Dano base do golpe, por herói.
const HERO_DAMAGE := [3.0, 4.0, 2.7]
# Espécies do bestiário: [nome, elemento fraco, elemento resistente] (0 Aqua, 1 Faísca, 2 Vento).
const SPECIES := [
	["Yeti", 1, 0], ["Coruja-da-neve", 1, 2], ["Ouriço de gelo", 1, 0], ["Carneiro glacial", 2, 0],
	["Salamandra", 0, 1], ["Morcego de lava", 2, 1], ["Diabrete", 0, 1], ["Caracol vulcânico", 0, 2],
	["Cogumelo travesso", 1, 0], ["Aranha-bolota", 1, 2], ["Planta carnívora", 1, 0], ["Javali", 0, 2],
	["Golem de areia", 0, 1], ["Naja real", 2, 0], ["Escaravelho", 0, 2], ["Feneco", 2, 1],
	["Caranguejo", 2, 0], ["Água-viva", 1, 0], ["Serpente marinha", 2, 0], ["Tartaruga-rocha", 1, 0],
	["Bruxa espectral", 2, 1], ["Corvo", 0, 2], ["Olho do abismo", 1, 0], ["Dragão de ossos", 0, 1],
	["Lebre-de-geada", 1, 0], ["Pinguim arcano", 1, 2], ["Touro de magma", 0, 1], ["Mariposa-brasa", 0, 2],
]
const SAVE_PATH := "user://save_v2.json"

var save := {}
var music_on := true
var sound_on := true
var touch_mode := false

func _ready() -> void:
	setup_input()
	load_save()
	get_tree().root.size_changed.connect(_fit_screen)
	_fit_screen()

# Em tela em pé (celular) a base menor deixa HUD e botões maiores; a câmera
# compensa o zoom, então o pedaço de mapa visível continua o mesmo.
func _fit_screen() -> void:
	var w := get_tree().root
	var s := Vector2(w.size)
	var base := 540 if s.y > s.x * 1.15 else 720
	w.content_scale_size = Vector2i(base, base)

func fresh() -> Dictionary:
	return {"v": 1, "checkpoint": "", "doors": [], "chests": [], "boss": false, "gold": 0, "hero": 0}

func load_save() -> void:
	save = fresh()
	if FileAccess.file_exists(SAVE_PATH):
		var f := FileAccess.open(SAVE_PATH, FileAccess.READ)
		var data = JSON.parse_string(f.get_as_text())
		if typeof(data) == TYPE_DICTIONARY and data.get("v", 0) == 1:
			for k in save.keys():
				if data.has(k):
					save[k] = data[k]
			music_on = data.get("music", true)
			sound_on = data.get("sound", true)

func write_save() -> void:
	var data := save.duplicate()
	data["music"] = music_on
	data["sound"] = sound_on
	var f := FileAccess.open(SAVE_PATH, FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify(data))

func reset_save() -> void:
	save = fresh()
	write_save()

# Mapeamento de controles: teclado, mouse e controle. O toque é tratado pelo HUD.
func setup_input() -> void:
	var keys := {
		"up": [KEY_W, KEY_UP], "down": [KEY_S, KEY_DOWN], "left": [KEY_A, KEY_LEFT], "right": [KEY_D, KEY_RIGHT],
		"attack": [KEY_SPACE, KEY_J], "dodge": [KEY_SHIFT, KEY_L], "skill": [KEY_E, KEY_K],
		"hero1": [KEY_1], "hero2": [KEY_2], "hero3": [KEY_3], "next_hero": [KEY_Q, KEY_TAB], "pause": [KEY_ESCAPE, KEY_M], "interact": [KEY_F, KEY_ENTER],
	}
	var pads := {"attack": [JOY_BUTTON_A], "dodge": [JOY_BUTTON_B], "skill": [JOY_BUTTON_X], "interact": [JOY_BUTTON_Y],
		"next_hero": [JOY_BUTTON_RIGHT_SHOULDER], "prev_hero": [JOY_BUTTON_LEFT_SHOULDER], "pause": [JOY_BUTTON_START]}
	for a in keys.keys() + ["prev_hero"]:
		if not InputMap.has_action(a):
			InputMap.add_action(a, 0.25)
	for a in keys:
		for k in keys[a]:
			var e := InputEventKey.new()
			e.physical_keycode = k
			InputMap.action_add_event(a, e)
	for a in pads:
		for b in pads[a]:
			var e := InputEventJoypadButton.new()
			e.button_index = b
			InputMap.action_add_event(a, e)
	var axes := {"left": [JOY_AXIS_LEFT_X, -1.0], "right": [JOY_AXIS_LEFT_X, 1.0], "up": [JOY_AXIS_LEFT_Y, -1.0], "down": [JOY_AXIS_LEFT_Y, 1.0]}
	for a in axes:
		var e := InputEventJoypadMotion.new()
		e.axis = axes[a][0]
		e.axis_value = axes[a][1]
		InputMap.action_add_event(a, e)
	var m := InputEventMouseButton.new()
	m.button_index = MOUSE_BUTTON_LEFT
	InputMap.action_add_event("attack", m)
	var r := InputEventMouseButton.new()
	r.button_index = MOUSE_BUTTON_RIGHT
	InputMap.action_add_event("dodge", r)
	var rt := InputEventJoypadMotion.new()
	rt.axis = JOY_AXIS_TRIGGER_RIGHT
	rt.axis_value = 1.0
	InputMap.action_add_event("attack", rt)
