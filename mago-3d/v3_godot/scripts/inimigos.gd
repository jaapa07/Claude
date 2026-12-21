class_name Inimigos
extends Node3D
## Acampamentos de criaturas do Véu (liberados por capítulo), tiros das criaturas, essências que caem
## ao derrotá-las (mana para o mago) e o Guardião do Véu, o chefe do capítulo 4.

signal derrotado(i: Inimigo)
signal troca_guardiao(el: String)

## Roda dos elementos: a chave vence o valor.
const VENCE := {"agua": "fogo", "fogo": "ar", "ar": "terra", "terra": "agua"}
const TIPOS := {
	"fagulha": {"alvo": 1.5, "topo": 2.75, "nome": "Fagulha do Véu", "el": "fogo", "hp": 42, "vel": 3.2, "dano": 8, "alcance": 9.0, "distancia": true, "recarga": 2.2, "cor": Color("ff7a1e"), "xp": 14, "voo": 1.5,
		"desc": "Brasa viva que escapou do rasgo. Cospe fogo de longe."},
	"ondina": {"alvo": 0.95, "meia": 1.1, "topo": 2.3, "nome": "Ondina Sombria", "el": "agua", "hp": 55, "vel": 2.6, "dano": 9, "alcance": 8.0, "distancia": true, "recarga": 2.4, "cor": Color("3aa8ff"), "xp": 16, "voo": 0.9,
		"desc": "Água parada que aprendeu a odiar. Lança bolhas geladas."},
	"golem": {"alvo": 1.15, "meia": 1.2, "topo": 2.65, "nome": "Golem de Musgo", "el": "terra", "hp": 95, "vel": 2.0, "dano": 16, "alcance": 1.9, "recarga": 2.0, "cor": Color("c08a4a"), "xp": 24, "voo": 0.0,
		"desc": "Pedra antiga com raiva antiga. Lento, mas cada soco dói."},
	"silfo": {"alvo": 1.3, "topo": 2.35, "nome": "Silfo Errante", "el": "ar", "hp": 36, "vel": 4.6, "dano": 7, "alcance": 1.8, "recarga": 1.3, "cor": Color("7ff0bc"), "xp": 14, "voo": 1.3,
		"desc": "Um sopro com vontade própria. Rápido e difícil de acertar."},
	"guardiao": {"alvo": 2.0, "meia": 1.8, "topo": 4.1, "nome": "Guardião do Véu", "el": "ciclo", "hp": 720, "vel": 2.2, "dano": 14, "alcance": 13.0, "distancia": true, "recarga": 1.8, "cor": Color("b9a0ff"), "xp": 300, "voo": 2.0, "escala": 1.4, "aggro": 20.0, "coleira": 34.0,
		"desc": "Atravessou o rasgo inteiro. Troca de elemento a cada poucos segundos: use sempre a fraqueza da vez."},
}
const CAMPOS := [
	{"tipo": "fagulha", "x": 17.0, "z": -28.0, "n": 3, "cap": 2},
	{"tipo": "fagulha", "x": -12.0, "z": -52.0, "n": 3, "cap": 2},
	{"tipo": "silfo", "x": 26.0, "z": -13.0, "n": 3, "cap": 3},
	{"tipo": "golem", "x": -25.0, "z": -19.0, "n": 2, "cap": 3},
	{"tipo": "ondina", "x": -15.0, "z": 30.0, "n": 4, "cap": 4},
]
const ARENA := Vector2(21, 51)

var mundo: Mundo
var jogador: Jogador
var magias: Magias
## Função que aplica dano ao mago (main.dano_no_jogador).
var dano_jogador: Callable
var ativo := false
var capitulo := 0
var colisores_grandes: Array[Vector3] = []
var vivos: Array[Inimigo] = []
var guardiao: Inimigo
var projeteis: Array = []
var essencias: Array = []
var _reaparecer: Array = []


func _ready() -> void:
	for c in mundo.info["colisores"]:
		var r := float(c["r"])
		if r > 0.9 and r < 13.0:
			colisores_grandes.append(Vector3(c["x"], c["z"], r))


## Multiplicador de dano de uma magia (lista de elementos) contra uma criatura do elemento `el`.
static func multiplicador(els: Array, el: String) -> float:
	var m := 1.0
	var fraco := false
	var mesmo := false
	for e in els:
		if VENCE.get(e, "") == el:
			fraco = true
		elif e == el:
			mesmo = true
	if fraco:
		m = 2.0
	elif mesmo:
		m = 0.5
	return m


func definir_capitulo(c: int) -> void:
	for k in CAMPOS.size():
		var campo: Dictionary = CAMPOS[k]
		if campo["cap"] <= c and campo["cap"] > capitulo:
			for n in campo["n"]:
				_criar(k)
	if c >= 4 and capitulo < 4:
		invocar_guardiao()
	capitulo = c


func _criar(campo_idx: int) -> Inimigo:
	var campo: Dictionary = CAMPOS[campo_idx]
	var a := randf() * TAU
	var pos := Vector3(campo["x"] + cos(a) * randf_range(1.0, 5.0), 0, campo["z"] + sin(a) * randf_range(1.0, 5.0))
	pos.y = magias.chao(pos.x, pos.z)
	var i := _novo(campo["tipo"], pos)
	i.set_meta("campo", campo_idx)
	return i


func _novo(tipo: String, pos: Vector3) -> Inimigo:
	var i := Inimigo.new()
	add_child(i)
	i.iniciar(self, tipo, pos)
	i.morreu.connect(_morreu)
	vivos.append(i)
	magias.alvos.append(i)
	return i


func invocar_guardiao() -> void:
	if guardiao and is_instance_valid(guardiao) and not guardiao.morto:
		return
	var pos := Vector3(ARENA.x, magias.chao(ARENA.x, ARENA.y), ARENA.y)
	guardiao = _novo("guardiao", pos)
	magias.circulo(pos, Color("b9a0ff"), 12.0, 3.0, 0.5)


## Alguma criatura perseguindo o mago por perto? (música de combate)
func em_combate() -> bool:
	for i in vivos:
		if is_instance_valid(i) and i.estado == "cacando" and i.global_position.distance_to(jogador.global_position) < 30.0:
			return true
	return false


func _morreu(i: Inimigo) -> void:
	vivos.erase(i)
	magias.alvos.erase(i)
	# essências: voam até o mago e devolvem mana
	var n := 3 if i.tipo != "guardiao" else 12
	for k in n:
		_essencia(i.global_position + Vector3(randf_range(-0.6, 0.6), float(i.d["voo"]) + 0.5, randf_range(-0.6, 0.6)), i.d["cor"])
	if i.has_meta("campo"):
		_reaparecer.append({"campo": i.get_meta("campo"), "t": 28.0})
	derrotado.emit(i)


func _essencia(pos: Vector3, cor: Color) -> void:
	var mi := MeshInstance3D.new()
	mi.mesh = magias.quad
	var m := ShaderMaterial.new()
	m.shader = Magias.SPRITE
	m.set_shader_parameter("textura", magias.tex_brilho)
	m.set_shader_parameter("tint", cor.lightened(0.3))
	mi.material_override = m
	mi.scale = Vector3.ONE * 0.6
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(mi)
	mi.global_position = pos
	essencias.append({"no": mi, "t": 0.0, "vel": Vector3(randf_range(-2, 2), randf_range(2, 4), randf_range(-2, 2))})


func ferir_jogador(n: int, de: Vector3) -> void:
	if dano_jogador.is_valid():
		dano_jogador.call(n, de)


## Tiro de uma criatura à distância: segue reto até onde o mago estava.
func disparar(i: Inimigo) -> void:
	var cor: Color = Magias.ELEMENTOS[i.el]["cor"]
	var o := i.global_position + Vector3(0, float(i.d["voo"]) * float(i.d.get("escala", 1.0)), 0)
	var alvo := jogador.global_position + Vector3(0, 1.1, 0)
	var no := Node3D.new()
	add_child(no)
	no.global_position = o
	var nucleo := MeshInstance3D.new()
	var s := SphereMesh.new()
	s.radius = 0.2 if i.tipo != "guardiao" else 0.4
	s.height = s.radius * 2
	nucleo.mesh = s
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.albedo_color = cor.lightened(0.4)
	nucleo.material_override = m
	no.add_child(nucleo)
	var r := magias._rastro([cor, Color.WHITE], 0.22, 0.4, 30, 0.6)
	no.add_child(r)
	var vel := 13.0 if i.tipo != "guardiao" else 15.0
	projeteis.append({"no": no, "vel": (alvo - o).normalized() * vel, "vida": 3.0, "dano": int(i.d["dano"]), "cor": cor, "rastro": r})
	magias.explosao(o, 14, [cor, Color.WHITE], 2.5, 0.2, 0.3)
	Som.tocar("tiro_inimigo", -2.0, 0.12, o)
	if i.tipo == "guardiao":
		# o Guardião atira em leque
		for lado in [-0.35, 0.35]:
			var no2 := no.duplicate() as Node3D
			add_child(no2)
			no2.global_position = o
			projeteis.append({"no": no2, "vel": ((alvo - o).normalized() * vel).rotated(Vector3.UP, lado), "vida": 3.0, "dano": int(i.d["dano"]), "cor": cor, "rastro": null})


func _process(dt: float) -> void:
	var jc := jogador.global_position + Vector3(0, 1.0, 0)
	for k in range(projeteis.size() - 1, -1, -1):
		var p: Dictionary = projeteis[k]
		var no: Node3D = p["no"]
		p["vida"] -= dt
		no.global_position += p["vel"] * dt
		var pos := no.global_position
		var acertou := pos.distance_to(jc) < 0.9
		if acertou or p["vida"] <= 0 or pos.y < magias.chao(pos.x, pos.z):
			if acertou:
				ferir_jogador(p["dano"], pos - p["vel"])
			magias.explosao(pos, 16, [p["cor"], Color.WHITE], 3.0, 0.2, 0.35)
			no.queue_free()
			projeteis.remove_at(k)
	for k in range(essencias.size() - 1, -1, -1):
		var e: Dictionary = essencias[k]
		var no: Node3D = e["no"]
		e["t"] += dt
		if e["t"] < 0.45:
			no.global_position += e["vel"] * dt
			e["vel"] = (e["vel"] as Vector3) * (1.0 - 3.0 * dt)
		else:
			var dv := jc - no.global_position
			no.global_position += dv.normalized() * minf(dv.length(), (8.0 + e["t"] * 14.0) * dt)
			if dv.length() < 0.4:
				jogador.mp = minf(100.0, jogador.mp + 4.0)
				Som.tocar("essencia", -6.0, 0.15)
				no.queue_free()
				essencias.remove_at(k)
	for k in range(_reaparecer.size() - 1, -1, -1):
		_reaparecer[k]["t"] -= dt
		if _reaparecer[k]["t"] <= 0:
			var campo: int = _reaparecer[k]["campo"]
			_reaparecer.remove_at(k)
			var i := _criar(campo)
			magias.circulo(i.global_position, i.d["cor"], 2.4, 1.0)
