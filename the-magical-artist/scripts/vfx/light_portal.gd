class_name LightPortal
extends MeshInstance3D
## Portal de luz: abre no ar como o anel de tinta e deixa passar uma arma, um escudo ou uma criatura. A face é o +Z local.

var raio := 1.0
var aberto := 0.0
var _alvo := 0.0
var _vel := 3.0
var _pulso := 0.0
var _clarao: MeshInstance3D
var _t := 0.0
var _some_no_fim := false

func _init(r := 1.0) -> void:
	raio = r; var q := QuadMesh.new(); q.size = Vector2.ONE * 2.0 * r; mesh = q; cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; var m := BookBody._mat("res://assets/shaders/portal.gdshader"); m.set_shader_parameter("selo", preload("res://assets/vfx/selo.png")); m.set_shader_parameter("gira", randf() * TAU); m.set_shader_parameter("abre", 0.0); material_override = m
	_clarao = MeshInstance3D.new(); _clarao.mesh = QuadMesh.new(); (_clarao.mesh as QuadMesh).size = Vector2.ONE * 3.0 * r; _clarao.material_override = BookBody._mat("res://assets/shaders/clarao.gdshader"); _clarao.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(_clarao); _clarao.material_override.set_shader_parameter("forca", 0.0)

func abre(seg := 0.35) -> LightPortal: _alvo = 1.0; _vel = 1.0 / seg; return self

## Fecha em espiral e se apaga.
func fecha(seg := 0.3) -> void: _alvo = 0.0; _vel = 1.0 / seg; _some_no_fim = true

func pulsa(v := 1.0) -> void: _pulso = v

## Vira a face para uma direção.
func aponta(d: Vector3) -> LightPortal: basis = Basis.looking_at(-d.normalized(), Vector3.UP if absf(d.normalized().y) < 0.98 else Vector3.RIGHT); return self

## Plano da passagem, no formato dos shaders (normal, distância).
func plano() -> Vector4: var n := global_basis.z.normalized(); return Vector4(n.x, n.y, n.z, n.dot(global_position))

func _process(dt: float) -> void:
	_t += dt; aberto = move_toward(aberto, _alvo, dt * _vel); _pulso = move_toward(_pulso, 0.0, dt * 3.2); var m := material_override as ShaderMaterial; m.set_shader_parameter("abre", aberto); m.set_shader_parameter("pulso", _pulso)
	_clarao.material_override.set_shader_parameter("forca", (0.34 + 0.05 * sin(_t * 13.0) + _pulso * 0.8) * aberto)
	if _some_no_fim and aberto <= 0.0: queue_free()
