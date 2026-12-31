extends "res://tools/testes/diversao.gd"
## Fotografa o Mar de Areia (capítulo 10) e mede chamadas e triângulos em cada ponto.
## Com tela: --robo --capitulo=10 --missao=4 --fotos=pasta --pontos=4,18,46:-1 [--toldos] [--lampadas] [--limpa] --criterios=res://tools/testes/fotos_deserto.gd
func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes): await _quadro()
	pasta = Game.valor("fotos"); DirAccess.make_dir_recursive_absolute(pasta); Game.auto = true; await _seg(1.5)
	while Game.cena or Game.jogador == null or not Game.jogador.livre(): await _quadro()      # deixa a cena de abertura passar
	Game.auto = false; var j := Game.jogador; if Game.missoes: Game.missoes._muro = 900.0; Game.missoes._atras = -100.0; Game.missoes._limites()
	if Game.pedido("toldos"): for k: String in Game.nivel.lacunas: Game.nivel.lacunas[k].ja()
	if Game.pedido("lampadas"): for q: String in Game.nivel.lampadas: Game.nivel.lampadas[q].ja("acesa")
	if Game.pedido("pinta"):                                                             # um toldo sendo pintado, e o mesmo toldo pronto
		await _seg(4.5); Game.auto = true; var g: Node3D = Game.nivel.lacunas[Game.valor("pinta")]; j.aparece(Vector3(g.d.x - 2.0, Game.nivel.altura(g.d.x - 2.0) + 0.05, 0.2), 1.0); await _seg(0.5); Game.cam.salta(); await _quadro(); await _quadro()
		if not Game.missoes._pintando: Game.missoes._pinta_lacuna(g)                      # a própria missão pode já ter pedido
		var passou := 0.0; for k: float in [0.12, 0.62, 1.0]:
			while g._k < k and passou < 60.0: await _quadro(); passou += 1.0 / 30.0
			if k == 1.0: await _seg(2.2)
			RenderingServer.render_loop_enabled = true; for i in 5: await _quadro()
			await _foto("toldo_%.2f" % k); print("FOTO toldo %.2f em %.1f s, tinta %.0f" % [g._k, passou, j.tinta.valor])
		Game.auto = false
	for q: String in Game.valor("pontos").split(","):
		var p := q.split(":"); var x := float(p[0]); Game.missoes.alvo_x = 9999.0; j.set_limites(Vector2(-1000, 1000)) if j.has_method("set_limites") else null; j.aparece(Vector3(x, Game.nivel.altura(x) + 0.05, float(p[2]) if p.size() > 2 else 0.2), float(p[1]) if p.size() > 1 else 1.0)
		await _seg(0.4); Game.cam.salta(); await _seg(2.4); Game.nivel._passa = 1.0; if Game.pedido("limpa"): Game.hud.visible = false
		RenderingServer.render_loop_enabled = true; for i in 5: await _quadro()
		var r := RenderingServer; print("x %s: %d chamadas, %d triângulos" % [p[0], r.get_rendering_info(r.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME), r.get_rendering_info(r.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME)]); await _foto("d_%s" % p[0]); Game.hud.visible = true
	print("textura %.0f MB, memória de vídeo %.0f MB" % [RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED) / 1048576.0, RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_VIDEO_MEM_USED) / 1048576.0]); get_tree().quit()
