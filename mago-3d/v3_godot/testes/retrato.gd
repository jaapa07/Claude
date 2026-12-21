extends SceneTree
## Fotografa o rosto do mago para o retrato do HUD (assets/texturas/retrato.png). Precisa de GPU / Vulkan.
## Uso: godot --path . --script res://testes/retrato.gd -- --saida=<arquivo.png>

func _initialize() -> void:
	var saida := OS.get_cmdline_user_args()[0].split("=")[1]
	var main: Node = (load("res://main.tscn") as PackedScene).instantiate()
	root.add_child(main)
	_rodar.call_deferred(main, saida)


func _rodar(main: Node, saida: String) -> void:
	for k in 4:
		await process_frame
	main.hud.visible = false
	var j: Jogador = main.jogador
	var f := Vector3(sin(j.yaw + 0.3), 0, cos(j.yaw + 0.3))
	var cam := Camera3D.new()
	cam.fov = 26
	root.add_child(cam)
	var c := j.global_position + Vector3(0, 1.62, 0)
	cam.global_position = c + f * 2.9 + Vector3(0, 0.0, 0)
	cam.look_at(c)
	cam.current = true
	for k in 6:
		await process_frame
	j.piscando = 0
	j.piscar_t = 9
	await process_frame
	await process_frame
	root.get_viewport().get_texture().get_image().save_png(saida)
	quit()
