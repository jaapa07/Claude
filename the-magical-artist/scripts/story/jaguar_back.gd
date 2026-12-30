extends StoryScene
## O menino mostra a onça de madeira e o Sakray risca de novo a que se perdeu. A última pata quem pinta é o menino (capítulo 6).

func _cena(p: Dictionary) -> void:
	var r := (Game.nivel as WorldLevel).pista; var o := r.montaria; var c: Villager = m.gente[p.quem]; var a := Vector3(p.x, chao(p.x), 0.0); m.entra_cena(); hud.cala(); c.segue(0.0); c.vai(a.x + 2.6); await j.vai_para(a + Vector3(-1.9, 0, 0.7), 3.0); j.vira(a)
	o.visible = true; o.global_position = a; o.lado = 1.0; o.yaw = o.olha_y; o.anda(0.0); o.poe_some(1.0); await espera(0.5); c.lado = -1.0; cam.cena(a + Vector3(0.3, 1.35, 6.6), a + Vector3(0.3, 0.85, 0.0), 0.9, 38.0)
	var q := Node3D.new(); m.add_child(q); q.global_position = a + Vector3(0.1, 0.95, 0.75); var l: Array = []
	for t: Array in PaintRitual.linhas("onca"):
		var v := PackedVector2Array()
		for k: Array in t: v.append(Vector2(float(k[0]) - 0.5, 0.5 - float(k[1])) * 2.0)
		l.append(v)
	var boneca := WorldKit.peca("onca_pedra"); m.add_child(boneca); boneca.scale = Vector3.ONE * 0.26; boneca.global_position = Vector3(a.x + 2.15, a.y, 0.5); boneca.rotation.y = -0.9; Sound.toca("pouso", -12.0, 1.6)
	var diz_ := func(i: int) -> void: if i > 0 and i <= (p.falas as Array).size(): hud.voz.ja(p.falas[i - 1][0], p.falas[i - 1][1], 2.4)
	m.rito.pincelada.connect(diz_); m.rito.sozinho = Game.auto; await m.rito.conduz("", q, l, func(u: float) -> void: o.poe_some(1.0 - u * 0.75)); m.rito.pincelada.disconnect(diz_); m.rito.guarda()
	var pata := o.corpo.osso("paw_L" if o.corpo.skel.find_bone("paw_L") >= 0 else "jaw"); pata.y = maxf(pata.y, a.y + 0.2); c.vai(a.x + 1.5); await espera(0.7); Sound.toca("pena", 0.0, 1.3); fx.flui(c.centro(), func() -> Vector3: return pata, 6, 0.6, "tinta", 0.08, 0.3); await espera(0.7); fx.respingo(pata, Vector3.UP, 2.6, 14, InkFx.AZUL, 0.08, 0.6)
	o.poe_some(0.0); Sound.toca("completo"); o.gesto("ruge", 0.9); Sound.toca("ruge", 0.0, 1.0); cam.treme(0.3); fx.clarao(o.centro() + Vector3(0, 0, 0.6), 4.0, 0.6, 1.0, 1.4); fx.onda(a, 5.0); var de := 10000.0 + a.x + 60.0 - 0.34 * a.y; var ate := 10000.0 + a.x - 18.0 - 0.34 * a.y; anima(m._poe_cor, de, ate, 2.6); m.frente = ate; await espera(2.4); Sound.toca("ronrona")
	await falas(p.fim); hud.cala(); q.queue_free(); boneca.queue_free(); o.global_position.z = -1.7; o.anda(0.0); j.corpo.base("loco", 0.3); Game.invocacoes.descanso.zera(); Game.mudou.emit(); await m.sai_cena(0.8)
