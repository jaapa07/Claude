extends StoryScene
## Arruma a festa do porto (capítulo 17): o Guardião manso e as estantes no fundo, mesmo para quem chega por um jogo salvo. Com `le`, alguém lê o que se salvou primeiro.
## passo: {leve: só prepara o fundo; estantes, le: {id: falas}, x}
func _cena(p: Dictionary) -> void:
	BookShelf.alivia_fundo(); if p.get("leve", false): return                      # só isso: o fundo leve, antes do chefe
	var est := BookShelf.todas(p.estantes); load("res://scripts/story/standing_shelves.gd").acha(m); var id: String = Game.dados.estante if Game.dados.estante != "" else "mar"
	if not p.has("le"):
		for e: BookShelf in est: if e.rasgo == null: e.rasgo = load("res://scripts/story/sew_shelves.gd")._abre(e); e.rasgo.poe(1.0 if {"mar": 0, "receitas": 1, "desenhos": 2}[id] == est.find(e) else 0.5)
		return
	var l: Array = p.le[id]; var v: Villager = m.gente.get(l[0][0]); var o := v.global_position if v else Vector3(p.x, chao(p.x), -1.0); j.vira(o); cam.cena(o + Vector3(-0.9, 1.7, 6.0), o + Vector3(-0.4, 0.9, 0), 0.9, 40.0); Sound.toca("vira", -2.0); m.entra_cena(); await falas(l); hud.cala()
