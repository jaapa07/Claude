class_name LogLine
extends Control
## Uma linha do diário de bordo, apagada pela água (capítulo 14). O dedo corre por cima dela e a letra volta em azul; `u` diz quanto já voltou, e a cena acontece nesse compasso.
## Dedo ou mouse na linha; no teclado e no controle, segurar para a direita ou o ataque.
signal pronto
const PRESSA := 0.30                            # quanto da linha volta por segundo, no máximo: a cena precisa caber no gesto
var u := 0.0
var _alvo := 0.0
var _quem := -2
var _faixa := Rect2()
var _corta := Control.new()
var _velha: Label
var _nova: Label
var _pede: Label
var _t := 0.0
var _som := 0.0
var _fim := false

func _init(texto: String) -> void:
	UiKit.cheio(self); mouse_filter = Control.MOUSE_FILTER_STOP; modulate.a = 0.0
	_velha = UiKit.rotulo(texto, 46, Color(0.20, 0.17, 0.34, 0.20), "titulo"); _nova = UiKit.rotulo(texto, 46, Color("1f4fd8"), "titulo"); add_child(_velha); add_child(_corta); _corta.clip_contents = true; _corta.mouse_filter = Control.MOUSE_FILTER_IGNORE; _corta.add_child(_nova)
	_pede = UiKit.rotulo("Passe o dedo por cima da linha" if Game.toque else "Segure para a direita", 28, UiKit.PAPEL, "interface", 10); add_child(_pede)
func _ready() -> void:
	resized.connect(_poe); _poe(); create_tween().tween_property(self, "modulate:a", 1.0, 0.4)
func _poe() -> void:
	var w := _velha.get_minimum_size(); var k := minf((size.x - 260.0) / maxf(w.x, 1.0), 1.25); _faixa = Rect2((size.x - w.x * k) * 0.5, size.y * 0.80 - w.y * k * 0.5, w.x * k, w.y * k)
	for l: Label in [_velha, _nova]: l.scale = Vector2.ONE * k
	_velha.position = _faixa.position; _corta.position = _faixa.position; _pede.position = Vector2((size.x - _pede.get_minimum_size().x) * 0.5, _faixa.position.y - 76.0); queue_redraw()

func _input(e: InputEvent) -> void:
	if _fim: return
	if e is InputEventScreenTouch:
		if e.pressed and _quem == -2: _pega(e.index, e.position)
		elif not e.pressed and e.index == _quem: _quem = -2; _alvo = u
	elif e is InputEventScreenDrag and e.index == _quem: _vai(e.position)
	elif e is InputEventMouseButton and e.button_index == MOUSE_BUTTON_LEFT and e.device != InputEvent.DEVICE_ID_EMULATION:
		if e.pressed and _quem == -2: _pega(-1, e.position)
		elif not e.pressed and _quem == -1: _quem = -2; _alvo = u
	elif e is InputEventMouseMotion and _quem == -1 and e.device != InputEvent.DEVICE_ID_EMULATION: _vai(e.position)
	else: return
	get_viewport().set_input_as_handled()
## "Pular" continua funcionando: só o que cai na metade de baixo da tela é da linha.
func _pega(i: int, p: Vector2) -> void: if p.y > size.y * 0.55: _quem = i; _vai(p)
func _vai(p: Vector2) -> void: var q := (p.x - _faixa.position.x) / _faixa.size.x; _alvo = clampf(q, _alvo, minf(u + 0.34, 1.0))      # quem salta o meio não escreve: a letra só volta por onde o dedo passou

func _process(dt: float) -> void:
	_t += dt; _som -= dt; queue_redraw(); if _fim: return
	if Game.auto or Game.hud.pressa or Game.pedido("robo") and not Game.pedido("maluco") and not Game.pedido("criterios"): _alvo = 1.0
	elif Game.direcao().x > 0.4 or Input.is_action_pressed("atacar"): _alvo = minf(u + 0.1, 1.0)
	var antes := u; u = move_toward(u, _alvo, dt * PRESSA * (6.0 if Game.hud.pressa else 1.0)); _corta.size = Vector2(_faixa.size.x * u, _faixa.size.y * 1.3)
	if u > antes and _som <= 0.0: _som = 0.15; Sound.toca("pena", -6.0, randf_range(0.92, 1.12))
	_pede.modulate.a = move_toward(_pede.modulate.a, 0.0 if u > 0.12 else 1.0, dt * 2.0)
	if u >= 0.995: _fim = true; u = 1.0; _corta.size.x = _faixa.size.x + 20.0; pronto.emit()

func some() -> void: var tw := create_tween(); tw.tween_property(self, "modulate:a", 0.0, 0.4); tw.tween_callback(queue_free)

func _draw() -> void:
	var r := _faixa.grow_individual(70, 26, 70, 26); var g := RandomNumberGenerator.new(); g.seed = 14; var p := PackedVector2Array(); var n := 26
	for i in n + 1: p.append(Vector2(lerpf(r.position.x, r.end.x, i / float(n)), r.position.y + g.randf_range(-5, 5)))
	for i in n + 1: p.append(Vector2(lerpf(r.end.x, r.position.x, i / float(n)), r.end.y + g.randf_range(-5, 5)))
	var s := PackedVector2Array(); for q in p: s.append(q + Vector2(6, 9))
	draw_colored_polygon(s, Color(0.03, 0.02, 0.10, 0.55)); draw_colored_polygon(p, Color("efe2c0"))
	for i in 5: UiKit.bola(self, Vector2(lerpf(r.position.x, r.end.x, g.randf_range(0.08, 0.94)), r.get_center().y + g.randf_range(-12, 12)), g.randf_range(30, 62), Color(0.45, 0.52, 0.66, 0.13))      # a água que entrou
	var y := _faixa.end.y + 3.0; draw_line(Vector2(_faixa.position.x, y), Vector2(_faixa.end.x, y), Color(0.25, 0.2, 0.4, 0.25), 2.0); draw_line(Vector2(_faixa.position.x, y), Vector2(_faixa.position.x + _faixa.size.x * u, y), Color("1f4fd8"), 4.0)
	if not _fim: var c := Vector2(_faixa.position.x + _faixa.size.x * u, _faixa.get_center().y); UiKit.bola(self, c, 30.0 + 5.0 * sin(_t * 5.0), Color(0.16, 0.42, 1.0, 0.35)); UiKit.bola(self, c, 13.0, Color("2f6bff"))
