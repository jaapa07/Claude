extends StoryScene
## O mar do capítulo 18 sem cena: k 0 = só dunas, 1 = cheio; agita = ondas mais altas.
func _cena(p: Dictionary) -> void: Game.nivel.mar.poe(float(p.get("k", 1.0))); Game.nivel.mar.agita = float(p.get("agita", 1.0))
