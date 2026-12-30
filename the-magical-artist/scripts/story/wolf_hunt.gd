extends StoryScene
## A caçada (jogada): o lobo corre, salta raízes e vãos e sempre espera um pouco antes de sumir na neblina. Quem está atrás dele somos nós.
## passo: {paradas: [{ate: [[x, "corre" | "salta", z]...], perto, fala: [quem, texto]}]}. Em cada parada ele olha para trás até o Sakray chegar a `perto` metros.

func _cena(p: Dictionary) -> void:
	var l := m.bichos.lobo; if l == null: return
	l.olha(j); var conta := 0
	for q: Dictionary in p.paradas:
		for a: Array in q.ate:
			var o := m.bichos.ponto(a[0], a[2] if a.size() > 2 else -0.3)
			if a[1] == "salta": Sound.toca("bote", -8.0, 0.7); await l.salta(o, 1.7, clampf(absf(o.x - l.global_position.x) / 10.0, 0.45, 0.9))
			else: Sound.toca("galope", -8.0); await l.vai_para(o, a[1])
			if not m.is_inside_tree(): await m.nunca
		conta += 1; fx.respingo(l.global_position, Vector3.UP, 2.6, 9, InkFx.BRANCO, 0.09, 0.6); if q.has("fala"): hud.voz.fala(q.fala[0], q.fala[1])
		if q.get("livre", false): continue
		l.vira(j.global_position); var t := 0.0; var perto: float = q.get("perto", 5.4); m.alvo_x = l.global_position.x - (perto - 1.0) * signf(l.global_position.x - j.global_position.x)
		while absf(l.global_position.x - j.global_position.x) > perto or not j.livre() or not j.is_on_floor():
			await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
			t += m.get_physics_process_delta_time(); if t > 6.5: t = 0.0; l.gesto(["fareja", "uiva"][conta % 2], 1.6)                          # ele chama: está esperando mesmo
		Sound.toca("rosna", -12.0, 1.25)
	m.alvo_x = INF
