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
	var spots := [["1aldeia", Vector2i(33, 69), 0], ["2lago", Vector2i(20, 56), 1], ["3acampamento", Vector2i(50, 56), 2], ["4rio", Vector2i(35, 43), 0], ["5campo", Vector2i(26, 31), 1], ["6patio", Vector2i(25, 21), 0], ["7plato", Vector2i(59, 20), 2], ["8vila", Vector2i(19, 66), 1]]
	p.set_physics_process(false)
	if pre.begins_with("m"):
		spots = [spots[0], spots[3], spots[6]]
	elif pre == "c":
		spots = []
	for s in spots:
		p.global_position = lv.center(s[1])
		p.hero = s[2]
		p.hero_changed.emit()
		main.cam.reset_smoothing()
		for i in 8: await get_tree().process_frame
		p._update_sprite()
		for i in 2: await get_tree().process_frame
		await snap("%s/%s-%s.png" % [out, pre, s[0]])
	p.set_physics_process(true)
	# Combate: inimigos perto e golpe carregado de Faísca
	p.global_position = lv.center(Vector2i(40, 36))
	p.hero = 1
	main.cam.reset_smoothing()
	for d in [Vector2(-120, -60), Vector2(110, -90), Vector2(20, -160)]:
		main._enemy("chaser", 0, p.global_position + d).aggro = true
	for i in 12: await get_tree().process_frame
	p.aim = Vector2(-0.4, -1).normalized()
	p.attack_press(); p.attack_release()
	for i in 3: await get_tree().process_frame
	await snap("%s/%s-9combate.png" % [out, pre])
	for i in 20: await get_tree().process_frame
	p.aim = Vector2(-0.4, -1).normalized()
	p.attack_cd = 0.0; p.chain_n = 1; p.last_attack = p.clock
	p.attack_press(); p.attack_release()
	for i in 9: await get_tree().process_frame
	await snap("%s/%s-9final.png" % [out, pre])
	for k in 3:
		p.switch_to(k)
		p.hp = 10
		p.attack_cd = 0.0
		p.attack_press()
		p.hold_start -= 1.0
		p.attack_release()
		for i in 12: await get_tree().process_frame
		await snap("%s/%s-9forte%d.png" % [out, pre, k])
		for i in 20: await get_tree().process_frame
	var b = main.boss
	p.global_position = b.global_position + Vector2(0, 230)
	main.cam.reset_smoothing()
	for i in 12: await get_tree().process_frame
	b.lunge_dir = Vector2.DOWN
	b.state = "windup"; b.st = 0.2
	for i in 8: await get_tree().process_frame
	await snap("%s/%s-9chefe.png" % [out, pre])
	get_tree().quit()
