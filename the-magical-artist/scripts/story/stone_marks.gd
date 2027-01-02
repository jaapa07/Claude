class_name StoneMarks
extends Node3D
## As pedras em que a {sigrid} treinou (capítulo 12). Ficam na duna desde que o pedido vale; depois de lidas, os cortes guardam um resto de luz.
const LUGAR := [Vector2(-0.10, 0.34), Vector2(0.16, 0.08), Vector2(-0.14, -0.20), Vector2(0.14, -0.46)]
const RUMO := {"direita": Vector2(1, 0.10), "esquerda": Vector2(-1, 0.10), "cima": Vector2(0.10, 1), "baixo": Vector2(-0.10, -1)}
const ESCURO := Color("2c2440")
const GUARDADO := Color("3f6f9c")
var pedido: Dictionary
var pedras: Array = []                         # {no, face: Node3D, cortes: [nomes], riscos: [MeshInstance3D]}

func comeca(p: Dictionary, feito: bool) -> void:
	pedido = p
	for q: Dictionary in p.passos[0].pedras:
		var no := MeshInstance3D.new(); no.mesh = WorldKit.malha("rocha_b"); add_child(no); var e: float = q.get("tam", 0.85); no.scale = Vector3(e * 0.72, e, e * 0.5); no.rotation.y = deg_to_rad(q.get("gira", 0.0)); no.position = Vector3(q.x, Game.nivel.altura(q.x) - 0.1, q.z)
		var face := Node3D.new(); add_child(face); face.position = no.position + Vector3(0.0, 1.12 * e + 0.1, 0.62 * e); var l: Array = []
		for i in (q.cortes as Array).size(): var f := HammerBeat.fita(traco(q.cortes[i], i), 0.10, 1.0, 0.0, GUARDADO if feito else ESCURO); face.add_child(f); l.append(f)
		pedras.append({"no": no, "face": face, "cortes": q.cortes, "riscos": l})

static func traco(r: String, i: int) -> PackedVector2Array:
	var d: Vector2 = RUMO[r]; var o: Vector2 = LUGAR[i % LUGAR.size()]; var p := PackedVector2Array(); var n := Vector2(-d.y, d.x)
	for k in 13: var u := k / 12.0; p.append(o + d * (u - 0.5) * 0.52 + n * 0.05 * sin(PI * u))
	return p
func cor(k: int, i: int, c: Color) -> void: ((pedras[k].riscos[i] as MeshInstance3D).material_override as StandardMaterial3D).albedo_color = c
