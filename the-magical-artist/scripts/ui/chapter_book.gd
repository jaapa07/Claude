class_name ChapterBook
extends Control
## Os capítulos, abertos como um livro: cada folha é um capítulo, com a pintura dele e o ponto de onde começar.
## O que se joga daqui tem um salvo próprio: o jogo guardado no menu não muda.

signal escolheu(cap: int, continua: bool)
signal voltou
const FOLHA := Vector2(500, 560)
var margem := Vector4(20, 14, 20, 14)
var ativo := false
var _par := 0                                  # qual par de folhas está aberto
var _i := 0
var _bot: Array = []                           # {r, faz, no}: o que dá para tocar
var _livro := Control.new()

func _init() -> void: UiKit.cheio(self); visible = false; process_mode = Node.PROCESS_MODE_ALWAYS

static func quantos() -> int:
	var n := 0
	while Chapters.existe(n + 1): n += 1
	return n

func abre() -> void:
	visible = true; modulate.a = 0.0; _par = 0; _i = 0; Sound.toca("livro"); _monta(); create_tween().tween_property(self, "modulate:a", 1.0, 0.18)
	await get_tree().process_frame; ativo = true

func fecha() -> void: ativo = false; visible = false; Sound.toca("papel", -4.0, 1.2); voltou.emit()

func _monta() -> void:
	for c in get_children(): remove_child(c); c.queue_free()
	_bot.clear(); var f := ColorRect.new(); f.color = Color(0.03, 0.035, 0.09, 0.80); UiKit.cheio(f); add_child(f); _livro = Control.new(); add_child(_livro); _livro.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_livro.size = Vector2(FOLHA.x * 2 + 24, FOLHA.y); var e := minf(1.0, minf((size.x - margem.x - margem.z - 60) / (_livro.size.x + 60), (size.y - margem.y - margem.w - 96) / (FOLHA.y + 20))); _livro.scale = Vector2.ONE * e
	_livro.position = Vector2((size.x - _livro.size.x * e) / 2, margem.y + 6 + maxf((size.y - margem.y - margem.w - 96 - FOLHA.y * e) / 2, 0.0))
	_livro.add_child(UiKit.figura(UiKit.tx("placa.png"), Rect2(-46, -16, _livro.size.x + 120, FOLHA.y + 60), Color(UiKit.TINTA, 0.9)))
	for k in 2: _livro.add_child(UiKit.figura(UiKit.tx("papel_carta.webp"), Rect2(k * (FOLHA.x + 6), 0, FOLHA.x + 18, FOLHA.y)))
	var s := ColorRect.new(); s.color = Color(0.25, 0.13, 0.07, 0.55); s.position = Vector2(FOLHA.x + 6, 14); s.size = Vector2(9, FOLHA.y - 28); s.mouse_filter = Control.MOUSE_FILTER_IGNORE; _livro.add_child(s)
	for k in 2: if Chapters.existe(_par * 2 + k + 1): _folha(_par * 2 + k + 1, Vector2(k * (FOLHA.x + 24), 0))
	var y := size.y - margem.w - 88; var base := Vector2(margem.x + 40, y); _botao(self, "Voltar", Rect2(base, Vector2(230, 82)), fecha, UiKit.PAPEL)
	if quantos() > 2: _botao(self, "Virar a folha", Rect2(Vector2(size.x - margem.z - 350, y), Vector2(310, 82)), _vira, UiKit.PAPEL)
	if SaveManager.existe_o_principal(): var a := UiKit.rotulo("O seu jogo guardado não muda. O que você jogar aqui fica à parte.", 23, UiKit.PAPEL, "historia", 6); a.position = Vector2(base.x + 260, y + 24); a.size = Vector2(size.x - margem.z - 40 - a.position.x - (330.0 if quantos() > 2 else 0.0), 40); a.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; add_child(a)
	_i = clampi(_i, 0, _bot.size() - 1); _marca()

func _vira() -> void: _par = (_par + 1) % ceili(quantos() / 2.0); _i = 0; Sound.toca("vira", -4.0); _monta()

func _folha(n: int, o: Vector2) -> void:
	var a := UiKit.rotulo("Capítulo %d" % n, 27, Color("8c2f22"), "titulo"); a.position = o + Vector2(44, 26); _livro.add_child(a); var t := UiKit.rotulo(Chapters.titulo(n), 42, UiKit.TINTA, "titulo"); t.position = o + Vector2(44, 56); _livro.add_child(t)
	var larga := t.get_minimum_size().x; if larga > 416.0: t.add_theme_font_size_override("font_size", int(42.0 * 416.0 / larga)); t.position.y += 42.0 * (1.0 - 416.0 / larga) * 0.6
	var m := UiKit.figura(UiKit.painel(Chapters.capa(n)), Rect2(o + Vector2(46, 122), Vector2(416, 236))); m.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED; _livro.add_child(m); var b := ReferenceRect.new(); b.border_color = Color(UiKit.TINTA, 0.8); b.border_width = 3.0; b.editor_only = false; b.position = m.position; b.size = m.size; b.mouse_filter = Control.MOUSE_FILTER_IGNORE; _livro.add_child(b)
	var d := SaveManager.espia(n); var onde := "Desde a primeira página."
	if not d.is_empty(): var mi: Array = Chapters.le(int(d.capitulo)).missoes; onde = ("Terminado." if d.livre else "Parou em: %s." % mi[clampi(int(d.missao), 0, mi.size() - 1)].titulo) if int(d.capitulo) == n else "Já está no capítulo %d." % int(d.capitulo)
	var l := UiKit.rotulo(onde, 24, UiKit.CINZA.darkened(0.25), "historia"); l.position = o + Vector2(46, 366); l.size.x = 416; l.clip_text = true; _livro.add_child(l)
	if d.is_empty(): _botao(_livro, "Começar", Rect2(o + Vector2(36, 424), Vector2(436, 92)), func() -> void: _vai(n, false), UiKit.TINTA)
	else:
		_botao(_livro, "Continuar", Rect2(o + Vector2(30, 424), Vector2(222, 92)), func() -> void: _vai(n, true), UiKit.TINTA); _botao(_livro, "Do começo", Rect2(o + Vector2(256, 424), Vector2(222, 92)), func() -> void: _vai(n, false), UiKit.TINTA)

func _vai(n: int, continua: bool) -> void: ativo = false; Sound.toca("traco", -4.0); escolheu.emit(n, continua)

func _botao(em: Control, texto: String, r: Rect2, faz: Callable, cor: Color) -> void:
	var no := Control.new(); no.position = r.position; no.size = r.size; no.mouse_filter = Control.MOUSE_FILTER_IGNORE; em.add_child(no); var f := UiKit.figura(UiKit.tx("faixa.png"), Rect2(Vector2(-6, 0), r.size + Vector2(12, 0)), Color("1f4fd0")); f.name = "faixa"; no.add_child(f)
	var t := UiKit.rotulo(texto, 36 if r.size.x > 225 else 32, UiKit.PAPEL, "titulo", 8); t.name = "texto"; t.size = r.size; t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; t.vertical_alignment = VERTICAL_ALIGNMENT_CENTER; no.add_child(t); _bot.append({"no": no, "faz": faz, "cor": cor})

func _marca() -> void:
	for k in _bot.size():
		var no: Control = _bot[k].no; var sim: bool = k == _i or Game.toque and _bot[k].cor == UiKit.TINTA; (no.get_node("faixa") as Control).modulate.a = 1.0 if sim else 0.0
		var t: Label = no.get_node("texto"); t.add_theme_color_override("font_color", UiKit.PAPEL if sim else _bot[k].cor); t.add_theme_constant_override("outline_size", 8 if sim or _bot[k].cor == UiKit.PAPEL else 0)

func _em(p: Vector2) -> int:
	for k in _bot.size():
		var no: Control = _bot[k].no
		if Rect2(Vector2.ZERO, no.size).has_point(no.get_global_transform().affine_inverse() * p): return k
	return -1

func _anda(d: int) -> void: _i = posmod(_i + d, _bot.size()); Sound.toca("vira", -10.0, 1.2); _marca()

func _input(e: InputEvent) -> void:
	if not visible: return
	if e is InputEventMouseMotion:
		var k := _em(e.position)
		if ativo and k >= 0 and k != _i and e.device != InputEvent.DEVICE_ID_EMULATION: _i = k; _marca()
		return
	get_viewport().set_input_as_handled()
	if not ativo: return
	if e is InputEventMouseButton or e is InputEventScreenTouch:
		if not e.pressed or (e is InputEventMouseButton and (e.device == InputEvent.DEVICE_ID_EMULATION or e.button_index != MOUSE_BUTTON_LEFT)): return
		var k := _em(e.position)
		if k >= 0: _i = k; _marca(); (_bot[k].faz as Callable).call()
	elif e.is_action_pressed("pausa") or e.is_action_pressed("livro"): fecha()
	elif e.is_action_pressed("direita") or e.is_action_pressed("frente"): _anda(1)
	elif e.is_action_pressed("esquerda") or e.is_action_pressed("fundo"): _anda(-1)
	elif e.is_action_pressed("usar") or e.is_action_pressed("pular"): (_bot[_i].faz as Callable).call()
