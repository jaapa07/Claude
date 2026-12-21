# Rastro em meia-lua que acompanha o corte.
extends Node2D

var col := Color.WHITE
var a := 0.0          # direção do golpe
var side := 1.0       # sentido da varredura
var r := 104.0
var half := 1.15
var t := 0.0
const DUR := 0.22

func _ready() -> void:
	material = Fx.add_material()

func _process(delta: float) -> void:
	t += delta
	if t >= DUR:
		queue_free()
	queue_redraw()

func _draw() -> void:
	var k: float = 1.0 - pow(1.0 - min(1.0, t / (DUR * 0.65)), 3.0)
	var fade: float = 1.0 - smoothstep(0.45, 1.0, t / DUR)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2(1.0, 0.72))
	var n := 18
	var outer := PackedVector2Array()
	var pts := PackedVector2Array()
	var cols := PackedColorArray()
	for i in n + 1:
		var u := float(i) / n
		var ang := a + side * (-half + 2.0 * half * k * u)
		var w := sin(u * PI * 0.92 + 0.12) * 44.0
		outer.append(Vector2.from_angle(ang) * r)
		pts.append(Vector2.from_angle(ang) * r)
		cols.append(Color(col.r, col.g, col.b, 0.75 * u * fade))
		pts.append(Vector2.from_angle(ang) * (r - w))
		cols.append(Color(col.r, col.g, col.b, 0.0))
	for i in n:
		var j := i * 2
		draw_primitive(PackedVector2Array([pts[j], pts[j + 1], pts[j + 2]]), PackedColorArray([cols[j], cols[j + 1], cols[j + 2]]), PackedVector2Array())
		draw_primitive(PackedVector2Array([pts[j + 1], pts[j + 3], pts[j + 2]]), PackedColorArray([cols[j + 1], cols[j + 3], cols[j + 2]]), PackedVector2Array())
	draw_polyline(outer.slice(n / 3), Color(1, 1, 1, 0.9 * fade), 3.5, true)
