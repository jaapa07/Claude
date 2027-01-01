extends HandGame
## Siga a carta (capítulo 13): quatro páginas viradas trocam de lugar em cima de um pano, e o jogador diz onde está a pedida. Ensina a achar a página certa com o livro borrado.
## Sem relógio. Errou, a carta certa pisca e a mesma rodada volta mais devagar. Depois de dois erros, ela treme na hora de escolher.
## passo: {quem, x, paginas: [4 nomes], rodadas: [{acha: nome, trocas, seg}], certo: [[quem, texto]...], errou: [quem, texto], sussurro: [quem, texto], fim: falas}

const VAO := 0.98
var cartas: Array[Node3D] = []
var nomes: Array = []
var sel := 0
var _solto := true                             # a alavanca voltou ao meio: uma carta por empurrão
var _meio: Vector3

func _cena(p: Dictionary) -> void:
	var o := Vector3(p.x, chao(p.x), 0.0); await comeca(o - Vector3(2.9, 0, 0.2), o); _meio = o + Vector3(0, 1.35, 0.7); cam.cena(o + Vector3(0, 1.75, 6.0), o + Vector3(0, 1.3, 0), 0.9, 38.0); nomes = p.paginas.duplicate(); for i in nomes.size(): _carta(i)
	var n := 0
	while n < p.rodadas.size():
		var r: Dictionary = p.rodadas[n]; var erros := 0
		while true:
			await _vira(true); hud.objetivo("Siga %s %s" % ["a" if r.acha in ["onca", "espada", "lanterna", "mascara", "muralha", "ancora", "copia"] else "o", SummonManager.ficha(r.acha).titulo]); await _seg(1.5 + 0.4 * erros); var brilha: Node3D = cartas[nomes.find(r.acha)]; await _pulsa(brilha); await _vira(false); await _seg(0.4); var alvo := brilha
			for k in int(r.trocas): await _troca(k + n * 5 + erros, float(r.seg) * (1.0 + 0.45 * erros))
			hud.dica("atacar", "Direção escolhe, ataque vira a carta"); sel = 1; var foi := false; _mostra_sel()
			while not foi:
				await passa(); var l := _na_ordem(); var quer := l.find(alvo); m.pede = ""
				if Game.auto or Game.pedido("robo") and not Game.pedido("maluco"): sel = quer; _mostra_sel(); m.pede = "atacar"
				if erros >= 2: alvo.rotation.z = 0.07 * sin(Time.get_ticks_msec() * 0.018)                # depois de dois erros a carta certa treme, como a gota do livro
				var dx := Game.direcao().x; var vai := int(signf(dx)) if absf(dx) > 0.5 and _solto else 0; _solto = absf(dx) < 0.3 or _solto and vai == 0
				if vai != 0: _solto = false; sel = clampi(sel + vai, 0, l.size() - 1); Sound.toca("vira", -8.0, 1.25); _mostra_sel()
				foi = Input.is_action_just_pressed("atacar")
			alvo.rotation.z = 0.0; m.pede = ""; hud.tira_dica(); var ok: bool = _na_ordem()[sel] == alvo; await _vira(true); for c in cartas: c.scale = Vector3.ONE
			if ok: Sound.toca("completo", -3.0); fx.clarao(alvo.global_position + Vector3(0, 0, 0.2), 2.4, 0.4, 1.1, 1.2); var f: Array = p.certo[mini(n, p.certo.size() - 1)]; hud.voz.ja(f[0], f[1]); await _seg(1.8); break
			erros += 1; Sound.toca("nega"); var f2: Array = p.errou if erros < 2 else p.sussurro; hud.voz.ja(f2[0], f2[1]); await _pulsa(alvo); await _seg(1.2)
		n += 1
	for c in cartas: c.queue_free()
	await acaba(); if p.has("fim"): m.entra_cena(); await falas(p.fim); hud.cala()

func _seg(s: float) -> void: await m.get_tree().create_timer(s * (0.4 if Game.auto else 1.0), false).timeout
func _lugar(i: int) -> Vector3: return _meio + Vector3((i - (nomes.size() - 1) * 0.5) * VAO, 0, 0)
func _na_ordem() -> Array: var l := cartas.duplicate(); l.sort_custom(func(a: Node3D, b: Node3D) -> bool: return a.global_position.x < b.global_position.x); return l
func _carta(i: int) -> void:
	var c := Node3D.new(); Game.nivel.add_child(c); c.global_position = _lugar(i); var fr := quadro(UiKit.tx("papel_nota.webp"), Vector2(0.8, 1.1)); c.add_child(fr); var tx: Texture2D = load("res://assets/parchment/%s.png" % nomes[i]); var h := 0.72; var w := minf(h * tx.get_width() / float(tx.get_height()), 0.7); h = w * tx.get_height() / float(tx.get_width())
	var des := quadro(tx, Vector2(w, h)); des.position.z = 0.012; c.add_child(des); var tras := quadro(UiKit.tx("papel_nota.webp"), Vector2(0.8, 1.1), 0.5); (tras.material_override as StandardMaterial3D).albedo_color = Color(0.30, 0.24, 0.62); tras.position.z = -0.012; tras.rotation.y = PI; c.add_child(tras)
	var gota := quadro(UiKit.tx("enso.png"), Vector2(0.5, 0.5)); gota.position.z = -0.024; gota.rotation.y = PI; c.add_child(gota); cartas.append(c); c.scale = Vector3.ONE * 0.05; c.create_tween().tween_property(c, "scale", Vector3.ONE, 0.35).set_delay(0.08 * i).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
func _vira(frente: bool) -> void:
	Sound.toca("vira", -4.0); for c in cartas: c.create_tween().tween_property(c, "rotation:y", 0.0 if frente else PI, 0.35).set_trans(Tween.TRANS_SINE)
	await _seg(0.45)
func _pulsa(c: Node3D) -> void: var tw := c.create_tween(); tw.tween_property(c, "scale", Vector3.ONE * 1.18, 0.18); tw.tween_property(c, "scale", Vector3.ONE, 0.22); await _seg(0.45)
func _troca(k: int, seg: float) -> void:
	var l := _na_ordem(); var i := (k * 5 + 1) % l.size(); var q := (i + 1 + k % 2) % l.size(); var a: Node3D = l[i]; var b: Node3D = l[q]; var pa := a.global_position; var pb := b.global_position; var u := 0.0; Sound.toca("papel", -8.0, 1.2)
	while u < 1.0: await passa(); u = minf(u + dt() / seg, 1.0); var s := smoothstep(0.0, 1.0, u); a.global_position = pa.lerp(pb, s) + Vector3(0, 0.55 * sin(PI * s), 0.25 * sin(PI * s)); b.global_position = pb.lerp(pa, s) - Vector3(0, 0.45 * sin(PI * s), 0.2 * sin(PI * s))
func _mostra_sel() -> void: var l := _na_ordem(); for i in l.size(): (l[i] as Node3D).create_tween().tween_property(l[i], "scale", Vector3.ONE * (1.22 if i == sel else 0.94), 0.12)
