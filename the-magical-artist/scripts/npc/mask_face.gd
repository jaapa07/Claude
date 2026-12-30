class_name MaskFace
extends Node3D
## A máscara em branco e o rosto que o jogador pinta nela. O desenho aparece conforme a mão passa; os traços ficam no plano da frente, em metros.

const ALTO := 0.95                             # do queixo à testa
var riscos: Array = []                          # vazio = o rosto de sempre
var tintas: Array = TINTAS
var _im := ImmediateMesh.new()
var _t := 0.0
var flutua := false
var _y := 0.0

func _init(pintada := false) -> void:
	var c := MeshInstance3D.new(); c.mesh = FestivalBody.malha_da_mascara(4); var mt := FestivalBody.material_da_mascara(4); c.material_override = mt; c.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(c)
	var b := c.mesh.get_aabb(); c.scale = Vector3.ONE * ALTO / b.size.y; c.position = -b.get_center() * c.scale.x; c.position.z = -b.end.z * c.scale.x
	var d := MeshInstance3D.new(); d.mesh = _im; var sm := StandardMaterial3D.new(); sm.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; sm.vertex_color_use_as_albedo = true; sm.cull_mode = BaseMaterial3D.CULL_DISABLED; sm.no_depth_test = false; d.material_override = sm; d.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; d.position.z = 0.015; d.extra_cull_margin = 1.0; add_child(d)
	if pintada: leva(1.0)

## Dois olhos fechados, a boca e a gota embaixo do olho: o rosto dele, dormindo.
static func tracos() -> Array:
	return [Footprints.liso([Vector2(-0.27, 0.11), Vector2(-0.19, 0.04), Vector2(-0.10, 0.10)]), Footprints.liso([Vector2(0.10, 0.10), Vector2(0.19, 0.04), Vector2(0.27, 0.11)]), Footprints.liso([Vector2(-0.14, -0.21), Vector2(0.0, -0.25), Vector2(0.14, -0.20)]), Footprints.liso([Vector2(0.19, -0.01), Vector2(0.145, -0.09), Vector2(0.19, -0.13), Vector2(0.235, -0.09), Vector2(0.19, -0.01)])]
const TINTAS := ["1f3f9c", "1f3f9c", "c2394a", "2f8fff"]

func leva(u: float) -> void:
	_im.clear_surfaces(); var l := tracos() if riscos.is_empty() else riscos; var n := l.size(); if u <= 0.004: return
	_im.surface_begin(Mesh.PRIMITIVE_TRIANGLES)
	for t in n:
		var p: PackedVector2Array = l[t]; var k := clampf(u * n - t, 0.0, 1.0) * (p.size() - 1)
		for i in p.size() - 1:
			if k <= i: break
			var a := p[i]; var b := a.lerp(p[i + 1], minf(k - i, 1.0)); var w := 0.020 * (0.45 + 0.55 * sin(PI * (i + 0.5) / (p.size() - 1))); var e := (p[i + 1] - a).normalized(); var o := e.orthogonal() * w; e *= 0.008
			for q: Vector2 in [a - e + o, b + e + o, b + e - o, a - e + o, b + e - o, a - e - o]: _im.surface_set_color(Color(tintas[t])); _im.surface_add_vertex(Vector3(q.x, q.y, 0))
	_im.surface_end()

func solta_no_ar() -> void: flutua = true; _y = position.y
func _process(dt: float) -> void: _t += dt; if flutua: position.y = _y + 0.04 * sin(_t * 1.7)
