# Projétil de gelo inimigo. Vento desfaz projéteis com golpes e dons.
extends Node2D

var main: Node
var vel := Vector2.ZERO
var dmg := 1
var life := 3.2

func _process(delta: float) -> void:
	if main.paused_game:
		return
	position += vel * delta
	life -= delta
	var ground := position + Vector2(0, 40)
	if life <= 0 or main.level.type_at(ground) == Level.T.ROCK:
		queue_free()
		return
	var p: Player = main.player
	if p.global_position.distance_to(ground) < 30:
		p.hurt(dmg, ground)
		queue_free()
	rotation = vel.angle()
	queue_redraw()

func _draw() -> void:
	draw_circle(Vector2.ZERO, 14, Color(0.6, 0.9, 1.0, 0.25))
	draw_colored_polygon(PackedVector2Array([Vector2(16, 0), Vector2(-8, -7), Vector2(-14, 0), Vector2(-8, 7)]), Color("d8f4ff"))
	draw_polyline(PackedVector2Array([Vector2(16, 0), Vector2(-8, -7), Vector2(-14, 0), Vector2(-8, 7), Vector2(16, 0)]), Color("4fa8e8"), 2)
