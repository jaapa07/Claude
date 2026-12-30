class_name NightFlame
extends Node3D
## Uma chama pintada, com o seu clarão: mora nas lanternas, na página Lanterna e na última chama da rua.

var forca := 1.0: set = _poe
var tam := 0.5
var _mc := ShaderMaterial.new()
var _mh := ShaderMaterial.new()
var _halo := MeshInstance3D.new()
var _no := MeshInstance3D.new()

func _init(altura := 0.5, clarao := 1.0) -> void:
	tam = altura; _mc.shader = load("res://assets/shaders/chama.gdshader"); _mh.shader = load("res://assets/shaders/halos.gdshader"); _mh.set_shader_parameter("sempre", 1.0)
	_no.mesh = QuadMesh.new(); _no.material_override = _mc; _no.scale = Vector3(altura * 0.72, altura, 1); _no.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(_no)
	_halo.mesh = QuadMesh.new(); _halo.material_override = _mh; _halo.scale = Vector3.ONE * altura * 7.0 * clarao; _halo.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(_halo)

func _poe(v: float) -> void: forca = v; _halo.visible = v > 0.04; _mc.set_shader_parameter("forca", v); _mh.set_shader_parameter("forca", clampf(v, 0.0, 1.2))
func cor(fora: Color, dentro: Color, clarao: Color) -> void: _mc.set_shader_parameter("fora", fora); _mc.set_shader_parameter("dentro", dentro); _mh.set_shader_parameter("cor", clarao)
func so_clarao() -> void: _no.visible = false
