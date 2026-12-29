class_name LooseSheet
extends Node3D
## Uma folha do caderno dela, solta no ar: gira devagar e brilha um pouco, para ser vista de longe.

var _papel: MeshInstance3D
var _luz: MeshInstance3D
var _t := randf() * 5.0

func _ready() -> void:
	_papel = StoryScene.quadro(UiKit.tx("papel_nota.webp"), Vector2(0.50, 0.66)); add_child(_papel)
	var g := GradientTexture2D.new(); var c := Gradient.new(); c.set_color(0, Color(0.55, 0.80, 1.0, 0.55)); c.set_color(1, Color(0.45, 0.75, 1.0, 0.0)); g.gradient = c; g.fill = GradientTexture2D.FILL_RADIAL; g.fill_from = Vector2(0.5, 0.5); g.fill_to = Vector2(1.0, 0.5); g.width = 64; g.height = 64
	_luz = StoryScene.quadro(g, Vector2(2.1, 2.1)); var m := _luz.material_override as StandardMaterial3D; m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD; m.billboard_mode = BaseMaterial3D.BILLBOARD_ENABLED; add_child(_luz)

func _process(dt: float) -> void:
	_t += dt; _papel.position.y = 0.09 * sin(_t * 1.6); _papel.rotation = Vector3(0.16 * sin(_t * 1.1), 0.75 * sin(_t * 0.7), 0.20 * sin(_t * 0.9)); _luz.scale = Vector3.ONE * (1.0 + 0.10 * sin(_t * 2.3)); _luz.position = Vector3(0, _papel.position.y, -0.12)
