class_name InkFx
extends Node3D
## Respingos, clarões, ondas no chão e tinta que volta para o livro. Tudo em lotes pequenos, reaproveitados.

const AZUL := [Color("0a0f2e"), Color("3f8cff")]
const CLARO := [Color("2f86c8"), Color("a5e6ff")]        # a tinta da mãe do Sakray: a mesma água com menos azul
const SOMBRA := [Color("14071f"), Color("b43cff")]
const BRANCO := [Color("dfeaff"), Color("8fc4ff")]
## Numa luta são dezenas de respingos, clarões e ondas ao mesmo tempo. Cada tipo é um lote só, com o relógio no sombreador: uma chamada de desenho por tipo.
const GOTAS := 780
const CLAROES := 48
const ONDAS := 24
var _agora := 0.0
var _gotas: MultiMeshInstance3D                # respingos: `_vez` anda em roda, as mais velhas dão lugar às novas
var _vez := 0
var _ate := 0.0                                # quando a última gota some
var _luzes: MultiMeshInstance3D
var _vez_luz := 0
var _ate_luz := 0.0
var _aneis: MultiMeshInstance3D
var _ondas: Array = []                         # {t, dur, g}
var _fitas: Array = []

func _lote(nome: String, malha: Mesh, n: int, cores := false) -> MultiMeshInstance3D:
	var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_colors = cores; mm.use_custom_data = nome != "clarao_lote"; mm.mesh = malha; mm.instance_count = n; mm.visible_instance_count = 0
	var no := MultiMeshInstance3D.new(); no.multimesh = mm; no.material_override = WorldLevel.shader(nome); no.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; no.top_level = true; no.custom_aabb = AABB(Vector3.ONE * -4000.0, Vector3.ONE * 8000.0); add_child(no); no.global_transform = Transform3D.IDENTITY; return no

static func _linear(c: Color) -> Vector3: var l := c.srgb_to_linear(); return Vector3(l.r, l.g, l.b)

func respingo(p: Vector3, dir := Vector3.UP, forca := 5.0, n := 16, cores: Array = AZUL, tam := 0.10, dur := 0.6, abre := 0.75) -> void:
	if Game.quem == "mae" and cores == AZUL: cores = CLARO
	if _gotas == null: _gotas = _lote("respingo", QuadMesh.new(), GOTAS)
	var mm := _gotas.multimesh; n = clampi(n, 1, 26); dir = dir.normalized(); if _vez + n > GOTAS: _vez = 0
	var miolo: Color = (cores[0] as Color).srgb_to_linear(); var beira := _linear(cores[1])
	for i in range(_vez, _vez + n):
		var a := randf() * TAU; var c := randf_range(-1.0, 1.0); var r := sqrt(1.0 - c * c); var k := randf(); var w := randf()
		var v := (dir * (1.0 - abre) + Vector3(cos(a) * r, c, sin(a) * r) * abre + Vector3(0, 0.25, 0)).normalized() * forca * (0.35 + 0.9 * k)
		mm.set_instance_transform(i, Transform3D(v, Vector3(tam * 0.72 * (0.35 + 1.1 * w * w), dur * (0.55 + 0.45 * w), _agora), beira, p)); mm.set_instance_custom_data(i, Color(miolo.r, miolo.g, miolo.b, k))
	_vez += n; _ate = maxf(_ate, _agora + dur); mm.visible_instance_count = maxi(mm.visible_instance_count, _vez); _gotas.visible = true; _gotas.material_override.set_shader_parameter("agora", _agora)

## Estrela de luz no ponto do impacto.
func clarao(p: Vector3, tam := 1.4, seg := 0.16, forca := 1.0, raios := 1.0) -> void:
	if _luzes == null: _luzes = _lote("clarao_lote", QuadMesh.new(), CLAROES)
	var mm := _luzes.multimesh; if _vez_luz >= CLAROES: _vez_luz = 0
	mm.set_instance_transform(_vez_luz, Transform3D(Vector3(tam, seg, _agora), Vector3(forca, raios, 0), Vector3.ZERO, p)); _vez_luz += 1
	_ate_luz = maxf(_ate_luz, _agora + seg); mm.visible_instance_count = maxi(mm.visible_instance_count, _vez_luz); _luzes.visible = true; _luzes.material_override.set_shader_parameter("agora", _agora)

func onda(p: Vector3, raio := 2.0, cor := Color("4a90ff"), dur := 0.55, grosso := 0.22) -> void:
	if _aneis == null: var q := PlaneMesh.new(); q.size = Vector2.ONE; _aneis = _lote("anel", q, ONDAS, true)
	if _ondas.size() >= ONDAS: _tira_onda(0)
	var mm := _aneis.multimesh; var i := _ondas.size(); var c := _linear(cor); var tam := raio * 2.2; _ondas.append({"t": 0.0, "dur": dur, "g": grosso})
	mm.set_instance_transform(i, Transform3D(Basis(Vector3.UP, randf() * TAU).scaled(Vector3(tam, 1, tam)), p + Vector3(0, 0.03, 0))); mm.set_instance_custom_data(i, Color(c.x, c.y, c.z)); mm.set_instance_color(i, Color(0, grosso, 0)); mm.visible_instance_count = i + 1; _aneis.visible = true

func _tira_onda(i: int) -> void:
	var mm := _aneis.multimesh; var u := _ondas.size() - 1; mm.set_instance_transform(i, mm.get_instance_transform(u)); mm.set_instance_custom_data(i, mm.get_instance_custom_data(u)); mm.set_instance_color(i, mm.get_instance_color(u)); _ondas[i] = _ondas[u]; _ondas.pop_back(); mm.visible_instance_count = u; _aneis.visible = u > 0

## As manchas no chão ficam 4 segundos, uma por golpe: numa luta são dezenas, por isso saem todas num lote só.
const MANCHAS := 48
var _manchas: Array = []                       # {t, dur, cor}
var _chao: MultiMeshInstance3D
func mancha(p: Vector3, tam := 1.4, cores: Array = AZUL, dur := 4.0) -> void:
	if _chao == null:
		var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_colors = true; mm.use_custom_data = true; var q := PlaneMesh.new(); q.size = Vector2.ONE; mm.mesh = q; mm.instance_count = MANCHAS; mm.visible_instance_count = 0
		_chao = MultiMeshInstance3D.new(); _chao.multimesh = mm; var s := WorldLevel.shader("mancha_chao"); s.set_shader_parameter("folhas", load("res://assets/environments/folhas.png")); _chao.material_override = s; _chao.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _chao.top_level = true; add_child(_chao)
	var mm := _chao.multimesh; if _manchas.size() >= MANCHAS: _tira_mancha(0)
	var i := _manchas.size(); var n: Color = cores[0]; var b: Color = cores[1]; _manchas.append({"t": 0.0, "dur": dur, "cor": b})
	mm.set_instance_transform(i, Transform3D(Basis(Vector3.UP, randf() * TAU).scaled(Vector3(tam, 1, tam)), p + Vector3(0, 0.03, 0))); mm.set_instance_custom_data(i, Color(n.r, n.g, n.b, [12, 13, 15].pick_random())); mm.set_instance_color(i, Color(b.r, b.g, b.b, 0.0)); mm.visible_instance_count = i + 1
	_chao.global_transform = Transform3D.IDENTITY; _chao.custom_aabb = AABB(p - Vector3.ONE * 60.0, Vector3.ONE * 120.0)

func _tira_mancha(i: int) -> void:
	var mm := _chao.multimesh; var u := _manchas.size() - 1; mm.set_instance_transform(i, mm.get_instance_transform(u)); mm.set_instance_custom_data(i, mm.get_instance_custom_data(u)); mm.set_instance_color(i, mm.get_instance_color(u)); _manchas[i] = _manchas[u]; _manchas.pop_back(); mm.visible_instance_count = u

## Fitas de tinta que saem de um ponto e voam até outro (o livro, a pena, uma pessoa apagada).
func flui(de: Vector3, ate: Callable, n := 4, seg := 0.7, estilo := "tinta", larg := 0.10, espalha := 0.9) -> void:
	var dona := InkTrail.new().estilo(estilo); var turma := {"resta": n, "nos": []}
	for i in n:
		var f := dona if i == n - 1 else InkTrail.new().estilo(estilo); f.vida = 0.34; f.max_pontos = 40; f.calada = f != dona; add_child(f); turma.nos.append(f); if f != dona: dona.irmas.append(f)
		var a := TAU * i / n + randf(); _fitas.append({"no": f, "de": de + Vector3(randf_range(-.25, .25), randf_range(-.2, .3), randf_range(-.15, .15)), "ate": ate, "t": -0.05 * i, "dur": seg * randf_range(0.85, 1.15), "turma": turma, "c": Vector3(cos(a), 0.8 + sin(a), sin(a) * 0.5) * espalha, "l": larg})

func _process(dt: float) -> void:
	_agora += dt
	if _gotas and _gotas.visible:
		if _agora >= _ate: _gotas.visible = false; _gotas.multimesh.visible_instance_count = 0; _vez = 0
		else: _gotas.material_override.set_shader_parameter("agora", _agora)
	if _luzes and _luzes.visible:
		if _agora >= _ate_luz: _luzes.visible = false; _luzes.multimesh.visible_instance_count = 0; _vez_luz = 0
		else: _luzes.material_override.set_shader_parameter("agora", _agora)
	for i in range(_ondas.size() - 1, -1, -1):
		var d: Dictionary = _ondas[i]; d.t += dt; _aneis.multimesh.set_instance_color(i, Color(clampf(d.t / d.dur, 0, 1), d.g, 0))
		if d.t >= d.dur: _tira_onda(i)
	for i in range(_manchas.size() - 1, -1, -1):
		var d: Dictionary = _manchas[i]; d.t += dt; var b: Color = d.cor; _chao.multimesh.set_instance_color(i, Color(b.r, b.g, b.b, minf(d.t / d.dur, 1.0)))
		if d.t >= d.dur: _tira_mancha(i)
	for i in range(_fitas.size() - 1, -1, -1):
		var d: Dictionary = _fitas[i]; d.t += dt; var u: float = d.t / d.dur
		if u < 0.0: continue
		if u <= 1.0:
			var fim: Vector3 = d.ate.call(); var meio: Vector3 = (d.de as Vector3).lerp(fim, 0.35) + (d.c as Vector3); var e := u * u * (3.0 - 2.0 * u)
			d.no.ponto((d.de as Vector3).lerp(meio, e).lerp(meio.lerp(fim, e), e), float(d.l) * sin(PI * clampf(u * 0.9 + 0.08, 0, 1)), 1.0)
		elif u > 1.0 + 0.45 / float(d.dur):
			_fitas.remove_at(i); d.no.limpa(); d.turma.resta -= 1
			if d.turma.resta <= 0: for f: InkTrail in d.turma.nos: f.queue_free()
