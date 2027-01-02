class_name IceFloe
extends MapWork
## Uma placa de gelo que boia (capítulo 27). É chão para todo mundo: entra em WorldLevel.feitos, como o que nasce do mapa.
## firme: balança e segura. fina: estala quando ele pisa, afunda e volta à tona depois. balsa: o pedaço de rua que sobe com a água (Thaw.sobe).

const TEMPO := 0.62                             # segundos em que a fina ainda aguenta
const FUNDO := 2.3
const VOLTA := 2.6
const MODELO := {"firme": "dg_placa", "fina": "dg_fina", "balsa": "dg_balsa"}
const BASE := {"firme": Vector2(3.0, 2.7), "fina": Vector2(3.0, 2.7), "balsa": Vector2(11.6, 7.6)}
var tipo := "firme"
var agua := 0.0                                 # a altura da água onde ela boia
var fora := 0.24                                # quanto o topo fica acima da água
var x := 0.0
var z := 0.0
var larg := 2.5
var pisada := -1.0                              # há quanto tempo ele está em cima (-1 = ninguém)
var afunda := 0.0                               # metros abaixo do lugar
var vezes := 0
var corpo := AnimatableBody3D.new()
var _mi := MeshInstance3D.new()
var _fase := 0.0
var _some := 0.0
var _pesa := 0.0
var _gira := 0.0

func _init(q: Array) -> void:
	super({"id": q[0], "que": "travessia", "de": float(q[1]) - float(q[2]) * 0.5, "ate": float(q[1]) + float(q[2]) * 0.5}); x = q[1]; tipo = q[3]; z = q[4]; larg = q[5]; de = x - float(q[2]) * 0.5; ate = x + float(q[2]) * 0.5; name = "placa_" + id; _fase = x * 1.7 + z; feita = true

func _ready() -> void:
	corpo.collision_layer = 1; corpo.sync_to_physics = false; add_child(corpo); var cs := CollisionShape3D.new(); var b := BoxShape3D.new(); b.size = Vector3(ate - de, 0.8, larg); cs.shape = b; cs.position.y = -0.4; corpo.add_child(cs)
	_mi.mesh = WorldKit.malha(MODELO[tipo]); _mi.set_surface_override_material(0, WorldKit.nevado(MODELO[tipo]) if tipo != "fina" else _vidro()); var t: Vector2 = BASE[tipo]; _mi.scale = Vector3((ate - de) / t.x, 1.0, larg / t.y); _mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; corpo.add_child(_mi)
	corpo.position = Vector3(x, _topo(), z); if tipo == "balsa": fora = 0.30

static func _vidro() -> ShaderMaterial: var m := ShaderMaterial.new(); m.shader = load("res://assets/environments/gelo/casca.gdshader"); m.set_shader_parameter("cresce", 9.0); m.set_shader_parameter("derrete", 0.0); return m      # gelo limpo, sem neve: dá para ver que é fina
func _topo() -> float: return agua + fora - afunda
func em(_x: float) -> float: return corpo.position.y
func firme() -> bool: return afunda < 0.25
func _process(_dt: float) -> void: pass

func _physics_process(dt: float) -> void:
	var j := Game.jogador; if j == null or absf(j.global_position.x - x) > 34.0: return
	_t += dt; var p := j.global_position; var em_cima: bool = j.is_on_floor() and p.x > de - 0.2 and p.x < ate + 0.2 and absf(p.z - z) < larg * 0.5 + 0.2 and absf(p.y - corpo.position.y) < 0.35
	if em_cima and pisada < 0.0: pisada = 0.0; vezes += 1; _pesa = 1.0; _chegou()
	if tipo == "fina":
		if pisada >= 0.0: pisada += dt
		if pisada > TEMPO: afunda = minf(afunda + dt * (0.9 + 2.6 * afunda), FUNDO); _some = VOLTA
		elif afunda > 0.0: pass
		if afunda >= FUNDO - 0.01:
			_some -= dt; if _some <= 0.0 and not em_cima: pisada = -2.0
		if pisada < -1.5: afunda = maxf(afunda - dt * 1.6, 0.0); if afunda <= 0.0: pisada = -1.0
	elif not em_cima: pisada = -1.0
	_pesa = maxf(_pesa - dt * 1.6, 0.0); var bal := 0.035 * sin(_t * 1.3 + _fase) - 0.14 * sin(_pesa * PI) * (1.0 if tipo != "balsa" else 0.35)
	corpo.position = Vector3(x, _topo() + (bal if tipo != "balsa" else bal * 0.5), z); corpo.visible = afunda < FUNDO - 0.05
	_mi.rotation = Vector3(0.018 * sin(_t * 1.1 + _fase), 0, 0.022 * sin(_t * 0.9 + _fase * 2.0)) * (1.0 if tipo != "balsa" else 0.35) + Vector3(0, 0, clampf((p.x - x) * -0.045, -0.07, 0.07) if em_cima and tipo != "balsa" else 0.0) + (Vector3(0.10, 0, 0.16) * minf(afunda, 1.0))

func _chegou() -> void:
	if tipo == "balsa": return
	var fx := Game.combate.fx; var o := Vector3(x, agua, z + larg * 0.5); fx.respingo(Vector3(x, agua + 0.1, minf(z + larg * 0.5, 2.6)), Vector3.UP, 2.6, 9, AGUA, 0.09, 0.6); fx.onda(o, 1.5, Color("bfe6ff"), 0.6, 0.06)
	if tipo == "fina": Sound.toca("seca", -5.0, 1.5)
	else: Sound.toca("pouso", -10.0, 1.3); Game.jogador._seguro = Vector3(x, corpo.position.y + 0.05, z); Game.nivel.degelo.placa_firme = self
const AGUA := [Color("eaf7ff"), Color("9fd4f4"), Color("5fa6d8")]
