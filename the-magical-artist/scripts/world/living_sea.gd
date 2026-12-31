class_name LivingSea
extends Node3D
## O mar do capítulo 18. Na fase: "mar": {y, barcos: [[peça, x, z, yaw, escala, calado]], seco: "bg_...", cheio: "bg_..."}. Começa cheio.
## `poe(0)` deixa só dunas e os barcos encalhados; `volta(seg)` traz a água do horizonte até a beira, e os barcos se levantam.

const LARGO := 128.0
var y := -1.35
var k := 1.0                                    # 0 = areia, 1 = mar
var agita := 1.0
var _t := 0.0
var _d := {}
var _mat: ShaderMaterial
var _plano := MeshInstance3D.new()
var _barcos: Array = []
var _w: WorldLevel
var _tw: Tween

func _init(d: Dictionary) -> void: _d = d; y = d.get("y", y); name = "mar"

func _ready() -> void:
	_w = get_parent() as WorldLevel; _mat = WorldLevel.shader("mar_vivo"); var p := PlaneMesh.new(); p.size = Vector2(LARGO, 76); p.subdivide_width = 84; p.subdivide_depth = 46; _plano.mesh = p; _plano.material_override = _mat; _plano.position = Vector3(0, y, -26); _plano.extra_cull_margin = 4.0; _plano.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(_plano)
	for b: Array in _d.get("barcos", []):
		var n := WorldKit.peca(b[0]); add_child(n); n.rotation_degrees.y = b[3]; n.scale = Vector3.ONE * float(b[4]); n.position = Vector3(b[1], y, b[2]); if b[2] < -14.0: n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; n.set_surface_override_material(0, WorldKit.sem_traco(b[0])) if b[2] < -30.0 else null
		_barcos.append([n, float(b[3]), float(b[5]) if b.size() > 5 else 0.0])
	_manda()

static func _crista(p: float) -> float: var s := 0.5 + 0.5 * sin(p + 0.55 * sin(p)); return s * s
## A altura da onda num ponto: a mesma conta do shader.
func onda(x: float, z: float) -> float:
	var h := 0.62 * _crista(x * 0.34 + z * 0.26 + _t * 0.85) + 0.38 * _crista(-x * 0.21 + z * 0.47 + _t * 0.62); return lerpf(0.10, 1.25, smoothstep(-5.0, -34.0, z)) * agita * (h - 0.3)

func _frente() -> float: return lerpf(-72.0, 24.0, k)
func _manda() -> void: _mat.set_shader_parameter("frente", _frente()); _mat.set_shader_parameter("agita", agita); _mat.set_shader_parameter("hora", _t)

func _process(dt: float) -> void:
	_t += dt; var c := get_viewport().get_camera_3d(); var x := c.global_position.x if c else 0.0; var passo := LARGO / 85.0; _plano.position.x = snappedf(x, passo); _manda()
	for i in _barcos.size():
		var n: Node3D = _barcos[i][0]; n.visible = absf(n.position.x - x) < 30.0 - n.position.z * 0.9; if not n.visible: continue
		var u := smoothstep(-1.0, 5.0, _frente() - n.position.z); var z := n.position.z; var h := onda(n.position.x, z); n.position.y = y - float(_barcos[i][2]) + lerpf(-0.25, h, u)
		n.rotation = Vector3(0.0, deg_to_rad(_barcos[i][1]), lerpf(0.13 if i % 2 else -0.11, 0.045 * sin(_t * 0.8 + i * 1.7) + 0.02 * sin(_t * 1.7 + i), u))

func _fundos(nome: String, seg: float) -> void:
	if _d.get("seco", "") == "": return
	var antes := ""; if _w.zona >= 0: antes = _w.dados.zonas[_w.zona].fundo
	for z: Dictionary in _w.dados.zonas: if z.fundo == _d.seco or z.fundo == _d.cheio: z.fundo = nome
	if antes == "" or antes == _w.dados.zonas[_w.zona].fundo: return
	_w._mat_fundo.set_shader_parameter("a", WorldLevel._pintura(antes)); _w._mat_fundo.set_shader_parameter("b", WorldLevel._pintura(nome)); _w._passa = 0.0 if seg > 0.0 else 1.0

func poe(v: float) -> void:
	if _tw: _tw.kill()
	k = v; _fundos(_d.get("cheio" if v > 0.5 else "seco", ""), 0.0); _manda()

## As dunas viram ondas: a água vem do horizonte. Espere com `await mar.volta(6.0)`.
func volta(seg := 6.0) -> void:
	if _tw: _tw.kill()
	_fundos(_d.get("cheio", ""), seg); _tw = create_tween(); _tw.tween_property(self, "k", 1.0, seg).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT); await _tw.finished
