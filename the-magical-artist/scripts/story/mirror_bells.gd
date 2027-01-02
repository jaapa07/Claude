extends StoryScene
## A primeira lição do espelho, sem perigo nenhum (capítulo 25): sininhos pendurados que só existem do outro lado. Bate-se no ar, onde o reflexo está, e o sino passa para cá.
## passo: {sinos: [x...], falas: {"1": [quem, texto], ...}, dica: [quem, texto]: depois de dois golpes no vazio, ou de 12 s sem acertar}
func _cena(p: Dictionary) -> void:
	var e := Mirror.daqui(); var l: Array = []
	for x: float in p.sinos: var n := WorldKit.peca("ep_sino"); Game.nivel.add_child(n); n.position = Vector3(x, chao(x) + 2.35, -0.5); n.scale = Vector3.ONE * 1.5; n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; e.reflete(n, "so_la"); l.append({"no": n, "x": x, "ok": false})
	var falta := l.size(); var parado := 0.0; var vazios := 0; var batia := false; var sem := 0.0; var notas := [1.0, 1.125, 1.26, 1.5]
	while falta > 0 and m.is_inside_tree():
		await m.get_tree().physics_frame; var dt := m.get_physics_process_delta_time(); parado += dt; sem += dt; var perto: Dictionary = {}
		for q: Dictionary in l: if not q.ok and (perto.is_empty() or absf(q.x - j.global_position.x) < absf(perto.x - j.global_position.x)): perto = q
		var d: float = perto.x - j.global_position.x; m.alvo_x = perto.x - 0.9; m.pede = "atacar" if absf(d) < 1.5 and d * j.lado > 0.0 and not m._pintando else ""
		if parado > 7.0: parado = 5.4; fx.onda(Vector3(perto.x, chao(perto.x) + 0.05, 0.1), 0.9, Color("dff3ff"), 0.9, 0.08)
		var a := j.arma; var bate := a.estado in [MindWeapon.GOLPE, MindWeapon.GUIA, MindWeapon.PESADO] and absf(d) < 1.9 and (d * j.lado > -0.3 or absf(d) < 0.7); if a.estado in [MindWeapon.GOLPE, MindWeapon.PESADO] and not batia and not bate: vazios += 1
		batia = a.estado in [MindWeapon.GOLPE, MindWeapon.PESADO]
		if (vazios >= 2 or sem > 12.0) and p.has("dica") and not hud.voz.ocupada(): vazios = -4; sem = -8.0; hud.voz.ja(p.dica[0], p.dica[1])
		if not bate: continue
		perto.ok = true; falta -= 1; parado = 0.0; sem = 0.0; vazios = 0; m.pede = ""; var n: Node3D = perto.no; var k := l.size() - falta; await m.get_tree().create_timer(0.16, false).timeout; e.poe_modo(n, "igual"); var c := n.position + Vector3(0, -0.6, 0.2); Sound.toca("sininho", 0.0, notas[(k - 1) % 4]); Sound.toca("completo", -9.0); fx.clarao(c, 2.8, 0.4, 1.2, 1.4); fx.onda(Vector3(c.x, chao(c.x) + 0.05, 0.2), 1.8, Color("ffe2a0"), 0.6, 0.12); fx.respingo(c, Vector3.UP, 2.6, 16, InkFx.AZUL, 0.08, 0.7)
		var tw := n.create_tween(); for i in 7: tw.tween_property(n, "rotation:z", 0.34 * pow(0.68, i) * (1.0 if i % 2 == 0 else -1.0), 0.17).set_trans(Tween.TRANS_SINE)
		if p.get("falas", {}).has(str(k)): hud.voz.ja(p.falas[str(k)][0], p.falas[str(k)][1])
	m.alvo_x = INF; m.pede = ""; await espera(0.6)
