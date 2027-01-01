class_name Workshop
extends Node3D
## A oficina do Escultor (capítulo 26): as estátuas que ele errou e os vãos onde o gelo do teto cai sem parar.
## Enquanto o tempo anda, os blocos despencam. Quando ele para (scripts/world/still_time.gd), cada coluna fica no ar na altura do chão e dá para pisar.

static var uma: Workshop
const COLUNA := 2.2
var nivel: WorldLevel
var vaos: Array[Dictionary] = []
var _andou := true

func monta(w: WorldLevel, d: Dictionary) -> void:
	nivel = w; uma = self; name = "Oficina"; w.add_child(self); process_priority = 5
	for e: Array in d.get("estatuas", []): _estatua(e)
	for q: Dictionary in d.get("quedas", []): _vao(q)
	if d.has("janela"): _janela(d.janela)

## A janela dela: duas folhas de papel. janela(0) fechada, janela(1) aberta.
var folhas: Array[Node3D] = []
func _janela(q: Array) -> void:
	for s: float in [-1.0, 1.0]: var n := Node3D.new(); add_child(n); n.position = Vector3(float(q[0]) + s * 1.40, nivel.terreno(q[0]) + 1.24, float(q[1]) + 0.20); var mi := MeshInstance3D.new(); mi.mesh = WorldKit.malha("of_batedor"); mi.set_surface_override_material(0, WorldKit.pintado("of_batedor") if WorldKit.pintado("of_batedor") else WorldKit.material()); n.add_child(mi); mi.scale.x = -s; folhas.append(n)
func janela(u: float) -> void: for k in folhas.size(): folhas[k].rotation.y = (1.0 if k == 0 else -1.0) * -2.0 * u

## O que ele pinta no instante parado fica: os blocos do vão `i` viram ponte para sempre.
func prende(i: int) -> void: var v := vaos[i]; v.preso = true; (v.corpo as StaticBody3D).collision_layer = 1; for b: Dictionary in v.blocos: (b.no as Node3D).position = Vector3(b.x, b.y, 0.0); (b.no as Node3D).rotation = Vector3.ZERO

## Uma estátua dela: o corpo da festa, todo de gelo, parado num instante que não é o certo. [x, movimento, instante, rosto (não usado), plaquinha]
static func gelo(cor := 0.0) -> ShaderMaterial: var m := ShaderMaterial.new(); m.shader = load("res://assets/environments/gelo/casca.gdshader"); m.set_shader_parameter("cresce", 9.0); m.set_shader_parameter("derrete", cor); return m
func _estatua(e: Array) -> void:
	var y := nivel.terreno(e[0]); var b := FestivalBody.new("festeira", -1, 0, 0); add_child(b); b.position = Vector3(e[0], y + 0.60, -2.9); b.rotation_degrees.y = 12.0; b.scale = Vector3.ONE * 1.5; var mt := gelo()
	for m in InkMaterials.malhas(b.modelo): for s in m.mesh.get_surface_count(): m.set_surface_override_material(s, mt)
	b.ap.play(e[1], 0.0); b.ap.seek(b.ap.current_animation_length * float(e[2]), true); b.ap.pause(); b.process_mode = Node.PROCESS_MODE_DISABLED
	var l := Label3D.new(); l.font = UiKit.fonte("titulo"); l.text = e[4]; l.font_size = 40; l.pixel_size = 0.0036; l.outline_size = 0; l.modulate = Color("2a2450"); add_child(l); l.position = Vector3(e[0], y + 0.40, -2.30)

func _vao(q: Dictionary) -> void:
	var n := roundi((float(q.b) - float(q.a)) / COLUNA); var larg := (float(q.b) - float(q.a)) / n; var l: Array = []; var corpo := StaticBody3D.new(); corpo.collision_layer = 0; add_child(corpo)
	for i in n:
		var x := float(q.a) + larg * (i + 0.5); var y := nivel.terreno(x); var mi := MeshInstance3D.new(); mi.mesh = WorldKit.malha("of_cai"); mi.set_surface_override_material(0, WorldKit.nevado("of_cai")); add_child(mi); mi.scale = Vector3(larg / 2.5 * 0.96, 1.0, 1.0)
		var cs := CollisionShape3D.new(); var s := BoxShape3D.new(); s.size = Vector3(larg + 0.02, 0.8, 9.0); cs.shape = s; corpo.add_child(cs); cs.position = Vector3(x, y - 0.4, 0); l.append({"no": mi, "x": x, "y": y, "f": fposmod(i * 0.37, 1.0)})
	vaos.append({"a": q.a, "b": q.b, "blocos": l, "corpo": corpo, "preso": false})

func _process(dt: float) -> void:
	var anda := not StillTime.parado(); var j := Game.jogador; if j == null: return
	for v in vaos:
		if v.preso or absf((v.a + v.b) * 0.5 - j.global_position.x) > 34.0: continue
		if anda != _andou: (v.corpo as StaticBody3D).collision_layer = 0 if anda else 1
		for b: Dictionary in v.blocos:
			var no: Node3D = b.no
			if anda:
				b.f = b.f + dt / 1.7; if b.f >= 1.0: b.f -= 1.0
				var u: float = b.f; no.position = Vector3(b.x, b.y + 11.0 - 26.0 * u * u, 0.0); no.rotation = Vector3(0.10 * sin(u * 9.0), 0, 0.14 * sin(u * 7.0 + b.x))
			elif _andou: no.position = Vector3(b.x, b.y, 0.0); no.rotation = Vector3.ZERO; b.f = sqrt(11.0 / 26.0)      # o clarão do instante cobre o ajuste: cada um para na altura do chão
	_andou = anda
func _exit_tree() -> void: if uma == self: uma = null
