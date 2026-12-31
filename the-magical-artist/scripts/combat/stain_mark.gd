class_name StainMark
extends Node3D
## As manchas de um monstro: gotas de tinta que se juntam em arco por cima dele. Sem sujar de novo, secam.

var n := 0
var quando := {}                               # golpe -> instante da última mancha
var _e: InkEnemy
var _dura := 7.0
var _resta := 0.0
var _t := 0.0
var _g: Array[Gota] = []
var _mm := MultiMesh.new()                      # beiras primeiro, miolos depois: o arco inteiro numa chamada
static var _mat: ShaderMaterial

class Gota extends RefCounted:
	var onde := Vector3.ZERO
	var tam := 0.01
	var cor := Color("2f7bff")
	var a := 1.0

var _estourou := false

func _init(e: InkEnemy, dura: float) -> void:
	_e = e; _dura = dura; top_level = true
	if _mat == null: _mat = WorldLevel.shader("figura_lote"); _mat.set_shader_parameter("figura", UiKit.icone("gota")); _mat.render_priority = 5
	_mm.transform_format = MultiMesh.TRANSFORM_3D; _mm.use_colors = true; _mm.mesh = QuadMesh.new(); var no := MultiMeshInstance3D.new(); no.multimesh = _mm; no.material_override = _mat; no.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; no.custom_aabb = AABB(Vector3.ONE * -2.5, Vector3.ONE * 5.0); add_child(no)

func _lugar(i: int, total: int) -> Vector3: var a := deg_to_rad(90.0 - (i - (total - 1) / 2.0) * 24.0); var r := 0.62 + _e.raio * 0.30; return Vector3(cos(a) * r, sin(a) * r - r * 0.35, 0.0)

func soma(k: int, total: int) -> void:
	_resta = _dura; var antes := n; n = mini(n + k, total)
	for i in range(antes, n):
		var s := Gota.new(); s.onde = _lugar(i, total); _g.append(s); create_tween().tween_property(s, "tam", 1.0, 0.22).set_delay(0.05 * (i - antes)).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	if n >= total - 1: for s in _g: s.cor = Color("8fe0ff")                               # falta pouco: elas se acendem
	_pinta()

## Todas de frente para a câmera.
func _pinta() -> void:
	var cam := get_viewport().get_camera_3d(); if cam == null: return
	var k := _g.size(); if _mm.instance_count != k * 2: _mm.instance_count = k * 2
	var b := cam.global_basis.orthonormalized(); var claro := Color("eef8ff").srgb_to_linear()
	for i in k:
		var s := _g[i]; var c := s.cor.srgb_to_linear(); c.a = s.a
		_mm.set_instance_transform(i, Transform3D(b * Basis.from_scale(Vector3.ONE * 0.459 * s.tam), s.onde + Vector3(0, 0.006, -0.01) * s.tam)); _mm.set_instance_color(i, claro)
		_mm.set_instance_transform(k + i, Transform3D(b * Basis.from_scale(Vector3.ONE * 0.336 * s.tam), s.onde)); _mm.set_instance_color(k + i, c)

func estoura() -> void:
	_estourou = true
	for s in _g: var w := create_tween().set_parallel(); w.tween_property(s, "onde", s.onde * 0.1, 0.10); w.tween_property(s, "tam", 1.6, 0.10)
	get_tree().create_timer(0.12, false).timeout.connect(queue_free)

func _process(dt: float) -> void:
	_t += dt; _pinta(); if _estourou: return
	if not is_instance_valid(_e) or not _e.vivo(): queue_free(); return
	global_position = _e.global_position + Vector3(0, _e.alto + 0.10, 0.25); _resta -= dt
	if _resta < 1.4: for s in _g: s.a = 0.35 + 0.5 * absf(sin(_t * 9.0))
	if _resta <= 0.0: queue_free()
