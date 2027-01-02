extends HandGame
## Moer a tinta (capítulo 16, jogada): a barra vai e volta na pedra, e cada batida no tempo solta cor. Água deixa clara. Não há ponto errado: o que ela escolher é a tinta dos traços dela até o fim do dia.
## passo: {x, z, y (tampo da mesa), voltas, antes, fala (no meio), cores: {"funda", "viva", "clara": falas}}
const CORES := [Color("142a8c"), Color("1f55e0"), Color("3f7fe6"), Color("4f9fe0")]

func _cena(p: Dictionary) -> void:
	var o := Vector3(p.x, chao(p.x) + float(p.get("y", 0.46)), float(p.get("z", -2.5))); var n := int(p.get("voltas", 8))
	var pedra := _caixa(Vector3(0.78, 0.07, 0.46), Color("2b2733")); pedra.global_position = o + Vector3(0, 0.035, 0); var barra := _caixa(Vector3(0.12, 0.26, 0.10), Color("15131d")); barra.global_position = o + Vector3(-0.28, 0.20, 0); barra.rotation.z = 0.10
	var poca := MeshInstance3D.new(); var c := CylinderMesh.new(); c.top_radius = 0.20; c.bottom_radius = 0.20; c.height = 0.012; c.radial_segments = 24; c.rings = 1; poca.mesh = c; var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.albedo_color = CORES[0]; poca.material_override = mt; poca.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; Game.nivel.add_child(poca); poca.global_position = o + Vector3(0, 0.078, 0); poca.scale = Vector3(0.15, 1, 0.12)
	await comeca(Vector3(float(p.x) - 1.0, 0, float(p.get("z", -2.5)) + 1.0), o); m.entra_cena(); cam.cena(o + Vector3(-0.12, 1.15, 2.0), o + Vector3(-0.04, 0.10, 0), 1.0, 40.0); await falas(p.get("antes", [])); hud.cala(); m._em_cena = false; Game.cena = false; m.montado = true; j.corpo.base("pinta_pronto", 0.3); j.corpo.alvo_pena = 0.0
	hud.objetivo("Moa a tinta no ritmo"); hud.dica("atacar", "Moer quando os anéis se encontram"); m.convite_extra = "Pingar água"; var anel := RingTime.new(0.17); Game.nivel.add_child(anel); var feitas := 0; var agua := 0; var lado := 1.0; var b := 1.05; var t := b; var ja := false; var cor := CORES[0]; var veio := 0.0; var falou := false
	while feitas < n:
		await passa(); t -= dt(); var u := clampf(t / b, 0.0, 1.0); var ponta := o + Vector3(0.28 * lado, 0.20, 0); anel.global_position = ponta + Vector3(0, 0.0, 0.12); anel.poe(u); m.pede_golpe = absf(t) < 0.05 and not ja; veio = maxf(veio - dt(), 0.0)
		barra.global_position = barra.global_position.lerp(ponta if ja else o + Vector3(-0.28 * lado, 0.20, 0), 1.0 - exp(-dt() * 9.0)); mt.albedo_color = mt.albedo_color.lerp(cor, 1.0 - exp(-dt() * 4.0)); var q := 0.25 + 0.75 * float(feitas) / n; poca.scale = poca.scale.lerp(Vector3(q * (1.0 + 0.08 * agua), 1, q * 0.72), 1.0 - exp(-dt() * 5.0))
		if Input.is_action_just_pressed("usar") and agua < 3 and veio <= 0.0:
			agua += 1; veio = 0.5; cor = CORES[agua]; Sound.toca("pingo", -2.0, 1.0 + 0.1 * agua); fx.respingo(o + Vector3(0, 0.14, 0.05), Vector3.UP, 1.3, 6, [cor, Color("dff2ff")], 0.035, 0.4); if agua == 3: m.convite_extra = ""
		if Input.is_action_just_pressed("atacar") and not ja:
			if absf(t) < 0.26: ja = true; feitas += 1; anel.acerta(true); Sound.toca("raspa", -5.0, 0.85 + 0.25 * float(lado > 0.0)); Sound.toca("nota", -10.0, PaintGap.ESCALA[feitas % 4]); fx.respingo(ponta + Vector3(0, -0.10, 0.1), Vector3(-lado, 0.5, 0.2), 1.0, 4, [cor, cor.lightened(0.3)], 0.03, 0.4)
			else: anel.acerta(false); Sound.toca("nega", -12.0)
		if feitas == n / 2 and not falou: falou = true; if p.has("fala"): hud.voz.ja(p.fala[0], p.fala[1])
		if t < -0.26:
			if ja: lado = -lado
			ja = false; t = b * 0.74
	m.convite_extra = ""; hud.oferece(""); m.pede_golpe = false; anel.queue_free(); var qual: String = ["funda", "viva", "viva", "clara"][agua]; Game.dados.marcas.tinta_dela = qual; m.entra_cena(); Sound.toca("completo", -6.0, 1.1); fx.clarao(o + Vector3(0, 0.2, 0.2), 1.0, 0.4, 0.8, 0.9); await falas(p.cores[qual]); hud.cala(); barra.queue_free(); j.corpo.base("loco", 0.3); m._em_cena = false; await acaba()

func _caixa(t: Vector3, cor: Color) -> MeshInstance3D:
	var q := MeshInstance3D.new(); var b := BoxMesh.new(); b.size = t; q.mesh = b; var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.albedo_color = cor; q.material_override = mt; Game.nivel.add_child(q); return q
