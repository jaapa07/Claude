class_name FlyingDrawing
extends MeshInstance3D
## O desenho que sai da página: voa plano, com fitas de tinta atrás, e vira de lado quando ganha volume.

var mat := WorldLevel.shader("desenho")
var tam := Vector2.ONE
var _fitas: Array[InkTrail] = []
var _u := -1.0
var _seg := 0.45
var _de := Vector3.ZERO
var _ate: Callable
var _arco := Vector3.ZERO
var _ini := 0.2
var fim_esc := 1.0                            # tamanho na chegada

func _init(nome: String, altura := 1.6) -> void:
	var tx: Texture2D = load("res://assets/parchment/%s.png" % nome); tam = Vector2(altura * tx.get_width() / float(tx.get_height()), altura)
	var q := QuadMesh.new(); q.size = tam; q.subdivide_width = 6; q.subdivide_depth = 6; mesh = q; material_override = mat; mat.set_shader_parameter("desenho", tx); cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; top_level = true

## Voa de um ponto a outro (o destino pode se mexer). Termina na chegada.
func voa(de: Vector3, ate: Callable, seg := 0.45, arco := Vector3(0, 0.9, 0.3), ini := 0.18) -> void:
	_de = de; _ate = ate; _seg = seg; _arco = arco; _ini = ini; _u = 0.0
	for i in 3: var f := InkTrail.new().estilo("tinta" if i != 1 else "luz"); f.vida = 0.36; f.max_pontos = 50; get_parent().add_child(f); _fitas.append(f)
	_poe(0.0); await get_tree().create_timer(seg, false).timeout

## Vira de perfil e some enquanto o volume aparece no lugar.
func vira_volume(seg := 0.22) -> void:
	var tw := create_tween().set_parallel(); tw.tween_method(func(v: float) -> void: mat.set_shader_parameter("acende", v), 0.6, 1.8, seg * 0.6)
	tw.tween_property(self, "scale:x", 0.02, seg).set_ease(Tween.EASE_IN).set_trans(Tween.TRANS_QUAD); tw.tween_method(func(v: float) -> void: mat.set_shader_parameter("some", v), 0.0, 1.0, seg).set_delay(seg * 0.5); tw.chain().tween_callback(fim)

func fim() -> void:
	for f in _fitas:
		if is_instance_valid(f): f.some(0.3); get_tree().create_timer(0.5, false).timeout.connect(f.queue_free)
	_fitas.clear(); queue_free()

func _poe(u: float) -> void:
	var fim_: Vector3 = _ate.call(); var e := u * u * (3.0 - 2.0 * u); var meio := _de.lerp(fim_, 0.45) + _arco * 2.0; var p := _de.lerp(meio, e).lerp(meio.lerp(fim_, e), e); global_position = p
	scale = Vector3.ONE * lerpf(_ini, fim_esc, e); rotation = Vector3(-0.9 * (1.0 - e), 0.25 * sin(e * 6.0), 0.35 * sin(e * PI)); mat.set_shader_parameter("acende", 0.75 - 0.6 * e); mat.set_shader_parameter("ondula", 0.045 * minf(tam.x, tam.y) * (1.0 - e * 0.7))
	for i in _fitas.size(): var a := e * 9.0 + i * TAU / 3.0; _fitas[i].ponto(p + Vector3(cos(a) * tam.x * 0.45, sin(a) * tam.y * 0.45, 0.05 * sin(a)) * scale.y, minf(0.075 * tam.y, 0.15) * sin(PI * clampf(u * 0.92 + 0.06, 0, 1)), 1.0)

func _process(dt: float) -> void:
	if _u < 0.0 or _u >= 1.0: return
	_u = minf(_u + dt / _seg, 1.0); _poe(_u)
