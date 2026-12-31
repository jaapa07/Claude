extends StoryScene
## Ele abre a capa em cima do livro. Um pedaço de sombra do tamanho dele. passo: {antes, meio, fim}

func _cena(p: Dictionary) -> void:
	var c := j.corpo; var o := j.global_position; var l := j.lado; cam.cena(o + Vector3(l * 1.1, 1.35, 4.2), o + Vector3(l * 0.35, 0.95, 0), 1.0, 36.0); c.alvo_livro = 1.0; c.livro.alvo_luz = 0.25; Sound.toca("livro", -4.0); Sound.toca("seca", -2.0)
	for k in 8: fx.respingo(c.livro.centro(), Vector3(-0.5, 1, 0), 1.6, 4, InkFx.AZUL, 0.05, 0.9, 0.4); await espera(0.12)
	await falas(p.get("antes", [])); hud.cala(); c.base("ajoelhar", 0.3); await espera(0.7); c.base("ajoelhado", 0.2); Sound.toca("toldo", -6.0, 1.3); c.sopra(Vector3(l * 1.4, 0.8, 0)) if c.has_method("sopra") else null
	var d: Node3D = Game.nivel.deserto; var s: Dictionary = d.poe_sombra(o.x - 1.1, o.x + 1.2, o.z - 0.9, o.z + 0.9, 0.0); anima(func(v: float) -> void: d.cresce(s, v), 0.0, 1.0, 0.7); await espera(0.8); c.livro.alvo_luz = 1.3; Sound.toca("molha", -6.0); fx.flui(c.livro.centro() + Vector3(0, 0.8, 0), func() -> Vector3: return c.livro.centro(), 4, 0.7, "tinta", 0.07, 0.4)
	await falas(p.get("meio", [])); hud.cala(); c.sopra(Vector3.ZERO); c.base("levantar", 0.2); await espera(0.7); c.base("loco", 0.3); d.sombras.erase(s); s.no.queue_free(); c.alvo_livro = 0.0; c.livro.alvo_luz = 0.0; await falas(p.get("fim", [])); hud.cala()
