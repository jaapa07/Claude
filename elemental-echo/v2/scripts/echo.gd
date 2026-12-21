# Eco: o herói que ficou parado num selo quando você trocou de herói.
extends Node2D

var hero := 0
var t := 0.0
var spr: Sprite2D

func _ready() -> void:
	spr = Sprite2D.new()
	spr.texture = Sheets.tex("heroes")
	spr.region_enabled = true
	spr.region_rect = Sheets.hero_region(hero, 0, 0)
	spr.scale = Vector2(0.78, 0.78)
	spr.offset = Vector2(0, -62)
	spr.modulate = Color(1, 1, 1, 0.62)
	add_child(spr)

func _process(delta: float) -> void:
	t += delta
	spr.position.y = sin(t * 3.0) * 3.0
	queue_redraw()

func _draw() -> void:
	var c: Color = Game.HERO_COLORS[hero]
	c.a = 0.25
	draw_circle(Vector2(0, -50), 46, c)
	var f := ThemeDB.fallback_font
	draw_string_outline(f, Vector2(-60, -138), "ECO", HORIZONTAL_ALIGNMENT_CENTER, 120, 16, 5, Color("102038"))
	draw_string(f, Vector2(-60, -138), "ECO", HORIZONTAL_ALIGNMENT_CENTER, 120, 16, Game.HERO_COLORS[hero])
