class_name Inkwell
extends Control
## O tinteiro Azul ao lado da vida, no computador e no controle: a gota cheia espera, e o anel mostra por quanto tempo o pincel ainda está molhado. No celular quem mostra isso é o botão.

var _t := 0.0
func _init() -> void: size = Vector2(60, 60); mouse_filter = Control.MOUSE_FILTER_IGNORE
func _process(dt: float) -> void: visible = "azul" in Game.dados.tinteiros and not Game.toque; _t += dt; if visible: queue_redraw()

func _draw() -> void: gota(self, size / 2.0, 27.0, _t); var f := UiKit.fonte("interface"); draw_circle(Vector2(52, 54), 12, UiKit.TINTA); draw_string(f, Vector2(47, 60), "F", HORIZONTAL_ALIGNMENT_LEFT, -1, 17, UiKit.PAPEL)

static func gota(em: CanvasItem, c: Vector2, r: float, t: float) -> void:
	var k := clampf(Game.molhado / float(Game.ajuste.noite.molhado), 0.0, 1.0); UiKit.bola(em, c, r, Color(UiKit.TINTA, 0.72)); if k > 0.0: em.draw_arc(c, r + 4.0, -PI / 2, -PI / 2 + TAU * k, 40, Color("6cc8ff"), 6.0, true)
	var g := r * (0.66 + (0.05 * sin(t * 7.0) if k > 0.0 else 0.0)); em.draw_texture_rect(UiKit.junta(UiKit.icone("gota")), Rect2(c - Vector2.ONE * g, Vector2.ONE * g * 2), false, Color("7fd2ff") if k > 0.0 else Color("2f7dff"))
