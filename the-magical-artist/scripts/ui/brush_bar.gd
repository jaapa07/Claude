class_name BrushBar
extends Control
## Barra feita de uma pincelada: um traço escuro por baixo e a cor por cima.

var marca := 0.0:                               # um risco de ouro: até onde ele já chegou (0 = nenhum)
	set(v): marca = v; _risco.visible = v > 0.0; _risco.position.x = size.x * (0.012 + 0.953 * clampf(v, 0.0, 1.0)) - 4.0
var _risco := UiKit.figura(UiKit.tx("botao.png"), Rect2(0, -6, 8, 12), Color("ffd873"))
var fundo: TextureRect                          # o traço escuro; o painel do Sakray pinta o dele junto com o resto
var _v := 1.0
var _mostra := 1.0
var _atras := 1.0
var _espera := 0.0
var _clarao := 0.0
var _mat := UiKit.shader("ui_barra")

func _init(tam: Vector2, a: Color, b: Color, tx := "barra.png") -> void:
	size = tam; custom_minimum_size = tam; mouse_filter = Control.MOUSE_FILTER_IGNORE
	fundo = UiKit.figura(UiKit.tx(tx), Rect2(-tam.y * 0.20, -tam.y * 0.20, tam.x + tam.y * 0.55, tam.y * 1.40), Color(UiKit.TINTA, 0.86)); add_child(fundo)
	var c := UiKit.figura(UiKit.tx(tx), Rect2(Vector2.ZERO, tam)); c.texture = UiKit.tx(tx); c.material = _mat; _mat.set_shader_parameter("cor_a", a); _mat.set_shader_parameter("cor_b", b); add_child(c); add_child(_risco); _risco.size = Vector2(8, tam.y + 12.0); _risco.visible = false

func cores(a: Color, b: Color) -> void: _mat.set_shader_parameter("cor_a", a); _mat.set_shader_parameter("cor_b", b)

func poe(v: float, ja := false) -> void:
	v = clampf(v, 0.0, 1.0)
	if ja: _v = v; _mostra = v; _atras = v; return
	if v < _v - 0.004: _clarao = 1.0; _espera = 0.45
	_v = v

func _process(dt: float) -> void:
	dt = minf(dt / maxf(Engine.time_scale, 0.05), 0.05); _mostra = lerpf(_mostra, _v, 1.0 - exp(-dt * 14.0)); _clarao = maxf(_clarao - dt * 5.0, 0.0); _espera -= dt
	if _atras < _mostra: _atras = _mostra
	elif _espera <= 0.0: _atras = move_toward(_atras, _mostra, dt * 0.45)
	_mat.set_shader_parameter("valor", _mostra); _mat.set_shader_parameter("atras", _atras); _mat.set_shader_parameter("clarao", _clarao)
