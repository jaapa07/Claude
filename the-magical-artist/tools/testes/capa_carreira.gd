extends "res://tools/testes/diversao.gd"
## Fotografa a cavalgada de perto e a capa do capítulo 6 (assets/story/carreira.webp é a foto perto_b, em 960 x 544).
## Com tela: --robo --capitulo=6 --missao=5 --fotos=pasta --criterios=res://tools/testes/capa_carreira.gd
const PONTOS := [["capa_a", 2254.0, Vector3(4.6, 0.9, 7.6), Vector3(0.9, 1.0, 0.0), 40.0], ["capa_b", 2263.0, Vector3(5.6, 1.6, 7.2), Vector3(0.6, 0.7, 0.0), 42.0], ["perto_a", 2300.0, Vector3(1.6, 1.5, 4.6), Vector3(0.2, 1.15, 0.0), 34.0], ["perto_b", 2407.2, Vector3(1.2, 1.4, 4.8), Vector3(0.1, 1.1, 0.0), 34.0], ["capa_c", 2520.0, Vector3(4.8, 1.0, 7.4), Vector3(0.8, 0.9, 0.0), 42.0], ["perto_c", 2612.0, Vector3(1.4, 1.5, 4.6), Vector3(0.1, 1.15, 0.0), 34.0]]
func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes) or not Game.missoes.montado: await _quadro(); get_parent().set_physics_process(true)
	pasta = Game.valor("fotos"); DirAccess.make_dir_recursive_absolute(pasta); Game.hud.visible = false; var o: JaguarMount = Game.nivel.pista.montaria
	for q: Array in PONTOS:
		while o.global_position.x < float(q[1]): await _quadro()
		Engine.time_scale = 0.01; var p := o.global_position; Game.cam.cena(p + (q[2] as Vector3), p + (q[3] as Vector3), 0.0, q[4]); RenderingServer.render_loop_enabled = true; for i in 8: await _quadro()
		await _foto(q[0]); Game.cam.volta(0.0); Engine.time_scale = 1.0; RenderingServer.render_loop_enabled = false
	get_tree().quit()
