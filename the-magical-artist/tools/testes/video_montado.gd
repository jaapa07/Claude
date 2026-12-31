extends "res://tools/testes/diversao.gd"
## Grava a cavalgada em quadros, com a câmera do jogo e de perto. --robo --capitulo=6 --missao=2 --quadros=pasta --de=x --seg=8 [--perto] --criterios=res://tools/testes/video_montado.gd (com --fixed-fps 30)
func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes) or not Game.missoes.montado: await _quadro(); get_parent().set_physics_process(true)
	pasta = Game.valor("quadros"); DirAccess.make_dir_recursive_absolute(pasta); var o: JaguarMount = Game.nivel.pista.montaria
	while o.global_position.x < float(Game.valor("de")): await _quadro()
	RenderingServer.render_loop_enabled = true; if Game.pedido("perto"): Game.hud.visible = false
	for i in int(float(Game.valor("seg")) * 30.0):
		if Game.pedido("perto"): var p := o.global_position; Game.cam.cena(p + Vector3(1.5 - i * 0.012, 1.55, 4.6), p + Vector3(0.15, 1.15, 0), 0.0, 36.0)
		await RenderingServer.frame_post_draw; get_viewport().get_texture().get_image().save_jpg("%s/%04d.jpg" % [pasta, i], 0.9)
	get_tree().quit()
