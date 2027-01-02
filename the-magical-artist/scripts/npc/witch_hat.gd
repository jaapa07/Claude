class_name WitchHat
extends BoneAttachment3D
## O chapéu de {morgana}, feito em código, e o orbe que flutua entre as mãos dela. Provisórios, até o autor escolher o desenho e a Arte trazer o modelo.

static func veste(v: Villager) -> void:
	if v.skel == null or v.skel.has_node("chapeu") or v.skel.find_bone("head") < 0: return
	var b := WitchHat.new(); b.name = "chapeu"; v.skel.add_child(b); b.bone_name = "head"; var n := MeshInstance3D.new(); n.mesh = _malha(); var mt := ShaderMaterial.new(); mt.shader = load("res://assets/environments/abismo/pele.gdshader"); var o := ShaderMaterial.new(); o.shader = load("res://assets/shaders/ink_outline.gdshader"); o.set_shader_parameter("largura", 2.0); o.set_shader_parameter("cor", Color("5f9cff")); o.set_shader_parameter("cor_da_peca", 0.0); mt.next_pass = o
	n.material_override = mt; n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; b.add_child(n); b.force_update_transform(); var r := v.skel.get_bone_global_rest(v.skel.find_bone("head")); n.transform = Transform3D(r.basis.inverse(), r.basis.inverse() * Vector3(0, 0.06, 0.0))
	var s := SphereMesh.new(); s.radius = 0.19; s.height = 0.38; s.radial_segments = 18; s.rings = 10; var e := MeshInstance3D.new(); e.mesh = s; var me := ShaderMaterial.new(); me.shader = load("res://assets/environments/abismo/bolha.gdshader"); me.set_shader_parameter("cheio", 1.0); me.set_shader_parameter("forca", 1.4); e.material_override = me; e.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; e.name = "orbe"; v.add_child(e); e.position = Vector3(0, 0.86, 0.52)
	var c := NightFlame.new(0.5, 0.8); c.so_clarao(); c.cor(Color("1c4fff"), Color("d8f6ff"), Color("79c8ff")); e.add_child(c)

static func orbe(v: Villager) -> Node3D: return v.get_node_or_null("orbe")

static func _malha() -> ArrayMesh:
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var azul := Color("27386e"); var claro := Color("4a63b0"); var ouro := Color("c8a24a"); var n := 20
	# raio, altura, para onde o bico tomba
	var l: Array = [[0.50, 0.11, 0.0, claro], [0.46, 0.145, 0.0, azul], [0.225, 0.20, 0.0, azul], [0.222, 0.235, 0.0, ouro], [0.215, 0.27, 0.0, ouro], [0.19, 0.36, -0.01, azul], [0.13, 0.50, -0.05, azul], [0.075, 0.61, -0.14, claro], [0.03, 0.66, -0.25, azul], [0.0, 0.64, -0.33, azul]]
	for i in l.size() - 1:
		for k in n:
			var q: Array = []
			for w: Vector2i in [Vector2i(0, 0), Vector2i(1, 1), Vector2i(0, 1), Vector2i(0, 0), Vector2i(1, 0), Vector2i(1, 1)]: var c: Array = l[i + w.x]; var a := TAU * float(k + w.y) / n; var onda := 0.03 * sin(a * 3.0) * float(i + w.x < 2); q.append([Vector3(cos(a) * c[0], c[1] + onda, sin(a) * c[0] + c[2]), Vector3(cos(a), 0.6, sin(a)).normalized(), c[3]])
			for v: Array in q: st.set_color(v[2]); st.set_normal(v[1]); st.add_vertex(v[0])
	return st.commit()
