class_name DeepDark
extends Node3D
## O escuro do Abismo (mundo 4): papel preto riscado de prata, e a luz é ele. "breu" no arquivo da fase liga.
## Quem risca, aparece: golpe, desenho e página acendem em volta do Sakray por alguns segundos e deixam uma marca acesa onde bateram. Parar apaga e esconde.
## Aqui moram a luz dele, as marcas, as pilhas de folhas (uma pincelada e ardem em azul: isca), os espinhos e os recados que só a luz mostra, e as folhas que nunca param de cair.
## Nenhuma luz de verdade: são os círculos de NightLight, no máximo oito.

const COR := Vector4(1.02, 1.0, 0.96, 2.0)     # w = 2 liga o papel preto em ink.gdshaderinc
const NORMAL := Vector4(1.12, 0.84, 0.50, 1.0)
const RAIO := 4.9                              # a luz em volta dele logo depois de um traço
const PINGO := 1.25                            # e o que sobra quando ele para: dá para ver os próprios pés
const SEGURA := 1.1                            # segundos cheios...
const APAGA := 2.3                             # ...e quanto leva para apagar
const MARCAS := 3
const MARCA_VIVE := 4.6
const PILHA_ARDE := 8.0
const PILHA_VOLTA := 7.0                       # folhas novas caem em cima: toda pilha serve de novo
const BURACO := Vector4(0.60, 0.13, 0.030, 1.0)  # o lugar por onde ele caiu, pequeno como uma lua
const CASAS := {"espinho": Vector2(0, 0), "garras": Vector2(1, 0), "lobo": Vector2(2, 0), "sol": Vector2(3, 0), "seta": Vector2(0, 1), "bando": Vector2(1, 1)}
const AZUIS := [Color("1c4fff"), Color("d8f6ff"), Color("5aa8ff")]

signal riscou(p: Vector3)                      # ele acendeu alguma coisa
signal ardeu(pilha: Node3D)
signal espetou
var k := 0.0                                   # 0 = escondido, 1 = aceso
var nivel: WorldLevel
var marcas: Array[Marca] = []
var pilhas: Array[Pilha] = []
var iscas: Array[Node3D] = []                  # outras luzes que chamam Traça (o fio do capítulo 29): acesa() e come(dt)
var espinhos: Array[Node3D] = []
var ocultos := {}                              # id -> o desenho escondido
var preso := -1.0                              # a história manda na luz dele (0..1); -1 = ele mesmo
var _cheia := 0.0
var _antes := 0
var _espeta := 0.0
var _mostra := 0.0

static func aqui() -> DeepDark: return Game.nivel.breu if Game.nivel else null

func monta(n: WorldLevel, d: Dictionary) -> void:
	nivel = n; RenderingServer.global_shader_parameter_set("luz_cor", COR); nivel.noite(1.0); n._lua = BURACO; n.lua(1.0)
	for o: Dictionary in d.get("ocultos", []): _poe_oculto(o)
	for q: Dictionary in d.get("pilhas", []): var s := Pilha.new(self, q); pilhas.append(s); add_child(s); s.position = Vector3(q.x, n.altura(q.x) + 0.03, q.get("z", -0.9))
	for q: Array in d.get("penduradas", []): _pendura(q)
	_folhas(d.get("folhas", 46)); if n._petalas: n._petalas.queue_free(); n._petalas = null                     # aqui o que cai é papel

func _exit_tree() -> void: RenderingServer.global_shader_parameter_set("luz_cor", NORMAL); NightLight.tira(self)

# ---------------------------------------------------------------- a luz dele
func acende(p: Vector3, forca := 1.0, marca := true) -> void:
	k = 1.0; _cheia = SEGURA * forca
	for q in pilhas: if absf(q.global_position.x - p.x) < 1.7: q.arde()
	if marca: _marca(p, forca)
	riscou.emit(p)
func escuro() -> bool: return k < 0.30
func apaga_tudo() -> void: k = 0.0; _cheia = 0.0; for m in marcas.duplicate(): m.vida = minf(m.vida, 0.25)

func _marca(p: Vector3, forca: float) -> void:
	for m in marcas: if m.global_position.distance_to(p) < 1.3: m.vida = MARCA_VIVE * forca; m.global_position = m.global_position.lerp(p, 0.5); return
	if marcas.size() >= MARCAS: (marcas.pop_front() as Marca).some()
	var n := Marca.new(self, MARCA_VIVE * forca); marcas.append(n); add_child(n); n.global_position = p

## A luz que mais chama quem está em `p`: uma pilha ardendo, uma marca, ou ele mesmo. {p, no, forca, ele}
func chama(p: Vector3, longe := 30.0) -> Dictionary:
	var melhor := {}; var nota := 0.0
	for q in pilhas: if q.acesa() and absf(q.global_position.x - p.x) < longe: melhor = {"p": q.global_position + Vector3(0, 0.9, 0), "no": q, "forca": 3.0, "ele": false}; nota = 3.0 - 0.01 * absf(q.global_position.x - p.x)
	for q in iscas: if is_instance_valid(q) and q.call("acesa") and nota < 2.3 and absf(q.global_position.x - p.x) < longe: melhor = {"p": q.global_position + Vector3(0, 0.9, 0), "no": q, "forca": 2.3, "ele": false}; nota = 2.3
	for m in marcas:
		var v := (1.2 if m.vida > 0.6 else 0.3) - 0.03 * absf(m.global_position.x - p.x); if v > nota and absf(m.global_position.x - p.x) < longe: nota = v; melhor = {"p": m.global_position, "no": m, "forca": v, "ele": false}
	if melhor.is_empty() and k > 0.35 and Game.jogador and absf(Game.jogador.global_position.x - p.x) < longe: melhor = {"p": Game.jogador.centro(), "no": Game.jogador, "forca": k, "ele": true}
	return melhor

func _process(dt: float) -> void:
	var j := Game.jogador; var m := Game.missoes; if j == null or m == null: return
	if nivel.hora < 0.99: nivel.noite(1.0)
	var e: int = j.arma.estado if j.arma else 0
	if e != _antes and e in [MindWeapon.GOLPE, MindWeapon.PESADO] and not m.em_cena(): acende(Vector3(j.global_position.x + j.lado * 1.5, nivel.altura(j.global_position.x) + 1.1, clampf(j.global_position.z, -0.6, 0.8)), 1.5 if e == MindWeapon.PESADO else 1.0)
	elif e in [MindWeapon.GUIA, MindWeapon.PESADO, MindWeapon.TRACA] and not m.em_cena(): k = maxf(k, 0.8); _cheia = maxf(_cheia, 0.3)
	_antes = e; _cheia -= dt; if _cheia <= 0.0: k = maxf(k - dt / APAGA, 0.0)
	var quer := k if preso < 0.0 else preso
	if preso < 0.0 and (m.em_cena() or m._pintando): quer = maxf(k, 0.82)                       # ninguém conversa nem pinta no escuro
	_mostra = move_toward(_mostra, quer, dt * (6.0 if quer > _mostra else 1.5)); NightLight.poe(self, j.global_position + Vector3(0.0, 0.95, 0.7), lerpf(PINGO, RAIO, smoothstep(0.0, 1.0, _mostra)) * (1.0 + 0.012 * sin(m._t * 7.0)))
	if m.gente.has("morgana") and m.gente["morgana"].estado > 0: WitchHat.veste(m.gente["morgana"])
	if m.gente.has("gunnar") and m.gente["gunnar"].estado > 0: WolfHood.veste(m.gente["gunnar"])      # a pele provisória, até o modelo dele chegar
	if Game.auto and not m.em_luta: m.alvo_z = desvio(j.global_position.x)
	_espeta -= dt; if _espeta <= 0.0 and not m.em_cena() and j.livre(): _toca_espinho(j)

# ---------------------------------------------------------------- o que só a luz mostra
func _poe_oculto(o: Dictionary) -> void:
	var q := QuadMesh.new(); var t: float = o.get("tam", 1.5); q.size = Vector2(t * (-1.0 if o.get("vira", false) else 1.0), t); var n := MeshInstance3D.new(); n.mesh = q; n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; var mt := _tinta(o.que); n.material_override = mt; add_child(n)
	var esp: bool = o.que == "espinho"; n.position = Vector3(o.x, nivel.altura(o.x) + float(o.get("y", t * 0.46)), o.get("z", -2.6)); n.rotation_degrees = Vector3(0, o.get("yaw", 0.0), o.get("gira", 0.0)); ocultos[o.get("id", "%s_%d" % [o.que, ocultos.size()])] = n
	if esp:
		mt.set_shader_parameter("treme", 1.0); espinhos.append(n); var b := MeshInstance3D.new(); b.mesh = q; b.material_override = mt; b.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; n.add_child(b); b.position = Vector3(0.28, -0.05, -0.45); b.rotation_degrees.y = 16.0; b.scale = Vector3(-0.9, 0.86, 1)
static func _tinta(que: String) -> ShaderMaterial: var mt := ShaderMaterial.new(); mt.shader = load("res://assets/environments/abismo/oculto.gdshader"); mt.set_shader_parameter("tex", load("res://assets/environments/abismo/ocultos.png")); mt.set_shader_parameter("casa", CASAS.get(que, Vector2.ZERO)); return mt
## Achado: daqui em diante continua de leve no escuro.
## Fora de luta o escuro assusta e empurra, mas não derruba: com pouca vida, o golpe não tira nada.
static func fere(j: PlayerController, d: float, de: Vector3) -> void: if j.vida > d * 4.0 + 4.0: j.recebe(d, de)
func acha(id: String) -> void: if ocultos.has(id): (ocultos[id].material_override as ShaderMaterial).set_shader_parameter("fica", 1.0)

## Por onde se passa: a profundidade livre do próximo espinho (o robô usa).
func desvio(x: float) -> float:
	var perto := 3.2; var z := 0.0
	for n in espinhos: var d: float = n.position.x - x; if d > -1.0 and d < perto: perto = d; z = -0.95 if n.position.z > 0.0 else 0.95
	return z
const LARGO := Vector2(0.62, 0.78)             # meia largura e meia profundidade de um espinho
func _toca_espinho(j: PlayerController) -> void:
	for n in espinhos:
		var d := j.global_position - n.position
		if absf(d.x) > LARGO.x or absf(d.z) > LARGO.y or j.global_position.y - nivel.altura(n.position.x) > 0.95: continue
		_espeta = 0.9; var s := signf(d.x) if absf(d.x) > 0.15 else -j.lado; fere(j, 3.0, n.position - Vector3(s * 0.4, 0, 0)); j.velocity = Vector3(s * 5.0, 2.6, 0); Sound.toca("racha_mascara", -8.0, 1.5); Game.combate.fx.respingo(j.centro(), Vector3(s, 0.6, 0), 3.0, 10, InkFx.SOMBRA, 0.10, 0.5); _marca(n.position + Vector3(0, 0.3, 0.2), 0.45); espetou.emit(); return

# ---------------------------------------------------------------- o que enfeita
## Peças do mundo que ficaram presas de cabeça para baixo: [peça, x, y, z, giro, tamanho, tombo]
func _pendura(q: Array) -> void:
	if not WorldKit.existe(q[0]): return
	var mi := WorldKit.peca(q[0]); add_child(mi); mi.position = Vector3(q[1], q[2], q[3]); mi.rotation_degrees = Vector3(0, q[4], q[6]); mi.scale = Vector3.ONE * float(q[5]); mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
var folhas_no: MultiMeshInstance3D
func _folhas(n: int) -> void:
	if n <= 0: return
	var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_custom_data = true; var q := QuadMesh.new(); q.size = Vector2(0.62, 0.62); mm.mesh = q; mm.instance_count = n; var g := RandomNumberGenerator.new(); g.seed = 28
	for i in n: mm.set_instance_transform(i, Transform3D(Basis(), Vector3(g.randf() * 40.0, g.randf() * 13.0, g.randf_range(-13.0, -2.6)))); mm.set_instance_custom_data(i, Color(g.randf(), g.randf(), g.randf(), g.randf()))
	folhas_no = MultiMeshInstance3D.new(); folhas_no.multimesh = mm; folhas_no.extra_cull_margin = 10000.0; folhas_no.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; var mt := ShaderMaterial.new(); mt.shader = load("res://assets/environments/abismo/folha.gdshader"); mt.set_shader_parameter("tex", load("res://assets/environments/abismo/ocultos.png")); folhas_no.material_override = mt; add_child(folhas_no)

# ---------------------------------------------------------------- uma marca acesa
class Marca extends Node3D:
	var vida := 1.0
	var dur := 1.0
	var _chama := NightFlame.new(0.34, 0.50)
	var _d: DeepDark
	func _init(d: DeepDark, seg: float) -> void: _d = d; vida = seg; dur = seg; add_child(_chama); _chama.cor(AZUIS[0], AZUIS[1], AZUIS[2]); _chama.forca = 0.0
	func come(dt: float) -> void: vida -= dt * 1.1
	func _process(dt: float) -> void:
		vida -= dt; dur = maxf(dur, vida); if vida <= 0.0: some(); return
		var f := smoothstep(0.0, 1.0, vida) * minf((dur - vida) * 8.0, 1.0); _chama.forca = f * (0.86 + 0.14 * sin(vida * 21.0)); NightLight.poe(self, global_position + Vector3(0, 0, 0.4), 2.9 * f)
	func some() -> void: NightLight.tira(self); _d.marcas.erase(self); queue_free()
	func _exit_tree() -> void: NightLight.tira(self)

# ---------------------------------------------------------------- uma pilha de folhas
class Pilha extends Node3D:
	var id := ""
	var vida := 0.0
	var volta := 0.0
	var _d: DeepDark
	var _no := MeshInstance3D.new()
	var _chama := NightFlame.new(1.25, 0.8)
	func _init(d: DeepDark, q: Dictionary) -> void: _d = d; id = q.get("id", "pilha_%d" % int(q.x))
	func _ready() -> void:
		var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var g := RandomNumberGenerator.new(); g.seed = int(position.x * 10.0) + 7
		for i in 20:
			var h := 0.62 * (1.0 - float(i) / 20.0); var r := 0.85 * (1.0 - h * 1.2); var c := Vector3(g.randf_range(-r, r), h, g.randf_range(-r, r) * 0.7); var b := Basis.from_euler(Vector3(g.randf_range(-1.35, -0.75), g.randf() * TAU, g.randf_range(-0.3, 0.3))) * 0.36; var u := Vector2(0.5 + 0.25 * (i % 2), 0.5)
			for v: Vector2 in [Vector2(0, 0), Vector2(1, 0), Vector2(1, 1), Vector2(0, 0), Vector2(1, 1), Vector2(0, 1)]: st.set_uv(Vector2((i % 2 + 2.0) + v.x, 1.0 + v.y)); st.add_vertex(c + b * Vector3(v.x * 2.0 - 1.0, 1.0 - v.y * 2.0, 0))
		_no.mesh = st.commit(); var mt := DeepDark._tinta(""); mt.set_shader_parameter("sempre", 1.0); _no.material_override = mt; _no.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(_no); add_child(_chama); _chama.position = Vector3(0, 0.75, 0.2); _chama.cor(AZUIS[0], AZUIS[1], AZUIS[2]); _chama.forca = 0.0
	func acesa() -> bool: return vida > 0.25
	func pronta() -> bool: return vida <= 0.0 and volta <= 0.0
	func come(dt: float) -> void: vida -= dt * 0.35
	func arde() -> void:
		if not pronta(): return
		vida = PILHA_ARDE; Sound.toca("lanterna", 0.0); Game.combate.fx.respingo(global_position + Vector3(0, 0.4, 0), Vector3.UP, 5.0, 22, InkFx.AZUL, 0.14, 0.9); Game.combate.fx.onda(global_position + Vector3(0, 0.05, 0), 2.2, AZUIS[2], 0.6, 0.12); _d.ardeu.emit(self)
	func _process(dt: float) -> void:
		if vida > 0.0:
			vida -= dt; var f := smoothstep(0.0, 1.4, vida) * smoothstep(0.0, 0.35, PILHA_ARDE - vida); _chama.forca = f * (0.9 + 0.1 * sin(vida * 17.0)); NightLight.poe(self, global_position + Vector3(0, 0.9, 0.6), 4.4 * f); _no.scale = Vector3.ONE * lerpf(0.25, 1.0, clampf(vida / PILHA_ARDE, 0.0, 1.0))
			if vida <= 0.0: NightLight.tira(self); _chama.forca = 0.0; volta = PILHA_VOLTA
		elif volta > 0.0: volta -= dt; _no.scale = Vector3.ONE * lerpf(1.0, 0.25, clampf(volta / PILHA_VOLTA, 0.0, 1.0))
	func _exit_tree() -> void: NightLight.tira(self)
