extends StoryScene
## "Estou de olho": o convés de noite, as estrelas se apagam e o vulto da Sombra se levanta de dentro do mar. Só o vulto: nem rosto, nem nome. passo: {antes, surge, fala, volta, fim}
func _cena(p: Dictionary) -> void:
	await hud.pincel.cobre(0.9); var x := j.global_position.x; var o := Vector3(x, 70.0, 0.0); var g := GoldSea.new(o); Game.nivel.add_child(g); var era := j.global_position; j.set_physics_process(false); for q: String in m.gente: (m.gente[q] as Villager).visible = false
	j.global_position = o + Vector3(-1.6, 0, -0.9); j.corpo.rotation.y = PI * 0.93; Game.nivel.noite(1.0); Sound.musica("noite", 1.0); cam.cena(o + Vector3(1.2, 1.9, 5.6), o + Vector3(0.0, 2.2, -10), 0.0, 52.0); cam.salta(); await espera(0.4); await hud.pincel.lava(1.0); await falas(p.antes); hud.cala()
	Sound.musica("", 1.2); await espera(0.6); g.apaga(2.6); Sound.toca("raspa", -4.0, 0.7); await espera(2.4); g.surge(4.6); Sound.toca("sombra", 2.0, 0.5); cam.cena(o + Vector3(1.4, 0.62, 6.4), o + Vector3(0.3, 6.9, -14), 5.0, 60.0); await espera(2.2); cam.treme(0.35); await espera(2.6); await falas(p.fala); hud.cala()
	g.amanhece(3.4); Sound.toca("vento", -2.0, 0.6); cam.cena(o + Vector3(1.2, 1.7, 5.2), o + Vector3(0.0, 2.0, -10), 3.2, 50.0); await espera(3.2); await falas(p.volta); hud.cala(); await hud.pincel.cobre(1.0); j.global_position = era; j.set_physics_process(true); Game.nivel.noite(0.0); g.queue_free()
	for q: String in m.gente: if q != "kellan": (m.gente[q] as Villager).visible = true
