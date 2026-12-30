class_name InkGhost
extends Node3D
## Silhueta de tinta do Sakray: fica parada na pose em que ele estava e se desfaz.

signal sumiu
var _skel: Skeleton3D
var _mats: Array[ShaderMaterial] = []
var _t := 0.0
var _dur := 0.0
var _fica := 0.0

func _ready() -> void:
	top_level = true; visible = false; set_process(false); var o: Node3D = HeroBody.MODELO.instantiate(); add_child(o); _skel = o.find_children("*", "Skeleton3D", true, false)[0]
	for a in o.find_children("*", "AnimationPlayer", true, false): a.free()
	for m in InkMaterials.malhas(o):
		m.extra_cull_margin = 2.0; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		for s in m.mesh.get_surface_count(): var mt := InkMaterials.vivo(null, 2.6); mt.set_shader_parameter("usa_tex", 0.0); mt.set_shader_parameter("energia", 1.6); m.set_surface_override_material(s, mt); _mats.append(mt)

func livre() -> bool: return not visible
func centro() -> Vector3: return global_position + Vector3(0, 0.95, 0)

## Copia a pose de agora. `fica`: segundos inteira; `dur`: segundos para se desfazer.
func deixa(c: HeroBody, fica := 0.12, dur := 0.6, cor := Color("2a6cff"), borda := Color("6be1ff")) -> void:
	_copia(c); _t = 0.0; _fica = fica; _dur = dur; visible = true; set_process(true)
	for m in _mats: InkMaterials.ajusta(m, "portal", Vector4.ZERO); InkMaterials.ajusta(m, "some", 0.0); InkMaterials.ajusta(m, "cor", borda); m.set_shader_parameter("borda", borda); m.set_shader_parameter("plano", cor)

func _copia(c: HeroBody) -> void:
	global_transform = c.global_transform
	for i in _skel.get_bone_count(): _skel.set_bone_pose_position(i, c.skel.get_bone_pose_position(i)); _skel.set_bone_pose_rotation(i, c.skel.get_bone_pose_rotation(i)); _skel.set_bone_pose_scale(i, c.skel.get_bone_pose_scale(i))

## A tinta o veste até a altura `h`, um dedo à frente dele e na mesma pose. Chame a cada quadro; `desfaz` termina.
func veste(c: HeroBody, h: float) -> void:
	_copia(c); var y := global_position.y + h; global_position.z += 0.05; visible = true; set_process(false)
	for m in _mats: InkMaterials.ajusta(m, "some", 0.0); InkMaterials.ajusta(m, "portal", Vector4(0, -1, 0, -y)); InkMaterials.ajusta(m, "cor", Color("8fe6ff")); m.set_shader_parameter("borda", Color("6be1ff")); m.set_shader_parameter("plano", Color("1f56e0"))

func desfaz(seg: float) -> void:
	if visible: _t = 0.0; _fica = 0.0; _dur = seg; set_process(true)

func _process(dt: float) -> void:
	_t += dt; var u := clampf((_t - _fica) / maxf(_dur, 0.01), 0.0, 1.0)
	for m in _mats: InkMaterials.ajusta(m, "some", u)
	if u >= 1.0: visible = false; set_process(false); sumiu.emit()
