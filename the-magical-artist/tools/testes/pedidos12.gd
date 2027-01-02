extends "res://tools/testes/diversao.gd"
## Os pedidos do capítulo 12 com o dedo de verdade: um corte errado de propósito, os outros na direção certa, a defesa na hora, e um rosto e um jeito escolhidos por toque.
## --robo --toque --capitulo=12 --missao=2 --criterios=res://tools/testes/pedidos12.gd
var _n := 0
func _toque(a: Vector2, b: Vector2) -> void:
	for v: bool in [true, false]:
		var e := InputEventScreenTouch.new(); e.index = 0; e.pressed = v; e.position = get_tree().root.get_final_transform() * (a if v else b); Input.parse_input_event(e); await _seg(0.08)
func _ve(o_que: String, ok: bool) -> void: print(("ok     " if ok else "DEFEITO ") + o_que); _n += 0 if ok else 1
func _aperta(a: String) -> void:
	for v: bool in [true, false]: var e := InputEventAction.new(); e.action = a; e.pressed = v; Input.parse_input_event(e); await _seg(0.06)
func _obj() -> String: return Game.hud.objetivo_atual()

func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes) or Game.missoes.atual < 0: await _quadro()
	Game.auto = false; await _seg(1.5); var m := Game.missoes; var l: Array = m.pedidos.lista(); var tam := get_viewport().get_visible_rect().size; var meio := tam * Vector2(0.5, 0.45)
	m.pedidos.atende(l[1]); var t := 0.0; var k := 0; var errou := false; var guardas := 0
	while m.pedidos.fazendo and t < 120.0:
		await _seg(0.1); t += 0.1; var o := _obj()
		if o.begins_with("Repita"):
			var s: StoneMarks = m.pedidos.vivo("stone_marks"); var c: Array = s.pedras[k].cortes; var certo := true
			for i in c.size():
				var r: String = c[i]; if not errou: r = "esquerda" if r == "direita" else "direita"; errou = true; certo = false
				var d: Vector2 = StoneMarks.RUMO[r] * Vector2(150, -150); await _toque(meio - d * 0.5, meio + d * 0.5); await _seg(0.7)
				if not certo: break
			if certo: k += 1
			while _obj().begins_with("Repita"): await _seg(0.05); t += 0.05; if t > 120.0: break
		elif o.begins_with("Defenda"):
			var a: Array = Game.nivel.get_children().filter(func(q: Node) -> bool: return q is RingTime)
			while not a.is_empty() and is_instance_valid(a[0]) and t < 120.0: await _quadro(); t += 1.0 / 60.0; if is_instance_valid(a[0]) and absf((a[0] as RingTime)._abre) < 0.05: guardas += 1; await _aperta("defender"); await _seg(0.5); t += 0.6
		elif Game.hud.fala_.aberta(): await _aperta("usar")
	_ve("as três pedras, com um erro no caminho (%d pedras, %d defesas, %.0f s)" % [k, guardas, t], k == 3 and guardas >= 3 and "marcas_na_pedra" in Game.dados.pedidos)
	await _seg(1.0); m.pedidos.atende(l[0]); t = 0.0; var rosto := false; var jeito := false
	while m.pedidos.fazendo and t < 120.0:
		await _seg(0.1); t += 0.1; var o := _obj()
		if o.begins_with("Rosto") and not rosto:
			rosto = true; await _seg(0.8); var f: Array = Game.nivel.get_children().filter(func(q: Node) -> bool: return q is Node3D and q.get_child_count() > 3 and q.get_child(0) is MeshInstance3D and (q.get_child(0) as MeshInstance3D).mesh is CylinderMesh)
			_ve("três rostos à mostra (%d)" % f.size(), f.size() == 3); var p := get_viewport().get_camera_3d().unproject_position((f[1] as Node3D).global_position); await _toque(p, p); await _seg(0.5); _ve("o primeiro toque só mostra", _obj().ends_with("Língua de fora")); await _toque(p, p); await _seg(0.3)
		elif o.begins_with("Jeito") and not jeito:
			jeito = true; Input.action_press("direita"); await _seg(0.2); Input.action_release("direita"); await _seg(0.4); _ve("a direção troca o jeito", _obj().ends_with("Rodopiar")); await _aperta("atacar")
		elif Game.hud.fala_.aberta(): await _aperta("usar")
		elif is_instance_valid(m.rito._gesto): m.rito._gesto.sozinho = true
	_ve("a menina de papel ficou com o rosto e o jeito escolhidos: %s (%.0f s)" % [Game.dados.marcas.get("papel_menina"), t], Game.dados.marcas.get("papel_menina") == [1, 1])
	print("PEDIDOS12 erros=%d" % _n); get_tree().quit()
