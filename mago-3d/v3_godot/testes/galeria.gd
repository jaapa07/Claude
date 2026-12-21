extends SceneTree
## Fotografa cada criatura de perto, dentro do jogo (precisa de GPU / Vulkan).
## Uso: godot --path . --script res://testes/galeria.gd -- --quadros=<pasta> [--so=golem,silfo]

func _initialize() -> void:
	var pasta := ""
	var so: PackedStringArray = []
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--quadros="):
			pasta = a.split("=")[1]
		elif a.begins_with("--so="):
			so = a.split("=")[1].split(",")
	var main: Node = (load("res://main.tscn") as PackedScene).instantiate()
	root.add_child(main)
	_rodar.call_deferred(main, pasta, so)


func _rodar(main: Node, pasta: String, so: PackedStringArray) -> void:
	for k in 5:
		await process_frame
	main.escolher_origem("fogo")
	main.inimigos.dano_jogador = func(_n, _d): pass
	main.hud.visible = false
	main.magias.marcar = false
	var cam := Camera3D.new()
	cam.fov = 45
	root.add_child(cam)
	for tipo in Inimigos.TIPOS:
		if not so.is_empty() and not tipo in so:
			continue
		var esc: float = Inimigos.TIPOS[tipo].get("escala", 1.0)
		var c := Vector3(21, 0, 51)
		c.y = main.magias.chao(c.x, c.z)
		var i: Inimigo = main.inimigos._novo(tipo, c)
		i.corpo.rotation.y = PI * 0.88
		main.jogador.global_position = c + Vector3(3.5, 0, 2.5) * esc
		cam.global_position = c + Vector3(0.3, 1.9, 5.2 if tipo != "guardiao" else 8.6) * esc
		cam.look_at(c + Vector3(0, 1.3 if tipo != "guardiao" else 2.1, 0) * esc)
		cam.current = true
		i.d = i.d.duplicate()
		i.d["vel"] = 0.0
		i.cd_ataque = 99.0
		var quadros := 0
		while quadros < 14:
			quadros += 1
			i.global_position = Vector3(c.x, i.global_position.y, c.z)
			await process_frame
		# de frente para o rosto
		main.jogador.visible = false
		var f := (-i.corpo.global_basis.z.normalized()).rotated(Vector3.UP, 0.35)
		cam.global_position = c + f * (5.0 if tipo != "guardiao" else 8.6) * esc + Vector3(0, 1.7, 0) * esc
		cam.look_at(c + Vector3(0, 1.3 if tipo != "guardiao" else 2.1, 0) * esc)
		await process_frame
		await process_frame
		await process_frame
		root.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [pasta, tipo])
		print("foto ", tipo)
		main.inimigos.vivos.erase(i)
		main.magias.alvos.erase(i)
		i.queue_free()
	quit()
