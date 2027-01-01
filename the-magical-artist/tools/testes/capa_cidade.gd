extends "res://tools/testes/diversao.gd"
## Fotografa a capa do capítulo 23 (assets/story/cidade.webp sai daqui, em 960 x 544): metade da roda já anda, metade ainda espera. Com tela: --robo --capitulo=23 --missao=5 --fotos=pasta --criterios=res://tools/testes/capa_cidade.gd
func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes) or Game.cena: await _quadro()
	j = Game.jogador; pasta = Game.valor("fotos"); DirAccess.make_dir_recursive_absolute(pasta); Game.hud.visible = false; Game.missoes._poe_cor(400.0); for q: Node in get_tree().root.find_children("*", "ColorDrops", true, false): q.set("visible", false)
	for g: Villager in Game.missoes.gente.values(): g.segue(0.0); g.visible = false
	var l: Array = MomentStage.cenas.roda.gente; var y: float = Game.nivel.altura(88.0); for k in l.size(): if k >= 3: l[k].geada(0.0); for c in l[k].get_children(): if c is MeshInstance3D: c.visible = false
	var v: Villager = Game.missoes.gente.freya; v.visible = true; v.poe(Vector3(88.75, y, -0.9), 1.0); v._yaw = deg_to_rad(-8.0); v.gesto("comemora", 99.0); j.limite = Vector2(-99, 999); j.global_position = Vector3(86.9, y, -0.5); j.vira(Vector3(88.2, 0, 2.4)); load("res://scripts/story/empty_place.gd").new()._anel(Vector3(88.0, y + 0.03, -3.4))
	Game.cam.cena(Vector3(87.8, y + 1.2, 4.3), Vector3(88.0, y + 1.25, -3.0), 0.1, 48.0); await _seg(2.2)
	for k in 6: await _seg(0.16); await _foto("capa_%d" % k)
	get_tree().quit()
