class_name RingTime
extends Node3D
## Um anel que se fecha em volta de um alvo: a hora certa de apertar é quando os dois se encontram.

var _im := ImmediateMesh.new()
var raio := 0.5
var base := Color("ffd98a")
var cor := base
var _abre := 1.0
var _brilha := 0.0

func _init(r := 0.5) -> void:
	raio = r; var m := MeshInstance3D.new(); m.mesh = _im; var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.vertex_color_use_as_albedo = true; mt.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; mt.cull_mode = BaseMaterial3D.CULL_DISABLED; mt.no_depth_test = true; mt.render_priority = 3; m.material_override = mt; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; m.extra_cull_margin = 4.0; add_child(m)

## 1 = longe, 0 = em cima do alvo.
func poe(v: float) -> void: _abre = v
func acerta(bom: bool) -> void: _brilha = 1.0; cor = Color("9fe8ff") if bom else Color("b06aa8")

func _process(dt: float) -> void:
	_brilha = maxf(_brilha - dt * 3.0, 0.0); if _brilha <= 0.0: cor = base
	_im.clear_surfaces(); _anel(raio, 0.030 + 0.05 * _brilha, Color(cor, 0.9)); if _abre > -0.35: _anel(raio * (1.0 + 1.7 * maxf(_abre, 0.0)), 0.022, Color(1, 1, 1, clampf(1.3 - _abre, 0.0, 1.0) * clampf(1.0 + _abre * 2.8, 0.0, 1.0)))

func _anel(r: float, l: float, c: Color) -> void:
	_im.surface_begin(Mesh.PRIMITIVE_TRIANGLE_STRIP)
	for i in 49: var a := TAU * i / 48.0; var d := Vector3(cos(a), sin(a), 0); var w := l * (0.8 + 0.2 * sin(a * 3.0)); _im.surface_set_color(c); _im.surface_add_vertex(d * (r - w)); _im.surface_set_color(c); _im.surface_add_vertex(d * (r + w))
	_im.surface_end()
