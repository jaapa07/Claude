extends "res://tools/testes/diversao.gd"
## Os caminhos de papel (scroll_road.gd): cair volta à beira sem perder vida, o carretel empurra, a folha sobe, a esteira anda.
## --robo --capitulo=15 --missao=0 --criterios=res://tools/testes/rolos.gd
func _bota(x: float, y: float) -> void: Game.jogador.aparece(Vector3(x, y, 0.2), 1.0); await _seg(0.5)
func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes): await _quadro()
	Game.auto = true; await _seg(1.5)
	while Game.cena or Game.jogador == null or not Game.jogador.livre(): await _quadro()
	Game.auto = false; var j := Game.jogador; Game.missoes._muro = 900.0; Game.missoes._atras = -100.0; Game.missoes._limites(); Game.missoes.alvo_x = INF; j.set_limites(Vector2(-1000, 1000)) if j.has_method("set_limites") else null
	var r: ScrollRoad = Game.nivel.rolos.rolo_1; var ruins := 0
	await _bota(r.x0 - 1.6, r.y0 + 0.05); await _seg(1.0)
	while r._fase != "fechado": await _quadro()
	var v := j.vida; r.parado = true; j.global_position = Vector3(r.x0 + 3.0, r.y0 + 0.3, 0.2); await _seg(3.0); r.parado = false
	var ok := j.vida == v and j.global_position.y > r.y0 - 0.3 and not r.tem(j.global_position.x); ruins += int(not ok); print("QUEDA ", "certo" if ok else "ERRADO", " vida ", v, " -> ", j.vida, " x ", j.global_position.x)
	while r._fase != "aberto": await _quadro()
	v = j.vida; j.global_position = Vector3(r.x0 + 2.0, r.y0 + 0.1, 0.2)
	while r._fase != "fechado": await _quadro()
	await _seg(0.5); ok = j.vida == v and j.global_position.x >= r.x1 - 0.1 and j.global_position.y > r.y1 - 0.3; ruins += int(not ok); print("EMPURRA ", "certo" if ok else "ERRADO", " vida ", j.vida, " p ", j.global_position)
	var e: ScrollRoad = Game.nivel.rolos.rolo_3; await _bota(e.x0 - 1.6, e.y0 + 0.05)
	while not e.pode(1.0): await _quadro()
	j.global_position = Vector3((e.x0 + e.x1) * 0.5, e.y0 + 0.1, 0.2)
	while not e.pode_sair(1.0): await _quadro()
	await _seg(0.3); ok = absf(j.global_position.y - e.y1) < 0.25; ruins += int(not ok); print("SOBE ", "certo" if ok else "ERRADO", " y ", j.global_position.y, " de ", e.y1)
	var c: ScrollRoad = Game.nivel.rolos.rolo_4; await _bota((c.x0 + c.x1) * 0.5, c.y0 + 0.05); var a := INF; var b := -INF
	for i in 540: await _quadro(); a = minf(a, j.global_position.x); b = maxf(b, j.global_position.x)
	ok = b - a > 2.0; ruins += int(not ok); print("CORRE ", "certo" if ok else "ERRADO", " de ", a, " a ", b)
	print("ROLOS ", "TUDO CERTO" if ruins == 0 else "%d ERROS" % ruins); get_tree().quit(ruins)
