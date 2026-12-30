class_name InkFx
extends Node3D
## Respingos, clarões, ondas no chão e tinta que volta para o livro. Tudo em lotes pequenos, reaproveitados.

const AZUL := [Color("0a0f2e"), Color("3f8cff")]
const SOMBRA := [Color("14071f"), Color("b43cff")]
const BRANCO := [Color("dfeaff"), Color("8fc4ff")]
var _livres: Array[MultiMeshInstance3D] = []
var _vivos: Array = []                         # {no, t, dur}
var _claroes: Array = []
var _planos: Array = []
var _fitas: Array = []

func _novo_lote() -> MultiMeshInstance3D:
	var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_custom_data = true; mm.mesh = QuadMesh.new(); mm.instance_count = 26
	for i in 26: mm.set_instance_transform(i, Transform3D.IDENTITY); mm.set_instance_custom_data(i, Color(randf(), randf(), randf(), randf()))
	var n := MultiMeshInstance3D.new(); n.multimesh = mm; n.material_override = WorldLevel.shader("respingo"); n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; n.extra_cull_margin = 6.0; add_child(n)
	return n

func respingo(p: Vector3, dir := Vector3.UP, forca := 5.0, n := 16, cores: Array = AZUL, tam := 0.10, dur := 0.6, abre := 0.75) -> void:
	var no: MultiMeshInstance3D = _livres.pop_back() if not _livres.is_empty() else _novo_lote()
	no.visible = true; no.global_position = p; no.multimesh.visible_instance_count = clampi(n, 1, 26)
	var m := no.material_override as ShaderMaterial
	for k: Array in [["dir", dir.normalized()], ["forca", forca], ["tam", tam], ["dur", dur], ["t", 0.0], ["abre", abre], ["nucleo", cores[0]], ["borda", cores[1]]]: m.set_shader_parameter(k[0], k[1] if k[0] != "tam" else float(k[1]) * 0.72)
	_vivos.append({"no": no, "t": 0.0, "dur": dur})

## Estrela de luz no ponto do impacto.
func clarao(p: Vector3, tam := 1.4, seg := 0.16, forca := 1.0, raios := 1.0) -> void:
	var m := MeshInstance3D.new(); m.mesh = QuadMesh.new(); m.material_override = WorldLevel.shader("clarao"); m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(m)
	m.global_position = p; m.scale = Vector3.ONE * tam; m.material_override.set_shader_parameter("raios", raios); m.material_override.set_shader_parameter("forca", forca)
	_claroes.append({"no": m, "t": 0.0, "dur": seg, "f": forca, "tam": tam})

func _plano(nome: String, p: Vector3, tam: float, dur: float) -> ShaderMaterial:
	var m := MeshInstance3D.new(); var q := PlaneMesh.new(); q.size = Vector2.ONE; m.mesh = q; var s := WorldLevel.shader(nome); m.material_override = s; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(m)
	m.global_position = p + Vector3(0, 0.03, 0); m.scale = Vector3(tam, 1, tam); m.rotation.y = randf() * TAU
	_planos.append({"no": m, "t": 0.0, "dur": dur})
	return s

func onda(p: Vector3, raio := 2.0, cor := Color("4a90ff"), dur := 0.55, grosso := 0.22) -> void:
	var s := _plano("anel", p, raio * 2.2, dur); s.set_shader_parameter("cor", cor); s.set_shader_parameter("grosso", grosso)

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
	for i in n:
		var f := InkTrail.new().estilo(estilo); f.vida = 0.34; f.max_pontos = 40; add_child(f)
		var a := TAU * i / n + randf(); _fitas.append({"no": f, "de": de + Vector3(randf_range(-.25, .25), randf_range(-.2, .3), randf_range(-.15, .15)), "ate": ate, "t": -0.05 * i, "dur": seg * randf_range(0.85, 1.15), "c": Vector3(cos(a), 0.8 + sin(a), sin(a) * 0.5) * espalha, "l": larg})

func _process(dt: float) -> void:
	for i in range(_vivos.size() - 1, -1, -1):
		var d: Dictionary = _vivos[i]; d.t += dt; (d.no as MultiMeshInstance3D).material_override.set_shader_parameter("t", d.t)
		if d.t >= d.dur: d.no.visible = false; _livres.append(d.no); _vivos.remove_at(i)
	for i in range(_claroes.size() - 1, -1, -1):
		var d: Dictionary = _claroes[i]; d.t += dt; var u: float = clampf(d.t / d.dur, 0, 1); d.no.scale = Vector3.ONE * d.tam * (0.7 + 0.5 * u); d.no.material_override.set_shader_parameter("forca", d.f * (1.0 - u) * (1.0 - u))
		if u >= 1.0: d.no.queue_free(); _claroes.remove_at(i)
	for i in range(_planos.size() - 1, -1, -1):
		var d: Dictionary = _planos[i]; d.t += dt; d.no.material_override.set_shader_parameter("t", clampf(d.t / d.dur, 0, 1))
		if d.t >= d.dur: d.no.queue_free(); _planos.remove_at(i)
	for i in range(_manchas.size() - 1, -1, -1):
		var d: Dictionary = _manchas[i]; d.t += dt; var b: Color = d.cor; _chao.multimesh.set_instance_color(i, Color(b.r, b.g, b.b, minf(d.t / d.dur, 1.0)))
		if d.t >= d.dur: _tira_mancha(i)
	for i in range(_fitas.size() - 1, -1, -1):
		var d: Dictionary = _fitas[i]; d.t += dt; var u: float = d.t / d.dur
		if u < 0.0: continue
		if u <= 1.0:
			var fim: Vector3 = d.ate.call(); var meio: Vector3 = (d.de as Vector3).lerp(fim, 0.35) + (d.c as Vector3); var e := u * u * (3.0 - 2.0 * u)
			d.no.ponto((d.de as Vector3).lerp(meio, e).lerp(meio.lerp(fim, e), e), float(d.l) * sin(PI * clampf(u * 0.9 + 0.08, 0, 1)), 1.0)
		elif u > 1.0 + 0.45 / float(d.dur): d.no.queue_free(); _fitas.remove_at(i)
