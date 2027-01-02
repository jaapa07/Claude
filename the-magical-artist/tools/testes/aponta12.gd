extends "res://tools/testes/diversao.gd"
## A {menina} de papel aponta o baú que falta (capítulo 12, em "Continuar explorando"). Sem tela, só confere; com --fotos=pasta, fotografa.
## --robo --toque --capitulo=12 --livre --criterios=res://tools/testes/aponta12.gd
func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes) or not Game.missoes.explorando: await _quadro()
	Game.auto = false; var m := Game.missoes; Game.dados.pedidos = ["menina_de_papel", "marcas_na_pedra"]; Game.dados.marcas.papel_menina = [1, 1]; await _seg(3.0)
	for n: Node in m.pedidos._vivos.values(): n.queue_free()
	m.pedidos._vivos.clear(); await _seg(0.2); var v: PaperChild = m.pedidos.vivo("paper_child"); var erros := 0
	var falta: Array = m.para_abrir().map(func(f: Node3D) -> String: return f.id); print(("ok     " if v and v.feita and v._pipa and not falta.is_empty() else "DEFEITO ") + "quem volta do jogo salvo encontra ela com a pipa; faltam %s" % [falta])
	var x := v.global_position.x + 1.6; Game.jogador.aparece(Vector3(x, Game.nivel.altura(x) + 0.05, 0.6), -1.0); var t := 0.0
	while v._apontou.is_empty() and t < 25.0: await _seg(0.1); t += 0.1
	var ok: bool = not v._apontou.is_empty(); await _seg(0.3); ok = ok and v._clip == "aponta" and v._olha != null and (v._olha as Vector3).x < v.global_position.x; erros += int(not ok)
	print(("ok     " if ok else "DEFEITO ") + "apontou %s para a esquerda em %.1f s; gesto %s; voz: %s" % [v._apontou.keys(), t, v._clip, Game.hud.voz.ocupada()])
	if Game.pedido("fotos"):
		pasta = Game.valor("fotos"); DirAccess.make_dir_recursive_absolute(pasta)
		for i in 4: RenderingServer.render_loop_enabled = true; await _foto("aponta_%d" % i); await _seg(0.35)
	t = 0.0; var foi := v.global_position.x
	while t < 14.0: await _seg(0.2); t += 0.2
	print("depois: x %.1f -> %.1f, gesto %s" % [foi, v.global_position.x, v._clip]); print("APONTA erros=%d" % erros); get_tree().quit()
