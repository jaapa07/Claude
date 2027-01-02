class_name WolfHood
extends BoneAttachment3D
## A pele de lobo na cabeça do {gunnar}: orelhas, focinho e franja. Provisória, feita em código, até a Arte trazer o modelo dele.

static func veste(v: Villager) -> void:
	if v.skel == null or v.skel.has_node("capuz") or Cast.modelo(v.papel) != "menino": return
	var b := WolfHood.new(); b.name = "capuz"; v.skel.add_child(b); b.bone_name = "head"; var n := MeshInstance3D.new(); n.mesh = _malha(); var mt := ShaderMaterial.new(); mt.shader = load("res://assets/environments/abismo/pele.gdshader"); var o := ShaderMaterial.new(); o.shader = load("res://assets/shaders/ink_outline.gdshader"); o.set_shader_parameter("largura", 2.0); o.set_shader_parameter("cor", Color("2a3350")); o.set_shader_parameter("cor_da_peca", 0.0); mt.next_pass = o
	n.material_override = mt; n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; b.add_child(n)
	b.force_update_transform(); var r := v.skel.get_bone_global_rest(v.skel.find_bone("head")); n.transform = Transform3D(r.basis.inverse(), r.basis.inverse() * Vector3(0, 0.0, 0.0))

static func _malha() -> ArrayMesh:
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var bola := func(c: Vector3, r: Vector3, cor: Color, de := -0.25) -> void:
		for i in 6:
			for k in 12:
				var q: Array = []
				for w: Vector2i in [Vector2i(0, 0), Vector2i(0, 1), Vector2i(1, 1), Vector2i(0, 0), Vector2i(1, 1), Vector2i(1, 0)]: var t := lerpf(de, PI * 0.5, float(i + w.x) / 6.0); var a := TAU * float(k + w.y) / 12.0; var d := Vector3(cos(t) * cos(a), sin(t), cos(t) * sin(a)); q.append([c + d * r, (d / r).normalized()])
				for v: Array in q: st.set_color(cor); st.set_normal(v[1]); st.add_vertex(v[0])
	var cone := func(c: Vector3, ate: Vector3, r: float, cor: Color) -> void:
		for k in 7: var a := TAU * k / 7.0; var b := TAU * (k + 1) / 7.0; var p := c + Vector3(cos(a) * r, 0, sin(a) * r * 0.55); var q := c + Vector3(cos(b) * r, 0, sin(b) * r * 0.55); for v: Vector3 in [p, ate, q]: st.set_color(cor if v != ate else cor.lightened(0.25)); st.set_normal((v - c + Vector3(0, 0.02, 0)).normalized()); st.add_vertex(v)
	var pelo := Color("8d97a8"); var claro := Color("d9dee6")
	bola.call(Vector3(0, 0.20, -0.03), Vector3(0.235, 0.20, 0.235), pelo); bola.call(Vector3(0, 0.335, 0.15), Vector3(0.085, 0.065, 0.14), claro, -0.9); bola.call(Vector3(0, 0.355, 0.285), Vector3(0.030, 0.026, 0.026), Color("20242e"), -1.2)
	for s: float in [-1.0, 1.0]: cone.call(Vector3(s * 0.125, 0.345, -0.04), Vector3(s * 0.185, 0.545, -0.07), 0.075, pelo); bola.call(Vector3(s * 0.065, 0.375, 0.12), Vector3(0.018, 0.018, 0.018), Color("ffc21f"), -1.2)
	for k in 7: var x := lerpf(-0.17, 0.17, k / 6.0); cone.call(Vector3(x, 0.17, -0.16 - 0.02 * (k % 2)), Vector3(x * 1.3, -0.10 - 0.05 * (k % 2), -0.27), 0.055, pelo.darkened(0.12))
	return st.commit()
