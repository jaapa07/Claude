class_name Cenario
extends Node3D
## O que existe além da vila, montado em código sobre o terreno: quatro regiões (Bosque Sussurrante, Ruínas da
## Ordem, Vale do Inverno Preso e a Fenda do Véu), as trilhas com lampiões até elas, placas, o lago enfeitado,
## bandeirinhas na praça, pássaros e borboletas. Cada região tem luz e névoa próprias (ver `ambiente`).
## Peças repetidas usam MultiMesh e somem ao longe, para rodar bem no celular.

signal entrou(id: String, nome: String, texto: String)

const REGIOES := {
	"bosque": {"nome": "Bosque Sussurrante", "texto": "Onde a floresta ainda lembra os nomes.", "x": -80.0, "z": 20.0, "r": 27.0, "cap": 5,
		"sol": 0.78, "sol_cor": Color("e0ffe8"), "nevoa": Color("5fa79a"), "amb": 0.95, "cor": Color("5fe0c0")},
	"ruinas": {"nome": "Ruínas da Ordem", "texto": "O que restou do Segundo Círculo.", "x": 90.0, "z": 45.0, "r": 25.0, "cap": 6,
		"sol": 1.05, "sol_cor": Color("ffd08a"), "nevoa": Color("e8c890"), "amb": 0.95, "cor": Color("ffc860")},
	"gelo": {"nome": "Vale do Inverno Preso", "texto": "Um inverno que esqueceu de ir embora.", "x": 85.0, "z": -70.0, "r": 26.0, "cap": 7,
		"sol": 0.72, "sol_cor": Color("cfe6ff"), "nevoa": Color("cfe2f4"), "amb": 0.95, "cor": Color("9fe6ff")},
	"fenda": {"nome": "Fenda do Véu", "texto": "O outro lado olha de volta.", "x": -60.0, "z": 100.0, "r": 28.0, "cap": 8,
		"sol": 0.75, "sol_cor": Color("ffc4d0"), "nevoa": Color("6a3a72"), "amb": 1.25, "cor": Color("ff5a8a")},
}
const TRILHAS := {
	"bosque": [Vector2(-13, 26), Vector2(-35, 25), Vector2(-56, 18), Vector2(-72, 20)],
	"ruinas": [Vector2(33, 37), Vector2(52, 43), Vector2(68, 41), Vector2(84, 45)],
	"gelo": [Vector2(36, -18), Vector2(47, -27), Vector2(64, -44), Vector2(79, -62)],
	"fenda": [Vector2(-15, 30), Vector2(-24, 50), Vector2(-42, 74), Vector2(-54, 91)],
}
const ALCANCE := 125.0
## O Santuário Arcano (modelo do kit) e a altura do piso dele.
const SANTUARIO := Vector2(55, 18)
const NIVEL_SANTUARIO := 3.35
const MESTRE := Vector2(-3.5, -8.6)

var mundo: Mundo
var magias: Magias
var jogador: Jogador
var regiao := ""
var visitadas: Array = []
## Peças que as missões acendem ou mexem.
var arvore := {}
var estatua := {}
var portal := {}
var _giros: Array = []
var _boias: Array = []
var _ambientes: Array = []
var _passaros: Array = []
var _t := 0.0
static var _pontos := {}


# ------------------------------------------------------------ espaço reservado (usado pelo Mundo ao plantar)
static func trilha(id: String) -> Array:
	if _pontos.has(id):
		return _pontos[id]
	var p: Array = TRILHAS[id]
	var r: Array = []
	for i in p.size() - 1:
		var a: Vector2 = p[maxi(0, i - 1)]
		var d: Vector2 = p[mini(p.size() - 1, i + 2)]
		for k in 16:
			r.append((p[i] as Vector2).cubic_interpolate(p[i + 1], a, d, k / 16.0))
	r.append(p[p.size() - 1])
	_pontos[id] = r
	return r


## A vegetação original deve sair daqui? `baixa`: grama e flores.
static func limpo(x: float, z: float, baixa: bool) -> bool:
	var p := Vector2(x, z)
	if p.distance_to(SANTUARIO) < (13.0 if baixa else 15.0):
		return true
	for id in REGIOES:
		var g: Dictionary = REGIOES[id]
		var dist := p.distance_to(Vector2(g["x"], g["z"]))
		if dist < float(g["r"]) * (0.93 if baixa else 1.0) and (not baixa or id in ["gelo", "fenda"] or dist < (9.5 if id == "ruinas" else 4.0)):
			return true
		if dist > 95.0:
			continue
		for q in trilha(id):
			if p.distance_squared_to(q) < (1.7 if baixa else 9.0):
				return true
	return false


# ------------------------------------------------------------ materiais e peças
static func toon(cor: Color, brilho := Color.BLACK, contorno := false, duplo := false, vento := 0.0) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = Materiais.TOON_DUPLO if duplo else Materiais.TOON
	m.set_shader_parameter("cor", cor)
	m.set_shader_parameter("emissao", brilho)
	m.set_shader_parameter("vento", vento)
	if contorno:
		m.next_pass = Inimigo._mat_contorno()
	return m


func _peca(mesh: Mesh, mat: Material, pos: Vector3, esc := Vector3.ONE, rot := Vector3.ZERO, pai: Node3D = null) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	mi.mesh = mesh
	mi.material_override = mat
	mi.position = pos
	mi.scale = esc
	mi.rotation = rot
	mi.visibility_range_end = ALCANCE
	(pai if pai else self as Node3D).add_child(mi)
	return mi


## Muitas cópias da mesma malha. `itens`: [Transform3D, Color].
func _lote(mesh: Mesh, itens: Array, brilho := 0.0, duplo := false, vento := 0.0, sombra := true, alcance := ALCANCE) -> MultiMeshInstance3D:
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = true
	mm.mesh = mesh
	mm.instance_count = itens.size()
	# a origem fica no centro do lote: é dela que se mede a distância para sumir
	var centro := Vector3.ZERO
	for it in itens:
		centro += (it[0] as Transform3D).origin / itens.size()
	for k in itens.size():
		var tr: Transform3D = itens[k][0]
		tr.origin -= centro
		mm.set_instance_transform(k, tr)
		mm.set_instance_color(k, itens[k][1])
	var mi := MultiMeshInstance3D.new()
	mi.multimesh = mm
	var m := toon(Color.WHITE, Color.BLACK, false, duplo, vento)
	m.set_shader_parameter("usar_cor_vertice", true)
	m.set_shader_parameter("brilho_proprio", brilho)
	mi.material_override = m
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if sombra else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.visibility_range_end = alcance
	mi.position = centro
	add_child(mi)
	return mi


func _chao(x: float, z: float) -> Vector3:
	return Vector3(x, mundo.altura(x, z), z)


static func _tr(pos: Vector3, esc := Vector3.ONE, giro := 0.0, inclina := Vector2.ZERO) -> Transform3D:
	return Transform3D(Basis.from_euler(Vector3(inclina.x, giro, inclina.y)) * Basis.from_scale(esc), pos)


static func _varia(c: Color, q := 0.08) -> Color:
	return Color.from_hsv(fposmod(c.h + randf_range(-q, q) * 0.25, 1.0), c.s, clampf(c.v + randf_range(-q, q), 0, 1))


## Pontos espalhados num anel, sem encostar uns nos outros nem na trilha que chega.
func _espalha(id: String, n: int, r0: float, r1: float, afasta: float) -> Array:
	var g: Dictionary = REGIOES[id]
	var c := Vector2(g["x"], g["z"])
	var r: Array = []
	for tentativa in n * 14:
		if r.size() >= n:
			break
		var p := c + Vector2.from_angle(randf() * TAU) * sqrt(randf_range(r0 * r0, r1 * r1))
		var ok := true
		for q in r:
			if p.distance_to(q) < afasta:
				ok = false
				break
		if ok and afasta > 1.0:
			for q in trilha(id):
				if p.distance_to(q) < 2.6:
					ok = false
					break
		if ok:
			r.append(p)
	return r


## Mancha de chão colada no terreno, com a borda desfeita.
func _tapete(c: Vector2, raio: float, cor: Color, cor2: Color, alto := 0.07, borda := 0.3, opac := 1.0) -> MeshInstance3D:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var aneis := int(raio / 1.1)
	var seg := 48
	for i in aneis + 1:
		for j in seg:
			var a := TAU * j / seg
			var ond := 1.0 + 0.09 * sin(a * 5.0 + c.x) + 0.06 * sin(a * 11.0 + c.y)
			var r := raio * i / aneis * ond
			var p := c + Vector2.from_angle(a) * r
			var k := float(i) / aneis
			var m := 0.5 + 0.5 * sin(p.x * 0.55) * cos(p.y * 0.48 + p.x * 0.2)
			var cc := cor.lerp(cor2, m)
			cc.a = opac * clampf((1.0 - k) / borda, 0.0, 1.0)
			st.set_color(cc)
			st.set_normal(_normal(p.x, p.y))
			st.add_vertex(Vector3(p.x - c.x, mundo.altura(p.x, p.y) + alto, p.y - c.y))
	for i in aneis:
		for j in seg:
			var a := i * seg + j
			var b := i * seg + (j + 1) % seg
			for q in [a, a + seg, b, b, a + seg, b + seg]:
				st.add_index(q)
	return _solo(st.commit(), Vector3(c.x, 0, c.y))


func _normal(x: float, z: float) -> Vector3:
	return Vector3(mundo.altura(x - 1, z) - mundo.altura(x + 1, z), 2.0, mundo.altura(x, z - 1) - mundo.altura(x, z + 1)).normalized()


func _solo(malha: Mesh, pos: Vector3, emite := 0.0) -> MeshInstance3D:
	var m := StandardMaterial3D.new()
	m.vertex_color_use_as_albedo = true
	m.vertex_color_is_srgb = true
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	m.roughness = 1.0
	m.metallic_specular = 0.0
	m.render_priority = -2
	if emite > 0:
		m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		m.render_priority = -1
	var mi := MeshInstance3D.new()
	mi.mesh = malha
	mi.material_override = m
	mi.position = pos
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(mi)
	return mi


## Faixa colada no terreno ao longo dos pontos (trilhas e rachaduras).
func _faixa(pts: Array, larg: float, cor: Color, cor2: Color, alto: float, emite := 0.0, afina := false) -> void:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var o: Vector2 = pts[pts.size() / 2]
	var cols := 5
	for i in pts.size():
		var p: Vector2 = pts[i]
		var d: Vector2 = ((pts[mini(i + 1, pts.size() - 1)] as Vector2) - (pts[maxi(i - 1, 0)] as Vector2)).normalized().orthogonal()
		var l := larg * (1.0 + 0.16 * sin(i * 1.7) + 0.1 * sin(i * 3.1))
		if afina:
			l *= 1.0 - float(i) / pts.size() * 0.85
		for j in cols:
			var k := j / float(cols - 1) * 2.0 - 1.0
			var q := p + d * k * l
			var c := cor.lerp(cor2, absf(k) if emite > 0 else 0.5 + 0.5 * sin(q.x * 1.3 + q.y * 0.9))
			c.a = 1.0 if absf(k) < 0.9 else 0.0
			st.set_color(c)
			st.set_normal(_normal(q.x, q.y))
			st.add_vertex(Vector3(q.x - o.x, mundo.altura(q.x, q.y) + alto, q.y - o.y))
	for i in pts.size() - 1:
		for j in cols - 1:
			var a := i * cols + j
			for q in [a, a + 1, a + cols, a + 1, a + cols + 1, a + cols]:
				st.add_index(q)
	_solo(st.commit(), Vector3(o.x, 0, o.y), emite)


## Partículas que só ficam ligadas perto da região.
func _ar(id: String, qtd: int, cores: Array, tam: float, vida: float, vel: Vector3, alto := 5.0, aditivo := true) -> void:
	var g: Dictionary = REGIOES[id]
	var p := magias._particulas(qtd, cores, tam, vida, aditivo)
	p.emission_shape = CPUParticles3D.EMISSION_SHAPE_BOX
	p.emission_box_extents = Vector3(g["r"] * 0.9, alto * 0.5, g["r"] * 0.9)
	p.direction = vel.normalized()
	p.spread = 25
	p.initial_velocity_min = vel.length() * 0.6
	p.initial_velocity_max = vel.length() * 1.3
	p.gravity = Vector3.ZERO
	var curva := Curve.new()
	curva.add_point(Vector2(0, 0.2))
	curva.add_point(Vector2(0.3, 1))
	curva.add_point(Vector2(1, 0.2))
	p.scale_amount_curve = curva
	p.emitting = false
	p.visible = false
	add_child(p)
	p.global_position = _chao(g["x"], g["z"]) + Vector3(0, alto * 0.5, 0)
	_ambientes.append({"id": id, "no": p})


func _luz(pos: Vector3, cor: Color, energia: float, alcance: float, pai: Node3D = null) -> OmniLight3D:
	var l := OmniLight3D.new()
	l.light_color = cor
	l.light_energy = energia
	l.omni_range = alcance
	l.position = pos
	l.distance_fade_enabled = true
	l.distance_fade_begin = 45.0
	l.distance_fade_length = 15.0
	(pai if pai else self as Node3D).add_child(l)
	return l


# ------------------------------------------------------------ montagem
func montar() -> void:
	seed(41)  # o cenário é sempre igual
	_trilhas()
	_bosque()
	_ruinas()
	_gelo()
	_fenda()
	_lago()
	_vila()
	_horta()
	_clareira()
	_santuario()
	_ceu()
	randomize()


func _trilhas() -> void:
	var postes: Array = []
	var bracos: Array = []
	var vidros: Array = []
	var pedras: Array = []
	var poste := Formas.torno([Vector2(0.13, 0), Vector2(0.09, 0.3), Vector2(0.07, 2.3), Vector2(0, 2.42)], 7)
	var cx := BoxMesh.new()
	cx.size = Vector3(0.07, 0.07, 0.75)
	var gema := Formas.torno([Vector2(0, -0.24), Vector2(0.14, -0.05), Vector2(0.12, 0.1), Vector2(0, 0.24)], 6, Callable(), true)
	for id in TRILHAS:
		var t := trilha(id)
		_faixa(t, 1.55, Color("b08a5c"), Color("9c7748"), 0.06)
		for i in range(4, t.size() - 1, 7):
			var p: Vector2 = t[i]
			var d: Vector2 = ((t[i + 1] as Vector2) - p).normalized()
			var lado := 1.0 if (i / 7) % 2 == 0 else -1.0
			var q := p + d.orthogonal() * 2.1 * lado
			var b := _chao(q.x, q.y)
			var giro := atan2(-d.orthogonal().x * lado, -d.orthogonal().y * lado)
			postes.append([_tr(b), Color("5a4030")])
			bracos.append([_tr(b + Vector3(0, 2.15, 0) + Vector3(sin(giro), 0, cos(giro)) * 0.3, Vector3.ONE, giro), Color("5a4030")])
			vidros.append([_tr(b + Vector3(0, 1.82, 0) + Vector3(sin(giro), 0, cos(giro)) * 0.6), REGIOES[id]["cor"]])
		for i in t.size():
			if randf() < 0.8:
				var p: Vector2 = t[i]
				var q := p + Vector2.from_angle(randf() * TAU) * randf_range(1.5, 2.1)
				pedras.append([_tr(_chao(q.x, q.y), Vector3.ONE * randf_range(0.5, 1.1), randf() * TAU), _varia(Color("9a958c"))])
		# placa na entrada
		var ini: Vector2 = t[5]
		var dir: Vector2 = ((t[8] as Vector2) - ini).normalized()
		var s := ini + dir.orthogonal() * -2.2
		_placa(_chao(s.x, s.y), str(REGIOES[id]["nome"]), REGIOES[id]["cor"], atan2(-dir.x, -dir.y))
	_lote(poste, postes)
	_lote(cx, bracos)
	_lote(gema, vidros, 0.45, false, 0.0, false)
	_lote(Formas.pedra(Vector3(0.2, 0.13, 0.17), 31), pedras, 0.0, false, 0.0, false, 60.0)


func _placa(pos: Vector3, texto: String, cor: Color, giro: float) -> void:
	var n := Node3D.new()
	n.position = pos
	n.rotation.y = giro
	add_child(n)
	var madeira := toon(Color("7a5434"))
	var tb := BoxMesh.new()
	tb.size = Vector3(2.1, 0.55, 0.09)
	_peca(Formas.torno([Vector2(0.09, 0), Vector2(0.07, 1.75), Vector2(0, 1.85)], 7), madeira, Vector3.ZERO, Vector3.ONE, Vector3.ZERO, n)
	_peca(tb, toon(Color("a87a4a")), Vector3(0, 1.4, 0.1), Vector3.ONE, Vector3(0, 0, 0.03), n)
	var gema := Formas.torno([Vector2(0, -0.12), Vector2(0.08, 0), Vector2(0, 0.12)], 5, Callable(), true)
	_peca(gema, toon(cor, cor * 0.6), Vector3(0, 1.95, 0), Vector3.ONE, Vector3.ZERO, n)
	for face in [0.0, PI]:
		var l := Label3D.new()
		l.text = texto
		l.font = Hud.fonte("Cinzel", 800)
		l.font_size = 34
		l.pixel_size = 0.0046
		l.outline_size = 0
		l.modulate = Color("2a1808")
		l.width = 420
		l.position = Vector3(0, 1.4, 0.1) + Vector3(0, 0, 0.055 if face == 0.0 else -0.055)
		l.rotation = Vector3(0, face, 0.03 if face == 0.0 else -0.03)
		l.visibility_range_end = 30.0
		n.add_child(l)


# ------------------------------------------------------------ Bosque Sussurrante
func _bosque() -> void:
	var g: Dictionary = REGIOES["bosque"]
	var c := Vector2(g["x"], g["z"])
	_tapete(c, 28.0, Color("2f6b4a"), Color("3f8a56"), 0.05, 0.5, 0.9)
	# a Árvore-Mãe
	var raiz := Node3D.new()
	raiz.position = _chao(c.x, c.y)
	add_child(raiz)
	mundo.adicionar_colisor(c.x, c.y, 2.9)
	var casca := toon(Color("5d4a44"))
	var nos := func(p: Vector3) -> Vector3:
		var a := atan2(p.z, p.x)
		var r := 1.0 + 0.16 * sin(a * 5.0 + p.y * 0.5) + (0.5 * maxf(0.0, 1.0 - p.y / 2.6) * maxf(0.0, sin(a * 6.0)))
		return Vector3(p.x * r + sin(p.y * 0.32) * 0.9, p.y, p.z * r + cos(p.y * 0.27) * 0.5)
	_peca(Formas.torno([Vector2(3.1, -0.8), Vector2(2.5, 0.6), Vector2(1.9, 2.2), Vector2(1.6, 4.5), Vector2(1.45, 7.0), Vector2(1.7, 9.0), Vector2(0.9, 11.0), Vector2(0, 12.0)], 30, nos), casca, Vector3.ZERO, Vector3.ONE, Vector3.ZERO, raiz)
	var galho := func(p: Vector3) -> Vector3: return p + Vector3(p.y * p.y * 0.07, 0, 0)
	for k in 5:
		_peca(Formas.torno([Vector2(0.62, -0.4), Vector2(0.4, 2.0), Vector2(0.2, 4.4), Vector2(0, 5.6)], 9, galho), casca, Vector3(0.7, 7.6 + 0.35 * (k % 3), 0.3), Vector3.ONE, Vector3(0, TAU * k / 5.0, -0.75), raiz)
	var copa: Array = []
	for k in 34:
		var a := k * 2.4
		var r := 0.8 + sqrt(k / 34.0) * 7.4
		copa.append([_tr(raiz.position + Vector3(cos(a) * r + 0.8, 14.2 - r * r * 0.075 + randf_range(-0.5, 0.5), sin(a) * r), Vector3.ONE * randf_range(0.55, 0.85), a), _varia(Color("2f9470") if k % 3 else Color("58b890"), 0.12)])
	var folhas := _lote(Formas.pedra(Vector3(3.0, 2.0, 3.0), 44, true, 0.3), copa, 0.06)
	arvore["folhas"] = folhas.material_override
	# rosto adormecido no tronco: os olhos se abrem quando a árvore é curada
	var luzente := toon(Color("9ffff0"), Color(0.35, 1.0, 0.8))
	var olhos: Array = []
	for lado in [-1.0, 1.0]:
		var o := _peca(_esfera(1.0), luzente, Vector3(1.95 + 0.42, 3.55, 0.62 * lado + 0.25), Vector3(0.14, 0.06, 0.26), Vector3(0.2 * lado, 0, 0), raiz)
		olhos.append(o)
	arvore["olhos"] = olhos
	arvore["pos"] = raiz.position
	arvore["luz"] = _luz(Vector3(1.5, 6, 0), Color("6fffe0"), 1.0, 16.0, raiz)
	var frutos: Array = []
	for k in 22:
		var a := randf() * TAU
		var r := randf_range(2.5, 7.0)
		frutos.append([_tr(raiz.position + Vector3(cos(a) * r, randf_range(6.3, 9.0), sin(a) * r), Vector3(1, 1.3, 1) * randf_range(0.7, 1.2)), Color("a0ffe8") if k % 3 else Color("ffd0f0")])
	_lote(_esfera(0.2, 8), frutos, 0.45, false, 0.0, false)
	# cogumelos gigantes e pequenos
	var talos: Array = []
	var chapeus: Array = []
	var pintas: Array = []
	var cores := [Color("d85a8a"), Color("7a5ad8"), Color("3aa0c8"), Color("e08a4a")]
	for p in _espalha("bosque", 17, 9.5, 25.0, 4.6):
		var e := randf_range(0.7, 1.7)
		var b := _chao(p.x, p.y)
		talos.append([_tr(b, Vector3.ONE * e, randf() * TAU), _varia(Color("efe2d0"), 0.05)])
		chapeus.append([_tr(b + Vector3(0, 2.6 * e, 0), Vector3.ONE * e, randf() * TAU, Vector2(randf_range(-0.12, 0.12), 0)), _varia(cores[randi() % 4])])
		for q in 6:
			var a := q * 1.05 + randf()
			var r := 0.85 if q % 2 else 1.25
			pintas.append([_tr(b + Vector3(cos(a) * r, 2.6 + (0.78 if q % 2 else 0.6), sin(a) * r) * e, Vector3(1, 0.5, 1) * e), Color("fff4e0")])
		if e > 1.0:
			mundo.adicionar_colisor(p.x, p.y, 0.45 * e)
	_lote(_esfera(0.17, 8), pintas, 0.3, false, 0.0, false, 60.0)
	_lote(Formas.torno([Vector2(0.42, -0.2), Vector2(0.3, 0.5), Vector2(0.24, 1.6), Vector2(0.32, 2.7)], 10), talos, 0.05)
	_lote(Formas.torno([Vector2(0.25, 0.0), Vector2(1.7, -0.12), Vector2(1.78, 0.06), Vector2(1.45, 0.5), Vector2(0.8, 0.86), Vector2(0, 0.98)], 16), chapeus, 0.22)
	var mini: Array = []
	for p in _espalha("bosque", 70, 3.5, 26.0, 0.8):
		mini.append([_tr(_chao(p.x, p.y), Vector3.ONE * randf_range(0.5, 1.3), randf() * TAU), [Color("6fffe0"), Color("8ad0ff"), Color("f0a0ff")][randi() % 3]])
	_lote(Formas.torno([Vector2(0.05, 0), Vector2(0.04, 0.22), Vector2(0.17, 0.2), Vector2(0.13, 0.32), Vector2(0, 0.38)], 8), mini, 0.3, false, 0.0, false, 70.0)
	# samambaias
	var sam: Array = []
	for p in _espalha("bosque", 60, 5.0, 26.0, 1.4):
		var b := _chao(p.x, p.y)
		var g0 := randf() * TAU
		var e := randf_range(0.7, 1.3)
		for k in 6:
			sam.append([_tr(b, Vector3.ONE * e, 0) * Transform3D(Basis.from_euler(Vector3(0, g0 + k * TAU / 6.0, 0)) * Basis.from_euler(Vector3(0.75, 0, 0)), Vector3.ZERO), _varia(Color("3f9a52"), 0.1)])
	_lote(Formas.folha(0.34, 1.15, 0.45), sam, 0.0, true, 0.05, false, 60.0)
	_ar("bosque", 90, [Color("7fffe0"), Color("c8ffd0"), Color("f0b0ff")], 0.13, 5.0, Vector3(0.1, 0.5, 0.05), 7.0)


func _esfera(r: float, seg := 12) -> SphereMesh:
	var s := SphereMesh.new()
	s.radius = r
	s.height = r * 2
	s.radial_segments = seg
	s.rings = maxi(4, seg / 2)
	return s


# ------------------------------------------------------------ Ruínas da Ordem
func _ruinas() -> void:
	var g: Dictionary = REGIOES["ruinas"]
	var c := Vector2(g["x"], g["z"])
	_tapete(c, 26.0, Color("b8a068"), Color("9aa050"), 0.05, 0.6, 0.75)
	# piso em anéis de lajes
	var lajes: Array = []
	for an in 5:
		var r := 2.6 + an * 1.55
		var n := int(r * 3.4)
		for k in n:
			if randf() < 0.13 + an * 0.05:
				continue
			var a := TAU * (k + 0.5 * (an % 2)) / n
			var p := c + Vector2.from_angle(a) * r
			var nn := _normal(p.x, p.y)
			var ba := Basis(Quaternion(Vector3.UP, nn)) * Basis.from_euler(Vector3(0, -a, 0)) * Basis.from_scale(Vector3(1.42, 1, TAU * r / n * 0.93))
			lajes.append([Transform3D(ba, _chao(p.x, p.y) + Vector3(0, 0.02 + randf() * 0.03, 0)), _varia(Color("c8bca4"), 0.07)])
	var lj := BoxMesh.new()
	lj.size = Vector3(1, 0.16, 1)
	_lote(lj, lajes, 0.0, false, 0.0, false)
	# colunas (inteiras, quebradas e caídas)
	var canel := func(p: Vector3) -> Vector3:
		var a := atan2(p.z, p.x)
		var f := 1.0 - 0.07 * absf(sin(a * 6.0))
		return Vector3(p.x * f, p.y, p.z * f)
	var fuste := Formas.torno([Vector2(0.62, 0), Vector2(0.56, 1.0), Vector2(0.54, 2.0), Vector2(0, 2.02)], 24, canel)
	var base := Formas.torno([Vector2(0.95, -0.6), Vector2(0.95, 0.2), Vector2(0.78, 0.26), Vector2(0.74, 0.45), Vector2(0, 0.46)], 8, Callable(), true)
	var f_it: Array = []
	var b_it: Array = []
	var hera: Array = []
	var topos: Array = []
	for k in 14:
		var a := TAU * k / 14.0 + 0.1
		var p := c + Vector2.from_angle(a) * 14.5
		var perto := false
		for q in trilha("ruinas"):
			if p.distance_to(q) < 2.6:
				perto = true
		if perto:
			continue
		var b := _chao(p.x, p.y)
		var cor := _varia(Color("d8ccb4"), 0.06)
		mundo.adicionar_colisor(p.x, p.y, 0.95)
		b_it.append([_tr(b, Vector3.ONE, -a), cor])
		var alt: float = [3.2, 1.3, 3.2, 2.1, 0.7, 3.2, 1.7][k % 7]
		f_it.append([_tr(b + Vector3(0, 0.42, 0), Vector3(1, alt, 1), a), cor])
		if alt > 3.0:
			b_it.append([_tr(b + Vector3(0, 0.42 + alt * 2.0 + 0.5, 0), Vector3(1, -1, 1) * 0.98, -a), cor])
			topos.append({"a": a, "y": b.y + 0.42 + alt * 2.0 + 0.95})
		else:
			var q := p + Vector2.from_angle(a + 0.9) * 2.0
			f_it.append([_tr(_chao(q.x, q.y) + Vector3(0, 0.45, 0), Vector3(1, 1.1, 1), a + randf(), Vector2(PI / 2 - 0.08, 0)), cor])
		for h in 7:
			var ah := randf() * TAU
			hera.append([_tr(b + Vector3(cos(ah) * 0.62, randf_range(0.5, alt * 1.7 + 0.4), sin(ah) * 0.62), Vector3.ONE * randf_range(0.8, 1.6), -ah + PI / 2, Vector2(2.7, 0)), _varia(Color("5f9a3a"), 0.12)])
	_lote(fuste, f_it)
	_lote(base, b_it)
	_lote(Formas.folha(0.3, 0.5, 0.3), hera, 0.0, true, 0.02, false, 70.0)
	# arcos sobre pares de colunas inteiras que ainda se tocam
	var viga := BoxMesh.new()
	viga.size = Vector3(1, 0.75, 1.15)
	for i in topos.size() - 1:
		var a0: float = topos[i]["a"]
		var a1: float = topos[i + 1]["a"]
		if a1 - a0 < 1.0:
			var p0 := c + Vector2.from_angle(a0) * 14.5
			var p1 := c + Vector2.from_angle(a1) * 14.5
			var m := (p0 + p1) * 0.5
			var d := p1 - p0
			_peca(viga, toon(Color("d0c4ac")), Vector3(m.x, (topos[i]["y"] + topos[i + 1]["y"]) * 0.5 + 0.35, m.y), Vector3(d.length() + 1.4, 1, 1), Vector3(0, -d.angle(), atan2(topos[i + 1]["y"] - topos[i]["y"], d.length())))
	# estátua do primeiro arquimago
	var e := Node3D.new()
	e.position = _chao(c.x, c.y)
	e.rotation.y = PI / 2
	add_child(e)
	mundo.adicionar_colisor(c.x, c.y, 1.9)
	var pedra := toon(Color("b4ac9c"))
	var pedra2 := toon(Color("989082"))
	_peca(Formas.torno([Vector2(2.0, -0.5), Vector2(2.0, 0.5), Vector2(1.6, 0.55), Vector2(1.5, 1.5), Vector2(1.75, 1.6), Vector2(1.7, 1.85), Vector2(0, 1.86)], 8, Callable(), true), pedra2, Vector3.ZERO, Vector3.ONE, Vector3.ZERO, e)
	var dobra := func(p: Vector3) -> Vector3:
		var a := atan2(p.z, p.x)
		var f := 1.0 + 0.08 * sin(a * 9.0) * clampf(1.6 - p.y, 0, 1)
		return Vector3(p.x * f, p.y, p.z * f)
	_peca(Formas.torno([Vector2(1.15, 0), Vector2(0.85, 1.0), Vector2(0.6, 2.0), Vector2(0.72, 2.7), Vector2(0.4, 3.0), Vector2(0, 3.05)], 26, dobra), pedra, Vector3(0, 1.85, 0), Vector3.ONE, Vector3.ZERO, e)
	_peca(_esfera(0.46, 14), pedra, Vector3(0, 5.2, -0.05), Vector3.ONE, Vector3.ZERO, e)
	_peca(Formas.torno([Vector2(0, -0.75), Vector2(0.2, -0.55), Vector2(0.4, 0.0), Vector2(0, 0.1)], 9), pedra, Vector3(0, 4.95, -0.22), Vector3(0.95, 1.2, 0.7), Vector3.ZERO, e)
	_peca(Formas.torno([Vector2(1.2, 0), Vector2(1.15, 0.08), Vector2(0.5, 0.2), Vector2(0.36, 0.8), Vector2(0.16, 1.5), Vector2(0, 1.9)], 16, func(p: Vector3) -> Vector3: return p + Vector3(0, 0, maxf(0, p.y - 0.6) * 0.4)), pedra2, Vector3(0, 5.42, -0.02), Vector3.ONE, Vector3.ZERO, e)
	for lado in [-1.0, 1.0]:
		_peca(Formas.torno([Vector2(0.24, 0), Vector2(0.3, 0.9), Vector2(0.4, 1.35), Vector2(0, 1.4)], 9), pedra, Vector3(0.62 * lado, 4.6, -0.05), Vector3.ONE, Vector3(PI - 0.9, 0, -0.25 * lado), e)
	_peca(Formas.torno([Vector2(0.09, 0), Vector2(0.09, 5.0)], 7), pedra2, Vector3(0.95, 1.9, -1.0), Vector3.ONE, Vector3.ZERO, e)
	var cristal := toon(Color("6a6458"))
	estatua["cristal"] = cristal
	estatua["pos"] = e.position
	_peca(Formas.torno([Vector2(0, -0.55), Vector2(0.34, 0), Vector2(0, 0.6)], 6, Callable(), true), cristal, Vector3(0.95, 7.3, -1.0), Vector3.ONE, Vector3.ZERO, e)
	estatua["luz"] = _luz(Vector3(0.9, 7.2, -1.2), Color("ffd880"), 0.0, 18.0, e)
	# blocos caídos e capim seco
	var bl: Array = []
	for p in _espalha("ruinas", 22, 10.5, 24.0, 2.6):
		bl.append([_tr(_chao(p.x, p.y) + Vector3(0, 0.15, 0), Vector3(randf_range(0.6, 1.5), randf_range(0.5, 1.1), randf_range(0.6, 1.3)), randf() * TAU, Vector2(randf_range(-0.25, 0.25), randf_range(-0.25, 0.25))), _varia(Color("c4b89e"), 0.08)])
	_lote(Formas.pedra(Vector3(0.6, 0.5, 0.6), 51, true, 0.07), bl)
	var cap: Array = []
	for p in _espalha("ruinas", 130, 9.5, 25.0, 0.7):
		for k in 3:
			cap.append([_tr(_chao(p.x, p.y), Vector3.ONE * randf_range(0.7, 1.4), randf() * TAU, Vector2(randf_range(-0.3, 0.3), 0)), _varia(Color("d0b858"), 0.1)])
	_lote(Formas.folha(0.09, 0.8, 0.35), cap, 0.0, true, 0.12, false, 60.0)
	_ar("ruinas", 50, [Color("ffe0a0"), Color("fff4d0")], 0.09, 6.0, Vector3(0.35, 0.12, 0.1), 5.0)


# ------------------------------------------------------------ Vale do Inverno Preso
func _gelo() -> void:
	var g: Dictionary = REGIOES["gelo"]
	var c := Vector2(g["x"], g["z"])
	_tapete(c, 29.0, Color("eef6ff"), Color("d4e6f6"), 0.08, 0.22)
	# lago congelado
	var lago := _tapete(c, 7.0, Color("8fd0f0"), Color("b8ecff"), 0.13, 0.12, 0.92)
	(lago.material_override as StandardMaterial3D).roughness = 0.12
	(lago.material_override as StandardMaterial3D).metallic_specular = 0.8
	(lago.material_override as StandardMaterial3D).render_priority = -1
	for k in 7:
		var pts: Array = []
		var a := TAU * k / 7.0
		var p := c
		for q in 7:
			pts.append(p)
			a += randf_range(-0.5, 0.5)
			p += Vector2.from_angle(a) * 0.85
		_faixa(pts, 0.05, Color("f4fcff"), Color("ffffff"), 0.16, 0.5, true)
	# cristais de gelo
	var cr: Array = []
	for p in _espalha("gelo", 26, 9.5, 26.5, 3.4):
		var b := _chao(p.x, p.y)
		var e := randf_range(0.6, 1.8)
		for k in 5:
			var a := k * 1.35 + randf() * 0.4
			var inc := 0.0 if k == 0 else randf_range(0.3, 0.65)
			cr.append([Transform3D(Basis.from_euler(Vector3(0, a, 0)) * Basis.from_euler(Vector3(inc, 0, 0)) * Basis.from_scale(Vector3.ONE * e * (1.0 if k == 0 else randf_range(0.45, 0.7))), b), _varia([Color("8adcff"), Color("b8f0ff"), Color("7ab8f0")][k % 3], 0.05)])
		if e > 1.0:
			mundo.adicionar_colisor(p.x, p.y, 0.55 * e)
	_lote(Formas.torno([Vector2(0.34, -0.3), Vector2(0.42, 1.2), Vector2(0.3, 1.9), Vector2(0, 2.6)], 6, Callable(), true), cr, 0.18)
	# pinheiros nevados
	var tr: Array = []
	var co: Array = []
	var nv: Array = []
	for p in _espalha("gelo", 18, 13.0, 28.0, 4.2):
		var b := _chao(p.x, p.y)
		var e := randf_range(0.8, 1.5)
		mundo.adicionar_colisor(p.x, p.y, 0.5 * e)
		tr.append([_tr(b, Vector3.ONE * e), Color("5a4438")])
		for k in 3:
			var y := (1.1 + k * 1.35) * e
			var s := (1.0 - k * 0.24) * e
			co.append([_tr(b + Vector3(0, y, 0), Vector3(s, e, s), k * 1.1), _varia(Color("2f6a6a"), 0.05)])
			nv.append([_tr(b + Vector3(0, y + 0.42 * e, 0), Vector3(s * 0.86, e * 0.92, s * 0.86), k * 1.1), Color("f6fbff")])
	_lote(Formas.torno([Vector2(0.24, -0.3), Vector2(0.18, 1.6)], 7), tr)
	var saia := Formas.torno([Vector2(0.2, 0.2), Vector2(1.55, 0), Vector2(0.75, 1.05), Vector2(0, 1.9)], 9, Callable(), true)
	_lote(saia, co)
	_lote(saia, nv, 0.05)
	# montes de neve
	var mt: Array = []
	for p in _espalha("gelo", 34, 8.0, 27.0, 2.0):
		mt.append([_tr(_chao(p.x, p.y) + Vector3(0, -0.1, 0), Vector3(randf_range(0.8, 2.0), randf_range(0.4, 0.8), randf_range(0.8, 1.8)), randf() * TAU), _varia(Color("f2f8ff"), 0.03)])
	_lote(Formas.torno([Vector2(1.0, -0.2), Vector2(0.95, 0.15), Vector2(0.6, 0.55), Vector2(0, 0.7)], 12), mt, 0.04, false, 0.0, false)
	_arco(trilha("gelo")[trilha("gelo").size() - 5], trilha("gelo")[trilha("gelo").size() - 1])
	_ar("gelo", 190, [Color.WHITE, Color("dff2ff")], 0.13, 6.0, Vector3(0.7, -1.5, 0.3), 10.0, false)


## Portal de gelo por onde a trilha entra no vale.
func _arco(p: Vector2, alvo: Vector2) -> void:
	var n := Node3D.new()
	n.position = _chao(p.x, p.y)
	n.rotation.y = atan2(alvo.x - p.x, alvo.y - p.y)
	add_child(n)
	var gelo := toon(Color("a8e8ff"), Color(0.05, 0.16, 0.22))
	for k in 9:
		var a := PI * k / 8.0
		var e := 1.0 if k in [0, 8] else 0.8
		_peca(Formas.pedra(Vector3(0.62, 0.75, 0.55), 60 + k, true, 0.12), gelo, Vector3(cos(a) * 3.0, 0.4 + sin(a) * 3.9, 0), Vector3.ONE * e, Vector3(0, 0, a - PI / 2), n)
		if k > 1 and k < 7:
			_peca(Formas.torno([Vector2(0, -0.9), Vector2(0.12, 0)], 5, Callable(), true), gelo, Vector3(cos(a) * 2.7, 0.05 + sin(a) * 3.6, 0), Vector3.ONE * randf_range(0.7, 1.3), Vector3.ZERO, n)
	var d := Vector2.from_angle(-n.rotation.y) * 3.0
	for s in [-1.0, 1.0]:
		mundo.adicionar_colisor(p.x + d.x * s, p.y + d.y * s, 0.6)


# ------------------------------------------------------------ Fenda do Véu
func _fenda() -> void:
	var g: Dictionary = REGIOES["fenda"]
	var c := Vector2(g["x"], g["z"])
	_tapete(c, 31.0, Color("6e4a68"), Color("553a5c"), 0.08, 0.25)
	# rachaduras acesas saindo do rasgo
	for k in 11:
		var pts: Array = []
		var a := TAU * k / 11.0
		var p := c + Vector2.from_angle(a) * 3.0
		for q in randi_range(10, 16):
			pts.append(p)
			a += randf_range(-0.42, 0.42)
			p += Vector2.from_angle(a) * 1.35
		_faixa(pts, 0.42, Color("ffb060"), Color("e0287a"), 0.14, 1.0, true)
	# espinhos de pedra negra inclinados para fora
	var es: Array = []
	for p in _espalha("fenda", 46, 13.0, 29.0, 2.5):
		var d: Vector2 = (p - c).normalized()
		var e := randf_range(0.6, 2.2)
		es.append([Transform3D(Basis(Vector3(d.y, 0, -d.x).normalized(), randf_range(0.15, 0.55)) * Basis.from_scale(Vector3(e, e * randf_range(1.0, 1.7), e)), _chao(p.x, p.y)), _varia(Color("5a4468"), 0.06)])
		if e > 1.1:
			mundo.adicionar_colisor(p.x, p.y, 0.5 * e)
	_lote(Formas.torno([Vector2(0.62, -0.5), Vector2(0.5, 0.6), Vector2(0.26, 1.7), Vector2(0, 2.8)], 6, func(p: Vector3) -> Vector3: return p + Vector3(sin(p.y * 2.0) * 0.1, 0, cos(p.y * 2.3) * 0.1), true), es)
	var cr: Array = []
	for p in _espalha("fenda", 24, 9.0, 27.0, 3.0):
		cr.append([_tr(_chao(p.x, p.y), Vector3.ONE * randf_range(0.4, 0.9), randf() * TAU, Vector2(randf_range(-0.4, 0.4), randf_range(-0.4, 0.4))), Color("ff4a90") if randf() < 0.6 else Color("b060ff")])
	_lote(Formas.torno([Vector2(0.2, -0.2), Vector2(0.26, 0.6), Vector2(0, 1.5)], 5, Callable(), true), cr, 0.35, false, 0.0, false)
	# pedras flutuando
	for k in 13:
		var a := randf() * TAU
		var r := randf_range(5.0, 22.0)
		var b := _chao(c.x + cos(a) * r, c.y + sin(a) * r)
		var no := _peca(Formas.pedra(Vector3(0.9, 0.7, 0.8), 70 + k % 4, true), toon(Color("4a3a58")), b + Vector3(0, randf_range(4.0, 9.0), 0), Vector3.ONE * randf_range(0.6, 1.9), Vector3(randf(), randf(), randf()) * 3.0)
		_boias.append({"no": no, "y": no.position.y, "f": randf() * TAU, "a": randf_range(0.3, 0.8)})
	# o rasgo
	var rg := Node3D.new()
	rg.position = _chao(c.x, c.y) + Vector3(0, 5.2, 0)
	rg.rotation.y = atan2(TRILHAS["fenda"][2].x - c.x, TRILHAS["fenda"][2].y - c.y)
	add_child(rg)
	var q := QuadMesh.new()
	q.size = Vector2(7.5, 10.5)
	var pm := ShaderMaterial.new()
	pm.shader = load("res://shaders/portal.gdshader")
	var pq := _peca(q, pm, Vector3.ZERO, Vector3.ONE, Vector3.ZERO, rg)
	pq.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	portal["no"] = rg
	portal["mat"] = pm
	portal["pos"] = rg.position
	portal["luz"] = _luz(Vector3(0, 0, 1.5), Color("ff5a9a"), 2.6, 20.0, rg)
	var aro := Node3D.new()
	rg.add_child(aro)
	for k in 14:
		var a := TAU * k / 14.0
		_peca(Formas.pedra(Vector3(0.5, 0.75, 0.45), 80 + k % 3, true), toon(Color("3a2a4a")), Vector3(cos(a) * 3.7, sin(a) * 5.2, 0), Vector3.ONE * randf_range(0.7, 1.35), Vector3(0, 0, a + randf_range(-0.3, 0.3)), aro)
	_ar("fenda", 90, [Color("ff6a4a"), Color("ff4a9a"), Color("b070ff")], 0.14, 4.0, Vector3(0.2, 1.4, 0.1), 7.0)


# ------------------------------------------------------------ lago, vila e céu
## Cachoeira que desce o morro atrás do lago, entre pedras.
func _cachoeira() -> void:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var o := Vector3(14.5, 0, -64)
	var n := 22
	for i in n + 1:
		var k := i / float(n)
		var z := lerpf(-76.0, -57.0, k)
		var x := 14.5 + sin(k * 5.0) * 0.7
		var larg := 1.5 + k * 1.1
		for j in 5:
			var u := j / 4.0
			var px := x + (u - 0.5) * 2.0 * larg
			var y := maxf(mundo.altura(px, z), Magias.NIVEL_AGUA) + 0.28 - absf(u - 0.5) * 0.5
			st.set_uv(Vector2(u * 2.0, k * 6.0))
			st.set_color(Color.WHITE)
			st.set_normal(_normal(px, z))
			st.add_vertex(Vector3(px, y, z) - o)
	for i in n:
		for j in 4:
			var a := i * 5 + j
			for q in [a, a + 1, a + 5, a + 1, a + 6, a + 5]:
				st.add_index(q)
	var m := StandardMaterial3D.new()
	m.albedo_texture = _riscos()
	m.uv1_scale = Vector3(1, 0.5, 1)
	m.roughness = 0.25
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	m.emission_enabled = true
	m.emission = Color(0.12, 0.26, 0.36)
	_queda = m
	var mi := _peca(st.commit(), m, o)
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var pd: Array = []
	for k in 40:
		var z := lerpf(-77.0, -58.0, randf())
		var kk := inverse_lerp(-76.0, -57.0, z)
		var lado := 1.0 if k % 2 else -1.0
		var x := 14.5 + sin(kk * 5.0) * 0.7 + lado * (1.9 + kk * 1.1 + randf() * 2.6)
		pd.append([_tr(Vector3(x, mundo.altura(x, z) + 0.1, z), Vector3(randf_range(0.7, 1.7), randf_range(0.6, 1.5), randf_range(0.7, 1.6)), randf() * TAU), _varia(Color("8d8a86"), 0.1)])
	_lote(Formas.pedra(Vector3(0.95, 0.8, 0.85), 53, true), pd)
	var esp := magias._particulas(26, [Color.WHITE, Color("d8f0ff")], 0.9, 1.6, false)
	esp.emission_shape = CPUParticles3D.EMISSION_SHAPE_BOX
	esp.emission_box_extents = Vector3(2.4, 0.1, 0.8)
	esp.direction = Vector3.UP
	esp.spread = 40
	esp.initial_velocity_min = 0.6
	esp.initial_velocity_max = 1.6
	esp.gravity = Vector3(0, -0.4, 0)
	esp.emitting = true
	esp.visibility_range_end = 70.0
	add_child(esp)
	esp.global_position = Vector3(13.8, Magias.NIVEL_AGUA + 0.3, -58.2)


var _queda: StandardMaterial3D


## Textura de água correndo (riscos verticais que se repetem).
func _riscos() -> ImageTexture:
	var img := Image.create(64, 128, false, Image.FORMAT_RGB8)
	for y in 128:
		for x in 64:
			var u := x / 64.0 * TAU
			var v := y / 128.0 * TAU
			var r := sin(u * 5.0 + sin(v) * 0.9) * 0.5 + sin(u * 9.0 + sin(v * 2.0) * 1.3 + 2.0) * 0.35 + sin(u * 2.0 + v) * 0.25
			img.set_pixel(x, y, Color("4aa8e4").lerp(Color("f2fbff"), smoothstep(-0.1, 0.75, r)))
	img.generate_mipmaps()
	return ImageTexture.create_from_image(img)


## Cerca, espantalho, abóboras e regador na horta do moinho.
func _horta() -> void:
	var estacas: Array = []
	var ripas: Array = []
	var cantos := [Vector2(-3.2, 24.2), Vector2(7.2, 24.2), Vector2(7.2, 33.8), Vector2(-3.2, 33.8)]
	for k in 4:
		var a: Vector2 = cantos[k]
		var b: Vector2 = cantos[(k + 1) % 4]
		var n := 6
		for i in n:
			var p := a.lerp(b, i / float(n))
			var q := a.lerp(b, (i + 1) / float(n))
			estacas.append([_tr(_chao(p.x, p.y), Vector3.ONE, randf()), _varia(Color("8a6238"))])
			if k == 0 and i in [2, 3]:
				continue  # entrada
			var m := (p + q) * 0.5
			var h0 := mundo.altura(p.x, p.y)
			var h1 := mundo.altura(q.x, q.y)
			for y in [0.42, 0.8]:
				ripas.append([Transform3D(Basis.from_euler(Vector3(0, -(q - p).angle(), atan2(h1 - h0, p.distance_to(q)))) * Basis.from_scale(Vector3(p.distance_to(q), 1, 1)), Vector3(m.x, (h0 + h1) * 0.5 + y, m.y)), _varia(Color("a87c4a"))])
	_lote(Formas.torno([Vector2(0.09, -0.2), Vector2(0.08, 1.0), Vector2(0, 1.15)], 7), estacas)
	var rp := BoxMesh.new()
	rp.size = Vector3(1, 0.11, 0.05)
	_lote(rp, ripas)
	var ab: Array = []
	for p in [Vector2(-2.4, 32.9), Vector2(-1.7, 33.2), Vector2(6.4, 25.1), Vector2(6.6, 32.8), Vector2(-2.6, 25.0)]:
		ab.append([_tr(_chao(p.x, p.y), Vector3.ONE * randf_range(0.8, 1.3), randf() * TAU), _varia(Color("f08a2a"))])
	_lote(Formas.torno([Vector2(0, 0), Vector2(0.24, 0.02), Vector2(0.34, 0.18), Vector2(0.24, 0.36), Vector2(0.05, 0.36), Vector2(0.04, 0.48), Vector2(0, 0.48)], 20, func(p: Vector3) -> Vector3:
		var f := 1.0 - 0.13 * absf(sin(atan2(p.z, p.x) * 4.0))
		return Vector3(p.x * f, p.y, p.z * f)), ab)
	var e := Node3D.new()
	e.position = _chao(2, 29)
	e.rotation.y = 0.3
	add_child(e)
	var pau := toon(Color("7a5434"))
	var palha := toon(Color("e2c268"))
	_peca(Formas.torno([Vector2(0.06, 0), Vector2(0.05, 2.0)], 7), pau, Vector3.ZERO, Vector3.ONE, Vector3.ZERO, e)
	_peca(Formas.torno([Vector2(0.05, -0.8), Vector2(0.05, 0.8)], 7), pau, Vector3(0, 1.45, 0), Vector3.ONE, Vector3(0, 0, PI / 2), e)
	_peca(Formas.torno([Vector2(0.42, 0), Vector2(0.34, 0.35), Vector2(0.24, 0.8), Vector2(0, 0.86)], 12), toon(Color("3a5ab0"), Color.BLACK, true), Vector3(0, 0.8, 0), Vector3.ONE, Vector3.ZERO, e)
	for lado in [-1.0, 1.0]:
		_peca(Formas.torno([Vector2(0.12, 0), Vector2(0.17, 0.5), Vector2(0, 0.52)], 9), toon(Color("3a5ab0")), Vector3(0.18 * lado, 1.45, 0), Vector3.ONE, Vector3(0, 0, -PI / 2 * lado), e)
		for q in 4:
			_peca(Formas.folha(0.05, 0.28, 0.1), palha, Vector3(0.68 * lado, 1.45, 0), Vector3.ONE, Vector3(0.4 * (q - 1.5), 0, (-PI / 2 + 0.25 * (q - 1.5)) * lado), e)
	_peca(_esfera(0.21), palha, Vector3(0, 1.86, 0), Vector3.ONE, Vector3.ZERO, e)
	_peca(Formas.torno([Vector2(0.44, 0), Vector2(0.4, 0.05), Vector2(0.2, 0.1), Vector2(0.12, 0.4), Vector2(0, 0.62)], 14, func(p: Vector3) -> Vector3: return p + Vector3(0, 0, p.y * p.y * 0.5)), toon(Color("8a4a2a"), Color.BLACK, true), Vector3(0, 1.98, 0), Vector3.ONE, Vector3.ZERO, e)


## A clareira do Guardião: roda de menires gastos com runas apagadas e braseiros.
func _clareira() -> void:
	var c := Vector2(21, 51)
	_tapete(c, 13.0, Color("7d8a55"), Color("a89a6a"), 0.05, 0.55, 0.8)
	var it: Array = []
	for k in 12:
		var a := TAU * k / 12.0 + 0.13
		var p := c + Vector2.from_angle(a) * 13.6
		var e: float = [1.0, 0.7, 1.15, 0.45, 0.9, 1.05][k % 6]
		it.append([_tr(_chao(p.x, p.y) - Vector3(0, 0.3, 0), Vector3(1, e, 1), -a, Vector2(randf_range(-0.12, 0.12), randf_range(-0.14, 0.14))), _varia(Color("a09a92"), 0.08)])
		mundo.adicionar_colisor(p.x, p.y, 0.8)
	_lote(menir(), it)
	for k in 4:
		var p := c + Vector2.from_angle(TAU * k / 4.0 + 0.65) * 10.5
		_peca(Formas.torno([Vector2(0.5, 0), Vector2(0.2, 0.2), Vector2(0.16, 0.8), Vector2(0.55, 1.1), Vector2(0.5, 1.15), Vector2(0, 1.0)], 8, Callable(), true), toon(Color("5a5468")), _chao(p.x, p.y))
		_peca(Formas.torno([Vector2(0, 0), Vector2(0.24, 0.15), Vector2(0.16, 0.5), Vector2(0, 0.95)], 8), toon(Color("9a7af0"), Color(0.35, 0.2, 0.8)), _chao(p.x, p.y) + Vector3(0, 1.05, 0))


## Santuário Arcano: plataforma do kit sobre um anel de pedras. Dentro dele o mago se cura.
func _santuario() -> void:
	var s := (load("res://assets/kit/santuario.glb") as PackedScene).instantiate() as Node3D
	var e := 0.75
	add_child(s)
	s.position = Vector3(SANTUARIO.x, NIVEL_SANTUARIO - 0.21 * e, SANTUARIO.y)
	s.scale = Vector3.ONE * e
	var malha: MeshInstance3D = s if s is MeshInstance3D else s.find_children("*", "MeshInstance3D", true, false)[0]
	for i in malha.mesh.get_surface_count():
		var n := malha.mesh.surface_get_material(i).resource_name
		var par: Array = {"SanctuaryStone": [Color("c4c0d4"), Color.BLACK], "RuneRing": [Color("8ab8ff"), Color(0.25, 0.5, 1.0)], "AncientPillar": [Color("d6cfc4"), Color.BLACK],
			"PillarCrystal": [Color("b48cff"), Color(0.35, 0.18, 0.7)], "OuterGrass": [Color("5cae48"), Color.BLACK]}.get(n, [Color.WHITE, Color.BLACK])
		malha.set_surface_override_material(i, toon(par[0], par[1]))
	for k in 6:
		var p := SANTUARIO + Vector2.from_angle(TAU * k / 6.0) * 7.2 * e
		mundo.adicionar_colisor(p.x, p.y, 0.55)
	var pd: Array = []
	for k in 46:
		var a := TAU * k / 46.0
		var p := SANTUARIO + Vector2.from_angle(a) * (14.0 * e + 0.15)
		pd.append([_tr(Vector3(p.x, NIVEL_SANTUARIO - 0.85, p.y), Vector3(randf_range(0.8, 1.2), randf_range(0.9, 1.35), randf_range(0.8, 1.2)), randf() * TAU), _varia(Color("9a948c"), 0.08)])
	_lote(Formas.pedra(Vector3(0.95, 0.85, 0.8), 57, true), pd)
	_luz(Vector3(SANTUARIO.x, NIVEL_SANTUARIO + 2.5, SANTUARIO.y), Color("9ab0ff"), 1.4, 11.0)
	var p := magias._particulas(30, [Color("9ac8ff"), Color("d0b0ff"), Color.WHITE], 0.12, 3.5)
	p.emission_shape = CPUParticles3D.EMISSION_SHAPE_BOX
	p.emission_box_extents = Vector3(6, 0.2, 6)
	p.direction = Vector3.UP
	p.spread = 5
	p.initial_velocity_min = 0.6
	p.initial_velocity_max = 1.3
	p.gravity = Vector3.ZERO
	p.emitting = true
	p.visibility_range_end = 60.0
	add_child(p)
	p.global_position = Vector3(SANTUARIO.x, NIVEL_SANTUARIO + 0.2, SANTUARIO.y)
	# trilha que sai do caminho do leste
	_faixa(_curva([Vector2(30, -14), Vector2(37, 0), Vector2(43, 10), Vector2(46.5, 14)]), 1.2, Color("b08a5c"), Color("9c7748"), 0.06)
	_placa(_chao(29.5, -11.0), "Santuário Arcano", Color("9ab0ff"), 0.6)
	# o Grão-Mestre da Ordem, na praça
	var g := (load("res://assets/kit/grao_mestre.glb") as PackedScene).instantiate() as Node3D
	add_child(g)
	g.position = _chao(MESTRE.x, MESTRE.y)
	g.scale = Vector3.ONE * 0.95
	g.rotation.y = atan2(0.6 - MESTRE.x, 6.9 - MESTRE.y)
	var gm: MeshInstance3D = g if g is MeshInstance3D else g.find_children("*", "MeshInstance3D", true, false)[0]
	for i in gm.mesh.get_surface_count():
		var n := gm.mesh.surface_get_material(i).resource_name
		var par: Array = {"Robe": [Color("3a4ab0"), Color.BLACK], "GoldTrim": [Color("e8b84a"), Color(0.15, 0.09, 0.0)], "ArcaneGlow": [Color("a8f4ff"), Color(0.3, 0.8, 1.0)], "StaffWood": [Color("7a5030"), Color.BLACK], "SilverArmor": [Color("c4ccda"), Color.BLACK]}.get(n, [Color.WHITE, Color.BLACK])
		gm.set_surface_override_material(i, toon(par[0], par[1], true))
	mundo.adicionar_colisor(MESTRE.x, MESTRE.y, 0.8)


## Pontos suaves passando por `p`.
static func _curva(p: Array) -> Array:
	var r: Array = []
	for i in p.size() - 1:
		for k in 16:
			r.append((p[i] as Vector2).cubic_interpolate(p[i + 1], p[maxi(0, i - 1)], p[mini(p.size() - 1, i + 2)], k / 16.0))
	r.append(p[p.size() - 1])
	return r


## Pedra em pé, gasta pelo tempo (rito e clareira).
static func menir() -> ArrayMesh:
	return Formas.torno([Vector2(0.86, 0), Vector2(0.8, 0.9), Vector2(0.7, 2.0), Vector2(0.66, 3.0), Vector2(0.42, 3.7), Vector2(0, 3.9)], 9, func(p: Vector3) -> Vector3:
		var n := 1.0 + 0.09 * sin(p.y * 2.3 + p.x * 3.0) + 0.06 * cos(p.z * 5.0 + p.y)
		return Vector3(p.x * n, p.y + p.x * 0.18, p.z * n * 0.6), true)


func _lago() -> void:
	_cachoeira()
	var c := Magias.LAGO
	var junco: Array = []
	var pontas: Array = []
	for k in 60:
		var a := randf_range(0.0, TAU)
		if absf(wrapf(a - PI / 2, -PI, PI)) < 0.45:
			continue  # deixa o píer livre
		var p := c + Vector2.from_angle(a) * randf_range(12.4, 14.4)
		var b := Vector3(p.x, maxf(mundo.altura(p.x, p.y), -0.9), p.y)
		if b.y > 0.8:
			continue
		for q in 4:
			var b2 := b + Vector3(randf_range(-0.35, 0.35), 0, randf_range(-0.35, 0.35))
			var e := randf_range(0.8, 1.4)
			junco.append([_tr(b2, Vector3.ONE * e, randf() * TAU), _varia(Color("6a9a3e"), 0.1)])
			if q == 0:
				pontas.append([_tr(b2 + Vector3(0, 1.3 * e, 0), Vector3.ONE * e), Color("7a4a2a")])
	_lote(Formas.folha(0.12, 1.5, 0.12), junco, 0.0, true, 0.06, false, 75.0)
	_lote(Formas.torno([Vector2(0, -0.2), Vector2(0.06, -0.15), Vector2(0.06, 0.15), Vector2(0, 0.2)], 7), pontas, 0.0, false, 0.0, false, 75.0)
	var vit: Array = []
	var fl: Array = []
	for k in 20:
		var p := c + Vector2.from_angle(randf() * TAU) * randf_range(8.5, 12.0)
		if absf(p.x - c.x) < 2.5 and p.y > c.y:
			continue
		var b := Vector3(p.x, Magias.NIVEL_AGUA + 0.05, p.y)
		vit.append([_tr(b, Vector3.ONE * randf_range(0.6, 1.2), randf() * TAU), _varia(Color("4a9a4a"), 0.08)])
		if k % 2 == 0:
			for q in 6:
				fl.append([Transform3D(Basis.from_euler(Vector3(0, q * TAU / 6.0, 0)) * Basis.from_euler(Vector3(0.75, 0, 0)), b + Vector3(0, 0.05, 0)), Color("ffc8e0") if k % 4 else Color("fff4fa")])
	_lote(Formas.torno([Vector2(0.0, 0.0), Vector2(0.55, 0.01), Vector2(0.6, 0.07)], 12, Callable()), vit, 0.0, true, 0.0, false, 75.0)
	_lote(Formas.folha(0.16, 0.34, 0.3), fl, 0.15, true, 0.0, false, 60.0)
	# barco
	var barco := Node3D.new()
	barco.position = Vector3(c.x + 6.2, Magias.NIVEL_AGUA + 0.12, c.y + 7.2)
	barco.rotation.y = 0.8
	add_child(barco)
	var casco := func(p: Vector3) -> Vector3:
		var k := p.x / 1.0
		return Vector3(p.x * 1.9, p.y + p.x * p.x * 0.28, p.z * 0.75 * (1.0 - 0.35 * k * k))
	_peca(Formas.torno([Vector2(0, -0.35), Vector2(0.55, -0.3), Vector2(0.95, 0.05), Vector2(1.0, 0.32), Vector2(0.9, 0.32), Vector2(0.6, -0.1), Vector2(0, -0.14)], 18, casco), toon(Color("8a5a34"), Color.BLACK, true, true), Vector3.ZERO, Vector3.ONE, Vector3.ZERO, barco)
	var bx := BoxMesh.new()
	bx.size = Vector3(0.28, 0.06, 1.25)
	for x in [-0.6, 0.55]:
		_peca(bx, toon(Color("b07a48")), Vector3(x, 0.2, 0), Vector3.ONE, Vector3.ZERO, barco)
	_boias.append({"no": barco, "y": barco.position.y, "f": 0.0, "a": 0.05})


func _vila() -> void:
	# bandeirinhas entre mastros em volta da praça
	var n := 8
	var mastro := Formas.torno([Vector2(0.09, 0), Vector2(0.06, 6.7), Vector2(0.13, 6.75), Vector2(0, 7.0)], 7)
	var ms: Array = []
	var bs: Array = []
	var cordas: Array = []
	var topos: Array = []
	var cores := [Color("e2483a"), Color("f0b83a"), Color("3a8ae0"), Color("5fb84a"), Color("9a5ad0")]
	for k in n:
		var p := Vector2.from_angle(TAU * (k + 0.36) / n) * 11.6
		var b := _chao(p.x, p.y)
		ms.append([_tr(b), Color("6a4a34")])
		topos.append(b + Vector3(0, 6.6, 0))
		mundo.adicionar_colisor(p.x, p.y, 0.25)
	for k in n:
		var a: Vector3 = topos[k]
		var b: Vector3 = topos[(k + 1) % n]
		var ant := a
		for i in range(1, 13):
			var s := i / 12.0
			var p := a.lerp(b, s) - Vector3(0, sin(s * PI) * 0.9, 0)
			var meio := (ant + p) * 0.5
			var d := p - ant
			cordas.append([Transform3D(Basis.looking_at(d.normalized(), Vector3.UP) * Basis.from_scale(Vector3(1, 1, d.length())), meio), Color("4a3a30")])
			if i < 12:
				bs.append([_tr(p, Vector3(1, -1, 1), atan2(-d.z, d.x)), cores[(i + k) % 5]])
			ant = p
	var fio := BoxMesh.new()
	fio.size = Vector3(0.03, 0.03, 1)
	_lote(mastro, ms)
	_lote(fio, cordas, 0.0, false, 0.0, false, 70.0)
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for v in [Vector3(-0.2, 0, 0), Vector3(0, 0.5, 0), Vector3(0.2, 0, 0)]:
		st.set_normal(Vector3.BACK)
		st.add_vertex(v)
	_lote(st.commit(), bs, 0.12, true, 0.1, false, 80.0)


func _ceu() -> void:
	# bandos de pássaros em círculos largos e borboletas perto do chão
	var asa := func(larg: float, comp: float) -> ArrayMesh:
		var st := SurfaceTool.new()
		st.begin(Mesh.PRIMITIVE_TRIANGLES)
		for v in [Vector3(0, 0, -comp), Vector3(larg, 0, 0), Vector3(0, 0, comp), Vector3(0, 0, -comp), Vector3(-larg, 0, 0), Vector3(0, 0, comp)]:
			st.set_normal(Vector3.UP)
			st.add_vertex(v)
		return st.commit()
	var m := ShaderMaterial.new()
	m.shader = load("res://shaders/asas.gdshader")
	for b in 3:
		var bando := Node3D.new()
		add_child(bando)
		for k in 6:
			var mi := _peca(asa.call(0.9, 0.22), m, Vector3(k * 1.5 - 3.5, absf(k - 2.5) * -0.3, absf(k - 2.5) * 1.6), Vector3.ONE, Vector3.ZERO, bando)
			mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			mi.visibility_range_end = 0.0
		_passaros.append({"no": bando, "c": Vector3([10, -50, 60][b], 32 + b * 6, [-10, 40, 10][b]), "r": 34.0 + b * 9.0, "f": b * 2.1, "v": 0.13})
	var cores := [Color("ffd24a"), Color("ff8ac0"), Color("8ac8ff"), Color("ffffff")]
	for k in 14:
		var mb := m.duplicate() as ShaderMaterial
		mb.set_shader_parameter("cor", cores[k % 4])
		mb.set_shader_parameter("ritmo", 16.0)
		var no := _peca(asa.call(0.13, 0.09), mb, Vector3.ZERO)
		no.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		no.visibility_range_end = 35.0
		var p := Vector2.from_angle(randf() * TAU) * randf_range(16.0, 34.0)
		_passaros.append({"no": no, "c": _chao(p.x, p.y) + Vector3(0, 1.1, 0), "r": randf_range(1.0, 2.4), "f": randf() * TAU, "v": randf_range(0.7, 1.2), "borboleta": true})


# ------------------------------------------------------------ em jogo
## Peso (0–1) de cada região na posição do mago.
static func peso(id: String, p: Vector3) -> float:
	var g: Dictionary = REGIOES[id]
	var d := Vector2(p.x - g["x"], p.z - g["z"]).length()
	return 1.0 - smoothstep(float(g["r"]) - 6.0, float(g["r"]) + 12.0, d)


func curar_arvore(animado := true) -> void:
	for o in arvore["olhos"]:
		(o as MeshInstance3D).scale = Vector3(0.16, 0.34, 0.3)
	(arvore["folhas"] as ShaderMaterial).set_shader_parameter("brilho_proprio", 0.3)
	(arvore["luz"] as OmniLight3D).light_energy = 2.6
	if animado:
		var p: Vector3 = arvore["pos"]
		for k in 5:
			get_tree().create_timer(k * 0.35).timeout.connect(func():
				magias.explosao(p + Vector3(randf_range(-4, 4), randf_range(6, 11), randf_range(-4, 4)), 50, [Color("7fffe0"), Color("ffd0f0"), Color.WHITE], 4.0, 0.25, 2.0, -0.6, 0.8))


func acender_estatua() -> void:
	var c: ShaderMaterial = estatua["cristal"]
	c.set_shader_parameter("cor", Color("ffe08a"))
	c.set_shader_parameter("emissao", Color(1.0, 0.7, 0.2))
	(estatua["luz"] as OmniLight3D).light_energy = 3.0


## Fecha o rasgo (final da história).
func fechar_portal(animado := true) -> void:
	var no: Node3D = portal["no"]
	(portal["luz"] as OmniLight3D).light_energy = 0.0
	if animado:
		var tw := create_tween()
		tw.tween_property(no, "scale", Vector3(0.02, 1.1, 1), 1.6).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_IN)
		tw.tween_callback(func():
			no.visible = false
			magias.explosao(portal["pos"], 200, [Color("ff9ac8"), Color.WHITE, Color("ffe08a")], 14.0, 0.4, 2.2, -1.0, 0.8)
			magias.clarao(portal["pos"], Color.WHITE, 40.0, 1.4)
			Som.tocar("convergencia", 2.0, 0.0))
	else:
		no.visible = false


func _process(dt: float) -> void:
	_t += dt
	if jogador == null:
		return
	var p := jogador.global_position
	if _queda:
		_queda.uv1_offset.y = fposmod(-_t * 0.55, 1.0)
	for a in _ambientes:
		var liga: bool = peso(a["id"], p) > 0.02
		var no: CPUParticles3D = a["no"]
		if no.emitting != liga:
			no.emitting = liga
			no.visible = liga
	for b in _boias:
		var no: Node3D = b["no"]
		no.position.y = b["y"] + sin(_t * 0.8 + b["f"]) * b["a"]
	for s in _passaros:
		var no: Node3D = s["no"]
		var ang: float = _t * s["v"] + s["f"]
		var c: Vector3 = s["c"]
		if s.has("borboleta"):
			if c.distance_squared_to(p) > 1600.0:
				continue
			no.position = c + Vector3(cos(ang) * s["r"], sin(ang * 3.7) * 0.35, sin(ang * 1.3) * s["r"])
		else:
			no.position = c + Vector3(cos(ang), sin(ang * 1.7) * 0.06, sin(ang)) * s["r"]
		no.rotation.y = -ang + PI
	# nome da região ao entrar
	var nova := ""
	for id in REGIOES:
		if peso(id, p) > 0.6:
			nova = id
	if nova != regiao:
		regiao = nova
		if nova != "":
			if not nova in visitadas:
				visitadas.append(nova)
			entrou.emit(nova, REGIOES[nova]["nome"], REGIOES[nova]["texto"])
