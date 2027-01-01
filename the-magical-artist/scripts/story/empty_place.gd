extends StoryScene
## O lugar vazio na roda (capítulo 23): a dançarina volta para onde estava quando a cidade parou, ele pinta a roda no chão, e a dança dá uma volta inteira. Depois, três batidas de cinzel lá do castelo, e tudo para outra vez. Menos ela.
## passo: {quem, x, antes, lugar: falas, dança: [[segundo, quem, texto]...], bate: [[quem, texto] por batida], depois: falas, castelo: falas}
const R := Vector2(3.5, 1.85)
const VOLTA := 9.0
func _cena(p: Dictionary) -> void:
	hud.cala(); var v: Villager = m.gente[p.quem]; var o := Vector3(p.x, chao(p.x) + 0.03, -3.4); var l: Array = MomentStage.cenas.roda.gente; v.segue(0.0); cam.cena(o + Vector3(-0.5, 2.6, 10.6), o + Vector3(-0.5, 0.75, 0.6), 1.4, 44.0); await falas(p.antes); hud.cala()
	var vaga := o + Vector3(0, 0, R.y); v.vai(vaga.x); var t := 0.0
	while absf(v.global_position.x - vaga.x) > 0.15 and t < 4.0: await m.get_tree().physics_frame; t += m.get_physics_process_delta_time()
	var z0 := v.global_position.z; await _tween(v, func(u: float) -> void: v.global_position.z = lerpf(z0, vaga.z, u), 0.7); v.olha(o + Vector3(0.6, 1.0, 9.0)); cam.cena(o + Vector3(0.2, 1.9, 7.4), o + Vector3(0.2, 0.75, 0.8), 1.4, 42.0); await falas(p.lugar); hud.cala()
	# ---- a roda, num traço só
	cam.cena(o + Vector3(0, 7.2, 8.6), o + Vector3(0, 0.1, 0.5), 1.2, 44.0); await espera(0.5); var q := MomentStage.Quadro.new(); m.add_child(q); q.abre(1.4); var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_position = o + Vector3(0, 0.05, 0); plano.rotation.x = -PI / 2; var tr := PackedVector2Array(); for i in 49: var a := -PI * 0.5 + TAU * i / 48.0; tr.append(Vector2(cos(a) * (R.x + 0.5), sin(a) * (R.y + 0.45)))
	var vistos := {}; m.rito.sozinho = Game.auto; await m.rito.conduz("", plano, [tr], func(u: float) -> void:
		for k in l.size(): if not vistos.has(k) and u > _quando(l[k].global_position - o): vistos[k] = true; var g: FrozenPerson = l[k]; g.create_tween().tween_method(g.geada, 1.0, 0.0, 0.5); Sound.toca("nota", -9.0, 0.8 + 0.09 * vistos.size()); fx.respingo(g.global_position + Vector3(0, 0.2, 0.2), Vector3.UP, 2.6, 8, [Color("ffe2a0"), Color("ffffff")], 0.10, 0.7), 1.3); m.rito.guarda(); plano.queue_free(); j.corpo.base("loco", 0.3); var anel := _anel(o)
	# ---- o instante seguinte: uma volta inteira
	MomentStage.solta("roda"); Sound.toca("tambor"); Sound.musica("festa", 0.8); var n := l.size() + 1; var fase: Array = []; for g: FrozenPerson in l: var d := g.global_position - o; fase.append(atan2(d.z / R.y, d.x / R.x))
	for id: String in MomentStage.cenas: if id != "roda" and MomentStage.acordou(id): for g: FrozenPerson in MomentStage.cenas[id].gente: g.corpo.toca("palmas", 0.4)
	fase.append(PI * 0.5); v._olha = null; v.gesto("comemora", 99.0); cam.cena(o + Vector3(-2.4, 2.5, 8.4), o + Vector3(0, 0.8, 0.2), 1.6, 44.0); var ditas := 0; var u := 0.0; var anda := 1.0; var giro := 0.0; var batida := 0.0; t = 0.0; var bateu := 0
	while true:
		await m.get_tree().process_frame; if not m.is_inside_tree(): await m.nunca
		var dt := m.get_process_delta_time(); t += dt; u += dt * anda; giro += dt * anda * TAU / VOLTA; batida -= dt * anda; if batida <= 0.0: batida = 0.62; if bateu == 0: Sound.toca("tambor", -7.0)
		for k in n:
			var a: float = fase[k] + giro; var onde := o + Vector3(cos(a) * R.x, 0, sin(a) * R.y); var rumo := atan2(-sin(a) * R.x, cos(a) * R.y); var c: Node3D = l[k] if k < l.size() else v; onde.y = chao(onde.x) + 0.10 * absf(sin(u * 5.0 + k)) * anda; c.global_position = onde; c.rotation.y = lerp_angle(rumo, atan2(-cos(a), -sin(a) + 1.6), 0.55); if c == v: v._yaw = c.rotation.y
		if ditas < p.danca.size() and t > float(p.danca[ditas][0]): hud.voz.ja(p.danca[ditas][1], p.danca[ditas][2]); ditas += 1
		if t > 1.8 and t < 1.8 + dt * 1.5: cam.cena(o + Vector3(2.2, 1.7, 7.2), o + Vector3(0, 0.85, 0.2), 6.0, 42.0)
		if randf() < dt * 9.0: fx.respingo(o + Vector3(randf_range(-4, 4), 2.6, randf_range(-1.5, 1.5)), Vector3.DOWN, 0.5, 2, [Color("ffe2a0"), Color("ffb2c8"), Color("fff6dc")], 0.07, 1.8)
		var hora := VOLTA * 0.98 + 1.15 * bateu
		if t > hora and bateu < 3:
			bateu += 1; if bateu == 1: Sound.musica("", 0.5)
			Sound.toca("cinzel", 0.0, [1.0, 0.97, 0.84][bateu - 1]); cam.treme(0.18 + 0.1 * bateu); anda = [0.55, 0.28, 0.0][bateu - 1]; q.k = 1.0 - 0.3 * bateu;
			for g: FrozenPerson in l: g.corpo.ap.speed_scale = anda; g.geada([0.35, 0.7, 1.0][bateu - 1])
			if bateu == 3: break
	for g: FrozenPerson in l: g.corpo.ap.pause(); g.corpo.ap.active = false; for c in g.get_children(): if c is MeshInstance3D: c.visible = true
	MomentStage.cenas.roda.acordada = false; q.fecha(0.3); var ma: StandardMaterial3D = anel.material_override; var ta := anel.create_tween(); ta.tween_property(ma, "albedo_color", Color(0.75, 0.90, 1.0, 0.0), 1.2); ta.tween_callback(anel.queue_free); fx.onda(o, 6.0, Color("bfe6ff"), 0.9, 0.2); Sound.toca("seca", -4.0, 1.0); v._gesto = ""; v.toca("parado", 0.5); var x0 := v.global_position; await _tween(v, func(w: float) -> void: v.global_position = x0.lerp(Vector3(x0.x + 0.5, chao(x0.x + 0.5), 0.1), w), 0.9); v._yaw = deg_to_rad(-30.0); v.lado = -1.0; await espera(1.1); Sound.musica("triste", 2.0)
	cam.cena(Vector3(v.global_position.x - 0.1, chao(p.x) + 1.8, 6.4), Vector3(v.global_position.x - 0.1, chao(p.x) + 0.72, -1.0), 1.4, 42.0); await falas(p.depois); hud.cala()
	# ---- de onde veio a batida
	cam.cena(Vector3(98.4, chao(98.0) + 3.4, 7.0), Vector3(98.9, chao(98.0) + 4.5, -60.0), 2.4, 26.0)                 # o castelo, entre as casas; await espera(1.8); Sound.toca("cinzel", -5.0, 0.84); await espera(1.0); await falas(p.castelo); hud.cala()
func _quando(d: Vector3) -> float: return fposmod(atan2(-d.z / R.y, d.x / R.x) + PI * 0.5, TAU) / TAU
func _tween(v: Node, f: Callable, seg: float) -> void: var tw := v.create_tween(); tw.tween_method(f, 0.0, 1.0, seg).set_trans(Tween.TRANS_SINE); await tw.finished
## A roda que ele pintou fica acesa no chão enquanto a dança dura: uma pincelada que engrossa e afina.
func _anel(o: Vector3) -> MeshInstance3D:
	var im := ImmediateMesh.new(); im.surface_begin(Mesh.PRIMITIVE_TRIANGLE_STRIP)
	for i in 97: var a := PI * 0.5 - TAU * i / 96.0; var g := 0.045 + 0.055 * sin(PI * i / 96.0) + 0.012 * sin(i * 1.7); var d := Vector3(cos(a), 0, sin(a)); var c := o + Vector3(d.x * (R.x + 0.5), 0.0, d.z * (R.y + 0.45)); for s: float in [-1.0, 1.0]: var w := c + d * g * s; w.y = chao(w.x) + 0.05; im.surface_add_vertex(w)
	im.surface_end(); var n := MeshInstance3D.new(); n.mesh = im; n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; mt.cull_mode = BaseMaterial3D.CULL_DISABLED; mt.albedo_color = Color("2f6bff"); n.material_override = mt; Game.nivel.add_child(n); mt.render_priority = 1
	n.create_tween().tween_property(mt, "albedo_color", Color("ffc244"), 1.0); return n
