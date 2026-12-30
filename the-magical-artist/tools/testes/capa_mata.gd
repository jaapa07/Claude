extends "res://tools/testes/diversao.gd"
## Fotografa a capa do capítulo 3 (assets/story/mata.webp sai daqui, em 960 x 544). Com tela: --robo --capitulo=3 --missao=3 --fotos=pasta --criterios=res://tools/testes/capa_mata.gd
func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes) or Game.cena: await _quadro()
	j = Game.jogador; pasta = Game.valor("fotos"); DirAccess.make_dir_recursive_absolute(pasta); Game.hud.visible = false; Game.missoes.bichos.limpa()
	for n in [[75.2, 79.6, "mata"]]:
		var x: float = n[0]; j.limite = Vector2(-99, 999); j.global_position = Vector3(x, Game.nivel.altura(x), 0.6); FogLight.caminho(x - 14, x + (9.0)); for q: Node in get_tree().root.find_children("*", "ColorDrops", true, false): q.set("visible", false)
		var l: WolfActor = Game.missoes.bichos.poe_lobo(n[1], -1.2, -1.0, 0.0); j.vira(l.centro()); l.olha(j)
		var y: float = Game.nivel.altura(x); Game.cam.cena(Vector3(x + 1.4, y + 1.5, 8.0), Vector3(x + 2.3, y + 1.9, -1.0), 0.1, 38.0); await _seg(2.5); await _foto("capa_" + n[2])
	get_tree().quit()
