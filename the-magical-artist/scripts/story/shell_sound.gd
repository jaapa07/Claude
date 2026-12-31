extends StoryScene
## Escutar a areia (jogada): de noite há onda quebrando lá embaixo. Quanto mais perto do lugar certo, mais alta, e a areia mostra o anel dela. Cavar no lugar errado rende gotas; o certo guarda uma concha.
## passo: {montes: [x...], certo: i, z, golpes, dica, falas: {"perto": .., "cava": ..}, vazio: [[quem, texto]...], sussurro, antes, ouve, fim, rastro: [de, ate]}

func _cena(p: Dictionary) -> void:
	var certo: float = p.montes[p.certo]; var z: float = p.get("z", 0.3); var montes := {}; var erros := 0; var t := 0.0; var fez := false; var disse := false
	for x: float in p.montes: montes[x] = _monte(x, z)
	while not fez:
		await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
		var x := j.global_position.x; t -= m.get_physics_process_delta_time(); m.alvo_x = certo; var longe := absf(certo - x)
		if t <= 0.0: t = 3.6; Sound.toca("onda_longe", lerpf(0.0, -20.0, clampf(longe / 12.0, 0.0, 1.0))); var q := Vector3(certo, chao(certo) + 0.06, z); for k in 2: fx.onda(q, 1.4 + 0.8 * k + 0.25 * erros, Color("7fb4ff"), 1.4 + 0.5 * k, 0.07)
		if not disse and longe < 3.4 and p.falas.has("perto"): disse = true; hud.voz.fala(p.falas.perto[0], p.falas.perto[1])
		var aqui := INF; for k: float in montes: if absf(k - x) < 0.95: aqui = k
		m.convite_extra = "Cavar" if aqui != INF and j.livre() and j.is_on_floor() else ""
		if m.convite_extra == "" or not Input.is_action_just_pressed("usar"): continue
		m.convite_extra = ""; m.alvo_x = INF; hud.oferece(""); m.entra_cena(); var o := Vector3(aqui, chao(aqui) + 0.1, z); j.vira(o); cam.cena(o + Vector3(-0.9, 1.5, 4.8), o + Vector3(-0.3, 0.5, 0), 0.6, 38.0); var monte: Node3D = montes[aqui]; montes.erase(aqui)
		for k in 3: j.corpo.base("pegar", 0.1, 1.5); Sound.toca("areia", 0.0, 0.9 + 0.08 * k); fx.respingo(o, Vector3(0.3 * (k - 1), 1, 0.2), 3.0, 14, [Color("8a6a58"), Color("cdb08a")], 0.10, 0.6, 0.6); monte.create_tween().tween_property(monte, "scale", Vector3(1, maxf(1.0 - 0.34 * (k + 1), 0.05), 1), 0.2); await espera(0.42)
		j.corpo.base("loco", 0.3)
		if is_equal_approx(aqui, certo): fez = true; monte.queue_free(); await _acha(p, o)
		else:
			erros += 1; Game.combate.gotas.solta(o + Vector3(0, 0.5, 0.2), 4); await espera(0.3); await m.sai_cena(0.5); var f: Array = p.sussurro if erros >= 2 else p.vazio[0]; hud.voz.ja(f[0], f[1]); t = 0.4
	m.alvo_x = INF; m.convite_extra = ""

func _monte(x: float, z: float) -> Node3D:
	var n := MeshInstance3D.new(); var e := SphereMesh.new(); e.radius = 0.62; e.height = 0.52; e.radial_segments = 14; e.rings = 6; e.is_hemisphere = false; n.mesh = e; n.material_override = load("res://scripts/world/desert.gd").areia(); n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; Game.nivel.add_child(n); n.position = Vector3(x, chao(x) - 0.03, z); return n

func _acha(p: Dictionary, o: Vector3) -> void:
	var c := WorldKit.peca("ds_concha"); Game.nivel.add_child(c); c.global_position = o - Vector3(0, 0.3, 0); c.rotation_degrees = Vector3(0, -14, 20); c.scale = Vector3.ONE * 0.8; var luar := StandardMaterial3D.new(); luar.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; luar.blend_mode = BaseMaterial3D.BLEND_MODE_ADD; luar.vertex_color_use_as_albedo = true; luar.albedo_color = Color(0.42, 0.50, 0.62); c.material_overlay = luar; Sound.toca("concha"); fx.clarao(o + Vector3(0, 0.5, 0.2), 2.2, 0.6, 0.8, 1.1); var tw := c.create_tween(); tw.tween_property(c, "global_position", o + Vector3(-1.0, 0.95, 0.6), 1.1).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); cam.cena(o + Vector3(-1.1, 1.25, 3.9), o + Vector3(-0.75, 0.62, 0.2), 1.1, 38.0); await espera(1.3)
	var v: Villager = m.gente.get("menina"); if v: v.segue(0.0); v.vai(o.x - 1.9)
	await falas(p.get("antes", [])); hud.cala(); var a: Vector3 = v.cabeca() + Vector3(0.10 * v.lado, -0.22, 0.32) if v else o + Vector3(-1.2, 1.0, 0.2)
	if v: m.conversa(v.centro() + Vector3(0, 0.15, 0), j.centro(), 1.0, 3.2, 0.25, 0.4)
	c.create_tween().tween_property(c, "global_position", a, 0.9).set_trans(Tween.TRANS_SINE); c.create_tween().tween_property(c, "scale", Vector3.ONE * 0.5, 0.9); await espera(1.0); Sound.toca("onda_longe", 0.0, 1.1); await espera(1.6); await falas(p.ouve); hud.cala()
	c.create_tween().tween_property(c, "global_position", j.corpo.mao("L") + Vector3(0, 0.12, 0.1), 0.5); await espera(0.7)
	var s: Node3D = load("res://scripts/story/sand_marks.gd").new(); Game.nivel.add_child(s); s.pegadas(p.rastro[0], p.rastro[1], 0.6, 0.62, Color("bcd8ff")); s.anda(0.22); var mx: float = lerpf(p.rastro[0], p.rastro[1], 0.4); cam.cena(Vector3(mx - 2.4, chao(mx) + 2.2, 6.6), Vector3(mx - 0.9, chao(mx) + 0.6, 0), 1.6, 42.0); for k in 6: Sound.toca("areia", -14.0, 1.4 + 0.05 * k); await espera(0.44)
	await falas(p.get("fim", [])); hud.cala()
