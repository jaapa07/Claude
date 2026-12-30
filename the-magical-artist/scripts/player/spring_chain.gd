class_name SpringChain
extends RefCounted
## Cadeia de ossos que balança com inércia: cabelo, capa, faixas, caudas. A ponta de cada osso é simulada no mundo,
## volta para a pose de repouso por rigidez, sente gravidade e vento e desvia das esferas do corpo.

var skel: Skeleton3D
var ids: PackedInt32Array
var eixos: PackedVector3Array      # do osso até a ponta, no espaço do osso
var rests: Array[Transform3D] = []
var rigidez := 3.0
var arrasto := 0.25
var gravidade := 0.5
var raio := 0.03
var _p: PackedVector3Array
var _a: PackedVector3Array
var _pronto := false
var _dt := 0.0                      # o passo anterior: quando o tempo afrouxa ou o quadro atrasa, a velocidade guardada é a mesma

func _init(s: Skeleton3D, nomes: Array, pontas: Array, rig: float, arr: float, gr: float, r: float) -> void:
	skel = s; rigidez = rig; arrasto = arr; gravidade = gr; raio = r
	for i in nomes.size():
		var b := skel.find_bone(nomes[i]); ids.append(b); rests.append(skel.get_bone_rest(b)); var v: Array = pontas[i]; eixos.append(Vector3(v[0], v[1], v[2]))
	_p.resize(ids.size()); _a.resize(ids.size())

func reinicia() -> void: _pronto = false

## `mundo`: transformação global do esqueleto; `esferas`: [centro (Vector3), raio, ...] já no mundo.
func passo(dt: float, mundo: Transform3D, vento: Vector3, esferas: PackedVector3Array, raios: PackedFloat32Array) -> void:
	var pai := skel.get_bone_parent(ids[0]); var g := mundo * skel.get_bone_global_pose(pai); var esc := mundo.basis.get_scale().x; var k := dt * 60.0; var fica := pow(1.0 - arrasto, k) * (minf(dt / _dt, 3.0) if _dt > 0.0 else 1.0); _dt = dt
	for i in ids.size():
		var base := g * rests[i]; var cab := base.origin; var e := base.basis * eixos[i]; var l := e.length(); var dr := e / l
		if not _pronto or _p[i].distance_squared_to(cab) > 25.0 * l * l + 4.0: _p[i] = cab + e; _a[i] = _p[i]
		var t := _p[i]; var nx := t + (t - _a[i]) * fica + (dr * rigidez + Vector3(0, -gravidade, 0) + vento) * dt * esc
		nx = cab + (nx - cab).normalized() * l
		if raio > 0.0:
			for j in esferas.size():
				var d := nx - esferas[j]; var r := raios[j] + raio * esc
				if d.length_squared() < r * r: nx = esferas[j] + d.normalized() * r; nx = cab + (nx - cab).normalized() * l
		_a[i] = t; _p[i] = nx
		var gb := Basis(Quaternion(dr, (nx - cab).normalized())) * base.basis
		skel.set_bone_pose_rotation(ids[i], (g.basis.inverse() * gb).orthonormalized().get_rotation_quaternion()); g = Transform3D(gb, cab)
	_pronto = true
