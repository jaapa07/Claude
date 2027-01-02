extends "res://tools/testes/diversao.gd"
## O reforço do capítulo 15: a luta "Em cima do papel" (quem o rolo leva, quem escapa) e o pedido "O livro que fugiu" com o dedo de verdade.
## --robo --toque --capitulo=15 --missao=1 --criterios=res://tools/testes/papel15.gd
var _n := 0
func _ve(o_que: String, ok: bool) -> void: print(("ok     " if ok else "DEFEITO ") + o_que); _n += 0 if ok else 1
func _dedo(tipo: String, p: Vector2) -> void:
	var e: InputEvent = InputEventScreenDrag.new() if tipo == "anda" else InputEventScreenTouch.new(); e.set("index", 0); e.set("position", get_tree().root.get_final_transform() * p); if tipo != "anda": e.set("pressed", tipo == "desce")
	Input.parse_input_event(e); await _quadro()
func _toca(p: Vector2) -> void: await _dedo("desce", p); await _seg(0.05); await _dedo("sobe", p)
func _aperta(a: String) -> void:
	for v: bool in [true, false]: var e := InputEventAction.new(); e.action = a; e.pressed = v; Input.parse_input_event(e); await _seg(0.06)
func _mil() -> int: await _foto("peso"); return int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME) / 1000)
func _balanca(fs: Node3D, es: Array) -> void:
	if pasta == "": return
	var tudo := await _mil(); print("peso tudo ", tudo); fs.visible = false; print("peso do rolo ", tudo - await _mil()); fs.visible = true
	for e: InkEnemy in es: e.visible = false; print("peso de ", e.tipo, " ", tudo - await _mil()); e.visible = true
func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes) or Game.missoes.atual < 0: await _quadro()
	pasta = Game.valor("fotos") if Game.pedido("fotos") else ""; if pasta != "": DirAccess.make_dir_recursive_absolute(pasta)
	Game.auto = false; await _seg(1.0); var m := Game.missoes; j = Game.jogador; c = Game.combate; m._muro = 101.5; m._limites(); j.limite = Vector2(50, 101.5); m.alvo_x = INF; var fs := FightScroll.new(60.5, 69.0, 99.0, 0.0); Game.nivel.add_child(fs); var y: float = Game.nivel.altura(64.0) + 0.05; j.inv = 999.0
	j.aparece(Vector3(58.9, y, 0), 1.0); var es: Array = []; for q: Array in [["papel", 64.0], ["sedento", 66.0], ["marionete", 75.0]]: var e: InkEnemy = c.cria(q[0], Vector3(q[1], y, 0), {}); es.append(e)
	await _seg(2.2); for i in 3: es[i].segura = true; es[i].vel = Vector3.ZERO; es[i].global_position.x = [64.0, 66.0, 75.0][i]
	var v1: float = es[1].vida; await _foto("luta_antes"); await _balanca(fs, es); await _aperta("atacar"); await _seg(0.35); _ve("bater no carretel faz tremer", fs.estado in ["avisa", "corre"]); var t := 0.0; while fs.estado != "corre" and t < 2.0: await _quadro(); t += 1.0 / 60.0
	await _seg(0.72); await _foto("luta_rola"); _ve("quem está em cima some no rolo", not es[0].visible); await _seg(0.75); await _foto("luta_fechado"); await _seg(2.5); _ve("monstro de papel virou papel", not is_instance_valid(es[0]) or not es[0].vivo()); _ve("o outro sai vivo, tonto e sem quase metade da vida", es[1].vivo() and es[1].visible and es[1].vida < v1 * 0.62 and not es[1].segura); _ve("quem estava fora do papel não sofre nada", es[2].vida == es[2].vida_max)
	await _foto("luta_abre"); for e: Variant in es: if is_instance_valid(e) and e.vivo(): e.morre()
	await _seg(1.0); j.inv = 0.0; j.aparece(Vector3(65.0, y, 0), 1.0); j.vida = Game.dados.vida_max; var vida := j.vida; fs._treme(0.3); await _seg(2.2); _ve("parado, ele vai junto até a beira (x %.1f) e perde %.0f" % [j.global_position.x, vida - j.vida], j.global_position.x > 69.0 and vida - j.vida > 1.0 and vida - j.vida < 12.0)
	await _seg(2.5); j.aparece(Vector3(65.0, y, 0), 1.0); j.vida = Game.dados.vida_max; j.inv = 0.0; fs._treme(0.2); while fs.rolo_x() < 62.9: await _quadro()
	Input.action_press("pular"); await _seg(0.5); Input.action_release("pular"); await _seg(1.2); _ve("quem pula passa por cima", j.vida == Game.dados.vida_max and j.global_position.x < 66.0)
	fs.acaba = true; fs._vai("corre"); await _seg(3.0); _ve("no fim o rolo vai embora", not is_instance_valid(fs)); j.inv = 999.0
	# ---- o livro
	j.aparece(Vector3(98.0, Game.nivel.altura(98.0) + 0.05, 0), 1.0); await _seg(1.5); await _foto("livro_correndo"); var v: RunawayBook = m.pedidos.vivo("runaway_book"); _ve("o livro está no poço", v != null); m.pedidos.atende(m.pedidos.lista()[0]); t = 0.0; var n := 0; var errou := false; var desenhou := false; var bobo := [0, 0, 6, 1, 4]; var seguida := ""
	while m.pedidos.fazendo and t < 200.0:
		await _seg(0.1); t += 0.1; var fo: Array = Game.hud.area.get_children().filter(func(q: Node) -> bool: return q is WayHome and not q._fim)
		if fo.size() > 0 and fo[0].modulate.a > 0.9:
			var f: WayHome = fo[0]; await _dedo("desce", f._na(Vector2(0.6, 0.2))); await _dedo("anda", f._na(Vector2(0.9, 0.6))); _ve("longe do barco o dedo não leva nada", f.pontos.size() == 1); await _dedo("sobe", f._na(Vector2(0.9, 0.6)))
			await _dedo("desce", f._na(f.BARCO)); var k := 0
			while not f._fim and k < 90: k += 1; var u := k / 60.0; await _dedo("anda", f._na(Vector2(lerpf(0.12, 0.88, minf(u, 1.0)) + 0.10 * sin(u * TAU), 0.42 + 0.24 * cos(u * TAU) - 0.06 * minf(u, 1.0)))); if k == 40: await _foto("livro_volta")
			await _dedo("sobe", f._na(f.CASA)); desenhou = f._fim; await _seg(3.2); await _foto("livro_fim"); while not v.feito: await _quadro()
			await _seg(1.6); await _foto("livro_dorme")
			continue
		if Game.hud.fala_.aberta():
			if v.fechadas.size() > 0 and seguida != "c": seguida = "c"; await _foto("livro_cercado")
			await _aperta("usar"); continue
		if Game.cena or not m.montado or v._pulo < 1.0: continue
		var i: int = bobo[n] if n < bobo.size() else RunawayBook.melhor(v.onde, v.antes, v.fechadas, v.segura); if n == 3: await _foto("livro_folhas")
		if n == 0 and not errou: errou = true; await _toca(Vector2(20, 60)); await _seg(0.5); _ve("toque longe não enrola nada", v.fechadas.is_empty())
		var era := v.fechadas.duplicate(); await _toca(get_viewport().get_camera_3d().unproject_position(v.meio(i))); await _seg(0.3); n += 1; print("  toque em %d: %s -> %s, está em %d" % [i, era, v.fechadas, v.onde])
		await _seg(1.0)
	_ve("cercado em %d toques, %.0f s ao todo" % [n, t], t < 200.0 and n < 12); _ve("o dedo levou o barco até a casa", desenhou); _ve("o livro dorme, e a linha ficou guardada", v.feito and Game.dados.marcas.get("livro_fim", []).size() == 24); await _seg(1.6); await _foto("livro_depois")
	for q: Array in [[[0.5, 0.15], "alto"], [[0.5, 0.75], "fundo"], [[0.5, 0.6], "reto"], [[0.5, 0.5], "reto"]]:
		var l := PackedVector2Array(); for k in 41: l.append(WayHome.BARCO.bezier_interpolate(Vector2(q[0][0], q[0][1]), Vector2(q[0][0], q[0][1]), WayHome.CASA, k / 40.0))
		_ve("o jeito do caminho: " + q[1], WayHome.jeito(l) == q[1])
	print("PAPEL15 erros=%d" % _n); get_tree().quit()
