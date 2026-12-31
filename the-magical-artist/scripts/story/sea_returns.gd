extends StoryScene
## O Ouro encontra o Azul: o jogador faz uma onda com o pincel, e as dunas viram mar. passo: {x, antes, durante, depois}
func _cena(p: Dictionary) -> void:
	var x: float = p.x; var o := Vector3(x, chao(x), 0.3); await j.vai_para(o, 2.6); j.vira(o + Vector3(3, 0, -3)); cam.cena(o + Vector3(-0.4, 1.7, 6.0), o + Vector3(1.0, 1.4, -1.0), 1.0, 42.0); await falas(p.antes); hud.cala()
	var pl := Node3D.new(); Game.nivel.add_child(pl); pl.global_position = o + Vector3(2.0, 1.5, -0.2); var tr := PackedVector2Array(); for i in 41: var u := i / 40.0; tr.append(Vector2(lerpf(-1.3, 1.3, u), 0.36 * sin(u * TAU * 1.5)))
	m.rito.sozinho = Game.auto; await m.rito.conduz("", pl, [tr], func(_u: float) -> void: pass, 0.8); Sound.toca("completo"); fx.clarao(pl.global_position, 5.0, 0.8, 1.3, 1.6); m.rito.guarda(); pl.queue_free(); j.corpo.base("loco", 0.3)
	Sound.musica("amanhecer", 1.0); Sound.toca("onda_longe", 2.0, 0.7); cam.cena(o + Vector3(-1.0, 4.6, 13.0), o + Vector3(5.0, 1.6, -26.0), 2.4, 52.0); cam.treme(0.3); Game.nivel.mar.volta(6.0); await espera(1.6)
	for q: Array in p.durante: hud.voz.ja(q[0], q[1]); Sound.toca("onda_longe", 0.0, randf_range(0.8, 1.1)); await espera(2.3)
	cam.cena(o + Vector3(0.6, 2.0, 7.4), o + Vector3(1.4, 1.5, -6.0), 1.6, 46.0); await espera(0.7); await falas(p.depois); hud.cala()
