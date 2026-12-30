extends "res://tools/testes/diversao.gd"
## Fotografa a capa do capítulo 8: a luta com o Contrarregra (assets/story/castelo.webp é a melhor delas, em 960 x 544).
## Com tela: --robo --capitulo=8 --missao=4 --fotos=pasta --criterios=res://tools/testes/capa_castelo.gd
func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes) or not Game.missoes.portas: await _quadro(); get_parent().set_physics_process(true)
	pasta = Game.valor("fotos"); DirAccess.make_dir_recursive_absolute(pasta); await _seg(3.0); var k := 0
	for q: Array in [[Vector3(4.6, 2.2, 6.6), Vector3(-0.2, 2.0, -0.6), 48.0], [Vector3(-4.6, 2.0, 6.6), Vector3(0.4, 2.0, -0.6), 48.0], [Vector3(1.2, 1.9, 7.6), Vector3(0.0, 2.3, -0.6), 46.0], [Vector3(6.0, 2.6, 5.2), Vector3(-1.0, 1.6, -0.4), 46.0]]:
		await _seg(4.0); Engine.time_scale = 0.01; Game.hud.visible = false; var p := Vector3(Game.jogador.global_position.x, Game.jogador.global_position.y, 0.0)
		Game.cam.cena(p + (q[0] as Vector3), p + (q[1] as Vector3), 0.0, q[2]); RenderingServer.render_loop_enabled = true; for i in 8: await _quadro()
		await _foto("castelo_%d" % k); k += 1; Game.cam.volta(0.0); Engine.time_scale = 1.0; Game.hud.visible = true; RenderingServer.render_loop_enabled = false
	get_tree().quit()
