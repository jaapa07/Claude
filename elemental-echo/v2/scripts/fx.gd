# Recursos visuais compartilhados: brilho aditivo e luz radial.
class_name Fx
extends RefCounted

static var _add: CanvasItemMaterial
static var _sway := {}

static func add_material() -> CanvasItemMaterial:
	if _add == null:
		_add = CanvasItemMaterial.new()
		_add.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	return _add

static func sway(force: float) -> ShaderMaterial:
	if not _sway.has(force):
		var m := ShaderMaterial.new()
		m.shader = load("res://shaders/balanco.gdshader")
		m.set_shader_parameter("force", force)
		_sway[force] = m
	return _sway[force]

static func light(col: Color, r: float) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = load("res://assets/terreno/luz.webp")
	s.scale = Vector2(r, r) / 64.0
	s.modulate = col
	s.material = add_material()
	return s
