# Estilhaços do impacto: clarão em estrela + lascas que voam na direção do golpe.
extends Node2D

var col := Color.WHITE
var dirv := Vector2.ZERO
var count := 10
var force := 1.0
var star := true
var t := 0.0
var bits := []
var rot := 0.0
const DUR := 0.42

func _ready() -> void:
	material = Fx.add_material()
	rot = randf() * TAU
	for i in count:
		var ang := randf() * TAU if dirv == Vector2.ZERO else dirv.angle() + randf_range(-0.9, 0.9)
		bits.append({"p": Vector2.ZERO, "v": Vector2.from_angle(ang) * randf_range(140, 430) * force, "s": randf_range(4, 9) * force})

func _process(delta: float) -> void:
	t += delta
	for b in bits:
		b.p += b.v * delta
		b.v = b.v * exp(-delta * 5.0) + Vector2(0, 420) * delta
	if t >= DUR:
		queue_free()
	queue_redraw()

func _draw() -> void:
	var k := t / DUR
	if star and k < 0.36:
		var q := 1.0 - k / 0.4
		var pts := PackedVector2Array()
		for i in 12:
			var r := (62.0 if i % 2 == 0 else 13.0) * force * (0.6 + 0.4 * q)
			if i % 4 == 2:
				r *= 0.6
			pts.append(Vector2.from_angle(rot + i * TAU / 12.0) * r)
		draw_colored_polygon(pts, Color(1, 1, 1, 0.9 * q))
		draw_circle(Vector2.ZERO, 34 * force, Color(col.r, col.g, col.b, 0.5 * q))
	for b in bits:
		var u: Vector2 = b.v.normalized()
		var s: float = b.s * (1.0 - k)
		if s < 0.5 or u == Vector2.ZERO:
			continue
		draw_colored_polygon(PackedVector2Array([b.p + u * s * 2.6, b.p + u.orthogonal() * s * 0.6, b.p - u * s, b.p - u.orthogonal() * s * 0.6]), Color(col.r, col.g, col.b, 1.0 - k * k))
