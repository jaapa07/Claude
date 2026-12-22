extends CanvasLayer
class_name TouchControls
## Controles de toque para celular (iPhone/Android pelo navegador).
## Analógico virtual à esquerda (aparece onde o polegar toca) e botões à direita que acionam as mesmas ações do teclado.

const RADIUS := 26.0
const DEAD := 0.18

var main: Node
var _stick_idx := -1
var _stick_center := Vector2.ZERO
var _base: Sprite2D
var _knob: Sprite2D
var _buttons: Array = []
var _root: Node2D
var enabled := false
static var active := false
static var instance: TouchControls

## [ícone, nome, o que faz] — legenda mostrada na primeira partida e pelo menu de pausa
const LEGEND := [
	[-1, "Polegar esquerdo", "arraste para andar"],
	[0, "Espada", "atacar (segure: golpe forte)"],
	[1, "Escudo", "defender (segure)"],
	[2, "Setas", "esquivar"],
	[3, "E", "falar, abrir, pegar"],
	[5, "Selo", "mirar e lançar (capturar)"],
	[4, "Estrela", "habilidade da criatura"],
	[6, "Troca", "trocar de criatura"],
	[8, "Tônico", "curar"],
	[-2, "Ecos", "poder dos guardiões (depois do 1º)"],
	[7, "Menu", "pausa, equipe, mapa, salvar"],
]
var _legend: Control
var _legend_layer: CanvasLayer
var _nav: Node2D
const NAV_SCALE := 1.3
var _nav_btns: Array = []
var _resume_t := 0.0
## Navegação de menus pelo toque (título, saves, pausa, diálogos): [coluna em touch_nav.png, ação, centro]
const NAV := [
	[0, "ui_up", Vector2(26, 184)],
	[1, "ui_down", Vector2(26, 228)],
	[2, "ui_accept", Vector2(454, 228)],
	[3, "ui_cancel", Vector2(454, 184)],
]

# [ícone (coluna em touch_buttons.png), ação, centro (x, y) na tela 480x270, escala]
const LAYOUT := [
	[0, "attack", Vector2(440, 228), 1.25],
	[2, "dodge", Vector2(404, 248), 1.0],
	[1, "guard", Vector2(452, 192), 1.0],
	[3, "interact", Vector2(406, 212), 1.0],
	[4, "skill", Vector2(368, 240), 1.0],
	[5, "capture", Vector2(372, 206), 1.0],
	[6, "swap", Vector2(426, 84), 0.85],
	[8, "consumable", Vector2(396, 84), 0.85],
	[7, "pause", Vector2(456, 84), 0.85],
	[-1, "eco1", Vector2(380, 168), 0.95],     # sem coluna fixa: mostram o ícone do Eco equipado
	[-1, "eco2", Vector2(416, 172), 0.95],
]
const ECOS := {"eco1": 0, "eco2": 1}           # ação -> espaço de Eco

func _ready() -> void:
	instance = self
	layer = 9
	process_mode = Node.PROCESS_MODE_ALWAYS
	_root = Node2D.new()
	add_child(_root)
	_base = Sprite2D.new()
	_base.texture = _empty_button()
	_base.scale = Vector2(2, 2)
	_base.modulate = Color(1, 1, 1, 0.55)
	_base.visible = false
	_root.add_child(_base)
	_knob = Sprite2D.new()
	_knob.texture = Art.sprite_tex("touch_knob")
	_knob.scale = Vector2(1.5, 1.5)
	_knob.modulate = Color(1, 1, 1, 0.85)
	_knob.visible = false
	_root.add_child(_knob)
	for b in LAYOUT:
		var t := TouchScreenButton.new()
		if ECOS.has(b[1]):
			t.texture_normal = _empty_button()
			var ic := Sprite2D.new()
			ic.position = Vector2(14, 14)
			ic.scale = Vector2(1.6, 1.6)
			t.add_child(ic)
			t.visible = false
		else:
			t.texture_normal = Art.region("touch_buttons", int(b[0]) * 28, 0, 28, 28)
		t.action = b[1]
		t.scale = Vector2.ONE * float(b[3])
		t.position = b[2] - Vector2(14, 14) * float(b[3])
		t.modulate = Color(1, 1, 1, 0.8)
		t.passby_press = false
		var shape := CircleShape2D.new()
		shape.radius = 15.0
		t.shape = shape
		t.shape_centered = true
		_root.add_child(t)
		_buttons.append(t)
	_nav = Node2D.new()
	var nav_layer := CanvasLayer.new()
	nav_layer.layer = 90          # acima de todos os menus e diálogos
	nav_layer.process_mode = Node.PROCESS_MODE_ALWAYS
	add_child(nav_layer)
	nav_layer.add_child(_nav)
	for nb in NAV:
		var t2 := TouchScreenButton.new()
		t2.texture_normal = Art.region("touch_nav", int(nb[0]) * 28, 0, 28, 28)
		t2.action = nb[1]
		t2.scale = Vector2(NAV_SCALE, NAV_SCALE)
		t2.position = nb[2] - Vector2(14, 14) * NAV_SCALE
		t2.modulate = Color(1, 1, 1, 0.9)
		var sh2 := CircleShape2D.new()
		sh2.radius = 15.0
		t2.shape = sh2
		t2.shape_centered = true
		_nav.add_child(t2)
		_nav_btns.append(t2)
	_nav.visible = false
	apply_prefs()
	Game.prefs_changed.connect(apply_prefs)
	if DisplayServer.is_touchscreen_available() or OS.has_feature("web_ios") or OS.has_feature("web_android"):
		_enable()
	_root.visible = enabled

## No toque, o clique de mouse emulado não pode atacar/defender nem mirar
func _enable() -> void:
	enabled = true
	active = true
	for act in ["attack", "guard"]:
		for ev in InputMap.action_get_events(act):
			if ev is InputEventMouseButton:
				InputMap.action_erase_event(act, ev)

## Tamanho e opacidade dos botões e lado das setas de menu (tela Opções).
func apply_prefs() -> void:
	var sz: float = float(Game.pref("toque_tamanho"))
	var alfa: float = float(Game.pref("toque_alfa"))
	for i in _buttons.size():
		var b: Array = LAYOUT[i]
		var sc: float = float(b[3]) * sz
		var t: TouchScreenButton = _buttons[i]
		t.scale = Vector2.ONE * sc
		t.position = b[2] - Vector2(14, 14) * sc
		t.modulate = Color(1, 1, 1, alfa)
	_place_nav(false)

## Centro do botão de navegação k (0 cima, 1 baixo, 2 OK, 3 Voltar) conforme o lado escolhido.
## Nas falas (só o OK aparece) o OK fica sempre à direita, longe do retrato.
static func nav_pos(k: int, only_ok := false) -> Vector2:
	var side := str(Game.pref("setas_lado"))
	if only_ok and k == 2:
		return NAV[2][2]
	match side:
		"direita":
			return [Vector2(454, 96), Vector2(454, 140), Vector2(454, 228), Vector2(454, 184)][k]
		"esquerda":
			return [Vector2(26, 96), Vector2(26, 140), Vector2(26, 228), Vector2(26, 184)][k]
	return NAV[k][2]

## Botões de Eco: só existem com um Eco no espaço; escurecem na recarga ou sem vigor.
func _update_ecos() -> void:
	for i in LAYOUT.size():
		if not ECOS.has(LAYOUT[i][1]):
			continue
		var slot: int = ECOS[LAYOUT[i][1]]
		var id: String = Game.eco_slots[slot]
		var t: TouchScreenButton = _buttons[i]
		t.visible = id != ""
		if id == "" or main.world == null or main.world.player == null:
			continue
		var p: Node = main.world.player
		var ic: Sprite2D = t.get_child(0)
		ic.texture = UIKit.mini_tex(int(Hud.ECO_ICON.get(id, UIKit.MI_ECO)))
		var pronto: bool = p.eco_cd[slot] <= 0.0 and p.energy >= float(Data.skills.get(id, {}).get("custo", 0))
		ic.modulate = Color.WHITE if pronto else Color(0.4, 0.4, 0.5)

var _nav_only_ok := false
func _place_nav(only_ok: bool) -> void:
	_nav_only_ok = only_ok
	var alfa: float = clamp(float(Game.pref("toque_alfa")) + 0.1, 0.4, 1.0)
	for k in _nav_btns.size():
		_nav_btns[k].position = nav_pos(k, only_ok) - Vector2(14, 14) * NAV_SCALE
		_nav_btns[k].modulate = Color(1, 1, 1, alfa)

func _empty_button() -> Texture2D:
	# a moldura do botão sem ícone: recorta a borda de um botão e cobre o ícone com o miolo
	var img := Art.sprite_tex("touch_buttons").get_image().get_region(Rect2i(7 * 28, 0, 28, 28))
	var fill := img.get_pixel(5, 14)
	for y in range(5, 23):
		for x in range(5, 23):
			img.set_pixel(x, y, fill)
	return ImageTexture.create_from_image(img)

func show_legend() -> void:
	if _legend != null:
		return
	_legend = Control.new()
	_legend.size = Vector2(480, 270)
	_legend.mouse_filter = Control.MOUSE_FILTER_STOP
	var bg := ColorRect.new()
	bg.color = Color(0.04, 0.03, 0.08, 0.88)
	bg.size = Vector2(480, 270)
	_legend.add_child(bg)
	var panel := UIKit.panel(Vector2(40, 8), Vector2(400, 254))
	panel.position = Vector2(40, 8)
	panel.size = Vector2(400, 254)
	_legend.add_child(panel)
	var title := Fonts.label("Botões do toque", 8, Color(1, 0.85, 0.45))
	title.position = Vector2(14, 8)
	panel.add_child(title)
	for i in LEGEND.size():
		var row: Array = LEGEND[i]
		var y := 23.0 + i * 18.6
		if int(row[0]) >= 0:
			var ic := Sprite2D.new()
			ic.texture = Art.region("touch_buttons", int(row[0]) * 28, 0, 28, 28)
			ic.scale = Vector2(0.65, 0.65)
			ic.position = Vector2(26, y + 8)
			panel.add_child(ic)
		elif int(row[0]) == -2:
			var ie := Sprite2D.new()
			ie.texture = UIKit.mini_tex(int(Hud.ECO_ICON["raiz_viva"]))
			ie.position = Vector2(26, y + 8)
			panel.add_child(ie)
		else:
			var kn := Sprite2D.new()
			kn.texture = Art.sprite_tex("touch_knob")
			kn.position = Vector2(26, y + 8)
			panel.add_child(kn)
		var l := Fonts.label("%s: %s" % [row[1], row[2]], 7, Color(0.92, 0.95, 1.0))
		l.position = Vector2(46, y + 4)
		l.size = Vector2(344, 10)
		panel.add_child(l)
	var foot := Fonts.label("Toque para continuar  (Menu > Botões do toque)", 7, Color(0.7, 1.0, 0.75))
	foot.position = Vector2(14, 230)
	panel.add_child(foot)
	_release_all()
	_root.visible = false
	_legend_layer = CanvasLayer.new()
	_legend_layer.layer = 60
	_legend_layer.process_mode = Node.PROCESS_MODE_ALWAYS
	add_child(_legend_layer)
	_legend_layer.add_child(_legend)
	get_tree().paused = true

func _close_legend() -> void:
	if _legend == null:
		return
	_legend_layer.queue_free()
	_legend = null
	get_tree().paused = main != null and (main.ui.has_screen() or main.ui.is_modal())
	Game.set_flag("viu_legenda_toque")

func _process(_delta: float) -> void:
	if _legend != null:
		return
	if enabled and not Pad.active and main != null and Game.in_game and not Game.has_flag("viu_legenda_toque") and not main.ui.has_screen() and not main.ui.is_modal() and Game.play_time > 1.0:
		show_legend()
		return
	var hide: bool = main == null or not Game.in_game or main.ui.has_screen() or main.ui.is_modal()
	_nav.visible = enabled and not Pad.active and _legend == null and main != null and (not Game.in_game or main.ui.has_screen() or main.ui.is_modal())
	# em falas (diálogo sem menu aberto) só o OK aparece: setas e Voltar atrapalham a leitura
	var only_ok: bool = main != null and Game.in_game and main.ui.is_modal() and not main.ui.has_screen()
	for b in _nav_btns:
		b.visible = (not only_ok) or b.action == "ui_accept"
	if only_ok != _nav_only_ok:
		_place_nav(only_ok)
	var was: bool = _root.visible
	# depois de fechar uma fala/menu, os botões de jogo voltam só após um instante:
	# toques a mais no OK (que fica sobre a Espada) não viram golpes
	if hide:
		_resume_t = 0.35
	elif _resume_t > 0.0:
		_resume_t -= _delta
		hide = true
	# com o controle na mão os botões somem da tela; voltam no primeiro toque
	if Pad.active:
		if was and _stick_idx != -1:
			_release_stick()
		_root.visible = false
		return
	_root.visible = enabled and not hide
	if _root.visible:
		_update_ecos()
	if hide and was:
		_release_all()

func _input(event: InputEvent) -> void:
	if _legend != null:
		if (event is InputEventScreenTouch and not event.pressed) or (event is InputEventKey and event.pressed) or (event is InputEventJoypadButton and event.pressed) or (event is InputEventMouseButton and not event.pressed):
			_close_legend()
		get_viewport().set_input_as_handled()
		return
	if event is InputEventScreenTouch and not enabled:
		_enable()
	# o clique emulado de um toque nas setas não pode também clicar no menu/diálogo por trás
	if _nav != null and _nav.visible and event is InputEventMouseButton:
		for k in NAV.size():
			var nb: Array = NAV[k]
			if k < _nav_btns.size() and not _nav_btns[k].visible:
				continue
			if event.position.distance_to(nav_pos(k, _nav_only_ok)) <= 15.0 * NAV_SCALE + 2.0:
				get_viewport().set_input_as_handled()
				return
	if enabled and _root.visible and event is InputEventMouseButton:
		get_viewport().set_input_as_handled()     # clique emulado do toque não mira nem ataca
		return
	if not _root.visible:
		return
	if event is InputEventScreenTouch:
		_tap_check(event)
		var in_zone: bool = event.position.x < 240.0 and event.position.y > 70.0
		if event.pressed and in_zone:
			# assume o analógico mesmo que um toque anterior tenha se perdido (iOS cancela toques sem avisar)
			_release_stick()
			_stick_idx = event.index
			_stick_center = event.position
			_last_drag_ms = Time.get_ticks_msec()
			_base.position = _stick_center
			_knob.position = _stick_center
			_base.visible = true
			_knob.visible = true
			_alive[event.index] = true
			get_viewport().set_input_as_handled()
		elif event.pressed:
			_alive[event.index] = true
		elif not event.pressed:
			_alive.erase(event.index)
			if event.index == _stick_idx:
				_release_stick()
				get_viewport().set_input_as_handled()
	elif event is InputEventScreenDrag:
		_alive[event.index] = true
		if event.index == _stick_idx:
			_last_drag_ms = Time.get_ticks_msec()
			var v: Vector2 = event.position - _stick_center
			if v.length() > RADIUS:
				# o centro acompanha o dedo: nunca "trava" no limite
				_stick_center = event.position - v.normalized() * RADIUS
				_base.position = _stick_center
				v = v.normalized() * RADIUS
			_knob.position = _stick_center + v
			_apply(v / RADIUS)
			get_viewport().set_input_as_handled()

var _alive := {}
var _press := {}      # índice -> [posição, tempo] para reconhecer toques rápidos (tocar num objeto)

func _is_tap_on_button(pos: Vector2) -> bool:
	for i in LAYOUT.size():
		var b: Array = LAYOUT[i]
		if _buttons[i].visible and pos.distance_to(b[2]) <= 16.0 * float(b[3]) * float(Game.pref("toque_tamanho")):
			return true
	return false

func _tap_check(event: InputEventScreenTouch) -> void:
	if event.pressed:
		_press[event.index] = [event.position, Time.get_ticks_msec()]
		return
	if not _press.has(event.index):
		return
	var pr: Array = _press[event.index]
	_press.erase(event.index)
	if event.position.distance_to(pr[0]) < 10.0 and Time.get_ticks_msec() - int(pr[1]) < 300 and not _is_tap_on_button(event.position):
		if main != null and main.world != null:
			main.world.tap_world(event.position)
var _last_drag_ms := 0

func _touching(idx: int) -> bool:
	return _alive.has(idx)

func _notification(what: int) -> void:
	if what == NOTIFICATION_APPLICATION_FOCUS_OUT or what == NOTIFICATION_WM_WINDOW_FOCUS_OUT:
		_release_all()

## Solta tudo (perda de foco, menu, legenda): nenhuma ação fica presa.
func _release_all() -> void:
	_release_stick()
	_alive.clear()
	for b in LAYOUT:
		if Input.is_action_pressed(b[1]):
			Input.action_release(b[1])

func _apply(v: Vector2) -> void:
	for a in ["move_left", "move_right", "move_up", "move_down"]:
		Input.action_release(a)
	if v.length() < DEAD:
		return
	if v.x > 0.05: Input.action_press("move_right", v.x)
	elif v.x < -0.05: Input.action_press("move_left", -v.x)
	if v.y > 0.05: Input.action_press("move_down", v.y)
	elif v.y < -0.05: Input.action_press("move_up", -v.y)

func _release_stick() -> void:
	_stick_idx = -1
	_base.visible = false
	_knob.visible = false
	_apply(Vector2.ZERO)
