extends SceneTree
## Teste do segundo ato (capítulos 5 a 9): começa de um jogo salvo da versão antiga (parado no capítulo 5),
## cumpre as 8 missões novas, as tarefas livres, vence o Arauto e confere o que fica salvo.
## Uso: godot --headless --path . --script res://testes/teste_ato2.gd

const SALVO := "user://rpg_arcano_progresso.json"
var main: Node
var falhas := 0


func _initialize() -> void:
	var f := FileAccess.open(SALVO, FileAccess.WRITE)
	f.store_string(JSON.stringify({"versao": 1, "elementos": ["fogo", "agua", "ar"], "nivel": 7, "xp": 0,
		"grimorio": {"fusoes": {}, "reacoes": [], "cronicas": []}, "conquistas": [], "stats": {},
		"missoes": {"capitulo": 5, "feitas": ["treino", "horta", "lago", "fagulhas", "rito", "guardas", "ondinas", "guardiao"], "contas": {}, "vistos": []}}))
	f.close()
	_abrir()
	_rodar.call_deferred()


func _abrir() -> void:
	main = (load("res://main.tscn") as PackedScene).instantiate()
	root.add_child(main)


func _esperar(seg: float) -> void:
	var fim := Time.get_ticks_msec() + int(seg * 1000)
	while Time.get_ticks_msec() < fim:
		await process_frame


func _ate(cond: Callable, seg: float) -> bool:
	var fim := Time.get_ticks_msec() + int(seg * 1000)
	while not cond.call() and Time.get_ticks_msec() < fim:
		main.jogador.hp = 100
		await process_frame
	return cond.call()


func _checar(cond: bool, msg: String) -> void:
	print(("  ok   " if cond else "  FALHA ") + msg)
	if not cond:
		falhas += 1


func _ir(p: Vector2) -> void:
	main.jogador.posicionar(Vector3(p.x, 0, p.y), 0)


func _bater(a: Node3D, els: Array) -> void:
	main.magias.impacto.emit(a.global_position + Vector3(0, 1, 0), els, 0.5, a, 1.0)


## Um tiro de verdade: mira, lança e espera a magia chegar.
func _atirar(a: Node3D, slot: int, dist: float, de := 0.0) -> void:
	var j: Jogador = main.jogador
	var p := Vector2(a.global_position.x, a.global_position.z) + Vector2.from_angle(de) * dist
	_ir(p)
	for i in j.recargas.size():
		j.recargas[i] = 0
	j.mp = 100
	main.camera.yaw = atan2(-(a.global_position.x - p.x), -(a.global_position.z - p.y))
	main.camera.cy = main.camera.yaw
	await _esperar(0.2)
	main.lancar(slot)
	await _esperar(1.3)


func _limpar() -> void:
	for i in main.inimigos.vivos.duplicate():
		if not i.has_meta("campo") and not i.chefe:
			i.ferir(9999, ["fogo"], Vector3.ZERO, 0.0)


func _rodar() -> void:
	await _esperar(0.5)
	main.continuar_jogo()
	await _esperar(0.5)
	var ms: Missoes = main.missoes
	var at: Ato2 = ms.ato2
	var ini: Inimigos = main.inimigos
	_checar(main.jogando and ms.capitulo == 5 and ms.ativa("lumes") and ms.ativa("arvore"), "jogo salvo antigo continua no segundo ato")
	_checar(ini.guardiao == null, "Guardião já vencido não volta")
	# ---- 5: bosque
	for l in at.lumes:
		_ir(l["p"])
		await _ate(func(): return l["fugas"] > 0 or l["pego"], 3.0)
		await _ate(func(): return (l["p"] as Vector2).distance_to(l["alvo"]) < 0.1, 5.0)
		_ir(l["p"])
		await _ate(func(): return l["pego"], 3.0)
	_checar(ms.missao("lumes")["feito"], "6 lumes recolhidos depois de fugirem")
	_checar(main.cenario.regiao == "bosque", "entrou no bosque")
	var v0: float = at.raizes[0].dados["vida"]
	var c := Vector2(-80, 20)
	var r0: Vector3 = at.raizes[0].global_position
	await _atirar(at.raizes[0], 2, 7.0, (Vector2(r0.x, r0.z) - c).angle())
	_checar(at.raizes[0].dados["vida"] < v0, "tiro de Ar fere a raiz (%.1f -> %.1f)" % [v0, at.raizes[0].dados["vida"]])
	for r in at.raizes:
		for k in 8:
			if r.dados["viva"]:
				_bater(r, ["ar"])
	_checar(ms.missao("arvore")["feito"] and ini.vivos.filter(func(i): return i.tipo == "cepo").size() >= 5, "raízes cortadas, Cepos saíram, Árvore-Mãe curada")
	_limpar()
	_checar(await _ate(func(): return ms.capitulo == 6, 8.0), "capítulo 6 abriu")
	# ---- 6: ruínas
	_ir(Vector2(90, 48))
	await _esperar(0.6)
	_checar(at.vigilia["estado"] == "dormindo", "a Vigília espera a luz")
	var k0: int = at.espelhos[0].dados["k"]
	var e0: Vector3 = at.espelhos[0].global_position
	await _atirar(at.espelhos[0], 0, 6.0, (Vector2(e0.x, e0.z) - Vector2(90, 45)).angle())
	_checar(at.espelhos[0].dados["k"] != k0, "tiro gira o espelho")
	for e in at.espelhos:
		while e.dados["k"] != 0:
			_bater(e, ["fogo"])
	_checar(ms.missao("espelhos")["feito"], "a luz chegou à estátua")
	_ir(Vector2(90, 49))
	for onda in 3:
		await _ate(func(): return at.vigilia["estado"] == "luta", 9.0)
		await _esperar(0.3)
		for i in at.vigilia["vivos"].duplicate():
			i.ferir(9999, ["fogo"], Vector3.ZERO, 0.0)
		await _esperar(0.2)
	_checar(ms.missao("vigilia")["feito"], "três ondas da Vigília vencidas")
	_checar(await _ate(func(): return ms.capitulo == 7, 8.0), "capítulo 7 abriu")
	# ---- 7: inverno
	_bater(at.presos[0], ["agua"])
	_checar(at.presos[0].dados["vida"] > 3.0, "água engrossa o gelo")
	for p in at.presos:
		for k in 5:
			if not p.dados["livre"]:
				_bater(p, ["fogo"])
	_checar(ms.missao("aprendizes")["feito"] and at._moradores.size() == 4, "aprendizes livres e na praça")
	_ir(at.braseiros[0]["p"])
	await _ate(func(): return at.chama["viva"], 3.0)
	_ir(Vector2(85, -70))  # longe de qualquer braseiro
	await _esperar(0.2)
	at.chama["t"] = 0.05
	await _esperar(0.4)
	_checar(not at.chama["viva"] and at.chama["passo"] == 0, "a chama apaga se demorar")
	for k in 6:
		_ir(at.braseiros[k]["p"])
		await _ate(func(): return at.chama["passo"] == k and (at.chama["viva"] or k == 5), 3.0)
	_checar(ms.missao("chama")["feito"], "5 braseiros acesos")
	_checar(await _ate(func(): return ms.capitulo == 8, 8.0), "capítulo 8 abriu")
	# ---- 8: fenda
	_checar(ini.guardiao == null, "o Arauto espera as âncoras")
	for a in at.ancoras:
		for k in 20:
			if a.dados["viva"]:
				var el: String = Magias.ORDEM_ELEMENTOS[a.dados["el"]]
				_bater(a, [Inimigos.VENCE.find_key(el)])
	_checar(ms.missao("ancoras")["feito"], "4 âncoras quebradas")
	_limpar()
	_checar(await _ate(func(): return ini.guardiao != null and is_instance_valid(ini.guardiao), 8.0) and ini.guardiao.tipo == "arauto", "o Arauto apareceu")
	var g: Inimigo = ini.guardiao
	_ir(Vector2(g.global_position.x, g.global_position.z - 10.0))
	await _esperar(1.0)
	_checar(main.hud.chefe.visible, "barra do chefe")
	var antes := ini.vivos.size()
	g.ferir(int(g.hp * 0.2), [], Vector3.ZERO, 0.0)
	g.ferir(int(g.hp_max * 0.2), [], Vector3.ZERO, 0.0)
	_checar(g.fase == 1 and ini.vivos.size() > antes, "fase 2: chamou reforços")
	await _esperar(1.0)
	g.ferir(99999, [], Vector3.ZERO, 0.0)
	await _esperar(0.5)
	_checar(ms.missao("arauto")["feito"] and "arauto" in main.conquistas, "Arauto vencido")
	_checar(await _ate(func(): return ms.capitulo == Missoes.FIM, 12.0), "epílogo")
	await _esperar(2.5)
	_checar(not (main.cenario.portal["no"] as Node3D).visible, "a Fenda se fechou")
	# ---- livres
	for k in at.cristais:
		_ir(k["p"])
		await _esperar(0.12)
	_checar(at.achados.size() == 10 and "cristais" in main.conquistas, "10 cristais despertos")
	var feitos: int = at.contrato["feitos"]
	var tipo: String = at.contrato["tipo"]
	for k in int(at.contrato["n"]) - int(at.contrato["conta"]):
		at.derrotou(tipo)
	_checar(at.contrato["feitos"] == feitos + 1 and at.contrato["tipo"] != tipo, "contrato cumprido e renovado (%s → %s)" % [tipo, at.contrato["tipo"]])
	_ir(Vector2(55, 18))
	main.jogador.hp = 40
	await _esperar(1.5)
	_checar(main.jogador.hp > 45 and main.som.mistico, "Santuário cura (%d) e muda a música" % main.jogador.hp)
	_checar(absf(main.jogador.global_position.y - Cenario.NIVEL_SANTUARIO) < 0.3, "mago pisa na plataforma")
	_checar(ms.atuais().size() == 1, "no epílogo resta o contrato")
	_checar("explorador" in main.conquistas, "quatro regiões visitadas")
	main.salvar()
	main.queue_free()
	await _esperar(0.5)
	_abrir()
	await _esperar(0.5)
	main.continuar_jogo()
	await _esperar(0.5)
	at = main.missoes.ato2
	_checar(main.missoes.capitulo == Missoes.FIM and at.achados.size() == 10 and at._moradores.size() == 4 and not (main.cenario.portal["no"] as Node3D).visible, "epílogo salvo e recuperado")
	DirAccess.remove_absolute(ProjectSettings.globalize_path(SALVO))
	print("fim: falhas = ", falhas)
	quit(1 if falhas > 0 else 0)
