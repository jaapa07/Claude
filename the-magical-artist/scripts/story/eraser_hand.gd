extends StoryScene
## Uma sombra comprida demais entra na duna e apaga, uma por uma, as pegadas que eles deixaram. Não ataca, não fala, não tem dono.
## passo: {de, ate (pegadas), x (onde eles param), antes, ve, meio, vai, fim}

func _cena(p: Dictionary) -> void:
	var s: Node3D = load("res://scripts/story/sand_marks.gd").new(); Game.nivel.add_child(s); var n: int = s.pegadas(p.de, p.ate, 0.35, 0.44, Color("5a2f38")); for i in n: s.mostra(i, 1.0)
	var x: float = p.x; await j.vai_para(Vector3(x, chao(x), 0.4), 3.0); j.vira(Vector3(p.de, 0, 0)); var meio: float = lerpf(p.de, p.ate, 0.45); var y := chao(meio); cam.cena(Vector3(meio + 2.4, y + 4.4, 8.8), Vector3(meio + 0.6, y + 0.5, -0.4), 1.5, 46.0); await falas(p.get("antes", [])); hud.cala()
	var mt: StandardMaterial3D = s.folha(load("res://assets/environments/deserto/mao.webp"), Color(0.10, 0.03, 0.22, 0.0)); var est := {"x": float(p.ate) + 2.4, "z": -2.6, "g": 62.0, "d": 0.0}; var poe := func() -> void: if is_instance_valid(s): s.deita(Vector2(est.x, est.z), est.g, 11.5, 6.4, est.d)
	poe.call(); Sound.musica("", 1.6); Sound.toca("sombra", -2.0, 0.55); s.create_tween().tween_property(mt, "albedo_color:a", 0.86, 1.4); anima(penumbra, 0.0, 0.22, 1.4); anima(func(v: float) -> void: est.z = v; poe.call(), -2.6, 1.9, 2.0); await espera(1.9); await falas(p.get("ve", [])); hud.cala()
	var falta := n; var passadas := 3                                                        # três passadas de mão, da ponta para a porta
	for k in passadas:
		var de: float = est.x; var ate := lerpf(float(p.ate) + 1.0, float(p.de) - 0.6, float(k + 1) / passadas); Sound.toca("raspa", 0.0, 0.95 + 0.05 * k); var varre := func(u: float) -> void:
			est.x = lerpf(de, ate, u); est.z = 1.9 - 0.5 * sin(PI * u); est.g = 62.0 + 16.0 * sin(PI * u); est.d = -0.7 * sin(PI * u); poe.call()
			if is_instance_valid(s): for i in n: if is_instance_valid(s) and s.forca(i) > 0.9 and s.xs[i] > est.x - 0.5: s.create_tween().tween_method(func(v: float) -> void: s.mostra(i, v), 0.89, 0.0, 0.5)
		anima(varre, 0.0, 1.0, 1.15); for q in 3: await espera(0.33); fx.respingo(Vector3(est.x, chao(est.x) + 0.05, 0.6), Vector3(-1, 0.5, 0.2), 2.4, 8, [Color("7a4a4a"), Color("d99a78")], 0.06, 0.8)
		await espera(0.35); falta -= 1; if k < (p.get("meio", []) as Array).size(): hud.voz.ja(p.meio[k][0], p.meio[k][1]); await espera(1.0)
	cam.cena(Vector3(x - 2.0, chao(x) + 3.2, 7.2), Vector3(x - 2.0, chao(x) + 0.45, 0), 1.3, 42.0); var de2: float = est.x; anima(func(u: float) -> void: est.x = lerpf(de2, x - 1.5, u); est.z = lerpf(1.9, 1.0, u); est.g = lerpf(62.0, 24.0, u); poe.call(), 0.0, 1.0, 1.8); await espera(2.0); await falas(p.get("vai", [])); hud.cala()
	anima(func(u: float) -> void: est.z = lerpf(1.0, -7.0, u); est.x = x - 1.5 - 3.0 * u; mt.albedo_color.a = 0.80 * (1.0 - u); poe.call(), 0.0, 1.0, 1.8); Sound.toca("sombra", -8.0, 0.8); anima(penumbra, 0.22, 0.0, 1.8); await espera(1.9); s.queue_free(); await falas(p.get("fim", [])); hud.cala()
