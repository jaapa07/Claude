class_name ScrollRoad
extends Node3D
## Os caminhos de papel da biblioteca (capítulo 15): um rolo desenrola por cima de um vão, espera, treme para avisar e se enrola de novo. Na fase: "rolos": [{id, x0, x1, que, ...}].
## "ponte": o carretel sai da beira esquerda pondo papel; na volta sai da esquerda de novo, recolhendo, e empurra quem estiver no caminho até o outro lado. "sobe": uma folha que leva da beira baixa à alta. "corre": sempre aberto, mas o papel anda debaixo dos pés e troca de sentido.
## Quem cai volta à última beira sem perder vida (player_controller._resgata pergunta a WorldLevel.rolo_em). O ciclo é sempre igual: dá para contar.

const SOLTA := 1.1                              # segundos para desenrolar
const AVISA := 1.4                              # treme, a barra acende
const RECOLHE := 1.7
const TIRA := 1.0
var d := {}
var id := ""
var que := "ponte"
var x0 := 0.0
var x1 := 0.0
var y0 := 0.0
var y1 := 0.0
var t := 0.0
var de := 0.0                                   # de onde até onde há papel, 0 a 1
var ate := 0.0
var parado := false                             # a história pode prender um caminho aberto (abre) ou fechado (fecha)
var _corpo: PhysicsBody3D
var _segs: Array[CollisionShape3D] = []
var _mm := MultiMesh.new()
var _tiras := MultiMeshInstance3D.new()
var _carretel: MeshInstance3D
var _outro: MeshInstance3D
var _mat: ShaderMaterial
var _fase := ""
var _anda := 0.0
var _n := 1
var _tremor := 0.0

func _init(dados: Dictionary) -> void: d = dados; id = d.id; que = d.get("que", "ponte"); x0 = d.x0; x1 = d.x1; name = "rolo_" + id

func _ready() -> void:
	var w := get_parent() as WorldLevel; y0 = w.terreno(x0 - 0.02); y1 = w.terreno(x1 + 0.02); t = d.get("fase", 0.0); var L := Vector2(x1 - x0, y1 - y0).length() if que != "sobe" else x1 - x0 - 0.24; _n = maxi(int(round(L / TIRA)), 1)
	_mat = WorldKit.material().duplicate(); _mat.set_shader_parameter("sempre", 1.0); _mm.transform_format = MultiMesh.TRANSFORM_3D; _mm.mesh = WorldKit.malha("bb_tira"); _mm.instance_count = _n + 1; _tiras.multimesh = _mm; _tiras.material_override = _mat; _tiras.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _tiras.extra_cull_margin = 4.0; add_child(_tiras)
	_carretel = WorldKit.peca("bb_carretel"); _outro = WorldKit.peca("bb_carretel"); add_child(_carretel); add_child(_outro)
	for q: float in [x0 - 0.35, x1 + 0.35]: var b := WorldKit.peca("bb_batente"); add_child(b); b.position = Vector3(q, y0 if q < x0 else y1, 0)
	if que == "sobe":
		var a := AnimatableBody3D.new(); a.sync_to_physics = false; _corpo = a; add_child(a); _caixa(Vector3((x0 + x1) * 0.5, -0.12, -0.2), Vector3(x1 - x0 - 0.1, 0.24, 6.4), 0.0); for i in _n: _mm.set_instance_transform(i, Transform3D(Basis.from_scale(Vector3(L / _n, 1, 1)), Vector3(x0 + 0.12 + i * L / _n, 0, 0)))
		_mm.visible_instance_count = _n; _carretel.position = Vector3(x0 + 0.1, 0, 0); _outro.position = Vector3(x1 - 0.1, 0, 0); for c: Node3D in [_tiras, _carretel, _outro]: remove_child(c); a.add_child(c)
		_carretel.scale = Vector3(0.45, 0.45, 1.0); _outro.scale = _carretel.scale
	else:
		_corpo = StaticBody3D.new(); add_child(_corpo); var g := atan2(y1 - y0, x1 - x0); for i in _n: var u := (i + 0.5) / _n; _caixa(Vector3(lerpf(x0, x1, u), lerpf(y0, y1, u), -0.2) + Vector3(sin(g), -cos(g), 0) * 0.12, Vector3(L / _n + 0.03, 0.24, 6.4), g)
		_outro.visible = que == "corre"; if que == "corre": de = 0.0; ate = 1.0; _carretel.scale = Vector3(0.5, 0.5, 1); _outro.scale = _carretel.scale
	_corpo.collision_layer = 1; _poe()

func _caixa(p: Vector3, tam: Vector3, giro: float) -> void: var c := CollisionShape3D.new(); var b := BoxShape3D.new(); b.size = tam; c.shape = b; c.position = p; c.rotation.z = giro; _corpo.add_child(c); _segs.append(c)
func _sobe_em() -> float: return _corpo.position.y

func aberto() -> float: return d.get("aberto", 4.2)
func fechado() -> float: return d.get("fechado", 1.4)
func volta() -> float: return SOLTA + aberto() + AVISA + RECOLHE + fechado()

## A história segura o caminho: aberto (true) ou livre (false).
func abre(sim := true) -> void: parado = sim; if sim: de = 0.0; ate = 1.0; _fase = "aberto"; _tremor = 0.0; _poe()

func _physics_process(dt: float) -> void:
	if parado: return
	var j := Game.jogador; var longe := j == null or j.global_position.x < x0 - 26.0 or j.global_position.x > x1 + 26.0; visible = not longe; t += dt
	match que:
		"ponte": _ponte(j, longe)
		"sobe": _elevador(dt)
		"corre": _esteira(dt)

func _ponte(j: PlayerController, longe: bool) -> void:
	var u := fposmod(t, volta()); var f := "solta"; _tremor = 0.0
	if u < SOLTA: de = 0.0; ate = smoothstep(0.0, 1.0, u / SOLTA)
	elif u < SOLTA + aberto(): f = "aberto"; de = 0.0; ate = 1.0
	elif u < SOLTA + aberto() + AVISA: f = "avisa"; de = 0.0; ate = 1.0; _tremor = (u - SOLTA - aberto()) / AVISA
	elif u < SOLTA + aberto() + AVISA + RECOLHE: f = "recolhe"; ate = 1.0; de = pow((u - SOLTA - aberto() - AVISA) / RECOLHE, 1.3)
	else: f = "fechado"; de = 1.0; ate = 1.0
	if f != _fase:
		_fase = f; if not longe and not Game.cena:
			var perto := -4.0 - 0.5 * absf(j.global_position.x - clampf(j.global_position.x, x0, x1))
			match f:
				"solta": Sound.toca("papel", perto, 0.7)
				"avisa": Sound.toca("toldo", perto - 2.0, 1.4)
				"recolhe": Sound.toca("papel", perto, 0.55)
	if f == "recolhe" and not longe and j.global_position.x > x0 - 0.2 and j.global_position.x < x1 + 0.7:                      # o carretel não derruba ninguém: ele empurra
		var b := lerpf(x0, x1, de) + 0.85; if j.global_position.x < b and absf(j.global_position.y - lerpf(y0, y1, clampf((j.global_position.x - x0) / (x1 - x0), 0.0, 1.0))) < 1.6: j.global_position.x = minf(b, x1 + 0.7); j.global_position.y = maxf(j.global_position.y, lerpf(y0, y1, clampf((j.global_position.x - x0) / (x1 - x0), 0.0, 1.0)) + 0.02)
	_poe()

func _elevador(_dt: float) -> void:
	var p: float = d.get("para", 2.2); var v: float = d.get("viaja", 2.2); var u := fposmod(t, 2.0 * (p + v)); var k := 0.0
	if u > p and u < p + v: k = (u - p) / v
	elif u >= p + v and u < 2.0 * p + v: k = 1.0
	elif u >= 2.0 * p + v: k = 1.0 - (u - 2.0 * p - v) / v
	k = smoothstep(0.0, 1.0, k); var antes := _corpo.position.y; _corpo.position.y = lerpf(y0, y1, k); ate = k; var g := (_corpo.position.y - antes) * 2.2; _carretel.rotation.z -= g; _outro.rotation.z += g; _mat.set_shader_parameter("lume", 0.0)
	var f := "viaja" if k > 0.001 and k < 0.999 else "para"; if f != _fase: _fase = f; if f == "viaja" and visible and not Game.cena: Sound.toca("toldo", -10.0, 0.7)

func _esteira(dt: float) -> void:
	var c: float = d.get("troca", 4.5); var v: float = d.get("vel", 1.7); var u := fposmod(t, 2.0 * c); var s := 1.0 if u < c else -1.0; s *= smoothstep(0.0, 0.5, fposmod(u, c)) * (1.0 - smoothstep(c - 0.5, c, fposmod(u, c))); (_corpo as StaticBody3D).constant_linear_velocity = Vector3(-v * s, 0, 0); _anda -= v * s * dt
	_carretel.rotation.z = -_anda / 0.26; _outro.rotation.z = _carretel.rotation.z; _poe()

func _poe() -> void:
	if que == "sobe" or _mm.instance_count == 0: return
	var L := Vector2(x1 - x0, y1 - y0).length(); var g := atan2(y1 - y0, x1 - x0); var passo := L / _n; var b := Basis(Vector3.BACK, g) * Basis.from_scale(Vector3(passo, 1, 1)); var dir := Vector3(cos(g), sin(g), 0); var o := Vector3(x0, y0, 0); var a0 := 0; var a1 := _n; var des := 0.0
	if que == "corre": des = fposmod(_anda, passo) - passo; a1 = _n + 1
	else: a0 = clampi(int(ceil(de * _n - 0.05)), 0, _n); a1 = clampi(int(ate * _n + 0.05), 0, _n)
	var k := 0; for i in range(a0, a1):
		var p := o + dir * (i * passo + des); var esc := b
		if que == "corre" and (i == 0 or i == _n): var s0 := maxf(i * passo + des, 0.0); var s1 := minf((i + 1) * passo + des, L); p = o + dir * s0; esc = Basis(Vector3.BACK, g) * Basis.from_scale(Vector3(maxf(s1 - s0, 0.001), 1, 1))
		if _tremor > 0.0: p.y += 0.035 * sin(t * 46.0 + i * 1.9) * _tremor
		_mm.set_instance_transform(k, Transform3D(esc, p)); k += 1
	_mm.visible_instance_count = k; if que == "corre": _carretel.position = o + Vector3(0, -0.24, 0); _outro.position = Vector3(x1, y1 - 0.24, 0); return
	for i in _segs.size(): _segs[i].disabled = i < a0 or i >= a1
	var no := de if de > 0.0 and de < 1.0 else ate; var some := de >= 1.0; var gordo := 1.0 - ate if de <= 0.0 else de; if de <= 0.0 and ate >= 1.0: no = 1.0; gordo = 0.0
	if some: no = 0.0; gordo = 1.0                                                       # o rolo já está de volta na primeira beira, cheio, esperando
	var r := lerpf(0.42, 1.0, sqrt(gordo)); _carretel.scale = Vector3(r, r, 1.0); _carretel.position = o + dir * (no * L) + Vector3(0, 0.5 * r + 0.02 + 0.03 * sin(t * 50.0) * _tremor, 0); _carretel.rotation.z = -no * L / (0.5 * r) * (1.0 if de <= 0.0 else -1.0)

# ---------------------------------------------------------------- para o robô e para a história
func tem(x: float) -> bool: return x > x0 and x < x1
## Dá para entrar agora, vindo com sentido `s`, e chegar?
func pode(s: float) -> bool:
	if parado or que == "corre": return true
	if que == "sobe": return absf(_corpo.position.y - (y0 if s > 0.0 else y1)) < 0.12 and _fase == "para"
	var u := fposmod(t, volta()); return u > SOLTA + 0.05 and u < SOLTA + aberto() - ((x1 - x0) / 3.6 if s < 0.0 else 0.4)
## Em cima do elevador: já dá para sair?
func pode_sair(s: float) -> bool: return que != "sobe" or absf(_corpo.position.y - (y1 if s > 0.0 else y0)) < 0.12
