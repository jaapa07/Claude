class_name FreeStroke
extends Control
## O traço livre (capítulo 18): a tela inteira é papel e qualquer desenho serve, porque não existia antes. Dedo ou mouse; no teclado e no controle, as direções movem o pincel enquanto o ataque está apertado.
signal pronto
const MINIMO := 0.55                            # comprimento, em alturas de tela
var pontos := PackedVector2Array()
var _quem := -2
var _p := Vector2.ZERO
var _fim := false
var _som := 0.0
var _auto := 0.0

func _init() -> void: UiKit.cheio(self); mouse_filter = Control.MOUSE_FILTER_STOP
func _ready() -> void: _p = size * Vector2(0.42, 0.5)
func _input(e: InputEvent) -> void:
	if _fim: return
	if e is InputEventScreenTouch:
		if e.pressed and _quem == -2: _comeca(e.index, e.position)
		elif not e.pressed and e.index == _quem: _solta()
	elif e is InputEventScreenDrag and e.index == _quem: _vai(e.position)
	elif e is InputEventMouseButton and e.button_index == MOUSE_BUTTON_LEFT and e.device != InputEvent.DEVICE_ID_EMULATION:
		if e.pressed: _comeca(-1, e.position)
		elif _quem == -1: _solta()
	elif e is InputEventMouseMotion and _quem == -1 and e.device != InputEvent.DEVICE_ID_EMULATION: _vai(e.position)
	if e is InputEventScreenTouch or e is InputEventScreenDrag or e is InputEventMouse: get_viewport().set_input_as_handled()
func _comeca(i: int, q: Vector2) -> void:
	_quem = i; if not pontos.is_empty(): pontos.append(Vector2.INF)
	_p = q; pontos.append(q); Sound.toca("pena", -4.0)
func _vai(q: Vector2) -> void:
	if q.distance_to(_p) < 5.0: return
	_p = q; pontos.append(q); if _som <= 0.0: _som = 0.16; Sound.toca("traco", -10.0, randf_range(0.9, 1.2))
	queue_redraw()
func comprimento() -> float:
	var s := 0.0
	for i in range(1, pontos.size()): if pontos[i] != Vector2.INF and pontos[i - 1] != Vector2.INF: s += pontos[i].distance_to(pontos[i - 1])
	return s / maxf(size.y, 1.0)
func _solta() -> void: _quem = -2; if comprimento() >= MINIMO: _fim = true; pronto.emit()
func _process(dt: float) -> void:
	_som -= dt; if _fim: return
	if Game.auto or Game.pedido("robo"):
		_auto += dt; var u := _auto / 1.2; if _quem == -2: _comeca(-3, size * Vector2(0.3, 0.55))
		_vai(size * Vector2(0.3 + 0.36 * u, 0.55 - 0.22 * sin(u * 7.0) * (1.0 - 0.3 * u))); if u >= 1.0: _solta()
		return
	var tecla := Input.is_key_pressed(KEY_J) or Input.is_joy_button_pressed(0, JOY_BUTTON_X)                    # sem mouse nem dedo
	if tecla and _quem == -2: _comeca(-4, _p)
	elif not tecla and _quem == -4: _solta()
	if _quem == -4: _vai((_p + Game.direcao() * size.y * 0.9 * dt).clamp(Vector2.ZERO, size))
func _draw() -> void:
	for larg: Array in [[30.0, Color(0.04, 0.10, 0.45, 0.85)], [18.0, Color("2f7bff")], [7.0, Color("fff2c0")]]:
		var t := PackedVector2Array()
		for q in pontos + PackedVector2Array([Vector2.INF]):
			if q != Vector2.INF: t.append(q); continue
			if t.size() > 1: draw_polyline(t, larg[1], larg[0], true); draw_circle(t[0], larg[0] * 0.5, larg[1]); draw_circle(t[-1], larg[0] * 0.5, larg[1])
			t = PackedVector2Array()
## O desenho em medidas de folha: de -1 a 1, com y para cima.
func na_folha() -> PackedVector2Array:
	var a := Vector2.INF; var b := -Vector2.INF
	for q in pontos: if q != Vector2.INF: a = a.min(q); b = b.max(q)
	var k := 2.0 / maxf(maxf(b.x - a.x, b.y - a.y), 1.0); var r := PackedVector2Array(); for q in pontos: r.append(Vector2.INF if q == Vector2.INF else (q - (a + b) * 0.5) * Vector2(k, -k))
	return r
