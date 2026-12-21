# Anel que se expande no chão (área de golpes e ataques inimigos).
extends Node2D

var r := 100.0
var col := Color.WHITE
var t := 0.0
const DUR := 0.38

func _process(delta: float) -> void:
	t += delta
	if t >= DUR:
		queue_free()
	queue_redraw()

func _draw() -> void:
	var k := t / DUR
	var c := col
	c.a = 0.8 * (1.0 - k)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2(1.0, 0.62))
	draw_arc(Vector2.ZERO, r * (0.55 + 0.45 * k), 0, TAU, 56, c, 6.0 * (1.0 - k) + 1.0)
	c.a *= 0.25
	draw_circle(Vector2.ZERO, r * (0.55 + 0.45 * k), c)
