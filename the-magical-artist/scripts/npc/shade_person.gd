class_name ShadePerson
extends Node3D
## Uma sombra de gente: a silhueta de um aldeão, sem rosto e sem nome. Leve, para caber uma dúzia na toca.

const CORPO := {"adulto": "festeiro", "adulta": "festeira", "idoso": "festeiro", "crianca": "festeira"}
const ALTO := {"adulto": 0.98, "adulta": 0.94, "idoso": 0.90, "crianca": 0.68}
const CLIPE := {"de_pe": "parado", "sentada": "sentada", "dormindo": "dormindo", "andando": "anda", "na_boca": "sentada", "ajoelhada": "ajoelhada", "danca": "danca_a"}
const POSES := ["de_pe", "sentada", "dormindo", "andando", "na_boca", "ajoelhada", "danca"]
var idade := "adulto"
var lado := 1.0
var modelo: FestivalBody
var mats: Array[ShaderMaterial] = []
var _pose := "de_pe"
var _fase := 0.0
var _some := 0.0
var _some_quer := 0.0
var _t := 0.0
var _anda := false
var _riso: MeshInstance3D

func _init(quem := "adulto", pose_ := "de_pe", sorteio := 0) -> void:
	idade = quem; _pose = pose_; _fase = fmod(sorteio * 1.7, TAU); name = "sombra_%s" % quem; modelo = FestivalBody.new(CORPO.get(quem, "festeiro"), -1, 0, 0, true); add_child(modelo); modelo.scale = Vector3.ONE * float(ALTO.get(quem, 1.0)) * (0.95 + 0.05 * (sorteio % 3)); mats = modelo.mats
	for mt in mats: mt.set_shader_parameter("tint", Color(0.22, 0.22, 0.30)); InkMaterials.ajusta(mt, "sombra", 1.0); InkMaterials.ajusta(mt, "sem_rosto", 1.0)

func _ready() -> void: pose(_pose, 0.0)

## "de_pe", "sentada" (no chão, abraçando os joelhos), "dormindo" (de lado, encolhida), "ajoelhada", "andando", "danca" ou "na_boca".
func pose(nome: String, seg := 0.5) -> void:
	_pose = nome; modelo.toca(CLIPE.get(nome, "parado"), seg, 0.8 if nome == "andando" else 0.92 + 0.05 * fmod(_fase, 3.0)); if seg <= 0.0: modelo.ap.seek(fmod(_fase, modelo.ap.current_animation_length), true)
	modelo.position = Vector3(0, 0.29, 0.03) if nome == "na_boca" else Vector3.ZERO
	for m in mats: InkMaterials.ajusta(m, "fumaca", 0.0 if nome in ["sentada", "dormindo", "ajoelhada", "na_boca"] else 1.0)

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
	var preso := BoneAttachment3D.new(); preso.bone_name = "rosto"; modelo.skel.add_child(preso); _riso = MeshInstance3D.new(); preso.add_child(_riso)
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLE_STRIP)
	for i in 17: var u := i / 8.0 - 1.0; var g := 0.016 * (1.0 - u * u) + 0.002; var y := 0.045 * u * u; var z := -0.035 * u * u; st.add_vertex(Vector3(u * 0.062, y + g, z)); st.add_vertex(Vector3(u * 0.062, y - g, z))
	_riso.mesh = st.commit(); _riso.position = Vector3(0, -0.035, 0.018); var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.cull_mode = BaseMaterial3D.CULL_DISABLED; mt.albedo_color = Color(1.6, 1.25, 0.7); _riso.material_override = mt; _riso.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
func centro() -> Vector3: return global_position + Vector3(0, 0.8, 0)
func some(seg := 0.8) -> void: _some_quer = 1.0; await get_tree().create_timer(seg, false).timeout
func aparece(seg := 0.8) -> void: visible = true; _some_quer = 0.0; await get_tree().create_timer(seg, false).timeout

func _process(dt: float) -> void:
	_t += dt
	if _some != _some_quer:
		_some = move_toward(_some, _some_quer, dt * 1.4); visible = _some < 0.999
		for m in mats: InkMaterials.ajusta(m, "some", _some)
