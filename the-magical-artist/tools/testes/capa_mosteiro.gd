extends "res://tools/testes/diversao.gd"
## Fotografa a capa do capítulo 21 (assets/story/mosteiro.webp sai daqui, em 960 x 544). Com tela: --robo --capitulo=21 --missao=4 --fotos=pasta --criterios=res://tools/testes/capa_mosteiro.gd
func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes) or Game.cena: await _quadro()
	j = Game.jogador; pasta = Game.valor("fotos"); DirAccess.make_dir_recursive_absolute(pasta); Game.hud.visible = false; Game.missoes._poe_cor(400.0); for q: Node in get_tree().root.find_children("*", "ColorDrops", true, false): q.set("visible", false)
	load("res://scripts/story/choir.gd").monta(true, true); for g: Villager in Game.missoes.gente.values(): g.segue(0.0); g.visible = false
	var b: Villager = Game.missoes.gente.bjorn; b.visible = true; b.poe_estado(1); b.poe(Vector3(221.2, Game.nivel.altura(221.2), -0.9), 1.0); j.limite = Vector2(-99, 999); j.global_position = Vector3(219.2, Game.nivel.altura(219.2), 0.5); j.vira(Vector3(223.4, 0, -3)); Game.nivel.noite(0.5)
	var y: float = Game.nivel.altura(221.0); Game.cam.cena(Vector3(221.0, y + 1.5, 8.6), Vector3(221.9, y + 2.5, -2.0), 0.1, 44.0); await _seg(2.5); load("res://scripts/story/choir.gd").sino.toca(0.6)
	for k in 6: await _seg(0.14); await _foto("capa_%d" % k)
	get_tree().quit()
