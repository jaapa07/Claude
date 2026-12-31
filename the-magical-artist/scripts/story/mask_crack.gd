extends StoryScene
## A máscara vencida racha: o jogador segue a rachadura com o pincel, da testa ao queixo, e ela se parte. Embaixo há outra, ou ninguém.
## passo: {humor, x, vira: a máscara que estava por baixo ("" = nenhuma: é só gente), antes: falas, tracos: [[quem, texto] por pincelada], depois: falas, sai: verdadeiro para ele fugir por cima}

const CORES := {"riso": [Color("7a35ff"), Color("f0d6ff")], "furia": [Color("ff3b22"), Color("ffe0c0")], "choro": [Color("3f8cff"), Color("e6f6ff")]}
static func riscos() -> Array:
	var l: Array = [[Vector2(0.06, 0.36), Vector2(0.01, 0.27), Vector2(0.07, 0.20), Vector2(0.00, 0.12)], [Vector2(0.00, 0.12), Vector2(-0.07, 0.04), Vector2(0.02, -0.03), Vector2(-0.04, -0.10)], [Vector2(-0.04, -0.10), Vector2(0.04, -0.17), Vector2(-0.02, -0.25), Vector2(0.03, -0.36)]]
	return l.map(func(a: Array) -> PackedVector2Array:
		var o := PackedVector2Array(); for i in a.size() - 1: for k in 9: o.append((a[i] as Vector2).lerp(a[i + 1], k / 9.0))
		o.append(a[-1]); return o)

func _cena(p: Dictionary) -> void:
	Game.invocacoes.limpa(); var e: MaskMasterEnemy = (load("res://scripts/story/mask_fight.gd") as GDScript).call("ator", p.x, p.humor); var x := e.global_position.x; var y := chao(x); e.tres_quartos = false; e._alto = 0.0; e.global_position.z = -0.1
	var l := signf(j.global_position.x - x); if l == 0.0: l = -1.0
	if x + l * 1.7 < Game.nivel.limites.x + 6.0: l = 1.0
	var tg := e.create_tween(); tg.tween_property(e, "rotation:y", 0.30 * l, 0.4); e.yaw = 0.30 * l; await j.vai_para(Vector3(x + l * 1.5, y, 0.75), 3.4); j.vira(e.global_position); var c := e.corpo; var o := _rosto(e); cam.cena(o + Vector3(0.5 * l, 0.05, 4.0), o + Vector3(0.45 * l, -0.25, 0), 1.0, 36.0); await espera(0.7); await falas(p.get("antes", [])); hud.cala()
	e.gesto("parado_" + String(p.humor), 0.4); await espera(0.45); o = _rosto(e); var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_position = o + Vector3(0, 0, 0.42)
	var diz_ := func(i: int) -> void:
		Sound.toca("racha_mascara", -4.0 + i, 1.0 - 0.1 * i); cam.treme(0.15 + 0.1 * i); if i < (p.get("tracos", []) as Array).size() and p.tracos[i] != null: hud.voz.ja(p.tracos[i][0], p.tracos[i][1])
	m.rito.sozinho = Game.auto; m.rito.calado = true; m.rito.cores = CORES[p.humor]; m.rito.pincelada.connect(diz_); await m.rito.conduz("", plano, riscos(), func(u: float) -> void: c.rachadura(0.5 + 0.5 * u), 0.34); m.rito.pincelada.disconnect(diz_); m.rito.guarda(); m.rito.calado = false; m.rito.cores = []; plano.queue_free()
	Sound.toca("racha_mascara", 1.0, 0.7); Game.congela(0.10); cam.treme(0.6); c.parte(p.humor); fx.respingo(o, Vector3(0, 0.3, 1), 5.0, 34, e.tinta(), 0.10, 0.9); fx.clarao(o + Vector3(0, 0, 0.3), 2.4, 0.5, 1.0, 1.2); j.corpo.base("loco", 0.3); hud.voz.limpa()
	var vira: String = p.get("vira", "")
	if vira == "": c.rachadura(0.0); await _so_gente(e, l, p); return
	c.poe_mascara(""); e.gesto("troca_" + vira, 0.1); c.ap.seek(0.45); await espera(1.10); e.humor = vira; c.vira(vira, 0.8); c.rachadura(0.0); c.poe_mascara(vira); Sound.toca({"furia": "ruge"}.get(vira, "escorre"), 0.0, 0.8); fx.clarao(_rosto(e), 2.6, 0.5, 1.0, 1.3); cam.treme(0.5); cam.cena(Vector3(x + 0.6 * l, y + 1.9, 7.0), Vector3(x + 0.4 * l, y + 1.5, 0), 0.7, 40.0); await espera(0.5); e.gesto("urra" if vira == "furia" else "chovendo", 0.2); await espera(0.7); await falas(p.get("depois", [])); hud.cala()
	if p.get("sai", false):
		e.gesto("salta", 0.1); Sound.toca("puxa_ar", 0.0, 0.7); await espera(0.35); Sound.toca("vento", 0.0, 0.8); var t := e.create_tween(); t.tween_property(e, "_alto", 9.0, 0.7).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN); fx.respingo(e.global_position, Vector3.UP, 6.0, 26, e.tinta(), 0.16, 0.8); await espera(0.8); Game.combate.tira(e); e.queue_free(); await espera(0.2)

func _rosto(e: MaskMasterEnemy) -> Vector3: return e.corpo.rosto()

## As três caem. De joelhos ele cobre o rosto com as mãos, e quando elas abrem sobrou a máscara que é dele.
func _so_gente(e: MaskMasterEnemy, l: float, p: Dictionary) -> void:
	var x := e.global_position.x; var y := chao(x); if is_instance_valid(m.guarda_chuva): m.guarda_chuva.create_tween().tween_property(m.guarda_chuva, "scale", Vector3.ONE, 1.6).set_trans(Tween.TRANS_SINE)      # encolhe junto com ele
	e.corpo.gente(); e.gesto("cai", 0.1); fx.respingo(Vector3(x, y + 1.0, 0.2), Vector3.UP, 4.4, 40, e.tinta(), 0.16, 1.1); Sound.toca("escorre", 0.0, 0.7); cam.cena(Vector3(x + 0.7 * l, y + 1.35, 4.6), Vector3(x + 0.45 * l, y + 0.95, 0), 1.6, 36.0); await espera(1.7); var o := _rosto(e); cam.cena(o + Vector3(0.12 * l, 0.08, 2.1), o + Vector3(0.10 * l, -0.17, 0), 1.3, 34.0); await espera(1.5); e.gesto("gente", 0.5); await espera(0.5)
	if is_instance_valid(m.chuva): m.chuva.para(2.5)
	await falas(p.get("depois", [])); hud.cala()
