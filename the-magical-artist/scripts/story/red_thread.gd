class_name RedThread
extends Node3D
## O fio vermelho da menina, enrolado em um tronco: três voltas, um laço e duas pontas que balançam. Aparece conforme a mão passa.

const COR := Color("d81f2e")
var raio := 0.34
var _u := 0.0
var _fio := MeshInstance3D.new()
var _pontas := MeshInstance3D.new()
var _im := ImmediateMesh.new()
var _ip := ImmediateMesh.new()
var _mt := StandardMaterial3D.new()
var _t := randf() * 5.0

func _init(r := 0.34) -> void:
	raio = r; _mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; _mt.vertex_color_use_as_albedo = true; _mt.cull_mode = BaseMaterial3D.CULL_DISABLED
	for a: Array in [[_fio, _im], [_pontas, _ip]]: a[0].mesh = a[1]; a[0].material_override = _mt; a[0].cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; a[0].extra_cull_margin = 1.0; add_child(a[0])
	_pontas.visible = false; set_process(false)

func _fita(im: ImmediateMesh, pts: PackedVector3Array, larg: float) -> void:
	im.surface_begin(Mesh.PRIMITIVE_TRIANGLE_STRIP)
	for i in pts.size(): var luz := 0.82 + 0.18 * sin(i * 1.7); im.surface_set_color(COR * luz); im.surface_add_vertex(pts[i] + Vector3(0, larg, 0)); im.surface_set_color(COR * (luz * 0.62)); im.surface_add_vertex(pts[i] - Vector3(0, larg, 0))
	im.surface_end()

## De 0 a 1: três voltas em torno do tronco, começando pela esquerda.
func enrola(u: float) -> void:
	_u = u; _im.clear_surfaces(); if u < 0.02: return
	var p := PackedVector3Array(); var n := int(110 * u) + 2; for i in n: var v := float(i) / 110.0; var a := PI + TAU * 3.0 * v; p.append(Vector3(cos(a) * raio, 0.09 * (v * 2.0 - 1.0) + 0.02 * sin(a * 2.0), -sin(a) * raio))
	_fita(_im, p, 0.028)

func aperta() -> void: _pontas.visible = true; set_process(true)

func _process(dt: float) -> void:
	_t += dt; _ip.clear_surfaces(); var o := Vector3(0.05, 0.0, raio + 0.03)
	for s: float in [-1.0, 1.0]:
		var l := PackedVector3Array(); for i in 13: var a := TAU * i / 12.0; l.append(o + Vector3(s * 0.11 * (1.0 - cos(a)), 0.055 * sin(a) + 0.02, 0.01)); 
		_fita(_ip, l, 0.018); var c := PackedVector3Array(); for i in 9: var u := i / 8.0; c.append(o + Vector3(s * (0.05 + 0.10 * u) + 0.05 * u * sin(_t * 1.7 + s + u * 2.0), -0.34 * u * (1.0 + 0.15 * s), 0.02))
		_fita(_ip, c, 0.020)
