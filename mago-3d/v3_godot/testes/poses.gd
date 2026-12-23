extends SceneTree
## Fotos do mago nas poses principais. Uso: -- --quadros=<pasta>
func _initialize() -> void:
	_rodar.call_deferred()

func _rodar() -> void:
	var pasta: String = OS.get_cmdline_user_args()[0].get_slice("=", 1)
	var main: Node = (load("res://main.tscn") as PackedScene).instantiate()
	main.leve = "--leve" in OS.get_cmdline_user_args()
	root.add_child(main)
	await create_timer(0.5).timeout
	main.hud.escolher("fogo")
	main.comecar()
	main.hud.visible = false
	main.set_process(false)
	main.camera.set_process(false)
	main.magias.marcar = false
	var j: Jogador = main.jogador
	var c: Camera3D = main.camera.cam
	c.fov = 32
	for q in [["parado", ""], ["andar1", ""], ["andar2", ""], ["correr", ""], ["orb", "orb"], ["ice", "ice"], ["fire", "fire"], ["shield", "shield"], ["pulo", ""], ["esquiva", ""], ["costas", ""], ["rosto", ""], ["rosto2", ""], ["jogo", ""], ["caido", ""]]:
		j.posicionar(Vector3(0.6, 0, 11.5), 0)
		j.correndo = q[0] == "correr"
		j.yaw_camera = PI
		j.entrada = Vector2(0, 1) if q[0] in ["andar1", "andar2", "correr", "costas"] else Vector2.ZERO
		await create_timer(0.5 if q[0] != "andar2" else 0.68).timeout
		if q[1] != "":
			j.iniciar_conjuracao(q[1], 0.7)
			await create_timer(0.35).timeout
		if q[0] == "pulo":
			j.pular()
			await create_timer(0.3).timeout
		if q[0] == "esquiva":
			j.esquiva_t = 0.3
			await create_timer(0.18).timeout
		if q[0] == "caido":
			j.queda = 1.0
			j.morto = 0.1
			await create_timer(1.2).timeout
		var p := j.global_position + Vector3(0, 1.1, 0)
		var de := Vector3(1.6, 0.7, 5.0) if q[0] not in ["costas", "andar2", "correr"] else (Vector3(-1.5, 1.2, -5.0) if q[0] == "costas" else Vector3(-4.6, 0.4, 2.6))
		c.look_at_from_position(p + de, p)
		if q[0].begins_with("rosto"):
			c.look_at_from_position(j.global_position + (Vector3(0, 1.75, 2.6) if q[0] == "rosto" else Vector3(1.4, 2.1, 2.2)), j.global_position + Vector3(0, 1.72, 0))
		if q[0] == "jogo":  # altura e distância da câmera do jogo, vendo o mago de frente
			c.look_at_from_position(j.global_position + Vector3(1.5, 3.2, 6.5), j.global_position + Vector3(0, 1.4, 0))
		await process_frame
		await process_frame
		root.get_texture().get_image().save_png("%s/%s.png" % [pasta, q[0]])
		print("foto ", q[0])
	quit()
