extends "res://tools/testes/diversao.gd"
## Uma foto parada da noite de um capítulo, para comparar duas versões do sombreador comum. --criterios=res://tools/testes/noite_igual.gd --fotos=pasta
func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes) or Game.missoes.atual < 0: await _quadro()
	pasta = Game.valor("fotos"); DirAccess.make_dir_recursive_absolute(pasta); await _seg(2.0); j = Game.jogador; var o := j.global_position; Game.hud.visible = false; Game.combate.visible = false; Game.nivel.noite(1.0)
	if Game.nivel.festa: Game.nivel.festa.set("_sujo", true)
	Game.cam.cena(o + Vector3(4, 3.0, 11), o + Vector3(4, 1.6, 0), 0.0, 46.0); await _seg(1.0); seed(1); print("LUZ_COR ", Game.nivel.hora); get_tree().paused = true
	await _foto("cap%02d" % Game.missoes.capitulo); get_tree().quit()
