# Prints da fase em vários pontos: godot --path . res://tests/shots.tscn -- <pasta> <prefixo>
extends Node

func _ready() -> void:
	_run.call_deferred()

func snap(path: String) -> void:
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png(path)

func _run() -> void:
	var args := OS.get_cmdline_user_args()
	var out: String = args[0] if args.size() > 0 else "/tmp"
	var pre: String = args[1] if args.size() > 1 else "d"
	var game = get_node("/root/Game")
	game.reset_save()
	var main = load("res://main.tscn").instantiate()
	get_tree().root.add_child(main)
	for i in 5: await get_tree().process_frame
	await snap("%s/%s-0menu.png" % [out, pre])
	main.hud._close_menu()
	main.start_game(false)
	if pre.begins_with("m"):
		main.hud.set_touch(true)
	var p = main.player
	var lv = main.level
	var spots := [["1aldeia", Vector2i(30, 54), 0], ["2rio", Vector2i(24, 40), 0], ["3abismo", Vector2i(24, 27), 1], ["4patio", Vector2i(26, 18), 0], ["5arena", Vector2i(32, 9), 2]]
	for s in spots:
		p.global_position = lv.center(s[1])
		p.hero = s[2]
		p.hero_changed.emit()
		main.cam.reset_smoothing()
		for i in 25: await get_tree().process_frame
		if s[0] == "2rio":
			p.aim = Vector2.UP
			p.attack_press(); p.attack_release()
			for i in 4: await get_tree().process_frame
		await snap("%s/%s-%s.png" % [out, pre, s[0]])
	# Combate: inimigos perto e golpe carregado de Faísca
	p.global_position = lv.center(Vector2i(24, 30))
	p.hero = 1
	main.cam.reset_smoothing()
	for d in [Vector2(-120, -60), Vector2(110, -90), Vector2(20, -160)]:
		main._enemy("chaser", 0, p.global_position + d).aggro = true
	for i in 30: await get_tree().process_frame
	p.aim = Vector2.UP
	p.attack_press()
	p.hold_start -= 1.0
	p.attack_release()
	for i in 6: await get_tree().process_frame
	await snap("%s/%s-6combate.png" % [out, pre])
	var b = main.boss
	p.global_position = b.global_position + Vector2(0, 230)
	main.cam.reset_smoothing()
	for i in 40: await get_tree().process_frame
	b.lunge_dir = Vector2.DOWN
	b.state = "windup"; b.st = 0.2
	for i in 8: await get_tree().process_frame
	await snap("%s/%s-7chefe.png" % [out, pre])
	get_tree().quit()
