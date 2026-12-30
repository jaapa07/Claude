class_name MaskSwarm
extends Node3D
## As máscaras guardadas, soltas no ar: um bando que gira devagar por cima do telhado e, chamado pelo vento, vai para o vale. Cinco chamadas de desenho, uma por cara.

const N := 26                                  # de cada uma das cinco caras
var centro := Vector3.ZERO
var vai := 0.0                                 # 0 = girando, 1 = todas foram
var forca := 0.0                               # quanto do bando já subiu
var calma := 0.0
var _mm: Array[MultiMesh] = []
var _d: Array = []
var _t := 0.0

func _init(c := Vector3.ZERO) -> void: centro = c; name = "bando"
func _ready() -> void:
	var g := RandomNumberGenerator.new(); g.seed = 9
	for k in 5:
		var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.mesh = FestivalBody.malha_da_mascara(k); mm.instance_count = N; var o := MultiMeshInstance3D.new(); o.multimesh = mm; o.material_override = FestivalBody.material_da_mascara(k); o.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; o.custom_aabb = AABB(Vector3(-60, -20, -60), Vector3(120, 60, 90)); add_child(o); _mm.append(mm)
		for i in N: _d.append([g.randf() * TAU, g.randf_range(3.5, 11.0), g.randf_range(3.2, 8.0), g.randf_range(0.10, 0.26), g.randf_range(1.1, 2.1), g.randf()])
	_poe()
func _process(dt: float) -> void: _t += dt; _poe()
func _poe() -> void:
	for k in 5:
		for i in N:
			var q: Array = _d[k * N + i]; var a: float = q[0] + _t * q[3]; var sobe := smoothstep(q[5] * 0.6, q[5] * 0.6 + 0.4, forca); var u := smoothstep(q[5] * 0.55, q[5] * 0.55 + 0.45, vai); var p := centro + Vector3(cos(a) * float(q[1]) * 1.25, float(q[2]) + 0.5 * sin(_t * 0.9 + q[0]), -3.6 + sin(a) * float(q[1]) * 0.42)
			p = p.lerp(centro + Vector3(q[1] - 7.0, -6.0, -9.0), 1.0 - sobe) if sobe < 1.0 else p; p += Vector3(-34.0 * u, 3.0 * sin(u * PI) - 9.0 * u * u, -46.0 * u)
			var b := Basis.from_euler(Vector3(0.25 * sin(_t * 1.1 + q[0]), 0.7 * sin(_t * 0.6 + q[0] * 2.0) * (1.0 - calma), 0.35 * sin(_t * 0.8 + q[0]))).scaled(Vector3.ONE * float(q[4]) * maxf(sobe, 0.01) * (1.0 - 0.96 * smoothstep(0.75, 1.0, u))); _mm[k].set_instance_transform(i, Transform3D(b, p))
