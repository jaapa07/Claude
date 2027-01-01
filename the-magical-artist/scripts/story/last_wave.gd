extends StoryScene
## O calor do farol alcança uma pessoa parada: ela termina o aceno, diz uma palavra e para de novo (capítulo 19). passo: {quem: qual da lista "gente" da fase, x, antes, fala, depois}
func _cena(p: Dictionary) -> void:
	var g: FrozenPerson = Game.nivel.gelo.gente[int(p.quem)]; var o := g.global_position; Sound.musica("amanhecer", 1.6); await j.vai_para(Vector3(o.x + 1.7, chao(o.x + 1.7), 0.5), 3.0); j.vira(o); cam.cena(o + Vector3(0.7, 1.7, 4.6), o + Vector3(0.2, 1.25, 0), 1.2, 38.0); await falas(p.antes); hud.cala()
	for k in 16: fx.respingo(o + Vector3(randf_range(-0.35, 0.35), randf_range(0.3, 1.6), 0.25), Vector3.DOWN, 1.2, 3, [Color("e8f6ff"), Color("9fd4f4")], 0.06, 0.8); await espera(0.05)
	Sound.toca("junta", -2.0); fx.clarao(o + Vector3(0, 1.2, 0.5), 2.6, 0.8, 0.8, 1.1); g.acorda(3.4); await espera(1.6); await falas(p.fala); hud.cala(); await espera(0.5); g.para(1.4); Sound.toca("seca", -5.0, 1.4); await espera(1.3); await falas(p.depois); hud.cala()
