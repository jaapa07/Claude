# Texto que sobe e some (nomes de golpes, dano crítico, avisos).
extends Node2D

var text := ""
var col := Color.WHITE
var t := 0.0
var size := 22

func _process(delta: float) -> void:
	t += delta
	position.y -= delta * 40.0
	if t > 0.9:
		queue_free()
	queue_redraw()

func _draw() -> void:
	var f := ThemeDB.fallback_font
	var c := col
	c.a = 1.0 - max(0.0, t - 0.5) / 0.4
	var o := Color(0.06, 0.12, 0.22, c.a)
	var z := 1.0 + 0.55 * exp(-t * 16.0) - 0.75 * exp(-t * 45.0)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2(z, z))
	draw_string_outline(f, Vector2(-200, 0), text, HORIZONTAL_ALIGNMENT_CENTER, 400, size, 7, o)
	draw_string(f, Vector2(-200, 0), text, HORIZONTAL_ALIGNMENT_CENTER, 400, size, c)
