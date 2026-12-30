class_name BookScreen
extends Control
## O livro aberto (Q): páginas para chamar ou guardar em um atalho, os traços que ele escolheu, os rostos de quem está preso e o diário. O mundo quase para enquanto ele está aberto.

const ORDEM := ["onca", "espada", "defensor", "golem", "mancha_viva", "olho"]
const FOLHA := Vector2(520, 560)
const ABAS := [[0, "Páginas"], [3, "Traços"], [1, "Rostos"], [2, "Diário"]]
var aberto := false
var margem := Vector4(20, 14, 20, 14)
var _livro := Control.new()
var _esq := Control.new()
var _dir := Control.new()
var _cartas: Array[PageCard] = []
var _i := 0
var _aba := 0                                  # 0 páginas, 1 rostos, 2 diário, 3 traços
var _tr := 0                                   # o traço aberto na folha da direita
var _areas: Array = []                         # [retângulo, ação]
var _tw: Tween

func _init() -> void:
	UiKit.cheio(self); visible = false; var f := ColorRect.new(); f.color = Color(0.03, 0.035, 0.09, 0.66); UiKit.cheio(f); add_child(f); _livro.size = Vector2(FOLHA.x * 2 + 24, FOLHA.y); _livro.pivot_offset = _livro.size / 2; _livro.mouse_filter = Control.MOUSE_FILTER_IGNORE; add_child(_livro)
	_livro.add_child(UiKit.figura(UiKit.tx("placa.png"), Rect2(-46, -16, _livro.size.x + 120, FOLHA.y + 60), Color(UiKit.TINTA, 0.9)))
	for i in 2: var p := UiKit.figura(UiKit.tx("papel_carta.webp"), Rect2(i * (FOLHA.x + 6), 0, FOLHA.x + 18, FOLHA.y)); _livro.add_child(p)
	var s := ColorRect.new(); s.color = Color(0.25, 0.13, 0.07, 0.55); s.position = Vector2(FOLHA.x + 6, 14); s.size = Vector2(9, FOLHA.y - 28); s.mouse_filter = Control.MOUSE_FILTER_IGNORE; _livro.add_child(s); _livro.add_child(_esq); _livro.add_child(_dir); _dir.position.x = FOLHA.x + 24; _esq.mouse_filter = Control.MOUSE_FILTER_IGNORE; _dir.mouse_filter = Control.MOUSE_FILTER_IGNORE

func abre() -> void:
	if aberto or Game.cena or Game.dados.paginas.is_empty() and Game.dados.rostos.is_empty(): return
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
	var l := UiKit.rotulo(s, tam, cor, fonte)
	if larg > 0.0: l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; l.custom_minimum_size.x = larg          # antes de entrar na tela: depois disso a largura mínima já ficou guardada
	l.position = p; pai.add_child(l)
	if centro: l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	return l

func _botao(pai: Control, s: String, r: Rect2, cor: Color, acao: Callable) -> void:
	pai.add_child(UiKit.figura(UiKit.tx("placa_b.png"), r, cor)); var l := _txt(pai, s, r.position + Vector2(0, r.size.y / 2 - 22), 28, UiKit.PAPEL, "titulo"); l.size = Vector2(r.size.x * 0.94, 44); l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER; _areas.append([pai, r, acao])

func _monta() -> void:
	_limpa(_esq); _limpa(_dir); _cartas.clear(); _areas.clear(); var esc := UiKit.TINTA
	for i in 4:
		var k: int = ABAS[i][0]; var r := Rect2(38 + i * 114, 32, 112, 58); if _aba == k: _esq.add_child(UiKit.figura(UiKit.tx("placa_b.png"), r, UiKit.VERMELHO))
		var l := _txt(_esq, ABAS[i][1], r.position + Vector2(0, 8), 27, UiKit.PAPEL if _aba == k else UiKit.CINZA, "titulo"); l.size = Vector2(105, 42); l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; _areas.append([_esq, r, _muda_aba.bind(k)])
	match _aba:
		0: _paginas(esc)
		1: _rostos(esc)
		2: _diario(esc)
		3: _tracos(esc)

func _muda_aba(k: int) -> void: if k != _aba: _aba = k; Sound.toca("vira", -6.0); _monta()

## A aba ao lado, na ordem em que aparecem no alto da folha.
func _vizinha(passo: int, volta := false) -> int:
	var i := ABAS.find(ABAS.filter(func(a: Array) -> bool: return a[0] == _aba)[0]) + passo; return ABAS[posmod(i, ABAS.size()) if volta else clampi(i, 0, ABAS.size() - 1)][0]

func _paginas(esc: Color) -> void:
	for k in ORDEM.size():
		var r := Rect2(66 + (k % 3) * 140, 108 + (k / 3) * 206, 118, 162); var p: String = ORDEM[k]
		if Game.tem(p): var c := PageCard.new(r.size); c.pagina = p; c.position = r.position; c.marcada = k == _i; _esq.add_child(c); _cartas.append(c)
		else:
			_esq.add_child(UiKit.figura(UiKit.tx("papel_nota.webp"), r, Color(0.86, 0.82, 0.74, 0.9))); _vulto(_esq, p, Rect2(r.position + Vector2(10, 16), Vector2(98, 92)), 0.16); var falta := _imagens(p); _txt(_esq, falta if falta != "" else "?", r.position + Vector2(0, 114), 25, UiKit.CINZA, "interface", 118, true)
			if k == _i: var m := ReferenceRect.new(); m.border_color = UiKit.OURO; m.border_width = 4; m.editor_only = false; m.position = r.position - Vector2(4, 4); m.size = r.size + Vector2(8, 8); m.mouse_filter = Control.MOUSE_FILTER_IGNORE; _esq.add_child(m)
		_areas.append([_esq, r, _escolhe.bind(k)])
	_contador(esc); var pg := escolhida(); var fi := SummonManager.ficha(pg)
	if not Game.tem(pg):
		_txt(_dir, "Página em branco", Vector2(36, 40), 38, UiKit.CINZA, "titulo", 430, true); _vulto(_dir, pg, Rect2(86, 96, 328, 190), 0.15); _txt(_dir, _imagens(pg, true), Vector2(31, 292), 23, UiKit.CINZA, "historia", 438, true)
		if _conhece(pg): _sinais("Teme", _uteis(Weakness.ficha(pg).get("teme", [])), Vector2(44, 374), UiKit.VERMELHO, 46.0, true); _sinais("Aguenta", _uteis(Weakness.ficha(pg).get("aguenta", [])), Vector2(44, 454), UiKit.CINZA, 40.0, true)
		return
	var t: Texture2D = load("res://assets/parchment/%s.png" % pg); var h := 126.0; var w := minf(h * t.get_width() / float(t.get_height()), 330.0); h = w * t.get_height() / float(t.get_width()); _dir.add_child(UiKit.figura(t, Rect2(250 - w / 2, 26 + (126 - h) / 2, w, h))); _txt(_dir, fi.titulo, Vector2(36, 148), 42, esc, "titulo", 430, true); var d := _txt(_dir, fi.descricao, Vector2(46, 204), 24, esc, "historia", 412, true); d.add_theme_constant_override("line_spacing", -5)
	var x0 := _sinais("Vence", Weakness.vence(pg), Vector2(50, 306), Color("8c5a10")); _sinais("Teme", _uteis(Weakness.ficha(pg).get("teme", [])), Vector2(x0 + 14.0, 306), UiKit.VERMELHO)
	var k0 := [["gota", str(int(fi.custo)), "tinta"], ["sol", "%d s" % int(fi.duracao), "em cena"], ["livro", "%d s" % int(fi.descanso), "descanso"]]
	for k in 3: var x := 56 + k * 136; _dir.add_child(UiKit.figura(UiKit.icone(k0[k][0]), Rect2(x, 372, 34, 34), Color("2450b8"))); _txt(_dir, k0[k][1], Vector2(x + 38, 362), 27, esc, "interface"); _txt(_dir, k0[k][2], Vector2(x + 38, 390), 21, UiKit.CINZA, "interface")
	_botao(_dir, "Chamar", Rect2(50, 428, 196, 72), Color("1d47b8"), _chama)
	for k in 4: var ja: bool = Game.invocacoes.atalho(k) == pg; _botao(_dir, str(k + 1), Rect2(258 + k * 52, 436, 50, 56), Color("b8862a") if ja else UiKit.CINZA, _guarda.bind(k))
	_txt(_dir, "guardar no atalho", Vector2(258, 494), 22, UiKit.CINZA, "interface", 208, true)

## Uma linha de símbolos: quem esta página vence, o golpe que o monstro teme e o que ele aguenta. Devolve onde ela acaba.
func _sinais(nome: String, l: Array, p: Vector2, cor: Color, tam := 38.0, legenda := false) -> float:
	if l.is_empty(): return p.x
	_txt(_dir, nome, p + Vector2(0, tam / 2.0 - 21.0), 27, cor, "titulo"); var x := p.x + (118.0 if legenda else UiKit.fonte("titulo").get_string_size(nome, HORIZONTAL_ALIGNMENT_LEFT, -1, 27).x + 10.0); var golpes: Dictionary = Weakness.tabela().golpes
	for q: String in l:
		var r := Rect2(x, p.y, tam, tam)
		if golpes.has(q): _dir.add_child(UiKit.figura(UiKit.icone(golpes[q].icone), r, UiKit.TINTA))
		else: _vulto(_dir, q, r, 0.92)
		if legenda: _txt(_dir, golpes[q].nome if golpes.has(q) else UiKit.titulo_da(q).get_slice(" ", 0), Vector2(x + tam / 2.0 - 47.0, p.y + tam - 5.0), 20, UiKit.CINZA, "interface", 94.0, true)
		x += 96.0 if legenda else tam + 6.0
	return x

## Só o que ele já tem na mão: os golpes da lança e as páginas que ganhou.
func _uteis(l: Array) -> Array: return l.filter(func(q: String) -> bool: return Weakness.tabela().golpes.has(q) or Game.tem(q))
func _conhece(tipo: String) -> bool: return int(Game.dados.imagens.get(tipo, 0)) > 0 or Game.combate.inimigos.any(func(e: InkEnemy) -> bool: return e.tipo == tipo)

## Os traços que ele escolheu, em selos. Os que ainda não vieram são só a marca no papel.
func _tracos(esc: Color) -> void:
	var l: Array = InkTraits.livro.tracos.keys(); var meus: Array = Game.dados.tracos; l = meus + l.filter(func(q: String) -> bool: return q not in meus); _tr = clampi(_tr, 0, l.size() - 1)
	for k in l.size():
		var r := Rect2(66 + (k % 3) * 140, 104 + (k / 3) * 142, 118, 118); var tem := InkTraits.tem(l[k])
		if k == _tr: _esq.add_child(UiKit.figura(UiKit.tx("selo.png"), r.grow(11), Color("e0a32e")))
		if tem: _esq.add_child(TraitOffer.selo(l[k], r))
		else: _esq.add_child(UiKit.figura(UiKit.tx("selo.png"), r, Color(UiKit.TINTA, 0.14))); _txt(_esq, "?", r.position + Vector2(0, 26), 48, Color(UiKit.TINTA, 0.30), "titulo", r.size.x, true)
		_areas.append([_esq, r, func() -> void: _tr = k; Sound.toca("vira", -8.0, 1.15); _monta()])
	if InkTraits.tem(l[_tr]): var c := TraitOffer.carta(l[_tr]); c.position = Vector2(72, 40); c.rotation = deg_to_rad(1.2); _dir.add_child(c)
	else: _txt(_dir, "Um traço que ainda não é seu", Vector2(36, 120), 34, UiKit.CINZA, "titulo", 430, true); _txt(_dir, "Depois das grandes lutas, a Tinta oferece três. Ela só consegue guardar um de cada vez.", Vector2(60, 214), 27, esc, "historia", 380, true)

## O que ele já juntou pelo caminho, no pé da página: gotas de cor, douradas e desenhos feitos no mundo.
func _contador(esc: Color) -> void:
	var d := Game.dados; var g := Game.combate.gotas; var l: Dictionary = Game.nivel.lacunas if Game.nivel else {}; var q: Array = [["gota", Color("e0357c"), "%d/%d" % [mini(d.gotas.size(), g.fixas), g.fixas] if g else str(d.gotas.size())], ["gota", Color("d99a12"), str(int(d.douradas))], ["pincel", Color("2450b8"), "%d/%d" % [d.lacunas.size(), l.size()]]]
	for k in 3: var x := 66.0 + k * 140.0; _esq.add_child(UiKit.figura(UiKit.icone(q[k][0]), Rect2(x, 496, 30, 30), q[k][1])); _txt(_esq, q[k][2], Vector2(x + 34, 492), 24, esc if k < 2 or l.size() > 0 else UiKit.CINZA, "interface")

## O desenho que ainda falta, só como marca no papel.
func _vulto(pai: Control, p: String, r: Rect2, forca: float) -> void:
	var t: Texture2D = load("res://assets/parchment/%s.png" % p); if t == null: return
	var k := minf(r.size.x / t.get_width(), r.size.y / t.get_height()); var s := t.get_size() * k; pai.add_child(UiKit.figura(t, Rect2(r.get_center() - s / 2, s), Color(UiKit.TINTA, forca)))

func _imagens(p: String, longo := false) -> String:
	var a := "res://data/enemies/%s.tres" % p
	if not ResourceLoader.exists(a): return "Ainda não encontrada." if longo else ""
	var f: EnemyData = load(a)
	if f.imagens <= 0: return "A imagem de um chefe vem de uma vez, quando ele é vencido." if longo else ""
	var n := int(Game.dados.imagens.get(p, 0)); return ("%s: %d de %d imagens.\nVença mais para completar o desenho." % [f.nome, n, f.imagens]) if longo else "%d/%d" % [n, f.imagens]

## Quem a Sombra levou: silhueta, silhueta com a cor da roupa (já tem voz) ou a pessoa inteira.
func _rostos(esc: Color) -> void:
	var l := Cast.presos(); var livres := l.filter(func(k: String) -> bool: return Cast.estado(k) >= 2).size(); _txt(_dir, "%d de %d rostos voltaram" % [livres, l.size()], Vector2(36, 42), 30, Color("8c2f22"), "titulo", 430, true)
	for k in l.size():
		var q: String = l[k]; var e := Cast.estado(q); var pai := _esq if k < 6 else _dir; var i := k % 6; var r := Rect2((60 if pai == _esq else 42) + (i % 3) * 140, 112 + (i / 3) * 206, 126, 142); pai.add_child(UiKit.figura(UiKit.tx("papel_nota.webp"), r, Color.WHITE if e == 2 else Color(0.60, 0.58, 0.62) if e == 1 else Color(0.44, 0.43, 0.50)))
		if e == 2: pai.add_child(UiKit.figura(UiKit.tx("respingo.png"), Rect2(r.position + Vector2(-2, -6), Vector2(130, 130)), Color(Cast.cor(q), 0.55)))
		var t := Cast.retrato(q)
		if t: var f := UiKit.figura(t, Rect2(r.position + Vector2(-3, 6), Vector2(132, 132))); f.material = UiKit.retrato_mat(e, q); pai.add_child(f)
		else: _txt(pai, "?", r.position + Vector2(0, 26), 72, Color(UiKit.PAPEL, 0.30), "titulo", 126, true)
		_txt(pai, Cast.nome(q), r.position + Vector2(-6, 144), 25, esc if e == 2 else UiKit.CINZA, "titulo", 138, true)

func _diario(esc: Color) -> void:
	_txt(_esq, "Artefatos", Vector2(62, 108), 30, Color("8c2f22"), "titulo")
	for k in 5:
		var ok: bool = k < Game.dados.artefatos.size(); _esq.add_child(UiKit.figura(UiKit.icone("gota"), Rect2(66 + k * 78, 152, 56, 56), [Color("2060ff"), UiKit.VERMELHO, UiKit.OURO, Color("2f9e6a"), Color("8a4be0")][k] if ok else Color(0.55, 0.52, 0.48, 0.45)))
	_txt(_esq, "Azul Primeiro" if not Game.dados.artefatos.is_empty() else "Cinco cores, em cinco mundos.", Vector2(62, 214), 24, esc, "historia"); _lista(_esq, "Vestígios", Vector2(62, 268), Game.dados.vestigios.map(Game.missoes.texto_do_vestigio), "As folhas dela ficaram pelo caminho. Olhe em volta.", esc); _lista(_dir, "Lembranças", Vector2(46, 40), Game.dados.memorias, "Cada imagem capturada guarda uma lembrança.", esc)

func _lista(pai: Control, titulo: String, p: Vector2, l: Array, vazio: String, esc: Color) -> void:
	_txt(pai, titulo, p, 30, Color("8c2f22"), "titulo"); var y := p.y + 50
	if l.is_empty(): _txt(pai, vazio, Vector2(p.x, y), 24, UiKit.CINZA, "historia", 396)
	for v: String in l: var t := _txt(pai, Cast.texto(v), Vector2(p.x, y), 24, esc, "historia", 396); y += UiKit.fonte("historia").get_multiline_string_size(t.text, HORIZONTAL_ALIGNMENT_LEFT, 396, 24).y + 20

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
	elif e.is_action_pressed("esquivar"): _muda_aba(_vizinha(1, true))
	elif _aba == 3 and (e.is_action_pressed("frente") or e.is_action_pressed("fundo")): _tr = posmod(_tr + (1 if e.is_action_pressed("frente") else -1), 9); Sound.toca("vira", -8.0, 1.15); _monta()
	elif _aba != 0:
		if e.is_action_pressed("direita"): _muda_aba(_vizinha(1))
		elif e.is_action_pressed("esquerda"): _muda_aba(_vizinha(-1))
	elif e.is_action_pressed("direita"): _escolhe((_i + 1) % ORDEM.size())
	elif e.is_action_pressed("esquerda"): _escolhe((_i + ORDEM.size() - 1) % ORDEM.size())
	elif e.is_action_pressed("frente") or e.is_action_pressed("fundo"): _escolhe((_i + 3) % ORDEM.size())
	elif e.is_action_pressed("usar") or e.is_action_pressed("atacar") or e.is_action_pressed("pular"): _chama()
	else:
		for k in 4: if e.is_action_pressed("pagina_%d" % (k + 1)): _guarda(k)
	get_viewport().set_input_as_handled()
