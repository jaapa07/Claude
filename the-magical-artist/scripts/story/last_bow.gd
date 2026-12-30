extends StoryScene
## O Contrarregra vencido levanta o próprio véu, entrega o que guardava e agradece à plateia. passo: {x, veu: [falas], entrega: [falas], fim: [falas]}

func _cena(p: Dictionary) -> void:
	var e: StagehandEnemy = null; Game.invocacoes.limpa()
	for q in Game.combate.inimigos: if q is StagehandEnemy: e = q
	var x: float = p.x; var y := chao(x)
	if e == null: e = Game.combate.cria("contrarregra", Vector3(x, y, 0), {}); e.poe_em(Vector3(x, 0, -0.6)); e.rendido = true; e.muda("caido")
	Sound.musica("exploracao", 2.4); e.quer = Vector3(x, 0, -0.7); await j.vai_para(Vector3(x - 2.9, y, 0.7), 3.0); j.vira(Vector3(x, y, 0)); cam.cena(Vector3(x - 0.9, y + 1.7, 7.2), Vector3(x - 0.7, y + 1.15, 0), 1.2, 38.0); await espera(1.0)
	e.estado = "espera"; e.maos.L = Vector3.INF; e.maos.R = Vector3.INF; e.baixo = 1.0; await espera(1.0); var tw := e.create_tween(); tw.tween_property(e, "_sem_capuz", 1.0, 1.4).set_trans(Tween.TRANS_SINE); Sound.toca("papel", -2.0, 0.7); await espera(1.5); await falas(p.get("veu", [])); hud.cala()
	var f := MaskFace.new(true); Game.nivel.add_child(f); f.scale = Vector3.ONE * 0.46; var de := e.corpo + Vector3(-0.4, 1.3, 0.8); f.global_position = de; e.maos.R = Vector3(x - 1.5, y + 1.05, 0.7); Sound.toca("nota_alta", -8.0, 0.8); var t2 := f.create_tween(); t2.tween_property(f, "global_position", Vector3(x - 1.55, y + 1.42, 0.85), 1.0).set_trans(Tween.TRANS_SINE); await espera(1.1); fx.clarao(f.global_position, 1.6, 0.6, 0.6, 0.8); await falas(p.get("entrega", [])); hud.cala()
	var t3 := f.create_tween().set_parallel(); t3.tween_property(f, "global_position", j.corpo.livro.centro(), 0.6); t3.tween_property(f, "scale", Vector3.ONE * 0.05, 0.6); t3.chain().tween_callback(f.queue_free); Sound.toca("papel", -4.0, 1.2); e.maos.R = Vector3.INF; await espera(0.8)
	e.reverencia = 1.0; for k in 5: Sound.toca("tampa", -6.0, randf_range(1.1, 1.6)); await espera(0.12)
	await espera(0.9); await falas(p.get("fim", [])); hud.cala(); e.reverencia = 0.0; Sound.toca("fio", 0.0, 0.7); var t4 := e.create_tween(); t4.tween_method(func(v: float) -> void: e.rig.param("azul", v), 0.0, 1.0, 0.8); t4.tween_method(func(v: float) -> void: e.rig.param("derrete", v), 0.0, 1.0, 1.0); await espera(1.7); fx.respingo(e.corpo + Vector3(0, 1.0, 0), Vector3.UP, 4.0, 26, InkFx.AZUL, 0.12, 1.0); Game.combate.tira(e); e.queue_free(); await espera(0.3)
