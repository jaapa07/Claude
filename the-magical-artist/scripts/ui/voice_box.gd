class_name VoiceBox
extends Control
## Falas que não param o jogo: a Tinta (ou outra pessoa) comenta enquanto o Sakray anda e luta.

var _fila: Array = []
var _resta := 0.0
var _no := Control.new()
var _fundo: TextureRect
var _rosto: TextureRect
var _texto: Label
var _nome: Label
var _tw: Tween
var _larg := 0.0

func _init() -> void:
	UiKit.cheio(self); add_child(_no); _no.mouse_filter = Control.MOUSE_FILTER_IGNORE; _no.modulate.a = 0.0; _no.visible = false; _fundo = UiKit.figura(UiKit.tx("placa.png"), Rect2(0, 0, 700, 96), Color(UiKit.NOITE, 0.90)); _no.add_child(_fundo); _rosto = UiKit.figura(null, Rect2(-10, -16, 112, 112)); _rosto.material = UiKit.retrato_mat(); _no.add_child(_rosto)
	_nome = UiKit.rotulo("", 20, UiKit.CLARO, "titulo"); _no.add_child(_nome); _texto = UiKit.rotulo("", 26, UiKit.PAPEL, "historia"); _texto.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; _texto.add_theme_constant_override("line_spacing", 0); _no.add_child(_texto)

func fala(quem: String, texto: String, seg := 0.0) -> void: _fila.append([quem, Cast.texto(texto), seg]); _resta = minf(_resta, 1.8)     # a fala nova é sobre o lugar de agora: a anterior abrevia
## O aviso é para agora (uma emboscada, uma coisa a fazer): toma o lugar do que estava sendo dito.
func ja(quem: String, texto: String, seg := 0.0) -> void: _fila = [[quem, Cast.texto(texto), seg]]; _resta = minf(_resta, 0.05)
## Uma cena vai começar: fica só a última fala, por pouco tempo, sem disputar com o diálogo.
func encurta() -> void:
	if _fila.is_empty(): _resta = minf(_resta, 2.4)
	else: _fila = [_fila.back()]; _resta = minf(_resta, 0.05)
func limpa() -> void: _fila.clear(); _resta = minf(_resta, 0.1)
func ocupada() -> bool: return _resta > 0.0 or not _fila.is_empty()

func _process(dt: float) -> void:
	dt = minf(dt / maxf(Engine.time_scale, 0.05), 0.05)
	if _resta > 0.0:
		if not (_tw and _tw.is_running()): _no.position = _no.position.lerp(Game.hud.lugar_da_voz(_larg), 1.0 - exp(-dt * 10.0))      # o objetivo mudou de linha enquanto ela falava
		_resta -= dt
		if _resta <= 0.0: _tw = _novo(); _tw.tween_property(_no, "modulate:a", 0.0, 0.25); _tw.tween_callback(func() -> void: _no.visible = false)
		return
	if _fila.is_empty() or (_tw and _tw.is_running()): return
	var f: Array = _fila.pop_front(); _mostra(f[0], f[1]); _resta = float(f[2]) if float(f[2]) > 0.0 else clampf(1.7 + f[1].length() * 0.058, 2.6, 7.5)
	if Game.auto: _resta = 0.3

func _novo() -> Tween:
	if _tw: _tw.kill()
	return create_tween().set_trans(Tween.TRANS_SINE)

func _mostra(quem: String, texto: String) -> void:
	var f := UiKit.fonte("historia"); var larg := minf(f.get_string_size(texto, HORIZONTAL_ALIGNMENT_LEFT, -1, 26).x + 6, minf(660, size.x * 0.46)); var alt := f.get_multiline_string_size(texto, HORIZONTAL_ALIGNMENT_LEFT, larg, 26).y; var w := larg + 104 + 86; var h := maxf(alt + 44, 88)
	_rosto.texture = Cast.retrato(quem); (_rosto.material as ShaderMaterial).set_shader_parameter("estado", float(Cast.estado(quem))); (_rosto.material as ShaderMaterial).set_shader_parameter("semente", UiKit.semente(quem)); _nome.text = Cast.nome(quem); _nome.add_theme_color_override("font_color", Cast.cor(quem).lightened(0.55)); _nome.position = Vector2(104, 6); _texto.text = texto; _texto.position = Vector2(104, 30); _texto.size = Vector2(larg + 4, alt); _fundo.size = Vector2(w, h); _fundo.position = Vector2.ZERO; _rosto.position = Vector2(-14, h / 2 - 60)
	_larg = w; var o := Game.hud.lugar_da_voz(w); _no.position = o; _no.visible = true; Sound.toca("voz", -8.0, Cast.ficha(quem).get("voz", 1.0)); _tw = _novo().set_parallel(); _tw.tween_property(_no, "modulate:a", 1.0, 0.22); _tw.tween_property(_no, "position:y", o.y, 0.28).from(o.y - 18)
