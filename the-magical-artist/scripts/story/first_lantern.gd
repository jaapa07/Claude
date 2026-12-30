extends StoryScene
## A última chama da rua. O jogador desenha a lanterna em volta dela, e a chama passa a morar no livro.
## passo: {x, z?}: onde a chama está.

func _cena(p: Dictionary) -> void:
	var c := j.corpo; var x: float = p.get("x", j.global_position.x + 1.9); var o := Vector3(x, chao(x) + 1.35, p.get("z", 0.35)); var alto := 1.75; var f := NightFlame.new(0.34, 1.0); m.mundo.add_child(f); f.global_position = o + Vector3(0, -0.12, 0); NightLight.poe(f, o, 2.0)
	var s := signf(j.global_position.x - x); if s == 0.0: s = -1.0
	hud.cala(); cam.cena(o + Vector3(s * 0.55, 0.15, 5.6), o + Vector3(s * 0.45, -0.10, 0), 1.0, 36.0); var lugar := Vector3(x + s * 1.65, 0, 0.75); lugar.y = chao(lugar.x); await j.vai_para(lugar, 2.6); j.vira(o)
	var d := FlyingDrawing.new("lanterna", alto); Game.combate.add_child(d); d.global_position = o; for k: Array in [["ordem", load("res://assets/parchment/ordem_lanterna.png")], ["progresso", -0.1], ["acende", 0.12], ["contorno", 0.9], ["ondula", 0.008]]: d.mat.set_shader_parameter(k[0], k[1])
	var plano := Node3D.new(); m.mundo.add_child(plano); plano.global_position = o + Vector3(0, 0, 0.12); var tracos: Array = []
	for l: Array in PaintRitual.linhas("lanterna"):
		var q := PackedVector2Array(); for a: Array in l: q.append(Vector2((float(a[0]) - 0.5) * d.tam.x, (0.5 - float(a[1])) * d.tam.y))
		tracos.append(q)
	m.rito.sozinho = Game.auto; await m.rito.conduz("", plano, tracos, func(u: float) -> void: d.mat.set_shader_parameter("progresso", u * 1.02); NightLight.poe(f, o, 2.0 + 1.6 * u), 0.62); m.rito.guarda(); d.mat.set_shader_parameter("progresso", 1.1); plano.queue_free()
	c.alvo_livro = 1.0; c.livro.esvazia(1.0); c.livro.alvo_luz = 1.6; c.base("loco", 0.3); Sound.toca("captura"); fx.clarao(o, 4.0, 0.6, 1.0, 1.4); cam.treme(0.25); await espera(0.35); f.queue_free()
	NightLight.tira(f); NightLight.poe(c, lugar + Vector3(0, 1.1, 0), 3.0); d.fim_esc = 0.12; await d.voa(o, func() -> Vector3: return c.livro.centro() + Vector3(0, 0.1, 0.05), 1.0, Vector3(0, 0.8, 0.7), 1.0); d.fim(); c.livro.esvazia(0.0); c.livro.alvo_luz = 2.0; Sound.toca("completo"); fx.clarao(c.livro.centro(), 2.8, 0.5, 1.2, 1.4); fx.respingo(c.livro.centro(), Vector3.UP, 3.6, 20, [Color("ffb52e"), Color("fff0b0")], 0.07, 0.7)
	Game.ganha_pagina("lanterna"); await espera(0.5); if not Game.auto or hud.conquista: await hud.conquista.pagina("lanterna", "Página nova")
	c.solta_gesto(); c.livro.alvo_luz = 0.0; c.alvo_livro = 0.0; NightLight.tira(c); cam.volta(0.8)
