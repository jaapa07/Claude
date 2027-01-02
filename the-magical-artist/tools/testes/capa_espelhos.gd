extends "res://tools/testes/diversao.gd"
## Fotografa a capa do capítulo 25 (assets/story/espelhos.webp sai daqui, em 960 x 544): ele sozinho no salão, e no vidro um cavaleiro de frente para ele. Com tela: --robo --capitulo=25 --missao=5 --fotos=pasta --criterios=res://tools/testes/capa_espelhos.gd
func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes) or Game.cena: await _quadro()
	j = Game.jogador; pasta = Game.valor("fotos"); DirAccess.make_dir_recursive_absolute(pasta); Game.hud.visible = false; Game.missoes._poe_cor(400.0); for q: Node in get_tree().root.find_children("*", "ColorDrops", true, false): q.set("visible", false)
	for g: Villager in Game.missoes.gente.values(): g.segue(0.0); g.visible = false
	var x := 129.3; var y: float = Game.nivel.altura(x); j.limite = Vector2(-99, 999); j.global_position = Vector3(x - 1.15, y, -0.7); j.vira(Vector3(x + 2.0, y, -2.6)); var b := MirrorBoss.ator_em(Game.nivel, Vector3(x + 0.55, y, 0.4), -1.0); b.toca("parado", 0.0)
	Game.cam.cena(Vector3(x - 0.5, y + 1.5, 3.2), Vector3(x - 0.2, y + 1.35, -3.5), 0.1, 46.0); await _seg(2.2)
	for k in 6: await _seg(0.16); await _foto("capa_%d" % k)
	get_tree().quit()
