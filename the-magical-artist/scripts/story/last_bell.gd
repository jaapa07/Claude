extends StoryScene
## A primeira palavra (capítulo 21): o {bjorn} puxa a tora e o sino fala por ele. O círculo desce a montanha, e lá embaixo algo responde. passo: {quem, falas: depois da badalada, resposta: falas}
func _cena(p: Dictionary) -> void:
	hud.cala(); var s: BigBell = load("res://scripts/story/choir.gd").sino; var v: Villager = m.gente[p.quem]; var b := s.global_position; var y := chao(b.x); Sound.musica("", 2.0)
	v.vai(b.x - 2.6); cam.cena(Vector3(b.x - 1.0, y + 2.4, 7.0), Vector3(b.x - 0.8, y + 2.2, -2.0), 1.6, 44.0); await espera(1.9); v.olha(b); load("res://scripts/story/hands_say.gd").faz(v, "sino"); await espera(0.5); await s.bate_a_tora(); cam.cena(Vector3(b.x - 1.0, y + 4.6, 16.0), Vector3(b.x - 0.8, y + 3.2, -4.0), 3.4, 50.0); await espera(2.4); await falas(p.falas); hud.cala()
	s.toca(); await espera(1.6); Sound.toca("uivo", -8.0, 0.55); cam.treme(0.12); await espera(1.3); Sound.musica("noite", 2.0); cam.cena(Vector3(j.global_position.x + 0.5, y + 1.9, 6.4), Vector3(j.global_position.x - 0.6, y + 0.75, -0.5), 1.4, 42.0); await falas(p.resposta); hud.cala()
