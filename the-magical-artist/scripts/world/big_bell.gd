class_name BigBell
extends Node3D
## O sino grande do mosteiro (capítulo 21), pendurado no campanário. Preso num bloco de gelo até levar três golpes pesados; depois, cada golpe pesado é uma badalada.
## A arma bate de lado, como a tora bate.

signal rachou(n: int)
signal livre
signal tocou
const GOLPES := 3
var largo := 2.2
var preso := true
var rachas := 0
var dano := 40.0
var raio := 13.0
var _sino: MeshInstance3D
var _tora: MeshInstance3D
var _gelo: MeshInstance3D
var _mat: ShaderMaterial
var _bal := 0.0
var _t := 0.0
var _tora_t := 9.0

func _init(ja_livre := false) -> void: preso = not ja_livre
func _ready() -> void:
	add_to_group("gelo_duro"); _sino = _peca("ms_sino", 1.12); _tora = _peca("ms_tora", 1.0); _tora.position = Vector3(-1.15, -1.35, 0.1)
	if preso:
		_gelo = MeshInstance3D.new(); _gelo.mesh = WorldKit.malha("ms_gelo"); _mat = ShaderMaterial.new(); _mat.shader = load("res://assets/environments/gelo/casca.gdshader"); _mat.set_shader_parameter("cresce", 9.0); _gelo.material_override = _mat; _gelo.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _gelo.rotation.y = PI / 2; _gelo.scale = Vector3(0.62, 0.66, 0.30); _gelo.position.y = -2.85; add_child(_gelo)
func _peca(n: String, e: float) -> MeshInstance3D: var m := WorldKit.peca(n); m.set_surface_override_material(0, WorldKit.nevado(n)); m.scale = Vector3.ONE * e; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(m); return m

func de_pe() -> bool: return true
func centro() -> Vector3: return global_position + Vector3(-0.9, -1.3, 0.7)
## De que lado a arma vem (o golpe pesado cai do alto, menos aqui).
func de_onde() -> Vector3: return Vector3(-1, 0.12, 0).normalized()

func apanha(como: String, _de := Vector3.ZERO) -> void:
	if como != "pesado": return
	if not preso: toca(); return
	rachas += 1; _bal = 0.05; _t = 0.0; Sound.toca("racha_mascara", 0.0, 0.8); Sound.toca("bronze", -16.0, 0.9); Game.cam.treme(0.5); _mat.set_shader_parameter("racha", float(rachas) / GOLPES)
	for k in 4: Game.combate.fx.respingo(global_position + Vector3(randf_range(-1, 1), -0.5 - 0.5 * k, 0.9), Vector3(randf_range(-1, 1), 0.3, 1), 4.2, 9, IceWall.IcicleGelo, 0.16, 0.8)
	if rachas < GOLPES: rachou.emit(rachas); return
	solta_gelo(); livre.emit()

func solta_gelo() -> void:
	if not preso: return
	preso = false; var fx := Game.combate.fx; Sound.toca("quebra_vaso", -2.0, 0.6); Game.congela(0.08); fx.clarao(global_position + Vector3(0, -1.2, 0.8), 5.0, 0.4, 1.2, 1.4); for k in 7: fx.respingo(global_position + Vector3(randf_range(-1.1, 1.1), -0.3 - 0.4 * k, 0.8), Vector3(randf_range(-1, 1), 0.4, 0.8), 6.0, 13, IceWall.IcicleGelo, 0.2, 0.9)
	_gelo.queue_free()

func toca(forte := 1.0) -> void:
	_t = 0.0; _bal = 0.16; SoundRing.solta(global_position + Vector3(0, -1.2, 0.9), raio * forte, dano, "sino", 0.94, 0.0); Game.cam.treme(0.5); tocou.emit()
## A tora dele: recua e bate.
func bate_a_tora() -> void: _tora_t = 0.0; await get_tree().create_timer(0.72, false).timeout; toca()

func _process(dt: float) -> void:
	_t += dt; _bal = move_toward(_bal, 0.0, dt * 0.045); _sino.rotation.z = _bal * sin(_t * 5.2); _tora_t += dt; var u := _tora_t; _tora.position.x = -1.15 - (0.9 * smoothstep(0.0, 0.5, u) * (1.0 - smoothstep(0.55, 0.72, u)) if u < 0.72 else 0.35 * exp(-(u - 0.72) * 2.0) * absf(sin((u - 0.72) * 4.0)))
