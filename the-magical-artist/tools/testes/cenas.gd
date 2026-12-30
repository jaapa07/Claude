extends "res://tools/testes/diversao.gd"
## Abre cada script de história e de missão: eles só carregam quando a cena chega, e um erro neles passaria calado.
## godot --headless --path . -- --robo --capitulo=3 --missao=0 --criterios=res://tools/testes/cenas.gd

func _roda() -> void:
	var ruins := 0; var n := 0
	for pasta: String in ["story", "progression", "fun", "npc", "ui", "world", "summoning", "enemy_ai", "combat"]:
		for f in DirAccess.get_files_at("res://scripts/" + pasta):
			if not f.ends_with(".gd"): continue
			n += 1; var s: GDScript = load("res://scripts/%s/%s" % [pasta, f])
			if s == null or not s.can_instantiate() and not s.is_abstract(): ruins += 1; print("DEFEITO: não abre ", pasta, "/", f)
	print("CENAS: %d scripts, %d falha(s)" % [n, ruins]); get_tree().quit(mini(ruins, 1))
