extends StoryScene
## O Sakray desenha o Golem e o deixa de guarda ao lado do guardião. passo: {portao: n, falas}

func _cena(p: Dictionary) -> void:
	var g: WallGate = m.mundo.portoes["portao_%d" % int(p.portao)]; var o := g.global_position; var inv := Game.invocacoes; hud.cala(); var onde := Vector3(o.x + 2.6, chao(o.x), -1.4); cam.cena(onde + Vector3(-1.6, 2.2, 8.4), onde + Vector3(-1.2, 1.5, 0), 1.1, 40.0); j.vira(onde)
	if not Game.tem("golem"): Game.dados.paginas.append("golem")                          # quem pulou a página no capítulo 1 a encontra aqui
	var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_position = onde + Vector3(-0.3, 1.45, 0.4); var l: Array = []
	for t: Array in PaintRitual.linhas("golem").slice(0, 2):
		var v := PackedVector2Array(); for q: Array in t: v.append(Vector2(float(q[0]) - 0.5, 0.5 - float(q[1])) * 2.7)
		l.append(v)
	m.rito.sozinho = Game.auto; await m.rito.conduz("golem", plano, l, func(_u: float) -> void: pass, 0.9); m.rito.larga_pincel(); m.rito.guarda(); plano.queue_free()
	inv.livre_de_custo = true; inv.descanso.zera(); var antes := inv.ativa("golem"); if antes == null: await inv.invoca("golem", onde)
	inv.livre_de_custo = false; await espera(0.9); inv.planta("golem", onde, g); await falas(p.get("falas", []))
