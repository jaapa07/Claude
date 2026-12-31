extends StoryScene
## Ele entrega o livro para o amigo consertar a capa. passo: {quem, falas}
func _cena(p: Dictionary) -> void:
	var v: Villager = m.gente[p.quem]; var c := j.corpo; j.vira(v.global_position); v.olha(j.global_position); c.alvo_livro = 1.0; Sound.toca("livro"); c.gesto("guiar", 0.2); await espera(1.0); v.gesto("aponta"); await espera(0.7)
	fx.flui(c.livro.centro(), func() -> Vector3: return v.centro() + Vector3(0, 0.25, 0.25), 4, 0.8, "luz", 0.1, 1.0); c.solta_gesto(); c.alvo_livro = 0.0; Sound.toca("papel", -4.0); v.gesto("le", 90.0); await espera(1.0)
	cam.cena(v.global_position + Vector3(0.5, 1.5, 3.4), v.global_position + Vector3(0, 1.25, 0), 1.6, 36.0); await espera(1.4); await falas(p.falas); hud.cala(); await espera(1.0)
