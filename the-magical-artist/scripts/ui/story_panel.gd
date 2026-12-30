class_name StoryPanel
extends Control
## Painéis pintados do prólogo e das lembranças: a imagem nasce de pinceladas, o texto entra por baixo e a mão do tempo a move devagar.
## Com "mao" no painel, quem pinta é o jogador: a folha chega só com o lápis e a pintura aparece por onde o dedo passa.

signal avancou
var _figs: Array[TextureRect] = []
var _i := 0
var _faixa := TextureRect.new()
var _texto: Label
var _quem: Label
var _gota: TextureRect
var _pula: Label
var _n := 0.0
var _escreve := false
var _t := 0.0
var _janela := Vector4(0, 0, 1, 1)
var _anda := Vector3.ZERO                       # x, y: para onde a imagem corre; z: quanto aproxima
var pulou := false
var pode_pular := false
var _desenho: TextureRect
var margem := Vector4(20, 14, 20, 14)
var dedo := FingerPaint.new()
var _sozinha := 0.0                             # segundos até a fala andar sem ninguém tocar; 0 = espera o toque
var _pintadas := 0

func _init() -> void:
	UiKit.cheio(self); mouse_filter = Control.MOUSE_FILTER_STOP; visible = false
	for i in 2: var f := UiKit.cheio(TextureRect.new()) as TextureRect; f.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; f.stretch_mode = TextureRect.STRETCH_SCALE; var m := UiKit.shader("ui_painel"); m.set_shader_parameter("ordem", UiKit.tx("transicao.png")); m.set_shader_parameter("pinta", 0.0); f.material = m; f.visible = false; add_child(f); _figs.append(f)
	_desenho = UiKit.figura(null, Rect2()); add_child(_desenho); add_child(dedo); dedo.visible = false; _faixa.texture = UiKit.tx("placa.png"); _faixa.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; _faixa.modulate = Color(UiKit.TINTA, 0.84); _faixa.mouse_filter = Control.MOUSE_FILTER_IGNORE; add_child(_faixa)
	_quem = UiKit.rotulo("", 26, UiKit.CLARO, "titulo"); add_child(_quem); _texto = UiKit.rotulo("", 34, UiKit.PAPEL, "historia"); _texto.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; _texto.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; _texto.vertical_alignment = VERTICAL_ALIGNMENT_CENTER; add_child(_texto)
	_gota = UiKit.figura(UiKit.icone("gota"), Rect2(0, 0, 34, 34), UiKit.CLARO); add_child(_gota); _pula = UiKit.rotulo("Pular", 28, UiKit.PAPEL, "titulo", 8); add_child(_pula); _pula.visible = false

func _tween() -> Tween: return create_tween().set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT).set_pause_mode(Tween.TWEEN_PAUSE_PROCESS)
func _espera(seg: float) -> void: await get_tree().create_timer(seg * (0.1 if Game.auto else 1.0), true, false, true).timeout

func abre(pular := false) -> void: visible = true; modulate.a = 1.0; pulou = false; pode_pular = pular; _pula.visible = pular; _faixa.visible = false; _texto.text = ""; _quem.text = ""; _gota.visible = false; for f in _figs: f.visible = false

func fecha(seg := 0.5) -> void:
	var tw := _tween(); tw.tween_property(self, "modulate:a", 0.0, seg * (0.1 if Game.auto else 1.0)); await tw.finished; visible = false; _desenho.texture = null

## Fica só a pintura, sem texto.
func cala() -> void: _faixa.visible = false; _texto.text = ""; _quem.text = ""; _gota.visible = false

## Uma pintura e as falas dela. `opcoes`: janela [x,y,l,a], anda [x,y,zoom], sepia, some (a cor vai embora), quem, desenho.
func mostra(pintura: String, falas: Array, opcoes := {}) -> void:
	if pulou: return
	var velha := _figs[_i]; _i = 1 - _i; var f := _figs[_i]; f.texture = UiKit.painel(pintura); move_child(f, 1); f.visible = true; var m := f.material as ShaderMaterial; var j: Array = opcoes.get("janela", [0.0, 0.0, 1.0, 1.0]); _janela = _enquadra(Vector4(j[0], j[1], j[2], j[3]), f.texture); var a: Array = opcoes.get("anda", [0.0, 0.0, 0.05]); _anda = Vector3(a[0], a[1], a[2]); _t = 0.0
	var mao: bool = opcoes.get("mao", false) and not Game.auto; m.set_shader_parameter("mapa", dedo.tinta if mao else null); m.set_shader_parameter("esboco", 0.0); m.set_shader_parameter("folha", 0.0 if mao else 1.0); m.set_shader_parameter("brilho", 0.0)
	m.set_shader_parameter("sepia", opcoes.get("sepia", 0.0)); m.set_shader_parameter("some", 0.0); m.set_shader_parameter("pinta", 0.0); m.set_shader_parameter("janela", _janela)
	if mao: await _pela_mao(m, falas, opcoes); velha.visible = false; return
	Sound.toca("pincelada", -4.0, randf_range(0.92, 1.05)); var tw := _tween(); tw.tween_method(func(v: float) -> void: m.set_shader_parameter("pinta", v), 0.0, 1.0, float(opcoes.get("seg", 1.5)) * (0.1 if Game.auto else 1.0))
	_faixa.visible = false; _texto.text = ""; _quem.text = ""; _gota.visible = false; _sozinha = 0.0       # a fala e o desenho de antes saem com a pintura de antes
	if opcoes.has("desenho"): _poe_desenho(opcoes.desenho, opcoes.get("onde", [0.5, 0.42, 0.5]))
	elif _desenho.modulate.a > 0.0: _tween().tween_property(_desenho, "modulate:a", 0.0, 0.3)
	await _espera(float(opcoes.get("seg", 1.5)) * 0.72)
	if opcoes.has("some"): _tween().tween_method(func(v: float) -> void: m.set_shader_parameter("some", v), 0.0, float(opcoes.some), 3.4)
	for t: Variant in falas:
		if pulou: break
		await _diz(t if t is String else t[1], "" if t is String else t[0])
	velha.visible = false

func _muda(m: ShaderMaterial, nome: String, de: float, ate: float, seg: float) -> void: _tween().tween_method(func(v: float) -> void: m.set_shader_parameter(nome, v), de, ate, seg)

## O jogador pinta a folha enquanto lê a primeira fala; quando ela se completa, as outras vêm sozinhas (ou com um toque).
func _pela_mao(m: ShaderMaterial, falas: Array, opcoes: Dictionary) -> void:
	Sound.toca("vira", -6.0); _muda(m, "folha", 0.0, 1.0, 0.45); _muda(m, "esboco", 0.0, 1.0, 0.8); if _desenho.modulate.a > 0.0: _tween().tween_property(_desenho, "modulate:a", 0.0, 0.3)
	dedo.margem = margem; dedo.comeca(opcoes.get("tintas", []), _pintadas == 0); _pintadas += 1; await _espera(0.35); if pulou: return
	var t0 := _t; var f: Variant = falas[0]; _escreve_fala(f if f is String else f[1], "" if f is String else f[0]); if dedo.ativo: await dedo.pronto
	if pulou: return
	_muda(m, "pinta", 0.0, 1.0, 0.8); _muda(m, "brilho", 0.22, 0.0, 0.7); _muda(m, "esboco", 1.0, 0.0, 0.8)
	if opcoes.has("desenho"): _poe_desenho(opcoes.desenho, opcoes.get("onde", [0.5, 0.42, 0.5]), 0.25)
	if opcoes.has("some"): await _espera(0.7); Sound.toca("escorre", -2.0); _tween().tween_method(func(v: float) -> void: m.set_shader_parameter("some", v), 0.0, float(opcoes.some), 2.8)
	_sozinha = maxf(_tempo(_texto.text) - (_t - t0), 0.9) if falas.size() > 1 else _tempo(_texto.text); if not pulou: await avancou          # quem pinta devagar já leu
	for t: Variant in falas.slice(1):
		if pulou: break
		_escreve_fala(t if t is String else t[1], "" if t is String else t[0]); _sozinha = _tempo(_texto.text); await avancou

func _tempo(s: String) -> float: return 1.3 + s.length() * 0.062

func _enquadra(j: Vector4, tx: Texture2D) -> Vector4:
	var a := size.x / maxf(size.y, 1.0); var b := (tx.get_width() * j.z) / (tx.get_height() * j.w) if tx else a                       # a tela é mais larga que a pintura: corta em cima e embaixo
	if a > b: var h := j.w * b / a; return Vector4(j.x, j.y + (j.w - h) * 0.42, j.z, h)
	var w := j.z * a / b; return Vector4(j.x + (j.z - w) * 0.5, j.y, w, j.w)

func _poe_desenho(pagina: String, onde: Array, daqui := 1.0) -> void:
	var t: Texture2D = load("res://assets/parchment/%s.png" % pagina); var h := size.y * float(onde[2]); var w := h * t.get_width() / float(t.get_height()); _desenho.texture = t; _desenho.size = Vector2(w, h); _desenho.position = Vector2(size.x * float(onde[0]) - w / 2, size.y * float(onde[1]) - h / 2); _desenho.modulate = Color(0.75, 0.9, 1.0, 0.0); var tw := _tween(); tw.tween_interval(daqui if not Game.auto else 0.05); tw.tween_property(_desenho, "modulate", Color(1, 1, 1, 0.94), 1.4)

func _diz(s: String, quem: String) -> void: _sozinha = 0.0; _escreve_fala(s, quem); await avancou

func _escreve_fala(s: String, quem: String) -> void:
	s = Cast.texto(s); var m := margem; var larg := minf(size.x - m.x - m.z - 60, 1060); var f := UiKit.fonte("historia"); var h := f.get_multiline_string_size(s, HORIZONTAL_ALIGNMENT_CENTER, larg - 90, 34).y; var alt := h + 62; var y := size.y - m.w - alt - 16
	_faixa.visible = s != ""; _faixa.position = Vector2(size.x / 2 - larg / 2 - 30, y); _faixa.size = Vector2(larg + 80, alt + 8); _texto.position = Vector2(size.x / 2 - (larg - 90) / 2, y + 30); _texto.size = Vector2(larg - 90, h); _texto.text = s; _texto.visible_characters = 0; _quem.text = Cast.nome(quem) if quem != "" else ""; _quem.position = Vector2(size.x / 2 - larg / 2 + 36, y - 14); _gota.visible = false; _gota.position = Vector2(size.x / 2 + larg / 2 - 24, y + alt - 44); _n = 0.0; _escreve = true

func avanca() -> void:
	if _escreve: _escreve = false; _texto.visible_characters = -1; _n = 0.0; return
	Sound.toca("vira", -8.0); avancou.emit()

func pula() -> void:
	if not pode_pular or pulou: return
	pulou = true; _escreve = false; if dedo.ativo: dedo.acaba(); dedo.pronto.emit()
	avancou.emit()

func _input(e: InputEvent) -> void:
	if not visible: return
	if pode_pular and (e.is_action_pressed("pausa") or (e is InputEventMouseButton and e.pressed and _pula.get_global_rect().grow(26).has_point(e.position)) or (e is InputEventScreenTouch and e.pressed and _pula.get_global_rect().grow(26).has_point(e.position))): get_viewport().set_input_as_handled(); pula(); return
	if dedo.ativo: return                                                                          # a mão está pintando
	if e is InputEventMouseButton and e.device == InputEvent.DEVICE_ID_EMULATION: get_viewport().set_input_as_handled(); return
	if (e is InputEventScreenTouch and e.pressed) or e.is_action_pressed("atacar") or e.is_action_pressed("usar") or e.is_action_pressed("pular"): get_viewport().set_input_as_handled(); if _texto.text != "" and (_escreve or _gota.visible): avanca()

func _process(dt: float) -> void:
	if not visible: return
	_t += dt; var u := 1.0 - exp(-_t * 0.09); var z := 1.0 - _anda.z * u; var j := Vector4(_janela.x + _janela.z * ((1.0 - z) * 0.5 + _anda.x * u), _janela.y + _janela.w * ((1.0 - z) * 0.5 + _anda.y * u), _janela.z * z, _janela.w * z); j.x = clampf(j.x, 0.0, 1.0 - j.z); j.y = clampf(j.y, 0.0, 1.0 - j.w); (_figs[_i].material as ShaderMaterial).set_shader_parameter("janela", j)
	_pula.position = Vector2(size.x - margem.z - 118, margem.y + 6); _gota.visible = not _escreve and _texto.text != "" and not dedo.ativo; _gota.modulate.a = 0.65 + 0.35 * sin(_t * 5.0)
	if _escreve:
		_n += dt * 40.0 * (8.0 if Game.auto else 1.0); _texto.visible_characters = int(_n)
		if int(_n) >= _texto.text.length(): _escreve = false; _texto.visible_characters = -1; _n = 0.0
	elif Game.auto and _texto.text != "":
		_n += dt; if _n > 0.15: _n = -99.0; avanca()
	elif _sozinha > 0.0 and not dedo.ativo and _texto.text != "":
		_sozinha -= dt; if _sozinha <= 0.0: avanca()
