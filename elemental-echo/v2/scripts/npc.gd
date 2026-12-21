# Iara, a vigia da aldeia (desenhada como na v1). Fala quando o trio chega perto.
extends Node2D

var label := "Iara"
var lines: Array = []
var t := 0.0
var talked := false

func _process(delta: float) -> void:
	t += delta
	queue_redraw()

func _draw() -> void:
	var y := sin(t * 2.0) * 1.2
	draw_set_transform(Vector2.ZERO, 0.0, Vector2(1.0, 0.4))
	draw_circle(Vector2.ZERO, 24, Color(0, 0, 0, 0.26))
	draw_set_transform(Vector2.ZERO)
	draw_colored_polygon(PackedVector2Array([Vector2(-20, y), Vector2(20, y), Vector2(12, y - 46), Vector2(-12, y - 46)]), Color("3a4f7a"))
	draw_colored_polygon(PackedVector2Array([Vector2(-20, y), Vector2(20, y), Vector2(17, y - 7), Vector2(-17, y - 7)]), Color("d9eefa"))
	draw_circle(Vector2(0, y - 56), 14, Color("f2c9a0"))
	draw_colored_polygon(PackedVector2Array([Vector2(-17, y - 52), Vector2(-11, y - 63), Vector2(0, y - 78), Vector2(11, y - 63), Vector2(17, y - 52)]), Color("2c3d63"))
	draw_circle(Vector2(27, y - 30), 16, Color(1, 0.82, 0.48, 0.35))
	draw_circle(Vector2(27, y - 30), 6, Color("ffe9a8"))
	draw_line(Vector2(14, y - 34), Vector2(27, y - 38), Color("3a2b20"), 2)
	var f := ThemeDB.fallback_font
	draw_string_outline(f, Vector2(-60, y - 92), label, HORIZONTAL_ALIGNMENT_CENTER, 120, 15, 5, Color("102038"))
	draw_string(f, Vector2(-60, y - 92), label, HORIZONTAL_ALIGNMENT_CENTER, 120, 15, Color("ffe9a8"))
	if not talked:
		draw_string_outline(f, Vector2(-30, y - 112), "!", HORIZONTAL_ALIGNMENT_CENTER, 60, 24, 6, Color("102038"))
		draw_string(f, Vector2(-30, y - 112), "!", HORIZONTAL_ALIGNMENT_CENTER, 60, 24, Color("ffdf78"))
