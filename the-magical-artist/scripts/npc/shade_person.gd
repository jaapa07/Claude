class_name ShadePerson
extends Node3D
## Uma sombra de gente: a silhueta de um aldeão, sem rosto e sem nome. Leve, para caber uma dúzia na toca.

const CORPO := {"adulto": "guardiao", "adulta": "menina", "idoso": "mapeiro", "crianca": "menino"}
const ALTO := {"adulto": 1.0, "adulta": 1.12, "idoso": 0.97, "crianca": 0.80}
const POSES := ["de_pe", "sentada", "dormindo", "andando", "na_boca"]
var idade := "adulto"
var lado := 1.0
var modelo: Node3D
var mats: Array[ShaderMaterial] = []
var _pose := "de_pe"
var _fase := 0.0
var _some := 0.0
var _some_quer := 0.0
var _t := 0.0
var _anda := false
var _riso: MeshInstance3D

func _init(quem := "adulto", pose_ := "de_pe", sorteio := 0) -> void:
	idade = quem; _pose = pose_; _fase = fmod(sorteio * 1.7, TAU); name = "sombra_%s" % quem; modelo = (load("res://assets/characters/moradores/%s.glb" % CORPO.get(quem, "guardiao")) as PackedScene).instantiate(); add_child(modelo); modelo.scale = Vector3.ONE * float(ALTO.get(quem, 1.0)) * (0.95 + 0.05 * (sorteio % 3))
	for m in InkMaterials.malhas(modelo):
		m.extra_cull_margin = 1.0
		for s in m.mesh.get_surface_count(): var mt := InkMaterials.toon(null, 2.0); mt.set_shader_parameter("tint", Color(0.22, 0.22, 0.30)); InkMaterials.ajusta(mt, "sombra", 1.0); InkMaterials.ajusta(mt, "sem_rosto", 1.0); m.set_surface_override_material(s, mt); mats.append(mt)

func _ready() -> void: pose(_pose, 0.0)

## "de_pe", "sentada", "dormindo", "andando" ou "na_boca".
func pose(nome: String, _seg := 0.5) -> void:
	_pose = nome; var ap := modelo.find_children("*", "AnimationPlayer", true, false)[0] as AnimationPlayer; ap.play("parado"); ap.get_animation("parado").loop_mode = Animation.LOOP_LINEAR
	modelo.rotation = Vector3(0, 0, deg_to_rad(84.0)) if nome == "dormindo" else Vector3.ZERO; modelo.position = Vector3(0.6, 0.18, 0) if nome == "dormindo" else Vector3(0, -0.45, 0) if nome == "sentada" else Vector3.ZERO

## Anda devagar até o ponto. Volta quando chega.
func vai_para(p: Vector3, vel := 0.9) -> void:
	pose("andando"); _anda = true
	while is_inside_tree() and _anda:
		var d := p - global_position; d.y = 0.0; var dt := get_process_delta_time()
		if d.length() < 0.08: break
		lado = signf(d.x) if absf(d.x) > 0.05 else lado; global_position += d.normalized() * minf(vel * dt, d.length()); global_position.y = Game.nivel.altura(global_position.x) if Game.nivel else global_position.y; rotation.y = lerp_angle(rotation.y, atan2(d.x, d.z), 1.0 - exp(-dt * 5.0)); await get_tree().process_frame
	if _anda: _anda = false; pose("de_pe")

func para() -> void: _anda = false; pose("de_pe")
## Um sorriso aceso no rosto vazio (a que ouve a música da festa).
func sorri(sim := true) -> void:
	if _riso: _riso.visible = sim; return
	if not sim: return
	var sk := modelo.find_children("*", "Skeleton3D", true, false)[0] as Skeleton3D; var preso := BoneAttachment3D.new(); preso.bone_name = "head"; sk.add_child(preso); _riso = MeshInstance3D.new(); preso.add_child(_riso)
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLE_STRIP)
	for i in 17: var u := i / 8.0 - 1.0; var g := 0.016 * (1.0 - u * u) + 0.002; var y := 0.045 * u * u; var z := -0.035 * u * u; st.add_vertex(Vector3(u * 0.085, y + g, z)); st.add_vertex(Vector3(u * 0.085, y - g, z))
	_riso.mesh = st.commit(); _riso.position = Vector3(0, 0.07, 0.20); var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.cull_mode = BaseMaterial3D.CULL_DISABLED; mt.albedo_color = Color(1.6, 1.25, 0.7); _riso.material_override = mt; _riso.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
func centro() -> Vector3: return global_position + Vector3(0, 0.8, 0)
func some(seg := 0.8) -> void: _some_quer = 1.0; await get_tree().create_timer(seg, false).timeout
func aparece(seg := 0.8) -> void: visible = true; _some_quer = 0.0; await get_tree().create_timer(seg, false).timeout

func _process(dt: float) -> void:
	_t += dt
	if _some != _some_quer:
		_some = move_toward(_some, _some_quer, dt * 1.4); visible = _some < 0.999
		for m in mats: InkMaterials.ajusta(m, "some", _some)
