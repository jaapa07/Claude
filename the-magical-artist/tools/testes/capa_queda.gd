extends "res://tools/testes/diversao.gd"
## Fotografa a capa do capítulo 28 (assets/story/queda.webp sai daqui, em 960 x 544): ele de costas para a mata, no único círculo de cor, e dois olhos amarelos no escuro. Com tela: --robo --capitulo=28 --missao=3 --fotos=pasta --criterios=res://tools/testes/capa_queda.gd
func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes) or Game.cena: await _quadro()
	j = Game.jogador; pasta = Game.valor("fotos"); DirAccess.make_dir_recursive_absolute(pasta); Game.hud.visible = false; for q: Node in get_tree().root.find_children("*", "ColorDrops", true, false): q.set("visible", false)
	if Game.combate.coisas: for q: Node in Game.combate.coisas.get_children(): if q is Node3D: q.visible = false
	for g: Villager in Game.missoes.gente.values(): g.segue(0.0); g.visible = false
	var b := DeepDark.aqui(); var x := 97.4; var y: float = Game.nivel.altura(x); j.limite = Vector2(-99, 999); j.global_position = Vector3(x, y, 0.2); j.vira(Vector3(x + 2.0, y, 0)); b.preso = 0.78
	var s: StoryScene = load("res://scripts/story/sniffed.gd").new(); s.prende(Game.missoes); s._olhos(); s._poe(Vector3(x + 3.3, y + 1.0, -3.1)); s._acende(1.0)
	Game.cam.cena(Vector3(x + 1.3, y + 1.6, 6.2), Vector3(x + 1.3, y + 1.35, -1.0), 0.1, 42.0); await _seg(2.2)
	for k in 6: await _seg(0.4); await _foto("capa_%d" % k)
	get_tree().quit()
