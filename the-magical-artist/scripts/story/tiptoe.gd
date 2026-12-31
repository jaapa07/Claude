extends StoryScene
## Na ponta dos pés (capítulo 15, jogada): o gigante respira. Quando ele puxa o ar, anda; quando solta, para. Quem se mexe na hora errada é soprado para trás, sem perder vida.
## passo: {de, ate, respira: segundos de cada meia respiração, falas: {pego, meio, fim}}
func _cena(p: Dictionary) -> void:
	m.quieto = false; var x0: float = p.de; var x1: float = p.ate; var seg: float = p.respira; var t := 0.0; var puxa := true; var folga := 0.45; var erros := 0; var disse := false; var guarda := j.global_position.x; cam.dist = 13.0; hud.dica("mover", "Ande quando ele puxa o ar, pare quando solta"); var gx: float = x1 + 5.0
	while true:
		await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
		var dt := m.get_physics_process_delta_time(); t += dt; var x := j.global_position.x
		if t > (seg if puxa else seg * 0.72):
			t = 0.0; puxa = not puxa; Sound.toca("puxa_ar" if puxa else "vento", -3.0, 0.5); hud.objetivo("Ande" if puxa else "Pare!"); guarda = x
			if not puxa: cam.treme(0.2)
		(load("res://scripts/story/giant_sleeps.gd") as GDScript).call("respira", smoothstep(0.0, seg, t) if puxa else 1.0 - smoothstep(0.0, seg * 0.72, t))
		if fmod(t, 0.12) < dt:                                                             # o ar mostra a hora: o papel corre para ele, e depois volta
			var o := Vector3(randf_range(x - 4.0, gx), chao(x) + randf_range(0.3, 2.4), randf_range(-1.0, 0.8)); fx.respingo(o, Vector3(1.0 if puxa else -1.0, 0.1, 0), 5.0 if puxa else 8.0, 2, [Color("f4ead0"), Color("d8c79c")], 0.08, 0.5, 0.2)
		m.quieto = not puxa or t > seg - 0.35 if puxa else true; m.alvo_x = x1 + 0.4
		if not puxa and t > folga and x > x0 and absf(j.velocity.x) > 0.5 and t < seg * 0.72 - 0.1:
			erros += 1; Sound.toca("sopro", 0.0, 0.6); cam.treme(0.6); j.velocity.x = -9.0; j.velocity.y = 3.0; guarda = maxf(x - 3.4, x0 - 0.6); var tw := j.create_tween(); tw.tween_property(j, "global_position:x", guarda, 0.45).set_ease(Tween.EASE_OUT).set_trans(Tween.TRANS_QUAD); t = folga - 0.5
			if erros <= 2: hud.voz.ja(p.falas.pego[0] if erros == 1 else p.falas.meio[0], p.falas.pego[1] if erros == 1 else p.falas.meio[1])
			folga = minf(folga + 0.12, 0.9); continue
		if not disse and x > lerpf(x0, x1, 0.45): disse = true; hud.voz.fala(p.falas.meio[0], p.falas.meio[1])
		if x >= x1: break
	m.quieto = false; m.alvo_x = INF; hud.tira_dica(); hud.voz.ja(p.falas.fim[0], p.falas.fim[1]); Sound.toca("completo")
