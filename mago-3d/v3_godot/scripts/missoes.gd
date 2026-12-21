class_name Missoes
extends Node3D
## A história em capítulos. Cada capítulo libera missões; terminar todas abre o próximo.
##  1 O Primeiro Círculo: treino na arena e a Horta do Moinho.
##  2 Chamas no Lago: o Lago em Chamas e a caça às Fagulhas.
##  3 O Céu Antigo: o Rito das Constelações e os guardas do caminho (Silfos e Golens).
##  4 O Guardião do Véu: as Ondinas do moinho e o chefe na clareira ao sul.
##  5 a 8, o segundo ato e as tarefas livres: ver ato2.gd. 9 é o Epílogo (jogo livre).
## Missões que usam os elementos de jeitos diferentes (não só "derrote 10"):
##  • O Lago em Chamas — apagar as Chamas do Véu com Água, Terra ou Ar (o Fogo as alimenta).
##  • O Rito das Constelações — no círculo de pedras cai a noite; as runas acendem numa ordem e o mago
##    precisa acertar as pedras na mesma ordem. Errou, a sequência recomeça.
##  • A Horta do Moinho — ofício: fazer os brotos crescerem com Água e Terra (o Fogo queima a plantação).
## Os alvos recebem as magias pelo sinal Magias.impacto (acerto direto ou área).

signal mudou
signal concluida(m: Dictionary)
## Primeira vez que o mago vê uma reação do mundo (vai para o grimório).
signal descoberta(chave: String, titulo: String, texto: String)
signal aviso(texto: String, cor: Color)
signal capitulo_mudou(n: int, titulo: String, texto: String)


## Alvo de missão: mesmo contrato dos bonecos para mira e colisão das magias.
class Alvo extends Node3D:
	var raio_alvo := 1.0
	var altura_alvo := 1.0
	var meia_altura := 1.2
	var miravel := true
	var dados := {}


const LAGO := Vector3(13.097, -0.5, -50.838)
const RITO := Vector2(52, -12)
const HORTA := [Vector2(0, 27), Vector2(4, 27), Vector2(0, 31), Vector2(4, 31)]
const RUNAS := [
	[[0.38, 0.1, 0.38, 0.9], [0.38, 0.38, 0.72, 0.16], [0.38, 0.6, 0.72, 0.38]],
	[[0.3, 0.9, 0.3, 0.12], [0.3, 0.12, 0.72, 0.34], [0.72, 0.34, 0.72, 0.9]],
	[[0.36, 0.1, 0.36, 0.9], [0.36, 0.3, 0.68, 0.5], [0.68, 0.5, 0.36, 0.7]],
	[[0.5, 0.9, 0.5, 0.1], [0.5, 0.46, 0.24, 0.16], [0.5, 0.46, 0.76, 0.16]],
	[[0.24, 0.14, 0.76, 0.86], [0.76, 0.14, 0.24, 0.86], [0.24, 0.14, 0.24, 0.86], [0.76, 0.14, 0.76, 0.86]],
]

const CAPITULOS := [
	{"titulo": "Prólogo", "texto": ""},
	{"titulo": "O Primeiro Círculo", "texto": "A Ordem dos Sete Círculos aceita um novo aprendiz. Treine na arena e ajude a vila: a seca chegou à horta."},
	{"titulo": "Chamas no Lago", "texto": "O Véu se rasgou sobre o lago. Chamas que não queimam lenha, e criaturas de fagulha saindo delas."},
	{"titulo": "O Céu Antigo", "texto": "As pedras do leste guardam a ordem das primeiras estrelas. Silfos e Golens vigiam o caminho."},
	{"titulo": "O Guardião do Véu", "texto": "Algo grande atravessou o rasgo. Na clareira ao sul, além do moinho, o Guardião desperta."},
	{"titulo": "O Bosque Sussurrante", "texto": "O rasgo se fechou, mas a podridão ficou. A oeste, a Árvore-Mãe adoeceu.",},
	{"titulo": "Ruínas da Ordem", "texto": "A Árvore falou de uma luz antiga, guardada nas ruínas do leste."},
	{"titulo": "O Inverno Preso", "texto": "Quatro aprendizes sumiram ao norte, onde um inverno se recusa a ir embora."},
	{"titulo": "A Fenda do Véu", "texto": "Tudo leva ao sul. Alguém prendeu o rasgo aberto, e está esperando."},
	{"titulo": "Epílogo", "texto": "A Fenda se fechou de vez. O vale é seu para andar: há contratos, cristais e um santuário à sua espera."},
]

## O capítulo do Epílogo (jogo livre).
const FIM := 9

var capitulo := 0
var ato2: Ato2
var mundo: Mundo
var jogador: Jogador
var magias: Magias
var visual: Node
var cenario: Cenario
var lista: Array = []
var chamas: Array = []
var pedras: Array = []
var canteiros: Array = []
var rito := {"estado": "dormindo", "seq": [], "passo": 0, "t": 0.0}
var noite := 0.0
var faroes := {}
var vistos := {}
var _estrelas: Array = []
var _ceu_estrelas: CPUParticles3D
var _sol: DirectionalLight3D
var _env: Environment
var _base := {}
var _t := 0.0


func montar() -> void:
	lista = [
		{"id": "treino", "cap": 1, "meta": 12, "conta": 0, "titulo": "Primeiras Faíscas", "resumo": "Acerte os bonecos de treino da arena 12 vezes.", "x": 16.0, "z": -18.7, "cor": Color("ffd36a"), "feito": false, "progresso": "0/12",
			"lore": "O mestre da arena diz que todo arquimago começou errando bonecos de palha."},
		{"id": "fagulhas", "cap": 2, "meta": 5, "conta": 0, "titulo": "Caça às Fagulhas", "resumo": "Derrote 5 Fagulhas do Véu perto do lago. A Água vence o Fogo.", "x": 17.0, "z": -28.0, "cor": Color("ff7a1e"), "feito": false, "progresso": "0/5",
			"lore": "As Fagulhas não são fogo de verdade: são saudade de fogo, vindas de um mundo que já queimou."},
		{"id": "guardas", "cap": 3, "meta": 5, "conta": 0, "titulo": "Os Guardas do Caminho", "resumo": "Derrote 5 Silfos ou Golens. O Fogo vence o Ar; o Ar vence a Terra.", "x": 26.0, "z": -13.0, "cor": Color("7ff0bc"), "feito": false, "progresso": "0/5",
			"lore": "Silfos e Golens não servem ao Véu: só odeiam quem acorda as pedras antigas."},
		{"id": "ondinas", "cap": 4, "meta": 4, "conta": 0, "titulo": "Águas Paradas", "resumo": "Derrote 4 Ondinas Sombrias junto ao moinho. A Terra vence a Água.", "x": -15.0, "z": 30.0, "cor": Color("3aa8ff"), "feito": false, "progresso": "0/4",
			"lore": "O poço do moinho voltou a ter água limpa. O moleiro jura que ouviu alguém agradecer lá do fundo."},
		{"id": "guardiao", "cap": 4, "meta": 1, "conta": 0, "titulo": "O Guardião do Véu", "resumo": "Vença o Guardião na clareira ao sul. Ele troca de elemento: use a fraqueza da vez.", "x": 21.0, "z": 51.0, "cor": Color("b9a0ff"), "feito": false, "progresso": "",
			"lore": "O Guardião não era mau: era a porta. Com ele caído, o rasgo do Véu se fecha devagar, como uma ferida."},
		{"id": "lago", "cap": 2, "titulo": "O Lago em Chamas", "resumo": "Apague as Chamas do Véu com Água, Terra ou Ar. O Fogo só as alimenta.", "x": LAGO.x, "z": LAGO.z, "cor": Color("ff8a4a"), "feito": false, "progresso": "0/5",
			"lore": "As Chamas do Véu nascem onde o Véu está fino. Apagá-las não fecha o rasgo: só o esconde, por enquanto."},
		{"id": "rito", "cap": 3, "titulo": "O Rito das Constelações", "resumo": "No círculo de pedras a leste, repita a ordem em que as estrelas acendem.", "x": RITO.x, "z": RITO.y, "cor": Color("b9a0ff"), "feito": false, "progresso": "",
			"lore": "As cinco pedras são mais velhas que o castelo. Guardam a ordem em que as estrelas acenderam no primeiro céu."},
		{"id": "horta", "cap": 1, "titulo": "A Horta do Moinho", "resumo": "Faça os brotos crescerem com Água e Terra. O Fogo queima a plantação.", "x": 2.0, "z": 29.0, "cor": Color("7fe05a"), "feito": false, "progresso": "0/4",
			"lore": "O moleiro jura que a seca começou no mesmo dia em que as chamas surgiram no lago."},
	]
	ato2 = Ato2.new()
	ato2.name = "Ato2"
	ato2.ms = self
	add_child(ato2)
	if visual:
		_sol = visual.get_node_or_null("SolEstilizado")
		var we := visual.get_node_or_null("AmbienteRPG") as WorldEnvironment
		if we:
			_env = we.environment
	if _sol:
		_base["sol"] = _sol.light_energy
		_base["sol_cor"] = _sol.light_color
	if _env:
		_base["amb"] = _env.ambient_light_energy
		_base["bg"] = _env.background_energy_multiplier
		_base["fog"] = _env.fog_light_color
		_base["exp"] = _env.tonemap_exposure
	_montar_lago()
	_montar_rito()
	_montar_horta()
	ato2.montar()
	for m in lista:
		if m.get("livre", false):
			continue
		faroes[m["id"]] = _farol(Vector3(m["x"], magias.chao(m["x"], m["z"]), m["z"]), m["cor"])
		faroes[m["id"]].visible = false
	magias.impacto.connect(_impacto)


func ativa(id: String) -> bool:
	var m := missao(id)
	return not m.is_empty() and not m["feito"] and (capitulo >= m["desde"] if m.get("livre", false) else m["cap"] == capitulo)


## Missões do capítulo atual (para o painel e o minimapa).
func atuais() -> Array:
	var r: Array = []
	for m in lista:
		if m["cap"] == capitulo:
			r.append(m)
	for m in lista:
		if m.get("livre", false) and ativa(m["id"]):
			r.append(m)
	return r


## Abre o capítulo n: mostra faróis, acende as chamas do lago etc.
func abrir_capitulo(n: int, silencioso := false) -> void:
	capitulo = n
	for id in faroes:
		(faroes[id] as Node3D).visible = ativa(id)
	var lago_vivo: bool = n >= 2 and not missao("lago")["feito"]
	for c in chamas:
		c.visible = lago_vivo and c.dados["acesa"]
		c.miravel = c.visible
	ato2.atualizar()
	if not silencioso:
		var cap: Dictionary = CAPITULOS[mini(n, CAPITULOS.size() - 1)]
		capitulo_mudou.emit(n, cap["titulo"], cap["texto"])
	mudou.emit()


## Missões de contagem (treino, caçadas, chefe).
func contar(id: String, n := 1) -> void:
	if not ativa(id):
		return
	var m := missao(id)
	m["conta"] = mini(int(m["meta"]), int(m["conta"]) + n)
	m["progresso"] = "%d/%d" % [m["conta"], m["meta"]] if int(m["meta"]) > 1 else ""
	mudou.emit()
	if m["conta"] >= m["meta"]:
		_concluir(id)


## Estado para salvar.
func estado() -> Dictionary:
	var feitas: Array = []
	var contas := {}
	for m in lista:
		if m["feito"]:
			feitas.append(m["id"])
		contas[m["id"]] = m.get("conta", 0)
	return {"capitulo": capitulo, "feitas": feitas, "contas": contas, "vistos": vistos.keys(), "ato2": ato2.estado()}


## Recupera um jogo salvo (sem anúncios): missões feitas, contagens e o mundo como ficou.
func restaurar(e: Dictionary) -> void:
	for k in e.get("vistos", []):
		vistos[k] = true
	for m in lista:
		m["conta"] = int(e.get("contas", {}).get(m["id"], 0))
		if m.has("meta") and int(m["meta"]) > 1:
			m["progresso"] = "%d/%d" % [m["conta"], m["meta"]]
		if m["id"] in e.get("feitas", []):
			m["feito"] = true
	if missao("lago")["feito"]:
		for c in chamas:
			c.dados["acesa"] = false
			magias.alvos.erase(c)
	if missao("horta")["feito"]:
		for c in canteiros:
			c.dados["g"] = 1.0
			c.dados["pronto"] = true
			c.miravel = false
			magias.alvos.erase(c)
			for fl in c.dados["flores"]:
				fl.visible = true
			_crescer(c)
	if missao("rito")["feito"]:
		rito["estado"] = "completo"
		for p in pedras:
			p.dados["fixa"] = true
	ato2.restaurar(e.get("ato2", {}))
	abrir_capitulo(int(e.get("capitulo", 1)), true)


func missao(id: String) -> Dictionary:
	for m in lista:
		if m["id"] == id:
			return m
	return {}


func _concluir(id: String) -> void:
	var m := missao(id)
	if m["feito"]:
		return
	m["feito"] = true
	if faroes.has(id):
		var f: Node3D = faroes[id]
		var tw := create_tween()
		tw.tween_property(f, "scale:x", 0.01, 1.2)
		tw.parallel().tween_property(f, "scale:z", 0.01, 1.2)
		tw.tween_callback(f.hide)
	concluida.emit(m)
	mudou.emit()
	if m.get("livre", false):
		return
	# capítulo completo: abre o próximo
	for o in lista:
		if o["cap"] == capitulo and not o["feito"]:
			return
	get_tree().create_timer(3.5).timeout.connect(func(): abrir_capitulo(capitulo + 1))


func _descobrir(chave: String, titulo: String, texto: String) -> void:
	if vistos.has(chave):
		return
	vistos[chave] = true
	descoberta.emit(chave, titulo, texto)


# ------------------------------------------------------------ peças
func _mat(cor: Color, rugoso := 0.9) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = cor
	m.roughness = rugoso
	return m


func _mat_aditivo(cor: Color) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	m.albedo_color = cor
	return m


func _malha(mesh: Mesh, mat: Material, pai: Node3D, pos := Vector3.ZERO) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	mi.mesh = mesh
	mi.material_override = mat
	pai.add_child(mi)
	mi.position = pos
	return mi


## Coluna de luz que marca a missão de longe.
func _farol(pos: Vector3, cor: Color) -> Node3D:
	var no := Node3D.new()
	add_child(no)
	no.global_position = pos
	var cm := CylinderMesh.new()
	cm.top_radius = 0.25
	cm.bottom_radius = 0.7
	cm.height = 60
	cm.radial_segments = 12
	cm.rings = 1
	cm.cap_top = false
	cm.cap_bottom = false
	var mi := _malha(cm, _mat_aditivo(Color(cor, 0.16)), no, Vector3(0, 30, 0))
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	return no


func _alvo(pos: Vector3, raio: float, altura: float, meia: float) -> Alvo:
	var a := Alvo.new()
	a.raio_alvo = raio
	a.altura_alvo = altura
	a.meia_altura = meia
	add_child(a)
	a.global_position = pos
	magias.alvos.append(a)
	return a


# ------------------------------------------------------------ O Lago em Chamas
func _montar_lago() -> void:
	for k in 5:
		var a := k / 5.0 * TAU + 0.4
		var r := 5.0 + (k % 2) * 3.0
		var pos := LAGO + Vector3(cos(a) * r, 0, sin(a) * r)
		var alvo := _alvo(pos, 1.1, 1.3, 1.7)
		var fogo := magias._particulas(40, [Color("ff7a1e"), Color("ff3a6a"), Color("b060ff")], 0.7, 0.9)
		fogo.emission_shape = CPUParticles3D.EMISSION_SHAPE_SPHERE
		fogo.emission_sphere_radius = 0.5
		fogo.direction = Vector3.UP
		fogo.spread = 12
		fogo.initial_velocity_min = 1.8
		fogo.initial_velocity_max = 3.2
		fogo.gravity = Vector3(0, 1.0, 0)
		fogo.emitting = true
		alvo.add_child(fogo)
		var brasas := magias._particulas(14, [Color("ffd25a"), Color("d090ff")], 0.12, 1.6)
		brasas.emission_shape = CPUParticles3D.EMISSION_SHAPE_SPHERE
		brasas.emission_sphere_radius = 0.7
		brasas.direction = Vector3.UP
		brasas.spread = 30
		brasas.initial_velocity_min = 2.0
		brasas.initial_velocity_max = 4.0
		brasas.gravity = Vector3.ZERO
		brasas.emitting = true
		alvo.add_child(brasas)
		var fumaca := magias._particulas(10, [Color("3a2c3c"), Color("5a4a5a")], 1.0, 2.2, false)
		fumaca.emission_shape = CPUParticles3D.EMISSION_SHAPE_SPHERE
		fumaca.emission_sphere_radius = 0.4
		fumaca.direction = Vector3.UP
		fumaca.initial_velocity_min = 1.0
		fumaca.initial_velocity_max = 1.6
		fumaca.gravity = Vector3(0, 0.6, 0)
		fumaca.position.y = 2.0
		fumaca.emitting = true
		alvo.add_child(fumaca)
		var luz := OmniLight3D.new()
		luz.light_color = Color("ff6a4a")
		luz.light_energy = 2.2
		luz.omni_range = 8.0
		luz.position.y = 1.4
		alvo.add_child(luz)
		alvo.visible = false
		alvo.miravel = false
		alvo.dados = {"tipo": "chama", "vida": 2.0, "fogo": fogo, "brasas": brasas, "fumaca": fumaca, "luz": luz, "acesa": true}
		chamas.append(alvo)


func _reagir_chama(a: Alvo, els: Array, forca: float) -> void:
	var d: Dictionary = a.dados
	if not d["acesa"]:
		return
	var apaga := 0.0
	if "agua" in els: apaga += 1.0
	if "terra" in els: apaga += 0.8
	if "ar" in els: apaga += 0.6
	var pos := a.global_position
	if apaga == 0.0 and "fogo" in els:
		d["vida"] = minf(3.0, d["vida"] + 0.5 * forca)
		magias.explosao(pos + Vector3(0, 1, 0), 30, [Color("ff7a1e"), Color("b060ff")], 6.0, 0.4, 0.7, 2.0, 1.5)
		magias.clarao(pos + Vector3(0, 1, 0), Color("ff6a4a"), 10.0)
		_descobrir("chama_fogo", "Fogo não apaga fogo", "Lançar Fogo nas Chamas do Véu só as faz crescer. Elas se alimentam de calor.")
		aviso.emit("A chama se alimentou do seu fogo!", Color("ff8a4a"))
	else:
		d["vida"] -= apaga * forca
		magias.explosao(pos + Vector3(0, 1, 0), 16, [Color("eef3f8"), Color("c8d4e0")], 2.5, 0.8, 1.2, 1.0, 1.5, 0.0, false)
	_escala_chama(a)
	if d["vida"] <= 0:
		d["acesa"] = false
		a.miravel = false
		magias.alvos.erase(a)
		for k in ["fogo", "brasas", "fumaca"]:
			(d[k] as CPUParticles3D).emitting = false
		create_tween().tween_property(d["luz"], "light_energy", 0.0, 0.8)
		magias.explosao(pos + Vector3(0, 0.6, 0), 30, [Color("f4f7fa"), Color("d0dae4")], 4.0, 1.4, 2.2, 1.2, 1.2, 0.0, false)
		magias.circulo(pos, Color("8fd0ff"), 3.0, 1.0)
		if "agua" in els:
			_descobrir("chama_agua", "Água sobre o Véu", "A água apaga as Chamas do Véu e sobe em vapor.")
		elif "terra" in els:
			_descobrir("chama_terra", "Terra que abafa", "A pedra cai sobre a chama e a sufoca.")
		elif "ar" in els:
			_descobrir("chama_ar", "O sopro", "Vento forte o bastante apaga até as Chamas do Véu.")
		var n := 0
		for c in chamas:
			if not c.dados["acesa"]:
				n += 1
		var m := missao("lago")
		m["progresso"] = "%d/5" % n
		aviso.emit("Chama apagada (%d/5)" % n, Color("8fd0ff"))
		mudou.emit()
		jogador.ganhar_xp(8)
		if n == 5:
			_concluir("lago")


func _escala_chama(a: Alvo) -> void:
	var v: float = a.dados["vida"]
	(a.dados["fogo"] as CPUParticles3D).scale_amount_min = 0.25 + 0.2 * v
	(a.dados["fogo"] as CPUParticles3D).scale_amount_max = 0.45 + 0.3 * v
	(a.dados["luz"] as OmniLight3D).light_energy = 0.8 + 0.7 * v


# ------------------------------------------------------------ O Rito das Constelações
func _textura_runa(segs: Array) -> ImageTexture:
	var n := 96
	var img := Image.create(n, n, false, Image.FORMAT_RGBA8)
	for y in n:
		for x in n:
			var p := Vector2(x + 0.5, y + 0.5) / n
			var dmin := 9.0
			for s in segs:
				var a := Vector2(s[0], s[1])
				var b := Vector2(s[2], s[3])
				var ab := b - a
				var t := clampf((p - a).dot(ab) / ab.length_squared(), 0, 1)
				dmin = minf(dmin, p.distance_to(a + ab * t))
			var nucleo := clampf(1.0 - (dmin - 0.035) / 0.02, 0, 1)
			var halo := clampf(1.0 - dmin / 0.16, 0, 1)
			var al := maxf(nucleo, halo * halo * 0.55)
			img.set_pixel(x, y, Color(1, 1, 1, al))
	img.generate_mipmaps()
	return ImageTexture.create_from_image(img)


func _montar_rito() -> void:
	var cy := magias.chao(RITO.x, RITO.y)
	var centro := Vector3(RITO.x, cy, RITO.y)
	var pedra := Cenario.toon(Color("a29c98"), Color.BLACK, true)
	var musgo := Cenario.toon(Color("6a9a48"))
	var altar := CylinderMesh.new()
	altar.top_radius = 1.1
	altar.bottom_radius = 1.4
	altar.height = 0.9
	altar.radial_segments = 8
	var raiz := Node3D.new()
	add_child(raiz)
	raiz.global_position = centro
	_malha(altar, pedra, raiz, Vector3(0, 0.3, 0))
	var circ := magias._plano_textura(magias.tex_circulo, Color("8a70ff"), 15.0, true)
	circ.global_position = centro + Vector3(0, 0.08, 0)
	(circ.material_override as StandardMaterial3D).albedo_color.a = 0.25
	var bloco := Cenario.menir()
	var topo := Formas.torno([Vector2(0.62, -0.3), Vector2(0.66, 0.0), Vector2(0.4, 0.25), Vector2(0, 0.32)], 9)
	var face := QuadMesh.new()
	face.size = Vector2(0.95, 0.95)
	for k in 5:
		var a := k / 5.0 * TAU - PI / 2
		var pos := centro + Vector3(cos(a) * 6.5, 0, sin(a) * 6.5)
		pos.y = magias.chao(pos.x, pos.z) - 0.2
		var alvo := _alvo(pos, 0.95, 1.9, 1.9)
		alvo.miravel = false
		var corpo := Node3D.new()
		alvo.add_child(corpo)
		corpo.look_at_from_position(pos, Vector3(centro.x, pos.y, centro.z), Vector3.UP)
		corpo.global_position = pos
		corpo.rotate_object_local(Vector3.FORWARD, randf_range(-0.06, 0.06))
		_malha(bloco, pedra, corpo)
		_malha(topo, musgo, corpo, Vector3(0, 3.55, 0.04)).scale = Vector3(0.85, 1, 0.6)
		var mr := _mat_aditivo(Color(0.75, 0.65, 1.0, 0.12))
		mr.albedo_texture = _textura_runa(RUNAS[k])
		var runa := _malha(face, mr, corpo, Vector3(0, 2.0, -0.62))
		runa.rotation.y = PI
		runa.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		var luz := OmniLight3D.new()
		luz.light_color = Color("a890ff")
		luz.light_energy = 0.0
		luz.omni_range = 6.0
		luz.position = Vector3(0, 2.2, -1.0)
		corpo.add_child(luz)
		# a estrela que corresponde à pedra, no céu acima do círculo
		var est := MeshInstance3D.new()
		est.mesh = magias.quad
		var sm := ShaderMaterial.new()
		sm.shader = Magias.SPRITE
		sm.set_shader_parameter("textura", magias.tex["arcano"])
		sm.set_shader_parameter("tint", Color(0.85, 0.8, 1.0))
		sm.set_shader_parameter("opacidade", 0.0)
		est.material_override = sm
		est.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(est)
		est.global_position = centro + Vector3(cos(a) * 14, 26 + (k % 2) * 5, sin(a) * 14)
		est.scale = Vector3.ONE * 3.0
		_estrelas.append(sm)
		alvo.dados = {"tipo": "pedra", "idx": k, "runa": mr, "luz": luz, "brilho": 0.0, "fixa": false}
		pedras.append(alvo)
	_ceu_estrelas = magias._particulas(160, [Color.WHITE, Color("dcd4ff"), Color("fff2c8")], 0.5, 6.0)
	_ceu_estrelas.emission_shape = CPUParticles3D.EMISSION_SHAPE_BOX
	_ceu_estrelas.emission_box_extents = Vector3(70, 8, 70)
	_ceu_estrelas.initial_velocity_max = 0.0
	_ceu_estrelas.initial_velocity_min = 0.0
	_ceu_estrelas.gravity = Vector3.ZERO
	_ceu_estrelas.emitting = false
	add_child(_ceu_estrelas)
	_ceu_estrelas.global_position = centro + Vector3(0, 45, 0)


func _acender(idx: int, fixa: bool) -> void:
	var d: Dictionary = pedras[idx].dados
	d["brilho"] = 1.0
	d["fixa"] = fixa
	var pos: Vector3 = pedras[idx].global_position + Vector3(0, 2.1, 0)
	magias.explosao(pos, 20, [Color("b9a0ff"), Color.WHITE], 2.5, 0.2, 0.6, 0.0, 2.0)


func _apagar_pedras() -> void:
	for p in pedras:
		p.dados["fixa"] = false


func _rito(dt: float) -> void:
	var jp := jogador.global_position
	var dist := Vector2(jp.x, jp.z).distance_to(RITO)
	var r := rito
	match r["estado"]:
		"dormindo":
			if dist < 10.0 and jogador.morto == 0 and ativa("rito"):
				var seq := [0, 1, 2, 3, 4]
				seq.shuffle()
				r["seq"] = seq
				r["passo"] = 0
				r["t"] = -1.8
				r["mostrado"] = -1
				r["estado"] = "mostrando"
				aviso.emit("A noite cai sobre o círculo de pedras. Observe as estrelas…", Color("b9a0ff"))
				_descobrir("rito_inicio", "O céu antigo", "Dentro do círculo de pedras o tempo é outro: é sempre noite quando o rito desperta.")
		"mostrando":
			r["t"] += dt
			if r["t"] >= 0.0:
				var k := int(r["t"] / 0.95)
				if k < 5 and k > int(r.get("mostrado", -1)):
					r["mostrado"] = k
					_acender(r["seq"][k], false)
				elif k >= 5:
					r["estado"] = "vez"
					r["passo"] = 0
					for p in pedras:
						p.miravel = true
					aviso.emit("Sua vez: acerte as pedras na mesma ordem.", Color("d8c8ff"))
			if dist > 18.0:
				_desfazer_rito()
		"vez":
			if dist > 18.0:
				_desfazer_rito()
	# brilho das runas e das estrelas
	for p in pedras:
		var d: Dictionary = p.dados
		if not d["fixa"]:
			d["brilho"] = maxf(0.0, d["brilho"] - dt * 1.6)
		var b: float = 1.0 if d["fixa"] else d["brilho"]
		(d["runa"] as StandardMaterial3D).albedo_color = Color(0.75, 0.65, 1.0, 0.12 + 0.88 * b)
		(d["luz"] as OmniLight3D).light_energy = 3.0 * b
		var est: ShaderMaterial = _estrelas[d["idx"]]
		est.set_shader_parameter("opacidade", noite * (0.18 + 0.82 * b))
		est.set_shader_parameter("giro", _t * 0.4 + d["idx"])


func _desfazer_rito() -> void:
	if rito["estado"] == "completo":
		return
	rito["estado"] = "dormindo"
	_apagar_pedras()
	for p in pedras:
		p.miravel = false


func _reagir_pedra(a: Alvo) -> void:
	var r := rito
	if r["estado"] != "vez":
		return
	var idx: int = a.dados["idx"]
	if a.dados["fixa"]:
		return
	if idx == r["seq"][r["passo"]]:
		_acender(idx, true)
		r["passo"] += 1
		missao("rito")["progresso"] = "%d/5" % r["passo"]
		mudou.emit()
		if r["passo"] >= 5:
			r["estado"] = "completo"
			for p in pedras:
				p.miravel = false
			var c := Vector3(RITO.x, magias.chao(RITO.x, RITO.y), RITO.y)
			var cm := CylinderMesh.new()
			cm.top_radius = 1.6
			cm.bottom_radius = 0.6
			cm.height = 80
			cm.cap_top = false
			cm.cap_bottom = false
			var feixe := _malha(cm, _mat_aditivo(Color(0.72, 0.62, 1.0, 0.35)), self)
			feixe.global_position = c + Vector3(0, 40, 0)
			feixe.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			feixe.scale = Vector3(0.01, 1, 0.01)
			create_tween().tween_property(feixe, "scale", Vector3.ONE, 0.8).set_trans(Tween.TRANS_BACK)
			magias.explosao(c + Vector3(0, 1, 0), 90, [Color("b9a0ff"), Color.WHITE, Color("ffe08a")], 9.0, 0.3, 1.6, 0.0, 1.0)
			magias.circulo(c, Color("b9a0ff"), 14.0, 2.5, 0.6)
			magias.clarao(c + Vector3(0, 2, 0), Color("b9a0ff"), 20.0, 1.5)
			jogador.ganhar_xp(20)
			_concluir("rito")
	else:
		aviso.emit("A ordem se quebrou. As estrelas recomeçam…", Color("ff8a8a"))
		magias.explosao(a.global_position + Vector3(0, 2, 0), 24, [Color("ff6a6a"), Color("552244")], 3.0, 0.25, 0.6)
		_apagar_pedras()
		for p in pedras:
			p.miravel = false
		r["estado"] = "mostrando"
		r["passo"] = 0
		r["t"] = -1.6
		r["mostrado"] = -1
		missao("rito")["progresso"] = ""
		mudou.emit()
		_descobrir("rito_erro", "A ordem importa", "As pedras só respondem à ordem exata das estrelas. Errar apaga tudo.")


## Céu noturno perto do círculo de pedras (sol, ambiente, céu e névoa).
func _aplicar_noite(dt: float) -> void:
	var quer := 0.0
	var jp := jogador.global_position
	if rito["estado"] != "dormindo" and Vector2(jp.x, jp.z).distance_to(RITO) < 22.0:
		quer = 1.0
	noite = move_toward(noite, quer, dt * 0.5)
	var n := noite * noite * (3.0 - 2.0 * noite)
	if _sol:
		_sol.light_energy = lerpf(_base["sol"], _base["sol"] * 0.18, n)
		_sol.light_color = (_base["sol_cor"] as Color).lerp(Color("8fa0ff"), n)
	if _env:
		_env.ambient_light_energy = lerpf(_base["amb"], _base["amb"] * 0.45, n)
		_env.background_energy_multiplier = lerpf(_base["bg"], 0.12, n)
		_env.fog_light_color = (_base["fog"] as Color).lerp(Color("1a1e44"), n)
		_env.tonemap_exposure = lerpf(_base["exp"], _base["exp"] * 1.1, n)
	_ceu_estrelas.emitting = n > 0.3
	# luz e névoa próprias de cada região
	for id in Cenario.REGIOES:
		var p := Cenario.peso(id, jp)
		if p <= 0.0:
			continue
		var g: Dictionary = Cenario.REGIOES[id]
		p *= 1.0 - n
		if _sol:
			_sol.light_energy = lerpf(_sol.light_energy, _base["sol"] * float(g["sol"]), p)
			_sol.light_color = _sol.light_color.lerp(g["sol_cor"], p)
		if _env:
			_env.ambient_light_energy = lerpf(_env.ambient_light_energy, _base["amb"] * float(g["amb"]), p)
			_env.background_energy_multiplier = lerpf(_env.background_energy_multiplier, _base["bg"] * lerpf(float(g["sol"]), 1.0, 0.35), p)
			_env.fog_light_color = _env.fog_light_color.lerp(g["nevoa"], p)


# ------------------------------------------------------------ A Horta do Moinho
func _montar_horta() -> void:
	var broto := CylinderMesh.new()
	broto.top_radius = 0.0
	broto.bottom_radius = 0.09
	broto.height = 0.7
	broto.radial_segments = 5
	broto.rings = 1
	var folha := SphereMesh.new()
	folha.radius = 0.16
	folha.height = 0.2
	folha.radial_segments = 6
	folha.rings = 3
	var flor := SphereMesh.new()
	flor.radius = 0.11
	flor.height = 0.22
	flor.radial_segments = 6
	flor.rings = 3
	var terra := BoxMesh.new()
	terra.size = Vector3(2.8, 0.16, 2.8)
	var borda := BoxMesh.new()
	borda.size = Vector3(3.1, 0.12, 3.1)
	var cerca := _mat(Color("7a5a3a"))
	var verde := _mat(Color("5aa83a"), 0.7)
	var cores_flor := [Color("ffd84a"), Color("ff7aa8"), Color("ffffff"), Color("b48cff")]
	for k in HORTA.size():
		var c: Vector2 = HORTA[k]
		var pos := Vector3(c.x, magias.chao(c.x, c.y), c.y)
		var alvo := _alvo(pos, 1.5, 0.4, 1.2)
		_malha(borda, cerca, alvo, Vector3(0, 0.02, 0))
		var mt := _mat(Color("a88a62"), 1.0)
		_malha(terra, mt, alvo, Vector3(0, 0.08, 0))
		var brotos: Array = []
		var flores: Array = []
		for i in 3:
			for j in 3:
				var b := Node3D.new()
				alvo.add_child(b)
				b.position = Vector3(-0.85 + i * 0.85 + randf_range(-0.1, 0.1), 0.16, -0.85 + j * 0.85 + randf_range(-0.1, 0.1))
				b.rotation.y = randf() * TAU
				_malha(broto, verde, b, Vector3(0, 0.35, 0))
				for lado in [-1.0, 1.0]:
					var fo := _malha(folha, verde, b, Vector3(0.1 * lado, 0.38 + 0.08 * lado, 0))
					fo.scale = Vector3(1, 0.4, 0.6)
				var fl := _malha(flor, _mat(cores_flor[(i + j + k) % 4], 0.6), b, Vector3(0, 0.72, 0))
				fl.visible = false
				flores.append(fl)
				b.scale = Vector3.ONE * 0.15
				brotos.append(b)
		alvo.dados = {"tipo": "canteiro", "g": 0.0, "terra": mt, "brotos": brotos, "flores": flores, "pronto": false}
		canteiros.append(alvo)


func _reagir_canteiro(a: Alvo, els: Array, forca: float) -> void:
	var d: Dictionary = a.dados
	if d["pronto"]:
		return
	var delta := 0.0
	if "agua" in els: delta += 0.34
	if "terra" in els: delta += 0.25
	if "ar" in els: delta += 0.06
	var pos := a.global_position
	if "fogo" in els and not "agua" in els:
		delta -= 0.5
		magias.queimado(pos, 2.6, 5.0)
		magias.explosao(pos + Vector3(0, 0.5, 0), 12, [Color("5a5048"), Color("7a6a5a")], 1.5, 0.8, 1.4, 1.0, 1.0, 0.0, false)
		_descobrir("horta_fogo", "Terra queimada", "O fogo resseca o solo e mata os brotos. A horta precisa de Água e Terra.")
		aviso.emit("O fogo queimou os brotos!", Color("ff8a4a"))
	elif delta > 0:
		magias.explosao(pos + Vector3(0, 0.4, 0), 14, [Color("9fe07a"), Color("dfffb0")], 2.0, 0.14, 0.9, 1.0, 1.5)
		if "agua" in els:
			_descobrir("horta_agua", "A terra lembra", "A água desperta as sementes: a vida volta a brotar onde havia seca.")
		if "terra" in els:
			_descobrir("horta_terra", "Solo rúnico", "A Pedra Rúnica se desfaz em terra fértil quando cai sobre a horta.")
	d["g"] = clampf(d["g"] + delta * forca, 0.0, 1.0)
	_crescer(a)
	if d["g"] >= 1.0:
		d["pronto"] = true
		a.miravel = false
		magias.alvos.erase(a)
		for fl in d["flores"]:
			fl.visible = true
		magias.explosao(pos + Vector3(0, 0.8, 0), 40, [Color("ffd84a"), Color("ff7aa8"), Color("9fe07a")], 3.5, 0.18, 1.2, 0.5, 1.2)
		var n := 0
		for c in canteiros:
			if c.dados["pronto"]:
				n += 1
		missao("horta")["progresso"] = "%d/4" % n
		aviso.emit("Canteiro florido (%d/4)" % n, Color("9fe07a"))
		mudou.emit()
		jogador.ganhar_xp(8)
		if n == 4:
			_concluir("horta")


func _crescer(a: Alvo) -> void:
	var g: float = a.dados["g"]
	(a.dados["terra"] as StandardMaterial3D).albedo_color = Color("a88a62").lerp(Color("4a3222"), minf(1.0, g * 2.5))
	for b in a.dados["brotos"]:
		create_tween().tween_property(b, "scale", Vector3.ONE * (0.15 + 0.85 * g), 0.5).set_trans(Tween.TRANS_BACK)


# ------------------------------------------------------------ magias chegando
func _impacto(pos: Vector3, els: Array, raio: float, atingido: Node3D, forca: float) -> void:
	for a in chamas + canteiros:
		var al := a as Alvo
		if al == atingido or (Vector2(al.global_position.x - pos.x, al.global_position.z - pos.z).length() < raio + al.raio_alvo and absf(al.global_position.y - pos.y) < 4.0):
			if al.dados["tipo"] == "chama":
				if ativa("lago"):
					_reagir_chama(al, els, forca)
			elif ativa("horta"):
				_reagir_canteiro(al, els, forca)
	ato2.impacto(pos, els, raio, atingido, forca)
	if atingido is Alvo and (atingido as Alvo).dados.get("tipo", "") == "pedra":
		_reagir_pedra(atingido as Alvo)


func _process(dt: float) -> void:
	_t += dt
	if lista.is_empty():
		return
	_rito(dt)
	_aplicar_noite(dt)
	for id in faroes:
		var f: Node3D = faroes[id]
		if f.visible:
			f.global_position.x = missao(id)["x"]
			f.global_position.z = missao(id)["z"]
			var mi := f.get_child(0) as MeshInstance3D
			(mi.material_override as StandardMaterial3D).albedo_color.a = 0.12 + 0.06 * sin(_t * 2.0)
	for a in chamas:
		if a.dados["acesa"]:
			(a.dados["luz"] as OmniLight3D).light_energy = (0.8 + 0.7 * a.dados["vida"]) * (0.85 + 0.15 * sin(_t * 17.0 + a.position.x))
