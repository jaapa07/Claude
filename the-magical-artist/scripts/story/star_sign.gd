extends StoryScene
## Uma estrela desenhada no ar, num traço só: ela sobe para o céu e pisca de volta.
## passo: {dx, alto, antes, falas}: onde ela é desenhada, contado dele.

func _cena(p: Dictionary) -> void:
	var l := signf(float(p.get("dx", 0.9))); var o := j.global_position + Vector3(p.get("dx", 0.9), p.get("alto", 1.75), 0.1); j.vira(o); cam.cena(o + Vector3(-l * 0.35, 0.05, 5.4), o + Vector3(-l * 0.35, -0.20, 0), 0.8, 38.0); await falas(p.get("antes", [])); hud.cala()
	var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_position = o; var t := PackedVector2Array(); var pontas: Array = []
	for i in 6: var a := PI * 0.5 - TAU * 2.0 * i / 5.0; pontas.append(Vector2(cos(a), sin(a)) * 0.62)
	for i in 5: for k in 12: t.append((pontas[i] as Vector2).lerp(pontas[i + 1], k / 12.0))
	t.append(pontas[5]); var e := _estrela(); plano.add_child(e); e.scale = Vector3.ONE * 0.01
	m.rito.sozinho = Game.auto; m.rito.cores = [Color("ffb52e"), Color("fff6c8")]; await m.rito.conduz("", plano, [t], func(u: float) -> void: e.scale = Vector3.ONE * maxf(0.8 * u, 0.01), 0.6); m.rito.guarda(); m.rito.cores = []
	Sound.toca("completo", -3.0); fx.clarao(o, 3.2, 0.5, 1.1, 1.4); fx.respingo(o, Vector3.UP, 4.0, 20, [Color("ffb52e"), Color("fff0b0")], 0.07, 0.8); var ceu := o + Vector3(l * 1.6, 5.2, -7.0); cam.cena(o + Vector3(-l * 0.4, -0.3, 6.2), o + Vector3(l * 0.7, 1.9, -2.0), 1.3, 44.0)
	var tw := plano.create_tween(); tw.tween_property(plano, "global_position", ceu, 1.3).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT); await espera(1.4)
	for i in 2: Sound.toca("nota_alta", -4.0, 1.5); var pisca := e.create_tween(); pisca.tween_property(e, "scale", Vector3.ONE * 0.15, 0.14); pisca.tween_property(e, "scale", Vector3.ONE * 0.9, 0.22); await espera(0.5)
	await falas(p.get("falas", [])); hud.cala(); plano.create_tween().tween_property(e, "scale", Vector3.ONE * 0.35, 1.0); plano.get_tree().create_timer(20.0, false).timeout.connect(func() -> void: if is_instance_valid(plano): plano.queue_free())

func _estrela() -> MeshInstance3D:
	var im := ImmediateMesh.new(); im.surface_begin(Mesh.PRIMITIVE_TRIANGLES)
	for i in 10:
		for q: int in [-1, i, i + 1]: var a := PI * 0.5 - TAU * q / 10.0; var r := 0.0 if q < 0 else 0.60 if q % 2 == 0 else 0.25; im.surface_set_color(Color("fff6c8") if q < 0 else Color("ffc545")); im.surface_add_vertex(Vector3(cos(a), sin(a), 0) * r)
	im.surface_end(); var n := MeshInstance3D.new(); n.mesh = im; var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.vertex_color_use_as_albedo = true; mt.cull_mode = BaseMaterial3D.CULL_DISABLED; n.material_override = mt; n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; return n
