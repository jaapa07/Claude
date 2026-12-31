extends Node
## Grava a cena "Estou de olho" (fim do mundo 2). uso: --robo --capitulo=10 --missao=1 --criterios=res://tools/testes/vulto.gd --quadros=<pasta> [--foto]
const FALAS := [[8.6, "???", "Que cor linda. Guarde bem para mim."], [12.2, "Sakray", "Vem buscar."], [14.6, "???", "Ainda não. Estou de olho em você, Sakray."], [18.4, "", ""]]
func _ready() -> void:
	while Game.hud == null or not Game.hud.em_jogo or Game.nivel == null: await get_tree().process_frame
	for i in 30: await get_tree().process_frame
	var pasta: String = Game.valor("quadros"); DirAccess.make_dir_recursive_absolute(pasta); var j := Game.jogador; Game.hud.visible = false; Game.missoes.set_physics_process(false); Game.missoes.set_process(false); j.set_physics_process(false); var x := 400.0; var y := 60.0
	var g := GoldSea.new(Vector3(x, y, 0)); Game.nivel.add_child(g); j.global_position = Vector3(x - 1.6, y, -0.9); j.corpo.rotation.y = PI * 0.93; j.corpo.sopra(Vector3(2.6, 0.5, 0.6)); Game.nivel.noite(1.0); Game.cena = true
	var cl := CanvasLayer.new(); cl.layer = 80; add_child(cl); var t := Label.new(); t.set_anchors_preset(Control.PRESET_BOTTOM_WIDE); t.offset_top = -110; t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; t.add_theme_font_override("font", load("res://assets/fonts/historia.ttf")); t.add_theme_font_size_override("font_size", 38); t.add_theme_constant_override("outline_size", 12); t.add_theme_color_override("font_outline_color", Color("0b1030")); cl.add_child(t)
	var cam := Game.cam; var o := Vector3(x, y, 0); cam.cena(o + Vector3(1.2, 1.9, 5.6), o + Vector3(0.0, 2.2, -10), 0.0, 52.0); cam.salta(); for i in 60: await get_tree().process_frame
	RenderingServer.render_loop_enabled = true; var n := 0
	for f in 24 * 23:
		var s := f / 24.0
		if f < 100: cam.cena(o + Vector3(1.2, 1.9, 5.6), o + Vector3(0.0, 2.2, -10), 0.0, 52.0)
		if f == 48: g.apaga(2.6)
		if f == 100: g.surge(4.6); cam.cena(o + Vector3(1.4, 0.62, 6.4), o + Vector3(0.3, 6.9, -14), 5.0, 60.0)
		if f == 24 * 19: g.amanhece(3.2); cam.cena(o + Vector3(1.2, 1.7, 5.2), o + Vector3(0.0, 2.0, -10), 3.4, 50.0)
		if f in [150, 190]: cam.treme(0.25)
		for q: Array in FALAS: if absf(s - q[0]) < 0.021: t.text = q[2] if q[1] == "" else "%s: %s" % [q[1], q[2]]
		if Game.pedido("foto") and not f in [40, 95, 170, 250, 370, 520]: await get_tree().process_frame; continue
		await RenderingServer.frame_post_draw; get_viewport().get_texture().get_image().save_jpg("%s/%04d.jpg" % [pasta, n], 0.92); n += 1
	get_tree().quit()
