extends "res://tools/testes/diversao.gd"
## Fotografa o Sedento (capítulo 10): cada gesto de perto e uma vista em cena. --robo --capitulo=10 --rascunho=... --fotos=pasta --pontos=nasce:0.5,parado:1.2 --criterios=res://tools/testes/fotos_sedento.gd [--x=26] [--longe]
func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes): await _quadro()
	pasta = Game.valor("fotos"); DirAccess.make_dir_recursive_absolute(pasta); Game.auto = false; await _seg(1.5); var j := Game.jogador; Game.missoes.alvo_x = 9999.0; var x := float(Game.valor("x")) if Game.pedido("x") else 26.0; var y: float = Game.nivel.altura(x)
	j.aparece(Vector3(x - 2.1, Game.nivel.altura(x - 2.1) + 0.05, 0.1), 1.0); await _seg(0.4); Game.cam.salta(); await _seg(1.5)
	for q: String in Game.valor("pontos").split(","):
		var p := q.split(":"); Game.combate.limpa(); var e: InkEnemy = Game.combate.cria("sedento", Vector3(x, y, 0.0), {"espera_cena": true, "lado": -1.0, "nasce_t": 0.0}); e.vida = 9999.0; j.inv = 99.0
		if p[0] != "nasce":
			await _seg(2.3)
			match p[0]:
				"parado": pass
				"seca": e.derruba_chapeu(1.0); e.muda("dano")
				"chapeu": e.derruba_chapeu(1.0); e.muda("dano")
				"morre": e.morre()
				_: e.muda(p[0])
		j.inv = 99.0; await _seg(float(p[1])); Engine.time_scale = 0.001; Game.hud.visible = Game.pedido("longe")
		if not Game.pedido("longe"): var c := e.global_position; c.y = Game.nivel.altura(c.x); Game.cam.cena(c + Vector3(-0.5, 1.45, 4.6), c + Vector3(-0.15, 1.18, 0), 0.0, 42.0)
		RenderingServer.render_loop_enabled = true; for i in 6: await _quadro()
		var r := RenderingServer; print("x %s: %d chamadas, %d triângulos" % [q, r.get_rendering_info(r.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME), r.get_rendering_info(r.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME)]); await _foto("s_%s_%s" % [p[0], p[1]]); Engine.time_scale = 1.0; Game.cam.volta(0.0); Game.hud.visible = true
	get_tree().quit()
