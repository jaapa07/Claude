class_name BrushWords
extends Control
## Palavras pintadas que saltam do lugar onde algo aconteceu: "perfeita!", "aparou!".

var _vivas: Array = []                         # {no, t, dur, onde, tam}

func _init() -> void: UiKit.cheio(self)

func diz(texto: String, onde: Vector3, cor := Color("6fe0ff"), tam := 50, dur := 0.75) -> void:
	for d: Dictionary in _vivas.duplicate(): if d.no.text == texto and d.t < 0.25: return               # a mesma palavra não empilha
	var l := UiKit.rotulo(texto, tam, cor, "titulo", 14); add_child(l); l.size = Vector2(420, tam * 1.5); l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; l.pivot_offset = l.size / 2.0; l.rotation = randf_range(-0.10, -0.03); _vivas.append({"no": l, "t": 0.0, "dur": dur, "onde": onde})
	if _vivas.size() > 5: _vivas[0].no.queue_free(); _vivas.remove_at(0)

func limpa() -> void:
	for d: Dictionary in _vivas: d.no.queue_free()
	_vivas.clear()

func _process(dt: float) -> void:
	dt = minf(dt / maxf(Engine.time_scale, 0.05), 0.05); var cam := get_viewport().get_camera_3d()
	for i in range(_vivas.size() - 1, -1, -1):
		var d: Dictionary = _vivas[i]; d.t += dt; var u: float = d.t / d.dur; var l: Label = d.no
		if u >= 1.0 or cam == null: l.queue_free(); _vivas.remove_at(i); continue
		var p := cam.unproject_position(d.onde); var e := 1.0 - pow(1.0 - minf(u * 5.0, 1.0), 3.0); l.scale = Vector2.ONE * (0.5 + 0.62 * e - 0.12 * smoothstep(0.2, 0.4, u)); l.modulate.a = minf(u * 12.0, 1.0) * (1.0 - smoothstep(0.65, 1.0, u)); l.position = (p - l.size / 2.0 - Vector2(0, 26.0 + 34.0 * u)).clamp(Vector2(-60, 128 if p.x > size.x - 640.0 else 4), size - Vector2(l.size.x - 60, l.size.y))
