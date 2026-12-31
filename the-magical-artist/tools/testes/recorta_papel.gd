extends Node
## Recorta o Sakray de papel em folhas (assets/story/sakray_papel_N): a pilha do capítulo 18 usa estas, porque cinco corpos 3D pesariam demais no celular.
## uso: --robo --capitulo=18 --missao=2 --criterios=res://tools/testes/recorta_papel.gd --quadros=<pasta>
func _ready() -> void:
	while Game.hud == null or Game.nivel == null: await get_tree().process_frame
	var v := SubViewport.new(); v.size = Vector2i(512, 640); v.transparent_bg = true; v.own_world_3d = true; v.render_target_update_mode = SubViewport.UPDATE_ALWAYS; add_child(v); var c := Camera3D.new(); c.projection = Camera3D.PROJECTION_ORTHOGONAL; c.size = 2.3; v.add_child(c); c.position = Vector3(0, 1.0, 6); var l := DirectionalLight3D.new(); l.rotation_degrees = Vector3(-35, -30, 0); v.add_child(l)
	var b := PaperSakray.new(); v.add_child(b); b.rotation.y = -0.35; RenderingServer.render_loop_enabled = true; var i := 0
	for q: Array in [["parado", 0.4], ["comandar", 0.6], ["pinta_pronto", 0.5]]:
		if b.ap.has_animation(q[0]): b.ap.play(q[0], 0.0); b.ap.seek(q[1], true); b.ap.pause()
		for k in 6: await get_tree().process_frame
		await RenderingServer.frame_post_draw; v.get_texture().get_image().save_png("%s/%d.png" % [Game.valor("quadros"), i]); i += 1
	print("RECORTADO ", b.ap.get_animation_list()); get_tree().quit()
