class_name DialogueBox
extends Control
## Caixa de fala: tira de papel rasgado, retrato de quem fala e o texto que se escreve sozinho.

signal avancou
const TAM := Vector2(1040, 214)
const VEL := 46.0                              # letras por segundo
var _caixa := Control.new()
var _rosto := TextureRect.new()
var _placa := TextureRect.new()
var _nome: Label
var _texto: Label
var _gota: TextureRect
var _aberta := false
var vez := 0                                    # quantas falas já passaram pela caixa
var _escreve := false
var _n := 0.0
var _pausa := 0.0
var _t := 0.0
var _tom := 1.0
var _quem := ""
var _tw: Tween
var margem := Vector4(20, 14, 20, 14)

func _init() -> void:
	UiKit.cheio(self); visible = false; _caixa.size = TAM; _caixa.pivot_offset = TAM * Vector2(0.5, 1.0); _caixa.mouse_filter = Control.MOUSE_FILTER_IGNORE; add_child(_caixa)
	_caixa.add_child(UiKit.figura(UiKit.tx("placa.png"), Rect2(-34, 10, TAM.x + 90, TAM.y + 26), Color(UiKit.TINTA, 0.55))); _caixa.add_child(UiKit.figura(UiKit.tx("papel_fala.webp"), Rect2(Vector2.ZERO, TAM)))
	_rosto.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; _rosto.size = Vector2(300, 300); _rosto.mouse_filter = Control.MOUSE_FILTER_IGNORE; _rosto.pivot_offset = Vector2(150, 300); _rosto.material = UiKit.retrato_mat(); _caixa.add_child(_rosto)
	_placa.texture = UiKit.tx("placa_b.png"); _placa.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; _placa.mouse_filter = Control.MOUSE_FILTER_IGNORE; _placa.rotation = deg_to_rad(-1.6); _caixa.add_child(_placa)
	_nome = UiKit.rotulo("", 34, UiKit.PAPEL, "titulo"); _placa.add_child(_nome); _texto = UiKit.rotulo("", 32, UiKit.TINTA, "historia"); _texto.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; _texto.add_theme_constant_override("line_spacing", 3); _texto.vertical_alignment = VERTICAL_ALIGNMENT_CENTER; _caixa.add_child(_texto)
	_gota = UiKit.figura(UiKit.icone("gota"), Rect2(TAM.x - 70, TAM.y - 62, 36, 36), UiKit.AZUL); _caixa.add_child(_gota)

func aberta() -> bool: return _aberta

## Mostra uma fala e espera o jogador avançar.
func fala(quem: String, texto: String, cara := "") -> void:
	vez += 1
	var novo := quem != _quem or not _aberta; _quem = quem; _monta(quem, cara); _tom = Cast.ficha(quem).get("voz", 1.0)
	for s in _folhas(Cast.texto(texto)):
		_texto.text = s; _texto.visible_characters = 0; _n = 0.0; _pausa = 0.0; _escreve = true
		if not _aberta: _abre()
		elif novo: _troca_rosto()
		novo = false; await avancou

## Uma fala que passa de três linhas vira duas folhas, cortadas em fim de frase.
func _folhas(s: String) -> PackedStringArray:
	var f := UiKit.fonte("historia"); var l := PackedStringArray(); var atual := ""; var frases := s.replace("? ", "?|").replace("! ", "!|").replace(". ", ".|").split("|")
	for q in frases:
		var junto := (atual + " " + q).strip_edges(); var linhas := roundi(f.get_multiline_string_size(junto, HORIZONTAL_ALIGNMENT_LEFT, _texto.size.x, 32).y / f.get_height(32))
		if atual != "" and linhas > 3: l.append(atual); atual = q
		else: atual = junto
	l.append(atual); return l

func _monta(quem: String, cara: String) -> void:
	var esq := quem in ["heroi", Game.quem]; var t := Cast.retrato(quem, cara); _rosto.texture = t; _rosto.position = Vector2(-26 if esq else TAM.x - 268, TAM.y - 304); var mt := _rosto.material as ShaderMaterial; mt.set_shader_parameter("estado", float(Cast.estado(quem))); mt.set_shader_parameter("semente", UiKit.semente(quem)); _nome.text = Cast.nome(quem); var w := maxf(UiKit.fonte("titulo").get_string_size(_nome.text, HORIZONTAL_ALIGNMENT_LEFT, -1, 34).x + 92, 190); _placa.size = Vector2(w, 62); _placa.modulate = Color.WHITE; _placa.self_modulate = Cast.cor(quem); _placa.position = Vector2(262 if esq else 40, -31); _nome.position = Vector2(30, 4)
	_texto.position = Vector2(282 if esq else 56, 30); _texto.size = Vector2(TAM.x - 282 - 66, TAM.y - 52); _gota.position.x = TAM.x - 74 if esq else TAM.x - 322

func _abre() -> void:
	_aberta = true; visible = true; _arruma(); if _tw: _tw.kill()
	_caixa.modulate.a = 0.0; _caixa.scale = Vector2(0.97, 0.90); _tw = _tween().set_parallel(); _tw.tween_property(_caixa, "modulate:a", 1.0, 0.18); _tw.tween_property(_caixa, "scale", Vector2.ONE, 0.26).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); _troca_rosto()

func _troca_rosto() -> void:
	_rosto.modulate.a = 0.0; _rosto.scale = Vector2(0.94, 0.94); var tw := _tween().set_parallel(); tw.tween_property(_rosto, "modulate:a", 1.0, 0.16); tw.tween_property(_rosto, "scale", Vector2.ONE, 0.24).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)

func _tween() -> Tween: return create_tween().set_trans(Tween.TRANS_SINE)

func fecha() -> void:
	if not _aberta: return
	_aberta = false; _escreve = false; if _tw: _tw.kill()
	_tw = _tween().set_parallel(); _tw.tween_property(_caixa, "modulate:a", 0.0, 0.16); _tw.chain().tween_callback(func() -> void: if not _aberta: visible = false)

func _arruma() -> void: var v := size; var larg := v.x - margem.x - margem.z; var e := minf(1.0, larg / (TAM.x + 60)); _caixa.scale = Vector2.ONE * e; _caixa.position = Vector2(margem.x + larg / 2 - TAM.x / 2, v.y - margem.w - TAM.y - 10)

## Um toque: completa o texto; outro: passa adiante.
func avanca() -> void:
	if not _aberta: return
	if _escreve: _texto.visible_characters = -1; _escreve = false; _n = 0.0; return
	Sound.toca("vira", -10.0, 1.1); avancou.emit()

func _process(dt: float) -> void:
	if not _aberta: return
	_t += dt; _gota.visible = not _escreve; _gota.position.y = TAM.y - 62 + 4.0 * sin(_t * 5.0)
	if Game.auto and not _escreve: _n += dt; if _n > 0.12: _n = -99.0; avanca()
	if not _escreve: return
	_pausa -= dt
	if _pausa > 0.0: return
	var antes := int(_n); _n += dt * VEL * (6.0 if Game.auto else 1.0); var s := _texto.text
	for i in range(antes, mini(int(_n), s.length())):
		var c := s[i]
		if i % 3 == 0 and c != " ": Sound.toca("letra", -17.0, _tom * randf_range(0.94, 1.06))
		if not Game.auto and c in [".", "!", "?", "…"] and i < s.length() - 1: _pausa = 0.24; _n = i + 1.0; break
		if not Game.auto and c in [",", ";", ":"]: _pausa = 0.10; _n = i + 1.0; break
	_texto.visible_characters = int(_n)
	if int(_n) >= s.length(): _texto.visible_characters = -1; _escreve = false; _n = 0.0
