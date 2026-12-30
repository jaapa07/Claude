class_name PagePainting
extends Control
## A pena termina um desenho do livro: a folha cresce, o dedo passa por cima e a luz (Tinta Viva) ou o ouro (Obra-prima) acorda nos traços.
## Dura uns cinco segundos, do papel que sobe até o nome do nível.

const FOLGA := 14.0                             # beira dos mapas de tools/ui/veios.py, em pontos do mapa
const CORES := {2: ["8fe6ff", "ffffff", "4fb4ff"], 3: ["ffd873", "fff3c4", "f0a83a"]}
var margem := Vector4(20, 14, 20, 14)
var dedo := FingerPaint.new()
var _fundo := ColorRect.new()
var _papel := Control.new()
var _luz: TextureRect
var _mat: ShaderMaterial
var _nome: Label
var _antes: Label
var _faixa: Control
var _pingos: Array[Dictionary] = []
var _frente := Control.new()                    # os respingos passam por cima do papel

func _init() -> void:
	UiKit.cheio(self); visible = false; _fundo.color = Color(0.03, 0.035, 0.09, 0.74); UiKit.cheio(_fundo); add_child(_fundo); _papel.mouse_filter = Control.MOUSE_FILTER_IGNORE; add_child(_papel); add_child(UiKit.cheio(_frente)); _frente.draw.connect(_pinta_pingos); add_child(dedo); dedo.visible = false
	dedo.basta = 0.60; dedo.raio = 0.24; dedo.ferramenta = "pena_grande"; dedo.pede = "termine o desenho"; dedo.som = "obra"

func _tween() -> Tween: return create_tween().set_speed_scale(1.0 / maxf(Engine.time_scale, 0.05))
func _espera(seg: float) -> void: await get_tree().create_timer(seg, true, false, true).timeout

## `nivel` é o que a página vai ganhar: 2 ou 3.
func pinta(pagina: String, nivel: int) -> void:
	for c in _papel.get_children(): _papel.remove_child(c); c.queue_free()
	_pingos.clear(); visible = true; mouse_filter = Control.MOUSE_FILTER_STOP; modulate.a = 1.0; var s := size; var e := minf((s.y - margem.y - margem.w) / 700.0, 1.15); var tam := Vector2(660, 664) * e; var ouro := nivel >= 3; var cor := Color(CORES[clampi(nivel, 2, 3)][0])
	_papel.size = tam; _papel.pivot_offset = tam / 2.0; _papel.position = (s - tam) / 2.0; _luz = UiKit.figura(UiKit.tx("respingo.png"), Rect2(tam / 2.0 - Vector2.ONE * tam.x * 0.95, Vector2.ONE * tam.x * 1.9), Color(cor, 0.0)); _papel.add_child(_luz)
	_papel.add_child(UiKit.figura(UiKit.tx("papel_carta.webp"), Rect2(Vector2.ZERO, tam))); var t: Texture2D = load("res://assets/parchment/%s.png" % pagina); var k := minf(tam.x * 0.80 / t.get_width(), tam.y * 0.60 / t.get_height()); var d := t.get_size() * k; var mapa: Texture2D = load("res://assets/ui/veios/%s.png" % pagina); var folga := Vector2(FOLGA, FOLGA) / mapa.get_size(); var q := Rect2(Vector2(tam.x / 2.0, tam.y * 0.40) - d / 2.0, d); var cheio := d / (Vector2.ONE - folga * 2.0); q = Rect2(q.get_center() - cheio / 2.0, cheio)
	var f := UiKit.figura(t, q); _mat = UiKit.shader("ui_pena"); f.material = _mat; _mat.set_shader_parameter("mapa", mapa); _mat.set_shader_parameter("tinta", dedo.tinta); _mat.set_shader_parameter("folga", folga); _mat.set_shader_parameter("nivel", float(nivel)); _papel.add_child(f)
	_nome = UiKit.rotulo(UiKit.titulo_da(pagina), roundi(48 * e), UiKit.TINTA, "titulo"); _nome.position = Vector2(0, tam.y * 0.735); _nome.size.x = tam.x; _nome.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; _papel.add_child(_nome)
	_antes = UiKit.rotulo(Game.nome_do_grau(nivel - 1), roundi(32 * e), UiKit.CINZA, "titulo"); _antes.position = Vector2(0, tam.y * 0.835); _antes.size.x = tam.x; _antes.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; _papel.add_child(_antes)
	_papel.scale = Vector2(0.55, 0.55); _papel.rotation = -0.07; _fundo.modulate.a = 0.0; Sound.toca("papel", -3.0, 0.9); var tw := _tween().set_parallel(); tw.tween_property(_fundo, "modulate:a", 1.0, 0.22); tw.tween_property(_papel, "scale", Vector2.ONE, 0.34).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); tw.tween_property(_papel, "rotation", 0.0, 0.30).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	dedo.margem = margem; dedo.area = Rect2(_papel.position + q.position, q.size); dedo.comeca(CORES[clampi(nivel, 2, 3)], not Game.auto, Game.auto); await dedo.pronto
	# a luz corre pelo resto do desenho e o nome do nível cai em cima do papel
	var tw2 := _tween().set_parallel(); tw2.tween_method(func(v: float) -> void: _mat.set_shader_parameter("tudo", v), 0.0, 1.0, 0.42); tw2.tween_method(func(v: float) -> void: _mat.set_shader_parameter("clarao", v), 0.85, 0.0, 0.55).set_delay(0.30); tw2.tween_property(_luz, "modulate:a", 0.75, 0.30).set_delay(0.18); tw2.tween_property(_papel, "scale", Vector2.ONE * 1.05, 0.12).set_delay(0.34); tw2.tween_property(_papel, "scale", Vector2.ONE, 0.30).set_delay(0.46).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); tw2.tween_property(_antes, "modulate:a", 0.0, 0.2)
	await _espera(0.36); _estoura(_papel.position + q.get_center(), nivel); _poe_faixa(Game.nome_do_grau(nivel), Vector2(tam.x / 2.0, tam.y * 0.872), e, ouro); await _espera(1.35)
	Sound.toca("vira", -4.0, 1.1); var tw3 := _tween().set_parallel(); tw3.tween_property(self, "modulate:a", 0.0, 0.24); tw3.tween_property(_papel, "scale", Vector2(0.35, 0.35), 0.26).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN); tw3.tween_property(_papel, "position:y", _papel.position.y + s.y * 0.20, 0.26); await _espera(0.27); visible = false; mouse_filter = Control.MOUSE_FILTER_IGNORE; dedo.visible = false

func _poe_faixa(nome: String, meio: Vector2, e: float, ouro: bool) -> void:
	var w := UiKit.fonte("titulo").get_string_size(nome, HORIZONTAL_ALIGNMENT_LEFT, -1, roundi(46 * e)).x + 120.0 * e; var h := 78.0 * e; _faixa = Control.new(); _faixa.mouse_filter = Control.MOUSE_FILTER_IGNORE; _faixa.size = Vector2(w, h); _faixa.pivot_offset = _faixa.size / 2.0; _faixa.position = meio - _faixa.size / 2.0; _papel.add_child(_faixa)
	_faixa.add_child(UiKit.figura(UiKit.tx("placa_b.png"), Rect2(0, 0, w, h), Color("b8862a") if ouro else Color("1d47b8"))); var l := UiKit.rotulo(nome, roundi(46 * e), Color("fff3cf") if ouro else UiKit.PAPEL, "titulo"); l.size = Vector2(w * 0.96, h); l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER; _faixa.add_child(l)
	_faixa.scale = Vector2(1.9, 1.9); _faixa.modulate.a = 0.0; _faixa.rotation = -0.05; var tw := _tween().set_parallel(); tw.tween_property(_faixa, "scale", Vector2.ONE, 0.18).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN); tw.tween_property(_faixa, "modulate:a", 1.0, 0.10); tw.tween_callback(func() -> void: Sound.toca("carimbo", -3.0, 0.9)).set_delay(0.16)

func _estoura(p: Vector2, nivel: int) -> void:
	for i in 44: var a := randf() * TAU; var v := randf_range(260.0, 900.0); _pingos.append({"p": p, "v": Vector2(cos(a), sin(a) * 0.8) * v, "r": randf_range(3.0, 11.0), "t": randf_range(-0.05, 0.0), "c": Color(CORES[clampi(nivel, 2, 3)][i % 3])})

func _process(dt: float) -> void:
	if not visible: return
	dt = minf(dt / maxf(Engine.time_scale, 0.05), 0.05); _frente.queue_redraw()
	for i in range(_pingos.size() - 1, -1, -1):
		var g := _pingos[i]; g.t += dt; g.v = (g.v as Vector2) * exp(-dt * 3.2) + Vector2(0, 520.0 * dt); g.p += g.v * dt; if g.t > 0.9: _pingos.remove_at(i)

func _pinta_pingos() -> void: for g in _pingos: _frente.draw_circle(g.p, float(g.r) * (1.0 - smoothstep(0.45, 0.9, float(g.t))), g.c)
