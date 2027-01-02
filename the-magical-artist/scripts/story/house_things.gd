class_name HouseThings
extends Node3D
## O que três casas da vila do porto guardaram embaixo da areia (capítulo 11): cada coisa sem um pedaço, que o jogador pinta em Azul (house_keep.gd). Depois de feito, ficam à porta das casas até o fim do capítulo.
const AZUL := Color("2a6cff")
## peca; esc: tamanho na mão; giro; falta: o que a areia comeu (meio de cada triângulo); riscos: no plano da peça; z do plano; larg da fita; fica: [x, z, tamanho, giro] à porta; sobre: a peça do cenário em que ela fica
static var COISAS: Array = [
	{"peca": "dg_xicara", "esc": 2.6, "giro": -16.0, "z": 0.0, "larg": 0.034, "fica": [64.0, -3.6, 2.2, -14.0], "sobre": "caixote"},
	{"peca": "banquinho", "esc": 1.25, "giro": 10.0, "z": 0.065, "larg": 0.060, "fica": [66.7, -2.4, 1.25, 16.0]},
	{"peca": "guarda_chuva", "esc": 0.52, "giro": 0.0, "z": 0.0, "larg": 0.15, "fica": [71.0, -2.5, 0.66, 0.0]}]
static var _mt: ShaderMaterial
var _gira: Array = []
var _t := 0.0

static func _comeu(i: int, v: Vector3) -> bool:
	match i:
		0: return v.x > 0.13
		1: return v.y > 0.5 and v.z > 0.045
	return Vector2(v.x, v.z).length() < 0.06 and v.y < 2.5

static func riscos(i: int) -> Array:
	var l: Array = []
	match i:
		0:
			var a := PackedVector2Array(); for k in 17: var u := PI * k / 16.0; a.append(Vector2(0.122 + 0.085 * sin(u), 0.095 + 0.050 * cos(u)))
			l.append(a)
		1:
			for q in 2:                                                               # dois oitos deitados um sobre o outro: as quatro pás
				var a := PackedVector2Array(); var giro := PI * 0.25 + PI * 0.5 * q
				for k in 29: var u := TAU * k / 28.0; a.append(Vector2(0.42, 0.66) + Vector2(0.19 * sin(u), 0.085 * sin(u * 2.0)).rotated(giro))
				l.append(a)
		_:
			var a := PackedVector2Array(); for k in 17: var u := k / 16.0; a.append(Vector2(0.03 * sin(u * 6.0), lerpf(2.0, 0.06, u)))
			l.append(a)
	return l

## A peça sem o pedaço que falta. Sai da mesma malha do cenário: nada novo para baixar.
static func quebrada(i: int) -> Node3D:
	var c: Dictionary = COISAS[i]; var a: Array = WorldKit.malha(c.peca).surface_get_arrays(0).duplicate(); var v: PackedVector3Array = a[Mesh.ARRAY_VERTEX]; var ix: PackedInt32Array = a[Mesh.ARRAY_INDEX]; var fica := PackedInt32Array()
	for k in range(0, ix.size(), 3):
		if not _comeu(i, (v[ix[k]] + v[ix[k + 1]] + v[ix[k + 2]]) / 3.0): fica.append_array([ix[k], ix[k + 1], ix[k + 2]])
	a[Mesh.ARRAY_INDEX] = fica; var me := ArrayMesh.new(); me.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a); if _mt == null: _mt = WorldKit.material()
	var mi := MeshInstance3D.new(); mi.mesh = me; mi.material_override = _mt; mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; var n := Node3D.new(); n.add_child(mi); var pl := Node3D.new(); pl.name = "Plano"; pl.position.z = c.z; n.add_child(pl); n.scale = Vector3.ONE * float(c.esc); n.rotation_degrees.y = c.giro; return n

static func fitas(i: int, pl: Node3D) -> Array:
	return riscos(i).map(func(l: PackedVector2Array) -> MeshInstance3D: var f := HammerBeat.fita(l, COISAS[i].larg, 1.0, 0.0, AZUL); pl.add_child(f); f.position.z = 0.004 * pl.get_child_count(); return f)

func comeca(_p: Dictionary, feito: bool) -> void:
	name = "CoisasDaCasa"; if feito: for i in COISAS.size(): var n := quebrada(i); add_child(n); fitas(i, n.get_node("Plano")); n.transform = lugar(i); guarda(i, n)

static func lugar(i: int) -> Transform3D:
	var f: Array = COISAS[i].fica; var y := Game.nivel.altura(f[0]) + 0.02
	if COISAS[i].has("sobre"): for q: Node3D in Game.nivel.pecas.get(COISAS[i].sobre, []): if absf(q.global_position.x - float(f[0])) < 0.6 and q is MeshInstance3D: y = ((q as MeshInstance3D).global_transform * (q as MeshInstance3D).mesh.get_aabb()).end.y
	return Transform3D(Basis.from_euler(Vector3(0, deg_to_rad(f[3]), 0)).scaled(Vector3.ONE * float(f[2])), Vector3(f[0], y, f[1]))

## A partir daqui ela mora à porta. As pás do catavento giram: o vento voltou a ter o que fazer.
func guarda(i: int, n: Node3D) -> void:
	if i != 1: return
	var eixo := Node3D.new(); var pl: Node3D = n.get_node("Plano"); pl.add_child(eixo); eixo.position = Vector3(0.42, 0.66, 0); for f: Node in pl.get_children(): if f is MeshInstance3D: f.reparent(eixo)
	_gira.append(eixo)

func _process(dt: float) -> void: _t += dt; for e: Node3D in _gira: e.rotation.z -= dt * (1.6 + 1.1 * sin(_t * 0.7))
