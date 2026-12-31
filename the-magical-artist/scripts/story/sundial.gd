extends HandGame
## O relógio de sol (jogada): ele pinta o vento na vela, o mastro gira, e a sombra anda com a corda que ele leva na mão. Onde ela passa no papiro gigante, a letra aparece.
## passo: {x, mastro, ate, antes, falas: {"3".."0": [quem, texto]} (coluna lida), dica, depois}

const PECA := "ds_mastro_vela_c"
const COLUNA := [79.6, 78.55, 77.5, 76.5]     # onde cada coluna está no caminho; a 0 é a da direita, a única inteira
func _cena(p: Dictionary) -> void:
	var d: Node3D = Game.nivel.deserto; var mx: float = p.mastro; var no: Node3D = Game.nivel.pecas[PECA][0]; var s: Dictionary = {}
	for q: Dictionary in d.sombras: if absf((float(q.a) + float(q.b)) * 0.5 - mx) < 1.0: s = q
	m.alvo_x = p.x
	while absf(j.global_position.x - float(p.x)) > 0.9 or not j.livre() or not j.is_on_floor(): await passa()
	m.alvo_x = INF; m.entra_cena(); var o := Vector3(mx, chao(mx), -2.4); cam.cena(o + Vector3(-1.6, 3.2, 11.4), o + Vector3(0.6, 3.2, 0), 1.2, 44.0); await falas(p.get("antes", [])); hud.cala(); await j.vai_para(Vector3(mx - 2.6, 0, -0.3), 2.8); j.vira(o)
	var pl := Node3D.new(); Game.nivel.add_child(pl); pl.global_position = o + Vector3(0.1, 4.3, 0.9); var l := PackedVector2Array(); for i in 41: var u := i / 40.0; l.append(Vector2(lerpf(-2.1, 2.1, u), 0.45 * sin(u * TAU)))
	m.rito.sozinho = Game.auto; await m.rito.conduz("", pl, [l], func(u: float) -> void: no.rotation_degrees.x = -5.0 * sin(u * PI), 1.0); m.rito.guarda(); pl.queue_free(); j.corpo.base("loco", 0.3); no.rotation_degrees.x = 0.0; Sound.toca("vento", -2.0, 0.9); Sound.toca("toldo"); cam.treme(0.2)
	for k in 5: fx.respingo(o + Vector3(-2.2, 3.4 + 0.4 * k, 1.0), Vector3(1, 0.1, 0), 5.0, 8, InkFx.AZUL, 0.07, 0.8)
	anima(func(v: float) -> void: no.rotation_degrees.y = v, no.rotation_degrees.y, -14.0, 0.8); await espera(0.9)
	# a corda está na mão dele: a sombra vem junto
	var corda := InkTrail.new().estilo("tinta"); corda.vida = 0.0; Game.nivel.add_child(corda); m._em_cena = false; Game.cena = false; j.sai_da_cena(); cam.volta(0.9); hud.objetivo("Leve a sombra até o papiro"); hud.dica("mover", p.dica); s.z0 = -8.6; var lido := {}; var leva := 0.0; var fio := _fio(); Game.nivel.add_child(fio); m.alvo_x = p.ate; var lim := j.limite; j.limite = Vector2(mx - 2.8, float(p.ate) + 0.6); var som := 0.0; d.leva(s, mx)
	while lido.size() < 4 or absf(j.global_position.x - float(p.ate)) > 0.7:
		await passa(); som -= dt(); var u := clampf((j.global_position.x - (mx - 1.6)) / (float(p.ate) - mx + 1.2), 0.0, 1.0); if u > leva + 0.004 and som <= 0.0: som = 0.55; Sound.toca("obra", -14.0, 0.7)
		leva = maxf(leva, move_toward(leva, u, dt() * 0.42)); var cx := lerpf(mx, 79.2, leva); d.leva(s, cx); no.rotation_degrees.y = lerpf(-14.0, -46.0, leva); _estica(fio, no.global_position + Vector3(0.6, 2.1, 0.2), j.corpo.mao("R"))
		for k in 4:
			if lido.has(k) or cx + 1.6 < COLUNA[k]: continue
			lido[k] = true; d.create_tween().tween_method(func(v: float) -> void: d.mostra_letra(k, v), 0.0, 1.0, 0.8); Sound.toca("letra", -2.0); Sound.toca("nota", -4.0, PaintGap.ESCALA[3 - k]); fx.clarao(Vector3(COLUNA[k], chao(78.0) + 2.6, -4.2), 2.6, 0.5, 0.8, 1.0)
			if p.get("falas", {}).has(str(k)): hud.voz.ja(p.falas[str(k)][0], p.falas[str(k)][1])
	corda.queue_free(); hud.tira_dica(); m.alvo_x = INF; j.limite = lim; m.entra_cena(); fio.queue_free(); cam.cena(Vector3(78.2, chao(78.0) + 2.6, 8.6), Vector3(78.2, chao(78.0) + 2.5, -4.0), 1.3, 42.0); await espera(1.2); await falas(p.get("depois", [])); hud.cala()

func _fio() -> MeshInstance3D: var n := MeshInstance3D.new(); n.mesh = ImmediateMesh.new(); var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.vertex_color_use_as_albedo = true; mt.cull_mode = BaseMaterial3D.CULL_DISABLED; n.material_override = mt; n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; n.extra_cull_margin = 8.0; return n
func _estica(n: MeshInstance3D, a: Vector3, b: Vector3) -> void:
	var im: ImmediateMesh = n.mesh; im.clear_surfaces(); im.surface_begin(Mesh.PRIMITIVE_TRIANGLE_STRIP); var cai := 0.10 * a.distance_to(b)
	for i in 13: var u := i / 12.0; var q := a.lerp(b, u) - Vector3(0, cai * sin(PI * u), 0); for k: float in [-0.022, 0.022]: im.surface_set_color(Color("2a1c34")); im.surface_add_vertex(q + Vector3(0, k, 0))
	im.surface_end()
