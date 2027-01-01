extends "res://tools/testes/diversao.gd"
## Um capítulo em rascunho não pode aparecer para quem joga. Sem tela: --robo --capitulo=18 --criterios=res://tools/testes/rascunho.gd
func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo: await _quadro()
	var n := 1; while Chapters.existe(n + 1): n += 1
	print("RASCUNHO último capítulo que existe: %d; 19 existe: %s; 19 tem arquivo: %s" % [n, Chapters.existe(19), FileAccess.file_exists("res://data/missoes/cap19.json")]); get_tree().quit()
