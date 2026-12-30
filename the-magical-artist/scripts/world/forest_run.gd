class_name ForestRun
extends Node3D
## A pista da corrida (capítulo 6): quase três quilômetros de mata feitos com onze pedaços de chão de 24 m e as mesmas árvores, que mudam de lugar na frente da Onça.
## Tudo nasce no carregamento; correndo, só se trocam posições. Cada trecho vem do capítulo ("pistas"): {id, de, ate, ladrilhos: [nome...], mata: estilo}.

const LADO := 24.0
const JANELA := Vector2(-17.0, 40.0)            # quanto da pista existe em volta dela
const PASSO := 0.5                              # uma tábua de tinta a cada meio metro
const TABUAS := 72
const PONTOS := 26
const BORROES := 6
## Árvores de cada estilo de mata: [pintura, altura mínima, máxima].
const MATAS := {"pinho": [["pinho_a", 8.6, 10.4], ["bordo_a", 9.0, 10.6], ["pinho_a", 9.0, 11.0]], "rosa": [["rosa_a", 8.6, 10.2], ["ouro_a", 9.4, 10.8], ["rosa_a", 9.0, 10.6], ["bambu_a", 7.6, 9.0]], "cedro": [["pinho_a", 9.4, 12.0], ["bordo_a", 9.0, 10.4], ["pinho_a", 10.0, 12.4]], "brasa": [["bordo_a", 9.0, 10.8], ["ouro_a", 9.4, 10.8], ["bordo_a", 9.2, 11.0]]}
const PECAS := {"pula": "raiz_baixa", "pula2": "tronco_caido", "galho": "raiz_baixa", "rocha_a": "rocha_a", "rocha_b": "rocha_b", "cedro": "cedro_b"}
const CABEM := {"pula": 5, "pula2": 5, "galho": 4, "rocha_a": 6, "rocha_b": 5, "cedro": 4}

class Ladrilho:
	var x := 0.0
	var y0 := 0.0
	var y1 := 0.0
	var tipo := ""
	var perfil: Array = []
	var vaos: Array = []
	var coisas: Array = []                      # [tipo, x, ...] já em metros do mundo
	var arvores: Array = []                     # [pintura, Transform3D, sorteio]
	var pecas: Array = []                       # [lote, Transform3D]
	var chao := 0
	var pista := ""

var lista: Array[Ladrilho] = []
var trechos := {}                               # id -> [de, ate]
var montaria: JaguarMount
var fita := {}                                  # o que está sendo pintado: {de, ate, hs, n}
var _malhas: Array[Mesh] = []
var _solos: Array[MeshInstance3D] = []
var _arv := {}                                  # pintura -> MultiMeshInstance3D
var _pec := {}
var _tabuas := MultiMeshInstance3D.new()
var _pontos := MultiMeshInstance3D.new()
var _borroes: Array[Node3D] = []
var _mats_b: Array = []
var _janela := Vector2i(-1, -1)
var _quebrados := {}                            # x dos borrões já cortados
var _t := 0.0
var _esquenta := 12
var _surge := {}                                # x -> 0..1: o borrão que cai do céu na hora

func _init(pistas: Array) -> void:
	name = "pista"; var d: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/pista.json")); set_meta("dados", d); set_meta("pistas", pistas)

func _ready() -> void:
	var mundo := get_parent() as WorldLevel; var d: Dictionary = get_meta("dados"); var info: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/recortes.json")); var chao: Material = null
	for f in mundo.get_children(): if f is MeshInstance3D and f.material_override is ShaderMaterial and (f.material_override as ShaderMaterial).get_shader_parameter("faixas") != null: chao = f.material_override; break
	for i in int(d.n): var n: Node = (load("%schao_pista_%02d.glb" % [WorldKit.PASTA, i]) as PackedScene).instantiate(); _malhas.append((n.find_children("*", "MeshInstance3D", true, false)[0] as MeshInstance3D).mesh); n.free()
	for i in 4: var s := MeshInstance3D.new(); s.material_override = chao; s.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; s.mesh = _malhas[0]; s.visible = false; add_child(s); _solos.append(s)
	var usa := {}
	for p: Dictionary in get_meta("pistas"): _planta(p, mundo, d, info, usa)
	for t: String in usa: _arv[t] = _lote_de_cartoes(t, info[t], int(usa[t]), mundo)
	for k: String in PECAS: _pec[k] = _lote_de_pecas(PECAS[k], CABEM[k])
	_segura()
	_faz_tabuas(); _faz_pontos(); _faz_borroes(); montaria = JaguarMount.new(); add_child(montaria); montaria.corpo.cores(InkEnemy.AMIGO)

## Correndo não se lê nada do disco: o céu de cada trecho, os rostos de quem fala, os desenhos dos botões e os sons ficam na mão.
var _na_mao: Array[Resource] = []
func _segura() -> void:
	for f: String in ["bg_floresta", "bg_vila", "bg_serra"]: _na_mao.append(load("res://assets/environments/fundos/%s.webp" % f))
	for n: String in ["heroi", "heroi_", "menino", "menino_", "tinta", "tinta_", "sombra", "sombra_", "mapeiro", "mapeiro_"]:
		var c := "res://assets/ui/retratos/%s.webp" % n
		if ResourceLoader.exists(c): _na_mao.append(load(c))
	for n: String in ["icones/pulo.png", "icones/espada.png", "icones/esquiva.png", "papel_nota.webp"]:
		var c := "res://assets/ui/" + n
		if ResourceLoader.exists(c): _na_mao.append(load(c))
	for n: String in ["bote", "completo", "em_cheio", "estoura", "galope", "nota", "riso", "rosna", "ruge", "vento", "sombra", "pouso", "ronrona", "pulo"]: Sound._som("sfx/" + n)

func _planta(p: Dictionary, mundo: WorldLevel, d: Dictionary, info: Dictionary, usa: Dictionary) -> void:
	var n: Array = p.ladrilhos; trechos[p.id] = [float(p.de), float(p.ate)]; if absf(float(p.de) + n.size() * LADO - float(p.ate)) > 0.1: push_error("pista %s: %d ladrilhos para %.1f m" % [p.id, n.size(), float(p.ate) - float(p.de)])
	var arv: Array = MATAS[p.get("mata", "pinho")]
	for i in n.size():
		var q := Ladrilho.new(); var t: Dictionary = d.tipos[n[i]]; q.x = float(p.de) + i * LADO; q.y0 = mundo.terreno(q.x + 0.001); q.y1 = mundo.terreno(q.x + LADO - 0.001); q.tipo = n[i]; q.perfil = t.perfil; q.chao = int(t.chao); q.pista = p.id
		for v: Array in t.vaos: q.vaos.append(Vector2(q.x + float(v[0]), q.x + float(v[1])))
		for c: Array in t.coisas:
			var k := c.duplicate(); k[1] = q.x + float(c[1]); if c[0] in ["fita", "vaga"]: k[2] = q.x + float(c[2])
			q.coisas.append(k)
		_enfeita(q, i, arv, p.get("mata", "pinho"), info); lista.append(q)
		var conta := {}; for a: Array in q.arvores: conta[a[0]] = int(conta.get(a[0], 0)) + 1
		for k: String in conta: usa[k] = maxi(int(usa.get(k, 0)), int(conta[k]) * 4)

## A mata de um ladrilho: três filas de árvores ao fundo, moitas perto do caminho e na frente, sem plantar nada em cima de um vão.
func _enfeita(q: Ladrilho, i: int, arv: Array, mata: String, info: Dictionary) -> void:
	var g := RandomNumberGenerator.new(); g.seed = 911 + i * 37 + int(q.x); var u := 0.0; var vazio := q.tipo in ["nada"]
	var poe := func(t: String, x: float, z: float, h: float, tom: float) -> void:
		if z > -26.0 and _no_vao(q, x, 1.3 if z > -10.0 else 0.3) or vazio: return
		var s: Dictionary = info[t]; var e := 1.0 if g.randf() < 0.5 else -1.0; q.arvores.append([t, Transform3D(Basis.from_scale(Vector3(h * float(s.prop) * e, h, 1.0)), Vector3(q.x + x, _solo(q, x, z) - float(s.get("afunda", 0.03)) * h, z)), Color(fposmod(x * 0.37 + z * 0.73, 1.0), tom, 0.55, 0.0)])
	u = g.randf_range(0.5, 2.5)
	while u < LADO: var a: Array = arv[g.randi() % arv.size()]; poe.call(a[0], u, g.randf_range(-9.4, -6.6), g.randf_range(a[1], a[2]), g.randf_range(0.40, 0.60)); u += g.randf_range(5.0, 7.6)
	u = g.randf_range(0.0, 3.0)
	while u < LADO: var a: Array = arv[g.randi() % arv.size()]; poe.call(a[0], u, g.randf_range(-19.0, -14.0), g.randf_range(a[1], a[2]) * 1.15, g.randf_range(0.42, 0.62)); u += g.randf_range(5.0, 8.0)
	u = g.randf_range(0.0, 4.0)
	while u < LADO: var a: Array = arv[g.randi() % arv.size()]; poe.call(a[0], u, g.randf_range(-30.0, -25.0), g.randf_range(a[1], a[2]) * 1.35, g.randf_range(0.45, 0.62)); u += g.randf_range(6.5, 9.0)
	for k in 6: poe.call(["mato_a", "mato_b", "flor_a" if mata != "cedro" else "mato_b", "flor_b" if mata == "rosa" else "mato_a"][k % 4], g.randf_range(0.0, LADO), g.randf_range(-5.2, -2.9), g.randf_range(0.8, 1.4), g.randf_range(0.40, 0.58))
	for k in 2: poe.call("mato_a", g.randf_range(0.0, LADO), g.randf_range(5.0, 5.8), g.randf_range(0.7, 1.05), g.randf_range(0.28, 0.42))
	if vazio: return
	for k in 2:
		var x := g.randf_range(2.0, LADO - 2.0); var z := g.randf_range(-5.8, -4.2) if k == 0 else 4.4
		if not _no_vao(q, x, 1.6): q.pecas.append(["rocha_a" if g.randf() < 0.6 else "rocha_b", Transform3D(Basis(Vector3.UP, g.randf() * TAU).scaled(Vector3.ONE * (g.randf_range(0.8, 1.1) if k == 0 else 0.42)), Vector3(q.x + x, _solo(q, x, z), z))])
	if mata == "cedro": var x := g.randf_range(3.0, LADO - 3.0); if not _no_vao(q, x, 2.4): q.pecas.append(["cedro", Transform3D(Basis(Vector3.UP, g.randf() * TAU), Vector3(q.x + x, _solo(q, x, -6.4) - 0.1, -6.4))])
	for c: Array in q.coisas:
		var x := float(c[1]); var u_ := x - q.x
		if c[0] == "pula": q.pecas.append(["pula" if i % 2 == 0 else "pula2", Transform3D(Basis(Vector3.UP, 0.12 if i % 2 == 0 else 1.30).scaled(Vector3.ONE * (1.15 if i % 2 == 0 else 0.78)), Vector3(x, _solo(q, u_, 0.0), 0.0 if i % 2 == 0 else -0.3))])
		elif c[0] == "galho": q.pecas.append(["galho", Transform3D(Basis(Vector3.UP, 0.25) * Basis(Vector3.RIGHT, -0.10), Vector3(x, _solo(q, u_, 0.0) + 2.72, 0.0))])

func _no_vao(q: Ladrilho, u: float, folga: float) -> bool:
	for v: Vector2 in q.vaos: if q.x + u > v.x - folga and q.x + u < v.y + folga: return true
	return false

static func _corte(z: float) -> float: return 1.5 * (1.0 - smoothstep(-13.0, -4.4, z)) + 2.0 * (1.0 - smoothstep(-40.0, -14.0, z)) - 0.4 * smoothstep(5.0, 10.0, z)
func _solo(q: Ladrilho, u: float, z: float) -> float: return lerpf(q.y0, q.y1, u / LADO) + _corte(z) + _alto(q, u) * (1.0 - smoothstep(3.3, 6.4, absf(z)))
static func _alto(q: Ladrilho, u: float) -> float:
	for i in range(1, q.perfil.size()): if u <= float(q.perfil[i][0]): var a: Array = q.perfil[i - 1]; var b: Array = q.perfil[i]; return float(b[1]) if float(b[0]) - float(a[0]) < 0.001 else lerpf(a[1], b[1], (u - float(a[0])) / (float(b[0]) - float(a[0])))
	return 0.0

# ---------------------------------------------------------------- lotes
func _lote_de_cartoes(t: String, s: Dictionary, n: int, mundo: WorldLevel) -> MultiMeshInstance3D:
	if not mundo._mat_recortes.has(t): var m := WorldLevel.shader("recorte"); m.set_shader_parameter("pintura", load("res://assets/environments/recortes/%s.webp" % t)); m.set_shader_parameter("pe", s.pe); mundo._mat_recortes[t] = m
	var q := QuadMesh.new(); q.center_offset = Vector3(0, 0.5, 0); q.subdivide_depth = 5; q.subdivide_width = 2; var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_custom_data = true; mm.mesh = q; return _no(mm, n, mundo._mat_recortes[t])

func _no(mm: MultiMesh, n: int, mat: Material) -> MultiMeshInstance3D:
	mm.instance_count = n; mm.visible_instance_count = 0; var no := MultiMeshInstance3D.new(); no.multimesh = mm; if mat: no.material_override = mat
	no.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; no.custom_aabb = AABB(Vector3(-200, -80, -80), Vector3(3600, 200, 160)); add_child(no); return no

func _lote_de_pecas(peca: String, n: int) -> MultiMeshInstance3D: var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.mesh = WorldKit.malha(peca); return _no(mm, n, WorldKit.pintado(peca))

func _faz_tabuas() -> void:
	var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.mesh = WorldKit.malha("tabua"); var a := _no(mm, TABUAS, WorldKit.tinta_viva()); remove_child(a); a.queue_free(); _tabuas = a.duplicate(); _tabuas.multimesh = mm; add_child(_tabuas)

func _faz_pontos() -> void:
	var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_colors = true; mm.use_custom_data = true; mm.mesh = QuadMesh.new(); _pontos = _no(mm, PONTOS, UiKit.shader("ui_gota"))
	for i in PONTOS: mm.set_instance_color(i, Color("8fe6ff") if i > 0 else Color("ffd45e")); mm.set_instance_custom_data(i, Color(float(i) / PONTOS, 0.0, 0.0, 0.0))

## O borrão é uma mancha viva parada no meio do caminho: só o corpo dela, sem cérebro.
func _faz_borroes() -> void:
	for i in BORROES:
		var n: Node3D = (load("res://assets/creatures/mancha_viva.glb") as PackedScene).instantiate(); add_child(n); n.scale = Vector3.ONE * 1.25; n.visible = false; _borroes.append(n); var ap := n.find_children("*", "AnimationPlayer", true, false)
		if not ap.is_empty(): var l: PackedStringArray = (ap[0] as AnimationPlayer).get_animation_list(); if not l.is_empty(): (ap[0] as AnimationPlayer).get_animation(l[0]).loop_mode = Animation.LOOP_LINEAR; (ap[0] as AnimationPlayer).play(l[0]); (ap[0] as AnimationPlayer).seek(i * 0.21)
		for m in InkMaterials.malhas(n): var mt := InkMaterials.vivo(load("res://assets/creatures/mancha_viva_cor.png"), 2.4); m.set_surface_override_material(0, mt); m.extra_cull_margin = 2.0; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; for k: String in InkEnemy.HOSTIL: InkMaterials.ajusta(mt, k, InkEnemy.HOSTIL[k])

# ---------------------------------------------------------------- onde se pisa
func em(x: float) -> float:
	if not fita.is_empty() and x >= float(fita.de) and x <= float(fita.de) + int(fita.n) * PASSO: return altura_da_fita(x)
	return chao(x)

func altura_da_fita(x: float) -> float: var hs: PackedFloat32Array = fita.hs; var u := clampf((x - float(fita.de)) / PASSO, 0.0, hs.size() - 1.001); var i := int(u); return lerpf(hs[i], hs[i + 1], u - i)
func ladrilho(x: float) -> Ladrilho:
	for q in lista: if x >= q.x and x < q.x + LADO: return q
	return null
func chao(x: float) -> float: var q := ladrilho(x); return lerpf(q.y0, q.y1, (x - q.x) / LADO) + _alto(q, x - q.x) if q else (get_parent() as WorldLevel).terreno(x)
func tem(x: float) -> bool: return ladrilho(x) != null
func vazio(x: float) -> bool: var q := ladrilho(x); return q != null and _no_vao(q, x - q.x, 0.0)
func coisas(de: float, ate: float) -> Array:
	var l: Array = []
	for q in lista: if q.x + LADO > de and q.x < ate: for c: Array in q.coisas: if float(c[1]) >= de and float(c[1]) < ate: l.append(c)
	return l

# ---------------------------------------------------------------- a fita de tinta
## Começa um traço: `hs` são as alturas a cada meio metro. Nada aparece até `mostra`.
func comeca_fita(de: float, hs: PackedFloat32Array) -> void: fita = {"de": de, "hs": hs, "n": 0, "ate": de + (hs.size() - 1) * PASSO}; _tabuas.multimesh.visible_instance_count = 0
func mostra(n: int) -> void: fita.n = clampi(n, 0, (fita.hs as PackedFloat32Array).size() - 1); _poe_fita()
func apaga_fita() -> void: fita = {}; _tabuas.multimesh.visible_instance_count = 0; pontilha([])

func _poe_fita() -> void:
	var mm := _tabuas.multimesh; var n: int = fita.n; var ini := maxi(n - TABUAS, 0); mm.visible_instance_count = n - ini
	for i in range(ini, n): var x := float(fita.de) + (i + 0.5) * PASSO; var g := atan2(altura_da_fita(x + 0.25) - altura_da_fita(x - 0.25), 0.5); var novo := minf((n - i) * 0.34, 1.0); mm.set_instance_transform(i - ini, Transform3D(Basis(Vector3.BACK, g).scaled(Vector3(1.05, 1.0, 0.72 * novo)), Vector3(x, altura_da_fita(x), 0.0)))

## As gotinhas que mostram por onde passar o pincel. A primeira é dourada: é ali que ele está.
func pontilha(l: Array) -> void:
	var mm := _pontos.multimesh; mm.visible_instance_count = mini(l.size(), PONTOS)
	for i in mini(l.size(), PONTOS): mm.set_instance_transform(i, Transform3D(Basis.from_scale(Vector3.ONE * (0.62 + 0.14 * sin(_t * 9.0) if i == 0 else 0.26)), l[i]))

# ---------------------------------------------------------------- os borrões
func quebra(x: float) -> void: _quebrados[x] = true; _poe_borroes()
func refaz() -> void: _quebrados.clear(); _surge.clear(); _janela = Vector2i(-1, -1)
func _poe_borroes() -> void:
	var k := 0
	for i in range(_janela.x, _janela.y + 1):
		if i < 0: continue
		for c: Array in lista[i].coisas:
			if c[0] not in ["borrao", "bolha"] or _quebrados.has(float(c[1])) or k >= BORROES: continue
			var n := _borroes[k]; var x := float(c[1]); n.visible = true; n.position = Vector3(x, chao(x) + (float(c[2]) - 0.35 if c[0] == "bolha" else 0.0), 0.0); n.rotation.y = -1.2; k += 1
	for i in range(k, BORROES): _borroes[i].visible = false

# ---------------------------------------------------------------- a janela que anda
func _process(dt: float) -> void:
	_t += dt; var c := Game.cam; if c == null or lista.is_empty(): return
	if _esquenta > 0: _aquece(c); return
	var x := c.foco.x; var a := -1; var b := -2
	for i in lista.size():
		if lista[i].x + LADO < x + JANELA.x or lista[i].x > x + JANELA.y: continue
		if a < 0: a = i
		b = i
	b = mini(b, a + 3); if Vector2i(a, b) != _janela: _janela = Vector2i(a, b); _arruma()

## Nos primeiros quadros, com a tela ainda coberta, uma de cada coisa é desenhada debaixo do chão: o aparelho prepara tudo antes da corrida.
func _aquece(c: CameraRig) -> void:
	_esquenta -= 1; var p := c.foco + Vector3(0, -1.6, -1.0); var t := Transform3D(Basis.from_scale(Vector3.ONE * 0.05), p)
	for m: MultiMeshInstance3D in _arv.values() + _pec.values() + [_tabuas, _pontos]: m.multimesh.visible_instance_count = 1 if _esquenta > 0 else 0; m.multimesh.set_instance_transform(0, t)
	for n in _borroes: n.visible = _esquenta > 0; n.position = p
	montaria.global_position = p + Vector3(0, -2.0, 0); montaria.visible = _esquenta > 0

func _arruma() -> void:
	var n := {}; for s in _solos: s.visible = false
	for i in range(_janela.x, _janela.y + 1):
		if i < 0: continue
		var q := lista[i]; var s := _solos[i % 4]; s.visible = true; s.mesh = _malhas[q.chao]; s.transform = Transform3D(Basis(Vector3(1.0, (q.y1 - q.y0) / LADO, 0.0), Vector3.UP, Vector3.BACK), Vector3(q.x, q.y0, 0.0)) * Transform3D(Basis.IDENTITY, Vector3(-q.chao * LADO, 0, 0))
		for a: Array in q.arvores: _soma(n, _arv[a[0]], a[0], a[1], a[2])
		for p: Array in q.pecas: _soma(n, _pec[p[0]], p[0], p[1], null)
	for k: String in _arv: (_arv[k] as MultiMeshInstance3D).multimesh.visible_instance_count = int(n.get(k, 0)); (_arv[k] as MultiMeshInstance3D).visible = n.has(k)
	for k: String in _pec: (_pec[k] as MultiMeshInstance3D).multimesh.visible_instance_count = int(n.get(k, 0)); (_pec[k] as MultiMeshInstance3D).visible = n.has(k)
	_poe_borroes()

func _soma(n: Dictionary, no: MultiMeshInstance3D, k: String, t: Transform3D, dado: Variant) -> void:
	var i := int(n.get(k, 0)); var mm := no.multimesh; if i >= mm.instance_count: return
	mm.set_instance_transform(i, t); if dado != null: mm.set_instance_custom_data(i, dado)
	n[k] = i + 1
