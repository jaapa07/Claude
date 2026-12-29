class_name HeroPanel
extends Control
## Canto do Sakray: rosto dentro do círculo do especial, vida, tinta e as três vagas de invocação.

var vida := BrushBar.new(Vector2(330, 34), Color("a81f1c"), Color("ff6a4a"))
var tinta := BrushBar.new(Vector2(278, 26), Color("173fc4"), Color("4fb4ff"), "barra_fina.png")
var anel := EnsoRing.new(Rect2(-6, -8, 128, 128), Color("6fd0ff"))
var _rosto: TextureRect
var _vagas: Array = []
var _cara := ""
var _cheio := 0.0

func _init() -> void:
	mouse_filter = Control.MOUSE_FILTER_IGNORE; size = Vector2(460, 170); add_child(UiKit.figura(UiKit.tx("botao.png"), Rect2(4, 2, 108, 108), Color("24408f"))); add_child(UiKit.figura(UiKit.tx("botao.png"), Rect2(12, 10, 92, 92), Color("cfe3ff"))); _rosto = UiKit.figura(null, Rect2(4, -4, 108, 108)); add_child(_rosto); add_child(anel)
	vida.position = Vector2(112, 18); add_child(vida); tinta.position = Vector2(118, 58); add_child(tinta); add_child(UiKit.figura(UiKit.icone("coracao"), Rect2(118, 20, 30, 30), UiKit.PAPEL)); add_child(UiKit.figura(UiKit.icone("gota"), Rect2(122, 58, 26, 26), UiKit.PAPEL))
	for i in 3: var v := SummonSlot.new(); v.position = Vector2(126 + i * 62, 92); add_child(v); _vagas.append(v)

func _process(dt: float) -> void:
	var j := Game.jogador
	if j == null: return
	vida.poe(j.vida / maxf(Game.dados.vida_max, 1.0)); tinta.poe(j.tinta.valor / maxf(j.tinta.maximo, 1.0)); anel.valor = j.brilho / 100.0 if Game.dados.especial else 0.0; _cheio = move_toward(_cheio, float(j.brilho >= 100.0), dt * 3.0); anel.pulsa(_cheio); anel.pinta(Color("6fd0ff").lerp(Color("ffe9a8"), _cheio)); vida.size.x = 330.0
	var c := "grito" if j.estado == PlayerController.DANO else ("fechado" if j.estado == PlayerController.VENCIDO else "")
	if c != _cara or _rosto.texture == null: _cara = c; _rosto.texture = Cast.retrato("heroi", c)
	var at: Array = Game.invocacoes.ativos if Game.invocacoes else []
	for v: SummonSlot in _vagas: v.visible = not Game.dados.paginas.is_empty()
	for i in 3: (_vagas[i] as SummonSlot).quem = at[i] if i < at.size() and is_instance_valid(at[i]) else null

class SummonSlot extends Control:
	var quem: SummonAI = null
	var _a := 0.0
	func _init() -> void: size = Vector2(54, 54); mouse_filter = Control.MOUSE_FILTER_IGNORE
	func _process(_dt: float) -> void: queue_redraw()
	func _draw() -> void:
		var c := size / 2.0; var ha := quem != null and is_instance_valid(quem); _a = lerpf(_a, 1.0 if ha else 0.0, 0.2)
		draw_circle(c, 25, Color(UiKit.TINTA, 0.42 + 0.4 * _a)); draw_arc(c, 24, 0, TAU, 40, Color(UiKit.PAPEL, 0.30 if not ha else 0.15), 2.0, true)
		if not ha: return
		var f := UiKit.folha(quem.pagina); draw_circle(c, 21, Color("efe2c4")); draw_texture_rect_region(f.atlas, Rect2(c - Vector2(20, 17), Vector2(40, 34)), Rect2(f.region.position + Vector2(20, 44), Vector2(216, 184))); draw_arc(c, 24, -PI / 2, -PI / 2 + TAU * clampf(quem.resta / maxf(quem.ficha.duracao, 0.1), 0, 1), 40, Color("5cc4ff"), 5.0, true)
