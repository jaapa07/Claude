extends "res://tools/testes/diversao.gd"
## As dunas viram ondas (living_sea.gd): fotos com a areia seca, a água chegando e o mar cheio.
## Com tela: --robo --capitulo=18 --missao=0 --fotos=pasta --criterios=res://tools/testes/mar_volta.gd
func _tira(n: String) -> void:
	RenderingServer.render_loop_enabled = true
	for i in 5: await _quadro()
	await _foto(n); RenderingServer.render_loop_enabled = false     # só com --fixed-fps
func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes): await _quadro()
	pasta = Game.valor("fotos"); DirAccess.make_dir_recursive_absolute(pasta); Game.auto = true; RenderingServer.render_loop_enabled = false; await _seg(1.0)
	while Game.cena or Game.jogador == null or not Game.jogador.livre(): await _quadro()
	Game.auto = false; var j := Game.jogador; var m: LivingSea = Game.nivel.mar; Game.missoes._muro = 900.0; Game.missoes._limites(); Game.missoes.alvo_x = INF; Game.hud.visible = false
	for x: float in [18.0, 66.0]:
		m.poe(0.0); j.aparece(Vector3(x, Game.nivel.altura(x) + 0.05, 0.2), 1.0); await _seg(0.4); Game.cam.salta(); await _seg(2.0); await _tira("d_%d_0" % x)
		m.volta(6.0); await _seg(2.7); await _tira("d_%d_1" % x); await _seg(4.5); await _tira("d_%d_2" % x)
	print("MAR ", "certo" if is_equal_approx(m.k, 1.0) and Game.nivel.dados.zonas[0].fundo == "bg_mar" else "ERRADO"); get_tree().quit()
