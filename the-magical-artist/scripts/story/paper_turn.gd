extends StoryScene
## Alguém de costas, com a silhueta dele. Vira devagar: é papel. passo: {x, falas}
func _cena(p: Dictionary) -> void:
	var o := Vector3(p.x, chao(p.x), 0.2); var b := PaperSakray.new(); Game.nivel.add_child(b); b.global_position = o; b.rotation.y = deg_to_rad(80.0); b.toca("parado", 0.0); j.vira(o); await espera(0.8); await falas([p.falas[0]]); Sound.musica("", 0.8); Sound.toca("papel", -2.0, 0.7)
	cam.cena(o + Vector3(-1.2, 1.5, 3.4), o + Vector3(0, 1.3, 0), 1.2, 36.0); anima(func(a: float) -> void: b.rotation.y = a, deg_to_rad(80.0), deg_to_rad(-48.0), 1.5); await espera(2.0); await falas(p.falas.slice(1)); hud.cala(); b.toca("pinta_pronto"); await espera(0.7); b.queue_free()
