class_name SeaTurtle
extends Node3D
## Tartaruga de tinta presa em nanquim (o mar de baixo). Cada golpe corta uma fita; solta, ela vai embora nadando para a luz.

var livre := false
var vai := Vector3.ZERO
var _nad: Array[Node3D] = []
var _fitas: Array[MeshInstance3D] = []
var _corpo := Node3D.new()
var _t := 0.0
var _treme := 0.0

func _ready() -> void:
	add_child(_corpo); var casco := InkMaterials.vivo(load("res://assets/environments/veios.png"), 2.2, Color("5cc8ff")); var pele := InkMaterials.vivo(load("res://assets/environments/veios.png"), 2.0, Color("5cc8ff"))
	for k: String in InkEnemy.AMIGO: casco.set_shader_parameter(k, InkEnemy.AMIGO[k]); pele.set_shader_parameter(k, InkEnemy.AMIGO[k])
	casco.set_shader_parameter("energia", 1.3); pele.set_shader_parameter("usa_tex", 0.0); pele.set_shader_parameter("fundo", Color("12688f")); pele.set_shader_parameter("plano", Color("2aa6c8"))
	_bola(Vector3.ZERO, Vector3(1.25, 0.62, 0.95), casco); _bola(Vector3(0, -0.14, 0), Vector3(1.15, 0.36, 0.86), pele); _bola(Vector3(1.42, 0.12, 0), Vector3(0.42, 0.30, 0.28), pele); _bola(Vector3(1.05, 0.02, 0), Vector3(0.36, 0.2, 0.2), pele); _bola(Vector3(-1.24, -0.12, 0), Vector3(0.16, 0.05, 0.05), pele)
	for s: float in [-1.0, 1.0]: _bola(Vector3(1.60, 0.20, 0.20 * s), Vector3.ONE * 0.065, _olho())
	for q: Array in [[0.72, 0.62, 1.05], [0.72, -0.62, 1.05], [-0.80, 0.55, 0.6], [-0.80, -0.55, 0.6]]: var n := Node3D.new(); n.position = Vector3(q[0], -0.12, q[1]); _corpo.add_child(n); var b := _bola(Vector3(-0.28, 0, signf(q[1]) * 0.55 * q[2]), Vector3(0.30, 0.07, 0.78) * float(q[2]), pele); _corpo.remove_child(b); n.add_child(b); b.rotation.y = signf(q[1]) * 0.5; _nad.append(n)
	var nanquim := InkMaterials.vivo(load("res://assets/environments/veios.png"), 2.2, Color("b45cff")); for k: String in InkEnemy.HOSTIL: nanquim.set_shader_parameter(k, InkEnemy.HOSTIL[k])
	for i in 3: var f := MeshInstance3D.new(); var t := TorusMesh.new(); t.inner_radius = 0.96; t.outer_radius = 1.16; t.rings = 26; t.ring_segments = 6; f.mesh = t; f.material_override = nanquim; f.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; f.rotation = Vector3(0.25 * (i - 1), 0, PI * 0.5 + 0.34 * (i - 1)); f.scale = Vector3(0.78, 1.5, 1.05); f.position = Vector3(0.62 * (1 - i), 0, 0); _corpo.add_child(f); _fitas.append(f)
	rotation = Vector3(0.72, -0.30, 0.0)

func _olho() -> Material: var m := StandardMaterial3D.new(); m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; m.albedo_color = Color("f2fbff"); return m
func _bola(p: Vector3, e: Vector3, mt: Material) -> MeshInstance3D: var n := MeshInstance3D.new(); var s := SphereMesh.new(); s.radius = 1.0; s.height = 2.0; s.radial_segments = 16; s.rings = 8; n.mesh = s; n.scale = e; n.position = p; n.material_override = mt; n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _corpo.add_child(n); return n

func corta() -> void: _treme = 1.0; if not _fitas.is_empty(): var f: MeshInstance3D = _fitas.pop_back(); var tw := create_tween(); tw.tween_property(f, "scale", f.scale * 1.7, 0.16); tw.tween_callback(f.queue_free)
func solta() -> void: livre = true; create_tween().set_trans(Tween.TRANS_SINE).tween_property(self, "vai", Vector3(2.3, 1.0, -0.35), 1.6)
func _process(dt: float) -> void:
	_t += dt; _treme = move_toward(_treme, 0.0, dt * 2.0); var v := 3.2 if livre else 7.0; var g := 0.65 if livre else 0.16; _corpo.position.y = 0.08 * sin(_t * 1.5); _corpo.rotation.z = 0.10 * sin(_t * 1.3) + _treme * 0.16 * sin(_t * 40.0) + (0.25 if livre else 0.0)
	for i in _nad.size(): _nad[i].rotation.x = g * sin(_t * v - 0.9 * (i / 2)) * (1.0 if i % 2 == 0 else -1.0)
