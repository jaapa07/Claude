extends StoryScene
## A corrida nos telhados: o Contrarregra vai na frente, pendurado, e bate no caminho. Correr, desviar da sombra da mão e não deixar que ele suma.
## passo: {de, ate, frente, falas: [[x, quem, texto]...], larga: [quem, texto]}

func _cena(p: Dictionary) -> void:
	await (load("res://scripts/story/door_fight.gd") as GDScript).call("aquece", m); var a := Vector2(p.de, p.ate); await m.sai_cena(0.4); var ditas := {}
	while m.is_inside_tree():
		var x0 := j.global_position.x; var e: StagehandEnemy = Game.combate.cria("contrarregra", Vector3(x0 + 5.0, chao(x0 + 5.0), 0), {"arena": Vector2(a.x - 4.0, a.y + 12.0)}); e.guia = float(p.get("frente", 5.2)); e.vida_max *= 4.0; e.vida = e.vida_max; m.em_luta = true; j.limite = Vector2(a.x - 3.0, a.y + 2.0); cam.luta = {}; Sound.musica("cacada", 0.6); m.alvo_x = a.y
		while m.is_inside_tree() and j.global_position.x < a.y - 0.6 and j.estado != PlayerController.VENCIDO:
			await m.get_tree().process_frame; m.alvo_x = a.y
			for f: Array in p.get("falas", []): if j.global_position.x > float(f[0]) and not ditas.has(f[2]): ditas[f[2]] = true; hud.voz.ja(f[1], f[2])
		if not m.is_inside_tree(): return
		m.alvo_x = INF
		if j.estado == PlayerController.VENCIDO: await m._caiu(a, {"volta_x": a.x + 0.5}); continue
		e.segura = true; e.alvejavel = false; e.maos.L = Vector3.INF; e.maos.R = Vector3.INF; e.quer.x += 9.0; Sound.toca("fio", 0.0, 0.6); if p.has("larga"): hud.voz.ja(p.larga[0], p.larga[1])
		var t := e.create_tween(); t.tween_property(e, "sobe", 8.0, 1.1).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN); await espera(1.1); Game.combate.tira(e); e.queue_free(); break
	Game.combate.limpa(); m.em_luta = false; Game.dados.marcas.erase(m._chave_da_luta()); m._limites(); await m.entra_cena()
