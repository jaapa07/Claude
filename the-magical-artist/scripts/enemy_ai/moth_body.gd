class_name MothBody
extends Node3D
## O corpo da Traça, feito em código até a Arte trazer o modelo: duas asas de papel pintado e um corpo de três gomos. Serve à pequena e à Traça-mãe.
## Voa de pé, com as costas para nós: é nas costas das asas que moram os olhos pintados.

const ASA := [Vector2(0.02, 0.30), Vector2(0.16, 0.52), Vector2(0.44, 0.74), Vector2(0.80, 0.86), Vector2(0.98, 0.80), Vector2(0.96, 0.58), Vector2(0.84, 0.36), Vector2(0.66, 0.18), Vector2(0.76, 0.02), Vector2(0.78, -0.22), Vector2(0.64, -0.46), Vector2(0.42, -0.56), Vector2(0.20, -0.42), Vector2(0.06, -0.14)]
var mats: Array[ShaderMaterial] = []
var bate := 9.0                                # batidas por segundo, em radianos
var abre := 1.0                                # 1 = asas abertas, 0 = fechadas sobre o corpo
var _asas: Array[Node3D] = []
var _t := randf() * 9.0
static var _malhas := {}

func _init(contorno := 2.2) -> void:
	for s: float in [1.0, -1.0]:
		var pivo := Node3D.new(); add_child(pivo); _asas.append(pivo); pivo.add_child(_peca(_asa(s), contorno)); pivo.position = Vector3(0.05 * s, 0, 0)
	var c := _peca(_corpinho(), contorno); add_child(c)

func _peca(ms: ArrayMesh, contorno: float) -> MeshInstance3D:
	var m := MeshInstance3D.new(); m.mesh = ms; m.extra_cull_margin = 3.0; var mt := InkMaterials.vivo(load("res://assets/creatures/traca_cor.png"), contorno); m.material_override = mt; mats.append(mt); m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; return m

static func _asa(s: float) -> ArrayMesh:
	var k := "asa%d" % int(s); if _malhas.has(k): return _malhas[k]
	var b := PackedVector2Array(); for v: Vector2 in ASA: b.append(v)
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var tri := Geometry2D.triangulate_polygon(b); var meio := Vector2(0.45, 0.16)
	for face: float in [1.0, -1.0]:
		for i in range(0, tri.size(), 3):
			var o := [tri[i], tri[i + 1], tri[i + 2]]; var gira: bool = ((b[o[1]] - b[o[0]]).cross(b[o[2]] - b[o[0]]) > 0.0) == (face * s > 0.0); if gira: o.reverse()
			for q: int in o: var v := b[q]; var f := (v - meio).normalized(); st.set_color(Color(1, 0.9, clampf(v.x, 0.0, 1.0))); st.set_uv(Vector2(clampf(v.x, 0.02, 0.98), clampf(0.60 - v.y * 0.66, 0.02, 0.98))); st.set_normal(Vector3(f.x * s * 0.45, f.y * 0.45, face).normalized()); st.add_vertex(Vector3(v.x * s, v.y, 0.012 * face))
	_malhas[k] = st.commit(); return _malhas[k]

static func _corpinho() -> ArrayMesh:
	if _malhas.has("corpo"): return _malhas.corpo
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var P := [Vector2(0.0, -0.62), Vector2(0.06, -0.50), Vector2(0.10, -0.32), Vector2(0.11, -0.12), Vector2(0.085, 0.02), Vector2(0.15, 0.14), Vector2(0.16, 0.28), Vector2(0.09, 0.40), Vector2(0.13, 0.50), Vector2(0.10, 0.60), Vector2(0.0, 0.64)]; var n := 9
	for i in P.size() - 1:
		for k in n:
			var q: Array = []
			for w: Vector2i in [Vector2i(0, 0), Vector2i(1, 0), Vector2i(1, 1), Vector2i(0, 0), Vector2i(1, 1), Vector2i(0, 1)]: var p: Vector2 = P[i + w.x]; var a := TAU * float(k + w.y) / n; q.append([Vector3(p.x * cos(a), p.y, p.x * sin(a)), Vector3(cos(a), 0.15, sin(a)).normalized(), Vector2(0.06 + 0.10 * float((i + 1) % 2), 0.5)])
			for v: Array in q: st.set_color(Color(0.9, 0.8, 0.0)); st.set_uv(v[2]); st.set_normal(v[1]); st.add_vertex(v[0])
	for s: float in [-1.0, 1.0]:                                                                       # as antenas, de pena
		for i in 5: var a := Vector3(s * (0.04 + 0.07 * i), 0.60 + 0.085 * i - 0.008 * i * i, 0.03); var b := Vector3(s * (0.11 + 0.07 * i), 0.685 + 0.07 * i - 0.008 * i * i, 0.03); var g := 0.026; for v: Vector3 in ([a + Vector3(0, g, 0), b + Vector3(0, g, 0), b - Vector3(0, g, 0), a + Vector3(0, g, 0), b - Vector3(0, g, 0), a - Vector3(0, g, 0)] if s > 0.0 else [b + Vector3(0, g, 0), a + Vector3(0, g, 0), a - Vector3(0, g, 0), b + Vector3(0, g, 0), a - Vector3(0, g, 0), b - Vector3(0, g, 0)]): st.set_color(Color(1, 0.5, 0)); st.set_uv(Vector2(0.16, 0.5)); st.set_normal(Vector3(0, 0.3, 1).normalized()); st.add_vertex(v)
	_malhas["corpo"] = st.commit(); return _malhas.corpo

func _process(dt: float) -> void:
	_t += dt * bate; var a := lerpf(1.22, 0.10 + 0.55 * (0.5 - 0.5 * cos(_t)), abre)
	_asas[0].rotation.y = -a; _asas[1].rotation.y = a
