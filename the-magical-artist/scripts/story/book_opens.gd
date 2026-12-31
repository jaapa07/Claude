extends StoryScene
## O caderno da mãe se abre sozinho e puxa todo mundo para dentro da lembrança. passo: {falas}
func _cena(p: Dictionary) -> void:
	var o := j.global_position; var c := j.corpo; j.vira(o + Vector3(1, 0, 1.2)); cam.cena(o + Vector3(0.5, 1.5, 4.0), o + Vector3(0, 1.15, 0), 1.0, 38.0); c.alvo_livro = 1.0; c.livro.alvo_luz = 1.4; Sound.toca("livro"); Sound.musica("triste", 1.5); await espera(0.8); await falas(p.falas); hud.cala()
	c.livro.alvo_luz = 3.0
	for k in 26: fx.flui(o + Vector3(randf_range(-4, 4), randf_range(0.2, 3.4), randf_range(-1, 1)), func() -> Vector3: return c.livro.centro(), 1, 0.7, "luz", 0.12, 1.3); if k % 5 == 0: Sound.toca("nota", -4.0, PaintGap.ESCALA[k / 5]); await espera(0.06)
	fx.clarao(c.livro.centro(), 9.0, 1.4, 1.6, 2.0); Sound.toca("conquista", 0.0, 0.8); await espera(0.7); await hud.pincel.cobre(0.7); c.alvo_livro = 0.0; c.livro.alvo_luz = 0.0
