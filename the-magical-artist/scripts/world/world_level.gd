class_name WorldLevel
extends Node3D
## Monta uma fase a partir de data/fases/<nome>.json: chão, peças, folhagem, rio, colisores, fundo pintado e luzes.

const RAMPAS := ["8e2f6b", "e0568f", "ffc3d9", "a85a1e", "f2b02c", "ffef9e", "2b5a5c", "5f9a55", "b4d272", "23485a", "3f7d62", "93c47a", "3a2f66", "7a63a8", "d0aedb",
	"8a86b8", "e6dcef", "ffffff", "05060f", "12267a", "3d8cff", "7a4a32", "c98f45", "f5d98f", "123a46", "2f6f5c", "86b86a", "3f6a2e", "86ab42", "dfe486"]
const BLOCO := 16.0
const SEM_SOMBRA := ["palco", "barraca_peixe", "barraca_mascaras", "casa_cha", "roda", "tambor", "muro_alto", "parapeito"]      # abertos por dentro: o sol baixo apagaria o que se guarda neles

var dados := {}
var limites := Vector2.ZERO
var marcos := {}
var pecas := {}                       # nome -> [nós]
var lacunas := {}                     # id -> PaintGap: o que ainda falta pintar no mundo
var lampadas := {}                    # id -> NightLamp: as lanternas grandes, do capítulo 2 em diante
var fechaduras := {}                  # id -> InkLock: baús e portões que só abrem com tinta
var portoes := {}                              # id -> WallGate (os portões da velha muralha)
var portas := {}                                # id -> SlideDoor (as portas de correr do castelo do vale)
var rolos := {}                                 # id -> ScrollRoad: os caminhos de papel que se enrolam (capítulo 15)
var mar: LivingSea                              # a água viva do capítulo 18
var festa: FestLights                 # os cordões de lanternas do capítulo 4 (só na fase da festa)
var pista: ForestRun                   # a corrida do capítulo 6: chão entre um lugar e outro
var feitos: Array[MapWork] = []        # o que nasceu do mapa (capítulo 5): também é chão
var gelo: Cold                         # o frio, a neve e a gente parada (mundo 3: scripts/world/cold.gd)
var espelho: Node3D                            # as paredes e o chão que refletem (capítulo 25: scripts/world/mirror.gd)
var degelo: Node3D                            # a água que sobe, a enxurrada e as placas de gelo (capítulo 27: scripts/world/thaw.gd)
var orbe: Node3D                                # o orbe que mostra o que um lugar já foi (capítulo 29: scripts/world/past_orb.gd)
var breu: Node3D                                # o escuro do Abismo, em que a luz é o traço dele (mundo 4: scripts/world/deep_dark.gd)
var papel: PaperFloor                          # o chão que vira papel e some (capítulo 22: scripts/world/paper_floor.gd)
var deserto: Node3D                    # sol que seca a tinta, sombras e toldos (só no Deserto dos Papiros: scripts/world/desert.gd)
var sol: DirectionalLight3D
var hora := 0.0                       # 0 = dia, 1 = noite
var _tw_hora: Tween
var zona := -1
var _perfil := PackedVector2Array()
var _buracos: Array = []
var _mat_folhas: ShaderMaterial
var _mat_fundo: ShaderMaterial
var _mat_petalas: ShaderMaterial
var _petalas: Node3D
var _mat_recortes := {}
var _fundo: MeshInstance3D
var _castelo: MeshInstance3D
var _bruma: Array[MeshInstance3D] = []
var _ar := {}
var _passa := 1.0
var tem_fundo := true

## Mato, moitas e respingos de tinta. No reino do gelo não há mato: vem a mesma folha com metade do lado (5 MB em vez de 21).
static var _sem_mato := false                  # "sem_mato" no arquivo da fase
static func folhas() -> String: return "res://assets/environments/folhas_gelo.png" if _sem_mato else "res://assets/environments/folhas.png"
static func shader(nome: String) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = WarmUp.shader(nome)
	return m

func monta(nome: String) -> void:
	dados = JSON.parse_string(FileAccess.get_file_as_string("res://data/fases/%s.json" % nome))
	limites = Vector2(dados.limites[0], dados.limites[1]); _sem_mato = dados.get("sem_mato", false)
	for p in dados.perfil: _perfil.append(Vector2(p[0], p[1]))
	_buracos = dados.buracos
	for k in dados.marcos: marcos[k] = Vector3(dados.marcos[k][0], dados.marcos[k][1], dados.marcos[k][2])
	_luz()
	_chao(nome)
	_pecas()
	_folhas()
	_recortes()
	_raios()
	_colisores()
	_agua()
	_longe()
	for l: Dictionary in dados.get("lacunas", []): var g: Node3D = MapWork.new(l) if l.que in MapWork.QUE else PaintGap.new(l); lacunas[g.id] = g; add_child(g)
	for l: Dictionary in dados.get("lampadas", []): var q: NightLamp = HighLamp.new(l) if l.has("flecha") else Bonfire.new(l) if l.has("fogo") else NightLamp.new(l); lampadas[q.id] = q; add_child(q)
	for l: Dictionary in dados.get("portoes", []): _portao(WallGate.new(l))
	for l: Dictionary in dados.get("portas", []): var g := SlideDoor.new(l); portas[g.id] = g; lacunas[g.id] = g; add_child(g)
	for l: Dictionary in dados.get("rolos", []): var r := ScrollRoad.new(l); rolos[r.id] = r; add_child(r)
	if dados.has("mar"): mar = LivingSea.new(dados.mar); add_child(mar)
	for l: Dictionary in dados.get("fechaduras", []): var g := InkLock.new(l); fechaduras[g.id] = g; add_child(g)
	if dados.has("festa"): festa = FestLights.new(dados.festa); add_child(festa); noite(dados.festa.get("hora", 0.0))
	if dados.has("neblina"): var q: Dictionary = dados.neblina; FogLight.limpa(); FogLight.lugar = Vector3(0, q.de, q.ate); vista = q.get("vista", 4.0); neblina(q.get("k", 1.0))
	ShadowKit.cenario(self)
	if dados.has("deserto"): deserto = load("res://scripts/world/desert.gd").new(); add_child(deserto); deserto.monta(self, dados.deserto)
	if dados.has("gelo"): gelo = Cold.new(); add_child(gelo); gelo.monta(self, dados.gelo)
	if dados.has("papel"): papel = PaperFloor.new(); add_child(papel); papel.monta(self, dados.papel)
	if dados.has("espelho"): espelho = load("res://scripts/world/mirror.gd").new(); add_child(espelho); espelho.monta(self, dados.espelho)
	if dados.has("degelo"): degelo = load("res://scripts/world/thaw.gd").new(); add_child(degelo); degelo.monta(self, dados.degelo)
	if dados.has("luar"): RenderingServer.global_shader_parameter_set("luz_cor", Vector4(1.12, 0.84, 0.50, 1.0 - float(dados.luar)))      # quanto o escuro desta fase é mais claro: 0 = como em toda noite
	if dados.has("breu"): breu = load("res://scripts/world/deep_dark.gd").new(); add_child(breu); breu.monta(self, dados.breu)
	if dados.has("orbe"): orbe = load("res://scripts/world/past_orb.gd").new(); add_child(orbe); orbe.monta(self, dados.orbe)
	if dados.has("oficina"): Workshop.new().monta(self, dados.oficina)                # as estátuas e os blocos que caem (capítulo 26)
	if dados.has("pares"): load("res://scripts/world/pair_work.gd").monta_todos(self, dados.pares)

func altura(x: float) -> float:
	for i in range(feitos.size() - 1, -1, -1): if x >= feitos[i].de and x <= feitos[i].ate: return feitos[i].em(x)
	return pista.em(x) if pista and pista.tem(x) else terreno(x)

## O chão da fase, sem contar o que foi riscado no mapa.
func terreno(x: float) -> float:
	for i in range(1, _perfil.size()):
		if x <= _perfil[i].x:
			var a := _perfil[i - 1]; var b := _perfil[i]
			return b.y if b.x - a.x < 0.001 else lerpf(a.y, b.y, clampf((x - a.x) / (b.x - a.x), 0, 1))
	return _perfil[-1].y

## Anoitece ou amanhece em `seg` segundos.
func noite(k: float, seg := 0.0) -> void:
	if _tw_hora: _tw_hora.kill()
	if seg <= 0.0: _poe_hora(k); return
	_tw_hora = create_tween(); _tw_hora.tween_method(_poe_hora, hora, k, seg).set_trans(Tween.TRANS_SINE)

## As lanterninhas dos postes: de noite se apagam sozinhas, para só as grandes contarem como luz segura.
func rua(k: float) -> void:
	if _mat_rua: _mat_rua.set_shader_parameter("lume", k)
	if _hal_rua: _hal_rua.set_shader_parameter("forca", k)
var _mat_rua: ShaderMaterial
var _hal_rua: ShaderMaterial

func _poe_hora(k: float) -> void: hora = k; rua(1.0 - k); RenderingServer.global_shader_parameter_set("noite", k)
## Quanto da lua já foi pintada (0..1).
func lua(k: float) -> void: if _mat_fundo: var l: Vector4 = _lua; l.w = k; _mat_fundo.set_shader_parameter("lua", l)
## Põe a lua no céu do quadro: vista de `olho`, atrás do ponto `p`, com `r` metros de raio ali.
func poe_lua(olho: Vector3, p: Vector3, r: float) -> void:
	var d := p - olho; var prof := Vector2(d.x, d.z).length(); var alto := float(_mat_fundo.get_shader_parameter("alto") if _mat_fundo.get_shader_parameter("alto") else 46.0); var y := d.y / prof * 84.0 + olho.y - altura(Game.jogador.global_position.x); var x := atan2(d.x, -d.z) * 70.0
	var b := float(_mat_fundo.get_shader_parameter("base") if _mat_fundo.get_shader_parameter("base") else -13.0); _lua = Vector4((x + Game.jogador.global_position.x * 0.16) / (alto * 2.4) + 0.5, 1.0 - (y - b) / alto, r / prof * 84.0 / alto, 0.0); _mat_fundo.set_shader_parameter("lua", _lua)
var _lua := Vector4(0.62, 0.17, 0.060, 0.0)
## 0 = no escuro, 1 = dentro da luz de uma lanterna.
func luz_em(p: Vector3) -> float: return NightLight.em(p)
func _exit_tree() -> void:
	NightLight.limpa(); RenderingServer.global_shader_parameter_set("noite", 0.0)
	if dados.has("luar"): RenderingServer.global_shader_parameter_set("luz_cor", Vector4(1.12, 0.84, 0.50, 1.0))
	if dados.has("neblina"): FogLight.limpa()

## A neblina branca do capítulo 3, "mundo por pintar" (só em fases com "neblina" no arquivo): 1 = fechada, 0 = nenhuma. Quem abre pedaços dela é FogLight.
var bruma_k := 0.0
var vista := 4.0                                                          # até onde ele enxerga dentro dela, em metros
var _tw_neblina: Tween
func neblina(k: float, seg := 0.0) -> void:
	if not dados.has("neblina"): return
	if _tw_neblina: _tw_neblina.kill()
	if seg <= 0.0: _poe_neblina(k); return
	_tw_neblina = create_tween(); _tw_neblina.tween_method(_poe_neblina, bruma_k, k, seg).set_trans(Tween.TRANS_SINE)
## Um lugar que ele abriu para sempre (uma pegada pintada, um fio amarrado): a neblina recua em `seg` segundos.
func abre_neblina(p: Vector3, raio := 3.4, seg := 0.9) -> void:
	if not dados.has("neblina"): return
	var n := Node3D.new(); add_child(n); n.position = p; n.tree_exiting.connect(func() -> void: FogLight.tira(n))
	if seg <= 0.0: FogLight.abre(n, p, raio); return
	create_tween().tween_method(func(u: float) -> void: FogLight.abre(n, p, raio * u), 0.05, 1.0, seg).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
func _poe_neblina(k: float) -> void: bruma_k = k; FogLight.lugar.x = k; FogLight._manda()

func buraco_em(x: float) -> Array:
	for b in _buracos:
		if x > b[0] and x < b[1]: return b
	return []

func rolo_em(x: float) -> ScrollRoad:
	for r: ScrollRoad in rolos.values(): if r.tem(x): return r
	return null
## O robô pode seguir? Falso na beira de um caminho fechado, e em cima da folha que ainda não chegou.
func rolo_deixa(p: Vector3, s: float) -> bool:
	for r: ScrollRoad in rolos.values():
		var e := r.x0 if s > 0.0 else r.x1; var f := (e - p.x) * s
		if f >= -0.15 and f < 1.3 and not r.pode(s): return false
		if r.que == "sobe" and p.x > r.x0 + 0.3 and p.x < r.x1 - 0.3 and absf(p.x - (r.x0 + r.x1) * 0.5) < 0.6 and not r.pode_sair(s): return false
	return true

func _luz() -> void:
	sol = DirectionalLight3D.new()
	sol.rotation_degrees = Vector3(-47, 36, 0)
	sol.shadow_enabled = true
	sol.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
	sol.directional_shadow_max_distance = 44.0
	sol.shadow_bias = 0.06
	sol.shadow_normal_bias = 1.2
	add_child(sol)

func _chao(nome: String) -> void:
	var m: ShaderMaterial
	if dados.has("deserto"): m = load("res://scripts/world/desert.gd").areia()
	elif dados.has("gelo"): m = Cold.neve()
	else: m = shader("chao"); m.set_shader_parameter("camadas", load("res://assets/environments/camadas.png")); m.set_shader_parameter("faixas", load("res://assets/environments/faixas.webp"))
	var l: Array = []; for i in int(dados.chao): l.append(["%schao_%s_%02d.glb" % [WorldKit.PASTA, nome, i], 0.0])
	if dados.has("chao_de"): for i: float in dados.chao_de.ladrilhos: l.append(["%schao_%s_%02d.glb" % [WorldKit.PASTA, dados.chao_de.fase, int(i)], float(dados.chao_de.dx)])      # um pedaço de outra fase, trazido para cá (a praça da festa no capítulo 9)
	for q: Array in l:
		var n: Node = load(q[0]).instantiate()
		var mi: MeshInstance3D = n.find_children("*", "MeshInstance3D", true, false)[0]
		var novo := MeshInstance3D.new()
		novo.mesh = mi.mesh
		novo.material_override = m
		novo.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(novo); novo.position.x = q[1]
		n.free()

func _portao(g: WallGate) -> void:
	portoes[g.id] = g; lacunas[g.id] = g; add_child(g)
	for k: String in pecas: if k.begins_with("casa_"): g.atras.append_array((pecas[k] as Array).filter(func(q: Node3D) -> bool: return absf(q.position.x - g.position.x) < 8.0))

func _pecas() -> void:
	var halos: Array = []; var halos_rua: Array = []
	for p in dados.pecas:
		if not WorldKit.existe(p[0]): continue
		var mi := WorldKit.peca(p[0], pecas.get(p[0], []).size())
		add_child(mi)
		mi.position = Vector3(p[1], p[2], p[3])
		mi.rotation_degrees.y = p[4]
		mi.scale = Vector3.ONE * p[5]
		if dados.has("gelo") and not p[0].begins_with("ep_eco"): mi.set_surface_override_material(0, WorldKit.nevado(p[0], pecas.get(p[0], []).size(), p[3] < -11.5 and PostFx.celular()))
		elif (dados.has("festa") or PostFx.celular()) and p[3] < -11.5: mi.set_surface_override_material(0, WorldKit.sem_traco(p[0]))      # lá atrás o contorno não se vê, mas custa o dobro
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if p[3] > -13.0 else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		if p[0] in SEM_SOMBRA or p[0] in dados.get("sem_sombra", []) or p[0].begins_with("cs_"): mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		if not pecas.has(p[0]): pecas[p[0]] = []
		pecas[p[0]].append(mi)
		for l in WorldKit.luzes(p[0]):
			(halos if p[0] != "poste" else halos_rua).append([mi.transform * Vector3(l[0], l[1], l[2]), float(l[3]) * p[5]])
	_halos(halos); _hal_rua = _halos(halos_rua)
	for mi: MeshInstance3D in pecas.get("poste", []):
		var b: ShaderMaterial = mi.get_surface_override_material(0); if b == null: b = WorldKit.material()
		if _mat_rua == null: _mat_rua = b.duplicate()
		mi.set_surface_override_material(0, _mat_rua)

func _halos(lista: Array) -> ShaderMaterial:
	if lista.is_empty(): return null
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = QuadMesh.new()
	mm.instance_count = lista.size()
	for i in lista.size():
		mm.set_instance_transform(i, Transform3D(Basis.from_scale(Vector3.ONE * lista[i][1] * 2.0), lista[i][0]))
	var no := MultiMeshInstance3D.new()
	no.multimesh = mm
	no.material_override = shader("halos")
	no.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(no); return no.material_override

func _folhas() -> void:
	_mat_folhas = shader("folhas")
	_mat_folhas.set_shader_parameter("folhas", load(folhas()))
	var r := PackedColorArray()
	for h in RAMPAS: r.append(Color(h))
	_mat_folhas.set_shader_parameter("rampas", r)
	_mat_folhas.set_shader_parameter("sol_dir", sol.global_basis.z)
	var quad := QuadMesh.new()
	var f: Array = dados.folhas
	var i := 0
	while i < f.size():
		var bloco := floorf(f[i][0] / 100.0 / BLOCO)
		var j := i
		while j < f.size() and floorf(f[j][0] / 100.0 / BLOCO) == bloco: j += 1
		var mm := MultiMesh.new()
		mm.transform_format = MultiMesh.TRANSFORM_3D
		mm.use_colors = true
		mm.use_custom_data = true
		mm.mesh = quad
		mm.instance_count = j - i
		for k in range(i, j):
			var v: Array = f[k]
			var ficha := int(v[7]) / 100
			var b: Basis
			if v[6] < -90 * 100: b = Basis(Vector3.UP, v[5] / 100.0) * Basis(Vector3.RIGHT, -PI / 2)
			else: b = Basis(Vector3.UP, v[6] / 100.0) * Basis(Vector3.BACK, v[5] / 100.0)
			b = b * Basis.from_scale(Vector3(v[3] / 100.0, v[4] / 100.0, 1.0))
			var o := Vector3(v[0], v[1], v[2]) / 100.0
			if ficha > 3 and ficha != 10: o += b.y * 0.48                        # capim e moitas nascem do chão
			mm.set_instance_transform(k - i, Transform3D(b, o))
			mm.set_instance_color(k - i, Color(v[10] / 200.0 + 0.5, v[11] / 200.0 + 0.5, v[12] / 200.0 + 0.5, v[13] / 100.0))
			mm.set_instance_custom_data(k - i, Color(ficha / 16.0, v[8] / 1000.0, v[9] / 100.0, v[14] / 100.0))
		var no := MultiMeshInstance3D.new()
		no.multimesh = mm
		no.material_override = _mat_folhas
		no.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(no)
		i = j

## Árvores, moitas e horizontes pintados (tools/arte/recortes.py): cartões que olham para a câmera, agrupados por pintura.
## Cada um: [nome, x, y, z, altura, espelho (1 ou -1), tom, vento, modo], com modo 0 = normal, 1 = horizonte (não gira), 2 = só a sombra.
func _recortes() -> void:
	var lista: Array = dados.get("cartoes", [])
	if lista.is_empty(): return
	var info: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/recortes.json"))
	var grupos := {}
	for c in lista:
		if not info.has(c[0]): continue
		if c[8] == 2: continue                                                                # essa é só sombra
		var k := "%s|%d" % [c[0], floori(c[1] / 60.0)]
		if not grupos.has(k): grupos[k] = []
		grupos[k].append(c)
	var q := QuadMesh.new()
	q.center_offset = Vector3(0, 0.5, 0)
	q.subdivide_depth = 5; q.subdivide_width = 2
	ShadowKit.arvores(self, lista, info, q)
	for k: String in grupos:
		var l: Array = grupos[k]; var nome: String = l[0][0]; var d: Dictionary = info[nome]
		if not _mat_recortes.has(nome):
			var m := shader("recorte")
			m.set_shader_parameter("pintura", load("res://assets/environments/recortes/%s.webp" % nome))
			m.set_shader_parameter("pe", d.pe)
			_mat_recortes[nome] = m
		var mm := MultiMesh.new()
		mm.transform_format = MultiMesh.TRANSFORM_3D
		mm.use_custom_data = true
		mm.mesh = q
		mm.instance_count = l.size()
		for i in l.size():
			var c: Array = l[i]
			mm.set_instance_transform(i, Transform3D(Basis.from_scale(Vector3(c[4] * d.prop * c[5], c[4], 1.0)), Vector3(c[1], c[2], c[3])))
			mm.set_instance_custom_data(i, Color(fposmod(c[1] * 0.37 + c[3] * 0.73, 1.0), c[6], c[7], 1.0 if c[8] == 1 else 0.0))
		var no := MultiMeshInstance3D.new()
		no.multimesh = mm
		no.material_override = _mat_recortes[nome]
		no.extra_cull_margin = 9.0
		no.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF                                   # a sombra delas sai junta: ShadowKit.arvores
		add_child(no)

## Raios de sol: [x, y, z, largura, comprimento, força].
func _raios() -> void:
	var lista: Array = dados.get("raios", [])
	if lista.is_empty(): return
	var q := QuadMesh.new()
	var grupos := {}
	for r in lista:
		var k := floori(r[0] / 40.0)
		if not grupos.has(k): grupos[k] = []
		grupos[k].append(r)
	var m := shader("raio")
	m.render_priority = 2
	for k: int in grupos:
		var l: Array = grupos[k]
		var mm := MultiMesh.new()
		mm.transform_format = MultiMesh.TRANSFORM_3D
		mm.use_custom_data = true
		mm.mesh = q
		mm.instance_count = l.size()
		for i in l.size():
			var r: Array = l[i]
			mm.set_instance_transform(i, Transform3D(Basis.from_scale(Vector3(r[3], r[4], 1.0)), Vector3(r[0], r[1], r[2])))
			mm.set_instance_custom_data(i, Color(fposmod(r[0] * 0.61 + r[2] * 0.37, 1.0), r[5], 0.0, 0.0))
		var no := MultiMeshInstance3D.new()
		no.multimesh = mm
		no.material_override = m
		no.extra_cull_margin = 6.0
		no.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(no)

func _colisores() -> void:
	var c := StaticBody3D.new()
	c.collision_layer = 1
	add_child(c)
	for i in range(1, _perfil.size()):
		var a := _perfil[i - 1]; var b := _perfil[i]
		if b.x - a.x < 0.001: continue
		var trechos: Array = [[a.x, b.x]]
		for bu in _buracos:
			var novo: Array = []
			for t in trechos:
				if bu[0] > t[0] and bu[0] < t[1] or bu[1] > t[0] and bu[1] < t[1] or (t[0] >= bu[0] and t[1] <= bu[1]):
					if t[0] < bu[0]: novo.append([t[0], bu[0]])
					if t[1] > bu[1]: novo.append([bu[1], t[1]])
				else: novo.append(t)
			trechos = novo
		for t in trechos:
			var ya := lerpf(a.y, b.y, (t[0] - a.x) / (b.x - a.x)); var yb := lerpf(a.y, b.y, (t[1] - a.x) / (b.x - a.x))
			var s := ConvexPolygonShape3D.new()
			var pts := PackedVector3Array()
			for z in [-7.0, 7.0]:
				for q in [Vector2(t[0], ya), Vector2(t[1], yb), Vector2(t[0], minf(ya, yb) - 6.0), Vector2(t[1], minf(ya, yb) - 6.0)]: pts.append(Vector3(q.x, q.y, z))
			s.points = pts
			var cs := CollisionShape3D.new()
			cs.shape = s
			c.add_child(cs)
	var degraus: Array = dados.colisores.filter(func(k: Array) -> bool: return dados.colisores.any(func(q: Array) -> bool: return q != k and _degrau(k, q)))      # pontes em arco: viram rampa, senão ele engancha nas quinas
	degraus.sort_custom(func(a: Array, b: Array) -> bool: return a[0] < b[0])
	for i in range(1, degraus.size()):
		var a: Array = degraus[i - 1]; var b: Array = degraus[i]; if not _degrau(a, b): continue
		var xa: float = a[0]; var ya: float = a[1] + a[4] / 2.0; var xb: float = b[0]; var yb: float = b[1] + b[4] / 2.0; var sobe := (yb - ya) / (xb - xa)
		if i == 1 or not _degrau(degraus[i - 2], a): xa -= a[3] / 2.0; ya -= sobe * a[3] / 2.0
		if i == degraus.size() - 1 or not _degrau(b, degraus[i + 1]): xb += b[3] / 2.0; yb += sobe * b[3] / 2.0
		var pts := PackedVector3Array(); for z: float in [a[2] - a[5] / 2.0, a[2] + a[5] / 2.0]: pts.append_array([Vector3(xa, ya, z), Vector3(xb, yb, z), Vector3(xa, minf(ya, yb) - 0.4, z), Vector3(xb, minf(ya, yb) - 0.4, z)])
		var rampa := ConvexPolygonShape3D.new(); rampa.points = pts; var cr := CollisionShape3D.new(); cr.shape = rampa; c.add_child(cr)
	for k in dados.colisores:
		if k in degraus: continue
		var cs := CollisionShape3D.new()
		var s := BoxShape3D.new()
		s.size = Vector3(k[3], k[4], k[5])
		cs.shape = s
		cs.position = Vector3(k[0], k[1], k[2])
		c.add_child(cs)

static func _degrau(a: Array, b: Array) -> bool: return absf(a[0] - b[0]) <= maxf(a[3], b[3]) + 0.05 and absf(a[1] + a[4] / 2.0 - b[1] - b[4] / 2.0) < 0.3 and a[2] == b[2] and a[5] == b[5]

func _agua() -> void:
	for b in _buracos:
		if b[3] != "rio" and b[3] != "canal": continue
		var p := PlaneMesh.new()
		p.size = Vector2(b[1] - b[0] + 5.0, 60)
		p.subdivide_width = 12; p.subdivide_depth = 40
		var mi := MeshInstance3D.new()
		mi.mesh = p
		mi.position = Vector3((b[0] + b[1]) / 2.0, altura(b[0]) - (1.15 if b[3] == "rio" else 0.92), -16)
		var m := shader("rio")
		m.set_shader_parameter("margens", Vector2(b[0] + 0.25, b[1] - 0.25))
		mi.material_override = m
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(mi)

func _longe() -> void:
	if dados.zonas.is_empty(): return
	_fundo = MeshInstance3D.new()
	var q := QuadMesh.new()
	q.size = Vector2(2, 2)
	_fundo.mesh = q
	_fundo.extra_cull_margin = 10000.0
	_fundo.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_mat_fundo = shader("fundo")
	_mat_fundo.render_priority = -100
	_fundo.material_override = _mat_fundo
	add_child(_fundo)
	for i in 3:
		var b := MeshInstance3D.new()
		var qb := QuadMesh.new()
		qb.size = Vector2(130, [7.0, 11.0, 15.0][i])
		b.mesh = qb
		var m := shader("bruma")
		m.set_shader_parameter("semente", i * 0.37)
		m.set_shader_parameter("forca", [0.42, 0.55, 0.70][i])
		b.material_override = m
		b.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(b)
		_bruma.append(b)
	if marcos.has("castelo"):                                                # o destino, sempre à vista na bruma
		_castelo = WorldKit.peca("castelo")
		_castelo.scale = Vector3.ONE * 0.42
		_castelo.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(_castelo)
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_custom_data = true
	var qp := QuadMesh.new()
	qp.size = Vector2(0.15, 0.15)
	mm.mesh = qp
	mm.instance_count = 130
	var g := RandomNumberGenerator.new(); g.seed = 5
	for i in mm.instance_count:
		mm.set_instance_transform(i, Transform3D.IDENTITY)
		mm.set_instance_custom_data(i, Color(g.randf(), g.randf(), g.randf(), g.randf()))
	var no := MultiMeshInstance3D.new()
	no.multimesh = mm
	no.extra_cull_margin = 10000.0
	no.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_mat_petalas = shader("petalas"); _petalas = no
	no.material_override = _mat_petalas
	add_child(no)

func zona_em(x: float) -> int:
	for i in dados.zonas.size():
		if x < dados.zonas[i].x[1]: return i
	return dados.zonas.size() - 1

static func _pintura(nome: String) -> Texture2D:
	var c := "res://assets/environments/fundos/%s.webp" % nome
	return load(c if ResourceLoader.exists(c) else "res://assets/environments/fundos/bg_vila.webp")

## Chamado a cada quadro pela câmera: troca o fundo, a cor do ar e acompanha o olhar.
func acompanha(cam: Camera3D, foco: Vector3, dt: float) -> void:
	if bruma_k > 0.0: FogLight.segue(Game.jogador.global_position if Game.jogador else foco, vista)
	if _fundo == null: return
	var z := zona_em(foco.x)
	if z != zona:
		var nova: Dictionary = dados.zonas[z]
		if zona < 0:
			_mat_fundo.set_shader_parameter("a", _pintura(nova.fundo)); _mat_fundo.set_shader_parameter("b", _pintura(nova.fundo)); _passa = 1.0; _aplica_ar(nova, 1.0)
		elif dados.zonas[zona].fundo != nova.fundo:
			_mat_fundo.set_shader_parameter("a", _pintura(dados.zonas[zona].fundo)); _mat_fundo.set_shader_parameter("b", _pintura(nova.fundo)); _passa = 0.0
		if nova.has("noite"): noite(nova.noite, 0.0 if zona < 0 else 1.4)                       # um porão escuro no meio do dia: a hora é do lugar
		zona = z; if _petalas: _petalas.visible = not nova.get("dentro", false)                  # dentro de casa não caem pétalas
	_passa = minf(_passa + dt / 2.6, 1.0)
	_mat_fundo.set_shader_parameter("passa", _passa)
	_mat_fundo.set_shader_parameter("desliza", Vector2(foco.x, altura(foco.x)))
	_aplica_ar(dados.zonas[z], 1.0 - exp(-dt * 1.4))
	var b := cam.global_basis; var dist := cam.far * 0.93; var alt := tan(deg_to_rad(cam.fov) * 0.5) * dist * 1.25
	_fundo.global_transform = Transform3D(Basis(b.x * alt * 2.4, b.y * alt, b.z), cam.global_position - b.z * dist)
	for i in 3: _bruma[i].global_position = Vector3(foco.x, altura(foco.x) + [1.4, 3.2, 5.0][i], [-12.4, -20.0, -31.0][i])
	if _castelo:
		_castelo.visible = foco.x < 140.0
		_castelo.global_position = Vector3(foco.x + 6.0 + (marcos.castelo.x - foco.x) * 0.135, altura(foco.x) + 6.2, -60.0)
	_mat_petalas.set_shader_parameter("centro", foco + Vector3(0, 3.4, -2.0))

func _aplica_ar(z: Dictionary, k: float) -> void:
	var alvo := {n = Vector4(z.nevoa[0], z.nevoa[1], z.nevoa[2], z.nevoa[3]), s = Vector4(z.sombra[0], z.sombra[1], z.sombra[2], 1), a = Vector4(z.alcance[0], z.alcance[1], z.bruma, z.get("copas", 0.0)), c = Color(z.sol[0], z.sol[1], z.sol[2]), v = Vector2(z.vale[0], z.vale[1]) if z.has("vale") else Vector2(-30.0, 1.0)}
	if _ar.is_empty(): _ar = alvo
	_ar.n = _ar.n.lerp(alvo.n, k); _ar.s = _ar.s.lerp(alvo.s, k); _ar.c = _ar.c.lerp(alvo.c, k); _ar.a = _ar.a.lerp(alvo.a, k); _ar.v = alvo.v
	var n := Color(_ar.n.x, _ar.n.y, _ar.n.z).srgb_to_linear(); var s := Color(_ar.s.x, _ar.s.y, _ar.s.z).srgb_to_linear()
	RenderingServer.global_shader_parameter_set("nevoa", Vector4(n.r, n.g, n.b, _ar.n.w))
	RenderingServer.global_shader_parameter_set("sombra_cor", Vector4(s.r, s.g, s.b, 1))
	RenderingServer.global_shader_parameter_set("nevoa_alc", Vector4(_ar.a.x, _ar.a.y, _ar.v.x, _ar.v.y))
	RenderingServer.global_shader_parameter_set("rendilhado", _ar.a.w)
	for i in 3: _bruma[i].material_override.set_shader_parameter("forca", [0.42, 0.55, 0.70][i] * _ar.a.z)
	sol.light_color = _ar.c
	_mat_folhas.set_shader_parameter("sol_cor", Vector3(_ar.c.r, _ar.c.g, _ar.c.b))
	for m: ShaderMaterial in _mat_recortes.values(): m.set_shader_parameter("sol_cor", Vector3(_ar.c.r, _ar.c.g, _ar.c.b))
