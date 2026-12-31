extends HandGame
## A pilha: o convés cheio de Sakrays de papel, e só um tem sombra. Direção escolhe, ataque risca. Errou, não dói: a folha se rasga e eles se misturam de novo.
## Depois de dois erros a Tinta sussurra e o certo brilha de leve. passo: {x, rodadas: [quantos], antes, certo: [[quem, texto]...], errou: [quem, texto], sussurro: [quem, texto], fim}
const VAO := 1.55
var l: Array[MeshInstance3D] = []                # folhas recortadas (tools/testes/recorta_papel.gd): corpos 3D pesariam demais no celular
var pes: Array[MeshInstance3D] = []
var sel := 0
var _solto := true

func _cena(p: Dictionary) -> void:
	var o := Vector3(p.x, chao(p.x), -0.9); await comeca(Vector3(p.x - 4.9, 0, 0.7), o); cam.cena(o + Vector3(-0.5, 2.5, 7.8), o + Vector3(-0.5, 0.75, 0), 1.0, 40.0); var maior: int = (p.rodadas as Array).max()
	for i in maior:
		var b := quadro(load("res://assets/story/sakray_papel_%d.webp" % (i % 3)), Vector2(1.84, 2.3)); (b.mesh as QuadMesh).center_offset = Vector3(0, 1.0, 0); Game.nivel.add_child(b); b.visible = false; l.append(b); var s := quadro(UiKit.tx("enso.png"), Vector2(0.1, 0.1)); Game.nivel.add_child(s); pes.append(s); var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; mt.no_depth_test = true; mt.render_priority = -2        # sempre por cima das tábuas
		var g := GradientTexture2D.new(); g.fill = GradientTexture2D.FILL_RADIAL; g.fill_from = Vector2(0.5, 0.5); g.fill_to = Vector2(1.0, 0.5); g.width = 64; g.height = 64; var gr := Gradient.new(); gr.colors = PackedColorArray([Color(0.05, 0.03, 0.15, 0.78), Color(0.05, 0.03, 0.15, 0.7), Color(0.05, 0.03, 0.15, 0.0)]); gr.offsets = PackedFloat32Array([0.0, 0.55, 1.0]); g.gradient = gr; mt.albedo_texture = g; s.material_override = mt; (s.mesh as QuadMesh).size = Vector2(1.7, 0.8); s.rotation = Vector3(-PI / 2, 0, 0); s.visible = false
	await _mistura(o, maior, 2, 0); Game.cena = true; await falas(p.get("antes", [])); hud.cala(); Game.cena = false; var n := 0
	while n < p.rodadas.size():
		var q: int = p.rodadas[n]; var erros := 0
		while true:
			var certo := (n * 2 + erros * 3 + 1) % q; await _mistura(o, q, certo, erros); hud.dica("atacar", "Direção escolhe, ataque risca o que tem sombra"); sel = q / 2; _mostra(q); var foi := false
			while not foi:
				await passa(); m.pede = ""
				if Game.auto or Game.pedido("robo"): sel = certo; _mostra(q); m.pede = "atacar"
				var dx := Game.direcao().x; if absf(dx) < 0.3: _solto = true
				elif absf(dx) > 0.5 and _solto: _solto = false; sel = clampi(sel + int(signf(dx)), 0, q - 1); Sound.toca("vira", -8.0, 1.25); _mostra(q)
				foi = Input.is_action_just_pressed("atacar")
			m.pede = ""; hud.tira_dica(); await _risca(l[sel], sel == certo)
			if sel == certo: var f: Array = p.certo[mini(n, p.certo.size() - 1)]; hud.voz.ja(f[0], f[1]); await _seg(1.7); break
			erros += 1; var f2: Array = p.errou if erros < 2 else p.sussurro; hud.voz.ja(f2[0], f2[1]); await _seg(1.3)
		n += 1
	for b in l: b.queue_free()
	for s in pes: s.queue_free()
	await acaba(); if p.has("fim"): m.entra_cena(); await falas(p.fim); hud.cala()

func _seg(s: float) -> void: await m.get_tree().create_timer(s * (0.4 if Game.auto else 1.0), false).timeout
func _mistura(o: Vector3, q: int, certo: int, erros: int) -> void:
	Sound.toca("papel", -2.0, 0.8); for k in 10: fx.respingo(o + Vector3(randf_range(-q * 0.7, q * 0.7), randf_range(0.2, 1.8), 0.3), Vector3.UP, 3.0, 5, [Color("f4ead0"), Color("8f7ad8")], 0.12, 0.7)
	for i in l.size():
		var b := l[i]; b.visible = i < q; pes[i].visible = i == certo; if i >= q: continue
		var x := o.x + (i - (q - 1) * 0.5) * VAO; b.scale = Vector3.ONE * 0.05; b.position = Vector3(x, o.y, o.z - 0.25 * (i % 2)); b.rotation.z = 0.0; var ba := b.create_tween().set_loops(6); ba.tween_property(b, "rotation:z", 0.025, 0.7 + 0.1 * i).set_trans(Tween.TRANS_SINE); ba.tween_property(b, "rotation:z", -0.025, 0.7 + 0.1 * i).set_trans(Tween.TRANS_SINE); b.create_tween().tween_property(b, "scale", Vector3.ONE, 0.4).set_delay(0.05 * i).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); pes[i].position = Vector3(x + 0.22, o.y + 0.05, b.position.z + 0.16)
		if i == certo and erros >= 2: fx.clarao(b.position + Vector3(0, 1.0, 0.4), 1.8, 2.4, 0.6, 1.0)
	await _seg(0.7)
func _mostra(q: int) -> void: for i in q: l[i].create_tween().tween_property(l[i], "scale", Vector3.ONE * (1.13 if i == sel else 0.96), 0.12)
func _risca(b: MeshInstance3D, certo: bool) -> void:
	var c := b.global_position + Vector3(0, 1.0, 0.4); Sound.toca("corte", 0.0, 1.0); fx.respingo(c, Vector3(1, 0.3, 0.3), 6.0, 18, [Color("1746d8"), Color("9fe0ff")], 0.12, 0.6); Game.congela(0.06); cam.treme(0.35); await _seg(0.12); Sound.toca("completo" if certo else "papel", -2.0); fx.clarao(c, 3.0 if certo else 1.4, 0.4, 1.1, 1.2)
	fx.respingo(c, Vector3.UP, 4.0, 22, InkFx.SOMBRA if certo else [Color("f4ead0"), Color("d8c79c")], 0.16, 0.9); b.create_tween().tween_property(b, "scale", Vector3(1.0, 0.02, 1.0), 0.25); pes[l.find(b)].visible = false; await _seg(0.4)
