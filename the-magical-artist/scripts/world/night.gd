class_name NightLight
extends RefCounted
## As luzes acesas da noite. O desenho do círculo mora em ink.gdshaderinc (luz_da_noite); aqui fica a mesma conta, sem a beirada, para as regras do jogo.

const MAX := 8
static var _l := {}                             # dono -> Vector4(x, y, z, raio)

static func poe(dono: Object, p: Vector3, raio: float) -> void:
	if raio > 0.05: _l[dono.get_instance_id()] = Vector4(p.x, p.y, p.z, raio)
	elif not _l.erase(dono.get_instance_id()): return                                        # já estava apagada: nada mudou
	_manda()
static func tira(dono: Object) -> void: if _l.erase(dono.get_instance_id()): _manda()
static func limpa() -> void: _l.clear(); _manda()

static func _manda() -> void:
	var v: Array = _l.values(); if v.size() > MAX and Game.jogador: var x := Game.jogador.global_position.x; v.sort_custom(func(a: Vector4, b: Vector4) -> bool: return absf(a.x - x) < absf(b.x - x))
	while v.size() < MAX: v.append(Vector4.ZERO)
	RenderingServer.global_shader_parameter_set("luzes_a", Projection(v[0], v[1], v[2], v[3])); RenderingServer.global_shader_parameter_set("luzes_b", Projection(v[4], v[5], v[6], v[7]))

## 0 = no escuro, 1 = dentro da luz.
static func em(p: Vector3) -> float:
	var m := 0.0
	for q: Vector4 in _l.values(): m = maxf(m, 1.0 - smoothstep(q.w - 0.35, q.w + 0.15, ((p - Vector3(q.x, q.y, q.z)) * Vector3(1.0, 0.72, 0.85)).length()))
	return m
