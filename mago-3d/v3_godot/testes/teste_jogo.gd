extends SceneTree
## Teste automático da jornada: afinidade de origem, despertares (Linhagem e Tríade), fusão, os capítulos 1 a 4
## com missões e criaturas (roda dos elementos), o Guardião, conquistas, grimório, toque, derrota e o
## progresso salvo (um jogo novo continua de onde parou). Com --quadros=<pasta>, salva capturas (precisa de GPU / Vulkan).
## Uso: godot --headless --script res://testes/teste_jogo.gd

var main: Node
var pasta := ""
var falhas := 0


func _initialize() -> void:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--quadros="):
			pasta = a.split("=")[1]
	main = (load("res://main.tscn") as PackedScene).instantiate()
	root.add_child(main)
	_rodar.call_deferred()


func _esperar(seg: float) -> void:
	var fim := Time.get_ticks_msec() + int(seg * 1000)
	while Time.get_ticks_msec() < fim:
		await process_frame


func _quadro(nome: String) -> void:
	if pasta == "":
		return
	await process_frame
	await process_frame
	root.get_viewport().get_texture().get_image().save_png(pasta + "/" + nome + ".png")
	print("  quadro ", nome)


func _checar(cond: bool, msg: String) -> void:
	print(("  ok   " if cond else "  FALHA ") + msg)
	if not cond:
		falhas += 1


func _mirar_em(j: Jogador, alvo: Vector3) -> void:
	main.camera.yaw = atan2(-(alvo.x - j.global_position.x), -(alvo.z - j.global_position.z))
	main.camera.cy = main.camera.yaw


func _esperar_capitulo(ms: Missoes, n: int) -> void:
	var limite := Time.get_ticks_msec() + 15000
	while ms.capitulo < n and Time.get_ticks_msec() < limite:
		await process_frame


func _atirar_em(j: Jogador, alvo: Node3D, slot: int, ate: Callable, max_tiros := 40) -> int:
	var tiros := 0
	while not ate.call() and tiros < max_tiros and is_instance_valid(alvo):
		j.mp = 100
		j.hp = 100
		for i in j.recargas.size():
			j.recargas[i] = 0
		_mirar_em(j, alvo.global_position)
		await _esperar(0.15)
		main.lancar(slot)
		if OS.has_environment("DBG"):
			print("DBG tiro ", slot, " rec ", j.recargas[slot], " morto ", j.morto, " trava ", j.trava, " modal ", main.hud.despertar_aberto(), " jogando ", main.jogando, " alvo ", alvo.global_position.distance_to(j.global_position))
		tiros += 1
		await _esperar(0.85)
	return tiros


func _rodar() -> void:
	DirAccess.remove_absolute(ProjectSettings.globalize_path("user://rpg_arcano_progresso.json"))
	await _esperar(1.0)
	var j: Jogador = main.jogador
	var ms: Missoes = main.missoes
	var ini: Inimigos = main.inimigos
	print("mundo: ", main.mundo.info["colisores"].size(), " colisores; alvos ", main.magias.alvos.size())
	_checar(j.is_on_floor() or absf(j.global_position.y - main.mundo.altura(j.global_position.x, j.global_position.z)) < 0.3, "mago no chão ao nascer")
	main.comecar()
	_checar(not main.jogando, "sem afinidade não começa")
	main.hud.escolher("terra")
	main.hud.escolher("fogo")
	_checar(main.hud.escolhidos == ["fogo"], "escolha de origem guarda uma afinidade")
	await _quadro("0_inicio")
	main.comecar()
	_checar(main.jogando and main.elementos == ["fogo"] and main.magias.dados[1].get("bloqueado", false) and main.magias.dados[3].get("bloqueado", false), "começa só com Fogo; slots 2–4 trancados")
	main.lancar(1)
	_checar(j.recargas[1] == 0.0, "slot trancado não lança")
	_checar(ms.capitulo == 1 and ini.vivos.is_empty(), "capítulo 1 sem criaturas")
	await _esperar(1.0)
	await _quadro("1_praca")
	var p0 := j.global_position
	j.entrada = Vector2(0, 1)
	main.set_process(false)
	await _esperar(1.5)
	j.entrada = Vector2.ZERO
	main.set_process(true)
	_checar(j.global_position.distance_to(p0) > 3.0, "andou %.1f m" % j.global_position.distance_to(p0))
	var ok := j.pular()
	await _esperar(0.25)
	_checar(ok and j.global_position.y > main.mundo.altura(j.global_position.x, j.global_position.z) + 0.5, "pulou")
	await _esperar(1.0)
	# ---- arena: treino com fogo
	var b: Boneco = main.magias.bonecos[1]
	var pos := b.global_position + Vector3(0, 0, 9).rotated(Vector3.UP, b.rotation.y)
	j.posicionar(pos, 0)
	await _esperar(0.5)
	await _atirar_em(j, b, 0, func(): return ms.missao("treino")["conta"] >= 3, 8)
	_checar(ms.missao("treino")["conta"] >= 3 and main.combo >= 1, "treino conta acertos nos bonecos (%d), combo %d" % [ms.missao("treino")["conta"], main.combo])
	ms.contar("treino", 12)
	_checar(ms.missao("treino")["feito"], "missão de treino concluída")
	# ---- nível 3: despertar
	while j.nivel < 3:
		j.ganhar_xp(50)
	await _esperar(1.6)
	_checar(main.hud.despertar_aberto(), "nível 3 abre o Despertar")
	await _quadro("2_despertar")
	main.despertar("agua")
	await _esperar(0.3)
	_checar(not main.hud.despertar_aberto() and main.magias.linhagem.get("nome", "") == "Bruma" and not main.magias.dados[1].get("bloqueado", false), "despertou Água: Linhagem da Bruma")
	# fusão Fogo → Água e magia da linhagem
	j.mp = 100
	main.camera.yaw = atan2(-(b.global_position.x - pos.x), -(b.global_position.z - pos.z)) + 0.35
	await _esperar(0.3)
	main.lancar(0)
	await _esperar(0.45)
	main.lancar(1)
	await _esperar(0.5)
	await _quadro("3_fusao")
	await _esperar(1.0)
	_checar(main.grimorio["fusoes"].has("fogo>agua") and "alquimista" in main.conquistas, "fusão Fogo → Água + conquista")
	j.mp = 100
	main.lancar(3)
	await _esperar(0.7)
	await _quadro("3_linhagem")
	await _esperar(1.2)
	main.lancar(4)
	await _esperar(0.6)
	_checar(main.magias.escudo_ativo(), "escudo (slot 5) ativo")
	main.magias.escudo_t = 0.001
	for k in Magias.LINHAGENS:
		main.magias.habilidade(k, b.global_position, 1.0, b)
		await _esperar(0.3)
	await _esperar(2.0)
	# ---- horta: fogo queima, água faz crescer
	j.posicionar(Vector3(2, 0, 21), 0)
	await _esperar(0.4)
	var cant: Missoes.Alvo = ms.canteiros[0]
	await _atirar_em(j, cant, 0, func(): return ms.vistos.has("horta_fogo"), 3)
	await _esperar(0.6)
	_checar(cant.dados["g"] == 0.0 and ms.vistos.has("horta_fogo"), "horta: o fogo queima os brotos")
	var tiros := 0
	for c in ms.canteiros:
		tiros += await _atirar_em(j, c, 1, func(): return c.dados["pronto"])
	_checar(ms.missao("horta")["feito"], "horta: 4 canteiros floridos (%d tiros)" % tiros)
	await _quadro("4_horta")
	await _esperar_capitulo(ms, 2)
	_checar(ms.capitulo == 2 and ini.vivos.size() == 6, "capítulo 2 abriu com %d criaturas" % ini.vivos.size())
	# ---- capítulo 2: lago e fagulhas
	_checar(Inimigos.multiplicador(["agua"], "fogo") == 2.0 and Inimigos.multiplicador(["fogo"], "fogo") == 0.5 and Inimigos.multiplicador(["terra"], "fogo") == 1.0, "roda dos elementos")
	j.posicionar(Vector3(13.1, 0, -33.0), PI)
	await _esperar(0.5)
	tiros = 0
	for c in ms.chamas:
		tiros += await _atirar_em(j, c, 1, func(): return not c.dados["acesa"])
	_checar(ms.missao("lago")["feito"], "lago: chamas apagadas (%d tiros)" % tiros)
	await _quadro("5_lago")
	var fracos0: int = main.stats["fraquezas"]
	tiros = 0
	var limite := Time.get_ticks_msec() + 120000
	while not ms.missao("fagulhas")["feito"] and Time.get_ticks_msec() < limite:
		var alvo: Inimigo = null
		for i in ini.vivos:
			if i.tipo == "fagulha":
				alvo = i
				break
		if alvo == null:
			await _esperar(0.5)
			continue
		j.posicionar(alvo.global_position + Vector3(0, 0, 7), PI)
		await _esperar(0.2)
		if tiros == 2:
			await _quadro("5_fagulhas")
		tiros += await _atirar_em(j, alvo, 1, func(): return not is_instance_valid(alvo) or alvo.morto, 12)
	_checar(ms.missao("fagulhas")["feito"] and main.stats["fraquezas"] > fracos0, "5 fagulhas derrotadas com Água (fraqueza x%d)" % (main.stats["fraquezas"] - fracos0))
	await _esperar_capitulo(ms, 3)
	_checar(ms.capitulo == 3, "capítulo 3 abriu")
	# ---- capítulo 3: rito e guardas
	j.posicionar(Vector3(Missoes.RITO.x - 3, 0, Missoes.RITO.y + 3), 0)
	limite = Time.get_ticks_msec() + 20000
	while ms.rito["estado"] != "vez" and Time.get_ticks_msec() < limite:
		j.hp = 100
		await process_frame
	await _esperar(1.0)
	_checar(ms.noite > 0.4, "rito: anoiteceu (%.2f)" % ms.noite)
	await _quadro("6_rito")
	for idx in ms.rito["seq"]:
		var pd: Missoes.Alvo = ms.pedras[idx]
		main.magias.impacto.emit(pd.global_position, ["agua"], 1.0, pd, 1.0)
		await _esperar(0.2)
	_checar(ms.missao("rito")["feito"], "rito concluído")
	var n := 0
	for i in ini.vivos.duplicate():
		if i.tipo in ["silfo", "golem"] and n < 5:
			i.ferir(9999, ["fogo"], Vector3.ZERO, 0.0)
			n += 1
			await _esperar(0.1)
	_checar(ms.missao("guardas")["feito"], "guardas derrotados")
	await _esperar_capitulo(ms, 4)
	_checar(ms.capitulo == 4 and ini.guardiao != null, "capítulo 4 com o Guardião")
	# ---- nível 6: tríade
	while j.nivel < 6:
		j.ganhar_xp(80)
	await _esperar(1.6)
	_checar(main.hud.despertar_aberto(), "nível 6 abre o segundo Despertar")
	main.despertar("terra")
	await _esperar(0.3)
	_checar(main.magias.triade.get("nome", "") == "Primordial" and main.magias.dados[3]["vis"] == "triade", "Tríade Primordial (Fogo + Água + Terra)")
	# ---- guardião: chega perto, usa a Convergência e vence
	var g: Inimigo = ini.guardiao
	j.posicionar(g.global_position + Vector3(0, 0, 11), PI)
	await _esperar(1.5)
	j.mp = 100
	j.hp = 100
	_mirar_em(j, g.global_position)
	await _esperar(0.2)
	main.lancar(3)
	await _esperar(1.2)
	await _quadro("7_guardiao")
	_checar("convergencia" in main.conquistas and g.hp < g.hp_max, "Convergência fere o Guardião (%d/%d)" % [g.hp, g.hp_max])
	for i in ini.vivos.duplicate():
		if i.tipo == "ondina":
			i.ferir(9999, ["terra"], Vector3.ZERO, 0.0)
			await _esperar(0.1)
	var vence := ""
	for e in Inimigos.VENCE:
		if Inimigos.VENCE[e] == g.el:
			vence = e
	g.ferir(9999, [vence], Vector3.ZERO, 0.0)
	await _esperar(1.0)
	_checar(ms.missao("guardiao")["feito"] and ms.missao("ondinas")["feito"] and "guardiao" in main.conquistas, "Guardião e Ondinas vencidos")
	await _esperar_capitulo(ms, 5)
	_checar(ms.capitulo == 5 and ms.ativa("lumes") and ms.ativa("contrato"), "capítulo 5 (segundo ato) abriu")
	_checar(main.hud.fala.visible or not main.hud._falas.is_empty() or main.hud._faixa_t > 0, "mestre da Ordem fala na abertura do capítulo")
	main.alternar_grimorio()
	await _esperar(0.3)
	await _quadro("8_grimorio")
	_checar(main.hud.grimorio.visible and main.conquistas.size() >= 6, "grimório: %d conquistas, bestiário %d" % [main.conquistas.size(), main.grimorio.get("bestiario", []).size()])
	main.alternar_grimorio()
	# ---- toque
	var sp: Dictionary = main.mundo.info["spawn"]
	j.posicionar(Vector3(sp["x"], 0, sp["z"]), sp["yaw"])
	main.camera.yaw = sp["yaw"] + PI
	await _esperar(0.5)
	var tela: Vector2 = root.get_viewport().get_visible_rect().size
	var t := InputEventScreenTouch.new()
	t.index = 0
	t.position = Vector2(160, tela.y - 160)
	t.pressed = true
	main._input(t)
	var arr := InputEventScreenDrag.new()
	arr.index = 0
	arr.position = Vector2(160, tela.y - 240)
	arr.relative = Vector2(0, -80)
	main._input(arr)
	p0 = j.global_position
	await _esperar(1.2)
	_checar(main.hud.modo_toque and j.global_position.distance_to(p0) > 2.0, "toque: joystick andou %.1f m" % j.global_position.distance_to(p0))
	j.mp = 100
	for i in j.recargas.size():
		j.recargas[i] = 0
	var bt: Rect2 = (main.hud.slots[0]["botao"] as Button).get_global_rect()
	var t2 := InputEventScreenTouch.new()
	t2.index = 1
	t2.position = bt.get_center()
	t2.pressed = true
	main._input(t2)
	await _esperar(0.1)
	_checar(j.recargas[0] > 0, "toque: botão de magia lançou")
	var yaw0: float = main.camera.yaw
	var t3 := InputEventScreenTouch.new()
	t3.index = 2
	t3.position = Vector2(tela.x * 0.7, tela.y * 0.4)
	t3.pressed = true
	main._input(t3)
	var arr3 := InputEventScreenDrag.new()
	arr3.index = 2
	arr3.position = t3.position + Vector2(100, 0)
	arr3.relative = Vector2(900, -500)  # como o Godot web entrega com dois dedos: tem de ser ignorado
	main._input(arr3)
	t.pressed = false  # solta o joystick para o mago não andar até as criaturas
	main._input(t)
	await _esperar(1.0)
	var giro := absf(main.camera.yaw - yaw0)
	_checar(giro > 0.15 and giro < 0.4, "toque: arrastar gira a câmera com calma (%.2f rad em 100 px)" % giro)
	await _quadro("9_toque")
	for ev in [t, t2, t3]:
		ev.pressed = false
		main._input(ev)
	# ---- câmera e paredes: encostado em cada casa, em qualquer ângulo, a câmera fica do lado de fora
	var dentro := 0
	var cam: CameraJogo = main.camera
	for w: Vector3 in cam._paredes.filter(func(q): return q.z < 4.0):
		for k in 24:
			var dir := Vector2.from_angle(TAU * k / 24.0)
			var de := Vector2(w.x, w.y) + Vector2.from_angle(TAU * (k % 5) / 5.0) * (w.z + 0.4)
			var fim := de + dir * 6.0 * cam._livre(de, dir, 6.0)
			dentro += int(fim.distance_to(Vector2(w.x, w.y)) < w.z - 0.6)
	_checar(not cam._paredes.is_empty() and dentro == 0, "câmera não entra nas %d construções (%d ângulos dentro)" % [cam._paredes.size(), dentro])
	# ---- esquiva
	await _esperar(0.6)
	j.posicionar(Vector3(sp["x"], 0, sp["z"]), sp["yaw"])
	var p_e := j.global_position
	j.mp = 50
	var hp0: float = j.hp
	main.esquivar()
	main.dano_no_jogador(40, j.global_position + Vector3(1, 0, 0))
	_checar(j.hp == hp0 and j.mp >= 64 and int(main.stats.get("esquivas", 0)) == 1, "esquiva perfeita: sem dano (vida %d → %d) e +15 de mana (%d)" % [hp0, j.hp, j.mp])
	await _esperar(1.5)
	_checar(j.global_position.distance_to(p_e) > 3.0 and Engine.time_scale == 1.0, "esquiva andou %.1f m e o tempo voltou ao normal" % j.global_position.distance_to(p_e))
	_checar(Som.eu != null and main.som._calma.playing, "música tocando")
	# ---- dano, derrota e renascimento
	j.cd_dano = 0
	main.dano_no_jogador(30, j.global_position + Vector3(1, 0, 0))
	await _esperar(0.2)
	_checar(j.hp <= 70, "levou dano (hp %d)" % j.hp)
	j.cd_dano = 0
	main.dano_no_jogador(500, j.global_position + Vector3(1, 0, 0))
	await _esperar(1.5)
	_checar(j.morto > 0, "derrotado")
	limite = Time.get_ticks_msec() + 20000
	while j.morto > 0 and Time.get_ticks_msec() < limite:
		await process_frame
	await _esperar(0.3)
	_checar(j.morto == 0 and j.hp == 100, "renasceu na praça")
	# ---- progresso salvo: um jogo novo continua de onde parou
	main.salvar()
	var nivel: int = j.nivel
	main.queue_free()
	await _esperar(0.5)
	main = (load("res://main.tscn") as PackedScene).instantiate()
	root.add_child(main)
	await _esperar(1.0)
	_checar(main.hud.botao_continuar.visible, "tela inicial oferece Continuar: " + main.hud.botao_continuar.text)
	main.continuar_jogo()
	await _esperar(0.5)
	_checar(main.jogando and main.elementos.size() == 3 and main.jogador.nivel == nivel and main.missoes.capitulo == 5 and main.missoes.missao("lago")["feito"] and main.grimorio["fusoes"].has("fogo>agua"), "continuou: Tríade, nível %d, capítulo 5, missões e fusões" % main.jogador.nivel)
	await _quadro("10_continuou")
	DirAccess.remove_absolute(ProjectSettings.globalize_path("user://rpg_arcano_progresso.json"))
	print("fim: falhas = ", falhas)
	quit(1 if falhas > 0 else 0)
