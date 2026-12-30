extends "res://tools/testes/diversao.gd"
## Confere a tela de capítulos, o salvo à parte, o lugar das coisas na tela e o livro que se fecha segurando.
## godot --headless --path . --fixed-fps 60 -- --robo --criterios=res://tools/testes/capitulos.gd [--toque] (com tela e --fotos=pasta, fotografa)

static var _ja := false

func _ready() -> void:
	if _ja: return                              # a cena foi montada de novo: quem confere continua sendo o primeiro
	_ja = true; reparent.call_deferred(get_tree().root); _roda()

func _toca_em(no: Control, p: Vector2) -> void:
	for v in [true, false]: var e := InputEventScreenTouch.new(); e.index = 0; e.pressed = v; e.position = get_tree().root.get_final_transform() * (no.get_global_transform() * p); Input.parse_input_event(e); await _seg(0.1)
func _opcao(id: String) -> void: var me: BrushMenu = Game.hud.menu._menu; for i in me.itens.size(): if me.itens[i].id == id: await _toca_em(me, me._retangulo(i).get_center()); return
func _botao_do_livro(texto: String, vez := 0) -> void:
	for b: Dictionary in Game.hud.menu._caps._bot.duplicate(): if (b.no.get_node("texto") as Label).text == texto: vez -= 1; if vez < 0: await _toca_em(b.no, b.no.size / 2); return
	print("  sem o botão ", texto)
func _no_menu() -> void:
	while Game.hud == null or not is_instance_valid(Game.hud) or not Game.hud.menu.visible or Game.hud.menu._menu == null: await _quadro()
	await _seg(2.0)
func _jogando() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes): await _quadro()
	await _seg(0.5)
func _guardado() -> String: return FileAccess.get_file_as_string(SaveManager.ARQUIVO)
func _sai() -> void: Game.hud.pausa.pediu.emit("menu"); await _seg(1.5); await _no_menu()

func _roda() -> void:
	pasta = Game.valor("fotos") if DisplayServer.get_name() != "headless" else ""; if pasta != "": DirAccess.make_dir_recursive_absolute(pasta)
	await _seg(0.5); var d: Dictionary = Game.NOVO.duplicate(true); d.missao = 4; d.paginas = ["espada"]; d.quedas = 7; SaveManager.usa_o_principal(); SaveManager.salva(d); var meu := _guardado(); get_tree().reload_current_scene(); await _seg(0.5); await _no_menu(); await _foto("menu")
	await _opcao("capitulos"); await _seg(0.6); await _foto("capitulos"); var n: int = Game.hud.menu._caps._bot.size(); await _botao_do_livro("Voltar"); await _seg(0.3); var voltou: bool = Game.hud.menu._menu.ativo and not Game.hud.menu._caps.visible
	await _opcao("capitulos"); await _seg(0.4); await _botao_do_livro("Começar", 1); await _seg(1.0); await _jogando(); var g := Game.dados; var ok: bool = g.capitulo == 2 and Game.missoes.capitulo == 2 and Game.missoes.atual == 0 and "onca" in g.paginas and "golem" in g.paginas and g.especial and g.tracos.size() == 3 and int(g.quedas) == 0
	_nota(ok and voltou and n >= 3 and _guardado() == meu and FileAccess.file_exists(SaveManager.do_capitulo(2)), "Capítulo 2 direto", "páginas %s, traços %s; o jogo guardado ficou igual: %s" % [g.paginas, g.tracos, _guardado() == meu])
	await _lugares(); await _livro()
	Game.dados.missao = 3; SaveManager.salva(Game.dados); await _sai(); ok = int(SaveManager.carrega(Game.NOVO).quedas) == 7 and Game.hud.menu._menu.itens.any(func(q: Dictionary) -> bool: return q.id == "continuar")
	await _opcao("capitulos"); await _seg(0.5); await _foto("capitulos_2"); await _botao_do_livro("Continuar"); await _seg(1.0); await _jogando(); var em := Game.missoes.atual; await _sai()
	_nota(ok and em == 3 and _guardado() == meu, "Continuar um capítulo solto", "voltou na missão %d; no menu, o jogo principal: %s" % [em, ok])
	await _opcao("capitulos"); await _seg(0.5); await _botao_do_livro("Começar"); await _seg(1.5); while not Game.hud.historia.visible: await _quadro()
	_nota(Game.missoes.capitulo == 1 and Game.dados.paginas.is_empty() and _guardado() == meu, "Capítulo 1 direto", "abre no prólogo, sem página nenhuma"); await _jogando(); await _sai()
	SaveManager.apaga(); get_tree().reload_current_scene(); await _seg(0.5); await _no_menu(); await _opcao("capitulos"); await _seg(0.5); await _botao_do_livro("Do começo"); await _seg(1.0); await _jogando()
	_nota(SaveManager.existe_o_principal() and SaveManager.existe() and int(Game.dados.capitulo) == 2, "Sem jogo guardado", "o capítulo escolhido vira o jogo principal")
	print("CAPITULOS: %d falha(s)" % falhas); get_tree().quit(mini(falhas, 1))

## Objetivo comprido, três traços e fala longa ao mesmo tempo: nada em cima de nada.
func _lugares() -> void:
	while Game.cena or Game.missoes.em_cena(): await _quadro()
	var h: Hud = Game.hud; var r: Array[String] = []; var ok := true; await _seg(1.0); h.voz.limpa(); await _seg(0.6)
	for t: String in ["Siga", "Veja para onde eles foram", "Siga as pegadas de giz com a luz da Lanterna"]:
		h.objetivo(t); await _seg(0.8); Game.auto = false; h.voz.ja("tinta", "Giz só aparece quando a luz encosta. Leve a Lanterna perto do chão e siga devagar, uma de cada vez.", 6.0); await _seg(0.9); Game.auto = true
		var tr: float = 56.0 * Game.dados.tracos.size(); var l := {"painel": Rect2(h.heroi.position, Vector2(450, 88)), "vagas": Rect2(h.heroi.position + Vector2(126, 92), Vector2(190 + tr, 54)), "cartas": h.cartas[0].get_rect().merge(h.cartas[3].get_rect()), "objetivo": Rect2(h._obj.position, h._obj_f.size), "fala": Rect2(h.voz._no.position, h.voz._fundo.size)}
		var k := l.keys(); for a in k.size(): for b in range(a + 1, k.size()): if (l[k[a]] as Rect2).intersects(l[k[b]]): ok = false; r.append("%s sobre %s" % [k[b], k[a]])
		for q: String in l: if not Rect2(Vector2.ZERO, h.area.size).encloses(l[q]): ok = false; r.append(q + " fora da tela")
		await _foto("lugar_%d" % t.length())
	_nota(ok, "Lugar na tela, %d x %d" % [h.area.size.x, h.area.size.y], "; ".join(r) if r else "nada encosta em nada"); h.voz.limpa(); await _seg(0.5)

## Com o livro aberto, apertar fecha; continuar segurando é o retoque. Um golpe com o dedo no botão não abre o livro.
func _livro() -> void:
	j = Game.jogador; var h: Hud = Game.hud; j.vida = 30.0; j.inv = 9.0; j.tinta.valor = 100.0; h.livro.abre(); await _seg(0.5); var abriu: bool = h.livro.aberto; _q(true); await _seg(0.6); var fez: bool = j.retoque.fazendo; await _seg(0.8); _q(false); await _seg(0.3); var curou := j.vida > 30.0; var fechado: bool = not h.livro.aberto
	j.inv = 0.0; _q(true); await _seg(0.05); j.recebe(2.0, j.centro() + Vector3(1, 0, 0)); await _seg(0.05); _q(false); await _seg(0.3); var calmo: bool = not h.livro.aberto; await _seg(1.0); _q(true); await _seg(0.05); _q(false); await _seg(0.3); var toque: bool = h.livro.aberto; if toque: h.livro.fecha()
	j.inv = 0.0; h.livro.abre(); await _seg(0.4); var na_luta: bool = h.livro.aberto; j.recebe(2.0, j.centro() + Vector3(1, 0, 0)); await _seg(0.8); na_luta = na_luta and not h.livro.aberto and not Game.menu
	j.inv = 9.0; h.livro.abre(); await _seg(0.4); await Game.missoes._caiu(Vector2(j.global_position.x - 6.0, j.global_position.x + 6.0), {}); await _seg(0.6); var volta: bool = not h.livro.aberto and not Game.menu and Engine.time_scale > 0.9 and j.livre()
	_nota(na_luta and volta, "O livro aberto na luta", "um golpe devolve o comando: %s; recomeçar também: %s" % [na_luta, volta])
	await _seg(0.4); _nota(abriu and fez and curou and fechado and calmo and toque, "O livro e o retoque", "fechar segurando retoca: %s; apanhar com o dedo no botão não abre o livro: %s; o toque curto abre: %s" % [fez and curou, calmo, toque])

func _q(v: bool) -> void: var e := InputEventKey.new(); e.keycode = KEY_Q; e.physical_keycode = KEY_Q; e.pressed = v; Input.parse_input_event(e)
