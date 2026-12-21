extends SceneTree
## Teste automático: escolhe a linhagem, anda, pula, lança elementos, fusão, magia da linhagem e escudo,
## completa as 3 missões, abre o grimório, usa o toque (celular), sobe de nível, leva dano, morre e renasce. Com --quadros=<pasta>, salva capturas (precisa de GPU / Vulkan).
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


func _rodar() -> void:
	await _esperar(1.0)
	var j: Jogador = main.jogador
	print("mundo: ", main.mundo.info["colisores"].size(), " colisores, ", main.mundo.get_child_count(), " nós; bonecos ", main.magias.bonecos.size(), "; alvos ", main.magias.alvos.size())
	_checar(j.is_on_floor() or absf(j.global_position.y - main.mundo.altura(j.global_position.x, j.global_position.z)) < 0.3, "mago no chão ao nascer")
	main.comecar()
	_checar(not main.jogando, "sem duas afinidades não começa")
	main.hud.escolher("fogo")
	main.hud.escolher("terra")
	main.hud.escolher("agua")  # a terceira tira a mais antiga: fica terra + água
	_checar(main.hud.escolhidos == ["terra", "agua"], "escolha guarda só duas afinidades")
	await _quadro("0_inicio")
	main.escolher_linhagem("fogo", "agua")
	_checar(main.jogando and main.magias.linhagem["nome"] == "Bruma", "linhagem da Bruma (fogo + água)")
	await _esperar(1.0)
	await _quadro("1_praca")
	# andar para frente 1,5 s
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
	# arena: elemento A, elemento B logo depois (fusão), magia da linhagem
	var b: Boneco = main.magias.bonecos[1]
	var pos := b.global_position + Vector3(0, 0, 9).rotated(Vector3.UP, b.rotation.y)
	j.posicionar(pos, 0)
	main.camera.yaw = atan2(-(b.global_position.x - pos.x), -(b.global_position.z - pos.z)) + 0.35
	await _esperar(0.8)
	var xp0: int = j.xp + j.nivel * 1000
	main.lancar(0)
	await _esperar(0.45)
	await _quadro("2_fogo")
	main.lancar(1)
	await _esperar(0.5)
	await _quadro("2_fusao")
	await _esperar(1.0)
	_checar(main.grimorio["fusoes"].has("fogo>agua"), "fusão Fogo → Água descoberta")
	_checar(j.xp + j.nivel * 1000 > xp0, "acertou bonecos (xp %d, nível %d)" % [j.xp, j.nivel])
	j.mp = 100
	await _esperar(0.3)
	main.lancar(2)
	await _esperar(0.7)
	await _quadro("3_linhagem")
	await _esperar(1.5)
	main.lancar(3)
	await _esperar(0.6)
	await _quadro("3_escudo")
	_checar(main.magias.escudo_ativo(), "escudo ativo")
	var hp0: float = j.hp
	main.dano_no_jogador(20, j.global_position + Vector3(1, 0, 0))
	_checar(j.hp == hp0, "escudo absorveu o dano")
	main.magias.escudo_t = 0.001
	await _esperar(0.7)
	# as outras 5 linhagens: a magia 3 de cada uma roda sem erro
	for k in Magias.LINHAGENS:
		main.magias.habilidade(k, b.global_position, 1.0, b)
		await _esperar(0.35)
	await _quadro("3_linhagens")
	await _esperar(2.5)
	var ms: Missoes = main.missoes
	# ---- missão: o lago em chamas (projéteis de água de verdade, da margem)
	j.posicionar(Vector3(13.1, 0, -33.0), PI)
	await _esperar(0.5)
	var tiros := 0
	for c in ms.chamas:
		while c.dados["acesa"] and tiros < 40:
			j.mp = 100
			_mirar_em(j, c.global_position)
			await _esperar(0.15)
			main.lancar(1)
			tiros += 1
			await _esperar(0.9)
		if tiros == 3:
			await _quadro("4_lago")
	await _esperar(0.5)
	_checar(ms.missao("lago")["feito"], "lago: chamas apagadas com água (%d tiros)" % tiros)
	await _quadro("4_lago_fim")
	# ---- missão: a horta (fogo queima, água faz crescer)
	j.posicionar(Vector3(2, 0, 21), 0)
	await _esperar(0.4)
	var cant: Missoes.Alvo = ms.canteiros[0]
	j.mp = 100
	_mirar_em(j, cant.global_position)
	await _esperar(0.2)
	main.lancar(0)
	await _esperar(1.5)
	_checar(cant.dados["g"] == 0.0 and ms.vistos.has("horta_fogo"), "horta: o fogo queima os brotos")
	tiros = 0
	for c in ms.canteiros:
		while not c.dados["pronto"] and tiros < 40:
			j.mp = 100
			_mirar_em(j, c.global_position)
			await _esperar(0.15)
			main.lancar(1)
			tiros += 1
			await _esperar(0.8)
			if tiros == 5:
				await _quadro("5_horta")
	await _esperar(0.6)
	_checar(ms.missao("horta")["feito"], "horta: 4 canteiros floridos (%d tiros)" % tiros)
	await _quadro("5_horta_fim")
	# ---- missão: o rito das constelações
	j.posicionar(Vector3(Missoes.RITO.x - 3, 0, Missoes.RITO.y + 3), 0)
	var limite := Time.get_ticks_msec() + 20000
	while ms.rito["estado"] != "vez" and Time.get_ticks_msec() < limite:
		await process_frame
	await _esperar(1.5)
	_checar(ms.noite > 0.5, "rito: anoiteceu no círculo (%.2f)" % ms.noite)
	await _quadro("6_rito_noite")
	var seq: Array = ms.rito["seq"]
	var errada: Missoes.Alvo = ms.pedras[seq[1]]
	main.magias.impacto.emit(errada.global_position, ["agua"], 1.0, errada, 1.0)
	_checar(ms.rito["estado"] == "mostrando", "rito: ordem errada recomeça")
	limite = Time.get_ticks_msec() + 20000
	while ms.rito["estado"] != "vez" and Time.get_ticks_msec() < limite:
		await process_frame
	for idx in seq:
		var pd: Missoes.Alvo = ms.pedras[idx]
		main.magias.impacto.emit(pd.global_position, ["fogo"], 1.0, pd, 1.0)
		await _esperar(0.3)
	_checar(ms.missao("rito")["feito"], "rito: pedras na ordem certa")
	await _esperar(1.0)
	await _quadro("6_rito_fim")
	main.alternar_grimorio()
	await _esperar(0.3)
	await _quadro("7_grimorio")
	_checar(main.hud.grimorio.visible and main.grimorio["cronicas"].size() == 3, "grimório com 3 crônicas e %d descobertas" % main.grimorio["reacoes"].size())
	main.alternar_grimorio()
	# ---- toque: joystick virtual move o mago e o botão 1 lança magia
	var sp: Dictionary = main.mundo.info["spawn"]
	j.posicionar(Vector3(sp["x"], 0, sp["z"]), sp["yaw"])
	await _esperar(0.5)
	var tela: Vector2 = root.get_viewport().get_visible_rect().size
	var t := InputEventScreenTouch.new()
	t.index = 0
	t.position = Vector2(160, tela.y - 160)
	t.pressed = true
	main._input(t)  # direto: sem tela real a janela headless distorce as coordenadas
	var arr := InputEventScreenDrag.new()
	arr.index = 0
	arr.position = Vector2(160, tela.y - 240)
	arr.relative = Vector2(0, -80)
	main._input(arr)  # direto: sem tela real a janela headless distorce as coordenadas
	p0 = j.global_position
	await _esperar(1.2)
	_checar(main.hud.modo_toque and j.global_position.distance_to(p0) > 2.0, "toque: joystick andou %.1f m" % j.global_position.distance_to(p0))
	j.mp = 100
	for i in 4:
		j.recargas[i] = 0
	var bt: Rect2 = (main.hud.slots[0]["botao"] as Button).get_global_rect()
	var t2 := InputEventScreenTouch.new()
	t2.index = 1
	t2.position = bt.get_center()
	t2.pressed = true
	main._input(t2)  # direto: sem tela real a janela headless distorce as coordenadas
	await _esperar(0.1)
	_checar(j.recargas[0] > 0, "toque: botão de magia lançou")
	await _quadro("8_toque")
	t.pressed = false
	main._input(t)  # direto: sem tela real a janela headless distorce as coordenadas
	t2.pressed = false
	main._input(t2)  # direto: sem tela real a janela headless distorce as coordenadas
	await _esperar(0.6)
	# nível, dano, derrota e renascimento
	j.ganhar_xp(400)
	await _esperar(0.4)
	_checar(j.nivel >= 3, "subiu para o nível %d" % j.nivel)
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
	print("fim: falhas = ", falhas)
	quit(1 if falhas > 0 else 0)
