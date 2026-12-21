# Efeito animado da folha poderes.webp (12 quadros).
extends Sprite2D

var hero := 0
var act := 0
var dur := 0.4
var t := 0.0

func _ready() -> void:
	texture = Sheets.tex("poderes")
	region_enabled = true
	region_rect = Sheets.power_region(hero, act, 0)
	modulate.a = 0.85

func _process(delta: float) -> void:
	t += delta
	if t >= dur:
		queue_free()
		return
	region_rect = Sheets.power_region(hero, act, int(t / dur * 12.0))
