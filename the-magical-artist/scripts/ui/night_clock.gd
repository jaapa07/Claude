class_name NightClock
extends Control
## A defesa da noite em uma faixa só: a lua anda até o sol, e embaixo fica uma lanterna para cada poste, na ordem em que estão na rua. A luz de cada uma diminui; quando um Olho sopra, ela treme e fica vermelha.

const TAM := Vector2(470, 104)
var aberta := false
var _sol := false                              # no fim desta defesa o dia nasce
var _t := 0.0
var _alarme := 0.0

func _init() -> void: size = TAM; custom_minimum_size = TAM; mouse_filter = Control.MOUSE_FILTER_IGNORE; modulate.a = 0.0; visible = false

func abre(sol: bool) -> void: _sol = sol; aberta = true; visible = true; _alarme = 0.0
func fecha() -> void: aberta = false

func _process(dt: float) -> void:
	dt = minf(dt / maxf(Engine.time_scale, 0.05), 0.05); _t += dt; modulate.a = move_toward(modulate.a, 1.0 if aberta else 0.0, dt * 3.0); visible = modulate.a > 0.0
	if visible: queue_redraw()

func _draw() -> void:
	var n := Game.missoes.noite if Game.missoes else null; if n == null: return
	draw_texture_rect(UiKit.tx("placa.png"), Rect2(-34, -8, TAM.x + 84, TAM.y + 20), false, Color(UiKit.NOITE, 0.86)); var a := Vector2(44, 24); var b := Vector2(TAM.x - 44, 24); var u := clampf(n.t / maxf(n.seg, 1.0), 0.0, 1.0)
	draw_line(a, b, Color(UiKit.PAPEL, 0.28), 4.0, true); draw_line(a, a.lerp(b, u), Color("8fb4ff").lerp(Color("ffd873"), u), 6.0, true)
	draw_circle(b, 13.0 + 1.2 * sin(_t * 3.0), Color("ffc24a") if _sol else Color("8fa6e8")); for i in 8 if _sol else 0: var r := Vector2.from_angle(TAU * i / 8.0 + _t * 0.2); draw_line(b + r * 17.0, b + r * 23.0, Color("ffc24a"), 3.0, true)
	var l := a.lerp(b, u); draw_circle(l, 15.0, UiKit.NOITE); draw_circle(l, 13.0, Color("e9efff")); draw_circle(l + Vector2(5, -3), 10.5, Color("24306a"))
	var k := n.postes.size(); for i in k: _lanterna(Vector2(TAM.x / 2.0 + (i - (k - 1) / 2.0) * 96.0, 74.0), n.postes[i], n.soprada(n.postes[i]))
	if n.escuro > 0.0: var f := UiKit.fonte("titulo"); var s: String = Game.ajuste.noite.acenda; var w := f.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, 40).x; var o := Vector2(TAM.x / 2 - w / 2, -26); draw_string_outline(f, o, s, HORIZONTAL_ALIGNMENT_LEFT, -1, 40, 12, UiKit.NOITE); draw_string(f, o, s, HORIZONTAL_ALIGNMENT_LEFT, -1, 40, Color("ff8a6a").lerp(Color("ffe08a"), 0.5 + 0.5 * sin(_t * 12.0)))

func _lanterna(c: Vector2, l: Node3D, perigo: bool) -> void:
	if not is_instance_valid(l): return
	var acesa: bool = l.estado == "acesa"; var g := clampf(float(l.carga), 0.0, 1.0) if acesa else 0.0; if perigo: c.x += 2.5 * sin(_t * 46.0)
	if acesa: draw_circle(c, 23.0 + 9.0 * g, Color(1.0, 0.74, 0.30, 0.10 + 0.22 * g))
	var cor := Color("ff6a4a") if perigo else Color("ffc65a") if acesa else Color("5b6192"); var r := Rect2(c - Vector2(13, 16), Vector2(26, 32)); draw_rect(r.grow(3.5), UiKit.TINTA); draw_rect(r, Color("26305e"))
	if acesa: draw_rect(Rect2(r.position + Vector2(0, r.size.y * (1.0 - g)), Vector2(r.size.x, r.size.y * g)), cor)
	draw_rect(r, cor, false, 2.6); draw_line(c + Vector2(-17, -18), c + Vector2(17, -18), cor, 4.0, true); draw_line(c + Vector2(-11, 18), c + Vector2(11, 18), cor, 4.0, true)
	if l.estado == "quebrada": draw_polyline(PackedVector2Array([c + Vector2(-9, -15), c + Vector2(3, -4), c + Vector2(-4, 4), c + Vector2(8, 15)]), Color("9db6ff"), 3.5, true)
