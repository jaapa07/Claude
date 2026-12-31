extends "res://tools/testes/diversao.gd"
## Fotografa o Sakray montado, pose por pose, de lado (como no jogo), de frente e de trás.
## Com tela: --robo --capitulo=6 --missao=5 --fotos=pasta --criterios=res://tools/testes/fotos_montado.gd [--so] (sem o menino) [--x=2407.2] [--so_poses=galope_25,parada_00]
const POSES := [["galope", 0.0], ["galope", 0.25], ["galope", 0.5], ["galope", 0.75], ["passo", 0.3], ["parada", 0.0], ["voo", 0.15], ["voo", 0.5], ["voo", 0.9], ["pinta", 0.2], ["baixa", 0.2]]
const VISTAS := {"lado": [Vector3(0.1, 1.45, 5.0), Vector3(0.0, 1.2, 0.0), 32.0], "frente": [Vector3(3.6, 1.7, 3.0), Vector3(0.1, 1.2, 0.0), 32.0], "tras": [Vector3(-3.6, 2.0, 2.6), Vector3(0.0, 1.25, 0.0), 32.0]}
func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes) or not Game.missoes.montado: await _quadro(); get_parent().set_physics_process(true)
	pasta = Game.valor("fotos"); DirAccess.make_dir_recursive_absolute(pasta); Game.hud.visible = false; var o: JaguarMount = Game.nivel.pista.montaria; var onde := float(Game.valor("x")) if Game.pedido("x") else 2407.2
	while o.global_position.x < onde: await _quadro()
	if Game.pedido("so") and o.menino: o.menino.visible = false; o.menino = null
	Engine.time_scale = 0.0001; var p := o.global_position; o.heroi.corpo.pincel = Vector3.INF; o.heroi.corpo.alvo_pena = 0.0; o.heroi.corpo._w_pincel = 0.0; o.heroi.corpo.pena_visivel = 0.0
	for q: Array in POSES:
		if Game.pedido("so_poses") and not ("%s_%02d" % [q[0], int(float(q[1]) * 100)]) in Game.valor("so_poses").split(","): continue
		var clip: String = {"pinta": "galope", "baixa": "galope"}.get(q[0], q[0]); o.pinta = q[0] == "pinta"; o.baixa = q[0] == "baixa"; o.modo = clip; o._voo = q[1]; o._voo_d = 1.0; o.corpo.ap.play(clip, 0.0); o.corpo.ap.seek(float(q[1]) * o.corpo.ap.current_animation_length, true)
		o._posto(o.heroi.corpo.mix, ""); for i in 14: o._process(0.0); o.heroi.corpo._process(0.03)
		for v: String in VISTAS:
			Game.cam.cena(p + (VISTAS[v][0] as Vector3), p + (VISTAS[v][1] as Vector3), 0.0, VISTAS[v][2]); RenderingServer.render_loop_enabled = true; for i in 5: await _quadro()
			await _foto("%s_%02d_%s" % [q[0], int(float(q[1]) * 100), v]); RenderingServer.render_loop_enabled = false
	get_tree().quit()
