extends StoryScene
## Alguém vai embora andando, sem olhar para trás. passo: {quem, x, falas}
func _cena(p: Dictionary) -> void:
	var v: Villager = m.gente[p.quem]; v.segue(0.0); v._olha = null; v.vai(p.x); var a := v.global_position; cam.cena(Vector3(lerpf(a.x, p.x, 0.35), a.y + 1.7, 9.0), Vector3(lerpf(a.x, p.x, 0.5), a.y + 1.3, -1.0), 1.4, 40.0); j.vira(Vector3(p.x, 0, 0)); await espera(2.4); await falas(p.get("falas", [])); hud.cala(); await espera(1.0); v.poe(Vector3(p.x + 60.0, chao(p.x + 60.0), -1.5), 1.0)
