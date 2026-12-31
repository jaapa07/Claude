class_name RainSheet
extends Node3D
## A chuva da lembrança: dois panos de riscos, um atrás e um na frente, que andam com a câmera. `abrigo` abre um seco embaixo do guarda-chuva.

const TAM := Vector2(26.0, 9.0)
var forca := 0.0
var abrigo: Node3D
var _m: Array[ShaderMaterial] = []
var _tw: Tween
var _solto := false

func _ready() -> void:
	for z: float in [-3.4, 1.8]:
		var q := QuadMesh.new(); q.size = TAM; var mt := ShaderMaterial.new(); mt.shader = load("res://assets/shaders/chuva_tinta.gdshader"); mt.set_shader_parameter("tam", TAM); mt.set_shader_parameter("passo", 0.24 if z < 0.0 else 0.50); mt.set_shader_parameter("tinta", Color("16244e")); mt.set_shader_parameter("luz", Color("9fc4f4")); mt.render_priority = 2
		var o := MeshInstance3D.new(); o.mesh = q; o.material_override = mt; o.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(o); o.position = Vector3(0, TAM.y / 2.0, z); _m.append(mt)
	_poe()

func chove(v: float, seg := 1.2) -> void:
	if _tw: _tw.kill()
	_tw = create_tween(); _tw.tween_property(self, "forca", v, seg)
func para(seg := 1.5) -> void: chove(0.0, seg); _tw.tween_callback(queue_free)

func _poe() -> void:
	var j := Game.jogador; var x := j.global_position.x; if Game.cam and Game.cam.cam: x = Game.cam.cam.global_position.x
	var y := Game.nivel.altura(x); global_position = Vector3(x, y, 0); var c := x - TAM.x / 2.0; var a := abrigo if is_instance_valid(abrigo) else null
	for m in _m: m.set_shader_parameter("desl", c); m.set_shader_parameter("forca", forca); m.set_shader_parameter("abrigo", Vector4(a.global_position.x, a.global_position.y + 2.35 * a.scale.x - y, InkUmbrella.RAIO * a.scale.x, 1.0) if a else Vector4.ZERO)
func _process(_dt: float) -> void: _poe()
