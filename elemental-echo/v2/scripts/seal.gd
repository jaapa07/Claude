# Selo no chão: fica ativo enquanto o herói da mesma cor (ou o eco dele) estiver em cima.
extends Node2D

var hero := 0
var active := false
var door: Dictionary = {}
var t := 0.0
var glow_spr: Sprite2D

func _ready() -> void:
	var s := Sprite2D.new()
	s.texture = Sheets.atlas("pecas", 11 + hero)
	s.scale = Vector2(0.5, 0.5)
	s.offset = Vector2(0, -62)
	s.show_behind_parent = true
	add_child(s)
	glow_spr = Fx.light(Game.HERO_COLORS[hero], 80)
	add_child(glow_spr)

func _process(delta: float) -> void:
	t += delta
	var want := 0.85 if active else 0.22 + 0.10 * sin(t * 3.0)
	glow_spr.modulate.a = lerpf(glow_spr.modulate.a, want, min(1.0, delta * 6.0))
	queue_redraw()

func _draw() -> void:
	var c: Color = Game.HERO_COLORS[hero]
	draw_set_transform(Vector2.ZERO, 0.0, Vector2(1.0, 0.55))
	draw_arc(Vector2.ZERO, 62, t, t + TAU * (1.0 if active else 0.3), 40, Color(c.r, c.g, c.b, 0.9 if active else 0.6), 4)
	draw_set_transform(Vector2.ZERO)
	if not active:
		var f := ThemeDB.fallback_font
		draw_string_outline(f, Vector2(-80, -34), Game.HERO_NAMES[hero], HORIZONTAL_ALIGNMENT_CENTER, 160, 15, 5, Color("102038"))
		draw_string(f, Vector2(-80, -34), Game.HERO_NAMES[hero], HORIZONTAL_ALIGNMENT_CENTER, 160, 15, c)
