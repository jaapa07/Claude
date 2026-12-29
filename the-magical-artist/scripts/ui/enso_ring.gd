class_name EnsoRing
extends TextureRect
## Círculo de pincel que enche conforme um valor de 0 a 1.

var _mat := UiKit.shader("ui_enso")
var _v := 0.0
var valor := 0.0

func _init(r: Rect2, cor: Color, tx := "enso.png", vazio := Color(UiKit.TINTA, 0.55)) -> void:
	texture = UiKit.tx(tx); expand_mode = TextureRect.EXPAND_IGNORE_SIZE; position = r.position; size = r.size; mouse_filter = Control.MOUSE_FILTER_IGNORE; material = _mat; _mat.set_shader_parameter("cor", cor); _mat.set_shader_parameter("vazio", vazio)

func pulsa(v: float) -> void: _mat.set_shader_parameter("pulso", v)
func pinta(c: Color) -> void: _mat.set_shader_parameter("cor", c)
func _process(dt: float) -> void: _v = lerpf(_v, valor, 1.0 - exp(-minf(dt / maxf(Engine.time_scale, 0.05), 0.05) * 9.0)); _mat.set_shader_parameter("valor", _v if _v > 0.004 else 0.0)
