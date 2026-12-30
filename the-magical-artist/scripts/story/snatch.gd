extends StoryScene
## A mão que desce do teto e tira alguém de cena. passo: {quem, x, z, antes, meio: [quem, texto], depois}

func _cena(p: Dictionary) -> void:
	var v: Villager = m.gente[p.quem]; v.segue(0.0); var x: float = p.x; var y := chao(x); v.vai(x); await j.vai_para(Vector3(x - 3.0, y, 0.4), 3.0); j.vira(v.global_position); cam.cena(Vector3(x - 0.6, y + 1.9, 8.2), Vector3(x - 0.6, y + 1.5, 0), 0.9, 40.0); await falas(p.get("antes", []))
	hud.cala(); var e: StagehandEnemy = Game.combate.cria("contrarregra", Vector3(x + 0.4, y, 0), {"espera_cena": true, "arena": Vector2(x - 8.0, x + 8.0)}); e.poe_em(Vector3(x + 0.4, 0, -1.1)); e.muda("espera"); e.quer = Vector3(x + 0.4, 0, -0.9); e.segura = true; e.sobe = 5.0; Sound.toca("fio", 0.0, 0.5); var tw := e.create_tween(); tw.tween_property(e, "sobe", 1.0, 0.9).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	var c := v.global_position; for k in 45: e.maos.R = c + Vector3(-0.25, 2.4 - 0.014 * k, 0.1); e.maos.L = c + Vector3(0.45, 2.7 - 0.016 * k, -0.2); await m.get_tree().process_frame
	v.olha(c + Vector3(0, 3, 1)); if p.has("meio"): hud.voz.ja(p.meio[0], p.meio[1])
	e.maos.R = c + Vector3(-0.18, 1.0, 0.25); e.maos.L = c + Vector3(0.22, 1.0, -0.1); await espera(0.9); Sound.toca("bote", 0.0, 0.7); cam.treme(0.5); fx.respingo(c + Vector3(0, 0.8, 0.2), Vector3.UP, 4.0, 16, InkFx.SOMBRA, 0.12, 0.6); j.corpo.gesto("comandar", 0.05)
	var t := e.create_tween(); t.tween_property(e, "sobe", 7.5, 0.75).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN); var g := 0.0
	while g < 0.78: g += m.get_process_delta_time(); var k := e.corpo + Vector3(-0.1, 0.6, 0.35); e.maos.R = k + Vector3(-0.2, 0.2, 0.1); e.maos.L = k + Vector3(0.25, 0.2, 0); v.global_position = v.global_position.lerp(k + Vector3(0, -0.8, 0), 0.35); await m.get_tree().process_frame
	v.poe(Vector3(-90, 0, -1)); Game.combate.tira(e); e.queue_free(); cam.treme(0.4); Sound.toca("tampa", 0.0, 0.6); j.corpo.solta_gesto(); await espera(0.5); await falas(p.get("depois", []))
