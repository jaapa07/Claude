extends StoryScene
## As luzes da festa: um varal de lanternas de papel por cima do pátio. Só desenho aceso, sem luz de verdade (o celular agradece). passo: {de, ate, y, n}
func _cena(p: Dictionary) -> void:
	var cores_ := [Color("ff9a3c"), Color("ffd76a"), Color("ff6a4a"), Color("7fc4ff")]; var g := GradientTexture2D.new(); g.fill = GradientTexture2D.FILL_RADIAL; g.fill_from = Vector2(0.5, 0.5); g.fill_to = Vector2(1.0, 0.5); g.width = 64; g.height = 64; var gr := Gradient.new(); gr.colors = PackedColorArray([Color(1, 1, 1, 0.42), Color(1, 1, 1, 0)]); g.gradient = gr
	var im := ImmediateMesh.new(); im.surface_begin(Mesh.PRIMITIVE_LINE_STRIP); var n: int = p.n; var pos := func(u: float) -> Vector3: var x := lerpf(p.de, p.ate, u); return Vector3(x, chao(x) + float(p.y) - 0.7 * sin(fmod(u * 3.0, 1.0) * PI), -2.4)
	for i in 61: im.surface_add_vertex(pos.call(i / 60.0))
	im.surface_end(); var fio := MeshInstance3D.new(); fio.mesh = im; var mf := StandardMaterial3D.new(); mf.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mf.albedo_color = Color("1a1230"); fio.material_override = mf; Game.nivel.add_child(fio); var bola := SphereMesh.new(); bola.radius = 0.2; bola.height = 0.46; bola.radial_segments = 10; bola.rings = 5
	for i in n:
		var c: Color = cores_[i % 4]; var o := MeshInstance3D.new(); o.mesh = bola; var m := StandardMaterial3D.new(); m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; m.albedo_color = c.lightened(0.25); o.material_override = m; o.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; Game.nivel.add_child(o); o.position = pos.call((i + 0.5) / n) - Vector3(0, 0.3, 0)
		var h := quadro(g, Vector2(2.6, 2.6)); (h.material_override as StandardMaterial3D).albedo_color = c; o.add_child(h); h.position.z = 0.1; var tw := o.create_tween().set_loops(); tw.tween_property(o, "rotation:z", 0.10, 1.3 + 0.1 * (i % 5)).set_trans(Tween.TRANS_SINE); tw.tween_property(o, "rotation:z", -0.10, 1.3 + 0.1 * (i % 5)).set_trans(Tween.TRANS_SINE)
