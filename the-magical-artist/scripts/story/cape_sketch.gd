extends StoryScene
## O trigésimo terceiro desenho (capítulo 16): os trinta e dois voltam para as cordas, na varanda, e ela desenha quem ainda não chegou.
## passo: {x, y, cordas: [[x0, x1, y, z]...], antes, meio, depois, fim: falas}
const COR_CAPA := Color("2f8f93")
var _varal: MultiMeshInstance3D

func _cena(p: Dictionary) -> void:
	var o := Vector3(p.x, chao(p.x) + float(p.get("y", 1.75)), -0.7); _pendura(p.cordas); await j.vai_para(Vector3(float(p.x) - 2.6, 0, 0.5), 2.6); j.vira(o + Vector3(0, 1, -3)); cam.cena(o + Vector3(-1.0, 0.6, 9.4), o + Vector3(-0.2, 0.55, -2.0), 2.0, 46.0)
	for i in 8: Sound.toca("papel", -12.0, 0.9 + 0.06 * i); await espera(0.16)
	await falas(p.antes); hud.cala(); var folha := quadro(UiKit.tx("papel_nota.webp"), Vector2(1.9, 2.3)); Game.nivel.add_child(folha); folha.global_position = o; Sound.toca("papel"); await j.vai_para(Vector3(float(p.x) - 1.7, 0, 0.5), 2.6); j.vira(o); cam.cena(o + Vector3(-1.0, 0.0, 5.0), o + Vector3(-0.95, -0.25, 0), 1.0, 38.0); await falas(p.meio); hud.cala()
	# ---- um menino: o que ela já sabe dele sai sozinho, o resto é a mão do jogador
	var des := Node3D.new(); folha.add_child(des); des.position.z = 0.03; var tinta := SketchEnemy.cor_da_tinta(); var linhas: Array = [_oval(0.02, 0.44, 0.17, 0.19), [[-0.02, 0.24], [-0.05, 0.0], [-0.04, -0.20], [-0.09, -0.52], [-0.02, -0.53]], [[0.08, 0.24], [0.11, 0.0], [0.09, -0.20], [0.12, -0.52], [0.20, -0.53]], [[0.10, 0.18], [0.22, 0.06], [0.33, 0.16]], [[0.33, 0.10], [0.36, 0.32]]]
	var capa := _macio([[0.05, 0.25], [-0.16, 0.18], [-0.34, -0.10], [-0.50, -0.42], [-0.26, -0.34], [-0.08, -0.40], [-0.03, -0.12], [0.05, 0.25]]); var cabelo := _macio([[0.19, 0.46], [0.20, 0.66], [0.06, 0.60], [0.02, 0.76], [-0.08, 0.61], [-0.22, 0.66], [-0.17, 0.46], [-0.24, 0.36]])
	for l: Array in linhas: var q := _macio(l); var fita := HammerBeat.fita(q, 0.045, 0.0, 0.0, Color("241a36")); des.add_child(fita); anima(func(u: float) -> void: if is_instance_valid(fita): HammerBeat.refita(fita, q, 0.045, u), 0.0, 1.0, 0.5); Sound.toca("pena", -8.0, 1.1); await espera(0.34)
	var pano := _cheio(capa); des.add_child(pano); pano.position.z = -0.012; visto(pano, 0.0); var f1 := HammerBeat.fita(cabelo, 0.07, 0.0, 0.0, tinta); var f2 := HammerBeat.fita(capa, 0.07, 0.0, 0.0, tinta); des.add_child(f1); des.add_child(f2); var pl := Node3D.new(); Game.nivel.add_child(pl); pl.global_position = o + Vector3(0, 0, 0.12); m.rito.sozinho = Game.auto; m.rito.calado = true
	await m.rito.conduz("", pl, [cabelo, capa], func(u: float) -> void: HammerBeat.refita(f1, cabelo, 0.07, clampf(u * 2.0, 0.0, 1.0)); HammerBeat.refita(f2, capa, 0.07, clampf(u * 2.0 - 1.0, 0.0, 1.0)), 0.7); m.rito.calado = false; HammerBeat.refita(f2, capa, 0.07, 1.0)
	m.rito.guarda(); pl.queue_free(); Sound.toca("completo", -6.0, 0.9); pano.create_tween().tween_property(pano, "material_override:albedo_color:a", 0.9, 1.6); fx.clarao(o + Vector3(-0.2, 0, 0.3), 2.2, 0.8, 0.8, 1.0); j.corpo.base("loco", 0.3); await espera(1.2); cam.cena(o + Vector3(-0.5, 0.05, 3.9), o + Vector3(-0.45, 0.02, 0), 2.4, 38.0); await falas(p.depois); hud.cala()
	cam.cena(o + Vector3(-1.2, 1.2, 11.0), o + Vector3(-0.2, 0.7, -2.0), 2.6, 46.0); await espera(1.4); await falas(p.get("fim", [])); hud.cala()

func _macio(l: Array) -> PackedVector2Array: return preload("res://scripts/story/learn_page.gd")._macio(PackedVector2Array(l.map(func(a: Array) -> Vector2: return Vector2(a[0], a[1]))))
func _oval(x: float, y: float, a: float, b: float) -> Array:
	var l: Array = []; for i in 13: var u := TAU * i / 12.0; l.append([x + a * cos(u), y + b * sin(u)])
	return l
func _cheio(p: PackedVector2Array) -> MeshInstance3D:
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var q := p.slice(0, p.size() - 1); for i in Geometry2D.triangulate_polygon(q): st.add_vertex(Vector3(q[i].x, q[i].y, 0))
	var o := MeshInstance3D.new(); o.mesh = st.commit(); var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; mt.cull_mode = BaseMaterial3D.CULL_DISABLED; mt.albedo_color = COR_CAPA; o.material_override = mt; o.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; return o

## Os trinta e dois, prontos e coloridos, numa chamada de desenho só.
func _pendura(cordas: Array) -> void:
	var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_colors = true; mm.use_custom_data = true; mm.mesh = SketchEnemy.malha(); mm.instance_count = 32; var k := 0
	for c: Array in cordas:
		var n := mini(ceili(32.0 / cordas.size()), 32 - k); var a := Vector3(c[0], chao(c[0]) + float(c[2]), c[3]); var b := Vector3(c[1], chao(c[0]) + float(c[2]), c[3]); var fio := PackedVector2Array()
		for i in 21: var u := i / 20.0; fio.append(Vector2((b.x - a.x) * u, -0.30 * sin(PI * u)))
		var corda := HammerBeat.fita(fio, 0.03, 1.0, 0.0, Color("3a2a22")); Game.nivel.add_child(corda); corda.global_position = a
		for i in n:
			var u := (i + 0.5) / n; var t := Transform3D(Basis(Vector3(0, 0, 1), 0.10 * sin(k * 2.7)).scaled(Vector3.ONE * 0.72), a.lerp(b, u) + Vector3(0, -0.30 * sin(PI * u) - 0.40, 0.03)); mm.set_instance_transform(k, t); mm.set_instance_color(k, Color.WHITE); mm.set_instance_custom_data(k, Color(float(1 + k * 3 % 8), 1.0, 1.0, 0.1 + 0.027 * k)); k += 1
	_varal = MultiMeshInstance3D.new(); _varal.multimesh = mm; _varal.material_override = SketchEnemy.material("gato"); _varal.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _varal.extra_cull_margin = 4.0; Game.nivel.add_child(_varal)
