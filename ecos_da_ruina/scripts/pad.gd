extends Node
class_name Pad
## Controle (gamepad): liga botões e analógicos às mesmas ações do teclado e lembra se ele foi o último aparelho usado,
## para as dicas (Game.k / Game.key_label) mostrarem os nomes dos botões dele. Teclado e toque não mudam.

static var active := false
static var instance: Pad
static var family := "xbox"      # xbox, ps ou nintendo: só muda os nomes mostrados

const STICK_ON := 0.55           # menus: inclinação que conta como um passo
const STICK_OFF := 0.35          # e a que solta
const REPEAT_FIRST := 0.4        # segurar o direcional: espera e depois repete
const REPEAT_NEXT := 0.11

## Ação -> botões. Eixos em AXES: [eixo, sentido].
const BUTTONS := {
	"move_up": [JOY_BUTTON_DPAD_UP], "move_down": [JOY_BUTTON_DPAD_DOWN], "move_left": [JOY_BUTTON_DPAD_LEFT], "move_right": [JOY_BUTTON_DPAD_RIGHT],
	"interact": [JOY_BUTTON_A], "dodge": [JOY_BUTTON_B], "attack": [JOY_BUTTON_X], "skill": [JOY_BUTTON_Y],
	"swap": [JOY_BUTTON_LEFT_SHOULDER], "capture": [JOY_BUTTON_RIGHT_SHOULDER],
	"behavior": [JOY_BUTTON_LEFT_STICK], "map": [JOY_BUTTON_RIGHT_STICK],
	"inventory": [JOY_BUTTON_BACK], "pause": [JOY_BUTTON_START],
}
const AXES := {
	"move_up": [JOY_AXIS_LEFT_Y, -1.0], "move_down": [JOY_AXIS_LEFT_Y, 1.0], "move_left": [JOY_AXIS_LEFT_X, -1.0], "move_right": [JOY_AXIS_LEFT_X, 1.0],
	"guard": [JOY_AXIS_TRIGGER_LEFT, 1.0], "consumable": [JOY_AXIS_TRIGGER_RIGHT, 1.0],
	"eco1": [JOY_AXIS_RIGHT_X, -1.0], "eco2": [JOY_AXIS_RIGHT_X, 1.0],
}
## Ações que não podem disparar com um esbarrão no eixo.
const DEADZONES := {"guard": 0.4, "consumable": 0.5, "eco1": 0.6, "eco2": 0.6}

const NAMES := {
	"xbox": {"interact": "A", "dodge": "B", "attack": "X", "skill": "Y", "swap": "LB", "capture": "RB", "guard": "LT", "consumable": "RT",
		"behavior": "L3", "map": "R3", "inventory": "View", "pause": "Menu"},
	"ps": {"interact": "Xis", "dodge": "Bola", "attack": "Quadrado", "skill": "Triângulo", "swap": "L1", "capture": "R1", "guard": "L2", "consumable": "R2",
		"behavior": "L3", "map": "R3", "inventory": "Share", "pause": "Options"},
	"nintendo": {"interact": "B", "dodge": "A", "attack": "Y", "skill": "X", "swap": "L", "capture": "R", "guard": "ZL", "consumable": "ZR",
		"behavior": "L3", "map": "R3", "inventory": "-", "pause": "+"},
}
const NAMES_COMMON := {"move_up": "↑", "move_down": "↓", "move_left": "←", "move_right": "→", "eco1": "analógico direito ←", "eco2": "analógico direito →"}

signal device_changed

func _ready() -> void:
	instance = self
	process_mode = Node.PROCESS_MODE_ALWAYS
	Input.joy_connection_changed.connect(_on_connection)

## Acrescenta o controle às ações (chamado por Game.setup_input depois das teclas, inclusive ao remapear).
static func bind_actions() -> void:
	if not InputMap.has_action("map"):
		InputMap.add_action("map", 0.5)
	InputMap.action_erase_events("map")
	for act in BUTTONS:
		for b in BUTTONS[act]:
			var ev := InputEventJoypadButton.new()
			ev.device = -1
			ev.button_index = b
			InputMap.action_add_event(act, ev)
	for act in AXES:
		var em := InputEventJoypadMotion.new()
		em.device = -1
		em.axis = AXES[act][0]
		em.axis_value = AXES[act][1]
		InputMap.action_add_event(act, em)
	for act in DEADZONES:
		InputMap.action_set_deadzone(act, DEADZONES[act])
	# menus: o motor já traz direcional, A e B; garante mesmo assim (o analógico entra por menu_event, um passo por vez)
	for pair in [["ui_up", JOY_BUTTON_DPAD_UP], ["ui_down", JOY_BUTTON_DPAD_DOWN], ["ui_left", JOY_BUTTON_DPAD_LEFT], ["ui_right", JOY_BUTTON_DPAD_RIGHT],
			["ui_accept", JOY_BUTTON_A], ["ui_cancel", JOY_BUTTON_B]]:
		var ev2 := InputEventJoypadButton.new()
		ev2.device = -1
		ev2.button_index = pair[1]
		if not InputMap.action_has_event(pair[0], ev2):
			InputMap.action_add_event(pair[0], ev2)

static func label(action: String) -> String:
	if NAMES_COMMON.has(action):
		return NAMES_COMMON[action]
	return str(NAMES[family].get(action, "?"))

static func is_pad_event(event: InputEvent) -> bool:
	return event is InputEventJoypadButton or event is InputEventJoypadMotion

static func family_of(joy_name: String) -> String:
	var n := joy_name.to_lower()
	for w in ["nintendo", "switch", "joy-con", "joycon"]:
		if n.find(w) >= 0:
			return "nintendo"
	for w2 in ["playstation", "dualshock", "dualsense", "sony", "ps3", "ps4", "ps5", "054c"]:
		if n.find(w2) >= 0:
			return "ps"
	return "xbox"

func _set_active(on: bool, device := 0) -> void:
	var fam := family_of(Input.get_joy_name(device)) if on else family
	if on == active and fam == family:
		return
	active = on
	family = fam
	device_changed.emit()

func _input(event: InputEvent) -> void:
	if event is InputEventJoypadButton:
		if event.pressed:
			_set_active(true, event.device)
		if DPAD.has(event.button_index):
			_held[DPAD[event.button_index]] = event.pressed
	elif event is InputEventJoypadMotion:
		if absf(event.axis_value) > 0.5:
			_set_active(true, event.device)
		_track_stick(event)
	elif event is InputEventKey or event is InputEventMouseButton or event is InputEventScreenTouch:
		if event.pressed:
			_set_active(false)

func _on_connection(_device: int, connected: bool) -> void:
	if connected or not active or not Input.get_connected_joypads().is_empty():
		return
	_held.clear(); _stick = Vector2.ZERO; _dir = ""
	# o controle caiu no meio do jogo: volta às dicas do teclado/toque e pausa
	_set_active(false)
	var main := get_parent()
	if Game.in_game and main != null and main.get("ui") != null and not main.ui.has_screen() and not main.ui.is_modal():
		main.ui.open_pause()

# =============================================================== MENUS: analógico e repetição
var _stick := Vector2.ZERO
var _dir := ""              # "ui_up", "ui_down"... passo atual do analógico
const DPAD := {JOY_BUTTON_DPAD_UP: "ui_up", JOY_BUTTON_DPAD_DOWN: "ui_down", JOY_BUTTON_DPAD_LEFT: "ui_left", JOY_BUTTON_DPAD_RIGHT: "ui_right"}
var _held := {}             # direções do direcional apertadas agora
var _hold := ""             # direção segurada (analógico ou direcional) que repete
var _hold_t := 0.0

func _track_stick(event: InputEventJoypadMotion) -> void:
	if event.axis == JOY_AXIS_LEFT_X:
		_stick.x = event.axis_value
	elif event.axis == JOY_AXIS_LEFT_Y:
		_stick.y = event.axis_value
	else:
		return
	var m: float = maxf(absf(_stick.x), absf(_stick.y))
	if _dir != "" and m < STICK_OFF:
		_dir = ""
	elif m >= STICK_ON:
		var d := ("ui_right" if _stick.x > 0.0 else "ui_left") if absf(_stick.x) > absf(_stick.y) else ("ui_down" if _stick.y > 0.0 else "ui_up")
		if d != _dir:
			_dir = d
			_nav(d)

func _menu() -> MenuScreen:
	var main := get_parent()
	return main.ui._top() if main != null and main.get("ui") != null else null

func _nav(action: String) -> void:
	var s := _menu()
	if s != null and s.active and s.visible and s.key_capture == "":
		s.nav(action)

func _process(delta: float) -> void:
	var want := _dir
	if want == "":
		for d in _held:
			if _held[d]:
				want = d
				break
	if want == "" or _menu() == null:
		_hold = ""
		return
	if want != _hold:
		_hold = want
		_hold_t = REPEAT_FIRST
		return
	_hold_t -= delta
	if _hold_t <= 0.0:
		_hold_t = REPEAT_NEXT
		_nav(want)
