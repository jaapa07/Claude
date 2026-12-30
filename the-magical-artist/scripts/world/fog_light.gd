class_name FogLight
extends RefCounted
## As aberturas na neblina branca (capítulo 3). O desenho mora em ink.gdshaderinc (neblina_d); aqui fica a mesma conta, sem a beirada, para as regras do jogo.
## `abre` pode ser chamado a cada quadro, com o raio crescendo. Não há limite de aberturas: vão para a tela as 8 mais perto do Sakray.

const MAX := 8
const TRECHOS := 6
static var _l := {}                             # dono -> Vector4(x, y, z, raio)
static var _heroi := Vector4.ZERO
static var _feito: Array[Vector2] = []          # trechos do caminho já andado: (de, até)
static var trilha := true                       # o caminho andado fica aberto?
static var lugar := Vector3.ZERO                # força, onde começa e onde termina a neblina (x)

static func abre(dono: Object, p: Vector3, raio: float) -> void:
	if raio > 0.05: _l[dono.get_instance_id()] = Vector4(p.x, p.y, p.z, raio)
	else: _l.erase(dono.get_instance_id())
	_manda()
static func tira(dono: Object) -> void: if _l.erase(dono.get_instance_id()): _manda()
static func limpa() -> void: _l.clear(); _feito.clear(); _heroi = Vector4.ZERO; lugar = Vector3.ZERO; trilha = true; _manda()

## Só o caminho aberto de x = `de` até x = `ate` (jogo salvo, começo de missão no meio da fase).
static func caminho(de: float, ate: float) -> void:
	var v := Vector2(minf(de, ate), maxf(de, ate)); var fica: Array[Vector2] = []
	for t in _feito:
		if t.y < v.x - 0.4 or t.x > v.y + 0.4: fica.append(t)
		else: v = Vector2(minf(v.x, t.x), maxf(v.y, t.y))
	fica.append(v); _feito = fica
	while _feito.size() > TRECHOS:                                             # trechos demais: junta os dois mais próximos
		_feito.sort(); var k := 1
		for i in range(2, _feito.size()): if _feito[i].x - _feito[i - 1].y < _feito[k].x - _feito[k - 1].y: k = i
		_feito[k - 1] = Vector2(_feito[k - 1].x, _feito[k].y); _feito.remove_at(k)
	_manda()
static func esquece_caminho() -> void: _feito.clear(); _manda()

## Onde ele está. A fase chama a cada quadro.
static func segue(p: Vector3, raio: float) -> void:
	_heroi = Vector4(p.x, p.y + 1.1, p.z, raio)
	if trilha and raio > 1.0: caminho(p.x - raio * 0.55, p.x + raio * 0.55)
	else: _manda()

static func _manda() -> void:
	var v: Array = _l.values(); if v.size() > MAX: var x := _heroi.x; v.sort_custom(func(a: Vector4, b: Vector4) -> bool: return absf(a.x - x) - a.w < absf(b.x - x) - b.w)
	var n := mini(v.size(), MAX)
	while v.size() < MAX: v.append(Vector4.ZERO)
	var t: Array[Vector2] = _feito.duplicate(); while t.size() < TRECHOS: t.append(Vector2(1e5, 1e5))
	var rs := RenderingServer; rs.global_shader_parameter_set("neblina", Vector4(lugar.x, lugar.y, lugar.z, n))
	if lugar.x <= 0.0: return
	rs.global_shader_parameter_set("neblina_a", Projection(v[0], v[1], v[2], v[3])); rs.global_shader_parameter_set("neblina_b", Projection(v[4], v[5], v[6], v[7]))
	rs.global_shader_parameter_set("neblina_c", Projection(_heroi, Vector4(t[0].x, t[0].y, t[1].x, t[1].y), Vector4(t[2].x, t[2].y, t[3].x, t[3].y), Vector4(t[4].x, t[4].y, t[5].x, t[5].y)))

static func _dist(q: Vector4, p: Vector3) -> float:
	var v := (p - Vector3(q.x, q.y, q.z)) * Vector3(1.0, 0.8, 0.8); if v.z > 0.0: v.z *= 0.45
	return v.length() - q.w

## 0 = dentro da neblina, 1 = aberto (vê-se bem).
static func em(p: Vector3) -> float:
	if lugar.x < 0.5 or p.x < lugar.y or p.x > lugar.z: return 1.0
	var d := _dist(_heroi, p) if _heroi.w > 0.05 else 1e3
	for q: Vector4 in _l.values(): d = minf(d, _dist(q, p))
	for t in _feito: d = minf(d, maxf(maxf(t.x - p.x, p.x - t.y), (-p.z - 4.2) * 0.8))
	return 1.0 - smoothstep(-0.4, 1.3, d)
