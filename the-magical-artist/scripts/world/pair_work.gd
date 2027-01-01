class_name PairWork
extends Node3D
## O que só abre a dois (capítulo 24): dois sarilhos que precisam ser segurados ao mesmo tempo e o que eles movem. Cada item de "pares" na fase: {id, tipo: "grade" | "ponte" | "portao", a, b: x de cada mão, x, ate}.
## Nasce aberto, para quem passeia depois; a história fecha (scripts/story/drawn_pair.gd). `u` é quanto está aberto, e cada mão vale metade.

static var todos := {}
var id := ""
var tipo := "grade"
var a := 0.0
var b := 0.0
var x := 0.0
var ate := 0.0
var alvo := 1.0                                # para onde vai
var u := 1.0
var _movel: Array[Node3D] = []
var _corpo: StaticBody3D
var _vao: Array = []
var _y := 0.0

static func monta_todos(w: WorldLevel, l: Array) -> void:
	todos.clear(); for d: Dictionary in l: var p := PairWork.new(); w.add_child(p); p.monta(w, d); todos[d.id] = p

func monta(w: WorldLevel, d: Dictionary) -> void:
	id = d.id; tipo = d.tipo; a = d.a; b = d.b; x = d.x; ate = d.get("ate", x); name = "par_" + id; var y := w.terreno(x); _y = y
	if tipo != "portao": for q: float in [a, b]: _peca("es_sarilho", Vector3(q, w.terreno(q), -1.9), 0.0)
	match tipo:
		"grade": _peca("es_batente", Vector3(x, y, 0.0), 32.0); _movel.append(_peca("es_grade", Vector3(x, y, 0.0), 32.0))
		"ponte":
			_movel.append(_peca("es_ponte", Vector3(x, y, 0.0), 0.0)); _corpo = StaticBody3D.new(); add_child(_corpo); _corpo.position = Vector3((x + ate) * 0.5, y - 0.5, 0); var cs := CollisionShape3D.new(); var s := BoxShape3D.new(); s.size = Vector3(ate - x + 0.3, 1.0, 9.0); cs.shape = s; _corpo.add_child(cs)
			for q: Array in w._buracos: if absf(float(q[0]) - x) < 0.3: _vao = q
		"portao": for s: float in [-1.0, 1.0]: _movel.append(_peca("es_folha", Vector3(x + s * 1.1, y, -4.35), 0.0))
	_poe(1.0); _corre_vao()

func _peca(nome: String, p: Vector3, yaw: float) -> MeshInstance3D:
	var mi := MeshInstance3D.new(); mi.mesh = WorldKit.malha(nome); mi.set_surface_override_material(0, WorldKit.nevado(nome)); add_child(mi); mi.position = p; mi.rotation.y = deg_to_rad(yaw); return mi

func mao(qual: int) -> Vector3: return Vector3(a if qual == 0 else b, Game.nivel.altura(a) + (1.38 if tipo == "portao" else 1.05), -4.1 if tipo == "portao" else -1.5)
func puxa(q: float) -> void: alvo = q
func ja(q: float) -> void: alvo = q; _poe(q); _corre_vao()
func aberto() -> bool: return u > 0.99

func _poe(q: float) -> void:
	u = q; var y := _y
	match tipo:
		"grade": _movel[0].position.y = y + 2.9 * u
		"ponte": _movel[0].rotation.z = deg_to_rad(74.0) * (1.0 - u)
		"portao": for k in 2: _movel[k].position.x = x + (-1.0 if k == 0 else 1.0) * (1.1 + 1.95 * u)

## Com a ponte deitada o vão vira chão; levantada, volta a ser vão.
func _corre_vao() -> void:
	if tipo != "ponte": return
	var chao := u > 0.985; _corpo.collision_layer = 1 if chao else 0; var l: Array = (get_parent() as WorldLevel)._buracos
	if chao: l.erase(_vao)
	elif not _vao in l: l.append(_vao)

func _process(dt: float) -> void:
	if is_equal_approx(u, alvo): return
	var antes := u; var cai := alvo < u; _poe(move_toward(u, alvo, dt * (1.9 if cai else 0.55))); _corre_vao()
	if int(antes * 9.0) != int(u * 9.0): Sound.toca("raspa", -5.0, 0.55 if cai else 0.8)
	if cai and is_equal_approx(u, alvo): Sound.toca("pancada", -2.0, 0.8); Game.cam.treme(0.35); var p := Vector3(x, Game.nivel.altura(x), 0.4); Game.combate.fx.respingo(p, Vector3.UP, 3.2, 14, [Color("ffffff"), Color("dcebf8")], 0.14, 0.9)
