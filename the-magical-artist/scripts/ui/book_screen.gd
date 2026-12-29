class_name BookScreen
extends Control
## O livro aberto (Q): escolhe a página, vê o que ela faz, chama ou guarda em um atalho. O mundo quase para enquanto ele está aberto.

const ORDEM := ["onca", "espada", "defensor", "golem", "mancha_viva", "olho"]
const FOLHA := Vector2(520, 560)
var aberto := false
var margem := Vector4(20, 14, 20, 14)
var _livro := Control.new()
var _esq := Control.new()
var _dir := Control.new()
var _cartas: Array[PageCard] = []
var _i := 0
var _aba := 0                                  # 0 páginas, 1 diário
var _areas: Array = []                         # [retângulo, ação]
var _tw: Tween

func _init() -> void:
	UiKit.cheio(self); visible = false; var f := ColorRect.new(); f.color = Color(0.03, 0.035, 0.09, 0.66); UiKit.cheio(f); add_child(f); _livro.size = Vector2(FOLHA.x * 2 + 24, FOLHA.y); _livro.pivot_offset = _livro.size / 2; _livro.mouse_filter = Control.MOUSE_FILTER_IGNORE; add_child(_livro)
	_livro.add_child(UiKit.figura(UiKit.tx("placa.png"), Rect2(-46, -16, _livro.size.x + 120, FOLHA.y + 60), Color(UiKit.TINTA, 0.9)))
	for i in 2: var p := UiKit.figura(UiKit.tx("papel_carta.webp"), Rect2(i * (FOLHA.x + 6), 0, FOLHA.x + 18, FOLHA.y)); _livro.add_child(p)
	var s := ColorRect.new(); s.color = Color(0.25, 0.13, 0.07, 0.55); s.position = Vector2(FOLHA.x + 6, 14); s.size = Vector2(9, FOLHA.y - 28); s.mouse_filter = Control.MOUSE_FILTER_IGNORE; _livro.add_child(s); _livro.add_child(_esq); _livro.add_child(_dir); _dir.position.x = FOLHA.x + 24; _esq.mouse_filter = Control.MOUSE_FILTER_IGNORE; _dir.mouse_filter = Control.MOUSE_FILTER_IGNORE

func abre() -> void:
	if aberto or Game.cena or Game.dados.paginas.is_empty() and Game.dados.salvos.is_empty(): return
	aberto = true; Game.menu = true; Game.muda_tempo(0.08); visible = true; _aba = 0; Sound.toca("livro"); var j := Game.jogador.corpo; j.alvo_livro = 1.0; j.livro.alvo_luz = 0.8
	_i = maxi(ORDEM.find(Game.dados.atalhos[0]) if not Game.dados.atalhos.is_empty() else 0, 0); _monta(); var e := minf(1.0, minf((size.x - margem.x - margem.z - 40) / (_livro.size.x + 90), (size.y - margem.y - margem.w) / (FOLHA.y + 40))); _livro.position = Vector2((size.x - _livro.size.x) / 2, (size.y - FOLHA.y) / 2 - 6); modulate.a = 0.0; _livro.scale = Vector2(e * 0.35, e); if _tw: _tw.kill()
	_tw = _tween().set_parallel(); _tw.tween_property(self, "modulate:a", 1.0, 0.14); _tw.tween_property(_livro, "scale", Vector2.ONE * e, 0.24).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)

func _tween() -> Tween: return create_tween().set_speed_scale(1.0 / maxf(Engine.time_scale, 0.05))

func fecha() -> void:
	if not aberto: return
	aberto = false; Game.menu = false; Game.muda_tempo(1.0); Sound.toca("papel", -4.0, 1.2); var j := Game.jogador.corpo; j.alvo_livro = 0.0; j.livro.alvo_luz = 0.0; if _tw: _tw.kill()
	_tw = _tween(); _tw.tween_property(self, "modulate:a", 0.0, 0.14); _tw.tween_callback(func() -> void: if not aberto: visible = false)

func escolhida() -> String: return ORDEM[_i]

func _limpa(c: Control) -> void:
	for n in c.get_children(): c.remove_child(n); n.queue_free()

func _txt(pai: Control, s: String, p: Vector2, tam: int, cor: Color, fonte := "historia", larg := 0.0, centro := false) -> Label:
	var l := UiKit.rotulo(s, tam, cor, fonte); l.position = p; pai.add_child(l)
	if larg > 0.0: l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; l.size.x = larg
	if centro: l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	return l

func _botao(pai: Control, s: String, r: Rect2, cor: Color, acao: Callable) -> void:
	pai.add_child(UiKit.figura(UiKit.tx("placa_b.png"), r, cor)); var l := _txt(pai, s, r.position + Vector2(0, r.size.y / 2 - 22), 28, UiKit.PAPEL, "titulo"); l.size = Vector2(r.size.x * 0.94, 44); l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER; _areas.append([pai, r, acao])

func _monta() -> void:
	_limpa(_esq); _limpa(_dir); _cartas.clear(); _areas.clear(); var esc := UiKit.TINTA
	for k in 2: var r := Rect2(52 + k * 190, 34, 176, 54); var on := _aba == k; if on: _esq.add_child(UiKit.figura(UiKit.tx("placa_b.png"), r, UiKit.VERMELHO))
	for k in 2: var r := Rect2(52 + k * 190, 34, 176, 54); var l := _txt(_esq, ["Páginas", "Diário"][k], r.position + Vector2(0, 4), 30, UiKit.PAPEL if _aba == k else UiKit.CINZA, "titulo"); l.size = Vector2(164, 44); l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; _areas.append([_esq, r, _muda_aba.bind(k)])
	if _aba == 0: _paginas(esc)
	else: _diario(esc)

func _muda_aba(k: int) -> void: if k != _aba: _aba = k; Sound.toca("vira", -6.0); _monta()

func _paginas(esc: Color) -> void:
	for k in ORDEM.size():
		var r := Rect2(66 + (k % 3) * 140, 108 + (k / 3) * 206, 118, 162); var p: String = ORDEM[k]
		if Game.tem(p): var c := PageCard.new(r.size); c.pagina = p; c.position = r.position; c.marcada = k == _i; _esq.add_child(c); _cartas.append(c)
		else:
			_esq.add_child(UiKit.figura(UiKit.tx("papel_nota.webp"), r, Color(0.86, 0.82, 0.74, 0.9))); _esq.add_child(UiKit.figura(UiKit.tx("enso_fino.png"), Rect2(r.position + Vector2(24, 26), Vector2(70, 70)), Color(UiKit.CINZA, 0.6))); var falta := _imagens(p); if falta != "": _txt(_esq, falta, r.position + Vector2(0, 108), 20, UiKit.CINZA, "interface", 118, true)
			if k == _i: var m := ReferenceRect.new(); m.border_color = UiKit.OURO; m.border_width = 4; m.editor_only = false; m.position = r.position - Vector2(4, 4); m.size = r.size + Vector2(8, 8); m.mouse_filter = Control.MOUSE_FILTER_IGNORE; _esq.add_child(m)
		_areas.append([_esq, r, _escolhe.bind(k)])
	var pg := escolhida(); var fi := SummonManager.ficha(pg)
	if not Game.tem(pg): _txt(_dir, "Página em branco", Vector2(36, 60), 40, UiKit.CINZA, "titulo", 430, true); _txt(_dir, _imagens(pg, true), Vector2(50, 230), 28, UiKit.CINZA, "historia", 400, true); return
	var t: Texture2D = load("res://assets/parchment/%s.png" % pg); var h := 176.0; var w := minf(h * t.get_width() / float(t.get_height()), 330.0); h = w * t.get_height() / float(t.get_width()); _dir.add_child(UiKit.figura(t, Rect2(250 - w / 2, 34 + (176 - h) / 2, w, h))); _txt(_dir, fi.titulo, Vector2(36, 212), 44, esc, "titulo", 430, true); _txt(_dir, fi.descricao, Vector2(52, 276), 25, esc, "historia", 400, true)
	var k0 := [["gota", str(int(fi.custo)), "tinta"], ["sol", "%d s" % int(fi.duracao), "em cena"], ["livro", "%d s" % int(fi.descanso), "descanso"]]
	for k in 3: var x := 56 + k * 136; _dir.add_child(UiKit.figura(UiKit.icone(k0[k][0]), Rect2(x, 372, 34, 34), Color("2450b8"))); _txt(_dir, k0[k][1], Vector2(x + 38, 366), 27, esc, "interface"); _txt(_dir, k0[k][2], Vector2(x + 38, 392), 18, UiKit.CINZA, "interface")
	_botao(_dir, "Chamar", Rect2(50, 428, 196, 72), Color("1d47b8"), _chama)
	for k in 4: var ja: bool = Game.invocacoes.atalho(k) == pg; _botao(_dir, str(k + 1), Rect2(258 + k * 52, 436, 50, 56), Color("b8862a") if ja else UiKit.CINZA, _guarda.bind(k))
	_txt(_dir, "guardar no atalho", Vector2(262, 494), 18, UiKit.CINZA, "interface")

func _imagens(p: String, longo := false) -> String:
	var a := "res://data/enemies/%s.tres" % p
	if not ResourceLoader.exists(a): return "Ainda não encontrada." if longo else ""
	var f: EnemyData = load(a)
	if f.imagens <= 0: return "A imagem de um chefe vem de uma vez, quando ele é vencido." if longo else ""
	var n := int(Game.dados.imagens.get(p, 0)); return ("%s: %d de %d imagens.\nVença mais para completar o desenho." % [f.nome, n, f.imagens]) if longo else "%d/%d" % [n, f.imagens]

func _diario(esc: Color) -> void:
	_txt(_esq, "Quem voltou a ter cor", Vector2(62, 104), 27, Color("8c2f22"), "titulo"); var l := ["menina", "mapeiro", "guardiao", "menino"]
	for k in 4:
		var ok: bool = l[k] in Game.dados.salvos; var x := 58 + k * 104; _esq.add_child(UiKit.figura(UiKit.tx("botao.png"), Rect2(x, 146, 98, 98), Color("cfe3ff") if ok else Color(0.72, 0.68, 0.62, 0.6)))
		if ok: _esq.add_child(UiKit.figura(Cast.retrato(l[k]), Rect2(x, 142, 98, 98)))
		_txt(_esq, Cast.nome(l[k]) if ok else "...", Vector2(x - 8, 244), 21, esc if ok else UiKit.CINZA, "interface", 114, true)
	_txt(_esq, "Artefatos", Vector2(62, 290), 27, Color("8c2f22"), "titulo")
	for k in 5:
		var ok: bool = k < Game.dados.artefatos.size(); _esq.add_child(UiKit.figura(UiKit.icone("gota"), Rect2(66 + k * 78, 328, 56, 56), [Color("2060ff"), UiKit.VERMELHO, UiKit.OURO, Color("2f9e6a"), Color("8a4be0")][k] if ok else Color(0.55, 0.52, 0.48, 0.45)))
	_txt(_esq, "Azul Primeiro" if not Game.dados.artefatos.is_empty() else "Cinco cores, em cinco mundos.", Vector2(62, 392), 23, esc, "historia"); _txt(_dir, "Vestígios e lembranças", Vector2(40, 40), 32, Color("8c2f22"), "titulo", 430, true); var y := 100.0; var todos: Array = Game.dados.vestigios.map(Game.missoes.texto_do_vestigio) + Game.dados.memorias
	if todos.is_empty(): _txt(_dir, "Nada escrito ainda. Olhe em volta: as folhas dela ficaram pelo caminho.", Vector2(56, 220), 25, UiKit.CINZA, "historia", 390, true)
	for v: String in todos: var t := _txt(_dir, Cast.texto(v), Vector2(56, y), 22, esc, "historia", 392); y += UiKit.fonte("historia").get_multiline_string_size(t.text, HORIZONTAL_ALIGNMENT_LEFT, 392, 22).y + 18

func _escolhe(k: int) -> void:
	if k == _i and Game.tem(escolhida()) and Game.toque: return
	_i = k; Sound.toca("vira", -8.0, 1.15); _monta()

func _chama() -> void:
	var p := escolhida()
	if not Game.tem(p): Sound.toca("nega", -6.0); return
	fecha(); Game.invocacoes.invoca(p)

func _guarda(k: int) -> void:
	var p := escolhida(); if not Game.tem(p): return
	var a: Array = Game.dados.atalhos
	while a.size() <= k: a.append("")
	var velho := a.find(p); var troca: String = a[k]; a[k] = p; if velho >= 0 and velho != k: a[velho] = troca
	Sound.toca("pena", -4.0); Game.mudou.emit(); _monta()

func _toca(p: Vector2) -> void:
	for a: Array in _areas:
		var q: Vector2 = (a[0] as Control).get_global_transform().affine_inverse() * p
		if (a[1] as Rect2).grow(4).has_point(q): (a[2] as Callable).call(); return
	if not Rect2(Vector2.ZERO, _livro.size).grow(40).has_point(_livro.get_global_transform().affine_inverse() * p): fecha()

func _input(e: InputEvent) -> void:
	if not aberto: return
	if e is InputEventMouseMotion or (e is InputEventScreenTouch and not e.pressed): return
	if e is InputEventScreenTouch: _toca(e.position)
	elif e is InputEventMouseButton:
		if e.pressed and e.button_index == MOUSE_BUTTON_LEFT and e.device != InputEvent.DEVICE_ID_EMULATION: _toca(e.position)
	elif e.is_action_pressed("livro") or e.is_action_pressed("pausa"): fecha()
	elif e.is_action_pressed("direita"): _escolhe((_i + 1) % ORDEM.size())
	elif e.is_action_pressed("esquerda"): _escolhe((_i + ORDEM.size() - 1) % ORDEM.size())
	elif e.is_action_pressed("frente") or e.is_action_pressed("fundo"): _escolhe((_i + 3) % ORDEM.size())
	elif e.is_action_pressed("usar") or e.is_action_pressed("atacar") or e.is_action_pressed("pular"): _chama()
	else:
		for k in 4: if e.is_action_pressed("pagina_%d" % (k + 1)): _guarda(k)
	get_viewport().set_input_as_handled()
