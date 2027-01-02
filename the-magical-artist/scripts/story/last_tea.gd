extends StoryScene
## A avó, por último (capítulo 27). Sem pressa: ela escuta a praça cheia, ele fica junto, o nome do neto vai para a lanterna, e é ela quem abre os braços.
## passo: {x, chega, ouve, oferta, junto, letra: falas antes do traço, escreve: falas depois, solta, silencio: segundos, cha, de_pe, praca: {x, antes, da}}
static var nome: Label3D

func _cena(p: Dictionary) -> void:
	var x: float = p.x; var y := chao(x); var o := Vector3(x, y, -2.4); var Copo := load("res://scripts/story/warm_cup.gd"); var g: Array = MomentStage.cenas.avo27.gente; var avo: FrozenPerson = g[0]; var neto: FrozenPerson = g[1]; hud.cala(); Sound.musica("", 2.5)
	cam.cena(o + Vector3(0.8, 1.9, 8.4), o + Vector3(0.8, 0.55, 0.2), 1.8, 40.0); await j.vai_para(Vector3(x + 2.2, chao(x + 2.2), -1.3), 1.5); j.vira(o); await falas(p.chega); hud.cala()
	# a xícara volta para a bandeja
	j.corpo.base("pegar", 0.2); await espera(0.5); var copo: Node3D = Copo.poe_na_mesa(x); copo.lume = 0.9; Sound.toca("pouso", -14.0, 1.8); await espera(0.6); j.corpo.base("loco", 0.4); await falas(p.ouve); hud.cala()
	# ---- o único convite desta cena
	m._em_cena = false; Game.cena = false; m.montado = true; m.pede = "usar"; m.convite_extra = p.oferta; var t := 0.0
	while true:
		await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
		t += m.get_physics_process_delta_time(); m._em_cena = false; if t > 0.4 and Input.is_action_just_pressed("usar"): break
	m.montado = false; m.pede = ""; m.convite_extra = ""; hud.oferece(""); Game.cena = true; m._em_cena = true
	await j.vai_para(Vector3(x + 1.15, chao(x + 1.15), -1.35), 1.2); j.vira(o + Vector3(0, 0, 0)); j.corpo.base("ajoelhado", 0.6); Sound.musica("triste", 4.0); cam.cena(o + Vector3(0.9, 1.35, 5.3), o + Vector3(0.6, 0.16, 0.2), 2.6, 38.0); await espera(1.8); await falas(p.junto); hud.cala()
	# ---- o nome dele, torto
	await falas(p.letra); hud.cala(); var l := _lanterna(x); var lp := l.global_position; cam.cena(lp + Vector3(-0.35, 0.05, 2.7), lp + Vector3(-0.35, -0.22, 0), 1.6, 36.0); await espera(0.9); var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_position = lp + Vector3(0, -0.02, 0.32); var k := 0.11
	var tr := PackedVector2Array(); for a: Array in [[-1.3, -0.9], [-1.25, 0.9], [-0.4, -0.8], [-0.35, 0.95]]: tr.append(Vector2(a[0], a[1]) * k)
	m.rito.calado = true; m.rito.sozinho = Game.auto; await m.rito.conduz("", plano, [_macio(tr)], func(_u: float) -> void: pass, 0.24, true); m.rito.calado = false; _escreve(l); Sound.toca("pena", -8.0, 0.9); await espera(0.9); m.rito.guarda(); plano.queue_free(); j.corpo.base("ajoelhado", 0.4); await falas(p.escreve); hud.cala()
	# ---- ela abre os braços
	cam.cena(o + Vector3(0.35, 1.25, 4.4), o + Vector3(0.25, 0.22, 0.2), 2.4, 36.0); await espera(1.6); await falas(p.solta); hud.cala(); await espera(0.7); Sound.toca("vento", -16.0, 1.2)
	var ab := avo.create_tween(); ab.tween_method(func(v: float) -> void: MomentStage._abraca(avo, v), 1.0, 0.12, 2.6).set_trans(Tween.TRANS_SINE); await espera(1.8); neto.set_meta("pinga", true); var base := neto.scale
	var some := neto.create_tween(); some.tween_method(func(u: float) -> void: neto.geada(1.0 + 0.7 * u); neto.scale = base * Vector3(1.0 - 0.15 * u, 1.0 - 0.55 * smoothstep(0.5, 1.0, u), 1.0 - 0.15 * u), 0.0, 1.0, 3.4); var s := 0.0; var dura := 3.4 * (0.3 if Game.auto else 1.0)
	while s < dura:
		await m.get_tree().process_frame; if not m.is_inside_tree(): await m.nunca
		s += m.get_process_delta_time(); if randf() < 0.55: fx.respingo(neto.global_position + Vector3(randf_range(-0.2, 0.2), randf_range(0.1, 1.05) * neto.scale.y / base.y, 0.1), Vector3(0.25, 1.0, 0.1), 0.9, 2, [Color("ffffff"), Color("e6f3ff")], 0.07, 2.2, 0.5)
	neto.visible = false; Game.nivel.gelo.gente.erase(neto); for i in 5: fx.respingo(neto.global_position + Vector3(0, 0.2 + 0.18 * i, 0.1), Vector3(0.2, 1.0, 0.1), 1.3, 12, [Color("ffffff"), Color("dcefff")], 0.08, 2.8, 0.7)
	cam.cena(o + Vector3(0.5, 1.9, 5.4), o + Vector3(0.4, 1.25, 0.2), 3.4, 38.0); await m.get_tree().create_timer(float(p.silencio) * (0.4 if Game.auto else 1.0), false).timeout
	# ---- o chá
	avo.create_tween().tween_method(avo.geada, 1.0, 0.0, 2.4); copo.create_tween().tween_property(copo, "lume", 0.0, 2.6); cam.cena(o + Vector3(0.9, 1.35, 5.2), o + Vector3(0.6, 0.16, 0.2), 1.8, 38.0); await espera(1.4); await falas(p.cha); hud.cala()
	for c in avo.get_children(): if c is MeshInstance3D: c.visible = false
	avo._k = 0.0; avo.corpo.ap.active = true; avo.corpo.toca("levanta", 0.4); j.corpo.base("loco", 0.5); await espera(1.3); avo.corpo.toca("parado", 0.4); await falas(p.de_pe); hud.cala()
	# ---- até a praça, no passo dela
	await hud.pincel.cobre(0.9); avo.visible = false; Game.nivel.gelo.gente.erase(avo); var q: Dictionary = p.praca; var xp: float = q.x; var yp := chao(xp); var a2 := FrozenPerson.new([xp - 2.6, 0.2, 68, "festeira", 2, 3, "anda", 0.1, 2, 1.0, 0.0, 0.0, true]); Game.nivel.gelo.add_child(a2); a2._cores[3] = Color("ece9f2"); CityWear.veste(a2, "avo"); a2.geada(0.0); for c in a2.get_children(): if c is MeshInstance3D: c.visible = false
	a2.corpo.ap.active = true; a2.corpo.toca("anda", 0.0, 0.8); a2.position = Vector3(xp - 3.2, yp, 0.0); j.aparece(Vector3(xp - 4.0, yp + 0.05, 0.5), 1.0); var n := 0; for id: String in ["freya", "sigrid", "dylan", "bjorn"]: (m.gente[id] as Villager).segue(0.0); (m.gente[id] as Villager).poe(Vector3(xp + [3.4, 5.4, 4.4, 6.6][n], yp, [-0.9, -1.2, -0.5, -1.0][n]), -1.0); n += 1
	Copo.larga(); copo = Copo.poe_na_mesa(x); copo.lume = 0.0; cam.cena(Vector3(xp - 0.4, yp + 2.0, 9.0), Vector3(xp - 0.4, yp + 0.6, -0.8), 0.0, 42.0); Sound.musica("festa_longe", 2.0); await espera(0.3); await hud.pincel.lava(1.0); j.vai_para(Vector3(xp - 1.9, yp, 0.5), 1.05); a2.create_tween().tween_property(a2, "position:x", xp - 0.9, 2.2 * (0.3 if Game.auto else 1.0)); await espera(2.2); a2.corpo.toca("parado", 0.4); await falas(q.antes); hud.cala()
	a2.create_tween().tween_property(a2, "rotation:y", deg_to_rad(-42.0), 0.6); j.vira(a2.global_position); cam.cena(Vector3(xp - 1.3, yp + 1.6, 5.2), Vector3(xp - 1.3, yp + 0.62, 0.0), 1.2, 38.0); a2.corpo.toca("fala_a", 0.3); await falas(q.da); hud.cala(); a2.corpo.toca("parado", 0.3); a2.set_meta("acordou", true); a2.set_meta("avo", true); Game.nivel.gelo.gente.append(a2)

static func _macio(p: PackedVector2Array) -> PackedVector2Array: return load("res://scripts/story/learn_page.gd")._macio(p)
func _lanterna(x: float) -> Node3D:
	for n: Node3D in Game.nivel.pecas.get("lanterna_papel", []): if absf(n.global_position.x - x) < 4.0: return n
	var la := WorldKit.peca("lanterna_papel"); Game.nivel.add_child(la); la.global_position = Vector3(x - 1.25, chao(x) + 1.35, -2.6); return la
func _escreve(l: Node3D) -> void:
	nome = Label3D.new(); nome.font = UiKit.fonte("mao") if UiKit.fonte("mao") else UiKit.fonte("titulo"); nome.text = Cast.texto("{neto}"); nome.font_size = 72; nome.pixel_size = 0.0025; nome.outline_size = 0; nome.modulate = Color("1b2a6e"); nome.no_depth_test = false; nome.render_priority = 3; l.add_child(nome); nome.position = Vector3(0, -0.02, 0.29); nome.rotation.z = 0.09; fx.clarao(l.global_position + Vector3(0, 0, 0.3), 1.6, 0.5, 0.8, 1.0)
