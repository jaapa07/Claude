extends StoryScene
## Do alto da serra: a mata lá embaixo perde a cor de uma vez, da beira do mundo até o pé da montanha.

func _cena(p: Dictionary) -> void:
	var f: Array = p.falas; var y := chao(200.0); hud.cala(); j.vira(Vector3(220, y, 0)); j.corpo.olhar = Vector3(226, y - 8.0, -6.0); cam.cena(Vector3(217.0, y - 1.0, 21.0), Vector3(226.5, y - 7.5, -8.0), 2.2, 44.0); await espera(2.6)
	Sound.musica("noite", 1.0); Sound.toca("sombra", 0.0, 0.6); cam.treme(0.5); anima(m._poe_cor, 262.0, 206.0, 4.2); await espera(1.6); Sound.toca("vento", 0.0, 0.6); await espera(3.0)
	m.frente = 206.0; m._poe_cor(206.0); var x := j.global_position.x; cam.cena(Vector3(x + 0.6, chao(x) + 1.7, 5.4), Vector3(x + 0.4, chao(x) + 1.2, -0.4), 1.4, 38.0); await espera(1.0); await falas(f); j.corpo.olhar = Vector3.INF
