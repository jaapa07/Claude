extends "res://tools/testes/criterios.gd"
## Vários capítulos sem fechar o jogo: a memória de pintura tem de descer quando o lugar muda, e não somar os dois. Precisa de tela (xvfb-run).
## --robo --toque --capitulo=7 --missao=1 --criterios=res://tools/testes/seguidos.gd --caps=7,8,14,16,17
static var _vez := 0

func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes): await _quadro()
	await _seg(2.0); RenderingServer.render_loop_enabled = true; for i in 5: await _quadro()
	var caps := Game.valor("caps").split(","); var r := RenderingServer; print("SEGUIDO capítulo %d: textura %.0f MB, tudo %.0f MB" % [Game.missoes.capitulo, r.get_rendering_info(r.RENDERING_INFO_TEXTURE_MEM_USED) / 1048576.0, r.get_rendering_info(r.RENDERING_INFO_VIDEO_MEM_USED) / 1048576.0])
	_vez += 1; if _vez >= caps.size(): get_tree().quit(); return
	Game.devolve(); Game.dados = Game.missoes.simula(1, int(caps[_vez])); SaveManager.salva(Game.dados); get_tree().current_scene.call("_remonta", true)
