extends "res://tools/testes/diversao.gd"
## O pedido "O Ouro copia" (capítulo 18) com o dedo de verdade: puxar a sandália, o remo, e desenhar na vela.
## --robo --toque --capitulo=18 --missao=2 --criterios=res://tools/testes/ouro18.gd [--fotos=pasta]
var _n := 0
func _ve(o_que: String, ok: bool) -> void: print(("ok     " if ok else "DEFEITO ") + o_que); _n += 0 if ok else 1
func _dedo(tipo: String, p: Vector2) -> void:
	var e: InputEvent = InputEventScreenDrag.new() if tipo == "anda" else InputEventScreenTouch.new(); e.set("index", 0); e.set("position", get_tree().root.get_final_transform() * p); if tipo != "anda": e.set("pressed", tipo == "desce")
	Input.parse_input_event(e); await _quadro()
func _aperta(a: String) -> void:
	for v: bool in [true, false]: var e := InputEventAction.new(); e.action = a; e.pressed = v; Input.parse_input_event(e); await _seg(0.06)
func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes) or Game.missoes.atual < 0: await _quadro()
	pasta = Game.valor("fotos") if Game.pedido("fotos") else ""; if pasta != "": DirAccess.make_dir_recursive_absolute(pasta)
	Game.auto = false; await _seg(1.0); var m := Game.missoes; j = Game.jogador; c = Game.combate; m._muro = 200.0; m._limites(); j.aparece(Vector3(172.0, Game.nivel.altura(172.0) + 0.05, 0.2), 1.0); await _seg(2.0); var v: PortPeople = m.pedidos.vivo("port_people"); _ve("três pessoas no convés", v != null and v.gente.size() == 3); await _foto("ouro_chegada")
	for g: String in m.gente: m.gente[g].visible = false
	m.pedidos.atende(m.pedidos.lista()[0]); var t := 0.0; var puxou := 0; var desenhou := false; var fundo := false
	while m.pedidos.fazendo and t < 200.0:
		await _seg(0.1); t += 0.1; var l: Array = Game.hud.area.get_children().filter(func(q: Node) -> bool: return q is GoldPull and not q._fim)
		if l.size() > 0:
			var g: GoldPull = l[0]; await _seg(1.0); var a := g._tela(g._de.global_position); var b := g._tela(g._ate); var antes := g._copia.global_position
			if puxou == 0: await _dedo("desce", a); await _dedo("anda", a + Vector2(0, -160)); await _dedo("sobe", a + Vector2(0, -160)); _ve("solta fora do lugar não vale", not g._fim); await _seg(3.0); _ve("e a cópia volta para dentro da primeira", g._copia.global_position.distance_to(antes) < 0.2)
			await _dedo("desce", a); for k in 20: await _dedo("anda", a.lerp(b, (k + 1) / 20.0)); if k == 13: await _foto("ouro_puxa_%d" % puxou)
			await _dedo("sobe", b); _ve("a cópia fica no lugar", g._fim); puxou += 1; await _seg(0.8); await _foto("ouro_dois_%d" % puxou); continue
		var f: Array = Game.hud.get_children().filter(func(q: Node) -> bool: return q is FreeStroke and not q._fim)
		if f.size() > 0:
			var s: Vector2 = f[0].size; await _dedo("desce", s * Vector2(0.3, 0.5)); for k in 41: var u := k / 40.0; await _dedo("anda", s * Vector2(0.3 + 0.4 * u, 0.5 - 0.22 * absf(sin(u * TAU)))); if k == 25: await _foto("ouro_vela")
			await _dedo("sobe", s * Vector2(0.7, 0.5)); desenhou = true; continue
		if v.feito and not fundo: fundo = true; await _seg(2.2); await _foto("ouro_porto")
		if Game.hud.fala_.aberta():
			if int(t * 10) % 9 == 0: await _foto("ouro_fala_%02d" % int(t))
			await _aperta("usar")
	_ve("as duas puxadas e o desenho, em %.0f s" % t, puxou == 2 and desenhou and t < 200.0); _ve("o desenho ficou guardado e o porto tem gente", Game.dados.marcas.get("vela", []).size() > 10 and v.feito and "o_ouro_copia" in Game.dados.pedidos); await _seg(1.0); await _foto("ouro_depois"); print("OURO18 erros=%d" % _n); get_tree().quit()
