class_name AlmostCard
extends Control
## Quase lá: enquanto a tinta cobre a tela de quem caiu, o desenho do monstro aparece pintado só até onde o Sakray chegou.
## O número é sempre o verdadeiro. O cartão ainda fica um instante por cima do jogo que já recomeçou; qualquer botão adianta a volta.

const TAM := Vector2(880, 260)
var pulou := false
var _ouve := false
var _t := 0.0
var _c := Control.new()
var _papel: TextureRect
var _lapis := TextureRect.new()
var _janela := Control.new()
var _tinta := TextureRect.new()
var _titulo: Label
var _sub: Label
var _barra := BrushBar.new(Vector2(560, 46), Color("1d47b8"), Color("58c8ff"))
var _tw: Tween
var _art := Rect2()

func _init() -> void:
	UiKit.cheio(self); mouse_filter = Control.MOUSE_FILTER_IGNORE; visible = false; add_child(_c); _c.size = TAM; _c.mouse_filter = Control.MOUSE_FILTER_IGNORE; _papel = UiKit.figura(UiKit.tx("papel_carta.webp"), Rect2(0, 0, 250, 256)); _papel.pivot_offset = Vector2(125, 128); _papel.rotation = deg_to_rad(-3.0); _c.add_child(_papel)
	_janela.clip_contents = true; _janela.mouse_filter = Control.MOUSE_FILTER_IGNORE
	for f: TextureRect in [_lapis, _tinta]: f.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; f.stretch_mode = TextureRect.STRETCH_SCALE; f.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_lapis.modulate = Color(UiKit.TINTA, 0.20); _papel.add_child(_lapis); _papel.add_child(_janela); _janela.add_child(_tinta)
	var placa := UiKit.figura(UiKit.tx("placa.png"), Rect2(226, 2, 700, 262), Color(UiKit.TINTA, 0.80)); _c.add_child(placa); _c.move_child(placa, 0)                              # sobre o fundo de tinta ela some; sobre o jogo, segura a leitura
	_titulo = UiKit.rotulo("", 66, UiKit.PAPEL, "titulo", 10); _titulo.position = Vector2(296, 34); _c.add_child(_titulo); _c.add_child(UiKit.figura(UiKit.tx("barra.png"), Rect2(300, 132, 560, 46), Color(UiKit.PAPEL, 0.15))); _barra.position = Vector2(300, 132); _c.add_child(_barra); _sub = UiKit.rotulo("", 30, UiKit.CLARO, "interface", 8); _sub.position = Vector2(300, 196); _c.add_child(_sub)

## Ele acabou de cair: daqui a pouco, qualquer botão adianta.
func comeca() -> void: pulou = false; _ouve = true; _t = 0.0

func _input(e: InputEvent) -> void:
	if not _ouve or pulou or _t < float(Game.ajuste.volta.surdo): return                      # quem ainda está batendo no botão não pula sem querer
	if (e is InputEventScreenTouch or e is InputEventMouseButton or e is InputEventKey or e is InputEventJoypadButton) and e.is_pressed() and not e.is_echo(): pulou = true; get_viewport().set_input_as_handled()

## `feito`: de 0 a 1, o quanto da luta ele venceu. `antes`: a melhor marca até aqui (0 = é a primeira vez). `conta`: quantos venceu e quantos eram, nas lutas em bando.
func mostra(desenho: String, feito: float, antes: float, conta := Vector2i.ZERO) -> void:
	var t: Texture2D = load("res://assets/parchment/%s.png" % desenho) if ResourceLoader.exists("res://assets/parchment/%s.png" % desenho) else UiKit.icone("gota"); var k := minf(196.0 / t.get_width(), 190.0 / t.get_height()); var s := t.get_size() * k; _art = Rect2(Vector2(125, 126) - s / 2, s)
	_lapis.texture = t; _lapis.position = _art.position; _lapis.size = s; _tinta.texture = t; _tinta.size = s; _titulo.text = frase(feito, conta); _sub.text = frase_da_marca(feito, antes, conta); _sub.add_theme_color_override("font_color", Color("ffd873") if antes > 0.0 and feito > antes else UiKit.CLARO)
	_barra.poe(0.0, true); _barra.marca = antes; _barra.poe(feito); _enche(0.0); _c.position = (size - TAM) / 2.0; _c.pivot_offset = Vector2(TAM.x / 2.0, 0); _c.scale = Vector2.ONE; _c.modulate.a = 1.0; visible = true; if _tw: _tw.kill()
	_tw = create_tween().set_pause_mode(Tween.TWEEN_PAUSE_PROCESS).set_speed_scale(1.0 / maxf(Engine.time_scale, 0.05)).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT); _tw.tween_method(_enche, 0.0, feito, 0.34); Sound.toca("pincelada", -3.0, 1.1); if antes > 0.0 and feito > antes: _tw.tween_callback(func() -> void: Sound.toca("nota_alta", -8.0, 1.26))

func _enche(v: float) -> void: var h := _art.size.y * v; _janela.position = _art.position + Vector2(0, _art.size.y - h); _janela.size = Vector2(_art.size.x, h); _tinta.position = Vector2(0, h - _art.size.y)

## A conta nunca é arredondada a favor: enquanto sobrar um fio de vida, falta pelo menos 1%.
static func falta(feito: float) -> int: return clampi(ceili((1.0 - feito) * 100.0 - 0.0001), 1, 100)
static func frase(feito: float, conta := Vector2i.ZERO) -> String:
	if feito < 0.005: return "De novo!"                                                   # nada a contar: a barra vazia já diz
	if conta.y > 0: var n := conta.y - conta.x; return "Faltava só 1!" if n <= 1 else "Faltavam só 2" if n == 2 and conta.y > 3 else "Faltavam %d de %d" % [n, conta.y]
	var f := falta(feito); return "Faltava só %d%%" % f if f <= 15 else "Faltavam %d%%" % f
static func frase_da_marca(feito: float, antes: float, conta := Vector2i.ZERO) -> String:
	if antes <= 0.0: return "Qualquer botão: de novo"
	var a := "%d%%" % falta(antes) if conta.y == 0 else str(maxi(roundi((1.0 - antes) * conta.y), 1)); return "A sua melhor marca! Antes faltavam " + a if feito > antes + 0.004 else "Melhor marca: faltavam " + a

## O jogo já voltou: o cartão sobe e some por cima dele.
func some(seg: float) -> void:
	_ouve = false; if not visible: return
	if _tw: _tw.kill()
	_tw = create_tween().set_parallel(); _tw.tween_property(_c, "position:y", 132.0, 0.42).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN_OUT); _tw.tween_property(_c, "scale", Vector2.ONE * 0.66, 0.42).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN_OUT); _tw.tween_property(_c, "modulate:a", 0.0, 0.35).set_delay(maxf(seg - 0.35, 0.05)); _tw.chain().tween_callback(func() -> void: visible = false)

func _process(dt: float) -> void: _t += dt / maxf(Engine.time_scale, 0.05)
