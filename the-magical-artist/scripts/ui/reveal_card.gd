class_name RevealCard
extends Control
## Momentos de conquista: página nova do livro, carta da mãe, artefato. Escurece a cena, mostra a peça e espera um toque.

var _fundo := ColorRect.new()
var _peca := Control.new()
var _pronto := false
var _tocou := false
var _t := 0.0
var margem := Vector4(20, 14, 20, 14)

func _init() -> void: UiKit.cheio(self); visible = false; UiKit.cheio(_fundo); _fundo.color = Color(0.03, 0.035, 0.09, 0.78); add_child(_fundo); UiKit.cheio(_peca); add_child(_peca)

func _limpa() -> void:
	for c in _peca.get_children(): c.queue_free()

func _tween() -> Tween: return create_tween().set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_OUT)

func _abre() -> void: visible = true; modulate.a = 0.0; _pronto = false; _t = 0.0; _tween().tween_property(self, "modulate:a", 1.0, 0.3)

## Espera um toque; com `max_seg`, passa sozinho.
func _fecha(max_seg := 0.0) -> void:
	var t := 0.0; _tocou = false
	while t < 0.7 and not Game.auto: await get_tree().process_frame; t += _passou()
	_pronto = true; t = 0.0
	while not _tocou and not Game.auto and (max_seg <= 0.0 or t < max_seg): await get_tree().process_frame; t += _passou()
	_pronto = false
	Sound.toca("vira", -6.0); var tw := _tween(); tw.tween_property(self, "modulate:a", 0.0, 0.25); await tw.finished; visible = false; _limpa()

func _passou() -> float: return get_process_delta_time() / maxf(Engine.time_scale, 0.001)

func _sobe(c: Control, de: Vector2, atraso: float) -> void: var p := c.position; c.position = p + de; c.modulate.a = 0.0; var tw := _tween().set_parallel(); tw.tween_property(c, "position", p, 0.5).set_delay(atraso).set_trans(Tween.TRANS_CUBIC); tw.tween_property(c, "modulate:a", 1.0, 0.35).set_delay(atraso)

## Página nova no livro.
func pagina(nome: String, chamada := "Página nova") -> void:
	_abre(); Sound.toca("conquista"); var s := size; var c := s / 2.0; var h := minf(s.y * 0.72, 520.0); var w := h * 256.0 / 352.0; var fi := SummonManager.ficha(nome)
	var tinta := UiKit.figura(UiKit.tx("respingo.png"), Rect2(c.x - 270 - h * 0.86, c.y - h * 0.86, h * 1.72, h * 1.72), Color("17348f")); _peca.add_child(tinta); tinta.pivot_offset = tinta.size / 2; tinta.scale = Vector2(0.2, 0.2); var tw := _tween(); tw.tween_property(tinta, "scale", Vector2.ONE, 0.55).set_trans(Tween.TRANS_BACK)
	var f := UiKit.figura(UiKit.folha(nome), Rect2(c.x - 270 - w / 2, c.y - h / 2, w, h)); f.pivot_offset = f.size / 2; f.rotation = deg_to_rad(-4.0); f.scale = Vector2(0.05, 1.0); _peca.add_child(f); var t2 := _tween(); t2.tween_interval(0.18); t2.tween_property(f, "scale", Vector2.ONE, 0.45).set_trans(Tween.TRANS_BACK)
	var x := c.x - 270 + w / 2 + 64; var larg := minf(s.x - margem.z - x - 20, 560); var a := UiKit.rotulo(chamada, 30, UiKit.CLARO, "titulo"); a.position = Vector2(x, c.y - 158); _peca.add_child(a); _sobe(a, Vector2(30, 0), 0.25)
	var b := UiKit.rotulo(fi.titulo if fi else nome, 58, UiKit.PAPEL, "titulo"); b.position = Vector2(x, c.y - 128); _peca.add_child(b); _sobe(b, Vector2(30, 0), 0.33); var l := UiKit.figura(UiKit.tx("sublinha.png"), Rect2(x, c.y - 44, minf(larg, 420), 20), UiKit.VERMELHO); _peca.add_child(l); _sobe(l, Vector2(30, 0), 0.40)
	if fi:
		var d := UiKit.rotulo(fi.descricao, 28, UiKit.PAPEL, "historia"); d.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; d.position = Vector2(x, c.y - 14); d.size = Vector2(larg, 110); _peca.add_child(d); _sobe(d, Vector2(30, 0), 0.48)
		var k := UiKit.rotulo("Tinta %d    Dura %d s    Descansa %d s" % [int(fi.custo), int(fi.duracao), int(fi.descanso)], 24, UiKit.CLARO); k.position = Vector2(x, maxf(c.y + 112, c.y + 8 + UiKit.fonte("historia").get_multiline_string_size(fi.descricao, HORIZONTAL_ALIGNMENT_LEFT, larg, 28).y)); _peca.add_child(k); _sobe(k, Vector2(30, 0), 0.56)
	_rodape(); await _fecha()

## Uma folha escrita à mão: vestígios da mãe.
func carta(texto: String, titulo: String, nota := "") -> void:
	_abre(); Sound.toca("papel"); var s := size; var h := minf(s.y * 0.84, 600.0); var w := h * 660.0 / 640.0 * 1.12; var x := s.x / 2 - w / 2; var y := s.y * 0.5 - h / 2 - 12; var p := UiKit.figura(UiKit.tx("papel_carta.webp"), Rect2(x, y, w, h)); p.pivot_offset = p.size / 2; p.rotation = deg_to_rad(1.6); _peca.add_child(p); p.scale = Vector2(1.0, 0.06); _tween().tween_property(p, "scale", Vector2.ONE, 0.6).set_trans(Tween.TRANS_CUBIC)
	var a := UiKit.rotulo(titulo, 28, Color("8c2f22"), "titulo"); a.position = Vector2(62, 46); p.add_child(a); var t := UiKit.rotulo(Cast.texto(texto), 38, Color("1a2350"), "titulo"); t.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; t.position = Vector2(62, 104); t.size = Vector2(w - 124, h - 210); t.vertical_alignment = VERTICAL_ALIGNMENT_CENTER; t.add_theme_constant_override("line_spacing", 8); p.add_child(t); t.visible_ratio = 0.0; var tw := create_tween(); tw.tween_interval(0.55 if not Game.auto else 0.01); tw.tween_property(t, "visible_ratio", 1.0, texto.length() * 0.035 * (0.05 if Game.auto else 1.0))
	if nota != "": var n := UiKit.rotulo(Cast.texto(nota), 23, UiKit.CINZA, "historia"); n.position = Vector2(62, h - 88); n.size = Vector2(w - 124, 40); p.add_child(n)
	var o := UiKit.figura(preload("res://assets/vfx/selo.png"), Rect2(w - 132, h - 132, 76, 76), Color("b8261d", 0.85)); p.add_child(o); _rodape(); await _fecha()

## Um artefato: a peça brilha no centro e o nome aparece embaixo.
func artefato(nome: String, texto: String, tx: Texture2D, cor: Color, chamada := "Artefato 1 de 5") -> void:
	_abre(); Sound.toca("conquista", 0.0, 0.85); var s := size; var c := Vector2(s.x / 2, s.y * 0.36); var r := s.y * 0.30; var t := UiKit.figura(UiKit.tx("respingo.png"), Rect2(c - Vector2.ONE * r * 1.5, Vector2.ONE * r * 3.0), Color(cor, 0.85)); t.pivot_offset = t.size / 2; t.scale = Vector2.ZERO; _peca.add_child(t); _tween().tween_property(t, "scale", Vector2.ONE, 0.8).set_trans(Tween.TRANS_BACK)
	if tx: var i := UiKit.figura(tx, Rect2(c - Vector2.ONE * r * 0.85, Vector2.ONE * r * 1.7)); _peca.add_child(i); _sobe(i, Vector2(0, 40), 0.2)
	var a := UiKit.rotulo(chamada, 28, UiKit.CLARO, "titulo"); a.position = Vector2(0, s.y * 0.655); a.size.x = s.x; a.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; _peca.add_child(a); _sobe(a, Vector2(0, 20), 0.35); var b := UiKit.rotulo(nome, 62, UiKit.PAPEL, "titulo"); b.position = Vector2(0, s.y * 0.69); b.size.x = s.x; b.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; _peca.add_child(b); _sobe(b, Vector2(0, 20), 0.42)
	var d := UiKit.rotulo(Cast.texto(texto), 28, UiKit.PAPEL, "historia"); d.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; d.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; d.position = Vector2(s.x / 2 - 420, s.y * 0.815); d.size = Vector2(840, 80); _peca.add_child(d); _sobe(d, Vector2(0, 20), 0.5); _rodape(); await _fecha()

## Um rosto devolvido: a sombra vira gente e o nome aparece.
func rosto(papel: String) -> void:
	_abre(); Sound.toca("conquista", -2.0, 1.12); var s := size; var c := Vector2(s.x / 2 - 210, s.y * 0.50); var r := minf(s.y * 0.74, 540.0); var t := UiKit.figura(UiKit.tx("respingo.png"), Rect2(c - Vector2.ONE * r * 0.80, Vector2.ONE * r * 1.60), Cast.cor(papel)); t.pivot_offset = t.size / 2; t.scale = Vector2(0.2, 0.2); _peca.add_child(t); _tween().tween_property(t, "scale", Vector2.ONE, 0.6).set_trans(Tween.TRANS_BACK)
	var f := UiKit.figura(Cast.retrato(papel), Rect2(c.x - r / 2, c.y - r * 0.54, r, r)); var mt := UiKit.retrato_mat(1.0, papel); f.material = mt; _peca.add_child(f); var tw := _tween(); tw.tween_interval(0.25); tw.tween_method(func(v: float) -> void: mt.set_shader_parameter("estado", v), 1.0, 2.0, 1.0)
	var x := c.x + r * 0.50 + 24; var a := UiKit.rotulo("Um rosto de volta", 30, UiKit.CLARO, "titulo"); a.position = Vector2(x, c.y - 98); _peca.add_child(a); _sobe(a, Vector2(30, 0), 0.35); var b := UiKit.rotulo(Cast.nome(papel), 88, UiKit.PAPEL, "titulo"); b.position = Vector2(x, c.y - 72); _peca.add_child(b); _sobe(b, Vector2(30, 0), 0.75)
	var l := UiKit.figura(UiKit.tx("sublinha.png"), Rect2(x, c.y + 50, 380, 22), UiKit.VERMELHO); _peca.add_child(l); _sobe(l, Vector2(30, 0), 0.95); var d := UiKit.rotulo(Cast.titulo(papel), 28, UiKit.PAPEL, "historia"); d.position = Vector2(x, c.y + 82); _peca.add_child(d); _sobe(d, Vector2(30, 0), 1.1); _rodape(); await _fecha(2.6)

func _rodape() -> void:
	var g := UiKit.figura(UiKit.icone("gota"), Rect2(size.x / 2 - 16, size.y - margem.w - 40, 32, 32), UiKit.CLARO); g.name = "gota"; g.modulate.a = 0.0; _peca.add_child(g)

func _input(e: InputEvent) -> void:
	if not visible: return
	if e is InputEventMouseButton and e.device == InputEvent.DEVICE_ID_EMULATION: get_viewport().set_input_as_handled(); return
	if (e is InputEventScreenTouch and e.pressed) or e.is_action_pressed("atacar") or e.is_action_pressed("usar") or e.is_action_pressed("pular"): get_viewport().set_input_as_handled(); if _pronto: _tocou = true

func _process(dt: float) -> void: _t += dt; var g := _peca.get_node_or_null("gota") as Control; if g: g.modulate.a = (0.6 + 0.4 * sin(_t * 5.0)) * float(_pronto)
