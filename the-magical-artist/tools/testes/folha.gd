extends "res://tools/testes/criterios.gd"
## A "folha corrida" do Guardião Rasgado: quem leva e quem escapa, três vezes cada caso.
## godot --headless --path . --fixed-fps 60 -- --robo --capitulo=10 --missao=1 --criterios=res://tools/testes/folha.gd
func _roda() -> void:
	while Game.hud == null or not Game.hud.em_jogo or Game.cena or Game.missoes == null or Game.missoes.alvo_x == INF: await _quadro()
	j = Game.jogador; c = Game.combate; inv = Game.invocacoes; Game.auto = false; var x0 := j.global_position.x; Game.missoes.alvo_x = 9999.0; j.limite = Vector2(x0 - 9, x0 + 12)
	for caso: String in ["parado", "anda", "anda_fundo", "esquiva", "pulo", "muralha", "guarda", "tonto"]:
		for v in 3:
			for e: Variant in c.inimigos.duplicate(): c.tira(e); e.queue_free()
			inv.limpa(); j.aparece(Vector3(x0 + v * 0.7, Game.nivel.altura(x0) + 0.05, 0.0), 1.0); j.vida = 140.0; j.tinta.soma(300.0); await _seg(0.4)
			var b: Variant = c.cria("rasgado", Vector3(x0 + 7.5, Game.nivel.altura(x0 + 7.5), -2.0), {"arena": Vector2(x0 - 9, x0 + 12)}); b.mudo = ["palma", "varre", "chuva", "remenda"]; await _seg(0.5); b.quer = "folha"; b._folego = 0.0; b.muda("espera"); b._folego = 0.0
			var f: Variant = null; var t := 0.0; var feito := false; var avisou := 0.0; var vv := 140.0; j.vida = 140.0
			while t < 13.0:
				Game.cena = false; await get_tree().physics_frame; t += 1.0 / 60.0; b.mudo = ["palma", "varre", "chuva", "remenda"]
				if avisou == 0.0: for q in c.get_children(): if q.get_script() and q.get_script().resource_path.ends_with("paper_sweep.gd"): f = q; avisou = t; j.vida = 140.0
				if avisou > 0.0 and not is_instance_valid(f): break
				if j.vida < vv: print('   dano ', vv - j.vida, ' t=', snappedf(t - avisou, 0.01), ' dx=', snappedf(f._folhas[0].x - j.global_position.x, 0.01) if f and not f._folhas.is_empty() else 'sem folha', ' inv ', j.inv, ' est ', j.estado)
				vv = j.vida
				if is_instance_valid(f):
					if caso.begins_with("anda"): Input.action_press("esquerda" if fmod(t, 1.0) < 0.5 else "direita"); if caso == "anda_fundo": Input.action_press("fundo")
					if caso == "muralha" and not feito: feito = true; Game.dados.paginas = ["muralha"]; inv.descanso.zera(); j.tinta.soma(300.0); print("  muralha: ", inv.impede("muralha")); inv.invoca("muralha", null, 0.0)
					if caso == "tonto" and t > avisou + 0.6 and not feito: feito = true; b._cai(3.0)
					if caso == "guarda": Input.action_press("defender")
					if not f._folhas.is_empty() and not feito and caso in ["esquiva", "pulo"]: if f._folhas[0].viva and f._folhas[0].x - j.global_position.x < (2.2 if caso == "pulo" else 1.3): feito = true; Input.action_press("esquivar" if caso == "esquiva" else "pular")
				if feito and t > 0.1 and Engine.get_physics_frames() % 12 == 0: Input.action_release("esquivar")
			for a in ["esquerda", "direita", "fundo", "defender", "pular", "esquivar"]: if InputMap.has_action(a): Input.action_release(a)
			print("FOLHA %s %d: perdeu %.0f" % [caso, v, 140.0 - j.vida], " aviso em ", snappedf(avisou, 0.01), " t ", snappedf(t, 0.01), " chefe ", b.estado, " ", b.golpe, " cena ", Game.cena, " jog ", j.estado, " espera ", b.espera_cena, " hostil ", b.hostil); b.mudo = []
	get_tree().quit()
