class_name DoorPower
extends Node3D
## O que sai da porta pintada: a onda varre o tatame para os dois lados, o sol prende todos na luz, o vento leva quem está pendurado em fios.
## Só mexe com quem está de pé nesta luta. Quem quer reagir do seu jeito tem os métodos `na_onda`, `no_sol(seg)` e `no_vento`.

const TAM := Vector2(4.4, 3.95)
var que := "onda"
var arena := Vector2.ZERO
var _q: Array[MeshInstance3D] = []
var _m: Array[ShaderMaterial] = []
var _t := 0.0
var _ja := {}
var _x0 := 0.0
var _presos: Array = []

static func solta(p: SlideDoor, arena_: Vector2) -> DoorPower:
	var n := DoorPower.new(); n.que = p.desenho; n.arena = arena_; Game.nivel.add_child(n); n.global_position = Vector3(p.global_position.x, p.global_position.y, -3.6); n._x0 = p.global_position.x; p.gasta(); return n

func _ready() -> void:
	for k in (1 if que == "sol" else 2): var o := folha(que); add_child(o); _q.append(o); _m.append(o.material_override); o.scale = Vector3.ONE * 0.6
	match que:
		"onda": Sound.toca("molha", 0.0, 0.7); Sound.toca("escorre", -2.0, 0.7)
		"sol": Sound.toca("nota_alta", -2.0, 1.0); Sound.toca("invoca", -4.0, 1.2)
		"vento": Sound.toca("sopro", 2.0, 0.8); Sound.toca("vento", 0.0, 1.0)

static func folha(que_: String) -> MeshInstance3D:
	var o := MeshInstance3D.new(); var q := QuadMesh.new(); q.size = TAM; o.mesh = q; var m := ShaderMaterial.new(); m.shader = load("res://assets/shaders/sombra.gdshader"); m.set_shader_parameter("tex", load("res://assets/environments/portas.png")); m.set_shader_parameter("reg", Vector4(SlideDoor.DESENHOS.find(que_) / 3.0, 0, 1.0 / 3.0, 1)); m.set_shader_parameter("azul", 1.0); m.set_shader_parameter("porta", 1.0); m.set_shader_parameter("brilho", 0.6); o.material_override = m; o.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; return o

func _process(dt: float) -> void: _t += dt; call("_" + que, dt)

func _alcanca(x: float, r: float) -> Array: return Game.combate.inimigos.duplicate().filter(func(e: InkEnemy) -> bool: return not _ja.has(e) and e.vivo() and absf(e.global_position.x - x) < r)
func _fere(e: InkEnemy, dano: float, forca: float, de: Vector3) -> void:
	_ja[e] = true; Game.combate.acerta(e, dano, forca, e.centro(), de, true)

func _onda(dt: float) -> void:
	var sai := smoothstep(0.0, 0.30, _t)
	for k in 2:
		var s := 1.0 if k == 0 else -1.0; var u := maxf(_t - 0.16, 0.0); var x := _x0 + s * (0.7 + 11.5 * u); var o := _q[k]; var y := Game.nivel.altura(x); o.global_position = Vector3(x, lerpf(global_position.y, y, sai) + TAM.y * 0.42 * (0.6 + 0.4 * sai), lerpf(-3.7, -0.3, sai)); o.scale = Vector3(s, 1, 1) * lerpf(0.55, 1.0, sai); o.visible = x > arena.x - 1.0 and x < arena.y + 1.0; _m[k].set_shader_parameter("apaga", 1.0 - smoothstep(0.85, 1.25, _t))
		if not o.visible or _t > 1.2: continue
		if randf() < dt * 30.0: Game.combate.fx.respingo(Vector3(x + s, y + 0.3, 0.2), Vector3(s, 1.2, 0), 4.6, 5, InkFx.AZUL, 0.11, 0.6)
		for e: InkEnemy in _alcanca(x + s * 0.8, 1.5):
			_fere(e, 24.0, 11.0, Vector3(x - s * 2.0, y, 0)); if e.has_method("na_onda"): e.call("na_onda")
	Game.combate.orbes.filter(func(b: InkOrb) -> bool: return b.hostil and absf(b.global_position.x - _x0) < 11.5 * _t).map(func(b: InkOrb) -> void: b.rebate(Vector3(_x0, 0, 0)))
	if _t > 1.35: queue_free()

func _sol(_dt: float) -> void:
	var o := _q[0]; var u := smoothstep(0.0, 0.55, _t); o.position = Vector3(0, 1.3 + 1.5 * u, 2.2 * u); o.scale = Vector3.ONE * lerpf(0.5, 0.95 + 0.04 * sin(_t * 5.0), u); o.rotation.z = -_t * 0.35; _m[0].set_shader_parameter("brilho", 0.6 + 0.4 * sin(_t * 6.0)); _m[0].set_shader_parameter("apaga", 1.0 - smoothstep(3.3, 3.8, _t))
	if _t > 0.45 and not _ja.has("luz"):
		_ja["luz"] = true; var p := o.global_position; var fx := Game.combate.fx; fx.clarao(p + Vector3(0, 0, 0.5), 9.0, 0.7, 1.1, 1.8); fx.onda(Vector3(p.x, global_position.y + 0.06, 0), 8.0, Color("8fd2ff"), 0.9, 0.12); Game.jogador.cura(22.0); Game.cam.treme(0.3)
		for e: InkEnemy in _alcanca(p.x, 40.0):
			if e.has_method("no_sol"): _ja[e] = true; e.call("no_sol", 3.4)
			else: _fere(e, 8.0, 0.0, p); if e.vivo(): e.segura = true; e.vel = Vector3.ZERO; _presos.append(e)
	if _t > 3.8: queue_free()

func _exit_tree() -> void: for e: Variant in _presos: if is_instance_valid(e): e.segura = false

func _vento(dt: float) -> void:
	for k in 2:
		var s := 1.0 if k == 0 else -1.0; var u := smoothstep(0.0, 0.22, _t); var x := _x0 + s * (0.5 + 17.0 * maxf(_t - 0.12, 0.0)); var o := _q[k]; o.global_position = Vector3(x, Game.nivel.altura(x) + 1.7 + 0.25 * sin(_t * 9.0 + k), lerpf(-3.7, 0.0, u)); o.scale = Vector3(s * (1.0 + 0.3 * u), 0.72, 1) * lerpf(0.55, 1.0, u); o.visible = x > arena.x - 2.0 and x < arena.y + 2.0; _m[k].set_shader_parameter("apaga", 1.0 - smoothstep(0.70, 1.05, _t))
		if not o.visible or _t > 1.0: continue
		if randf() < dt * 26.0: Game.combate.fx.respingo(Vector3(x, Game.nivel.altura(x) + randf_range(0.5, 2.8), 0.2), Vector3(s, 0.1, 0), 6.0, 4, InkFx.AZUL, 0.06, 0.5, 0.2)
		for e: InkEnemy in _alcanca(x, 1.7):
			_fere(e, 12.0, 9.0, Vector3(x - s * 2.0, 0, 0)); if e.has_method("no_vento"): e.call("no_vento")
	if _t > 1.15: queue_free()
