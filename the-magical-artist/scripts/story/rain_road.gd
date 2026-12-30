extends HandGame
## A lembrança que a mascarazinha guardava, jogada: quem está na estrada é o Sakray, no lugar dele. `modo` diz o pedaço.
## "comeca": {x, falas, tracos}: a chuva, a menina pintada e o guarda-chuva. "pocas": {l: [[x, [quem, texto]]...]}: pular junto com ela. "cansa": {falas}. "senta": {x, z, falas, tracos, fim}: o banquinho e a careta. "acaba": tira tudo.

const VESTIDO := [Vector2(0, 1.34), Vector2(-0.17, 1.26), Vector2(-0.20, 1.06), Vector2(-0.08, 0.92), Vector2(-0.24, 0.62), Vector2(-0.34, 0.16), Vector2(0.0, 0.10), Vector2(0.34, 0.16), Vector2(0.24, 0.62), Vector2(0.08, 0.92), Vector2(0.20, 1.06), Vector2(0.17, 1.26), Vector2(0, 1.34)]

func _cena(p: Dictionary) -> void: await call("_" + String(p.modo), p)

func _par() -> RoadPair:
	var r := RoadPair.acha()
	if r == null: r = RoadPair.new(); Game.nivel.add_child(r)
	return r
func _chuva() -> void: if not is_instance_valid(m.chuva): m.chuva = RainSheet.new(); Game.nivel.add_child(m.chuva); m.chuva.chove(1.0, 0.6)

func _comeca(p: Dictionary) -> void:
	await m.entra_cena(); _chuva(); var r := _par(); var x: float = p.x; var o := Vector3(x + 1.6, chao(x), 0.1); await j.vai_para(Vector3(x, chao(x), 0.4), 2.6); j.vira(o); cam.cena(o + Vector3(-0.9, 1.5, 6.0), o + Vector3(-0.7, 0.95, 0), 1.0, 38.0); await falas(p.get("antes", [])); hud.cala()
	var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_position = o + Vector3(0, 0, 0.3); var tr := Footprints.liso(VESTIDO); var fez := func(_u: float) -> void: pass
	m.rito.sozinho = Game.auto; m.rito.cores = [Color("ff8a5a"), Color("fff0d8")]; await m.rito.conduz("", plano, [tr], fez, 0.7); m.rito.guarda(); m.rito.cores = []; plano.queue_free()
	r.poe_menina(Vector3(o.x, chao(o.x), -0.1)); Sound.toca("completo", -3.0); fx.clarao(r.centro() + Vector3(0, 0, 0.4), 2.4, 0.6, 0.9, 1.1); fx.respingo(r.centro(), Vector3.UP, 3.4, 24, [Color("ff8a5a"), Color("fff0d8")], 0.07, 0.9); j.corpo.base("loco", 0.3); await espera(0.7); await falas(p.get("depois", [])); hud.cala()
	var g := InkUmbrella.new("guarda_da_estrada"); Game.nivel.add_child(g); g.global_position = Vector3(x + 1.2, chao(x), -0.3); await m._pinta_lacuna(g); r.guarda = g; m.chuva.abrigo = g; j.corpo.base("loco", 0.3)

## Poças grandes: ela para na beira e espera. A tela diz como pular; se ele não pular, ela pula sozinha na terceira espera e ri do mesmo jeito.
func _pocas(p: Dictionary) -> void:
	var r := _par(); _chuva(); await m.sai_cena(0.5)
	for q: Array in p.l:
		var x: float = q[0]; var poca := Node3D.new(); fx.mancha(Vector3(x, chao(x), 0.2), 2.4, [Color("16244e"), Color("9fc4f4")], 14.0); poca.queue_free(); m.alvo_x = x - 0.4; hud.objetivo("Pule a poça com ela"); var t := 0.0; var pulou := false
		while not pulou:
			await passa(); var perto := absf(j.global_position.x - x) < 1.5; if not perto: continue
			if t == 0.0: hud.dica("pular", "Pule a poça com ela")
			t += dt(); m.pede_salto = t > 0.3; if fmod(t, 3.0) < dt() * 1.5: hud.palavras.diz("Pula!" if Game.toque else "Pula!  Espaço", r.centro() + Vector3(0, 1.0, 0.3), Color("ffd98a"), 52, 2.0)
			pulou = j.velocity.y > 1.0 or not j.is_on_floor() or Game.auto and t > 0.8
			if not Game.auto and not j.is_on_floor(): pulou = true
		m.pede_salto = false; hud.tira_dica(); r.pula(); await m.get_tree().create_timer(0.5, false).timeout; Sound.toca("molha", -2.0, 1.2); Sound.toca("nota", -4.0, PaintGap.ESCALA[(p.l as Array).find(q) % 7]); fx.respingo(Vector3(j.global_position.x, chao(x) + 0.1, 0.3), Vector3.UP, 5.0, 26, [Color("2a4a8e"), Color("cfe4ff")], 0.09, 0.7); fx.respingo(r.menina.global_position + Vector3(0, 0.1, 0.3), Vector3.UP, 4.0, 18, [Color("2a4a8e"), Color("cfe4ff")], 0.08, 0.7); m.alvo_x = INF
		if q.size() > 1: hud.voz.ja(q[1][0], q[1][1])
		while not j.is_on_floor(): await passa()
	m.pede_salto = false; m.alvo_x = INF

## Ela fica para trás e para de rir. Ele ajusta o manto nela.
func _cansa(p: Dictionary) -> void:
	await m.entra_cena(); var r := _par(); r.cansada = 1.0; r.segue = false; r.menina.toca("parado", 0.4); var o := r.menina.global_position; await j.vai_para(o + Vector3(-1.1, 0, 0.5), 2.2); j.vira(o); r.menina.create_tween().tween_property(r.menina, "rotation:y", -0.8, 0.5); cam.cena(o + Vector3(-0.6, 1.2, 4.6), o + Vector3(-0.4, 0.85, 0), 1.0, 36.0); await falas(p.falas); hud.cala()
	var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_position = o + Vector3(0, 0.62, 0.45); var l := PackedVector2Array(); for i in 41: var u := i / 40.0; l.append(Vector2(lerpf(-0.52, 0.52, u), 0.22 * sin(u * TAU * 1.5)))
	m.rito.sozinho = Game.auto; m.rito.cores = [Color("ffb52e"), Color("fff2c8")]; await m.rito.conduz("", plano, [l], func(_u: float) -> void: pass, 0.5); m.rito.guarda(); m.rito.cores = []; plano.queue_free(); j.corpo.base("loco", 0.3)
	r.menina.param(&"estampa", Color("ffb52e")); fx.clarao(r.centro() + Vector3(0, 0, 0.3), 1.8, 0.5, 0.8, 1.0); Sound.toca("folhas", -3.0, 0.9); await falas(p.get("depois", [])); hud.cala(); r.segue = true; r.atras = 0.8

func _senta(p: Dictionary) -> void:
	await m.entra_cena(); _chuva(); var r := _par(); if r.menina == null: r.poe_menina(Vector3(p.x, chao(p.x), p.z))
	var o := Vector3(p.x, chao(p.x), p.z); await j.vai_para(o + Vector3(-1.7, 0, 0.9), 2.4); j.vira(o); r.senta(o + Vector3(0, 0.30, 0.10), -0.35); cam.cena(o + Vector3(-0.9, 1.5, 5.2), o + Vector3(-0.7, 0.85, 0), 1.2, 38.0); await falas(p.antes); hud.cala()
	# a careta: ele pinta o riso numa máscara em branco e a põe na frente do rosto
	var f := MaskFace.new(); Game.nivel.add_child(f); f.scale = Vector3.ONE * 0.62; f.global_position = o + Vector3(-1.0, 1.35, 0.9); f.riscos = [Footprints.liso([Vector2(-0.26, 0.05), Vector2(-0.18, 0.14), Vector2(-0.09, 0.05)]), Footprints.liso([Vector2(0.09, 0.05), Vector2(0.18, 0.14), Vector2(0.26, 0.05)]), Footprints.liso([Vector2(-0.22, -0.12), Vector2(-0.10, -0.25), Vector2(0.0, -0.28), Vector2(0.10, -0.25), Vector2(0.22, -0.12)])]; f.tintas = ["1f3f9c", "1f3f9c", "c2394a"]
	Sound.toca("papel", -2.0, 0.8); cam.cena(f.global_position + Vector3(0.25, 0.05, 2.7), f.global_position + Vector3(0.25, -0.05, 0), 0.9, 34.0); await espera(0.7); var diz_ := func(i: int) -> void: if i < (p.tracos as Array).size() and p.tracos[i] != null: hud.voz.ja(p.tracos[i][0], p.tracos[i][1])
	m.rito.sozinho = Game.auto; m.rito.pincelada.connect(diz_); await m.rito.conduz("", f, f.riscos, f.leva, 0.4); m.rito.pincelada.disconnect(diz_); m.rito.guarda(); f.leva(1.0); Sound.toca("completo", -2.0); j.corpo.base("loco", 0.3); await espera(0.5)
	cam.cena(o + Vector3(-0.6, 1.4, 5.0), o + Vector3(-0.5, 0.95, 0), 0.9, 38.0); f.create_tween().tween_property(f, "global_position", o + Vector3(-0.75, 1.25, 0.6), 0.7).set_trans(Tween.TRANS_SINE); await espera(0.8); Sound.toca("riso", -5.0, 1.6); r.menina.create_tween().tween_property(r.menina, "rotation:y", 0.25, 0.4); await falas(p.meio); hud.cala()
	# a última coisa que ele fez: cobrir. Um traço, devagar
	if p.has("manta"):
		var mt := preload("res://scripts/story/small_cares.gd").Desenho.new("manta", 0.52); Game.nivel.add_child(mt); mt.global_position = o + Vector3(-0.03, 0.34, 0.24); mt.rotation.y = -0.35; var pl := Node3D.new(); Game.nivel.add_child(pl); pl.global_position = o + Vector3(0, 0.62, 0.55); pl.scale = Vector3.ONE * 0.9
		hud.voz.ja(p.manta[0], p.manta[1]); await m.pegadas.risca(pl, mt.traco(), [Color("ffb52e"), Color("fff2c8")], mt.leva, 0.5); mt.leva(1.0); pl.queue_free(); m.pegadas.solta_mao(); j.corpo.base("loco", 0.3); Sound.toca("folhas", -4.0, 0.9); await espera(1.0); mt.create_tween().tween_property(mt, "transparency", 0.0, 2.0); m.get_tree().create_timer(2.6, false).timeout.connect(mt.queue_free)
	# ela vai embora como quem dorme. Fica o banquinho, e a máscara encolhe até caber na mão
	Sound.musica("triste", 1.4); m.chuva.chove(0.35, 3.0); for k in 5: fx.respingo(r.centro() + Vector3(0, 0.1 * k, 0.2), Vector3.UP, 1.6, 10, [Color("ffb52e"), Color("fff2c8")], 0.05, 1.6)
	var c := r.menina; c.create_tween().tween_method(func(v: float) -> void: c.param(&"some", v), 0.0, 1.0, 2.2); await espera(2.3); c.visible = false; f.create_tween().tween_property(f, "scale", Vector3.ONE * 0.30, 0.9); await espera(1.0); await falas(p.fim); hud.cala(); f.queue_free()

## A luta do telhado deixou o Mestre, a chuva e o guarda-chuva: a cena seguinte os troca por gente.
func _tira_mestre(_p: Dictionary) -> void:
	for e: InkEnemy in Game.combate.inimigos.duplicate(): if e is MaskMasterEnemy or e is MaskDouble: Game.combate.tira(e); e.queue_free()
	if is_instance_valid(m.guarda_chuva): m.guarda_chuva.queue_free()
	if is_instance_valid(m.chuva): m.chuva.queue_free()
	m.chuva = null; m.guarda_chuva = null

func _acaba(_p: Dictionary) -> void:
	var r := RoadPair.acha(); if r and is_instance_valid(r.guarda): r.guarda.queue_free()
	if r: r.queue_free()
	if is_instance_valid(m.chuva): m.chuva.queue_free()
	m.chuva = null
