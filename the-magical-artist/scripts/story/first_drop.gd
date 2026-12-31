extends StoryScene
## O fim do capítulo 17: uma gota cai na areia do lado do o amigo e não seca. passo: {quem, x, falas, fim}
func _cena(p: Dictionary) -> void:
	await hud.pincel.cobre(0.6); var v: Villager = m.gente[p.quem]; var x: float = p.x; var y := chao(x); v.segue(0.0); v.poe(Vector3(x, y, -0.9), 1.0); j.global_position = Vector3(x - 1.7, y + 0.05, -0.2); j.vira(Vector3(x + 3, y, -1)); cam.cena(Vector3(x - 0.4, y + 1.9, 6.4), Vector3(x + 0.1, y + 1.2, -1.0), 0.0, 40.0); Sound.musica("triste", 1.5); await espera(0.3); await hud.pincel.lava(0.9); await falas(p.falas); hud.cala()
	var g := Vector3(x + 1.5, y + 0.03, 0.1); cam.cena(g + Vector3(-0.3, 0.9, 3.2), g + Vector3(-0.2, 0.25, 0), 1.4, 36.0); await espera(1.3)
	for k in 5: Sound.toca("pingo" if k % 2 else "pingo_alto", 0.0, 0.8 + 0.1 * k); fx.onda(g + Vector3(randf_range(-0.8, 0.8) * minf(k, 1.0), 0.02, randf_range(-0.4, 0.4) * minf(k, 1.0)), 0.7 + 0.3 * k, Color("4f9cff"), 0.9); fx.respingo(g, Vector3.UP, 1.8, 5, [Color("4f9cff"), Color("bfe8ff")], 0.05, 0.4); await espera(0.75 - 0.1 * k)
	Sound.toca("onda_longe", 0.0, 0.8); await falas(p.fim); hud.cala(); await hud.pincel.cobre(0.9)
