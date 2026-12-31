class_name ComboStroke
extends Control
## O Traço Vivo na tela: uma pincelada que seca enquanto o tempo passa, com o nível pintado por cima. Discreta no x1, bonita no x4.

const CORES := [Color("7f93bf"), Color("2f7dff"), Color("19c3ff"), Color("ffc94a")]
const TAMANHOS := [Vector2(168, 26), Vector2(232, 54), Vector2(268, 66), Vector2(306, 80)]
const LETRAS := [0, 50, 62, 78]
var _mat := UiKit.shader("ui_traco")
var _no := Control.new()
var _mancha: TextureRect
var _fundo: TextureRect
var _traco: TextureRect
var _num: Label
var _nome: Label
var _n := 1
var _a := 0.0
var _v := 0.0
var _pulo := 0.0
var _gira := 0.0
var _tam := Vector2(168, 26)
var _cor := Color("7f93bf")

func _init() -> void:
	mouse_filter = Control.MOUSE_FILTER_IGNORE; modulate.a = 0.0; add_child(_no); _no.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_mancha = UiKit.figura(UiKit.tx("respingo.png"), Rect2(-56, -70, 190, 190)); _mancha.pivot_offset = Vector2(95, 95); _no.add_child(_mancha); _fundo = UiKit.figura(UiKit.tx("placa.png"), Rect2(), Color(UiKit.TINTA, 0.62)); _no.add_child(_fundo); _traco = UiKit.figura(UiKit.tx("placa.png"), Rect2()); _traco.texture = UiKit.tx("placa.png"); _traco.material = _mat; _no.add_child(_traco)
	_num = UiKit.rotulo("", 50, UiKit.PAPEL, "titulo", 14); _no.add_child(_num); _nome = UiKit.rotulo("", 30, UiKit.PAPEL, "titulo", 9); _no.add_child(_nome)

func liga(t: LiveStroke) -> void:
	t.mudou.connect(_mudou); t.contou.connect(func(_g: String, cresceu: bool) -> void: _pulo = maxf(_pulo, 0.45 if cresceu else 0.12))

func _mudou(nivel: int, antes: int) -> void:
	if nivel > antes: _pulo = 1.0; Sound.toca("sobe", -9.0 + nivel * 1.5, [1.0, 1.0, 1.122, 1.335][nivel - 1]); if nivel == 2: Game.ensina("combo")
	if nivel > 1: _n = nivel; _num.text = "x%d" % nivel

func _process(dt: float) -> void:
	dt = minf(dt / maxf(Engine.time_scale, 0.05), 0.05); var t: LiveStroke = Game.combate.traco if Game.combate else null
	if t == null: return
	var vivo := t.ligado(); if vivo: _n = t.nivel
	_a = move_toward(_a, (0.55 if _n == 1 else 1.0) if vivo else 0.0, dt * (6.0 if vivo else 3.0)); modulate.a = _a; visible = _a > 0.0; if not visible: _n = 1; return
	_v = lerpf(_v, clampf(t.resta / t.tempo(), 0.0, 1.0) if vivo else 0.0, 1.0 - exp(-dt * 16.0)); _pulo = maxf(_pulo - dt * 4.2, 0.0); _gira += dt * (0.25 + 0.3 * _n); var k := 1.0 - exp(-dt * 12.0); _tam = _tam.lerp(TAMANHOS[_n - 1], k); _cor = _cor.lerp(CORES[_n - 1], k)
	_fundo.position = Vector2(-5, 3); _fundo.size = _tam + Vector2(12, 4); _traco.position = Vector2.ZERO; _traco.size = _tam; _mat.set_shader_parameter("valor", _v); _mat.set_shader_parameter("cor", _cor.lerp(Color("8a8fa3"), t.cansado() * 0.75)); _mat.set_shader_parameter("nivel", float(_n))
	_num.visible = _n > 1; _nome.visible = _n > 1; _mancha.visible = _n > 2; _mancha.modulate = Color(_cor, 0.55 if _n == 3 else 0.85); _mancha.rotation = _gira * 0.25; _mancha.scale = Vector2.ONE * ((0.82 if _n == 3 else 1.0) + 0.05 * sin(_gira * 6.0) + _pulo * 0.25)
	if _n > 1:
		_nome.text = "varie!" if t.cansado() > 0.3 else str(Game.ajuste.combo.nomes[_n - 1])
		var g: int = LETRAS[_n - 1]; _num.add_theme_font_size_override("font_size", g); _num.pivot_offset = Vector2(g * 0.5, g * 0.7); _num.position = Vector2(16, _tam.y / 2 - g * 0.74); _num.scale = Vector2.ONE * (1.0 + _pulo * 0.42); _num.rotation = -0.05 - _pulo * 0.08; _nome.position = Vector2(26 + g * 1.12, _tam.y / 2 - 21)
	_no.position = Vector2(0, -_pulo * 5.0)
