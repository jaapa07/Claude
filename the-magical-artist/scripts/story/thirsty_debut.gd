extends StoryScene
## A estreia do Sedento (capítulo 10), no porão: um chapéu no chão que não estava ali. Ele sai de baixo da esteira, bebe a tinta escorrida da lista e foge para fora.
## passo: {modo: "poe" | "", x, z, antes, bebe, foge}

func _cena(p: Dictionary) -> void:
	var x: float = p.x; var z: float = p.get("z", -0.6); var o := Vector3(x, chao(x), z); cam.cena(o + Vector3(-1.4, 1.2, 4.6), o + Vector3(0.1, 0.55, 0), 1.0, 38.0); await j.vai_para(o + Vector3(-3.0, 0, 0.5), 3.0); j.vira(o)
	var e: InkEnemy = Game.combate.cria("sedento", o, {"espera_cena": true, "nasce_t": 90.0}); e.lado = -1.0; var tapete := 0.0; await falas(p.get("antes", [])); hud.cala()
	for k in 2: Sound.toca("areia", -10.0, 1.3); for i in 10: tapete = 0.05 * sin(i * 2.4); e.modelo.position.x = tapete; await m.get_tree().process_frame
	await espera(0.5); e.nasce_t = e.t + 0.1; Sound.toca("puxa_ar", -5.0, 0.7); cam.cena(o + Vector3(-1.9, 1.5, 6.2), o + Vector3(-0.2, 1.15, 0), 1.2, 40.0)
	while is_instance_valid(e) and e.estado == "nasce": await m.get_tree().process_frame
	if is_instance_valid(e): e.muda("bebe")
	await espera(1.2); hud.voz.ja(p.bebe[0], p.bebe[1]); fx.flui(o + Vector3(1.6, 1.6, -1.6), func() -> Vector3: return e.centro() if is_instance_valid(e) else o, 7, 0.9, "tinta", 0.11, 0.8); await espera(1.5)
	Sound.toca("rosna", -6.0, 1.2); cam.treme(0.3); await espera(0.5)                                # olha para ele, olha para o livro, e vai embora por baixo
	if is_instance_valid(e): e.set_process(false); Sound.toca("areia", -1.0, 0.8); var y := e.global_position.y; e.create_tween().tween_property(e, "global_position:y", y - 2.6, 0.7).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN); for k in 3: fx.respingo(o + Vector3(0.3 * (k - 1), 0.1, 0.2), Vector3.UP, 3.6, 12, [Color("c99a5e"), Color("f0d6a4")], 0.11, 0.8, 0.5)
	await espera(0.8); Game.combate.tira(e); if is_instance_valid(e): e.queue_free()
	await falas(p.get("foge", [])); hud.cala()
