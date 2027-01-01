extends "res://tools/testes/diversao.gd"
## Fotografa o abraço da avó de perto. --robo --capitulo=23 --missao=4 --fotos=pasta --criterios=res://tools/testes/fotos_abraco.gd
func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes) or Game.cena: await _quadro()
	pasta = Game.valor("fotos"); DirAccess.make_dir_recursive_absolute(pasta); Game.hud.visible = false; Game.missoes._poe_cor(400.0); var d := MomentStage.dados("avo"); var o := MomentStage.lugar("avo"); Game.jogador.limite = Vector2(-99, 999); Game.jogador.global_position = Vector3(o.x - 2.6, o.y, -1.2); Game.jogador.vira(o)
	for v: Villager in Game.missoes.gente.values(): v.segue(0.0); v.visible = false
	for t: float in [0.4]:
		d.gente[0][7] = t; MomentStage.monta(); MomentStage.respira("avo", true); Game.cam.cena(o + Vector3(0.0, 1.1, 3.6), o + Vector3(0, 0.6, 0), 0.05, 38.0); await _seg(1.6); await _foto("a_%.1f" % t)
	get_tree().quit()
