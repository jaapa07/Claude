class_name Inimigo
extends Node3D
## Criatura do Véu. Cada uma tem um elemento: a magia que vence esse elemento causa o dobro de dano,
## a do mesmo elemento causa metade (roda: Água › Fogo › Ar › Terra › Água).
## Comportamento: vaga perto do acampamento, persegue o mago ao vê-lo, ataca à distância ou corpo a corpo,
## e volta para casa (curando-se) se for longe demais. O Guardião troca de elemento de tempos em tempos.
## O corpo é modelado em código (Formas) com o mesmo material cartoon do mago e animado por peças.

signal morreu(i: Inimigo)

const BARRA := preload("res://shaders/barra_vida.gdshader")

var gerente: Inimigos
var tipo := ""
var chefe := false
var anda := false  # corpo com pernas e braços (Golem, Cepo, Sentinela)
var fase := 0
var d: Dictionary = {}
var el := ""
var hp := 1.0
var hp_max := 1.0
var raio_alvo := 0.8
var altura_alvo := 1.2
var meia_altura := 1.0
var miravel := true
var casa := Vector3.ZERO
var estado := "vagando"
var destino := Vector3.ZERO
var cd_ataque := 1.5
var preparo := 0.0
var empurrao := Vector3.ZERO
var morto := false
var visto := false
var corpo: Node3D
var partes := {}
var mats: Array[ShaderMaterial] = []
var mat_elemento: ShaderMaterial
var barra: MeshInstance3D
var mat_barra: ShaderMaterial
var nome: Label3D
var luz: OmniLight3D
var particulas: Array[CPUParticles3D] = []
var orbes: Array[Node3D] = []
var _t := 0.0
## Velocidade média no chão (a mira antecipa o movimento).
var ritmo := Vector3.ZERO
var _flash := 0.0
var _troca := 8.0
var _anel_slam: MeshInstance3D
var _atirando := false
var _esticar := 0.0
var _realce := 0.0
var _recente := 1.0
var _golpe_t := 0.0
var _andar := 0.0
var _pos_ant := Vector3.ZERO


func iniciar(g: Inimigos, t: String, pos: Vector3) -> void:
	gerente = g
	tipo = t
	d = Inimigos.TIPOS[t]
	el = d["el"] if d["el"] != "ciclo" else "fogo"
	chefe = d.get("chefe", false)
	anda = d.get("anda", false)
	hp_max = float(d["hp"])
	hp = hp_max
	var esc: float = d.get("escala", 1.0)
	raio_alvo = 0.8 * esc
	altura_alvo = float(d["alvo"]) * esc
	meia_altura = float(d.get("meia", 1.0)) * esc
	casa = pos
	destino = pos
	_t = randf() * 10.0
	_montar()
	global_position = pos


# ------------------------------------------------------------ corpo
## Material cartoon (o mesmo do mago). `brilho`: cor que a peça emite.
func _toon(cor: Color, brilho := Color.BLACK, contorno := true, duplo := false) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = Materiais.TOON_DUPLO if duplo else Materiais.TOON
	m.set_shader_parameter("cor", cor)
	m.set_shader_parameter("emissao", brilho)
	if contorno:
		m.next_pass = _mat_contorno()
	mats.append(m)
	return m


static var _contorno: ShaderMaterial


static func _mat_contorno() -> ShaderMaterial:
	if _contorno == null:
		_contorno = ShaderMaterial.new()
		_contorno.shader = Materiais.CONTORNO
		_contorno.set_shader_parameter("espessura", 0.018)
	return _contorno


func _no(pos: Vector3, pai: Node3D = null) -> Node3D:
	var n := Node3D.new()
	n.position = pos
	(pai if pai else corpo).add_child(n)
	return n


func _peca(mesh: Mesh, mat: Material, pos: Vector3, esc := Vector3.ONE, pai: Node3D = null, rot := Vector3.ZERO) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	mi.mesh = mesh
	mi.material_override = mat
	mi.position = pos
	mi.scale = esc
	mi.rotation = rot
	(pai if pai else corpo).add_child(mi)
	return mi


## Pedra facetada com contorno liso por fora.
func _rocha(raios: Vector3, semente: int, mat: Material, pos: Vector3, pai: Node3D = null, rot := Vector3.ZERO) -> MeshInstance3D:
	var mi := _peca(Formas.pedra(raios, semente), mat, pos, Vector3.ONE, pai, rot)
	var c := _peca(Formas.pedra(raios, semente, false), _mat_contorno(), Vector3.ZERO, Vector3.ONE, mi)
	c.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	return mi


func _esfera(r: float, seg := 14) -> SphereMesh:
	var s := SphereMesh.new()
	s.radius = r
	s.height = r * 2
	s.radial_segments = seg
	s.rings = maxi(4, seg / 2)
	return s


func _aro(r: float, esp: float) -> TorusMesh:
	var a := TorusMesh.new()
	a.inner_radius = r - esp
	a.outer_radius = r + esp
	a.rings = 32
	a.ring_segments = 8
	return a


func _fluxo(cores: Array, tam: float, vida: float, qtd: int, pos: Vector3, sobe: float, raio: float, aditivo := true) -> CPUParticles3D:
	var p := gerente.magias._particulas(qtd, cores, tam, vida, aditivo)
	p.emission_shape = CPUParticles3D.EMISSION_SHAPE_SPHERE
	p.emission_sphere_radius = raio
	p.direction = Vector3.UP
	p.spread = 25
	p.initial_velocity_min = sobe * 0.5
	p.initial_velocity_max = sobe
	p.gravity = Vector3.ZERO
	p.position = pos
	p.emitting = true
	corpo.add_child(p)
	particulas.append(p)
	return p


## Par de olhos ovais; `inclina` > 0 deixa a expressão brava.
func _olhos(pai: Node3D, pos: Vector3, tam: Vector3, mat: Material, inclina := 0.0) -> void:
	for lado in [-1.0, 1.0]:
		_peca(_esfera(1.0, 12), mat, Vector3(pos.x * lado, pos.y, pos.z), tam, pai, Vector3(0, 0, -inclina * lado))


func _montar() -> void:
	corpo = Node3D.new()
	add_child(corpo)
	var v: float = d["voo"]
	partes = {"base": _no(Vector3(0, v, 0))}
	match tipo:
		"fagulha": _montar_fagulha()
		"ondina": _montar_ondina()
		"golem": _montar_golem()
		"silfo": _montar_silfo()
		"cepo": _montar_cepo()
		"sentinela": _montar_sentinela()
		"gelido": _montar_gelido()
		"lobo": _montar_lobo()
		"wyvern": _montar_wyvern()
		"guardiao": _montar_guardiao()
		"arauto": _montar_arauto()
	var esc: float = d.get("escala", 1.0)
	luz = OmniLight3D.new()
	luz.light_color = d["cor"]
	luz.light_energy = 0.7 if not chefe else 1.8
	luz.omni_range = 4.0 * esc
	luz.position = Vector3(0, v + 0.3, -0.8)
	corpo.add_child(luz)
	# nasce crescendo
	corpo.scale = Vector3.ONE * 0.01
	create_tween().tween_property(corpo, "scale", Vector3.ONE * esc, 0.55).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	# barra de vida e nome (aparecem quando o mago se aproxima)
	var q := QuadMesh.new()
	q.size = Vector2(1.54, 0.17)
	barra = MeshInstance3D.new()
	barra.mesh = q
	mat_barra = ShaderMaterial.new()
	mat_barra.shader = BARRA
	mat_barra.render_priority = 2
	barra.material_override = mat_barra
	barra.position.y = float(d["topo"]) * esc
	barra.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	barra.visible = false
	add_child(barra)
	nome = Label3D.new()
	nome.font = Hud.fonte("Nunito", 750)
	nome.font_size = 40
	nome.outline_size = 12
	nome.pixel_size = 0.006
	nome.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	nome.no_depth_test = true
	nome.position.y = barra.position.y + 0.28
	nome.visible = false
	add_child(nome)
	_atualizar_nome()


func _montar_fagulha() -> void:
	var b: Node3D = partes["base"]
	var chama := func(p: Vector3) -> Vector3:
		return p + Vector3(pow(maxf(0.0, p.y), 2.0) * 0.4, 0, pow(maxf(0.0, p.y), 2.0) * 0.25)
	var gota := Formas.torno([Vector2(0, -0.44), Vector2(0.2, -0.4), Vector2(0.36, -0.24), Vector2(0.42, -0.02), Vector2(0.36, 0.2), Vector2(0.23, 0.42), Vector2(0.1, 0.66), Vector2(0, 0.9)], 16, chama)
	_peca(gota, _toon(Color("f2591a"), Color(0.42, 0.07, 0.0)), Vector3.ZERO, Vector3.ONE, b)
	var m2 := _toon(Color("ff9a26"), Color(0.45, 0.16, 0.0))
	partes["linguas"] = []
	for k in 3:
		var l := _no(Vector3([-0.26, 0.26, 0.0][k], 0.12, [0.06, 0.06, 0.24][k]), b)
		_peca(gota, m2, Vector3(0, 0.12, 0), Vector3.ONE * 0.5, l, Vector3(0, [PI, 0.0, -PI / 2][k], 0))
		l.rotation = Vector3([0.0, 0.0, 0.55][k], 0, [0.6, -0.6, 0.0][k])
		partes["linguas"].append(l)
	# barriga e rosto
	_peca(_esfera(1.0), _toon(Color("ffd860"), Color(0.5, 0.3, 0.02), false), Vector3(0, -0.13, -0.16), Vector3(0.29, 0.25, 0.27), b)
	var escuro := _toon(Color("2a0c08"), Color.BLACK, false)
	_olhos(b, Vector3(0.14, 0.1, -0.37), Vector3(0.065, 0.1, 0.045), escuro, 0.25)
	_olhos(b, Vector3(0.12, 0.14, -0.41), Vector3(0.022, 0.028, 0.02), _toon(Color.WHITE, Color(0.9, 0.9, 0.9), false))
	_peca(_esfera(1.0), escuro, Vector3(0, -0.07, -0.42), Vector3(0.085, 0.045, 0.03), b)
	for lado in [-1.0, 1.0]:
		var br := _no(Vector3(0.5 * lado, -0.08, -0.12), b)
		_peca(gota, m2, Vector3.ZERO, Vector3.ONE * 0.3, br, Vector3(0, 0, -0.7 * lado))
		partes["braco%d" % int(lado)] = br
	_fluxo([Color("ff7a1e"), Color("ffb040")], 0.13, 0.8, 14, Vector3(0, float(d["voo"]) + 0.3, 0), 1.6, 0.35)


func _montar_ondina() -> void:
	var b: Node3D = partes["base"]
	var onda := func(p: Vector3) -> Vector3:
		return p + Vector3(0, 0, pow(maxf(0.0, p.y - 0.2), 2.0) * 0.95)
	var azul := _toon(Color("2272cc"), Color(0.0, 0.07, 0.2))
	var claro := _toon(Color("8fdcff"), Color(0.05, 0.2, 0.3), false)
	_peca(Formas.torno([Vector2(0, -0.86), Vector2(0.42, -0.84), Vector2(0.6, -0.72), Vector2(0.46, -0.56), Vector2(0.3, -0.34), Vector2(0.34, -0.1), Vector2(0.46, 0.14), Vector2(0.44, 0.34), Vector2(0.3, 0.6), Vector2(0.15, 0.84), Vector2(0.05, 1.02), Vector2(0, 1.12)], 18, onda), azul, Vector3.ZERO, Vector3.ONE, b)
	_peca(_esfera(1.0), claro, Vector3(0, -0.2, -0.13), Vector3(0.23, 0.26, 0.24), b)
	# espuma na base
	partes["espuma"] = _no(Vector3(0, -0.74, 0), b)
	for k in 9:
		var a := TAU * k / 9.0
		_peca(_esfera(0.13, 8), claro, Vector3(cos(a) * 0.56, 0.02 * (k % 3), sin(a) * 0.56), Vector3.ONE * (0.8 + 0.35 * (k % 2)), partes["espuma"])
	# rosto: olhos brilhantes em fundo escuro, boca triste
	var escuro := _toon(Color("08183c"), Color.BLACK, false)
	_olhos(b, Vector3(0.17, 0.2, -0.4), Vector3(0.1, 0.12, 0.06), escuro, 0.3)
	_olhos(b, Vector3(0.165, 0.195, -0.45), Vector3(0.05, 0.07, 0.03), _toon(Color("d8fbff"), Color(0.6, 0.95, 1.0), false), 0.3)
	_peca(_esfera(1.0), escuro, Vector3(0, -0.01, -0.42), Vector3(0.05, 0.035, 0.03), b)
	# nadadeiras (orelhas e braços)
	var barb := _toon(Color("59c4f5"), Color(0.02, 0.15, 0.25), false, true)
	for lado in [-1.0, 1.0]:
		for k in 3:
			_peca(Formas.folha(0.2, 0.52 - 0.09 * k, 0.3), barb, Vector3(0.38 * lado, 0.28 - 0.08 * k, 0.05), Vector3.ONE, b, Vector3(0.2, 0, (-0.75 - 0.45 * k) * lado))
		var br := _no(Vector3(0.36 * lado, -0.14, -0.1), b)
		_peca(Formas.folha(0.26, 0.55, -0.35), barb, Vector3.ZERO, Vector3.ONE, br, Vector3(-0.5, 0, -2.0 * lado))
		partes["braco%d" % int(lado)] = br
	for k in 3:
		orbes.append(_peca(_esfera(0.09 + 0.02 * k, 10), claro, Vector3.ZERO, Vector3(1, 1.25, 1), b))


func _montar_golem() -> void:
	var b: Node3D = partes["base"]
	var p1 := _toon(Color("8a7b69"), Color.BLACK, false)
	var p2 := _toon(Color("6e6154"), Color.BLACK, false)
	var musgo := _toon(Color("5f9a3a"), Color.BLACK, true)
	var runa := _toon(Color("ffb648"), Color(1.0, 0.5, 0.08), false)
	var tronco := _no(Vector3(0, 0.75, 0), b)
	partes["tronco"] = tronco
	_rocha(Vector3(0.44, 0.34, 0.38), 3, p2, Vector3(0, 0, 0), tronco)
	_rocha(Vector3(0.74, 0.62, 0.56), 1, p1, Vector3(0, 0.58, 0.02), tronco)
	# runa no peito
	_peca(_aro(0.17, 0.028), runa, Vector3(0, 0.6, -0.53), Vector3(1, 0.6, 1), tronco, Vector3(PI / 2 - 0.08, 0, 0))
	_peca(_esfera(0.07, 8), runa, Vector3(0, 0.6, -0.54), Vector3(1, 1.5, 0.5), tronco)
	# cabeça enterrada nos ombros, com sobrancelha de pedra
	var cab := _no(Vector3(0, 1.12, -0.3), tronco)
	partes["cabeca"] = cab
	_rocha(Vector3(0.36, 0.32, 0.34), 5, p1, Vector3.ZERO, cab)
	_rocha(Vector3(0.36, 0.1, 0.13), 6, p2, Vector3(0, 0.1, -0.28), cab, Vector3(0.25, 0, 0))
	_rocha(Vector3(0.26, 0.11, 0.14), 8, p2, Vector3(0, -0.21, -0.23), cab)
	_olhos(cab, Vector3(0.13, -0.015, -0.33), Vector3(0.065, 0.045, 0.04), runa, 0.3)
	# musgo e capim nas costas, na cabeça e nos ombros
	var domo := Formas.torno([Vector2(1.0, -0.12), Vector2(1.04, 0.0), Vector2(0.8, 0.32), Vector2(0.42, 0.5), Vector2(0, 0.55)], 11, func(p: Vector3) -> Vector3: return p * (1.0 + 0.12 * sin(atan2(p.z, p.x) * 4.0)))
	_peca(domo, musgo, Vector3(0, 0.2, 0.05), Vector3(0.31, 0.24, 0.31), cab)
	_peca(domo, musgo, Vector3(0, 1.02, 0.18), Vector3(0.52, 0.26, 0.4), tronco)
	var capim := _toon(Color("7cc04a"), Color.BLACK, false, true)
	for k in 9:
		_peca(Formas.folha(0.07, 0.24 + 0.05 * (k % 3), 0.3), capim, Vector3(-0.32 + 0.08 * k, 1.13, 0.22 + 0.07 * (k % 2)), Vector3.ONE, tronco, Vector3(0.1, k * 1.3, 0.12 * (4 - k)))
	# cogumelos
	var chapeu := _toon(Color("d8452f"))
	var talo := _toon(Color("f4e6cc"))
	for q in [Vector3(0.3, 1.13, 0.1), Vector3(0.42, 1.08, 0.26)]:
		_peca(Formas.torno([Vector2(0.03, 0), Vector2(0.035, 0.14)], 8), talo, q, Vector3.ONE, tronco)
		_peca(Formas.torno([Vector2(0.11, 0.0), Vector2(0.09, 0.05), Vector2(0.05, 0.09), Vector2(0, 0.1)], 10), chapeu, q + Vector3(0, 0.12, 0), Vector3.ONE, tronco)
	for lado in [-1.0, 1.0]:
		var br := _no(Vector3(0.78 * lado, 0.88, 0), tronco)
		partes["braco%d" % int(lado)] = br
		_rocha(Vector3(0.36, 0.33, 0.36), 9 + int(lado), p1, Vector3(0.02 * lado, 0, 0), br)
		_peca(domo, musgo, Vector3(0.03 * lado, 0.16, 0.02), Vector3(0.29, 0.22, 0.29), br)
		_rocha(Vector3(0.19, 0.32, 0.2), 12, p2, Vector3(0.1 * lado, -0.45, -0.02), br)
		_rocha(Vector3(0.33, 0.33, 0.35), 14 + int(lado), p1, Vector3(0.12 * lado, -0.92, -0.06), br)
		var pe := _no(Vector3(0.3 * lado, 0.62, 0), b)
		partes["perna%d" % int(lado)] = pe
		_rocha(Vector3(0.22, 0.3, 0.24), 17, p2, Vector3(0, -0.2, 0), pe)
		_rocha(Vector3(0.29, 0.17, 0.36), 18, p1, Vector3(0, -0.47, -0.06), pe)


func _montar_silfo() -> void:
	var b: Node3D = partes["base"]
	var cauda := func(p: Vector3) -> Vector3:
		var k := maxf(0.0, -p.y)
		return Vector3(p.x + sin(k * 3.2) * 0.12, p.y * 0.75, p.z + k * k * 0.75)
	var verde := _toon(Color("6fd6ab"), Color(0.02, 0.16, 0.1))
	var claro := _toon(Color("d8fff0"), Color(0.12, 0.25, 0.2), false, true)
	_peca(Formas.torno([Vector2(0, -1.5), Vector2(0.05, -1.2), Vector2(0.1, -0.85), Vector2(0.17, -0.5), Vector2(0.25, -0.18), Vector2(0.31, 0.08), Vector2(0.28, 0.3), Vector2(0.16, 0.45), Vector2(0, 0.5)], 14, cauda), verde, Vector3.ZERO, Vector3.ONE, b)
	# máscara de porcelana
	var branco := _toon(Color("fbf6ea"), Color(0.08, 0.08, 0.07))
	_peca(_esfera(1.0, 18), branco, Vector3(0, 0.14, -0.2), Vector3(0.24, 0.29, 0.15), b)
	var escuro := _toon(Color("0f3a30"), Color.BLACK, false)
	_olhos(b, Vector3(0.095, 0.15, -0.325), Vector3(0.05, 0.085, 0.03), escuro, 0.45)
	var marca := _toon(Color("2fb886"), Color(0.03, 0.3, 0.2), false)
	_peca(_esfera(1.0, 8), marca, Vector3(0, 0.31, -0.31), Vector3(0.03, 0.065, 0.02), b)
	_olhos(b, Vector3(0.12, 0.0, -0.31), Vector3(0.05, 0.016, 0.02), marca, -0.35)
	# plumas da cabeça
	for lado in [-1.0, 1.0]:
		_peca(Formas.folha(0.17, 0.62, 0.7), claro, Vector3(0.13 * lado, 0.36, -0.02), Vector3.ONE, b, Vector3(0.3, 0, -0.45 * lado))
		_peca(Formas.folha(0.12, 0.42, 0.7), claro, Vector3(0.2 * lado, 0.26, 0.02), Vector3.ONE, b, Vector3(0.45, 0, -0.95 * lado))
		# asas de três penas
		var asa := _no(Vector3(0.22 * lado, 0.02, 0.08), b)
		partes["asa%d" % int(lado)] = asa
		for k in 4:
			_peca(Formas.folha(0.24, 0.95 - 0.16 * k, 0.12), claro if k % 2 == 0 else _toon(Color("9aeccb"), Color(0.03, 0.15, 0.1), false, true), Vector3(0, -0.05 * k, 0.03 * k), Vector3.ONE, asa, Vector3(0.25, 0, (-1.0 - 0.33 * k) * lado))
	# correntes de vento em volta
	var vento := _toon(Color("c8ffe8"), Color(0.25, 0.5, 0.4), false)
	for k in 2:
		orbes.append(_peca(_aro(0.62 + 0.12 * k, 0.011), vento, Vector3(0, -0.15 - 0.3 * k, 0.1 + 0.15 * k), Vector3.ONE, b, Vector3(0.35 - 0.6 * k, 0, 0.3)))


## Toco de árvore que criou pernas: anel de madeira no topo, cara entalhada e galhos por braços.
func _montar_cepo() -> void:
	var b: Node3D = partes["base"]
	var casca := _toon(Color("7a5638"))
	var escuro := _toon(Color("4e3524"))
	var miolo := _toon(Color("e0b878"), Color.BLACK, false)
	var brasa := _toon(Color("b8ff5a"), Color(0.4, 0.8, 0.1), false)
	var folhas := _toon(Color("5fae48"), Color.BLACK, false, true)
	var tr := _no(Vector3(0, 0.6, 0), b)
	partes["tronco"] = tr
	partes["altura"] = 0.6
	var nos := func(p: Vector3) -> Vector3:
		var a := atan2(p.z, p.x)
		var f := 1.0 + 0.09 * sin(a * 7.0 + p.y * 2.0)
		return Vector3(p.x * f, p.y + (0.12 * sin(a * 3.0) if p.y > 1.0 else 0.0), p.z * f)
	_peca(Formas.torno([Vector2(0, -0.1), Vector2(0.5, -0.05), Vector2(0.52, 0.3), Vector2(0.47, 0.7), Vector2(0.52, 1.12), Vector2(0.44, 1.14)], 22, nos), casca, Vector3.ZERO, Vector3.ONE, tr)
	_peca(Formas.torno([Vector2(0.47, 1.04), Vector2(0, 1.06)], 22, nos), miolo, Vector3.ZERO, Vector3.ONE, tr)
	for r in [0.14, 0.28]:
		_peca(_aro(r, 0.014), casca, Vector3(0, 1.08, 0), Vector3.ONE, tr)
	var cab := _no(Vector3(0, 0.62, -0.44), tr)
	partes["cabeca"] = cab
	_olhos(cab, Vector3(0.17, 0.1, -0.02), Vector3(0.1, 0.12, 0.06), _toon(Color("1a0e08"), Color.BLACK, false), 0.4)
	_olhos(cab, Vector3(0.17, 0.09, -0.07), Vector3(0.05, 0.06, 0.03), brasa, 0.4)
	for k in 5:  # boca serrilhada
		_peca(Formas.torno([Vector2(0.05, 0), Vector2(0, 0.13)], 5), miolo, Vector3(-0.2 + 0.1 * k, -0.2 + (0.1 if k % 2 else 0.0), -0.05), Vector3.ONE, cab, Vector3(PI if k % 2 else 0.0, 0, 0))
	_peca(_esfera(1.0), _toon(Color("1a0e08"), Color.BLACK, false), Vector3(0, -0.15, 0.0), Vector3(0.25, 0.09, 0.06), cab)
	var galho := Formas.torno([Vector2(0.1, 0), Vector2(0.075, 0.4), Vector2(0.09, 0.75), Vector2(0, 0.8)], 8)
	var dedo := Formas.torno([Vector2(0.045, 0), Vector2(0, 0.32)], 6)
	for lado in [-1.0, 1.0]:
		var br := _no(Vector3(0.5 * lado, 0.75, 0), tr)
		partes["braco%d" % int(lado)] = br
		_peca(galho, casca, Vector3.ZERO, Vector3.ONE, br, Vector3(PI, 0, 0.35 * lado))
		for k in 3:
			_peca(dedo, escuro, Vector3(0.27 * lado, -0.72, 0), Vector3.ONE, br, Vector3(PI + 0.5 * (k - 1), 0, 0.3 * lado))
		var pe := _no(Vector3(0.24 * lado, 0.55, 0), b)
		partes["perna%d" % int(lado)] = pe
		_peca(Formas.torno([Vector2(0.24, -0.55), Vector2(0.14, -0.35), Vector2(0.15, 0.05)], 8), escuro, Vector3.ZERO, Vector3.ONE, pe)
		_peca(Formas.torno([Vector2(0.07, 0), Vector2(0.05, 0.3), Vector2(0, 0.55)], 6), casca, Vector3(0.3 * lado, 1.02, 0.1), Vector3.ONE, tr, Vector3(0.2, 0, -0.5 * lado))
		for k in 4:
			_peca(Formas.folha(0.16, 0.3, 0.3), folhas, Vector3(0.46 * lado, 1.38, 0.18), Vector3.ONE, tr, Vector3(0.5, k * 1.6, 0.7))


## Armadura vazia movida por um vento antigo, com lâmina de pedra.
func _montar_sentinela() -> void:
	var b: Node3D = partes["base"]
	var aco := _toon(Color("b8b0a0"))
	var ouro := _toon(Color("dcae4c"), Color(0.14, 0.08, 0.0))
	var pano := _toon(Color("8a3038"), Color.BLACK, true, true)
	var vento := _toon(Color("b8ffe6"), Color(0.3, 0.9, 0.65), false)
	var vazio := _toon(Color("0c1614"), Color.BLACK, false)
	var tr := _no(Vector3(0, 0.95, 0), b)
	partes["tronco"] = tr
	partes["altura"] = 0.95
	_peca(Formas.torno([Vector2(0.3, 0), Vector2(0.34, 0.12), Vector2(0.5, 0.55), Vector2(0.52, 0.8), Vector2(0.3, 0.98), Vector2(0.2, 1.0)], 16), aco, Vector3.ZERO, Vector3(1, 1, 0.8), tr)
	_peca(_aro(0.34, 0.045), ouro, Vector3(0, 0.1, 0), Vector3(1, 1, 0.85), tr)
	_peca(Formas.torno([Vector2(0, -0.13), Vector2(0.1, 0), Vector2(0, 0.13)], 4, Callable(), true), vento, Vector3(0, 0.58, -0.42), Vector3.ONE, tr)
	_peca(Formas.folha(0.5, 0.85, 0.1), pano, Vector3(0, 0.1, -0.24), Vector3.ONE, tr, Vector3(PI + 0.12, 0, 0))
	_peca(Formas.folha(0.8, 1.25, 0.2), pano, Vector3(0, 0.92, 0.3), Vector3.ONE, tr, Vector3(PI - 0.2, 0, 0))
	var cab := _no(Vector3(0, 1.22, -0.02), tr)
	partes["cabeca"] = cab
	_peca(Formas.torno([Vector2(0.24, -0.2), Vector2(0.28, 0.05), Vector2(0.24, 0.25), Vector2(0, 0.42)], 14), aco, Vector3.ZERO, Vector3.ONE, cab)
	_peca(_esfera(1.0), vazio, Vector3(0, 0.03, -0.2), Vector3(0.2, 0.09, 0.1), cab)
	_olhos(cab, Vector3(0.085, 0.03, -0.29), Vector3(0.04, 0.026, 0.02), vento, 0.2)
	for k in 4:
		_peca(Formas.folha(0.16, 0.5 - 0.05 * k, 0.6), pano, Vector3(0, 0.36 - 0.04 * k, 0.05 + 0.07 * k), Vector3.ONE, cab, Vector3(0.3 + 0.3 * k, 0, 0))
	for lado in [-1.0, 1.0]:
		var br := _no(Vector3(0.56 * lado, 0.78, 0), tr)
		partes["braco%d" % int(lado)] = br
		_peca(Formas.torno([Vector2(0.3, -0.12), Vector2(0.28, 0.06), Vector2(0.14, 0.2), Vector2(0, 0.23)], 12), aco, Vector3.ZERO, Vector3.ONE, br, Vector3(0, 0, -0.3 * lado))
		_peca(_aro(0.29, 0.03), ouro, Vector3(0, -0.1, 0), Vector3.ONE, br, Vector3(0, 0, -0.3 * lado))
		_peca(_esfera(0.09, 8), vento, Vector3(0.06 * lado, -0.3, 0), Vector3.ONE, br)
		_peca(Formas.torno([Vector2(0.15, -0.35), Vector2(0.11, 0.05), Vector2(0.13, 0.1)], 10), aco, Vector3(0.08 * lado, -0.42, -0.02), Vector3.ONE, br)
		var pe := _no(Vector3(0.2 * lado, 0.9, 0), b)
		partes["perna%d" % int(lado)] = pe
		_peca(Formas.torno([Vector2(0.18, -0.88), Vector2(0.13, -0.5), Vector2(0.17, -0.05), Vector2(0.1, 0.05)], 10), aco, Vector3.ZERO, Vector3.ONE, pe)
		_peca(_esfera(1.0, 10), aco, Vector3(0, -0.82, -0.1), Vector3(0.15, 0.09, 0.25), pe)
	var esp := _no(Vector3(0.08, -0.82, -0.05), partes["braco1"])
	esp.rotation.x = -1.35
	_peca(Formas.torno([Vector2(0.0, 0.1), Vector2(0.15, 0.16), Vector2(0.13, 1.15), Vector2(0, 1.5)], 4, Callable(), true), aco, Vector3.ZERO, Vector3(1, 1, 0.35), esp)
	_peca(_aro(0.13, 0.04), ouro, Vector3(0, 0.12, 0), Vector3(1.4, 1, 0.8), esp)


## Espírito do inverno: coração de gelo dentro de uma saia de cristais, com lascas em órbita.
func _montar_gelido() -> void:
	var b: Node3D = partes["base"]
	var gelo := _toon(Color("8fdcff"), Color(0.04, 0.16, 0.26))
	var claro := _toon(Color("e4faff"), Color(0.12, 0.22, 0.28))
	var fundo := _toon(Color("123a66"), Color.BLACK, false)
	var luzente := _toon(Color("e8ffff"), Color(0.5, 0.95, 1.0), false)
	var lasca := Formas.torno([Vector2(0, -0.5), Vector2(0.13, 0.05), Vector2(0, 0.38)], 5, Callable(), true)
	_peca(Formas.torno([Vector2(0, -0.45), Vector2(0.24, -0.2), Vector2(0.4, 0.15), Vector2(0.34, 0.45), Vector2(0, 0.68)], 7, Callable(), true), gelo, Vector3.ZERO, Vector3.ONE, b)
	_peca(_esfera(1.0), fundo, Vector3(0, 0.2, -0.22), Vector3(0.25, 0.22, 0.15), b)
	_olhos(b, Vector3(0.1, 0.23, -0.35), Vector3(0.055, 0.04, 0.03), luzente, 0.4)
	for k in 7:  # coroa
		var a := PI * (k + 0.5) / 7.0
		_peca(lasca, claro, Vector3(cos(a) * 0.32, 0.55 + sin(a) * 0.1, 0.12), Vector3(0.7, 0.7 + 0.5 * sin(a), 0.7), b, Vector3(0.25, 0, a - PI / 2))
	var saia := _no(Vector3(0, -0.35, 0), b)
	partes["saia"] = saia
	for k in 8:
		var a := TAU * k / 8.0
		_peca(lasca, gelo if k % 2 else claro, Vector3(cos(a) * 0.3, -0.12, sin(a) * 0.3), Vector3(1.1, 1.3, 1.1), saia, Vector3(sin(a) * -0.45, 0, cos(a) * 0.45))
	for k in 5:
		orbes.append(_peca(lasca, claro, Vector3.ZERO, Vector3.ONE * 0.5, b))
	_fluxo([Color.WHITE, Color("c8f0ff")], 0.1, 1.4, 12, Vector3(0, float(d["voo"]), 0), -0.7, 0.6)


## Monta uma criatura do kit de assets (assets/kit): cada peça solta vira um nó que gira pela junta.
## `junta`: Callable(peça) -> [nome da parte ou "", ponto da junta].
func _do_kit(arquivo: String, cores: Array, junta: Callable) -> void:
	var b: Node3D = partes["base"]
	var cena := (load("res://assets/kit/%s.glb" % arquivo) as PackedScene).instantiate()
	var mi: MeshInstance3D = cena if cena is MeshInstance3D else cena.find_children("*", "MeshInstance3D", true, false)[0]
	var ms: Array = []
	for c in cores:
		ms.append(_toon(c[0], c[1]))
	# o kit olha para +Z e o jogo para -Z
	var giro := _no(Vector3.ZERO, b)
	giro.rotation.y = PI
	for p in Formas.ilhas(mi.mesh):
		var j: Array = junta.call(p)
		var no := _no(j[1], giro)
		_peca(p["malha"], ms[p["sup"]], p["centro"] - j[1], Vector3.ONE, no)
		if j[0] != "":
			partes[j[0]] = no
	cena.free()


## Lobo das Sombras (modelo do kit), com as quatro pernas, a cabeça e o rabo soltos.
func _montar_lobo() -> void:
	_do_kit("lobo", [[Color("4a3a66"), Color(0.02, 0.0, 0.05)], [Color("a050e0"), Color(0.2, 0.04, 0.35)], [Color("ff9aff"), Color(1.0, 0.3, 1.0)]], func(p: Dictionary) -> Array:
		var c: Vector3 = p["centro"]
		if p["min"].y < 0.05:
			return ["pata%d%d" % [1 if c.x > 0 else 0, 1 if c.z > 0 else 0], Vector3(c.x, p["max"].y, c.z)]
		return ["", c])
	_fluxo([Color("3a2058"), Color("7a3ab8")], 0.45, 1.0, 12, Vector3(0, 0.8, 0.4), 0.5, 0.4, false)


## Wyvern de Cristal (modelo do kit), voando: asas batem pelo ombro.
func _montar_wyvern() -> void:
	_do_kit("wyvern", [[Color("2fa8b8"), Color(0.0, 0.08, 0.1)], [Color("8fe8f0"), Color(0.05, 0.2, 0.24)], [Color("eafcff"), Color(0.25, 0.5, 0.55)]], func(p: Dictionary) -> Array:
		var c: Vector3 = p["centro"]
		if p["max"].x - p["min"].x > 0.9 and absf(c.x) > 0.4:
			return ["asa%d" % (1 if c.x > 0 else -1), Vector3(signf(c.x) * minf(absf(p["min"].x), absf(p["max"].x)), c.y, c.z)]
		if p["min"].y < 0.05:
			return ["perna%d" % (1 if c.x > 0 else -1), Vector3(c.x, p["max"].y, c.z)]
		return ["", c])
	(partes["base"] as Node3D).position.y -= 1.0
	for lado in [-1, 1]:  # pernas recolhidas no voo
		if partes.has("perna%d" % lado):
			(partes["perna%d" % lado] as Node3D).rotation.x = 1.15
	_fluxo([Color("c8fbff"), Color.WHITE], 0.1, 1.2, 10, Vector3(0, float(d["voo"]), 0.3), -0.5, 0.7)


## O Arauto do Vazio: quem abriu a Fenda. Coroa de chifres, manto em farrapos, foice e asas de pedra negra.
func _montar_arauto() -> void:
	var b := _no(Vector3.ZERO)
	partes["base"] = b
	var manto := func(p: Vector3) -> Vector3:
		var a := atan2(p.z, p.x)
		var baixo := clampf((2.0 - p.y) / 1.7, 0.0, 1.0)
		var r := 1.0 + 0.13 * sin(a * 7.0) * baixo
		return Vector3(p.x * r, p.y + (0.55 * absf(sin(a * 4.5)) if p.y < 0.4 else 0.0), p.z * r + baixo * baixo * 0.5)
	var negro := _toon(Color("4a2a4e"), Color(0.05, 0.0, 0.04), true, true)
	var fundo := _toon(Color("1c0c20"), Color.BLACK, true, true)
	var osso := _toon(Color("efe0cc"), Color(0.04, 0.03, 0.02))
	var ferro := _toon(Color("70607e"))
	mat_elemento = _toon(Color.WHITE, Color.WHITE)
	_peca(Formas.torno([Vector2(1.25, 0.2), Vector2(0.95, 0.9), Vector2(0.62, 1.5), Vector2(0.5, 1.9), Vector2(0.72, 2.35), Vector2(0.8, 2.6), Vector2(0.45, 2.85), Vector2(0.24, 2.95)], 40, manto), negro, Vector3.ZERO, Vector3.ONE, b)
	_peca(Formas.torno([Vector2(1.0, 0.0), Vector2(0.7, 1.0), Vector2(0.4, 1.8)], 30, manto), fundo, Vector3.ZERO, Vector3.ONE, b)
	# costelas e o coração aceso
	for k in 4:
		_peca(_aro(0.4 + 0.05 * k, 0.045), osso, Vector3(0, 1.95 + 0.17 * k, -0.2), Vector3(1, 1, 1.25), b, Vector3(0.25, 0, 0))
	partes["gema"] = _peca(Formas.torno([Vector2(0, -0.28), Vector2(0.2, 0), Vector2(0, 0.28)], 6, Callable(), true), mat_elemento, Vector3(0, 2.2, -0.72), Vector3.ONE, b)
	# crânio de cervo
	var cab := _no(Vector3(0, 3.02, -0.15), b)
	partes["cabeca"] = cab
	_peca(_esfera(1.0, 16), osso, Vector3(0, 0.3, 0), Vector3(0.34, 0.34, 0.36), cab)
	_peca(Formas.torno([Vector2(0.27, 0), Vector2(0.2, 0.35), Vector2(0.12, 0.68), Vector2(0, 0.74)], 10), osso, Vector3(0, 0.26, -0.1), Vector3(1, 1, 0.8), cab, Vector3(-PI / 2 - 0.55, 0, 0))
	_olhos(cab, Vector3(0.17, 0.32, -0.27), Vector3(0.11, 0.1, 0.08), fundo, 0.4)
	_olhos(cab, Vector3(0.17, 0.32, -0.34), Vector3(0.055, 0.05, 0.03), mat_elemento, 0.4)
	var chifre := Formas.torno([Vector2(0.09, 0), Vector2(0.07, 0.6), Vector2(0.045, 1.1), Vector2(0, 1.5)], 8, func(p: Vector3) -> Vector3: return p + Vector3(p.y * p.y * 0.26, 0, p.y * p.y * 0.12))
	var ponta := Formas.torno([Vector2(0.05, 0), Vector2(0, 0.5)], 6)
	for lado in [-1.0, 1.0]:
		var ch := _no(Vector3(0.22 * lado, 0.5, 0.05), cab)
		ch.scale.x = lado
		ch.rotation.z = -0.35 * lado
		_peca(chifre, osso, Vector3.ZERO, Vector3.ONE, ch)
		for k in 3:
			var y := 0.4 + 0.32 * k
			_peca(ponta, osso, Vector3(y * y * 0.26, y, y * y * 0.12), Vector3.ONE * (1.0 - 0.15 * k), ch, Vector3(-0.5, 0, 0.75))
	# asas partidas de pedra negra
	var coroa := _no(Vector3(0, 0, 0.55), cab)
	partes["coroa"] = coroa
	var lamina := Formas.torno([Vector2(0, 0), Vector2(0.14, 0.4), Vector2(0.09, 1.1), Vector2(0, 1.6)], 4, Callable(), true)
	for k in 9:
		var a := TAU * k / 9.0
		_peca(lamina, ferro if k % 3 else mat_elemento, Vector3(cos(a), sin(a), 0) * 0.95, Vector3(1, 0.55 + 0.2 * (k % 2), 0.5), coroa, Vector3(0, 0, a - PI / 2))
	for lado in [-1.0, 1.0]:
		_rocha(Vector3(0.38, 0.26, 0.34), 24, ferro, Vector3(0.75 * lado, 2.62, 0), b, Vector3(0, 0, -0.4 * lado))
		_peca(lamina, ferro, Vector3(0.85 * lado, 2.7, 0.05), Vector3(1.1, 0.6, 1.1), b, Vector3(0, 0, -0.7 * lado))
		var mao := _no(Vector3(1.25 * lado, 1.75, -0.55), b)
		partes["mao%d" % int(lado)] = mao
		_rocha(Vector3(0.2, 0.18, 0.22), 21, osso, Vector3.ZERO, mao)
		var garra := Formas.torno([Vector2(0.055, 0), Vector2(0.045, 0.24), Vector2(0, 0.55)], 6, func(p: Vector3) -> Vector3: return p + Vector3(0, 0, -p.y * p.y * 0.9))
		for k in 4:
			_peca(garra, osso, Vector3(-0.14 + 0.09 * k, 0.0, -0.15), Vector3.ONE, mao, Vector3(-1.25, 0, 0.16 * (1.5 - k)))
	# foice na mão direita
	var foice := _no(Vector3(0, 0, 0), partes["mao1"])
	_peca(Formas.torno([Vector2(0.055, -1.3), Vector2(0.055, 1.7)], 7), ferro, Vector3.ZERO, Vector3.ONE, foice)
	_peca(Formas.torno([Vector2(0.16, 0), Vector2(0.13, 0.7), Vector2(0, 1.7)], 4, func(p: Vector3) -> Vector3: return Vector3(p.x * 0.3, p.z - p.y * p.y * 0.32, -p.y), true), mat_elemento, Vector3(0, 1.65, 0), Vector3.ONE, foice)
	_fluxo([Color("3a1238"), Color("6a2a5a")], 0.9, 1.7, 18, Vector3(0, 0.35, 0.2), 0.5, 0.9, false)
	for k in 4:
		var ce: Color = Magias.ELEMENTOS[Magias.ORDEM_ELEMENTOS[k]]["cor"]
		orbes.append(_peca(_esfera(0.17), _toon(ce, ce * 0.6), Vector3.ZERO, Vector3.ONE, b))
	_anel_slam = gerente.magias._plano_textura(gerente.magias.tex_circulo, Color("ff5a5a"), 8.4, true)
	_anel_slam.visible = false


func _montar_guardiao() -> void:
	var b := _no(Vector3.ZERO)
	partes["base"] = b
	var manto := func(p: Vector3) -> Vector3:
		var a := atan2(p.z, p.x)
		var baixo := clampf((1.9 - p.y) / 1.5, 0.0, 1.0)
		var r := 1.0 + 0.09 * sin(a * 8.0) * baixo
		var y := p.y + (0.32 * absf(sin(a * 5.5)) if p.y < 0.4 else 0.0)
		return Vector3(p.x * r, y, p.z * r + baixo * baixo * 0.35)
	var roxo := _toon(Color("3a2a72"), Color(0.03, 0.01, 0.08), true, true)
	var fundo := _toon(Color("1b1238"), Color.BLACK, true, true)
	var ouro := _toon(Color("e0b04a"), Color(0.18, 0.1, 0.0))
	_peca(Formas.torno([Vector2(1.12, 0.3), Vector2(0.92, 0.8), Vector2(0.72, 1.35), Vector2(0.62, 1.8), Vector2(0.7, 2.15), Vector2(0.72, 2.35), Vector2(0.5, 2.6), Vector2(0.3, 2.7)], 44, manto), roxo, Vector3.ZERO, Vector3.ONE, b)
	_peca(Formas.torno([Vector2(0.95, 0.1), Vector2(0.7, 1.0), Vector2(0.45, 1.8)], 33, manto), fundo, Vector3.ZERO, Vector3.ONE, b)
	_peca(_aro(0.66, 0.05), ouro, Vector3(0, 1.72, 0), Vector3.ONE, b)
	_peca(_aro(0.62, 0.06), ouro, Vector3(0, 2.5, 0), Vector3.ONE, b)
	# estola na frente, com a cor do elemento
	mat_elemento = _toon(Color.WHITE, Color.WHITE)
	var estola := _toon(Color("5a45a8"), Color(0.04, 0.02, 0.1), true, true)
	_peca(Formas.folha(0.5, 1.35, 0.12), estola, Vector3(0, 1.75, -0.64), Vector3.ONE, b, Vector3(PI + 0.2, 0, 0))
	var gema := Formas.torno([Vector2(0, -0.3), Vector2(0.17, 0), Vector2(0, 0.3)], 6, Callable(), true)
	partes["gema"] = _peca(gema, mat_elemento, Vector3(0, 2.1, -0.76), Vector3.ONE, b)
	_peca(_aro(0.27, 0.03), ouro, Vector3(0, 2.1, -0.72), Vector3.ONE, b, Vector3(PI / 2, 0, 0))
	# capuz, vazio por dentro, e olhos
	var cab := _no(Vector3(0, 2.62, 0), b)
	partes["cabeca"] = cab
	var capuz := func(p: Vector3) -> Vector3:
		return p + Vector3(0, 0, pow(maxf(0.0, p.y - 0.35), 2.0) * 0.6 - 0.06)
	_peca(Formas.torno([Vector2(0.46, -0.1), Vector2(0.54, 0.15), Vector2(0.53, 0.42), Vector2(0.42, 0.72), Vector2(0.23, 0.98), Vector2(0.08, 1.2), Vector2(0, 1.32)], 18, capuz), roxo, Vector3.ZERO, Vector3.ONE, cab)
	_peca(_esfera(1.0, 18), _toon(Color("06030f"), Color.BLACK, false), Vector3(0, 0.3, -0.28), Vector3(0.38, 0.42, 0.36), cab)
	_peca(_aro(0.39, 0.045), ouro, Vector3(0, 0.3, -0.45), Vector3(1, 1, 1.1), cab, Vector3(PI / 2 - 0.05, 0, 0))
	_olhos(cab, Vector3(0.145, 0.33, -0.62), Vector3(0.095, 0.045, 0.035), mat_elemento, 0.35)
	# coroa rúnica atrás da cabeça
	var coroa := _no(Vector3(0, 0.45, 0.42), cab)
	partes["coroa"] = coroa
	_peca(_aro(0.86, 0.04), ouro, Vector3.ZERO, Vector3.ONE, coroa, Vector3(PI / 2, 0, 0))
	for k in 8:
		var a := TAU * k / 8.0
		_peca(gema, mat_elemento if k % 2 == 0 else ouro, Vector3(cos(a), sin(a), 0) * 1.0, Vector3.ONE * (0.75 if k % 2 == 0 else 0.5), coroa, Vector3(0, 0, a - PI / 2))
	# ombreiras de cristal
	var cristal := _toon(Color("7a5ad0"), Color(0.08, 0.03, 0.2), true)
	for lado in [-1.0, 1.0]:
		for k in 3:
			_peca(gema, cristal, Vector3((0.72 + 0.12 * k) * lado, 2.52 - 0.12 * k, 0.05), Vector3(1.0, 1.7 - 0.35 * k, 1.0), b, Vector3(0, 0, (-0.55 - 0.4 * k) * lado))
		# mãos soltas no ar, com garras
		var mao := _no(Vector3(1.25 * lado, 1.75, -0.55), b)
		partes["mao%d" % int(lado)] = mao
		_rocha(Vector3(0.23, 0.2, 0.25), 21, cristal, Vector3.ZERO, mao)
		_peca(_aro(0.2, 0.045), ouro, Vector3(0, 0, 0.2), Vector3.ONE, mao, Vector3(PI / 2, 0, 0))
		var garra := Formas.torno([Vector2(0.065, 0), Vector2(0.055, 0.2), Vector2(0, 0.46)], 6, func(p: Vector3) -> Vector3: return p + Vector3(0, 0, -p.y * p.y * 1.0))
		for k in 4:
			_peca(garra, cristal, Vector3((-0.15 + 0.1 * k), 0.02, -0.18), Vector3.ONE, mao, Vector3(-1.25, 0, 0.18 * (1.5 - k)))
	_fluxo([Color("2a1a50"), Color("4a3488")], 0.8, 1.6, 16, Vector3(0, 0.35, 0.2), 0.5, 0.8, false)
	for k in 4:
		var e: String = Magias.ORDEM_ELEMENTOS[k]
		var ce: Color = Magias.ELEMENTOS[e]["cor"]
		orbes.append(_peca(_esfera(0.17), _toon(ce, ce * 0.6), Vector3.ZERO, Vector3.ONE, b))
	_anel_slam = gerente.magias._plano_textura(gerente.magias.tex_circulo, Color("ff5a5a"), 8.4, true)
	_anel_slam.visible = false


func _atualizar_nome() -> void:
	var e: Dictionary = Magias.ELEMENTOS[el]
	nome.text = "%s · %s" % [d["nome"], e["elemento"]]
	nome.modulate = (e["cor"] as Color).lightened(0.35)
	if mat_elemento:
		mat_elemento.set_shader_parameter("cor", (e["cor"] as Color).lightened(0.2))
		mat_elemento.set_shader_parameter("emissao", (e["cor"] as Color) * 0.9)
		luz.light_color = e["cor"]


# ------------------------------------------------------------ dano
## Recebe uma magia. Devolve {"dano": dano final, "mult": multiplicador elemental}.
func ferir(dano: int, els: Array, dir: Vector3, forca: float) -> Dictionary:
	if morto:
		return {"dano": 0, "mult": 1.0}
	var mult := Inimigos.multiplicador(els, el)
	var final := maxi(1, int(round(dano * mult)))
	hp -= final
	_flash = 1.0
	visto = true
	if estado != "cacando":
		estado = "cacando"
	var h := Vector3(dir.x, 0, dir.z)
	if h.length() > 0.01 and not chefe:
		empurrao += h.normalized() * forca * (0.6 if anda else 1.0)
	if hp <= 0:
		_morrer()
	elif tipo == "arauto" and hp < hp_max * [0.66, 0.33, -1.0][fase]:
		fase += 1  # muda de fase: chama reforço e troca de elemento mais rápido
		gerente.fase_arauto(self)
	return {"dano": final, "mult": mult}


func _morrer() -> void:
	morto = true
	miravel = false
	var m := gerente.magias
	var c := global_position + Vector3(0, float(d["voo"]) * float(d.get("escala", 1.0)), 0)
	var cor: Color = d["cor"]
	m.explosao(c, 50 if not chefe else 160, [cor, cor.lightened(0.5), Color.WHITE], 6.0, 0.3, 0.9, -3.0, 1.5)
	m.explosao(c, 12, [Color("3a2c4a"), Color("5a4a6a")], 2.0, 1.0, 1.4, 1.0, 1.2, 0.0, false)
	m.clarao(c, cor, 10.0 if not chefe else 30.0, 0.6)
	m.circulo(global_position, cor, 3.0 * float(d.get("escala", 1.0)), 0.9)
	barra.visible = false
	nome.visible = false
	Som.tocar("criatura_morre", 0.0, 0.12, global_position)
	for p in particulas:
		p.emitting = false
	if _anel_slam:
		_anel_slam.queue_free()
	var tw := create_tween()
	tw.tween_property(corpo, "scale", Vector3.ONE * 0.01, 0.35).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_IN)
	tw.tween_callback(queue_free)
	morreu.emit(self)


# ------------------------------------------------------------ comportamento
func _mover(alvo: Vector3, vel: float, dt: float, gira := true) -> void:
	var dx := Vector3(alvo.x - global_position.x, 0, alvo.z - global_position.z)
	if dx.length() > 0.05:
		var passo := dx.normalized() * minf(vel * dt, dx.length())
		global_position += passo
		if gira:
			corpo.rotation.y = lerp_angle(corpo.rotation.y, atan2(-dx.x, -dx.z), 1.0 - exp(-8.0 * dt))


func _colisoes() -> void:
	# criaturas não ficam uma dentro da outra
	for o in gerente.vivos:
		if o == self or not is_instance_valid(o) or o.morto:
			continue
		var dv := Vector2(global_position.x - o.global_position.x, global_position.z - o.global_position.z)
		var junto: float = (raio_alvo + o.raio_alvo) * 1.15
		var q := dv.length()
		if q < junto:
			dv = dv / q if q > 0.01 else Vector2.from_angle(float(get_instance_id() % 628) * 0.01)
			global_position += Vector3(dv.x, 0, dv.y) * (junto - q) * 0.12
	var p := global_position
	for c in gerente.colisores_grandes:
		var v := Vector2(p.x - c.x, p.z - c.y)
		var r: float = c.z + raio_alvo * 0.8
		if v.length_squared() < r * r and v.length() > 0.001:
			v = v.normalized() * r
			global_position.x = c.x + v.x
			global_position.z = c.y + v.y


func _process(dt: float) -> void:
	if morto or gerente == null or not gerente.ativo:
		return
	# longe do mago: dorme (não desenha nem calcula)
	var longe := global_position.distance_to(gerente.jogador.global_position) > 80.0
	visible = not longe
	if longe:
		return
	_t += dt
	var j := gerente.jogador
	var jp := j.global_position
	var dist := Vector2(jp.x - global_position.x, jp.z - global_position.z).length()
	var vel: float = d["vel"]
	var alcance: float = d["alcance"]
	var aggro: float = d.get("aggro", 14.0)
	cd_ataque -= dt
	match estado:
		"vagando":
			if Vector2(destino.x - global_position.x, destino.z - global_position.z).length() < 0.5 or randf() < dt * 0.15:
				var a := randf() * TAU
				destino = casa + Vector3(cos(a), 0, sin(a)) * randf_range(1.0, 6.0)
			_mover(destino, vel * 0.35, dt)
			if dist < aggro and j.morto == 0:
				estado = "cacando"
				visto = true
		"cacando":
			if j.morto > 0 or casa.distance_to(global_position) > float(d.get("coleira", 30.0)):
				estado = "voltando"
			elif preparo > 0:
				preparo -= dt
				if preparo <= 0:
					if _atirando:
						_esticar = 1.0
						gerente.disparar(self)
					else:
						_golpe(dist)
			elif dist > alcance * 0.85:
				_mover(jp, vel, dt)
			elif cd_ataque <= 0:
				_atacar(dist)
			else:
				# gira em volta do mago enquanto recarrega (criaturas que flutuam)
				if d["voo"] > 0.5:
					var lado := Vector3(jp.z - global_position.z, 0, -(jp.x - global_position.x)).normalized()
					_mover(global_position + lado * 2.0, vel * 0.4, dt, false)
			# encara o mago (o golem trava a direção ao armar o soco: dá para sair de lado)
			if estado == "cacando" and (preparo <= 0 or d["voo"] > 0.0):
				corpo.rotation.y = lerp_angle(corpo.rotation.y, atan2(-(jp.x - global_position.x), -(jp.z - global_position.z)), 1.0 - exp(-8.0 * dt))
		"voltando":
			_mover(casa, vel * 1.2, dt)
			hp = minf(hp_max, hp + hp_max * 0.25 * dt)
			if casa.distance_to(global_position) < 1.0:
				estado = "vagando"
	if chefe:
		_troca -= dt
		if _troca <= 0:
			_troca = 8.0 - 1.5 * fase
			var i := (Magias.ORDEM_ELEMENTOS.find(el) + 1) % 4
			el = Magias.ORDEM_ELEMENTOS[i]
			_atualizar_nome()
			gerente.magias.explosao(global_position + Vector3(0, 3, 0), 60, [Magias.ELEMENTOS[el]["cor"], Color.WHITE], 6.0, 0.4, 0.8)
			gerente.troca_guardiao.emit(el)
	# empurrão das magias
	if empurrao.length() > 0.01:
		global_position += empurrao * dt
		empurrao = empurrao.lerp(Vector3.ZERO, 1.0 - exp(-5.0 * dt))
	_colisoes()
	var chao := gerente.magias.chao(global_position.x, global_position.z)
	global_position.y = chao + (sin(_t * 2.2) * 0.15 if d["voo"] > 0.5 else 0.0)
	_animar(dt, dist)


func _animar(dt: float, dist: float) -> void:
	var b: Node3D = partes["base"]
	var passo := Vector2(global_position.x - _pos_ant.x, global_position.z - _pos_ant.z).length() / maxf(dt, 0.001)
	if dt > 0.0:
		var vv := (global_position - _pos_ant) / dt
		vv.y = 0
		ritmo = ritmo.lerp(vv.limit_length(8.0), 1.0 - exp(-8.0 * dt))
	_pos_ant = global_position
	_andar = lerpf(_andar, clampf(passo / maxf(0.5, d["vel"]), 0.0, 1.2), 1.0 - exp(-8.0 * dt))
	_esticar = maxf(0.0, _esticar - dt * 3.5)
	_golpe_t = maxf(0.0, _golpe_t - dt)
	# encolhe ao preparar o golpe e estica ao soltar
	var total := 0.4 if _atirando else (1.0 if chefe else 0.55)
	var arma := clampf(1.0 - preparo / total, 0.0, 1.0) if preparo > 0 else 0.0
	var sq := -0.16 * arma + 0.22 * sin(_esticar * PI)
	if not anda and not chefe:
		b.scale = Vector3(1.0 - sq * 0.6, 1.0 + sq, 1.0 - sq * 0.6)
		b.rotation.x = -0.18 * _andar + 0.25 * arma - 0.35 * sin(_esticar * PI)
	match tipo:
		"fagulha":
			b.rotation.z = sin(_t * 3.1) * 0.07
			for k in 3:
				var l: Node3D = partes["linguas"][k]
				l.scale = Vector3(1, 1.0 + 0.22 * sin(_t * 11.0 + k * 2.1), 1)
				l.rotation.y = sin(_t * 7.0 + k) * 0.2
			for lado in [-1, 1]:
				(partes["braco%d" % lado] as Node3D).position.y = -0.08 + sin(_t * 5.0 + lado) * 0.05 + 0.3 * arma
		"ondina":
			b.rotation.z = sin(_t * 1.9) * 0.08
			(partes["espuma"] as Node3D).rotation.y = _t * 1.6
			for lado in [-1, 1]:
				(partes["braco%d" % lado] as Node3D).rotation.x = sin(_t * 3.0 + lado) * 0.25 - 1.0 * arma
			for k in orbes.size():
				var a := _t * 1.7 + k * TAU / 3.0
				orbes[k].position = Vector3(cos(a) * 0.78, 0.25 + sin(_t * 2.6 + k * 2.0) * 0.22, sin(a) * 0.78)
		"silfo":
			b.rotation.z = sin(_t * 2.7) * 0.14
			for lado in [-1, 1]:
				(partes["asa%d" % lado] as Node3D).rotation = Vector3(0.0, 0.35 * lado * sin(_t * 9.0), (0.42 * sin(_t * 9.0) - 0.5 * arma) * lado)
			for k in orbes.size():
				orbes[k].rotation = Vector3(0.35 - 0.6 * k + sin(_t * 1.6 + k) * 0.25, _t * (3.0 + k), 0.3 * cos(_t * 1.3 + k))
		"golem", "cepo", "sentinela":
			var f := _t * 5.0
			var tr: Node3D = partes["tronco"]
			tr.position.y = float(partes.get("altura", 0.75)) + absf(cos(f)) * 0.06 * _andar + sin(_t * 1.8) * 0.015
			tr.rotation = Vector3(-0.1 * _andar + 0.28 * arma - 0.75 * sin(minf(1.0, _golpe_t / 0.45) * PI), 0, sin(f) * 0.06 * _andar)
			for lado in [-1, 1]:
				(partes["perna%d" % lado] as Node3D).rotation.x = sin(f) * 0.55 * lado * _andar
				# braços erguidos na preparação, esmagam na descida
				var alvo: float = -sin(f) * 0.45 * lado * _andar + 2.7 * arma
				if _golpe_t > 0.2:
					alvo = 0.75
				var br: Node3D = partes["braco%d" % lado]
				br.rotation.x = lerpf(br.rotation.x, alvo, 1.0 - exp(-(26.0 if _golpe_t > 0 else 12.0) * dt))
			(partes["cabeca"] as Node3D).rotation.y = sin(_t * 0.9) * 0.15 * (1.0 - _andar)
		"lobo":
			var f := _t * 13.0
			b.position.y = absf(sin(f)) * 0.14 * _andar - 0.12 * arma
			b.rotation.x = sin(f) * 0.1 * _andar + 0.2 * arma - 0.45 * sin(_esticar * PI) - 0.5 * sin(minf(1.0, _golpe_t / 0.45) * PI)
			for x in 2:
				for z in 2:
					if partes.has("pata%d%d" % [x, z]):
						(partes["pata%d%d" % [x, z]] as Node3D).rotation.x = sin(f + (PI if z else 0.0) + x * 0.5) * 0.75 * _andar
		"wyvern":
			b.position.y = float(d["voo"]) - 1.0 + sin(_t * 2.4) * 0.15
			for lado in [-1, 1]:
				if partes.has("asa%d" % lado):
					(partes["asa%d" % lado] as Node3D).rotation.z = (0.55 * sin(_t * 7.0) + 0.15 + 0.6 * arma) * lado
		"gelido":
			b.rotation.z = sin(_t * 1.6) * 0.1
			(partes["saia"] as Node3D).rotation.y = -_t * 0.7
			for k in orbes.size():
				var a := _t * 1.2 + k * TAU / orbes.size()
				orbes[k].position = Vector3(cos(a) * 0.85, 0.05 + sin(_t * 2.0 + k * 1.7) * 0.2, sin(a) * 0.85)
				orbes[k].rotation.x = -1.1 * arma
		"guardiao", "arauto":
			b.position.y = sin(_t * 1.5) * 0.14 - 0.12 * arma
			b.rotation.x = -0.1 * _andar + 0.12 * arma
			(partes["coroa"] as Node3D).rotation.z = _t * 0.5
			(partes["gema"] as Node3D).rotation.y = _t * 2.0
			(partes["cabeca"] as Node3D).rotation.z = sin(_t * 0.8) * 0.06
			for lado in [-1, 1]:
				var m: Node3D = partes["mao%d" % lado]
				var alvo := Vector3((1.25 + 0.1 * sin(_t * 1.3)) * lado, 1.75 + sin(_t * 2.0 + lado) * 0.14, -0.55)
				if preparo > 0 and _atirando:
					alvo = Vector3(0.45 * lado, 2.0, -1.35)
				elif preparo > 0:
					alvo = Vector3(1.0 * lado, 3.5, -0.3)
				elif _golpe_t > 0:
					alvo = Vector3(0.9 * lado, 0.5, -1.1)
				m.position = m.position.lerp(alvo, 1.0 - exp(-(20.0 if _golpe_t > 0 else 7.0) * dt))
				m.rotation = Vector3(0.9 if preparo > 0 and not _atirando else 0.0, -0.3 * lado, 0)
			for k in orbes.size():
				var a := _t * 1.1 + k * TAU / 4.0
				orbes[k].position = Vector3(cos(a) * 1.75, 1.15 + sin(_t * 1.7 + k) * 0.25, sin(a) * 1.75)
				orbes[k].scale = Vector3.ONE * (1.7 if Magias.ORDEM_ELEMENTOS[k] == el else 0.75)
			if _anel_slam and _anel_slam.visible:
				_anel_slam.rotation.y += dt * 2.0
	# piscar ao levar dano e ao preparar golpe
	_flash = maxf(0.0, _flash - dt * 5.0)
	var aviso := (0.5 + 0.5 * sin(_t * 30.0)) * 0.35 if preparo > 0 else 0.0
	var r := maxf(_flash * 0.8, aviso)
	if absf(r - _realce) > 0.01:
		_realce = r
		var c := Color(r, r * (0.9 if _flash > 0 else 0.45), r * (0.8 if _flash > 0 else 0.3))
		for m in mats:
			m.set_shader_parameter("realce", c)
	var perto := dist < 22.0 and visto and not chefe  # a vida do chefe fica no HUD
	barra.visible = perto
	nome.visible = perto
	var vida := clampf(hp / hp_max, 0.0, 1.0)
	_recente = maxf(vida, _recente - dt * 0.6)
	mat_barra.set_shader_parameter("vida", vida)
	mat_barra.set_shader_parameter("recente", _recente)


func _atacar(dist: float) -> void:
	cd_ataque = float(d["recarga"])
	_atirando = d.get("distancia", false) and dist > (4.5 if chefe else 2.5)
	if _atirando:
		preparo = 0.4
	else:
		preparo = 0.55 if not chefe else 1.0
		if _anel_slam:
			_anel_slam.visible = true
			_anel_slam.global_position = global_position + Vector3(0, 0.12, 0)
			Som.tocar("guardiao_ruge", -4.0, 0.1, global_position)


func _golpe(dist: float) -> void:
	var m := gerente.magias
	var cor: Color = d["cor"]
	_golpe_t = 0.45
	Som.tocar("guardiao_golpe" if chefe else "golpe_inimigo", 0.0, 0.1, global_position)
	if chefe:
		_anel_slam.visible = false
		m.choque(global_position + Vector3(0, 0.15, 0), Magias.ELEMENTOS[el]["cor"], 7.0, 0.5)
		m.explosao(global_position + Vector3(0, 0.5, 0), 70, [Magias.ELEMENTOS[el]["cor"], Color.WHITE], 9.0, 0.35, 0.8, -6.0, 1.2)
		gerente.magias.camera.tremor = maxf(gerente.magias.camera.tremor, 0.5)
		if dist < 4.2:
			gerente.ferir_jogador(int(d["dano"]) + 6, global_position)
		return
	m.choque(global_position + Vector3(0, 0.6, 0), cor, 2.2, 0.3, false)
	m.explosao(global_position + Vector3(0, 0.8, 0), 18, [cor, Color.WHITE], 4.0, 0.2, 0.4)
	if dist < float(d["alcance"]) + 0.8:
		gerente.ferir_jogador(int(d["dano"]), global_position)
