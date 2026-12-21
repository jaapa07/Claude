# Brasa no chão (Rastro de fogo): queima quem pisar.
extends Node2D

var main: Node
var life := 3.0
var t := 0.0

func _process(delta: float) -> void:
	if main.paused_game:
		return
	life -= delta
	t += delta
	if life <= 0:
		queue_free()
		return
	if int(t * 10) % 3 == 0:
		for e in main.player.enemies_near(global_position, 40):
			e.burn_t = max(e.burn_t, 1.5)
	queue_redraw()

func _draw() -> void:
	var a: float = min(1.0, life)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2(1.0, 0.55))
	draw_circle(Vector2.ZERO, 34, Color(1.0, 0.45, 0.15, 0.3 * a))
	draw_circle(Vector2.ZERO, 14 + sin(t * 12) * 2, Color(1.0, 0.85, 0.5, 0.8 * a))
