extends "res://tools/testes/diversao.gd"
## A Eira no capítulo 16: o que é do Sakray não muda no arquivo, o que é dela volta ao continuar, e tudo volta a ser dele no 17. Com tela, fotografa os movimentos.
## --robo --capitulo=16 --missao=0 [--fotos=pasta] --criterios=res://tools/testes/mae.gd
const POSES := [["loco", 0.4, 25.0, 0.0], ["loco", 0.2, 80.0, 1.25], ["loco", 0.1, 80.0, 5.0], ["loco", 0.3, 45.0, 5.0], ["pular", 0.3, 60.0, 0.0], ["cair", 0.3, 60.0, 0.0], ["esquivar", 0.2, 70.0, 0.0], ["dano", 0.15, 50.0, 0.0], ["ataque_1", 0.25, 60.0, 0.0], ["ataque_2", 0.3, 60.0, 0.0], ["ataque_3", 0.3, 60.0, 0.0], ["escudo", 0.5, 60.0, 0.0], ["guiar", 0.6, 60.0, 0.0], ["pinta_2", 0.4, 60.0, 0.0], ["pinta_4", 0.4, 200.0, 0.0], ["falar", 1.0, 20.0, 0.0], ["ajoelhado", 0.5, 40.0, 0.0], ["invocar", 0.4, 30.0, 0.0], ["loco", 0.5, 200.0, 0.0], ["mania_mao", 1.2, 20.0, 0.0]]

func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes): await _quadro()
	Game.auto = false; await _seg(1.0); var erros := 0; var antes := Game.dados; var dele_antes := Game._dele; SaveManager.usa(98)
	# um Sakray do fim do 15, com tudo dele
	var d: Dictionary = Game.missoes.simula(0, 16); d.paginas = ["onca", "espada", "defensor", "golem", "lobo"]; d.atalhos = ["onca", "lobo", "golem", "defensor"]; d.niveis = {"onca": 3, "lobo": 2}; d.reforcos = {"onca": 1}; d.arma = "lanca"; d.especial = true; d.tinta_max = 185.0; d.vida_max = 160.0; d.penas = 4; d.tinteiros = ["azul"]; var dele := JSON.stringify(Game.pele(d))
	Game.dados = d; Game.assume(); erros += _ve("a mão dela começa vazia", Game.quem == "mae" and Game.dados.paginas.is_empty() and Game.dados.atalhos.is_empty() and Game.dados.arma == "pincel" and not Game.dados.especial and not Game.tem("lanca") and not Game.tem("defensor"))
	Game.ganha_pagina("onca"); Game.dados.tinta_max = 110.0; Game.dados.penas = 1; Game.dados.missao = 2; Game.dados.vestigios.append("prova"); erros += _ve("a primeira Onça entra no atalho", Game.dados.atalhos == ["onca"] and SummonManager.ficha("onca").titulo == "A primeira Onça" and not Game.pode_subir("onca"))
	SaveManager.salva(Game.dados); var l := SaveManager.carrega(Game.NOVO); erros += _ve("no arquivo, o Sakray está como antes", JSON.stringify(Game.pele(l)) == dele and l.missao == 2 and "prova" in l.vestigios)
	Game.dados = l; Game.assume(); erros += _ve("ao continuar, ela tem a Onça e a tinta dela", Game.dados.paginas == ["onca"] and Game.dados.tinta_max == 110.0 and int(Game.dados.penas) == 1 and Game.dados.arma == "pincel")
	Game.devolve(); Chapters.avanca(Game.dados); SaveManager.salva(Game.dados); l = SaveManager.carrega(Game.NOVO); Game.dados = l; Game.assume(); erros += _ve("no 17 volta tudo do Sakray", Game.quem == "heroi" and JSON.stringify(Game.pele(l)) == dele and l.emprestado.is_empty() and int(l.capitulo) == 17 and SummonManager.ficha("onca").titulo == "Onça de Tinta")
	var s17: Dictionary = Game.missoes.simula(0, 17); var s16: Dictionary = Game.missoes.simula(0, 16); erros += _ve("quem começa direto no 17 tem o mesmo de quem começa no 16", JSON.stringify(Game.pele(s17)) == JSON.stringify(Game.pele(s16))); var s2: Dictionary = Game.missoes.simula(2, 16); erros += _ve("quem começa no meio do 16 recebe a parte dela à parte", int(s2.emprestado.capitulo) == 16 and s2.arma == "lanca")
	SaveManager.apaga(); SaveManager.usa_o_principal(); Game.dados = antes; Game._dele = dele_antes; Game.quem = "mae"; print("MAE erros=%d" % erros)
	if Game.pedido("fotos"): await _fotografa()
	get_tree().quit()

func _ve(o_que: String, ok: bool) -> int: print(("ok     " if ok else "DEFEITO ") + o_que); return 0 if ok else 1

func _espera(seg: float) -> void: RenderingServer.render_loop_enabled = false; await _seg(seg); RenderingServer.render_loop_enabled = true; for i in 4: await _quadro()      # precisa de --fixed-fps: só o quadro da foto é desenhado

func _fotografa() -> void:
	pasta = Game.valor("fotos"); DirAccess.make_dir_recursive_absolute(pasta); var j := Game.jogador; Game.missoes.alvo_x = 9999.0; var c := Vector3(26.0, Game.nivel.altura(26.0), 0.9); j.aparece(c + Vector3(0, 0.05, 0), 1.0); await _seg(0.5); Game.hud.visible = false; j.set_physics_process(false); j.set_process(false); var i := 0
	for p: Array in POSES:
		var h := j.corpo; h.rotation.y = deg_to_rad(p[2]); h.mix.vel_chao = p[3]; h.base("parado" if p[0] == "x" else p[0], 0.0, 1.0); h.alvo_pena = 1.0 if String(p[0]).begins_with("ataque") or String(p[0]).begins_with("pinta") else 0.0; h.alvo_livro = 1.0 if p[0] == "invocar" else 0.0; h.rosto("grito" if p[0] == "dano" else "normal"); Game.cam.cena(c + Vector3(0, 1.1, 3.6), c + Vector3(0, 0.88, 0), 0.0, 36.0); await _espera(float(p[1]) + 0.25); await _foto("%02d_%s" % [i, p[0]]); i += 1
	for g: float in [10.0, 45.0, 90.0, 180.0]: j.corpo.base("loco", 0.0); j.corpo.mix.vel_chao = 0.0; j.corpo.rotation.y = deg_to_rad(g); Game.cam.cena(c + Vector3(0, 1.45, 1.35), c + Vector3(0, 1.36, 0), 0.0, 36.0); await _espera(0.6); await _foto("r%03d" % int(g))
