extends "res://tools/testes/diversao.gd"
## O frio do reino do gelo: avisa, gasta a vida até 25% e para; perto do fogo passa. Sem tela: --robo --capitulo=19 --missao=1 --criterios=res://tools/testes/frio.gd
func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes): await _quadro()
	Game.auto = true; await _seg(1.5)
	while Game.cena or Game.jogador == null or not Game.jogador.livre(): await _quadro()
	Game.auto = false; var j := Game.jogador; var g: Cold = Game.nivel.gelo; Game.missoes._muro = 900.0; Game.missoes._atras = -100.0; Game.missoes._limites(); Game.missoes.alvo_x = 9999.0
	j.aparece(Vector3(37.0, Game.nivel.altura(37.0) + 0.05, 0.4), 1.0); j.vida = Game.dados.vida_max; g.valor = 0.0; var t := 0.0; var marcas := {}
	while t < 80.0:
		await get_tree().physics_frame; t += get_physics_process_delta_time()
		for k in [35.0, 50.0, 70.0, 90.0, 100.0]: if g.valor >= k and not marcas.has(k): marcas[k] = snappedf(t, 0.1)
	var piso := j.vida / float(Game.dados.vida_max); print("FRIO chegou a: ", marcas, " | vida depois de 80 s parado: %.2f do total | estado vencido: %s" % [piso, j.estado == PlayerController.VENCIDO])
	Game.nivel.lampadas["fogo_porto"].ja("acesa"); j.aparece(Vector3(30.6, Game.nivel.altura(30.6) + 0.05, 0.4), 1.0); t = 0.0
	while g.valor > 0.0 and t < 10.0: await get_tree().physics_frame; t += get_physics_process_delta_time()
	print("FRIO perto do fogo some em %.1f s" % t); print("RESULTADO frio %s" % ("ok" if absf(piso - 0.25) < 0.02 and t < 3.0 and marcas.size() == 5 else "RUIM")); get_tree().quit()
