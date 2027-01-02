extends "res://tools/testes/diversao.gd"
## O reforço do capítulo 14: a luta "Só o que a luz toca" (o que pega, o que não pega, quem apaga) e o pedido "A última ronda" com o dedo de verdade.
## --robo --toque --capitulo=14 --missao=2 --criterios=res://tools/testes/porao14.gd
var _n := 0
func _ve(o_que: String, ok: bool) -> void: print(("ok     " if ok else "DEFEITO ") + o_que); _n += 0 if ok else 1
func _dedo(tipo: String, p: Vector2) -> void:
	var e: InputEvent = InputEventScreenDrag.new() if tipo == "anda" else InputEventScreenTouch.new(); e.set("index", 0); e.set("position", get_tree().root.get_final_transform() * p); if tipo != "anda": e.set("pressed", tipo == "desce")
	Input.parse_input_event(e); await _quadro()
func _aperta(a: String) -> void:
	for v: bool in [true, false]: var e := InputEventAction.new(); e.action = a; e.pressed = v; Input.parse_input_event(e); await _seg(0.06)
func _tiro(x: float) -> void:
	j.aparece(Vector3(x, Game.nivel.altura(x) + 0.05, 0.0), 1.0); await _seg(0.2); Input.action_press("atacar"); await _seg(0.85); Input.action_release("atacar"); await _seg(0.5)
func _bate(e: InkEnemy, d: float) -> float: var v := e.vida; c.acerta(e, d, 1.0, e.centro(), e.centro() + Vector3(-1, 0, 0), true, "corte1"); return v - e.vida

func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes) or Game.missoes.atual < 0: await _quadro()
	Game.auto = false; await _seg(1.0); var m := Game.missoes; j = Game.jogador; c = Game.combate; var l: Dictionary = Game.nivel.lampadas; var ps: Array = m.lista()[2].passos; j.limite = Vector2(100, 160); m.alvo_x = INF; var luta: Dictionary = ps[15].duplicate(true); luta.luta.arena = [121.6, 133.4]; j.aparece(Vector3(123.0, Game.nivel.altura(123.0) + 0.05, 0.0), 1.0); await _seg(0.5)
	var fim := [false]; var toca := func() -> void: await m._passo(luta, true); fim[0] = true
	toca.call(); await _seg(0.6); _ve("o arco vem para a mão", j.o_arco().ativo); await _tiro(122.6); _ve("a flecha acende o primeiro lampião", l.alto_5.estado == "acesa"); await _seg(2.5)
	var e: HoldBreath = c.inimigos.filter(func(q: InkEnemy) -> bool: return q is HoldBreath)[0]; e.segura = true; j.inv = 999.0; var poe := func(x: float) -> void: e.global_position.x = x; e.muda("espera"); e.vel = Vector3.ZERO; e.escorre = false; e._levou = 0.0
	poe.call(128.1); await _seg(0.8); _ve("no escuro o golpe passa direto (tirou %.0f)" % _bate(e, 60.0), e.vida == e.vida_max); _ve("e quem ele tem na mão é o arco", j.o_arco().ativo); _ve("no escuro a mira não procura o monstro", not e.alvejavel)
	await _tiro(126.0); _ve("a flecha acende o lampião em cima dele, e ele para", l.alto_8.estado == "acesa" and e.estado == "tonta"); await _seg(0.3); _ve("na luz volta a arma dele", not j.o_arco().ativo and e.alvejavel); var d := _bate(e, 60.0); _ve("na luz o golpe pega (tirou %.0f)" % d, d > 20.0)
	d = _bate(e, 9999.0); _ve("nenhum golpe só acaba com ele (sobra %.0f%%)" % (100.0 * e.vida / e.vida_max), e.vida > e.vida_max * 0.75); _ve("engasgado, leva a luz embora e escorre", e.estado == "foge" and l.alto_8.estado == "apagada" and _bate(e, 60.0) == 0.0)
	e.segura = false; await _seg(2.5); l.alto_8.ja("acesa"); poe.call(126.4); e._calma = 0.0; e._meio = true; var t := 0.0; while l.alto_5.estado == "acesa" and l.alto_8.estado == "acesa" and t < 9.0: await _seg(0.1); t += 0.1
	_ve("sozinho, ele sopra um lampião em %.1f s" % t, t < 9.0); e._meio = false; e.vida = e.vida_max * 0.45; poe.call(127.0); l.alto_5.ja("acesa"); l.alto_6.ja("acesa"); t = 0.0; while e._acesas().size() > 0 and t < 9.0: await _seg(0.1); t += 0.1
	_ve("na metade da vida apaga o porão inteiro em %.1f s" % t, t < 9.0); await _seg(0.5); e.segura = true
	for k in 6:
		if not is_instance_valid(e) or not e.vivo(): break
		poe.call(128.1); l.alto_8.ja("acesa"); await _seg(0.6); _bate(e, 9999.0); await _seg(0.2)
	t = 0.0; while not fim[0] and t < 12.0: await _seg(0.1); t += 0.1
	_ve("a luta fecha, o arco sai da mão e o porão fica aceso", fim[0] and not j.o_arco().ativo and ["alto_5", "alto_8", "alto_6"].all(func(i: String) -> bool: return l[i].estado == "acesa" and l[i].alcance > 4.0))
	# ---- a ronda
	j.inv = 0.0; m._muro = 153.0; m._limites(); j.limite = Vector2(100, 153); j.aparece(Vector3(146.0, Game.nivel.altura(146.0) + 0.05, 0.0), 1.0); await _seg(1.0); m.pedidos.atende(m.pedidos.lista()[0]); t = 0.0; var linhas := 0; var pulo := false; var w: WatchLog = m.pedidos.vivo("watch_log")
	while m.pedidos.fazendo and t < 150.0:
		await _seg(0.1); t += 0.1; var q: Array = Game.hud.area.get_children().filter(func(n: Node) -> bool: return n is LogLine and not (n as LogLine)._fim and (n as LogLine).modulate.a > 0.9)
		if q.is_empty():
			if Game.hud.fala_.aberta(): await _aperta("usar")
			continue
		var n: LogLine = q[0]; var r: Rect2 = n._faixa; var yy := r.get_center().y; linhas += 1
		if not pulo: pulo = true; await _dedo("desce", Vector2(r.end.x, yy)); await _seg(0.4); await _dedo("sobe", Vector2(r.end.x, yy)); await _seg(1.0); _ve("encostar no fim da linha não escreve tudo (%.0f%%)" % (n.u * 100.0), n.u < 0.5)
		await _dedo("desce", Vector2(r.position.x + r.size.x * n.u, yy)); var x := n.u
		while is_instance_valid(n) and not n._fim and x < 1.2: x += 0.02; await _dedo("anda", Vector2(r.position.x + r.size.x * minf(x, 1.0), yy)); await _seg(0.07)
		await _seg(1.5) if not is_instance_valid(n) or n._fim else await _dedo("anda", r.end); await _dedo("sobe", r.end)
	_ve("as três linhas com o dedo (%d linhas, %.0f s)" % [linhas, t], "a_ultima_ronda" in Game.dados.pedidos and t < 150.0); _ve("a lanterna pequena ficou", w.pequena != null); await _seg(0.5)
	_ve("os lampiões da ronda estão acesos", WatchLog.RONDA.all(func(i: String) -> bool: return l[i].estado == "acesa")); l.alto_7.apaga(); await _seg(0.5); _ve("e quem apaga não consegue", l.alto_7.estado == "acesa")
	print("PORAO14 erros=%d" % _n); get_tree().quit()
