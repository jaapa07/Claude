extends HandGame
## Antídoto (capítulo 13): três páginas borradas em cima do pano. Ele escolhe uma e a redesenha com o traço dela; a tinta nova empurra o veneno para fora.
## A página limpa não se embaralha mais na luta com o Escorpião (Game.dados.limpas). A primeira é da história; as outras, ele limpa se quiser.
## passo: {x, muda: onde cada um fica (como no passo "muda"), antes: falas, uma, duas: [quem, texto], todas: falas, falta: falas, teme: [quem, texto]}
const VAO := 1.25
const VENENO := Color("4b1496")
var cartas: Array[Node3D] = []
var nomes: Array = []
var sel := 0
var _solto := true

func _cena(p: Dictionary) -> void:
	var o := Vector3(p.x, chao(p.x), 0.0); nomes = _escolhe(); Game.dados.limpas = []; Game.invocacoes.embaralha(true); m.entra_cena(); await m._muda(p.muda); cam.cena(o + Vector3(-2.3, 1.7, 6.2), o + Vector3(-2.3, 0.72, 0), 1.0, 40.0); await falas(p.antes); hud.cala(); await m.sai_cena(0.5)
	await comeca(o - Vector3(1.9 + 0.5 * nomes.size(), 0, 0.1), o); cam.cena(o + Vector3(-0.5, 1.65, 5.9), o + Vector3(-0.5, 1.4, 0), 0.9, 40.0); for i in nomes.size(): _carta(i, o)
	await _seg(0.8); sel = 0; for i in nomes.size(): if Weakness.quanto("escorpiao", nomes[i]) > 0: sel = i; hud.voz.ja(p.teme[0], p.teme[1]); break
	var limpas := 0
	while limpas < nomes.size():
		_mostra(); var pode_ir := limpas > 0; hud.dica("atacar", "Direção escolhe, ataque limpa a página"); var foi := 0; var para: bool = pode_ir and (Game.pedido("desvia") or Game.pedido("maluco")); m.pede = "usar" if para else "atacar"; m.convite_extra = "Seguir assim" if pode_ir else ""
		while foi == 0:
			await passa(); var dx := Game.direcao().x; if absf(dx) < 0.3: _solto = true
			elif absf(dx) > 0.5 and _solto: _solto = false; _anda(int(signf(dx)))
			if Input.is_action_just_pressed("atacar"): foi = 1
			elif pode_ir and Input.is_action_just_pressed("usar"): foi = 2
		m.pede = ""; m.convite_extra = ""; hud.oferece(""); hud.tira_dica(); if foi == 2: break
		await _limpa(sel, o); limpas += 1; var k: String = ["uma", "duas"][limpas - 1] if limpas < 3 else ""
		if limpas < nomes.size(): if p.has(k): hud.voz.ja(p[k][0], p[k][1])
		if limpas < nomes.size(): _anda(1)
	hud.objetivo(""); for c in cartas: c.create_tween().tween_property(c, "scale", Vector3.ONE * 0.02, 0.35)
	Sound.toca("vira"); await _seg(0.4); for c in cartas: c.queue_free()
	await acaba(); m.entra_cena(); await m._muda(p.muda); cam.cena(o + Vector3(-2.3, 1.7, 6.2), o + Vector3(-2.3, 0.72, 0), 0.9, 40.0); await falas(p.todas if limpas == nomes.size() else p.falta); hud.cala()

## As três que mais fazem falta: primeiro as que o Escorpião teme, na ordem da mão.
func _escolhe() -> Array:
	var mao: Array = Game.dados.atalhos.filter(func(a: String) -> bool: return a != "" and not PaintRitual.linhas(a).is_empty()); var l := mao.duplicate(); var val := func(a: String) -> float: return Weakness.quanto("escorpiao", a) * 10.0 - mao.find(a)
	l.sort_custom(func(a: String, b: String) -> bool: return val.call(a) > val.call(b)); l = l.slice(0, 3); return mao.filter(func(a: String) -> bool: return a in l)

func _seg(s: float) -> void: await m.get_tree().create_timer(s * (0.4 if Game.auto else 1.0), false).timeout
func _anda(d: int) -> void:
	var i := sel
	for k in cartas.size():
		i = posmod(i + d, cartas.size()); if not cartas[i].get_meta("limpa", false): break
	if i != sel: sel = i; Sound.toca("vira", -8.0, 1.25)
	_mostra()
func _mostra() -> void:
	for i in cartas.size(): cartas[i].create_tween().tween_property(cartas[i], "scale", Vector3.ONE * (1.14 if i == sel else 0.9), 0.14)
	var t := UiKit.titulo_da(nomes[sel]); hud.objetivo("Limpe: %s%s" % [t, " (ele teme esta)" if Weakness.quanto("escorpiao", nomes[sel]) > 0 else ""])

func _carta(i: int, o: Vector3) -> void:
	var c := Node3D.new(); Game.nivel.add_child(c); c.global_position = o + Vector3((i - (nomes.size() - 1) * 0.5) * VAO, 1.5, 0.55); c.add_child(quadro(UiKit.tx("papel_nota.webp"), Vector2(1.08, 1.45))); var tx: Texture2D = load("res://assets/parchment/%s.png" % nomes[i]); var w := minf(0.86, 1.1 * tx.get_width() / tx.get_height())
	var des := quadro(tx, Vector2(w, w * tx.get_height() / tx.get_width())); des.position.z = 0.012; c.add_child(des); visto(des, 0.35); var manchas: Array = []
	for k in 3: var b := quadro(UiKit.tx("respingo.png"), Vector2.ONE * (1.15 - 0.16 * k)); b.position = Vector3(0.16 * sin(i * 2.1 + k * 2.4), 0.2 * cos(i + k * 2.0), 0.02 + 0.006 * k); b.rotation.z = i * 1.3 + k * 2.1; (b.material_override as StandardMaterial3D).albedo_color = [VENENO, Color("7a30ff"), Color("2a0a5e")][k]; visto(b, 0.9); c.add_child(b); manchas.append(b)
	c.set_meta("des", des); c.set_meta("manchas", manchas); cartas.append(c); c.scale = Vector3.ONE * 0.05; c.create_tween().tween_property(c, "scale", Vector3.ONE, 0.35).set_delay(0.1 * i).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)

func _limpa(i: int, o: Vector3) -> void:
	var c := cartas[i]; var des: MeshInstance3D = c.get_meta("des"); var ms: Array = c.get_meta("manchas"); var q: Vector2 = (des.mesh as QuadMesh).size; var p := c.global_position
	for k in cartas.size(): if k != i: cartas[k].create_tween().tween_property(cartas[k], "scale", Vector3.ONE * 0.62, 0.25)
	c.create_tween().tween_property(c, "scale", Vector3.ONE * 1.5, 0.3).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); hud.objetivo("Redesenhe: " + UiKit.titulo_da(nomes[i])); cam.cena(p + Vector3(-0.35, 0.05, 3.5), p + Vector3(-0.3, 0, 0), 0.7, 38.0); await _seg(0.45)
	Game.cena = true; var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_position = p + Vector3(0, 0, 0.09); var l: Array = []
	for t: Array in PaintRitual.linhas(nomes[i]): l.append(PackedVector2Array(t.map(func(a: Array) -> Vector2: return Vector2((a[0] - 0.5) * q.x, (0.5 - a[1]) * q.y) * 1.5)))
	var est := {"k": 0}; m.rito.sozinho = Game.auto
	await m.rito.conduz(nomes[i], plano, l, func(u: float) -> void:
		visto(des, lerpf(0.35, 1.0, u)); for k in 3: visto(ms[k], 0.9 * (1.0 - smoothstep(0.28 * k, 0.28 * k + 0.42, u))); (ms[k] as Node3D).position.y -= 0.0012
		if int(u * 12.0) > int(est.k): est.k = int(u * 12.0); fx.respingo(p + Vector3(randf_range(-0.5, 0.5), -0.5, 0.2), Vector3.DOWN, 1.6, 6, [VENENO, Color("8a5cff")], 0.10, 0.8, 0.5), 0.62)
	Game.cena = false; m.rito.guarda(); plano.queue_free(); Sound.toca("completo"); fx.clarao(p + Vector3(0, 0, 0.3), 3.0, 0.5, 1.2, 1.4); fx.respingo(p, Vector3.UP, 4.5, 24, InkFx.AZUL, 0.1, 0.8); c.set_meta("limpa", true); Game.invocacoes.limpa_pagina(nomes[i]); Game.aviso.emit("%s: limpa" % UiKit.titulo_da(nomes[i])); j.corpo.base("loco", 0.3); await _seg(0.5); cam.cena(o + Vector3(-0.5, 1.65, 5.9), o + Vector3(-0.5, 1.4, 0), 0.7, 40.0)
