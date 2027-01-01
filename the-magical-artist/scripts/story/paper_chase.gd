extends StoryScene
## O vento leva os mapas dele (capítulo 24, jogada): alcançar as folhas no ar. Elas fogem um pouco, cansam e deixam pegar; a última é pequena, dobrada, com um fio roxo.
## passo: {xs: [x de cada folha], ate, falas: [[quem, texto]...] a cada folha, ultima: [quem, texto] quando a última levanta voo}
func _cena(p: Dictionary) -> void:
	var xs: Array = p.xs; var ate: float = p.ate; var n := xs.size(); var total := n; var l: Array = []; Sound.toca("vento", -2.0, 1.2); Sound.toca("papel", 2.0, 0.9)
	for k in n:
		var f := LooseSheet.new(); Game.nivel.add_child(f); var o := j.global_position + Vector3(-1.5, 1.6, -0.4); f.global_position = o; var d := Vector3(xs[k], chao(xs[k]) + 1.5, 0.1); f.create_tween().tween_property(f, "global_position", d, 1.1 + 0.16 * k).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_OUT); l.append({"f": f, "x": float(xs[k]), "foge": 0, "t": randf() * 5.0, "ult": k == n - 1}); if k == n - 1: f.scale = Vector3.ONE * 0.62
	await espera(0.7); var pegou := 0; var fio := 0.0
	while pegou < total:
		await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
		var dt := m.get_physics_process_delta_time(); var c := j.global_position; var perto: Dictionary = {}; fio -= dt; if fio < 0.0: fio = 0.2; fx.respingo(Vector3(c.x + randf_range(-5, 7), chao(c.x) + randf_range(0.5, 3.0), randf_range(-1, 2)), Vector3(1, 0.05, 0), 6.0, 2, [Color("ffffff"), Color("e4effa")], 0.08, 0.9, 0.1)
		for q: Dictionary in l:
			if q.ult and pegou < total - 1: q.f.global_position.y = chao(q.x) + 3.4 + 0.3 * sin(q.t); q.t += dt; continue      # a pequena espera as outras, alta demais para pegar
			if perto.is_empty() or absf(q.x - c.x) < absf(perto.x - c.x): perto = q
			q.t += dt; q.f.global_position = q.f.global_position.lerp(Vector3(q.x, chao(q.x) + 1.15 + 0.22 * sin(q.t * 2.0), 0.15), minf(dt * 4.5, 1.0)); var d: float = absf(q.x - c.x)
			if d < 1.7 and q.foge < (2 if q.ult else 1): q.foge += 1; q.x = clampf(q.x + 3.4 * (1.0 if c.x < q.x or q.x < ate - 12.0 else -1.0), c.x - 9.0, ate); Sound.toca("papel", -6.0, 1.3)
			elif d < 0.95 and Vector2(q.f.global_position.x - c.x, q.f.global_position.y - c.y - 1.0).length() < 1.35:
				l.erase(q); pegou += 1; Sound.toca("papel", 0.0, 1.1); fx.respingo(q.f.global_position, Vector3.UP, 2.4, 10, [Color("f7eed6"), Color("7fd8ff")], 0.08, 0.6); q.f.queue_free(); hud.objetivo("%s (%d de %d)" % [p.get("objetivo", "Pegue os mapas"), pegou, total])
				if pegou <= p.falas.size(): hud.voz.ja(p.falas[pegou - 1][0], p.falas[pegou - 1][1])
				if pegou == total - 1 and p.has("ultima"): _avisa(p.ultima)
				break
		m.alvo_x = perto.x if not perto.is_empty() else c.x
	m.alvo_x = INF
func _avisa(t: Array) -> void: await m.get_tree().create_timer(2.2, false).timeout; if m.is_inside_tree(): hud.voz.ja(t[0], t[1])
