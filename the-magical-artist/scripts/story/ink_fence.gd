class_name InkFence
extends MeshInstance3D
## Cerca de espinhos de tinta. Cada Uivo que passa por cima se espeta uma vez; depois de três, ela cede.

const DANO := 34.0
var forca := 3
var _im := ImmediateMesh.new()
var _furados: Array = []
var _treme := 0.0
var _pronta := false

func _init() -> void:
	mesh = _im; var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.vertex_color_use_as_albedo = true; mt.cull_mode = BaseMaterial3D.CULL_DISABLED; material_override = mt; cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; extra_cull_margin = 1.0; add_to_group("cerca_de_tinta")

## Um zigue-zague de ponta a ponta: cada bico é um espinho.
static func traco() -> PackedVector2Array: return PackedVector2Array([Vector2(-0.80, -0.30), Vector2(-0.56, 0.36), Vector2(-0.32, -0.28), Vector2(-0.06, 0.40), Vector2(0.20, -0.28), Vector2(0.46, 0.36), Vector2(0.72, -0.30)])

func leva(u: float) -> void:
	_im.clear_surfaces(); if u < 0.04: return
	_im.surface_begin(Mesh.PRIMITIVE_TRIANGLES)
	for i in 9:
		var k := clampf(u * 9.0 - i, 0.0, 1.0); if k <= 0.0: continue
		var o := Vector3(0.16 * (-1.0 if i % 2 else 1.0), 0, -1.35 + i * 0.34); var p := o + Vector3(-o.x * 3.6, (0.95 + 0.18 * sin(i * 2.3)) * k, 0.10 * sin(i * 1.7))
		for f: Array in [[Vector3(0.085, 0, 0), "1c3f9e"], [Vector3(0, 0, 0.085), "4f9dff"]]: for v: Vector3 in [o - f[0], o + f[0], p]: _im.surface_set_color(Color("e6f6ff") if v == p else Color(f[1])); _im.surface_add_vertex(v)
	_im.surface_end(); _pronta = u >= 1.0

func _physics_process(dt: float) -> void:
	_treme = move_toward(_treme, 0.0, dt * 3.0); rotation.z = 0.12 * _treme * sin(_treme * 40.0); if not _pronta or forca <= 0 or Game.combate == null: return
	for e: InkEnemy in Game.combate.inimigos.duplicate():
		if not e.vivo() or e in _furados or absf(e.global_position.x - global_position.x) > 0.7 or absf(e.global_position.z - global_position.z) > 1.7 or e.global_position.y > global_position.y + 1.3: continue
		_furados.append(e); forca -= 1; _treme = 1.0; e.recebe(DANO, Vector3(signf(e.global_position.x - global_position.x), 0.3, 0), 5.0); Sound.toca("em_cheio", -6.0, 1.2); Game.combate.fx.respingo(global_position + Vector3(0, 0.6, 0.2), Vector3.UP, 4.0, 14, InkFx.AZUL, 0.08, 0.5)
	if forca <= 0: some()

func some() -> void: forca = 0; var tw := create_tween(); tw.tween_property(self, "scale:y", 0.02, 0.45).set_delay(0.25); tw.tween_callback(queue_free)
