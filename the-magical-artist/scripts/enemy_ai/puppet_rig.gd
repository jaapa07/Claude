class_name PuppetRig
extends RefCounted
## O esqueleto dos bonecos do capítulo 8 (tools/arte/palco/bonecos.py): peças rígidas, todas soltas da raiz. Aqui elas são articuladas por contas, caem desmontadas e são puxadas de volta pelos fios.
## `alvo[nome]` = giro da peça em graus, em relação à peça de cima. `fixa[nome]` = lugar exato (as mãos do Contrarregra, a cruzeta).

const TOM := {"borda": Color("8a48ff"), "veio": Color("6a2ad8"), "plano": Color("2c1468"), "cor": Color("6a34d8")}
var skel: Skeleton3D
var mats: Array[ShaderMaterial] = []
var ordem: Array = []                           # [nome, de cima]
var ids := {}
var rest := {}
var alvo := {}
var giro := {}
var fixa := {}
var raiz := Transform3D.IDENTITY                # onde está o corpo, em relação ao chão que ele pisa
var g := {}                                     # nome -> lugar da peça agora
var cacos := {}                                 # nome -> [lugar, velocidade, eixo, giro]
var solto := 0.0                               # 1 = desmontado no chão, 0 = inteiro

func _init(dono: Node3D, arq: String, pecas: Array, escala := 1.0) -> void:
	var m: Node3D = (load("res://assets/creatures/%s.glb" % arq) as PackedScene).instantiate(); dono.add_child(m); m.scale = Vector3.ONE * escala; skel = m.find_children("*", "Skeleton3D", true, false)[0]; ordem = pecas
	for mi in InkMaterials.malhas(m):
		mi.extra_cull_margin = 6.0; var mt := ShaderMaterial.new(); mt.shader = load("res://assets/creatures/raiva/corpo.gdshader"); mt.set_shader_parameter("tex", load("res://assets/creatures/palco_cor.png")); var o := ShaderMaterial.new(); o.shader = load("res://assets/creatures/raiva/contorno.gdshader"); mt.next_pass = o; mi.material_override = mt; mats.append(mt)
	ShadowKit.bicho(m, "res://assets/creatures/" + arq, mats[-1])
	for p: Array in ordem: var i := skel.find_bone(p[0]); ids[p[0]] = i; rest[p[0]] = skel.get_bone_global_rest(i).origin; alvo[p[0]] = Vector3.ZERO; giro[p[0]] = Vector3.ZERO

func param(n: StringName, v: Variant) -> void: for m in mats: InkMaterials.ajusta(m, n, v)
func cores() -> void: for k: String in TOM: param(k, TOM[k])
func poe(d: Dictionary) -> void: for k: String in d: alvo[k] = d[k]

## Anda `k` do caminho até a pose pedida e monta o corpo.
func aplica(k := 1.0) -> void:
	for p: Array in ordem:
		var n: String = p[0]; var c: String = p[1]; giro[n] = (giro[n] as Vector3).lerp(alvo[n], k); var b := Basis.from_euler((giro[n] as Vector3) * PI / 180.0); var t: Transform3D
		if fixa.has(n): t = fixa[n]
		elif c == "": t = raiz * Transform3D(b, rest[n])
		else: t = (g[c] as Transform3D) * Transform3D(b, rest[n] - rest[c])
		g[n] = t; var q := t
		if solto > 0.0 and cacos.has(n): var e: Transform3D = cacos[n][0]; q = Transform3D(Basis(t.basis.get_rotation_quaternion().slerp(e.basis.get_rotation_quaternion(), solto)), t.origin.lerp(e.origin, solto))
		skel.set_bone_pose_position(ids[n], q.origin); skel.set_bone_pose_rotation(ids[n], q.basis.get_rotation_quaternion())

## As peças se soltam e voam com o golpe (`dir`, já no espaço do boneco).
func desmonta(dir: Vector3, forca := 2.2) -> void:
	solto = 1.0; cacos.clear()
	for p: Array in ordem: var v := (dir * randf_range(0.4, 1.2) + Vector3(randf_range(-0.7, 0.7), randf_range(0.6, 1.8), randf_range(-0.5, 0.5))) * forca; cacos[p[0]] = [g.get(p[0], Transform3D(Basis(), rest[p[0]])), v, Vector3(randf_range(-1, 1), randf_range(-1, 1), randf_range(-1, 1)).normalized(), randf_range(4.0, 11.0)]
func cai(dt: float) -> bool:
	var parado := true
	for n: String in cacos:
		var c: Array = cacos[n]; var t: Transform3D = c[0]; var v: Vector3 = c[1]; if t.origin.y <= 0.13 and absf(v.y) < 0.4 and v.length() < 0.3: continue
		parado = false; v.y -= 15.0 * dt; t.origin += v * dt; t.basis = Basis(c[2], c[3] * dt) * t.basis
		if t.origin.y < 0.12: t.origin.y = 0.12; v = Vector3(v.x * 0.45, -v.y * 0.28, v.z * 0.45); c[3] *= 0.35
		c[0] = t; c[1] = v
	return parado
## Um tranco dos fios: as peças pulam sem se juntar.
func puxao(k: float) -> void: for n: String in cacos: cacos[n][1] = Vector3(randf_range(-0.3, 0.3), randf_range(1.0, 2.2) * k, 0); cacos[n][0].origin.y += 0.02

## Uma peça comprida que vai de `a` até `b`: em repouso ela pende para baixo.
static func estica(a: Vector3, b: Vector3, frente := Vector3.BACK) -> Transform3D:
	var y := (a - b).normalized(); var x := y.cross(frente); if x.length() < 0.05: x = y.cross(Vector3.UP)
	x = x.normalized(); return Transform3D(Basis(x, y, x.cross(y)), a)
## Cotovelo de um braço de duas partes, dobrando para o lado de `fora`.
static func cotovelo(s: Vector3, m: Vector3, a: float, b: float, fora: Vector3) -> Vector3:
	var d := m - s; var l := clampf(d.length(), 0.05, (a + b) * 0.999); var e := d.normalized(); var x := (a * a - b * b + l * l) / (2.0 * l); var h := sqrt(maxf(a * a - x * x, 0.0)); var f := (fora - e * fora.dot(e)).normalized(); return s + e * x + f * h
