# Luz que treme de leve (lampiões, janelas, fogueira).
extends Sprite2D

var amount := 0.12
var seed_t := randf() * 50.0
var base := 1.0

func _ready() -> void:
	base = modulate.a

func _process(delta: float) -> void:
	seed_t += delta
	modulate.a = base * (1.0 - amount + amount * (0.6 * sin(seed_t * 7.0) + 0.4 * sin(seed_t * 17.3)))
