extends StoryScene
## O Contrarregra é chamado lá de cima e sai de cena. passo: {x, falas}

func _cena(p: Dictionary) -> void:
	var e: StagehandEnemy = null; Game.invocacoes.limpa()
	for q in Game.combate.inimigos: if q is StagehandEnemy: e = q
	if e:
		e.estado = "espera"; e.espera_cena = true; e.segura = true; e.alvejavel = false; e.maos.L = Vector3.INF; e.maos.R = Vector3.INF; var c := e.corpo; var y := chao(c.x); cam.cena(Vector3(c.x - 0.6, y + 2.0, 9.4), Vector3(c.x - 0.3, y + 2.4, 0), 0.8, 42.0); Sound.toca("tambor", 0.0, 0.5); await espera(1.0)
		e._yaw = 0.0; Sound.toca("tambor", 0.0, 0.5); await espera(0.7); Sound.toca("fio", 0.0, 0.6); var t := e.create_tween(); t.tween_property(e, "sobe", 8.0, 1.0).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN); await espera(1.05); Game.combate.tira(e); e.queue_free()
	await falas(p.get("falas", []))
