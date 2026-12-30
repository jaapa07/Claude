class_name RidePen
extends Control
## O dedo durante a cavalgada (capítulo 6). Quando a corrida pede um traço, ele vira o pincel; no resto do tempo, um toque fora dos botões é "agora!".

static var viva: RidePen                       # a corrida que está pedindo a mão (o robô olha aqui)
var pede := false                              # há um traço para fazer
var guia := Vector3.INF                        # onde um bom traço passaria agora, no mundo (robô)
var ponto := Vector2.INF                       # onde o dedo está, na tela; INF = fora
var agora := false                             # tocou fora dos botões (a corrida lê e apaga)
var _dedo := -2

func _init() -> void: UiKit.cheio(self); mouse_filter = Control.MOUSE_FILTER_IGNORE; viva = self
func _exit_tree() -> void: if viva == self: viva = null
func _notification(o_que: int) -> void: if o_que == NOTIFICATION_APPLICATION_FOCUS_OUT or o_que == NOTIFICATION_WM_WINDOW_FOCUS_OUT: _larga()

func _larga() -> void: _dedo = -2; ponto = Vector2.INF
func guia_tela() -> Vector2: return Game.cam.cam.unproject_position(guia) if guia != Vector3.INF else size * 0.5

func _input(e: InputEvent) -> void:
	if get_tree().paused or Game.menu: return
	if e is InputEventScreenTouch:
		if e.pressed:
			if pede and _dedo == -2: _dedo = e.index; ponto = e.position; get_viewport().set_input_as_handled()
			elif not pede and not _num_botao(e.position): agora = true; get_viewport().set_input_as_handled()
		elif e.index == _dedo: _larga(); get_viewport().set_input_as_handled()
	elif e is InputEventScreenDrag:
		if pede and _dedo == -2: _dedo = e.index                                         # o polegar já estava na tela quando o vão chegou
		if e.index == _dedo: ponto = e.position; get_viewport().set_input_as_handled()
	elif e is InputEventMouseButton and e.button_index == MOUSE_BUTTON_LEFT and e.device != InputEvent.DEVICE_ID_EMULATION:
		if e.pressed and pede: _dedo = -1; ponto = e.position; get_viewport().set_input_as_handled()
		elif not e.pressed and _dedo == -1: _larga()
	elif e is InputEventMouseMotion and _dedo == -1 and e.device != InputEvent.DEVICE_ID_EMULATION: ponto = e.position

func _num_botao(p: Vector2) -> bool:
	var t := Game.hud.toque
	for a: String in t._bot: if ((p - (t._bot[a].c as Vector2)).length() / float(t._bot[a].r)) < 1.35: return true
	return false
