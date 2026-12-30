class_name TitleMenu
extends Control
## Abertura: o nome do jogo pintado sobre a vila e as opções.

signal escolheu(id: String)
var margem := Vector4(20, 14, 20, 14)
var _menu: BrushMenu
var _op: BrushMenu
var _capa := Control.new()
var _caps := ChapterBook.new()

func _init() -> void: UiKit.cheio(self); visible = false

func abre() -> void:
	for c in get_children(): remove_child(c); if c != _caps: c.queue_free()
	visible = true; modulate.a = 1.0; var salvo := SaveManager.carrega(Game.NOVO) if SaveManager.existe() else Game.NOVO; var cap := maxi(int(salvo.capitulo), 1); var segue: bool = salvo.livre and Chapters.existe(cap + 1); _capa = Control.new(); UiKit.cheio(_capa); add_child(_capa); var cheio := segue; var x := margem.x + 56; var y := size.y * (0.02 if cheio else 0.07)
	var g := TextureRect.new(); var gt := GradientTexture2D.new(); var gr := Gradient.new(); gr.set_color(0, Color(0.035, 0.04, 0.11, 0.86)); gr.set_color(1, Color(0.035, 0.04, 0.11, 0.0)); gt.gradient = gr; gt.fill_from = Vector2(0, 0.5); gt.fill_to = Vector2(1, 0.5); gt.width = 256; gt.height = 4; g.texture = gt; g.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; g.position = Vector2.ZERO; g.size = Vector2(size.x * 0.66, size.y); g.mouse_filter = Control.MOUSE_FILTER_IGNORE; _capa.add_child(g)
	var s := UiKit.figura(UiKit.tx("respingo.png"), Rect2(x - 170, y - 150, 560, 560), Color("1c46c8", 0.92)); s.pivot_offset = s.size / 2; _capa.add_child(s); var a := UiKit.rotulo("The Magical", 74, UiKit.PAPEL, "titulo", 14); a.position = Vector2(x + 8, y); _capa.add_child(a); var b := UiKit.rotulo("Artist", 154, UiKit.PAPEL, "titulo", 20); b.position = Vector2(x + 30, y + 52); _capa.add_child(b); var l := UiKit.figura(UiKit.tx("sublinha.png"), Rect2(x + 20, y + 250, 470, 26), UiKit.VERMELHO); l.pivot_offset = Vector2(0, 13); _capa.add_child(l)
	var c := UiKit.rotulo("Capítulo %d: %s" % [cap, Chapters.titulo(cap)], 29, UiKit.PAPEL, "historia", 8); c.position = Vector2(x + 34, y + 276); _capa.add_child(c); s.scale = Vector2.ONE * 0.2; l.scale.x = 0.0; for n: Control in [a, b, c]: n.modulate.a = 0.0
	var tw := create_tween().set_parallel().set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); tw.tween_property(s, "scale", Vector2.ONE, 0.7); tw.tween_property(a, "modulate:a", 1.0, 0.4).set_delay(0.35); tw.tween_property(b, "modulate:a", 1.0, 0.5).set_delay(0.55); tw.tween_property(l, "scale:x", 1.0, 0.5).set_delay(0.95).set_trans(Tween.TRANS_CUBIC); tw.tween_property(c, "modulate:a", 1.0, 0.5).set_delay(1.15)
	var it: Array = []; if segue: it.append({"id": "segue", "texto": "Capítulo %d" % (cap + 1)})
	if SaveManager.existe(): it.append({"id": "continuar", "texto": "Explorar a vila" if segue else "Continuar"})
	it.append({"id": "novo", "texto": "Novo jogo"}); it.append({"id": "capitulos", "texto": "Capítulos"}); it.append({"id": "opcoes", "texto": "Som"}); var al := 70 if cheio else 76; _menu = BrushMenu.new(it, 380, al, 42 if cheio else 44); _menu.position = Vector2(x + 16, size.y - margem.w - al * it.size() - (4 if cheio else 14)); add_child(_menu); _menu.escolheu.connect(_toca)
	_op = BrushMenu.new([{"id": "musica", "texto": "Música", "valor": Game.opcoes.musica}, {"id": "efeitos", "texto": "Efeitos", "valor": Game.opcoes.efeitos}, {"id": "volta", "texto": "Voltar"}], 560, 76, 42); _op.position = Vector2(x + 16, size.y - margem.w - 76 * 3 - 20); _op.visible = false; add_child(_op); _op.escolheu.connect(func(_i: String) -> void: _op.visible = false; _menu.visible = true); _op.ajustou.connect(func(id: String, v: float) -> void: Game.opcoes[id] = v; Game.aplica_opcoes(true))
	_caps.margem = margem; add_child(_caps)
	if not _caps.voltou.is_connected(_fechou_caps): _caps.voltou.connect(_fechou_caps); _caps.escolheu.connect(func(n: int, continua: bool) -> void: escolheu.emit("capitulo:%d%s" % [n, ":segue" if continua else ""]))

func _toca(id: String) -> void:
	if id == "opcoes": _menu.visible = false; _op.visible = true; return
	_menu.ativo = false
	if id == "capitulos": _caps.abre(); return
	escolheu.emit(id)

func _fechou_caps() -> void: _menu.ativo = true

func fecha(seg := 0.4) -> void: var tw := create_tween(); tw.tween_property(self, "modulate:a", 0.0, seg); await tw.finished; visible = false
