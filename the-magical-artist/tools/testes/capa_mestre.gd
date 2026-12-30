extends "res://tools/testes/diversao.gd"
## Fotografa a capa do capítulo 9: as máscaras indo embora (assets/story/mestre.webp é a melhor delas, em 960 x 544).
## Com tela: --robo --capitulo=9 --missao=4 --fotos=pasta --criterios=res://tools/testes/capa_mestre.gd
func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes): await _quadro(); get_parent().set_physics_process(true)
	pasta = Game.valor("fotos"); DirAccess.make_dir_recursive_absolute(pasta); get_parent().set_physics_process(false); Game.auto = false; await _seg(2.5); var j := Game.jogador; var x := 72.0; var y := Game.nivel.altura(x)
	j.aparece(Vector3(x, y + 0.05, 0.8), 1.0); var b := MaskSwarm.new(Vector3(x + 2.0, y, 0)); Game.nivel.add_child(b); b.forca = 1.0; b.calma = 0.6; Game.missoes.noite.anoitece(0.0)
	Game.missoes._muda_gente(["menina", x - 1.3, 0.3, 1.0]); await _seg(2.0); var k := 0
	for q: Array in [[Vector3(-0.7, 1.2, 4.6), Vector3(0.6, 2.05, 0), 52.0], [Vector3(-2.6, 0.9, 4.4), Vector3(0.8, 2.1, -1.0), 56.0], [Vector3(0.0, 0.8, 4.0), Vector3(0.2, 1.75, 0), 54.0]]:
		await _seg(1.0); Engine.time_scale = 0.01; Game.hud.visible = false; var p := Vector3(x, y, 0.0); Game.cam.cena(p + (q[0] as Vector3), p + (q[1] as Vector3), 0.0, q[2]); RenderingServer.render_loop_enabled = true; for i in 8: await _quadro()
		await _foto("mestre_%d" % k); k += 1; Game.cam.volta(0.0); Engine.time_scale = 1.0; Game.hud.visible = true; RenderingServer.render_loop_enabled = false
	get_tree().quit()
