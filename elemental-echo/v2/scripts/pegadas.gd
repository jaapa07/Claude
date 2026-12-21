# Pegadas que ficam alguns segundos na neve atrás do trio.
extends Node2D

const LIFE := 5.0
var marks := []      # [{p, a, t}]
var last := Vector2.INF
var foot := 1.0

func step(p: Vector2, v: Vector2) -> void:
	if last.distance_to(p) < 26:
		return
	last = p
	foot = -foot
	marks.append({"p": p + v.normalized().orthogonal() * 7.0 * foot, "a": v.angle(), "t": 0.0})
	if marks.size() > 60:
		marks.pop_front()

func _process(delta: float) -> void:
	if marks.is_empty():
		return
	for m in marks:
		m.t += delta
	while marks.size() > 0 and marks[0].t > LIFE:
		marks.pop_front()
	queue_redraw()

func _draw() -> void:
	for m in marks:
		var al: float = 0.34 * (1.0 - m.t / LIFE)
		draw_set_transform(m.p + Vector2(1, 1.5), m.a, Vector2(1.0, 0.55))
		draw_circle(Vector2.ZERO, 7.5, Color(1, 1, 1, al))
		draw_set_transform(m.p, m.a, Vector2(1.0, 0.55))
		draw_circle(Vector2.ZERO, 7, Color(0.30, 0.42, 0.68, al))
