extends "res://tools/testes/diversao.gd"
## Confere as regras do sol e do Sedento (capítulo 10), sem tela: a tinta seca até o fundo e nunca tira vida, a sombra devolve, sem tinta o livro não abre e a arma bate; ele perde o chapéu, seca, vai buscar, veste, e usa o toldo pintado; o toldo ajuda depois de dois tropeços.
## godot --headless --path . --fixed-fps 60 -- --robo --capitulo=10 --missao=1 --criterios=res://tools/testes/sedento_sol.gd
var ruins := 0
func _diz(ok: bool, s: String) -> void: print("%s %s" % ["OK     " if ok else "DEFEITO", s]); ruins += int(not ok)
func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes): await _quadro()
	Game.auto = true; var m := Game.missoes; var j := Game.jogador; m.set("alvo_x", INF)
	while Game.cena or int(Game.dados.passo) < 10: await _quadro()
	Game.auto = false; for x: Array in [[8.0, "sol"], [3.6, "sombra da vela"], [18.0, "toldo sem pano"]]:
		m._muro = 200.0; m._atras = -100.0; m._limites(); j.aparece(Vector3(x[0], Game.nivel.altura(x[0]) + 0.05, 0.3), 1.0); j.tinta.valor = 40.0; var v := j.vida; await _seg(3.0); print("  %s: tinta 40 -> %.1f em 3 s, vida %.0f -> %.0f" % [x[1], j.tinta.valor, v, j.vida]); _diz(j.vida >= v and (j.tinta.valor > 60.0 if x[0] == 3.6 else j.tinta.valor < 30.0), "sol e sombra em x %.1f" % x[0])
	await _seg(8.0); var d: Node3D = Game.nivel.deserto; _diz(absf(j.tinta.valor - d.FUNDO) < 0.6, "no sol a tinta para no fundo (%.1f)" % j.tinta.valor); _diz(Game.invocacoes.impede("lanterna") == "tinta", "sem tinta o livro não abre (%s)" % Game.invocacoes.impede("lanterna"))
	# a arma bate com o tinteiro no fundo
	var e: InkEnemy = Game.combate.cria("sedento", Vector3(20.4, Game.nivel.altura(20.4), 0.2), {"espera_cena": true}); await _seg(2.4); j.aparece(Vector3(19.2, Game.nivel.altura(19.2) + 0.05, 0.2), 1.0); await _seg(0.5); var antes := e.vida; for k in 5: Input.action_press("atacar"); await _seg(0.08); Input.action_release("atacar"); await _seg(0.3)
	_diz(e.vida < antes, "a arma bate sem tinta (%.0f -> %.0f)" % [antes, e.vida]); Game.combate.limpa(); await _seg(0.5)
	# o chapéu: cai, ele seca, vai buscar e veste
	j.aparece(Vector3(14.0, Game.nivel.altura(14.0) + 0.05, 0.2), 1.0); e = Game.combate.cria("sedento", Vector3(23.6, Game.nivel.altura(23.6), 0.2), {}); await _seg(2.4); e.call("derruba_chapeu", 1.0); e.muda("dano"); j.inv = 99.0; var t := 0.0; var secou := false
	while t < 14.0 and not e.get("chapeu"): await _quadro(); t += 1.0 / 60.0; secou = secou or e.estado == "seca"
	_diz(secou and e.get("chapeu"), "sem chapéu ele seca, busca e veste de novo (%.1f s)" % t); Game.combate.limpa(); await _seg(0.4)
	# o toldo pintado também serve a ele
	Game.nivel.lacunas["toldo_1"].ja(); e = Game.combate.cria("sedento", Vector3(22.4, Game.nivel.altura(22.4), 0.2), {}); await _seg(2.4); e.call("derruba_chapeu", 1.0); e.get("solto").queue_free(); e.muda("dano"); t = 0.0
	while t < 12.0 and not (e.estado == "espera" and e.na_sombra()): await _quadro(); t += 1.0 / 60.0
	_diz(t < 12.0 and not e.get("chapeu"), "sem chapéu por perto, ele corre para o toldo (%.1f s, x %.1f)" % [t, e.global_position.x]); Game.combate.limpa(); await _seg(0.3)
	# dois tropeços no toldo
	var g: Node3D = Game.nivel.lacunas["toldo_2"]; j.aparece(Vector3(31.0, Game.nivel.altura(31.0) + 0.05, 0.2), 1.0); await _seg(0.3); Game.auto = false; m._pinta_lacuna(g); var b: BrushGesture = null
	while b == null or not b._ativo: await _quadro(); b = m.rito._gesto
	for k in 5:
		if not is_instance_valid(b) or g.feita: break
		b._dedo = 3; await _seg(0.3); b._dedo = -2; await _seg(0.4); if k == 1: _diz(g.tropecos == 2 and b.larg > 0.5 and Game.hud.voz.ocupada(), "no segundo tropeço o caminho acende e a Tinta sussurra")
	t = 0.0; while not g.feita and t < 12.0: await _quadro(); t += 1.0 / 60.0
	_diz(g.feita, "no quarto tropeço o toldo se completa sozinho"); print("SOL E SEDENTO: %d defeito(s)" % ruins); get_tree().quit(ruins)
