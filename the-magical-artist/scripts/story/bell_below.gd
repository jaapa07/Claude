extends StoryScene
## Um sino toca embaixo da areia: três anéis no chão. passo: {x, falas}
func _cena(p: Dictionary) -> void:
	var o := Vector3(p.x, chao(p.x), 0.2); cam.cena(o + Vector3(-1.5, 2.2, 9.0), o + Vector3(0, 0.9, -1.0), 1.6, 42.0); j.vira(o); Sound.musica("", 1.0); await espera(1.2)
	for k in 3: Sound.toca("aldrava", 0.0, 0.55); fx.onda(o + Vector3(0, 0.05, 0), 3.0 + k, Color("7fd0ff"), 1.3); cam.treme(0.15); await espera(1.1)
	await falas(p.falas); hud.cala()
