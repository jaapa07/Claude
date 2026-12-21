extends SceneTree
## Fotos do cenário. Uso: godot --path . --script res://testes/vistas.gd -- --quadros=<pasta> --vistas=nome:x,y,z:ax,ay,az;...
## (y e ay são alturas acima do chão). A vista "topo" é o mapa visto de cima. --cap=<n> abre o capítulo n.

func _initialize() -> void:
	var o := {"cap": "1"}
	for a in OS.get_cmdline_user_args():
		o[a.get_slice("=", 0).trim_prefix("--")] = a.get_slice("=", 1)
	var main: Node = (load("res://main.tscn") as PackedScene).instantiate()
	main.leve = o.has("leve")
	root.add_child(main)
	_rodar.call_deferred(main, o)


func _rodar(main: Node, o: Dictionary) -> void:
	for k in 4:
		await process_frame
	main.escolher_origem("fogo")
	main.inimigos.dano_jogador = func(_n, _d): pass
	if int(o["cap"]) > 1:
		main.missoes.abrir_capitulo(int(o["cap"]), true)
		main.inimigos.definir_capitulo(int(o["cap"]))
	main.hud.visible = o.has("hud")
	if o.has("toque"):
		main.hud.ativar_toque()
		main._mestre_fala(main.missoes.capitulo)
		main.hud._faixa_t = 0.0
		main.jogador.nivel = 7
		main.despertar("agua")
		main.despertar("ar")
		await create_timer(1.0).timeout
	var cam := Camera3D.new()
	cam.fov = 60
	cam.far = 900
	root.add_child(cam)
	for v in o["vistas"].split(";"):
		var q: PackedStringArray = v.split(":")
		if q[0].begins_with("topo"):
			var r := float(q[1]) if q.size() > 1 else 90.0
			cam.projection = Camera3D.PROJECTION_ORTHOGONAL
			cam.size = r * 2
			cam.global_position = Vector3(0, 300, 0)
			cam.rotation = Vector3(-PI / 2, 0, 0)
			main.visual.get_node("AmbienteRPG").environment.fog_enabled = false
		else:
			cam.projection = Camera3D.PROJECTION_PERSPECTIVE
			var p := q[1].split_floats(",")
			var a := q[2].split_floats(",")
			main.jogador.posicionar(Vector3(a[0], 0, a[2]).lerp(Vector3(p[0], 0, p[2]), 0.55), 0.0)
			main.jogador.visible = o.has("mago")
			cam.global_position = Vector3(p[0], main.magias.chao(p[0], p[2]) + p[1], p[2])
			cam.look_at(Vector3(a[0], main.magias.chao(a[0], a[2]) + a[1], a[2]))
		cam.current = true
		for k in (12 if o.has("toque") else 5):
			await process_frame
		if o.has("peso"):
			var i := func(q): return RenderingServer.get_rendering_info(q)
			var a: Array = [i.call(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME), i.call(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME) / 1000]
			main.cenario.visible = false
			main.missoes.ato2.visible = false
			for k in 2:
				await process_frame
			print("foto peso ", q[0], ": com ", a, " sem ", [i.call(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME), i.call(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME) / 1000])
			main.cenario.visible = true
			main.missoes.ato2.visible = true
			for k in 2:
				await process_frame
		root.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [o["quadros"], q[0]])
		print("foto ", q[0])
		if q[0].begins_with("topo"):
			main.visual.get_node("AmbienteRPG").environment.fog_enabled = true
	quit()
