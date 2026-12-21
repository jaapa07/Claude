# Iara, a vigia da aldeia (modelo 3D renderizado em tools/make_pecas.py). Fala quando o trio chega perto.
extends Node2D

var label := "Iara"
var lines: Array = []
var t := 0.0
var talked := false
var spr: Sprite2D

func _ready() -> void:
	var sh := Sprite2D.new()
	sh.texture = Sheets.atlas("pecas", 0)
	sh.offset = Sheets.base_offset("pecas")
	sh.scale = Vector2(0.54, 0.54 * 0.42)
	sh.skew = 0.95
	sh.modulate = Color(0.10, 0.16, 0.38, 0.30)
	sh.z_index = -6
	add_child(sh)
	spr = Sprite2D.new()
	spr.texture = sh.texture
	spr.offset = sh.offset
	spr.show_behind_parent = true
	add_child(spr)

func _process(delta: float) -> void:
	t += delta
	var b := sin(t * 2.0) * 0.012
	spr.scale = Vector2(0.54 * (1.0 - b), 0.54 * (1.0 + b))
	queue_redraw()

func _draw() -> void:
	var y := -20.0 + sin(t * 2.0) * 1.2
	var f := ThemeDB.fallback_font
	draw_string_outline(f, Vector2(-60, y - 92), label, HORIZONTAL_ALIGNMENT_CENTER, 120, 15, 5, Color("102038"))
	draw_string(f, Vector2(-60, y - 92), label, HORIZONTAL_ALIGNMENT_CENTER, 120, 15, Color("ffe9a8"))
	if not talked:
		draw_string_outline(f, Vector2(-30, y - 112), "!", HORIZONTAL_ALIGNMENT_CENTER, 60, 24, 6, Color("102038"))
		draw_string(f, Vector2(-30, y - 112), "!", HORIZONTAL_ALIGNMENT_CENTER, 60, 24, Color("ffdf78"))
