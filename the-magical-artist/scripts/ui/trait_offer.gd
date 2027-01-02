class_name TraitOffer
extends Control
## Três papiros flutuando: a Tinta só consegue guardar um. O primeiro toque levanta o papiro, o segundo fica com ele; os outros se apagam.

signal escolheu(id: String)
const CARTA := Vector2(352, 476)
const VAO := 30.0
var margem := Vector4(20, 14, 20, 14)
var ids: Array[String] = []
var pronto := false
var _i := 1
var _fundo := ColorRect.new()
var _mesa := Control.new()
var _cartas: Array[Control] = []
var _titulo: Label
var _texto: Label
var _dica: Label
var _t := 0.0
var _fim := false
var _tocou := false

func _init() -> void:
	UiKit.cheio(self); visible = false; UiKit.cheio(_fundo); _fundo.color = Color(0.03, 0.035, 0.09, 0.60); add_child(_fundo); add_child(_mesa); _mesa.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_titulo = UiKit.rotulo("Qual traço fica?", 60, UiKit.PAPEL, "titulo", 12); _texto = UiKit.rotulo("", 29, UiKit.CLARO, "historia", 10); _dica = UiKit.rotulo("", 27, UiKit.PAPEL, "interface", 10)
	for l: Label in [_titulo, _texto, _dica]: l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; _mesa.add_child(l)

func _tween() -> Tween: return create_tween().set_speed_scale(1.0 / maxf(Engine.time_scale, 0.05))

## Mostra os três e espera a escolha. Quem chama já parou o jogo.
func oferece(lista: Array[String], fala := "") -> String:
	ids = lista; _i = mini(1, ids.size() - 1); _fim = false; pronto = false; _t = 0.0; visible = true; modulate.a = 0.0; _texto.text = Cast.texto(fala); _arruma(); _tween().tween_property(self, "modulate:a", 1.0, 0.25); Sound.toca("papel"); Sound.toca("portal", -12.0, 1.3)
	for c in _cartas: c.queue_free()
	_cartas.clear()
	for k in ids.size():
		var c := _faz(ids[k]); _mesa.add_child(c); _cartas.append(c); c.position = Vector2(_mesa.size.x / 2 - CARTA.x / 2, 560); c.scale = Vector2(0.08, 0.08); c.rotation = deg_to_rad((k - 1) * 26.0); var w := _tween().set_parallel().set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); w.tween_property(c, "position", _lugar(k), 0.55).set_delay(0.10 + 0.13 * k); w.tween_property(c, "scale", Vector2.ONE, 0.50).set_delay(0.10 + 0.13 * k); w.tween_property(c, "rotation", deg_to_rad((k - 1) * 2.2), 0.55).set_delay(0.10 + 0.13 * k)
		get_tree().create_timer(0.12 + 0.13 * k, true, false, true).timeout.connect(func() -> void: Sound.toca("vira", -5.0, 0.95 + 0.08 * k))
	await get_tree().create_timer(0.95, true, false, true).timeout; pronto = true; _marca(_i, true)
	if Game.auto: await get_tree().create_timer(0.2, true, false, true).timeout; _pega(posmod(int(Game.valor("traco")), ids.size()) if Game.valor("traco") != "" else _i)
	return await escolheu

func _arruma() -> void:
	var larg := CARTA.x * 3 + VAO * 2; var k := minf(1.0, minf((size.x - margem.x - margem.z) / (larg + 60.0), (size.y - margem.y - margem.w) / 712.0)); _mesa.size = Vector2(larg, 700); _mesa.scale = Vector2.ONE * k; _mesa.position = Vector2((size.x - larg * k) / 2, maxf((size.y - 700 * k) / 2, margem.y))
	for q: Array in [[_titulo, 0.0], [_texto, 78.0], [_dica, 654.0]]: (q[0] as Label).position = Vector2(-200, q[1]); (q[0] as Label).size = Vector2(larg + 400, 44)

func _lugar(k: int) -> Vector2: var n := ids.size(); return Vector2(_mesa.size.x / 2 + (k - (n - 1) / 2.0) * (CARTA.x + VAO) - CARTA.x / 2, 154)

## Um papiro: a mancha da etiqueta com o desenho do traço, o nome, o que ele faz e com o que combina.
static func carta(id: String) -> Control:
	var f := InkTraits.ficha(id); var c := Control.new(); c.size = CARTA; c.pivot_offset = CARTA / 2; c.mouse_filter = Control.MOUSE_FILTER_IGNORE; var e0: Dictionary = InkTraits.livro.etiquetas[f.etiquetas[0]]; var luz := UiKit.figura(UiKit.tx("papel_carta.webp"), Rect2(-8, -8, CARTA.x + 16, CARTA.y + 16), Color(1.12, 0.78, 0.30)); luz.name = "luz"; luz.modulate.a = 0.0; c.add_child(luz)
	c.add_child(UiKit.figura(UiKit.tx("papel_carta.webp"), Rect2(Vector2.ZERO, CARTA))); c.add_child(UiKit.figura(UiKit.tx("respingo.png"), Rect2(CARTA.x / 2 - 122, -14, 244, 244), Color(e0.cor))); c.add_child(UiKit.figura(UiKit.tx("botao.png"), Rect2(CARTA.x / 2 - 76, 32, 152, 152), Color(e0.cor))); c.add_child(UiKit.figura(simbolo(id), Rect2(CARTA.x / 2 - 58, 50, 116, 116), UiKit.PAPEL)); _linha(c, f.nome, 200, 38, UiKit.TINTA, "titulo")
	var x := CARTA.x / 2; var larg := 0.0; var n: Array = f.etiquetas
	for q: String in n: larg += 32.0 + UiKit.fonte("interface").get_string_size(InkTraits.livro.etiquetas[q].nome, HORIZONTAL_ALIGNMENT_LEFT, -1, 21).x + 16.0
	x -= (larg - 16.0) / 2
	for q: String in n: var et: Dictionary = InkTraits.livro.etiquetas[q]; c.add_child(UiKit.figura(UiKit.icone(et.icone), Rect2(x, 254, 27, 27), Color(et.cor))); var l := UiKit.rotulo(et.nome, 21, Color(et.cor), "interface"); l.position = Vector2(x + 32, 253); c.add_child(l); x += 48.0 + UiKit.fonte("interface").get_string_size(et.nome, HORIZONTAL_ALIGNMENT_LEFT, -1, 21).x
	var cheio := UiKit.fonte("historia").get_multiline_string_size(Cast.texto(f.texto), HORIZONTAL_ALIGNMENT_CENTER, CARTA.x - 64, 25).y > 104.0      # quatro linhas: letra um pouco menor, para não entrar no aviso de baixo
	_linha(c, f.texto, 283 if cheio else 290, 22 if cheio else 25, UiKit.TINTA, "historia", 3); var g: Dictionary = f.liga; var ativa := InkTraits.tem_etiqueta(g.com, id); var com: Dictionary = InkTraits.livro.etiquetas[g.com]; var cor := Color("7a3f00") if ativa else UiKit.CINZA
	if ativa: c.add_child(UiKit.figura(UiKit.tx("placa.png"), Rect2(20, 391, CARTA.x - 34, 60), Color("ffcf52", 0.62)))
	_linha(c, "Com %s: %s" % [com.nome, g.texto], 393, 21, cor, "interface", 2); return c

## O que muda quando o que se escolhe é outra coisa (MemoryOffer).
func _faz(id: String) -> Control: return carta(id)
func _carimba(id: String, r: Rect2) -> Control: return selo(id, r)
func _diz_dica() -> String: return "Toque de novo para ficar com ele" if Game.toque else "%s para ficar com ele" % ("Botão de ataque" if Game.controle else "Clique, Enter ou J")

static func simbolo(id: String) -> Texture2D: return UiKit.tx("tracos/%s.png" % id)

static func _linha(c: Control, s: String, y: float, tam: int, cor: Color, fonte: String, linhas := 1) -> void:
	var l := UiKit.rotulo(s, tam, cor, fonte); l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; l.add_theme_constant_override("line_spacing", -2); if linhas > 1: l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; l.custom_minimum_size.x = CARTA.x - 64
	l.position = Vector2(32, y); l.size = Vector2(CARTA.x - 64, tam * 1.4 * linhas); c.add_child(l)

## O selo do traço: o carimbo vermelho com o desenho vazado. É assim que ele aparece no livro e no canto da tela.
static func selo(id: String, r: Rect2) -> Control:
	var c := Control.new(); c.position = r.position; c.size = r.size; c.pivot_offset = r.size / 2; c.mouse_filter = Control.MOUSE_FILTER_IGNORE; c.add_child(UiKit.figura(UiKit.tx("selo.png"), Rect2(Vector2.ZERO, r.size), UiKit.VERMELHO)); var m := r.size * (0.16 if r.size.x > 70.0 else 0.11); c.add_child(UiKit.figura(simbolo(id), Rect2(m, r.size - m * 2), UiKit.PAPEL)); return c

func _marca(k: int, calado := false) -> void:
	if k < 0 or k >= _cartas.size(): return
	_i = k; if not calado: Sound.toca("vira", -8.0, 1.15)
	_dica.text = _diz_dica()

func _pega(k: int) -> void:
	if _fim or not pronto: return
	_fim = true; pronto = false; _i = k; _dica.text = ""; var c := _cartas[k]; var s := _carimba(ids[k], Rect2(CARTA.x - 110, 16, 104, 104)); c.add_child(s); s.scale = Vector2.ONE * 2.6; s.modulate.a = 0.0; s.rotation = deg_to_rad(9.0); var w := _tween().set_parallel(); w.tween_property(s, "scale", Vector2.ONE, 0.16).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN); w.tween_property(s, "modulate:a", 1.0, 0.08); Sound.toca("carimbo")
	for i in _cartas.size():
		if i == k: continue
		var o := _cartas[i]; var v := _tween().set_parallel(); v.tween_property(o, "modulate", Color(0.05, 0.07, 0.25, 0.0), 0.42); v.tween_property(o, "position:y", o.position.y + 90.0, 0.42).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN); v.tween_property(o, "rotation", o.rotation + deg_to_rad(8.0 * signf(i - k)), 0.42)
	Sound.toca("desfaz", -9.0, 1.2); await get_tree().create_timer(0.17, true, false, true).timeout; var z := _tween(); z.tween_property(c, "rotation", deg_to_rad(-2.5), 0.05); z.tween_property(c, "rotation", 0.0, 0.12); await get_tree().create_timer(0.72, true, false, true).timeout
	Sound.toca("completo", -3.0); var alvo := (Vector2(margem.x + 60, margem.y + 60) - _mesa.position) / _mesa.scale - CARTA / 2; var f := _tween().set_parallel().set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN); f.tween_property(c, "position", alvo, 0.42); f.tween_property(c, "scale", Vector2.ONE * 0.08, 0.42); f.tween_property(self, "modulate:a", 0.0, 0.20).set_delay(0.34); await get_tree().create_timer(0.55, true, false, true).timeout
	visible = false; escolheu.emit(ids[k])

func _em(p: Vector2) -> int:
	for k in _cartas.size(): if Rect2(Vector2.ZERO, CARTA).grow(10).has_point(_cartas[k].get_global_transform().affine_inverse() * p): return k
	return -1

func _input(e: InputEvent) -> void:
	if not visible: return
	if e is InputEventMouseMotion and pronto and not Game.toque and _em(e.position) not in [-1, _i]: _marca(_em(e.position))
	if e is InputEventMouseMotion or (e is InputEventMouseButton and e.device == InputEvent.DEVICE_ID_EMULATION): return
	if pronto:
		if e is InputEventScreenTouch:
			if e.pressed: _dedo(_em(e.position))
		elif e is InputEventMouseButton:
			if e.pressed and e.button_index == MOUSE_BUTTON_LEFT and _em(e.position) >= 0: _pega(_em(e.position))
		elif e.is_action_pressed("direita"): _marca(mini(_i + 1, _cartas.size() - 1))
		elif e.is_action_pressed("esquerda"): _marca(maxi(_i - 1, 0))
		elif not e is InputEventMouseButton and (e.is_action_pressed("atacar") or e.is_action_pressed("usar") or e.is_action_pressed("pular")): _pega(_i)
	get_viewport().set_input_as_handled()

## No celular um toque só levanta o papiro, para dar tempo de ler: ninguém escolhe sem querer.
func _dedo(k: int) -> void:
	if k < 0: return
	if k == _i and _tocou: _pega(k)
	else: _tocou = true; _marca(k)

func _process(dt: float) -> void:
	if not visible: _tocou = false; return
	dt = minf(dt / maxf(Engine.time_scale, 0.05), 0.05); _t += dt; if _fim: return
	for k in _cartas.size():
		var c := _cartas[k]; var alvo := 1.0 if k == _i and pronto else 0.0; var l: TextureRect = c.get_node("luz"); l.modulate.a = move_toward(l.modulate.a, alvo, dt * 5.0); if not pronto: continue
		c.position = c.position.lerp(_lugar(k) + Vector2(0, sin(_t * 1.7 + k * 2.1) * 7.0 - 9.0 * alvo), 1.0 - exp(-dt * 10.0)); c.scale = c.scale.lerp(Vector2.ONE * (1.05 if alvo > 0.0 else 0.95), 1.0 - exp(-dt * 12.0)); c.modulate = c.modulate.lerp(Color.WHITE if alvo > 0.0 else Color(0.80, 0.80, 0.88), 1.0 - exp(-dt * 10.0)); c.rotation = lerp_angle(c.rotation, deg_to_rad((k - 1) * 2.2 + sin(_t * 1.1 + k) * 0.7), 1.0 - exp(-dt * 8.0))
	_dica.modulate.a = 0.65 + 0.35 * sin(_t * 4.0)
