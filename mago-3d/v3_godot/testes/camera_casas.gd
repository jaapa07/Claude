extends SceneTree
## Fotos com a câmera do jogo e o mago encostado nas casas. Uso: -- --quadros=<pasta>
func _initialize() -> void:
	_rodar.call_deferred()

func _rodar() -> void:
	var pasta := "user://"
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--quadros="):
			pasta = a.get_slice("=", 1)
	var main: Node = (load("res://main.tscn") as PackedScene).instantiate()
	main.leve = true
	root.add_child(main)
	await create_timer(0.5).timeout
	main.escolher("fogo") if main.has_method("escolher") else null
	main.jogando = true
	main.camera.vitrine = false
	main.hud.visible = false
	var n := 0
	for q in [[17.257, -8.497, 3.54, 0.0], [17.257, -8.497, 3.54, 0.7], [-13.726, 10.902, 3.66, 0.0], [-13.726, 10.902, 3.66, 1.2], [20.274, 11.4, 3.3, 0.0], [20.274, 11.4, 5.3, 0.3]]:
		var c := Vector2(q[0], q[1])
		var fora := -c.normalized()  # lado da praça
		var p: Vector2 = c + fora * (q[2] + 0.5)
		main.jogador.posicionar(Vector3(p.x, 0, p.y), 0)
		main.camera.yaw = atan2(-fora.x, -fora.y) + q[3]  # câmera do lado da casa
		main.camera.cy = main.camera.yaw
		await create_timer(1.5).timeout
		root.get_texture().get_image().save_png("%s/casa%d.png" % [pasta, n])
		print("foto casa", n, " braço ", main.camera._perto)
		n += 1
	quit()
