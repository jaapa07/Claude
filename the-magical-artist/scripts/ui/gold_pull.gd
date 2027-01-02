class_name GoldPull
extends Control
## O Ouro puxa a segunda de dentro da primeira (O Ouro copia, capítulo 18): segurar a coisa, arrastar até o lugar e soltar. O fio de ouro estica entre as duas e só arrebenta longe.
## Dedo ou mouse; no teclado e no controle, as direções levam a cópia e o ataque solta.
signal pronto
var _de: Node3D
var _copia: Node3D
var _ate: Vector3
var _quem := -2
var _fim := false
var _t := 0.0
var _auto := 0.0
var _volta := 1.0
var _pede: Label

func _init(de: Node3D, copia: Node3D, ate: Vector3, texto: String) -> void:
	_de = de; _copia = copia; _ate = ate; UiKit.cheio(self); mouse_filter = Control.MOUSE_FILTER_STOP; _pede = UiKit.rotulo(texto, 28, UiKit.PAPEL, "interface", 10); add_child(_pede); copia.global_position = de.global_position
func _cam() -> Camera3D: return get_viewport().get_camera_3d()
func _tela(p: Vector3) -> Vector2: return _cam().unproject_position(p)
func _input(e: InputEvent) -> void:
	if _fim: return
	if e is InputEventScreenTouch:
		if e.pressed: _pega(e.index, e.position)
		elif e.index == _quem: _solta()
	elif e is InputEventScreenDrag and e.index == _quem: _leva(e.position)
	elif e is InputEventMouseButton and e.button_index == MOUSE_BUTTON_LEFT and e.device != InputEvent.DEVICE_ID_EMULATION:
		if e.pressed: _pega(-1, e.position)
		elif _quem == -1: _solta()
	elif e is InputEventMouseMotion and _quem == -1 and e.device != InputEvent.DEVICE_ID_EMULATION: _leva(e.position)
	else: return
	get_viewport().set_input_as_handled()
func _pega(i: int, p: Vector2) -> void: if _quem == -2 and p.distance_to(_tela(_copia.global_position)) < size.y * 0.17: _quem = i; Sound.toca("puxa_ar", -4.0, 1.3); _leva(p)
func _leva(p: Vector2) -> void:
	var c := _cam(); var q: Variant = Plane(c.global_basis.z, _ate).intersects_ray(c.project_ray_origin(p), c.project_ray_normal(p)); if q != null: _copia.global_position = q
func _solta() -> void:
	_quem = -2; if _tela(_copia.global_position).distance_to(_tela(_ate)) < size.y * 0.11: _fim = true; _pede.visible = false; Sound.toca("estoura", -4.0, 1.4); Sound.toca("nota", -4.0, 1.5); var tw := create_tween(); tw.tween_property(_copia, "global_position", _ate, 0.2); tw.tween_callback(pronto.emit)
func _process(dt: float) -> void:
	_t += dt; queue_redraw(); _pede.position = Vector2((size.x - _pede.get_minimum_size().x) * 0.5, size.y * 0.86); if _fim: return
	if Game.auto or Game.hud.pressa or Game.pedido("robo") and not Game.pedido("maluco") and not Game.pedido("criterios") or _t > 60.0:
		_auto = minf(_auto + dt / 1.2, 1.0); _copia.global_position = _de.global_position.lerp(_ate, smoothstep(0.0, 1.0, _auto)); if _auto >= 1.0: _solta()
		return
	var q := Game.direcao(); if _quem == -2 and q.length() > 0.3: _copia.global_position += (_cam().global_basis.x * q.x - _cam().global_basis.y * q.y) * dt * 1.3; _volta = 1.5
	elif _quem == -2:
		if Input.is_action_just_pressed("atacar"): _solta()
		_volta -= dt; if _volta <= 0.0 and not _fim: _copia.global_position = _copia.global_position.lerp(_de.global_position, minf(dt * 5.0, 1.0))      # solta fora do lugar: volta para dentro da primeira
func _draw() -> void:
	if _fim: return
	var a := _tela(_de.global_position); var b := _tela(_copia.global_position); var c := _tela(_ate); var l := a.distance_to(b); var r := size.y * (0.075 + 0.006 * sin(_t * 4.0))
	for i in 20: if i % 2 == 0: draw_arc(c, r, TAU * i / 20.0 + _t * 0.4, TAU * (i + 1) / 20.0 + _t * 0.4, 5, Color(1.0, 0.85, 0.35, 0.9), 5.0, true)
	if l < 14.0: draw_arc(a, r * 1.2, 0, TAU, 40, Color(1.0, 0.85, 0.35, 0.35 + 0.25 * sin(_t * 4.0)), 6.0, true); return
	var n := (b - a).normalized().orthogonal(); var larg := clampf(900.0 / l, 2.0, 16.0)
	for k: float in [-1.0, 0.0, 1.0]:
		var p := PackedVector2Array(); for i in 21: var u := i / 20.0; p.append(a.lerp(b, u) + n * (k * larg * (1.0 - 0.7 * sin(u * PI)) + 3.0 * sin(u * 14.0 + _t * 9.0 + k)))
		draw_polyline(p, Color(1.0, 0.80, 0.25, 0.85), 4.0, true)
