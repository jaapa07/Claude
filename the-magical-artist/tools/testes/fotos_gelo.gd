extends "res://tools/testes/diversao.gd"
## Fotografa o reino do gelo de perto. --robo --capitulo=19 --fotos=pasta --vistas=x:y:z:px:py:pz:fov,... --criterios=res://tools/testes/fotos_gelo.gd [--lampadas] [--frio=80]
## x, y, z: a câmera (y a partir do chão em px); px, py, pz: para onde olha.
func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes): await _quadro()
	pasta = Game.valor("fotos"); DirAccess.make_dir_recursive_absolute(pasta); Game.auto = true; await _seg(1.5)
	while Game.cena or Game.jogador == null or not Game.jogador.livre(): await _quadro()
	Game.auto = false; var j := Game.jogador; Game.missoes._muro = 900.0; Game.missoes._atras = -100.0; Game.missoes._limites(); Game.missoes.alvo_x = 9999.0; j.set_limites(Vector2(-1000, 1000)) if j.has_method("set_limites") else null
	if Game.pedido("lampadas"): for q: String in Game.nivel.lampadas: Game.nivel.lampadas[q].ja("acesa")
	var n := 0
	for q: String in Game.valor("vistas").split(","):
		var p := Array(q.split(":")).map(func(t: String) -> float: return float(t)); var y := Game.nivel.altura(p[3]); j.aparece(Vector3(p[3] + (p[7] if p.size() > 7 else 2.2), Game.nivel.altura(p[3] + (p[7] if p.size() > 7 else 2.2)) + 0.05, 0.4), -1.0); await _seg(0.5); Game.cam.salta(); await _seg(1.0)
		if Game.pedido("frio"): Game.nivel.gelo.valor = float(Game.valor("frio")); Game.nivel.gelo._borda.k = smoothstep(42.0, 100.0, Game.nivel.gelo.valor)
		else: Game.hud.visible = false
		Game.cam.cena(Vector3(p[0], y + p[1], p[2]), Vector3(p[3], y + p[4], p[5]), 0.0, p[6]); await _quadro(); await _quadro()
		RenderingServer.render_loop_enabled = true; for i in 5: await _quadro()
		await _foto("g_%d" % n); n += 1
	get_tree().quit()
