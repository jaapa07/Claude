extends "res://tools/testes/diversao.gd"
## Fotografa a capa do capítulo 5 (assets/story/serra.webp sai daqui, em 960 x 544). Com tela: --robo --capitulo=5 --missao=3 --fotos=pasta --criterios=res://tools/testes/capa_serra.gd
func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes) or Game.cena: await _quadro()
	j = Game.jogador; pasta = Game.valor("fotos"); DirAccess.make_dir_recursive_absolute(pasta); Game.hud.visible = false; Game.missoes.bichos.limpa()
	for q: Node in get_tree().root.find_children("*", "ColorDrops", true, false): q.set("visible", false)
	var w: MapWork = Game.nivel.lacunas["ponte_2"]; w.d.guia = [[0.5, 1.0]]; w.d.borroes = []; w.ja()
	w._tinta.visible = true
	for i in range(8, w._n): w._a[i] = 1.0; w._b[i] = 0.0; w._poe(i)                              # a metade da frente ainda é tinta
	j.limite = Vector2(-99, 999); j.global_position = Vector3(109.6, w.em(109.6) + 0.05, 0.3); var l: Villager = Game.missoes.gente.mapeiro; l.poe(Vector3(105.8, Game.nivel.altura(105.8), -0.4), 1.0); j.vira(Vector3(114, 0, 0))
	var y := w.em(110.5); Game.cam.cena(Vector3(109.0, y + 0.9, 9.4), Vector3(110.4, y + 1.7, -1.0), 0.1, 40.0); await _seg(2.5); await _foto("capa_serra"); get_tree().quit()
