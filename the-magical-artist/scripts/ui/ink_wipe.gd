class_name InkWipe
extends ColorRect
## Transição: pinceladas de tinta cobrem a tela e depois são lavadas.

var _mat := UiKit.shader("ui_transicao")
var coberta := false
var _tw: Tween
var _aviso: Label

func _init() -> void:
	set_anchors_preset(Control.PRESET_FULL_RECT); mouse_filter = Control.MOUSE_FILTER_IGNORE; _mat.set_shader_parameter("ordem", UiKit.tx("transicao.png")); material = _mat; visible = false

func ja(v: bool) -> void:
	coberta = v; visible = v; _mat.set_shader_parameter("cobre", 1.0 if v else 0.0); _mat.set_shader_parameter("lava", 0.0)

func cobre(seg := 0.75) -> void:
	if coberta: return
	visible = true; coberta = true; mouse_filter = Control.MOUSE_FILTER_STOP; _mat.set_shader_parameter("lava", 0.0); await _anda("cobre", seg)

## Enquanto o capítulo ainda está chegando pela rede (só no navegador): um aviso sobre a tinta. De 0 a 1.
func espera(u: float) -> void: diz("Trazendo as páginas deste capítulo… %d%%" % int(u * 100.0))

func diz(t: String) -> void:
	if _aviso == null: _aviso = UiKit.rotulo("", 30, UiKit.PAPEL, "historia", 8); _aviso.set_anchors_preset(Control.PRESET_FULL_RECT); _aviso.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; _aviso.vertical_alignment = VERTICAL_ALIGNMENT_CENTER; add_child(_aviso)
	_aviso.text = t

func lava(seg := 0.75) -> void:
	if _aviso: _aviso.queue_free(); _aviso = null
	if not coberta: return
	coberta = false; mouse_filter = Control.MOUSE_FILTER_IGNORE; await _anda("lava", seg)
	if not coberta: visible = false; _mat.set_shader_parameter("cobre", 0.0)

func _anda(p: String, seg: float) -> void:
	if _tw: _tw.kill()
	var n := get_tree().create_timer(seg, true, false, true); _tw = create_tween().set_pause_mode(Tween.TWEEN_PAUSE_PROCESS).set_speed_scale(1.0 / maxf(Engine.time_scale, 0.05)); _mat.set_shader_parameter(p, 0.0); _tw.tween_method(func(v: float) -> void: _mat.set_shader_parameter(p, v), 0.0, 1.0, seg); await n.timeout; _mat.set_shader_parameter(p, 1.0)
