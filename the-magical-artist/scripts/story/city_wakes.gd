extends StoryScene
## A cidade inteira acorda (capítulo 27): a xícara no meio da praça, um traço vermelho em volta dela, e o calor anda de pessoa em pessoa até o fim das ruas. A água vai embora pelo canal.
## passo: {x, antes: falas, traco: falas, onda: [quem, texto], rostos: [[x, dx da câmera, falas]...], fim: falas}
func _cena(p: Dictionary) -> void:
	var t := Game.nivel.degelo as Thaw; var Copo := load("res://scripts/story/warm_cup.gd"); var copo: Node3D = Copo.copo if is_instance_valid(Copo.copo) else Copo.poe_na_mesa(p.x); var x: float = p.x; var o := Vector3(x, chao(x), 0.0); hud.cala()
	var k := 0; for id: String in ["freya", "sigrid", "dylan", "bjorn"]: var v: Villager = m.gente[id]; v.segue(0.0); v.vai(x + [2.7, -3.0, 3.8, -4.1][k]); k += 1
	cam.cena(o + Vector3(-0.2, 2.6, 10.4), o + Vector3(-0.2, 0.6, -0.6), 1.3, 44.0); await j.vai_para(o + Vector3(-1.2, 0, 0.5), 2.4); j.vira(o + Vector3(0, 0, 0.5)); await falas(p.antes); hud.cala()
	j.corpo.base("ajoelhado", 0.3); var de := copo.global_position; copo.dono = null; var b := o + Vector3(0, 0.02, 0.4); copo.create_tween().tween_method(func(u: float) -> void: copo.global_position = de.lerp(b, u), 0.0, 1.0, 0.7).set_trans(Tween.TRANS_SINE); await espera(0.8); Sound.toca("pouso", -8.0, 1.6); j.corpo.base("loco", 0.4); await falas(p.traco); hud.cala()
	# ---- um traço vermelho em volta
	cam.cena(o + Vector3(0, 5.6, 6.8), o + Vector3(0, 0.1, 0.1), 1.0, 42.0); await j.vai_para(o + Vector3(-2.3, 0, 0.9), 2.6); j.vira(o); var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_position = o + Vector3(0, 0.06, 0.4); plano.rotation.x = -PI / 2; var tr := PackedVector2Array(); for i in 45: var a := PI - TAU * i / 44.0; tr.append(Vector2(cos(a) * 1.55, sin(a) * 1.15))
	var antes: Array = m.rito.cores; m.rito.cores = [Color(1.0, 0.26, 0.12), Color(1.0, 0.86, 0.55)]; m.rito.sozinho = Game.auto; await m.rito.conduz("", plano, [tr], func(u: float) -> void: copo.lume = 1.0 + 1.6 * u, 0.9); m.rito.cores = antes; m.rito.guarda(); plano.queue_free(); j.corpo.base("loco", 0.3)
	# ---- de mão em mão
	Sound.toca("completo", 2.0, 0.8); Sound.toca("bronze", -4.0, 0.9); fx.clarao(b + Vector3(0, 0.4, 0.2), 9.0, 1.0, 1.3, 1.6); cam.treme(0.5); Sound.musica("amanhecer", 1.4); cam.cena(o + Vector3(0.3, 3.9, 12.2), o + Vector3(0.3, 0.9, -2.6), 2.2, 46.0); t.enxuga(2.4); for f: Node3D in Game.nivel.gelo.fogos(): if f.estado == "apagada" and absf(f.global_position.x - x) < 4.0: f._acesa()
	hud.voz.ja(p.onda[0], p.onda[1])
	var l: Array = t.gente().filter(func(g: FrozenPerson) -> bool: return not Thaw.acordada(g) and g.mov != "ajoelhada" and g.position.x < 262.0); var r := 0.0; var anel := 0.0
	var W := load("res://scripts/story/warm_walk.gd"); for i in 4:
		var c: MeshInstance3D = W.new()._circulo(); Game.nivel.add_child(c); c.global_position = b + Vector3(0, 0.03 + 0.004 * i, 0); c.scale = Vector3.ONE * 0.1; var mc: StandardMaterial3D = c.material_override; mc.albedo_color.a = 0.0; var tc := c.create_tween(); tc.tween_interval(0.55 * i); tc.tween_property(mc, "albedo_color:a", 0.9, 0.1); tc.tween_property(c, "scale", Vector3.ONE * 22.0, 2.9).set_trans(Tween.TRANS_SINE); tc.parallel().tween_property(mc, "albedo_color:a", 0.0, 2.9).set_ease(Tween.EASE_IN); tc.tween_callback(c.queue_free)
	while r < 46.0:
		await m.get_tree().process_frame; if not m.is_inside_tree(): await m.nunca
		var dt := m.get_process_delta_time(); r += dt * 9.0 * (4.0 if Game.auto else 1.0); anel -= dt
		for g: FrozenPerson in l.duplicate(): if absf(g.position.x - x) + 0.4 * absf(g.position.z) < r: l.erase(g); Thaw.acorda(g, "palmas" if g.mov.begins_with("danca") else "")
		if anel <= 0.0 and r < 26.0: anel = 0.10; for s: float in [-1.0, 1.0]: fx.respingo(Vector3(x + s * r, chao(x + s * r) + 0.1, randf_range(-3.5, 2.0)), Vector3.UP, 2.6, 4, [Color("ffb45a"), Color("fff1cf")], 0.10, 0.9)
	copo.lume = 1.0; Sound.toca("premio", -2.0)
	for q: Array in p.rostos:
		var y := chao(q[0]); cam.cena(Vector3(float(q[0]) + float(q[1]), y + 1.75, 5.4), Vector3(float(q[0]) + float(q[1]), y + 0.72, -2.8), 0.9, 40.0); await espera(0.7); await falas(q[2])
	hud.cala(); cam.cena(o + Vector3(-0.2, 2.5, 9.6), o + Vector3(-0.2, 0.7, -0.6), 1.2, 44.0); Copo.na_mao(j); await falas(p.fim); hud.cala()
