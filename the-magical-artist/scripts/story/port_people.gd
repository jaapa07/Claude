class_name PortPeople
extends Node3D
## Quem chega quando o mar volta (pedido "O Ouro copia", capítulo 18): três pessoas no convés, cada uma com uma coisa só. Depois, gente morando no porto e um barco de vela desenhada.
const PORTO := [[35.6, -1.9, "festeiro", 1, 20.0, "parado"], [38.2, -1.6, "festeira", 3, -30.0, "fala_a"], [39.3, -1.9, "festeiro", 5, 40.0, "ri"], [47.6, -1.9, "festeira", 5, 0.0, "parado"], [54.4, -1.5, "festeiro", 3, -40.0, "fala_b"], [55.5, -1.9, "festeira", 1, 35.0, "palmas"]]
const MADEIRA := Color("8a5230")
var feito := false
var gente := {}                                 # "pe", "remo", "irma" -> FestivalBody
var coisa := {}                                 # "pe", "remo" -> [a primeira, a cópia]
var barco: Node3D
var vela: MeshInstance3D
var reto := false                               # com dois remos, o barco anda reto
var _t := 0.0
var _gira := 0.0
var _y := 0.0

func comeca(p: Dictionary, ja: bool) -> void:
	position = Vector3(p.x, Game.nivel.altura(p.x), -1.5); _y = Game.nivel.mar.y; feito = ja; barco = WorldKit.peca("mr_barquinho"); barco.top_level = true; add_child(barco); barco.scale = Vector3.ONE * 1.5
	if ja: porto(Game.dados.marcas.get("vela", [])); return
	for q: Array in [["pe", -1.9, "festeiro", 6, 0], ["remo", 0.0, "festeiro", 1, 1], ["irma", 1.9, "festeira", 3, 0]]: var b := _pessoa(q[2], q[3], q[4], Vector3(q[1], 0, 0), 0.0, "parado"); gente[q[0]] = b
	(gente.pe as Node3D).scale *= 0.80; coisa.pe = [_sandalia(), _sandalia()]; coisa.remo = [_remo(), _remo()]
	coisa.pe[0].position = Vector3(-1.9 - 0.12, 0.07, 0.62); coisa.remo[0].position = Vector3(-0.55, 0.95, 0.35)
	for k: String in coisa: coisa[k][1].visible = false; _doura(coisa[k][1])

func _pessoa(qual: String, roupa: int, pele: int, onde: Vector3, giro: float, clipe: String) -> FestivalBody:
	var b := FestivalBody.new(qual, -1, roupa, pele); add_child(b); b.position = onde; b.rotation_degrees.y = giro; b.ganha_rosto(roupa % 4); b.tinta(0.0); b.toca(clipe, 0.0); return b
func _bloco(no: Node3D, tam: Vector3, p: Vector3, cor: Color) -> void: var n := RunawayBook._caixa(tam, cor); no.add_child(n); n.position = p
func _sandalia() -> Node3D:
	var n := Node3D.new(); add_child(n); _bloco(n, Vector3(0.17, 0.05, 0.40), Vector3.ZERO, MADEIRA); for z: float in [-0.10, 0.10]: _bloco(n, Vector3(0.15, 0.06, 0.05), Vector3(0, -0.05, z), MADEIRA.darkened(0.3))
	for s: float in [-1.0, 1.0]: _bloco(n, Vector3(0.03, 0.03, 0.17), Vector3(0.045 * s, 0.045, 0.04), Color("c8452f")); n.get_child(-1).rotation.y = -0.45 * s
	_bloco(n, Vector3(0.05, 0.03, 0.05), Vector3(0.05, 0.04, -0.15), Color("f4e6c0")); return n      # a marca de um lado só: as duas saem iguais, do mesmo pé
func _remo() -> Node3D:
	var n := Node3D.new(); add_child(n); _bloco(n, Vector3(0.07, 1.65, 0.07), Vector3(0, -0.08, 0), MADEIRA); _bloco(n, Vector3(0.26, 0.55, 0.05), Vector3(0, 0.78, 0), MADEIRA.lightened(0.15)); _bloco(n, Vector3(0.265, 0.07, 0.055), Vector3(0, 0.66, 0), Color("c8452f")); return n
func _doura(n: Node3D) -> void: for c: MeshInstance3D in n.get_children(): var mt: StandardMaterial3D = c.material_override; mt.albedo_color = mt.albedo_color.lerp(Color("ffc832"), 0.45)

## O desenho do jogador (pontos de -1 a 1; null onde o pincel saiu da folha) vai para a vela, e o porto ganha moradores.
func porto(pontos: Array) -> void:
	feito = true; for b: Node3D in gente.values(): b.queue_free()
	gente.clear(); for l: Array in coisa.values(): for n: Node3D in l: n.queue_free()
	coisa.clear(); reto = true; for q: Array in PORTO: var b := _pessoa(q[2], q[3], int(q[0]) % 4, Vector3.ZERO, q[4], q[5]); b.global_position = Vector3(q[0], Game.nivel.altura(q[0]), q[1]); b.rotation_degrees.y = q[4]
	_vela(pontos)
func _vela(pontos: Array) -> void:
	var l := PackedVector2Array(); for q: Variant in pontos: l.append(Vector2.INF if q == null else Vector2(q[0], q[1]))
	vela = RunawayBook._caixa(Vector3(2.9, 2.5, 0.03), Color("fff6dc")); vela.top_level = true; add_child(vela); var mastro := RunawayBook._caixa(Vector3(0.08, 3.6, 0.08), Color("3a2450")); vela.add_child(mastro); mastro.position = Vector3(0, -0.45, -0.06)
	for y: float in [-1.27, 1.27]: var v := RunawayBook._caixa(Vector3(3.05, 0.08, 0.08), Color("3a2450")); vela.add_child(v); v.position.y = y
	if l.size() > 1: var d: MeshInstance3D = load("res://scripts/story/free_line.gd").traco(l, 0.08, Color("1f4fd8")); vela.add_child(d); d.position.z = 0.03; d.scale = Vector3.ONE * 1.1

func _process(dt: float) -> void:
	_t += dt; var mar: LivingSea = Game.nivel.mar; var x := position.x; var z := -9.5
	if feito: x = 42.0 + 1.6 * sin(_t * 0.16); z = -5.4
	elif reto: _gira += dt * 1.6; x = position.x - 3.0 + _gira; z = -9.5
	else: x += -3.0 + 1.5 * cos(_t * 1.3); z += 1.5 * sin(_t * 1.3)
	barco.global_position = Vector3(x, mar.y + 0.35 + mar.onda(x, z), z); barco.rotation.y = 0.0 if reto else -_t * 1.3 + PI / 2; barco.rotation.z = 0.05 * sin(_t * 1.4)
	if vela: vela.global_position = barco.global_position + Vector3(0, 2.3, 0); vela.rotation = Vector3(0, 0.12 * sin(_t * 0.5), barco.rotation.z)
