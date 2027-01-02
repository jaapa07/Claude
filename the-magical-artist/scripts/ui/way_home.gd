class_name WayHome
extends Control
## A última página do livro que fugiu (capítulo 15): um barco, uma casa, e nada no meio. O jogador leva o barco pelo caminho que quiser, e o caminho vira o fim da história.
## Dedo ou mouse; no teclado e no controle, as direções levam o barco.
signal pronto
const MAX := 400
var pontos := PackedVector2Array()              # na folha, de 0 a 1
var frase := ""
var _folha := Rect2()
var _quem := -2
var _fim := false
var _t := 0.0
var _som := 0.0
var _pede: Label
var _texto: Label
var _comeco: Label
var _auto := 0.0
const BARCO := Vector2(0.12, 0.60)
const CASA := Vector2(0.88, 0.60)

func _init() -> void:
	UiKit.cheio(self); _comeco = UiKit.rotulo("Um barco pequeno saiu para ver o mar.", 34, Color("2a1f55"), "titulo"); mouse_filter = Control.MOUSE_FILTER_STOP; modulate.a = 0.0; pontos.append(BARCO)
	_pede = UiKit.rotulo("Leve o barco até a casa, pelo caminho que quiser", 28, UiKit.PAPEL, "interface", 10); add_child(_pede); add_child(_comeco); _texto = UiKit.rotulo("", 42, Color("1f4fd8"), "titulo"); _texto.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; _texto.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; add_child(_texto)
func _ready() -> void: resized.connect(_poe); _poe(); create_tween().tween_property(self, "modulate:a", 1.0, 0.5)
func _poe() -> void:
	_folha = Rect2(size * Vector2(0.17, 0.16), size * Vector2(0.66, 0.66)); _pede.position = Vector2((size.x - _pede.get_minimum_size().x) * 0.5, _folha.position.y - 62.0); _comeco.position = _folha.position + Vector2(40, 18); _texto.size = Vector2(_folha.size.x - 120.0, 110.0); _texto.position = Vector2(_folha.position.x + 60.0, _folha.end.y - 132.0); queue_redraw()
func _na(p: Vector2) -> Vector2: return _folha.position + p * _folha.size

func _input(e: InputEvent) -> void:
	if _fim: return
	if e is InputEventScreenTouch:
		if e.pressed and _quem == -2: _quem = e.index; _vai(e.position)
		elif not e.pressed and e.index == _quem: _quem = -2
	elif e is InputEventScreenDrag and e.index == _quem: _vai(e.position)
	elif e is InputEventMouseButton and e.button_index == MOUSE_BUTTON_LEFT and e.device != InputEvent.DEVICE_ID_EMULATION:
		if e.pressed and _quem == -2: _quem = -1; _vai(e.position)
		elif not e.pressed and _quem == -1: _quem = -2
	elif e is InputEventMouseMotion and _quem == -1 and e.device != InputEvent.DEVICE_ID_EMULATION: _vai(e.position)
	else: return
	get_viewport().set_input_as_handled()
## O barco só anda com o dedo perto dele: longe, quem aponta não leva nada.
func _vai(p: Vector2) -> void:
	var q := (p - _folha.position) / _folha.size; var ult := pontos[-1]; if ((q - ult) * Vector2(1.9, 1.0)).length() > 0.34: return
	_leva(q)
func _leva(q: Vector2) -> void:
	q = q.clamp(Vector2(0.05, 0.07), Vector2(0.95, 0.76)); var ult := pontos[-1]; if _fim or q.distance_to(ult) < 0.006: return
	var n := clampi(int(q.distance_to(ult) / 0.02), 1, 20)
	for i in n: if pontos.size() < MAX: pontos.append(ult.lerp(q, (i + 1.0) / n))
	if pontos.size() >= MAX: pontos[-1] = q
	if _som <= 0.0: _som = 0.16; Sound.toca("traco", -10.0, randf_range(0.9, 1.2))
	if ((pontos[-1] - CASA) * Vector2(1.9, 1.0)).length() < 0.11: _chega()
func _chega() -> void: _fim = true; pontos.append(CASA); _pede.visible = false; Sound.toca("completo"); pronto.emit()

## Que caminho foi: "voltas", "alto", "fundo" ou "reto".
static func jeito(l: PackedVector2Array) -> String:
	var giro := 0.0; var maior := 0.0; var a := Vector2.ZERO; var alto := 1.0; var fundo := 0.0; var ult := l[0]
	for p in l:
		alto = minf(alto, p.y); fundo = maxf(fundo, p.y); var d := (p - ult) * Vector2(1.9, 1.0); if d.length() < 0.03: continue
		if a != Vector2.ZERO: giro += a.angle_to(d); maior = maxf(maior, absf(giro))
		a = d; ult = p
	return "voltas" if maior > 5.0 else "alto" if alto < 0.32 and 0.60 - alto > fundo - 0.60 else "fundo" if fundo > 0.68 else "reto"
func escreve(s: String) -> void: frase = Cast.texto(s); _texto.text = frase; _texto.visible_ratio = 0.0; create_tween().tween_property(_texto, "visible_ratio", 1.0, 0.05 * frase.length())
## Vinte e quatro pontos bastam para guardar o desenho no jogo salvo.
func guarda() -> Array:
	var r: Array = []; for i in 24: var p := pontos[int(i * (pontos.size() - 1) / 23.0)]; r.append([snappedf(p.x, 0.001), snappedf(p.y, 0.001)])
	return r
func some() -> void: var tw := create_tween(); tw.tween_property(self, "modulate:a", 0.0, 0.5); tw.tween_callback(queue_free)

func _process(dt: float) -> void:
	_t += dt; _som -= dt; queue_redraw(); if _fim: return
	if Game.auto or Game.hud.pressa or Game.pedido("robo") and not Game.pedido("maluco") and not Game.pedido("criterios"):
		_auto += dt; var u := minf(_auto / 2.6, 1.0); _leva(BARCO.lerp(CASA, u) - Vector2(0, 0.44 * sin(u * PI))); return
	if _t > 75.0: _leva(pontos[-1].move_toward(CASA, dt * 0.25)); return                 # depois de muito tempo, a maré leva o barco
	var q := Game.direcao(); if q.length() > 0.3: _leva(pontos[-1] + q * Vector2(0.5, 0.9) * dt * 0.42)

func _draw() -> void:
	var r := _folha.grow(22); var g := RandomNumberGenerator.new(); g.seed = 15; var p := PackedVector2Array()
	for i in 31: p.append(Vector2(lerpf(r.position.x, r.end.x, i / 30.0), r.position.y + g.randf_range(-5, 5)))
	for i in 31: p.append(Vector2(lerpf(r.end.x, r.position.x, i / 30.0), r.end.y + g.randf_range(-5, 5)))
	var s := PackedVector2Array(); for q in p: s.append(q + Vector2(8, 11))
	draw_colored_polygon(s, Color(0.03, 0.02, 0.10, 0.6)); draw_colored_polygon(p, Color("efe2c0")); draw_line(Vector2(r.get_center().x, r.position.y + 8), Vector2(r.get_center().x, r.end.y - 8), Color(0.5, 0.4, 0.3, 0.22), 5.0)
	var mar := PackedVector2Array(); for i in 61: mar.append(_na(Vector2(0.03 + 0.94 * i / 60.0, 0.655 + 0.012 * sin(i * 0.9 + _t * 1.6))))
	draw_polyline(mar, Color(0.25, 0.3, 0.6, 0.45), 4.0, true); var k := _folha.size.y
	var c := _na(CASA); var tinta := Color("2a1f55"); var w := k * 0.085; draw_rect(Rect2(c + Vector2(-w, -w * 0.5), Vector2(w * 2, w * 1.4)), Color("fff6dc")); draw_rect(Rect2(c + Vector2(-w, -w * 0.5), Vector2(w * 2, w * 1.4)), tinta, false, 5.0); draw_colored_polygon(PackedVector2Array([c + Vector2(-w * 1.4, -w * 0.5), c + Vector2(0, -w * 1.7), c + Vector2(w * 1.4, -w * 0.5)]), Color("c8452f")); draw_rect(Rect2(c + Vector2(-w * 0.25, w * 0.1), Vector2(w * 0.5, w * 0.8)), Color("ffb52e") if _fim else tinta)
	if pontos.size() > 1: var l := PackedVector2Array(); for q in pontos: l.append(_na(q)); draw_polyline(l, Color("1f4fd8"), 9.0, true)
	var b := _na(pontos[-1]); if not _fim: UiKit.bola(self, b, k * (0.10 + 0.012 * sin(_t * 4.0)), Color(0.16, 0.42, 1.0, 0.22))
	else: b -= Vector2(w * 2.0, -w * 0.7)
	draw_colored_polygon(PackedVector2Array([b + Vector2(-w, 0), b + Vector2(w, 0), b + Vector2(w * 0.6, w * 0.55), b + Vector2(-w * 0.6, w * 0.55)]), Color("24306e")); draw_line(b, b + Vector2(0, -w * 1.5), tinta, 5.0); draw_colored_polygon(PackedVector2Array([b + Vector2(5, -w * 1.5), b + Vector2(w * 0.95, -w * 0.25), b + Vector2(5, -w * 0.25)]), Color("fff6dc")); draw_polyline(PackedVector2Array([b + Vector2(5, -w * 1.5), b + Vector2(w * 0.95, -w * 0.25), b + Vector2(5, -w * 0.25)]), tinta, 3.0)
