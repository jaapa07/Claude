extends Node
## Fotografa a tela de início com o logo se formando. uso: --criterios=res://tools/testes/titulo.gd --quadros=<pasta>
func _ready() -> void:
	while Game.hud == null or not Game.hud.em_jogo: await get_tree().process_frame
	var pasta: String = Game.valor("quadros"); DirAccess.make_dir_recursive_absolute(pasta); Game.hud.visible = false; RenderingServer.render_loop_enabled = true; var cl := CanvasLayer.new(); cl.layer = 90; add_child(cl); var t := TitleMenu.new(); cl.add_child(t); await get_tree().process_frame; await get_tree().process_frame; t.abre()
	for f in 100:
		await RenderingServer.frame_post_draw
		if f in [12, 22, 34, 99]: get_viewport().get_texture().get_image().save_png("%s/%02d.png" % [pasta, f])
	get_tree().quit()
