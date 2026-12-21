# Selo no chão: fica ativo enquanto o herói da mesma cor (ou o eco dele) estiver em cima.
extends Node2D

var hero := 0
var active := false
var door: Dictionary = {}
var t := 0.0

func _process(delta: float) -> void:
	t += delta
	queue_redraw()

func _draw() -> void:
	var c: Color = Game.HERO_COLORS[hero]
	draw_set_transform(Vector2.ZERO, 0.0, Vector2(1.0, 0.55))
	var glow := c
	glow.a = 0.55 if active else 0.18 + 0.08 * sin(t * 3.0)
	draw_circle(Vector2.ZERO, 44, glow)
	draw_arc(Vector2.ZERO, 44, 0, TAU, 40, c, 4)
	draw_arc(Vector2.ZERO, 30, t, t + TAU * 0.75, 30, Color(1, 1, 1, 0.7), 3)
	draw_set_transform(Vector2.ZERO)
	if not active:
		var f := ThemeDB.fallback_font
		draw_string_outline(f, Vector2(-80, -34), Game.HERO_NAMES[hero], HORIZONTAL_ALIGNMENT_CENTER, 160, 15, 5, Color("102038"))
		draw_string(f, Vector2(-80, -34), Game.HERO_NAMES[hero], HORIZONTAL_ALIGNMENT_CENTER, 160, 15, c)
