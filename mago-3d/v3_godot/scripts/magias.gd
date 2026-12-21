class_name Magias
extends Node3D
## Magia elemental. O aprendiz começa com uma afinidade (Fogo, Água, Terra ou Ar). No nível 3 desperta a
## segunda: o par revela uma Linhagem (6 possíveis) e a sua magia. No nível 6 desperta a terceira: a Tríade
## (4 possíveis), cuja Convergência dispara as três linhagens do trio. Magias: 1–3 = elementos, 4 = linhagem
## ou Tríade, 5 = Escudo Arcano. Slots ainda não despertados ficam trancados.
## Fusão: lançar um elemento e o outro em até 1,5 s faz o segundo projétil explodir numa versão menor da
## magia da linhagem (e registra a descoberta no grimório).
## Efeitos em três etapas (conjuração, trajeto, impacto) com sprites do kit, partículas (CPUParticles3D,
## funcionam em todo renderizador), luzes rápidas, ondas de choque e círculos mágicos no chão.

signal acertou(alvo: Node3D, dano: int, critico: bool, magia: Dictionary, mult: float)
signal dano_proprio(n: int, de: Vector3)
## Toda magia que chega a algum lugar avisa: posição, elementos, raio, alvo atingido (ou null) e força (0–1).
signal impacto(pos: Vector3, elementos: Array, raio: float, atingido: Node3D, forca: float)
signal fusao(chave: String, ordem: Array)
signal curou(n: int)

const ORDEM_ELEMENTOS := ["fogo", "agua", "terra", "ar"]
const ELEMENTOS := {
	"fogo": {"id": "fogo", "el": "fogo", "els": ["fogo"], "elemento": "Fogo", "nome": "Bola de Fogo", "custo": 14, "cd": 0.9, "dano": 26, "cor": Color("ff7a1e"), "c2": Color("ffd25a"), "vel": 17.0, "atraso": 0.24, "pose": 0.55, "sprite": "fogo", "tint": Color(1, 1, 1), "vis": "fogo", "anim": "fire",
		"desc": "Destrói e incendeia. Alimenta outras chamas."},
	"agua": {"id": "agua", "el": "agua", "els": ["agua"], "elemento": "Água", "nome": "Jato d'Água", "custo": 10, "cd": 0.5, "dano": 16, "cor": Color("3aa8ff"), "c2": Color("c8ecff"), "vel": 26.0, "atraso": 0.16, "pose": 0.42, "sprite": "gelo", "tint": Color(0.55, 0.8, 1.0), "vis": "agua", "anim": "orb",
		"desc": "Rápida e certeira. Apaga o fogo e faz a vida brotar."},
	"terra": {"id": "terra", "el": "terra", "els": ["terra"], "elemento": "Terra", "nome": "Pedra Rúnica", "custo": 14, "cd": 0.85, "dano": 28, "cor": Color("c08a4a"), "c2": Color("f0d49a"), "vel": 16.0, "atraso": 0.22, "pose": 0.5, "sprite": "arcano", "tint": Color(1.0, 0.62, 0.3), "vis": "terra", "anim": "ice",
		"desc": "Lenta e pesada. Abafa chamas e nutre o solo."},
	"ar": {"id": "ar", "el": "ar", "els": ["ar"], "elemento": "Ar", "nome": "Lâmina de Vento", "custo": 8, "cd": 0.35, "dano": 11, "cor": Color("7ff0bc"), "c2": Color("eafff4"), "vel": 32.0, "atraso": 0.14, "pose": 0.4, "sprite": "arcano", "tint": Color(0.55, 1.0, 0.75), "vis": "ar", "anim": "orb", "atravessa": true,
		"desc": "A mais veloz. Atravessa os alvos e sopra as chamas."},
}
const ESCUDO_DADOS := {"id": "shield", "els": ["arcano"], "nome": "Escudo Arcano", "custo": 25, "cd": 7.0, "dur": 5.0, "cor": Color("b48cff"), "c2": Color("e8dcff"), "atraso": 0.25, "pose": 0.7, "sprite": "escudo", "tint": Color(1, 1, 1), "vis": "escudo", "anim": "shield"}
## As 6 linhagens dos 4 elementos. Chave: os dois elementos em ordem alfabética.
const LINHAGENS := {
	"agua+fogo": {"nome": "Bruma", "hab": "Explosão de Vapor", "cor": Color("eef2f8"), "c2": Color("ffb08a"), "dano": 30, "raio": 4.5, "sprite": "arcano", "tint": Color(1.0, 0.8, 0.68),
		"desc": "Nem chama nem onda: o calor que sobe e cega. A Bruma esconde aliados e cozinha inimigos numa nuvem de vapor."},
	"fogo+terra": {"nome": "Forjador", "hab": "Erupção de Magma", "cor": Color("ff5a1a"), "c2": Color("ffc060"), "dano": 42, "raio": 3.6, "sprite": "fogo", "tint": Color(1, 1, 1),
		"desc": "Os ferreiros do mundo antigo. A pedra derretida obedece ao seu cajado e rompe o chão em lanças de magma."},
	"ar+fogo": {"nome": "Fulminante", "hab": "Corrente de Plasma", "cor": Color("b9a0ff"), "c2": Color("ffffff"), "dano": 30, "raio": 9.0, "sprite": "arcano", "tint": Color(0.85, 0.7, 1.0),
		"desc": "A fúria do céu presa num cajado. O raio salta de alvo em alvo, mais rápido que o trovão."},
	"agua+terra": {"nome": "Raiz", "hab": "Bosque Ancestral", "cor": Color("5fd06a"), "c2": Color("d4ffb0"), "dano": 24, "raio": 4.0, "sprite": "arcano", "tint": Color(0.5, 1.0, 0.5), "cura": 20,
		"desc": "Guardiões das sementes. Fazem a terra lembrar que já foi floresta: espinhos de raiz ferem, a seiva cura."},
	"agua+ar": {"nome": "Geada", "hab": "Tempestade de Gelo", "cor": Color("9fe6ff"), "c2": Color("ffffff"), "dano": 28, "raio": 4.5, "sprite": "gelo", "tint": Color(1, 1, 1),
		"desc": "O inverno que caminha. Cada sopro vira cristal e a neve fere quem fica na tempestade."},
	"ar+terra": {"nome": "Duna", "hab": "Redemoinho de Areia", "cor": Color("e0b870"), "c2": Color("fff0c0"), "dano": 9, "raio": 3.6, "sprite": "arcano", "tint": Color(1.0, 0.8, 0.45),
		"desc": "Nômades das areias do Véu. O vento ergue a terra e a transforma em lâmina giratória."},
}
## As 4 Tríades (três elementos). Chave: os três em ordem alfabética.
const TRIADES := {
	"agua+fogo+terra": {"nome": "Primordial", "hab": "Convergência Primordial", "cor": Color("ffcf6a"), "c2": Color("fff4d0"),
		"desc": "Fogo, água e pedra: a matéria do mundo antes de ter forma. O Primordial refaz o chão sob os pés do inimigo."},
	"agua+ar+fogo": {"nome": "Tempestuoso", "hab": "Convergência da Tempestade", "cor": Color("9ab4ff"), "c2": Color("ffffff"),
		"desc": "Calor, chuva e vento: a tempestade inteira obedece. Onde o Tempestuoso aponta, o céu desaba."},
	"agua+ar+terra": {"nome": "Ancestral", "hab": "Convergência Ancestral", "cor": Color("8fe07a"), "c2": Color("eaffd8"),
		"desc": "Rio, vento e raiz: a paciência das florestas mais velhas. O Ancestral cura o mundo e quem o fere paga."},
	"ar+fogo+terra": {"nome": "Cataclísmico", "hab": "Convergência do Cataclismo", "cor": Color("ff7a4a"), "c2": Color("ffe0c0"),
		"desc": "Fogo, vento e rocha: o vulcão que acorda. O Cataclísmico não pede licença ao chão."},
}
const NIVEL_SEGUNDA := 3
const NIVEL_TERCEIRA := 6
const JANELA_FUSAO := 1.5
## Intensidade geral dos efeitos (luzes, brilhos, partículas aditivas). 1 = original.
const INTENSIDADE := 0.6
const SPRITE := preload("res://shaders/sprite_aditivo.gdshader")
const ESCUDO := preload("res://shaders/escudo.gdshader")
const LAGO := Vector2(13.097, -50.838)
const NIVEL_AGUA := -0.5

var mundo: Mundo
var jogador: Jogador
var camera: CameraJogo
var bonecos: Array[Boneco] = []
## Tudo o que pode ser mirado e atingido: bonecos e alvos de missão (precisam de raio_alvo, altura_alvo,
## meia_altura e miravel).
var alvos: Array[Node3D] = []
## As 5 magias ativas: elementos A, B, C, linhagem/Tríade, escudo (trancadas até despertar).
var dados: Array = []
var elementos: Array = []
var chave_linhagem := ""
var linhagem: Dictionary = {}
var chave_triade := ""
var triade: Dictionary = {}
var tex := {}
var tex_circulo: Texture2D
var tex_queimado: Texture2D
var tex_brilho: GradientTexture2D
var mat_brilho: StandardMaterial3D
var mat_fumaca: StandardMaterial3D
var mat_gelo: StandardMaterial3D
var mat_pedra: StandardMaterial3D
var mat_magma: StandardMaterial3D
var mat_raiz: StandardMaterial3D
var quad := QuadMesh.new()
var plano := PlaneMesh.new()
var esfera := SphereMesh.new()
var rocha := SphereMesh.new()
var anel := TorusMesh.new()
var espinho := CylinderMesh.new()
var caixa := BoxMesh.new()
var projeteis: Array = []
var efeitos: Array = []
var pendentes: Array = []
var escudo_t := 0.0
var escudo_dur := 0.0
var escudo: MeshInstance3D
var anel_escudo: MeshInstance3D
var _t := 0.0
var _ultimo_el := ""
var _ultimo_t := -10.0
var marcar := false
var marca: Node3D
var seta: MeshInstance3D
var moldura: MeshInstance3D
var _marcado: Node3D
var _marca_t := 0.0


static func chave_de(a: String, b: String, c := "") -> String:
	var l := [a, b]
	if c != "":
		l.append(c)
	l.sort()
	return "+".join(l)


static func trancada(nome: String, nivel: int) -> Dictionary:
	return {"id": "trancada", "bloqueado": true, "nivel": nivel, "els": [], "nome": nome, "custo": 0, "cd": 1.0, "cor": Color("5a5a78"), "c2": Color("8a8aa8"), "sprite": "arcano", "tint": Color(0.3, 0.3, 0.4), "vis": "trancada"}


## Monta as 5 magias a partir das afinidades despertadas (1 a 3, na ordem em que vieram).
func definir_elementos(els: Array) -> void:
	elementos = els.duplicate()
	chave_linhagem = ""
	linhagem = {}
	chave_triade = ""
	triade = {}
	dados = [ELEMENTOS[els[0]]]
	dados.append(ELEMENTOS[els[1]] if els.size() > 1 else trancada("Segunda afinidade", NIVEL_SEGUNDA))
	dados.append(ELEMENTOS[els[2]] if els.size() > 2 else trancada("Terceira afinidade", NIVEL_TERCEIRA))
	if els.size() == 1:
		dados.append(trancada("Linhagem", NIVEL_SEGUNDA))
	else:
		chave_linhagem = chave_de(els[0], els[1])
		linhagem = LINHAGENS[chave_linhagem]
		if els.size() == 2:
			dados.append({"id": "lin", "els": [els[0], els[1]], "nome": linhagem["hab"], "custo": 30, "cd": 6.0, "dano": linhagem["dano"], "cor": linhagem["cor"], "c2": linhagem["c2"], "atraso": 0.35, "pose": 0.75, "sprite": linhagem["sprite"], "tint": linhagem["tint"], "vis": "lin", "anim": "shield"})
		else:
			chave_triade = chave_de(els[0], els[1], els[2])
			triade = TRIADES[chave_triade]
			dados.append({"id": "triade", "els": els.duplicate(), "nome": triade["hab"], "custo": 45, "cd": 9.0, "dano": 40, "cor": triade["cor"], "c2": triade["c2"], "atraso": 0.45, "pose": 0.9, "sprite": "arcano", "tint": triade["cor"], "vis": "triade", "anim": "shield"})
	dados.append(ESCUDO_DADOS)


## Pares de linhagem disponíveis (1 com duas afinidades, 3 com a Tríade).
func pares() -> Array:
	var r: Array = []
	for x in elementos.size():
		for y in range(x + 1, elementos.size()):
			r.append(chave_de(elementos[x], elementos[y]))
	return r


## Convergência da Tríade: as três linhagens do trio, uma depois da outra, no mesmo ponto.
func convergencia(p: Vector3, alvo: Node3D) -> void:
	var c := Vector3(p.x, chao(p.x, p.z), p.z)
	Som.tocar("convergencia", 1.0, 0.03)
	Som.tocar("magia_arcana", -3.0, 0.03)
	circulo(c, triade["cor"], 12.0, 2.2, 0.8, 0.1)
	circulo(c, triade["c2"], 7.0, 1.8, -1.6, 0.2)
	clarao(c + Vector3(0, 3, 0), triade["cor"], 18.0, 1.0)
	var col := explosao(c + Vector3(0, 0.2, 0), 80, [triade["cor"], triade["c2"], Color.WHITE], 9.0, 0.3, 1.4, 0.0, 1.0)
	col.spread = 12.0
	camera.tremor = maxf(camera.tremor, 0.5)
	var atraso := 0.0
	for k in pares():
		var chave: String = k
		pendentes.append({"t": atraso, "f": func(): habilidade(chave, c, 0.85, alvo if alvo and is_instance_valid(alvo) else null)})
		atraso += 0.45


func _ready() -> void:
	for n in ["arcano", "fogo", "gelo", "escudo"]:
		tex[n] = load("res://assets/vfx/%s_vfx.png" % n)
	tex_circulo = load("res://assets/texturas/circle.png")
	tex_queimado = load("res://assets/texturas/scorch.png")
	tex_brilho = GradientTexture2D.new()
	tex_brilho.fill = GradientTexture2D.FILL_RADIAL
	tex_brilho.fill_from = Vector2(0.5, 0.5)
	tex_brilho.fill_to = Vector2(1.0, 0.5)
	var g := Gradient.new()
	g.set_color(0, Color(1, 1, 1, 1))
	g.set_color(1, Color(1, 1, 1, 0))
	g.add_point(0.35, Color(1, 1, 1, 0.55))
	tex_brilho.gradient = g
	mat_brilho = _mat_particula(true)
	mat_fumaca = _mat_particula(false)
	mat_gelo = StandardMaterial3D.new()
	mat_gelo.albedo_color = Color(0.81, 0.96, 1.0, 0.88)
	mat_gelo.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	mat_gelo.emission_enabled = true
	mat_gelo.emission = Color("3fc4ff")
	mat_gelo.emission_energy_multiplier = 1.2
	mat_gelo.roughness = 0.08
	mat_pedra = StandardMaterial3D.new()
	mat_pedra.albedo_color = Color("8a6a48")
	mat_pedra.roughness = 0.95
	mat_pedra.emission_enabled = true
	mat_pedra.emission = Color("ffb050")
	mat_pedra.emission_energy_multiplier = 0.25
	mat_magma = StandardMaterial3D.new()
	mat_magma.albedo_color = Color("3a2418")
	mat_magma.emission_enabled = true
	mat_magma.emission = Color("ff5a10")
	mat_magma.emission_energy_multiplier = 1.6
	mat_magma.roughness = 0.6
	mat_raiz = StandardMaterial3D.new()
	mat_raiz.albedo_color = Color("4e8a2a")
	mat_raiz.emission_enabled = true
	mat_raiz.emission = Color("7fe05a")
	mat_raiz.emission_energy_multiplier = 0.35
	mat_raiz.roughness = 0.8
	quad.size = Vector2.ONE
	plano.size = Vector2.ONE
	esfera.radius = 1.0
	esfera.height = 2.0
	esfera.radial_segments = 20
	esfera.rings = 12
	rocha.radius = 1.0
	rocha.height = 1.7
	rocha.radial_segments = 7
	rocha.rings = 4
	anel.inner_radius = 0.82
	anel.outer_radius = 1.0
	anel.rings = 48
	anel.ring_segments = 4
	espinho.top_radius = 0.0
	espinho.bottom_radius = 0.32
	espinho.height = 1.9
	espinho.radial_segments = 4
	espinho.rings = 1
	caixa.size = Vector3.ONE
	# escudo: bolha + anel rúnico no chão
	escudo = MeshInstance3D.new()
	var sm := SphereMesh.new()
	sm.radius = 1.3
	sm.height = 2.6
	escudo.mesh = sm
	var em := ShaderMaterial.new()
	em.shader = ESCUDO
	escudo.material_override = em
	escudo.visible = false
	escudo.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(escudo)
	anel_escudo = _plano_textura(tex_circulo, ESCUDO_DADOS["cor"], 3.4, true)
	anel_escudo.visible = false
	_criar_marca()


func _criar_marca() -> void:
	var ouro := StandardMaterial3D.new()
	ouro.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	ouro.albedo_color = Color("ffd76a")
	# quatro arcos em volta do alvo
	marca = Node3D.new()
	add_child(marca)
	var t := PackedVector3Array()
	for q in 4:
		for i in 8:
			var a0 := TAU * q / 4.0 + 1.05 * i / 8.0
			var a1 := a0 + 1.05 / 8.0
			var e0 := Vector3(cos(a0), 0, sin(a0))
			var e1 := Vector3(cos(a1), 0, sin(a1))
			t.append_array([e0 * 0.82, e0, e1, e0 * 0.82, e1, e1 * 0.82])
	var am := []
	am.resize(Mesh.ARRAY_MAX)
	am[Mesh.ARRAY_VERTEX] = t
	var malha := ArrayMesh.new()
	malha.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, am)
	var chao_m := ouro.duplicate() as StandardMaterial3D
	chao_m.cull_mode = BaseMaterial3D.CULL_DISABLED
	chao_m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	chao_m.albedo_color.a = 0.85
	var mi := MeshInstance3D.new()
	mi.mesh = malha
	mi.material_override = chao_m
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	marca.add_child(mi)
	seta = MeshInstance3D.new()
	seta.mesh = Formas.torno([Vector2(0, -0.2), Vector2(0.11, 0.04), Vector2(0, 0.1)], 4, Callable(), true)
	seta.material_override = ouro
	seta.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(seta)
	# moldura: quatro cantos virados para a câmera, com contorno escuro
	var v := PackedVector3Array()
	var cs := PackedColorArray()
	for passo in [[0.075, Color(0.1, 0.05, 0.15, 0.8)], [0.035, Color.WHITE]]:
		var g: float = passo[0]
		for sx in [-1.0, 1.0]:
			for sy in [-1.0, 1.0]:
				for ret in [Rect2(1.0 - 0.36, 1.0 - g, 0.36 + g, 2.0 * g), Rect2(1.0 - g, 1.0 - 0.36, 2.0 * g, 0.36 + g)]:
					var q: Array = []
					for c in [ret.position, Vector2(ret.end.x, ret.position.y), ret.end, Vector2(ret.position.x, ret.end.y)]:
						q.append(Vector3(c.x * sx, c.y * sy, 0))
					for n in [0, 1, 2, 0, 2, 3]:
						v.append(q[n])
						cs.append(passo[1])
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = v
	arr[Mesh.ARRAY_COLOR] = cs
	var mm := ArrayMesh.new()
	mm.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	var mat := StandardMaterial3D.new()
	mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	mat.vertex_color_use_as_albedo = true
	mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	mat.cull_mode = BaseMaterial3D.CULL_DISABLED
	mat.billboard_mode = BaseMaterial3D.BILLBOARD_ENABLED
	mat.billboard_keep_scale = true
	mat.no_depth_test = true
	mat.disable_fog = true
	mat.render_priority = 20
	moldura = MeshInstance3D.new()
	moldura.mesh = mm
	moldura.material_override = mat
	moldura.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(moldura)
	moldura.visible = false
	marca.visible = false
	seta.visible = false


## Altura do chão para efeitos: sobre o lago, a superfície da água.
func chao(x: float, z: float) -> float:
	var h := mundo.altura(x, z)
	if Vector2(x, z).distance_to(LAGO) < 14.5:
		h = maxf(h, NIVEL_AGUA)
	return h


# ------------------------------------------------------------ materiais e peças
func _mat_particula(aditivo: bool) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD if aditivo else BaseMaterial3D.BLEND_MODE_MIX
	m.billboard_mode = BaseMaterial3D.BILLBOARD_PARTICLES
	m.billboard_keep_scale = true  # sem isto toda partícula sai com 1 m, seja qual for o tamanho pedido
	m.vertex_color_use_as_albedo = true
	m.albedo_texture = tex_brilho
	m.albedo_color = Color(1, 1, 1, 0.7 if aditivo else 1.0)
	m.no_depth_test = false
	m.disable_receive_shadows = true
	return m


func _plano_textura(t: Texture2D, cor: Color, tam: float, aditivo := true) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	mi.mesh = plano
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD if aditivo else BaseMaterial3D.BLEND_MODE_MIX
	m.albedo_texture = t
	m.albedo_color = Color(cor.r * (0.9 if aditivo else 1.0), cor.g * (0.9 if aditivo else 1.0), cor.b * (0.9 if aditivo else 1.0), 1)
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	m.render_priority = 1
	mi.material_override = m
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.scale = Vector3.ONE * tam
	add_child(mi)
	return mi


func _efeito(no: Node3D, vida: float, f: Callable) -> void:
	efeitos.append({"no": no, "t": 0.0, "vida": vida, "f": f})


## Sprite do kit sempre de frente para a câmera, aparece, gira, cresce e some. `seguir`: Callable() -> Vector3.
func sprite(nome: String, pos: Vector3, tam: float, vida: float, giro := 0.0, cresce := 0.4, pico := 0.2, op := 1.0, seguir := Callable(), tint := Color(1, 1, 1)) -> void:
	var mi := MeshInstance3D.new()
	mi.mesh = quad
	var m := ShaderMaterial.new()
	m.shader = SPRITE
	m.set_shader_parameter("textura", tex[nome])
	m.set_shader_parameter("tint", tint)
	mi.material_override = m
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(mi)
	mi.global_position = pos
	var r0 := randf() * TAU
	_efeito(mi, vida, func(k: float, _dt: float):
		if seguir.is_valid():
			mi.global_position = seguir.call()
		var a := k / pico if k < pico else 1.0 - (k - pico) / (1.0 - pico)
		m.set_shader_parameter("opacidade", op * a * a * (3.0 - 2.0 * a))
		m.set_shader_parameter("giro", r0 + giro * k * vida)
		mi.scale = Vector3.ONE * tam * (1.0 - cresce + cresce * minf(1.0, k / pico) + cresce * 0.5 * k))


## Círculo mágico no chão: gira, cresce e some.
func circulo(pos: Vector3, cor: Color, tam: float, vida := 0.7, giro := 1.5, cresce := 0.25) -> void:
	var mi := _plano_textura(tex_circulo, cor, tam)
	mi.global_position = Vector3(pos.x, mundo.altura(pos.x, pos.z) + 0.07, pos.z)
	var m := mi.material_override as StandardMaterial3D
	_efeito(mi, vida, func(k: float, dt: float):
		mi.rotation.y += dt * giro
		mi.scale = Vector3.ONE * tam * (1 + cresce * k) * (k / 0.15 if k < 0.15 else 1.0)
		m.albedo_color.a = k / 0.15 if k < 0.15 else 1.0 - pow((k - 0.15) / 0.85, 2))


## Onda de choque: anel achatado no chão ou esfera expandindo.
func choque(pos: Vector3, cor: Color, tam: float, vida := 0.45, achatado := true) -> void:
	var mi := MeshInstance3D.new()
	mi.mesh = anel if achatado else esfera
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
	m.albedo_color = cor * 1.1
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	mi.material_override = m
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(mi)
	mi.global_position = pos
	_efeito(mi, vida, func(k: float, _dt: float):
		var e := 0.2 + tam * sqrt(k)
		mi.scale = Vector3(e, 0.15 if achatado else e, e)
		m.albedo_color.a = (1.0 - k) * (1.0 if achatado else 0.6))


func clarao(pos: Vector3, cor: Color, energia: float, vida := 0.35) -> void:
	var l := OmniLight3D.new()
	l.light_color = cor
	energia *= INTENSIDADE
	l.light_energy = energia
	l.omni_range = 9.0
	l.shadow_enabled = false
	add_child(l)
	l.global_position = pos
	_efeito(l, vida, func(k: float, _dt: float): l.light_energy = energia * (1.0 - k) * (1.0 - k))


## Rajada de partículas (uma vez). `cores`: cores sorteadas no nascimento.
func explosao(pos: Vector3, qtd: int, cores: Array, vel := 5.0, tam := 0.35, vida := 0.7, grav := -4.0, arrasto := 2.5, subir := 0.0, aditivo := true) -> CPUParticles3D:
	var p := _particulas(qtd, cores, tam, vida, aditivo)
	p.one_shot = true
	p.explosiveness = 1.0
	p.spread = 180.0
	p.direction = Vector3.UP
	p.initial_velocity_min = vel * 0.35
	p.initial_velocity_max = vel * 1.1
	p.gravity = Vector3(0, grav + subir, 0)
	p.damping_min = arrasto
	p.damping_max = arrasto * 1.5
	add_child(p)
	p.global_position = pos
	p.emitting = true
	get_tree().create_timer(vida * 2.0 + 0.2).timeout.connect(p.queue_free)
	return p


func _particulas(qtd: int, cores: Array, tam: float, vida: float, aditivo := true) -> CPUParticles3D:
	var p := CPUParticles3D.new()
	p.amount = maxi(1, qtd)
	p.lifetime = vida
	p.local_coords = false
	p.mesh = quad
	p.material_override = mat_brilho if aditivo else mat_fumaca
	p.scale_amount_min = tam * 0.6
	p.scale_amount_max = tam * 1.2
	var curva := Curve.new()
	curva.add_point(Vector2(0, 1))
	curva.add_point(Vector2(1, 0.15 if aditivo else 1.8))
	p.scale_amount_curve = curva
	var inicial := Gradient.new()
	inicial.offsets = PackedFloat32Array()
	inicial.colors = PackedColorArray()
	for i in cores.size():
		inicial.add_point(float(i) / maxf(1, cores.size() - 1), cores[i])
	p.color_initial_ramp = inicial
	var ramp := Gradient.new()
	ramp.set_color(0, Color(1, 1, 1, 1))
	ramp.set_color(1, Color(1, 1, 1, 0))
	p.color_ramp = ramp
	p.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	return p


func _rastro(cores: Array, tam: float, vida: float, qtd: int, vel := 0.6, grav := 0.0) -> CPUParticles3D:
	var p := _particulas(qtd, cores, tam, vida)
	p.spread = 180.0
	p.initial_velocity_min = 0.0
	p.initial_velocity_max = vel
	p.gravity = Vector3(0, grav, 0)
	p.emission_shape = CPUParticles3D.EMISSION_SHAPE_SPHERE
	p.emission_sphere_radius = 0.12
	p.emitting = true
	return p


# ------------------------------------------------------------ mira
func _centro(a: Node3D) -> Vector3:
	return a.global_position + Vector3(0, float(a.get("altura_alvo")), 0)


## Alvo travado pelo toque: vale até cair, sumir ou ficar longe.
var alvo_fixo: Node3D
var _grandes: Array = []


## Escolhe quem recebe a magia. Soma pontos (menos é melhor): ângulo com a câmera, distância e o tipo de alvo.
## Criatura que está atacando passa na frente das outras, e boneco de treino fica por último.
func _mirar() -> Node3D:
	var j := jogador.global_position
	if alvo_fixo:
		if is_instance_valid(alvo_fixo) and alvo_fixo.get("miravel") and alvo_fixo.global_position.distance_to(j) < 32.0:
			return alvo_fixo
		alvo_fixo = null
	var fwd := Vector2(-sin(camera.yaw), -cos(camera.yaw))
	var melhor: Node3D = null
	var bs := INF
	for b in alvos:
		if not is_instance_valid(b) or not b.get("miravel"):
			continue
		var v := Vector2(b.global_position.x - j.x, b.global_position.z - j.z)
		var d := v.length()
		if d > 40.0 or d < 0.01:
			continue
		var ang := absf(v.angle_to(fwd))
		var bicho := b as Inimigo
		var caca := bicho != null and bicho.estado == "cacando"
		# quem ataca de perto pode ser mirado até fora da tela; o resto, só na frente
		if ang > 0.65 and not (caca and (ang < 0.85 or d < 13.0)):
			continue
		var pts := ang + d * 0.02
		if caca:
			pts -= 0.1 if bicho.preparo > 0 else 0.0
		elif bicho:
			pts += 0.3
		elif b is Boneco:
			pts += 1.2
		else:
			pts += 0.3
		if b == _marcado:
			pts -= 0.12  # não fica pulando entre dois alvos parecidos
		if pts < bs and _tapado(j, b):
			pts += 1.0
		if pts < bs:
			bs = pts
			melhor = b
	return melhor


## Há uma construção ou pedra grande entre o mago e o alvo?
func _tapado(de: Vector3, b: Node3D) -> bool:
	if _grandes.is_empty():
		for c in mundo.info["colisores"]:
			if float(c["r"]) > 1.2 and not (absf(float(c["x"]) - LAGO.x) < 0.01 and absf(float(c["z"]) - LAGO.y) < 0.01):
				_grandes.append(Vector3(c["x"], c["z"], float(c["r"]) - 0.2))
	var p := Vector2(de.x, de.z)
	var q := Vector2(b.global_position.x, b.global_position.z)
	for g: Vector3 in _grandes:
		var c := Vector2(g.x, g.y)
		if c.distance_to(q) > g.z and c.distance_to(p) > g.z and Geometry2D.get_closest_point_to_segment(c, p, q).distance_to(c) < g.z:
			return true
	return false


## Toque na tela: trava a mira no alvo mais perto do dedo. Devolve o alvo (ou null se não havia nenhum ali).
func travar_em(ponto: Vector2) -> Node3D:
	var cam := camera.cam
	var melhor: Node3D = null
	var md := INF
	for b in alvos:
		if not is_instance_valid(b) or not b.get("miravel") or not b.is_visible_in_tree():
			continue
		var c := _centro(b)
		if cam.is_position_behind(c) or c.distance_to(jogador.global_position) > 32.0:
			continue
		var tela := cam.unproject_position(c)
		var tam := tela.distance_to(cam.unproject_position(c + cam.global_basis.x * (float(b.get("raio_alvo")) + 0.4)))
		var d := tela.distance_to(ponto) - tam
		if d < 34.0 and d < md:  # folga para a ponta do dedo
			md = d
			melhor = b
	if melhor:
		alvo_fixo = melhor
		_marca_t = 0.0
		Som.tocar("acerto", -12.0, 0.02)
	return melhor


## Marca no chão e seta sobre a criatura ou alvo que vai receber a próxima magia.
func _atualizar_marca(dt: float) -> void:
	_marca_t -= dt
	if _marca_t <= 0:
		_marca_t = 0.08
		_marcado = _mirar() if marcar else null
	var a: Node3D = _marcado if _marcado and is_instance_valid(_marcado) else null
	marca.visible = a != null
	seta.visible = a is Inimigo and not (a as Inimigo).chefe
	moldura.visible = a != null
	if a == null:
		return
	var r := float(a.get("raio_alvo"))
	var p := a.global_position
	marca.global_position = marca.global_position.lerp(Vector3(p.x, chao(p.x, p.z) + 0.14, p.z), 1.0 if marca.global_position.distance_to(p) > 6.0 else 1.0 - exp(-20.0 * dt))
	marca.rotation.y += dt * 1.2
	marca.scale = Vector3.ONE * (r + 0.35) * (1.0 + 0.05 * sin(_t * 5.0))
	# moldura em volta do corpo: aparece mesmo com o alvo atrás de grama ou de outro bicho
	var tam := maxf(r, float(a.get("meia_altura")) * 0.85) + 0.12
	moldura.global_position = _centro(a)
	moldura.scale = Vector3.ONE * tam * (1.0 + 0.04 * sin(_t * 5.0))
	(moldura.material_override as StandardMaterial3D).albedo_color = Color("ff9a5a") if a == alvo_fixo else Color("ffe07a")
	if seta.visible:
		var topo := float((a as Inimigo).d["topo"]) + (0.42 if (a as Inimigo).barra.visible else 0.0)
		seta.global_position = p + Vector3(0, topo + 0.25 + 0.08 * sin(_t * 5.0), 0)
		seta.rotation.y = _t * 2.0


# ------------------------------------------------------------ lançar
## Tenta lançar a magia i (0–3). Devolve o dicionário da magia se lançou (para o HUD), ou {}.
func lancar(i: int) -> Dictionary:
	if dados.is_empty():
		return {}
	var s: Dictionary = dados[i]
	var j := jogador
	if s.get("bloqueado", false):
		return {}
	if j.morto > 0 or j.recargas[i] > 0 or j.mp < s["custo"] or j.trava > 0:
		return {}
	j.mp -= s["custo"]
	j.recargas[i] = s["cd"]
	j.trava = s["pose"] * 0.55
	if s["vis"] == "escudo":
		j.iniciar_conjuracao("shield", s["pose"])
		_conjurar(s)
		pendentes.append({"t": s["atraso"], "f": func(): _iniciar_escudo(s["dur"])})
		return s
	var melhor := _mirar()
	var fwd := Vector3(-sin(camera.yaw), 0, -cos(camera.yaw))
	j.yaw = atan2(melhor.global_position.x - j.global_position.x, melhor.global_position.z - j.global_position.z) if melhor else atan2(fwd.x, fwd.z)
	j.modelo.rotation.y = j.yaw
	j.iniciar_conjuracao(s["anim"], s["pose"])
	_conjurar(s)
	if s["vis"] in ["lin", "triade"]:
		var chave := chave_linhagem
		var tri: bool = s["vis"] == "triade"
		pendentes.append({"t": s["atraso"], "f": func():
			var p: Vector3
			if melhor and is_instance_valid(melhor):
				p = melhor.global_position
			else:
				p = j.global_position + Vector3(sin(j.yaw), 0, cos(j.yaw)) * 9.0
			if tri:
				convergencia(p, melhor)
			else:
				habilidade(chave, p, 1.0, melhor)})
		return s
	# fusão: outro elemento lançado logo depois do primeiro
	var el: String = s["el"]
	var fus := ""
	var ordem := []
	if _ultimo_el != "" and _ultimo_el != el and _t - _ultimo_t <= JANELA_FUSAO:
		fus = chave_de(_ultimo_el, el)
		ordem = [_ultimo_el, el]
		_ultimo_el = ""
	else:
		_ultimo_el = el
		_ultimo_t = _t
	pendentes.append({"t": s["atraso"], "f": func():
		var o := j.origem(s["anim"])
		var dir: Vector3
		if melhor and is_instance_valid(melhor):
			var c := _centro(melhor)
			if melhor is Inimigo:  # mira onde a criatura vai estar
				c += (melhor as Inimigo).ritmo * minf(0.8, c.distance_to(o) / float(s["vel"]))
			dir = (c - o).normalized()
		else:
			dir = Vector3(sin(j.yaw), 0.02, cos(j.yaw)).normalized()
		_disparar(s, o, dir, melhor, fus, ordem)})
	return s


func _conjurar(s: Dictionary) -> void:
	var j := jogador
	var pes := j.global_position
	var tipo: String = s["anim"]
	var cor: Color = s["cor"]
	var c2: Color = s["c2"]
	sprite(s["sprite"], j.origem(tipo), 0.85 if s["vis"] != "escudo" else 1.1, s["atraso"] + 0.18, 3.0, 0.8, 0.75, 1.0, func(): return j.origem(tipo), s["tint"])
	match s["vis"]:
		"escudo":
			circulo(pes, cor, 3.6, 1.1, 1.0)
			var p := explosao(pes + Vector3(0, 0.1, 0), 50, [cor, c2], 3.5, 0.22, 0.9, 0.0, 1.0)
			p.spread = 15.0
			p.emission_shape = CPUParticles3D.EMISSION_SHAPE_RING
			p.emission_ring_axis = Vector3.UP
			p.emission_ring_radius = 1.3
			p.emission_ring_inner_radius = 1.2
			p.emission_ring_height = 0.05
		"lin", "triade":
			circulo(pes, cor, 3.4, 1.0, 1.5)
			circulo(pes, c2, 2.2, 0.9, -2.5)
			explosao(j.origem(tipo), 30, [cor, c2], 2.5, 0.2, 0.6, 1.0, 2.0)
		"fogo":
			circulo(pes, cor, 2.4, 0.7, -2.0)
			explosao(j.origem(tipo), 22, [cor, c2], 1.8, 0.22, 0.4, 1.0, 2.0)
		"agua":
			circulo(pes, cor, 2.2, 0.55, 2.5)
			explosao(j.origem(tipo), 14, [cor, c2], 1.4, 0.13, 0.5, -4.0, 1.0)
		"terra":
			circulo(pes, cor, 2.5, 0.65, 1.2)
			explosao(pes + Vector3(0, 0.15, 0), 10, [Color("8a7258"), Color("b09878")], 1.4, 0.5, 0.9, 0.6, 1.5, 0.0, false)
		"ar":
			circulo(pes, cor, 2.0, 0.45, 5.0)
			explosao(j.origem(tipo), 16, [cor, Color.WHITE], 3.0, 0.12, 0.35, 0.0, 3.0)


func _disparar(s: Dictionary, origem: Vector3, dir: Vector3, alvo: Node3D, fus: String, ordem: Array) -> void:
	var vis: String = s["vis"]
	var cor: Color = s["cor"]
	var c2: Color = s["c2"]
	Som.tocar("lancar_" + vis, -3.0, 0.08)
	var no := Node3D.new()
	add_child(no)
	no.global_position = origem
	var nucleo := MeshInstance3D.new()
	if vis == "terra":
		nucleo.mesh = rocha
		nucleo.material_override = mat_pedra
		nucleo.scale = Vector3.ONE * 0.3
	else:
		nucleo.mesh = esfera
		var m := StandardMaterial3D.new()
		m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		m.albedo_color = c2 * {"fogo": 1.5, "agua": 1.3, "ar": 1.3}[vis]
		nucleo.material_override = m
		nucleo.scale = Vector3.ONE * {"fogo": 0.28, "agua": 0.2, "ar": 0.11}[vis]
	nucleo.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	no.add_child(nucleo)
	var spr := MeshInstance3D.new()
	spr.mesh = quad
	var sm := ShaderMaterial.new()
	sm.shader = SPRITE
	sm.set_shader_parameter("textura", tex[s["sprite"]])
	sm.set_shader_parameter("tint", s["tint"])
	spr.material_override = sm
	spr.scale = Vector3.ONE * {"fogo": 1.25, "agua": 0.95, "terra": 0.9, "ar": 1.0}[vis]
	spr.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	no.add_child(spr)
	var luz := OmniLight3D.new()
	luz.light_color = cor
	luz.light_energy = (3.0 if vis == "fogo" else 2.0) * INTENSIDADE
	luz.omni_range = 7.0
	no.add_child(luz)
	var rastro: CPUParticles3D
	var fumaca: CPUParticles3D = null
	match vis:
		"fogo":
			rastro = _rastro([Color("ff5a10"), Color("ffb030")], 0.45, 0.4, 70, 1.2, 1.5)
			fumaca = _rastro([Color("8a7a6c")], 0.45, 0.8, 18, 0.5, 0.6)
		"agua":
			rastro = _rastro([cor, c2, Color.WHITE], 0.16, 0.5, 55, 0.5, -4.0)
		"terra":
			rastro = _rastro([Color("ffb050"), c2], 0.14, 0.4, 30, 0.4, -1.0)
			fumaca = _rastro([Color("9a8468")], 0.35, 0.7, 16, 0.4, 0.3)
		"ar":
			rastro = _rastro([cor, Color.WHITE], 0.12, 0.35, 60, 1.6)
	no.add_child(rastro)
	if fumaca:
		fumaca.material_override = mat_fumaca
		no.add_child(fumaca)
	var aura: ShaderMaterial = null
	if fus != "":
		# projétil de fusão: aura com as cores da linhagem
		var lin: Dictionary = LINHAGENS[fus]
		var a := MeshInstance3D.new()
		a.mesh = quad
		aura = ShaderMaterial.new()
		aura.shader = SPRITE
		aura.set_shader_parameter("textura", tex["arcano"])
		aura.set_shader_parameter("tint", lin["cor"])
		a.material_override = aura
		a.scale = Vector3.ONE * 1.7
		a.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		no.add_child(a)
		luz.light_color = lin["cor"]
		luz.light_energy *= 1.6
		explosao(origem, 30, [lin["cor"], lin["c2"], Color.WHITE], 3.5, 0.25, 0.5, 0.0, 2.5)
	projeteis.append({"no": no, "s": s, "vel": dir * float(s["vel"]), "vida": 1.9, "alvo": alvo, "t": 0.0, "spr": sm, "aura": aura, "rastro": rastro, "fumaca": fumaca, "nucleo": nucleo, "fus": fus, "ordem": ordem, "ja": []})
	explosao(origem, 26 if vis == "fogo" else 18, [cor, c2], 2.5, 0.25, 0.35, 0.0, 3.0)


# ------------------------------------------------------------ atualização
func _process(dt: float) -> void:
	_t += dt
	for k in range(pendentes.size() - 1, -1, -1):
		pendentes[k]["t"] -= dt
		if pendentes[k]["t"] <= 0:
			var f: Callable = pendentes[k]["f"]
			pendentes.remove_at(k)
			f.call()
	for k in range(efeitos.size() - 1, -1, -1):
		var e: Dictionary = efeitos[k]
		e["t"] += dt
		var kk := clampf(e["t"] / e["vida"], 0, 1)
		(e["f"] as Callable).call(kk, dt)
		if kk >= 1:
			(e["no"] as Node).queue_free()
			efeitos.remove_at(k)
	_projeteis(dt)
	_atualizar_escudo(dt)
	_atualizar_marca(dt)


func _atinge(a: Node3D, pos: Vector3) -> bool:
	var bp := a.global_position
	var r := float(a.get("raio_alvo")) + (0.2 if a is Inimigo else 0.0)
	var cy := bp.y + float(a.get("altura_alvo"))
	return Vector2(pos.x - bp.x, pos.z - bp.z).length() < r and absf(pos.y - cy) < float(a.get("meia_altura"))


## O trecho percorrido neste quadro passou pelo alvo? (magia rápida em celular lento não pula o bicho)
func _cruzou(a: Node3D, de: Vector3, ate: Vector3) -> bool:
	var n := maxi(1, ceili(de.distance_to(ate) / 0.4))
	for k in range(1, n + 1):
		if _atinge(a, de.lerp(ate, float(k) / n)):
			return true
	return false


func _projeteis(dt: float) -> void:
	var colisores: Array = mundo.info["colisores"]
	for k in range(projeteis.size() - 1, -1, -1):
		var p: Dictionary = projeteis[k]
		var s: Dictionary = p["s"]
		var vis: String = s["vis"]
		var no: Node3D = p["no"]
		p["t"] += dt
		p["vida"] -= dt
		var alvo: Node3D = p["alvo"] if p["alvo"] and is_instance_valid(p["alvo"]) else null
		if alvo and (vis in ["agua", "ar"] or alvo is Inimigo) and not alvo in p["ja"] and alvo.get("miravel"):
			var quer: Vector3 = (_centro(alvo) - no.global_position).normalized() * float(s["vel"])
			p["vel"] = (p["vel"] as Vector3).lerp(quer, 1.0 - exp(-(6.0 if alvo is Inimigo else (4.0 if vis == "agua" else 2.5)) * dt))
		# no primeiro quadro o caminho começa no peito do mago: bicho colado nele também é atingido
		var antes: Vector3 = no.global_position if p["t"] > dt * 1.5 else jogador.global_position + Vector3(0, 1.2, 0)
		no.global_position += p["vel"] * dt
		var v: Vector3 = p["vel"]
		if v.length() > 0.01:
			no.look_at(no.global_position + v, Vector3.UP if absf(v.normalized().y) < 0.99 else Vector3.RIGHT)
		var nucleo := p["nucleo"] as Node3D
		match vis:
			"agua":
				(p["spr"] as ShaderMaterial).set_shader_parameter("giro", p["t"] * 7.0)
				nucleo.scale = Vector3.ONE * 0.2 * (1 + sin(_t * 30) * 0.12)
			"fogo":
				nucleo.scale = Vector3.ONE * 0.28 * (1 + sin(_t * 40) * 0.15)
			"terra":
				nucleo.rotate_object_local(Vector3.RIGHT, dt * 9)
			"ar":
				(p["spr"] as ShaderMaterial).set_shader_parameter("giro", p["t"] * 22.0)
		if p["aura"]:
			(p["aura"] as ShaderMaterial).set_shader_parameter("giro", -p["t"] * 6.0)
			(p["aura"] as ShaderMaterial).set_shader_parameter("opacidade", 0.6 + sin(_t * 25) * 0.25)
		var pos := no.global_position
		var fim: bool = p["vida"] <= 0 or pos.y < chao(pos.x, pos.z) + 0.05
		var atingido: Node3D = null
		for b in alvos:
			if not is_instance_valid(b) or b in p["ja"] or not _cruzou(b, antes, pos):
				continue
			if s.get("atravessa", false) and feribel(b) and p["fus"] == "":
				# o vento corta e segue em frente
				p["ja"].append(b)
				_ferir(b, s, v, 2.0)
				choque(pos, s["cor"], 1.2, 0.3, false)
				explosao(pos, 16, [s["cor"], Color.WHITE], 4.0, 0.16, 0.35)
				impacto.emit(pos, s["els"], 0.8, b, 1.0)
				continue
			atingido = b
			fim = true
			break
		if not fim and pos.y < jogador.global_position.y + 7:
			for c in colisores:
				if float(c["r"]) > 1.2 and Vector2(pos.x - c["x"], pos.z - c["z"]).length() < float(c["r"]) - 0.2:
					if absf(float(c["x"]) - LAGO.x) < 0.01 and absf(float(c["z"]) - LAGO.y) < 0.01:
						continue  # o lago não segura magia (há alvos sobre a água)
					fim = true
					break
		if fim:
			_impacto(p, pos, atingido)
			for chave in ["rastro", "fumaca"]:
				var r: CPUParticles3D = p[chave]
				if r:
					var gp := r.global_position
					r.reparent(self)
					r.global_position = gp
					r.emitting = false
					get_tree().create_timer(1.2).timeout.connect(r.queue_free)
			no.queue_free()
			projeteis.remove_at(k)


static func feribel(b: Node3D) -> bool:
	return is_instance_valid(b) and (b is Boneco or (b is Inimigo and not (b as Inimigo).morto))


## Dano de magia num boneco ou criatura (com crítico e, nas criaturas, a roda dos elementos).
func _ferir(b: Node3D, s: Dictionary, dir: Vector3, empurrao: float, mult := 1.0) -> void:
	if not feribel(b):
		return
	var dano := maxi(1, int(round(float(s["dano"]) * mult * randf_range(0.85, 1.15))))
	var crit := randf() < 0.15
	if crit:
		dano *= 2
	var m_el := 1.0
	if b is Boneco:
		(b as Boneco).acertar(dir, empurrao)
	else:
		var r := (b as Inimigo).ferir(dano, s["els"], dir, empurrao)
		dano = r["dano"]
		m_el = r["mult"]
	acertou.emit(b, dano, crit, s, m_el)


func _impacto(p: Dictionary, pos: Vector3, atingido: Node3D) -> void:
	var s: Dictionary = p["s"]
	var vis: String = s["vis"]
	var cor: Color = s["cor"]
	var c2: Color = s["c2"]
	var gy := chao(pos.x, pos.z)
	var pc := Vector3(pos.x, gy, pos.z)
	var raio := 1.2
	Som.tocar("impacto_" + vis, -2.0, 0.08, pos)
	match vis:
		"agua":
			sprite("gelo", pos, 1.8, 0.45, 4.0, 0.75, 0.18, 0.8, Callable(), s["tint"])
			clarao(pos, cor, 5.0)
			choque(pos, cor, 1.3, 0.35, false)
			choque(Vector3(pos.x, gy + 0.08, pos.z), cor, 2.4, 0.5)
			explosao(pos, 50, [cor, c2, Color.WHITE], 5.5, 0.2, 0.8, -12.0, 1.0)
			explosao(pos, 10, [Color("e8f6ff")], 1.0, 0.7, 0.9, 0.5, 1.5, 0.0, false)
			circulo(pc, cor, 1.6, 0.6, 3.0)
		"fogo":
			raio = 2.4
			sprite("fogo", pos, 3.4, 0.55, 0.0, 0.75, 0.18)
			clarao(pos, Color("ff8a30"), 14.0, 0.5)
			for par in [[Color("ffe08a"), 1.6, 0.28], [Color("ff7a1e"), 2.6, 0.45]]:
				var bola := MeshInstance3D.new()
				bola.mesh = esfera
				var m := StandardMaterial3D.new()
				m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
				m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
				m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
				m.albedo_color = par[0] * 1.0
				bola.material_override = m
				bola.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
				add_child(bola)
				bola.global_position = pos
				var tam: float = par[1]
				_efeito(bola, par[2], func(k: float, _dt: float):
					bola.scale = Vector3.ONE * (0.2 + tam * pow(k, 0.4))
					m.albedo_color.a = (1.0 - k) * 0.45)
			explosao(pos, 60, [Color("ff7a1e"), Color("ffd25a"), Color("ff4a10")], 8.0, 0.4, 0.9, -9.0, 1.5, 2.0)
			explosao(pos, 14, [Color("7d6d60"), Color("a08a74")], 1.6, 1.0, 1.4, 1.4, 1.0, 0.0, false)
			queimado(pc, 2.6)
			choque(Vector3(pos.x, gy + 0.1, pos.z), Color("ff7a1e"), 3.2, 0.4)
			camera.tremor = maxf(camera.tremor, 0.35)
			var dj := Vector2(jogador.global_position.x - pos.x, jogador.global_position.z - pos.z).length()
			if dj < 2.4 and absf(jogador.global_position.y - pos.y) < 3:
				dano_proprio.emit(int(14 * (1 - dj / 2.4)) + 4, pos)
		"terra":
			raio = 1.8
			sprite("arcano", Vector3(pos.x, gy + 1, pos.z), 2.4, 0.55, 1.0, 0.75, 0.18, 0.8, Callable(), s["tint"])
			clarao(pos, cor, 6.0, 0.4)
			choque(Vector3(pos.x, gy + 0.08, pos.z), cor, 2.8, 0.5)
			explosao(pos, 30, [Color("ffb050"), c2], 4.5, 0.18, 0.7, -9.0, 1.5)
			explosao(Vector3(pos.x, gy + 0.3, pos.z), 16, [Color("8a7258"), Color("b09878")], 2.2, 1.0, 1.3, 0.4, 1.2, 0.0, false)
			espinhos(pc, mat_pedra, 7, 0.75, 1.5)
			circulo(pc, cor, 2.4, 1.0, 0.6, 0.1)
			camera.tremor = maxf(camera.tremor, 0.2)
		"ar":
			sprite("arcano", pos, 1.9, 0.4, 9.0, 0.75, 0.15, 0.8, Callable(), s["tint"])
			clarao(pos, cor, 4.0, 0.3)
			choque(pos, cor, 1.8, 0.3, false)
			choque(Vector3(pos.x, gy + 0.08, pos.z), cor, 3.0, 0.4)
			explosao(pos, 36, [cor, Color.WHITE], 7.0, 0.14, 0.45, 0.0, 4.0)
	if feribel(atingido):
		_ferir(atingido, s, p["vel"], 5.0 if vis == "fogo" else 3.0)
	impacto.emit(pos, s["els"], raio, atingido, 1.0)
	if p["fus"] != "":
		fusao.emit(p["fus"], p["ordem"])
		habilidade(p["fus"], atingido.global_position if atingido and is_instance_valid(atingido) else pc, 0.6, atingido if atingido and is_instance_valid(atingido) else null)


# ------------------------------------------------------------ peças de efeito reutilizáveis
func queimado(pc: Vector3, tam: float, vida := 6.0) -> void:
	var q := _plano_textura(tex_queimado, Color.WHITE, tam, false)
	q.global_position = pc + Vector3(0, 0.05, 0)
	q.rotation.y = randf() * TAU
	var qm := q.material_override as StandardMaterial3D
	_efeito(q, vida, func(k: float, _dt: float): qm.albedo_color.a = 1.0 if k < 0.7 else 1.0 - (k - 0.7) / 0.3)


## Leque de espinhos (gelo, pedra, magma, raiz) que brotam do chão e somem.
func espinhos(pc: Vector3, mat: Material, n: int, escala: float, vida: float, raio := 0.25) -> void:
	var grupo := Node3D.new()
	add_child(grupo)
	grupo.global_position = pc
	for jj in n + 1:
		var e := MeshInstance3D.new()
		e.mesh = espinho
		e.material_override = mat
		var a := float(jj) / n * TAU + randf() * 0.4
		var centro := jj == n
		var incl := 0.0 if centro else 0.35 + randf() * 0.45
		var pivo := Node3D.new()
		pivo.rotation = Vector3(cos(a) * incl, a, sin(a) * incl)
		pivo.position = Vector3.ZERO if centro else Vector3(cos(a) * raio, 0, sin(a) * raio)
		e.position.y = 0.95
		pivo.add_child(e)
		pivo.set_meta("s", escala * (1.1 if centro else 0.6 + randf() * 0.6))
		grupo.add_child(pivo)
	_efeito(grupo, vida, func(k: float, _dt: float):
		var cresce := k / 0.08 if k < 0.08 else (1.0 - (k - 0.75) / 0.25 if k > 0.75 else 1.0)
		for pv in grupo.get_children():
			pv.scale = Vector3.ONE * maxf(0.001, float(pv.get_meta("s")) * cresce))


## Raio de energia entre dois pontos (segmentos tortos que piscam e somem).
func raio_eletrico(a: Vector3, b: Vector3, cor: Color, vida := 0.35) -> void:
	var grupo := Node3D.new()
	add_child(grupo)
	var mats: Array[StandardMaterial3D] = []
	for camada in [[cor, 0.16], [Color.WHITE, 0.06]]:
		var m := StandardMaterial3D.new()
		m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
		m.albedo_color = camada[0]
		mats.append(m)
		var pts: Array[Vector3] = [a]
		var n := 7
		for k in range(1, n):
			var q := a.lerp(b, float(k) / n)
			pts.append(q + Vector3(randf() - 0.5, randf() - 0.5, randf() - 0.5) * 0.7)
		pts.append(b)
		for k in pts.size() - 1:
			var seg := MeshInstance3D.new()
			seg.mesh = caixa
			seg.material_override = m
			seg.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			grupo.add_child(seg)
			var d := pts[k + 1] - pts[k]
			seg.global_position = pts[k] + d * 0.5
			if d.length() > 0.01:
				seg.look_at(pts[k + 1], Vector3.UP if absf(d.normalized().y) < 0.99 else Vector3.RIGHT)
			seg.scale = Vector3(camada[1], camada[1], d.length())
	_efeito(grupo, vida, func(k: float, _dt: float):
		for m in mats:
			m.albedo_color.a = (1.0 - k) * (0.6 + 0.4 * sin(k * 60.0)))


## Dano em área nos bonecos e aviso para as missões.
func _area(c: Vector3, r: float, dano: float, els: Array, s: Dictionary, empurrao: float, forca := 1.0) -> void:
	for b in alvos.duplicate():
		if not feribel(b):
			continue
		var d := Vector2(b.global_position.x - c.x, b.global_position.z - c.z)
		if d.length() < r + 0.5 + float(b.get("raio_alvo")) * 0.5:
			_ferir(b, s, Vector3(d.x, 0, d.y), empurrao, dano / float(s["dano"]))
	impacto.emit(c, els, r, null, forca)


## Área que fere de tempos em tempos (vapor, neve, areia).
func _campo(c: Vector3, r: float, dano: float, intervalo: float, dur: float, els: Array, s: Dictionary) -> void:
	var no := Node3D.new()
	add_child(no)
	var acc := [0.0]
	_efeito(no, dur, func(_k: float, dt: float):
		acc[0] += dt
		if acc[0] >= intervalo:
			acc[0] -= intervalo
			_area(c, r, dano, els, s, 0.6, 0.35))


## Emissor contínuo por `dur` segundos (fica no mundo e depois apaga).
func _emissor(pos: Vector3, qtd: int, cores: Array, tam: float, vida: float, dur: float, aditivo := true) -> CPUParticles3D:
	var p := _particulas(qtd, cores, tam, vida, aditivo)
	add_child(p)
	p.global_position = pos
	p.emitting = true
	get_tree().create_timer(dur).timeout.connect(func(): if is_instance_valid(p): p.emitting = false)
	get_tree().create_timer(dur + vida + 0.3).timeout.connect(p.queue_free)
	return p


# ------------------------------------------------------------ magias de linhagem
## Magia da linhagem `chave` no ponto `p`. f = força (1 = magia 3; 0,6 = fusão no impacto).
func habilidade(chave: String, p: Vector3, f: float, alvo: Node3D) -> void:
	var L: Dictionary = LINHAGENS[chave]
	Som.tocar("linhagem" if f >= 0.8 else "fusao", -1.0, 0.05, p)
	if chave == "ar+fogo":
		Som.tocar("magia_raio", -2.0, 0.06, p)
	var els: Array = Array(chave.split("+"))
	var s := {"nome": L["hab"], "cor": L["cor"], "c2": L["c2"], "dano": L["dano"], "els": els}
	var cor: Color = L["cor"]
	var c2: Color = L["c2"]
	var c := Vector3(p.x, chao(p.x, p.z), p.z)
	var r: float = float(L["raio"]) * (0.55 + 0.45 * f)
	var dano: float = float(L["dano"]) * f
	if chave != "ar+fogo":
		circulo(c, cor, r * 2.2, 1.3, 1.0, 0.15)
		sprite(L["sprite"], c + Vector3(0, 1.2, 0), r * 1.3, 0.7, 2.0, 0.6, 0.2, 0.9, Callable(), L["tint"])
	match chave:
		"agua+fogo":  # Bruma — explosão de vapor
			clarao(c + Vector3(0, 1, 0), Color("ffb08a"), 12.0 * f, 0.6)
			choque(c + Vector3(0, 0.1, 0), c2, r * 1.2, 0.5)
			explosao(c + Vector3(0, 0.6, 0), int(40 * f), [c2, Color("fff0e0")], 6.0, 0.3, 0.6, 0.0, 2.5)
			explosao(c + Vector3(0, 0.4, 0), int(26 * f) + 4, [Color("eef3f8"), Color("d6dee8")], r * 1.2, 1.6 * f + 0.4, 2.2, 1.2, 1.4, 0.0, false)
			var vapor := _emissor(c + Vector3(0, 0.5, 0), int(20 * f) + 4, [Color("f0f4f8"), Color("dfe6ee")], 1.4 * f + 0.4, 1.8, 2.5 * f, false)
			vapor.emission_shape = CPUParticles3D.EMISSION_SHAPE_SPHERE
			vapor.emission_sphere_radius = r * 0.6
			vapor.gravity = Vector3(0, 0.8, 0)
			vapor.initial_velocity_max = 0.6
			_area(c, r, dano, els, s, 4.0, f)
			_campo(c, r, dano * 0.22, 0.5, 2.5 * f, els, s)
		"fogo+terra":  # Forjador — erupção de magma
			clarao(c + Vector3(0, 1, 0), Color("ff6a20"), 16.0 * f, 0.7)
			queimado(c, r * 1.6, 8.0)
			espinhos(c, mat_magma, int(8 * f) + 2, 1.0 * f + 0.2, 1.8, r * 0.35)
			explosao(c + Vector3(0, 0.4, 0), int(70 * f), [Color("ff5a1a"), Color("ffc060"), Color("ff2a00")], 10.0, 0.35, 1.0, -14.0, 0.8, 4.0)
			explosao(c + Vector3(0, 0.5, 0), int(16 * f) + 2, [Color("4a3a30"), Color("6a5848")], 2.0, 1.4, 1.6, 1.4, 1.0, 0.0, false)
			choque(c + Vector3(0, 0.1, 0), cor, r * 1.4, 0.45)
			camera.tremor = maxf(camera.tremor, 0.5 * f)
			_area(c, r, dano, els, s, 6.0, f)
		"ar+fogo":  # Fulminante — corrente de plasma que salta entre alvos
			var de := jogador.origem("orb") if f >= 1.0 else c + Vector3(0, 1.4, 0)
			var saltos := 4 if f >= 1.0 else 2
			var restantes: Array = []
			for b in alvos:
				if is_instance_valid(b) and b.get("miravel"):
					restantes.append(b)
			var atual: Node3D = alvo if alvo and is_instance_valid(alvo) else null
			if atual == null:
				var melhor_d := 6.0
				for b in restantes:
					var d: float = b.global_position.distance_to(c)
					if d < melhor_d:
						melhor_d = d
						atual = b
			var n := 0
			while atual and n < saltos:
				restantes.erase(atual)
				var para := _centro(atual)
				raio_eletrico(de, para, cor, 0.4)
				raio_eletrico(de, para, c2, 0.25)
				clarao(para, cor, 8.0 * f, 0.3)
				explosao(para, 20, [cor, Color.WHITE], 5.0, 0.16, 0.35, 0.0, 3.0)
				_ferir(atual, s, para - de, 3.0, f)
				impacto.emit(para, els, 1.0, atual, f)
				de = para
				n += 1
				var prox: Node3D = null
				var md: float = L["raio"]
				for b in restantes:
					var d: float = b.global_position.distance_to(atual.global_position)
					if d < md:
						md = d
						prox = b
				atual = prox
			if n == 0:  # nenhum alvo: o raio cai no chão
				raio_eletrico(de, c + Vector3(0, 0.1, 0), cor, 0.4)
				raio_eletrico(c + Vector3(0, 9, 0), c, c2, 0.3)
				clarao(c + Vector3(0, 1, 0), cor, 10.0 * f, 0.35)
				queimado(c, 1.6)
				choque(c + Vector3(0, 0.1, 0), cor, 2.4, 0.35)
				_area(c, 2.0, dano, els, s, 3.0, f)
		"agua+terra":  # Raiz — bosque ancestral, cura o mago
			clarao(c + Vector3(0, 1, 0), cor, 8.0 * f, 0.8)
			for k in int(5 * f) + 2:
				var a := randf() * TAU
				var rr := randf_range(0.3, r * 0.8)
				espinhos(c + Vector3(cos(a) * rr, 0, sin(a) * rr), mat_raiz, 4, 0.5 + randf() * 0.4, 2.2, 0.15)
			var folhas := _emissor(c + Vector3(0, 0.2, 0), int(30 * f) + 6, [cor, c2, Color("ffe07a")], 0.18, 1.6, 2.0 * f)
			folhas.emission_shape = CPUParticles3D.EMISSION_SHAPE_SPHERE
			folhas.emission_sphere_radius = r * 0.7
			folhas.direction = Vector3.UP
			folhas.initial_velocity_min = 0.6
			folhas.initial_velocity_max = 1.6
			folhas.gravity = Vector3(0, 0.3, 0)
			_area(c, r, dano, els, s, 2.0, f)
			var cura := int(float(L["cura"]) * f)
			curou.emit(cura)
			circulo(jogador.global_position, cor, 2.6, 0.9, 2.0)
			explosao(jogador.global_position + Vector3(0, 0.3, 0), 30, [cor, c2], 2.0, 0.18, 1.0, 1.5, 1.0)
		"agua+ar":  # Geada — tempestade de gelo
			clarao(c + Vector3(0, 1, 0), cor, 10.0 * f, 0.6)
			espinhos(c, mat_gelo, int(9 * f) + 3, 1.1 * f + 0.2, 2.0, r * 0.3)
			choque(c + Vector3(0, 0.1, 0), cor, r * 1.3, 0.5)
			explosao(c + Vector3(0, 0.5, 0), int(40 * f), [Color.WHITE, cor], 5.0, 0.2, 0.9, -2.0, 2.0)
			var neve := _emissor(c + Vector3(0, 5, 0), int(60 * f) + 10, [Color.WHITE, Color("dff6ff")], 0.12, 1.4, 2.6 * f)
			neve.emission_shape = CPUParticles3D.EMISSION_SHAPE_BOX
			neve.emission_box_extents = Vector3(r, 0.5, r)
			neve.direction = Vector3(0.3, -1, 0)
			neve.spread = 10
			neve.initial_velocity_min = 3.0
			neve.initial_velocity_max = 5.0
			neve.gravity = Vector3(0, -2, 0)
			_area(c, r, dano, els, s, 2.5, f)
			_campo(c, r, dano * 0.2, 0.5, 2.6 * f, els, s)
		"ar+terra":  # Duna — redemoinho de areia
			var giro := Node3D.new()
			add_child(giro)
			giro.global_position = c
			for k in 3:
				var pa := _particulas(int(26 * f) + 6, [cor, c2, Color("b08850")], 0.3 - k * 0.06, 1.0, k > 0)
				pa.local_coords = true
				pa.emission_shape = CPUParticles3D.EMISSION_SHAPE_RING
				pa.emission_ring_axis = Vector3.UP
				pa.emission_ring_radius = r * (0.5 + k * 0.2)
				pa.emission_ring_inner_radius = r * (0.4 + k * 0.2)
				pa.emission_ring_height = 0.2
				pa.direction = Vector3.UP
				pa.spread = 8
				pa.initial_velocity_min = 2.0 + k
				pa.initial_velocity_max = 3.5 + k
				pa.gravity = Vector3.ZERO
				if k == 0:
					pa.material_override = mat_fumaca
				pa.emitting = true
				giro.add_child(pa)
			var dur := 3.0 * f
			_efeito(giro, dur + 1.0, func(k: float, dt: float):
				giro.rotation.y += dt * 9.0
				if k * (dur + 1.0) > dur:
					for pa in giro.get_children():
						(pa as CPUParticles3D).emitting = false)
			choque(c + Vector3(0, 0.1, 0), cor, r * 1.2, 0.5)
			_area(c, r, dano * 1.5, els, s, 2.0, f)
			_campo(c, r, dano, 0.35, dur, els, s)


# ------------------------------------------------------------ escudo
func _iniciar_escudo(dur: float) -> void:
	Som.tocar("escudo", -3.0, 0.03)
	escudo_t = dur
	escudo_dur = dur
	escudo.visible = true
	sprite("escudo", jogador.global_position + Vector3(0, 1.05, 0), 3.2, 0.55, -2.0, 0.7, 0.25)


func escudo_ativo() -> bool:
	return escudo_t > 0


## Escudo segura um golpe: pulso visual.
func absorver() -> void:
	Som.tocar("escudo_absorve", -2.0)
	escudo_t = maxf(escudo_t, 0.4)
	var c := jogador.global_position + Vector3(0, 1.05, 0)
	sprite("escudo", c, 2.9, 0.35, 0.0, 0.3, 0.2, 0.8)
	explosao(c, 24, [ESCUDO_DADOS["cor"], Color.WHITE], 3.0, 0.22, 0.4)


func _atualizar_escudo(dt: float) -> void:
	if escudo_t <= 0:
		return
	escudo_t -= dt
	var liga := minf(1, (escudo_dur - escudo_t) * 5)
	var desliga := minf(1, escudo_t * 2.5)
	var jp := jogador.global_position
	var m := escudo.material_override as ShaderMaterial
	m.set_shader_parameter("opacidade", liga * desliga)
	escudo.global_position = jp + Vector3(0, 1.05, 0)
	escudo.rotation.y += dt * 0.6
	escudo.scale = Vector3.ONE * (0.6 + 0.4 * liga + (1 - desliga) * 0.3)
	anel_escudo.visible = true
	anel_escudo.global_position = Vector3(jp.x, mundo.altura(jp.x, jp.z) + 0.07, jp.z)
	anel_escudo.rotation.y -= dt * 1.2
	(anel_escudo.material_override as StandardMaterial3D).albedo_color.a = liga * desliga * 0.9
	if escudo_t <= 0:
		escudo.visible = false
		anel_escudo.visible = false
		sprite("escudo", jp + Vector3(0, 1.05, 0), 3.6, 0.6, 2.0, 0.6, 0.15)
		explosao(jp + Vector3(0, 1, 0), 60, [ESCUDO_DADOS["cor"], ESCUDO_DADOS["c2"]], 5.0, 0.3, 0.7)


## Efeitos de subir de nível e de renascer.
func efeito_nivel(pos: Vector3) -> void:
	sprite("arcano", pos + Vector3(0, 1, 0), 3.4, 0.9, 3.0, 0.8, 0.2)
	circulo(pos, Color("ffd36a"), 3.4, 1.2, 2.0)
	var p := explosao(pos + Vector3(0, 0.1, 0), 70, [Color("ffd36a"), Color("fff6d0")], 5.0, 0.22, 1.0, 0.0, 1.2)
	p.spread = 20.0


func efeito_renascer(pos: Vector3) -> void:
	circulo(pos, Color("8fe9ff"), 3.0, 1.2)
	var p := explosao(pos + Vector3(0, 0.1, 0), 50, [Color("8fe9ff"), Color.WHITE], 4.0, 0.2, 0.9, 0.0, 1.0)
	p.spread = 20.0
