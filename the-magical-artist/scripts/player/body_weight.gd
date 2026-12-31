extends RefCounted
## O peso do Sakray: o corpo se inclina quando arranca, freia e faz curva, os joelhos amortecem o pouso e a respiração fica funda depois de uma corrida.
## Só soma um pouco à pose que já está pronta (chamado por HeroBody). Nenhum controle espera por isso.

var folego := 0.0                               # 0 descansado, 1 ofegante
var _p := Vector3.INF
var _v := Vector3.ZERO
var _yaw := 0.0
var _incl := Vector2.ZERO                       # para a frente, para o lado (radianos)
var _incl_v := Vector2.ZERO
var _baixo := 0.0                               # quanto o quadril desceu com o pouso (metros)
var _baixo_v := 0.0
var _t := 0.0
var _o := {}

func pousa(vel: float) -> void: _baixo_v = clampf(vel * 0.16, 0.0, 1.9)

func reinicia() -> void: _p = Vector3.INF; _v = Vector3.ZERO; _incl = Vector2.ZERO; _incl_v = Vector2.ZERO; _baixo = 0.0; _baixo_v = 0.0

func passa(dt: float, corpo: Node3D, s: Skeleton3D, solto: bool) -> void:
	if _o.is_empty():
		for n: String in ["hips", "spine", "chest", "neck", "clav_L", "clav_R", "leg_L", "shin_L", "foot_L", "leg_R", "shin_R", "foot_R"]: _o[n] = s.find_bone(n)
	var p := corpo.global_position; var yaw := corpo.global_rotation.y; _t += dt
	if _p == Vector3.INF or p.distance_to(_p) > 1.5: _p = p; _yaw = yaw; _v = Vector3.ZERO
	var v := (p - _p) / dt; v.y = 0.0; _p = p; v = _v.lerp(v, 1.0 - exp(-dt * 25.0)); var a := (v - _v) / dt; _v = v; var gira := clampf(wrapf(yaw - _yaw, -PI, PI) / dt, -9.0, 9.0); _yaw = yaw; var corre := v.length()
	folego = clampf(folego + (dt / 5.0 if corre > 3.5 else -dt / 4.0), 0.0, 1.0)
	var f := corpo.global_basis.z.normalized(); var alvo := Vector2(clampf(a.dot(f) * 0.010, -0.26, 0.24), clampf(-gira * corre * 0.0065, -0.20, 0.20)) if solto else Vector2.ZERO
	var n := maxi(1, ceili(dt / 0.017)); var h := dt / n
	for i in n: _incl_v += ((alvo - _incl) * 120.0 - _incl_v * 15.0) * h; _incl += _incl_v * h; _baixo_v += (-_baixo * 260.0 - _baixo_v * 26.0) * h; _baixo += _baixo_v * h
	if not solto: _baixo = 0.0; _baixo_v = 0.0
	_soma(s, _o.spine, Vector3(_incl.x * 0.55 + _baixo * 0.9, 0, _incl.y * 0.5)); _soma(s, _o.chest, Vector3(_incl.x * 0.45 + _baixo * 0.9, 0, _incl.y * 0.5)); _soma(s, _o.neck, Vector3(-_incl.x * 0.7 - _baixo * 1.1, 0, -_incl.y * 0.6))      # a cabeça fica no nível
	var fo := folego * smoothstep(2.0, 0.3, corre) if solto else 0.0
	if fo > 0.01: var r := sin(_t * 7.4); _soma(s, _o.chest, Vector3(-0.045 * r + 0.05, 0, 0) * fo); _soma(s, _o.clav_L, Vector3(0, 0, 0.055 * r) * fo); _soma(s, _o.clav_R, Vector3(0, 0, -0.055 * r) * fo)
	if absf(_baixo) > 0.004: _agacha(s, clampf(_baixo, -0.02, 0.17))

static func _soma(s: Skeleton3D, o: int, e: Vector3) -> void: s.set_bone_pose_rotation(o, Quaternion.from_euler(e) * s.get_bone_pose_rotation(o))

## O quadril desce e os pés ficam onde estavam: quem dobra é o joelho.
func _agacha(s: Skeleton3D, d: float) -> void:
	var pes := {}; for l: String in ["L", "R"]: pes[l] = s.get_bone_global_pose(_o["foot_" + l]).origin
	s.set_bone_pose_position(_o.hips, s.get_bone_pose_position(_o.hips) - Vector3(0, d, 0))
	for l: String in ["L", "R"]: PoseMixer.alcanca(s, [_o["leg_" + l], _o["shin_" + l], _o["foot_" + l]], pes[l], Vector3(0.2 if l == "L" else -0.2, 0.0, 1.0))
