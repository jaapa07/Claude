extends StoryScene
## O Contrarregra vencido levanta o próprio véu, entrega o que guardava e agradece à plateia. Embaixo do véu há um rosto em branco: o jogador é quem o pinta. passo: {x, veu: [falas], rosto: [uma fala por pincelada], entrega: [falas], fim: [falas]}

func _cena(p: Dictionary) -> void:
	var e: StagehandEnemy = null; Game.invocacoes.limpa()
	for q in Game.combate.inimigos: if q is StagehandEnemy: e = q
	var x: float = p.x; var y := chao(x)
	if e == null: e = Game.combate.cria("contrarregra", Vector3(x, y, 0), {}); e.poe_em(Vector3(x, 0, -0.6)); e.rendido = true; e.muda("caido")
	Sound.musica("exploracao", 2.4); e.quer = Vector3(x, 0, -0.7); await j.vai_para(Vector3(x - 2.9, y, 0.7), 3.0); j.vira(Vector3(x, y, 0)); cam.cena(Vector3(x - 0.9, y + 1.7, 7.2), Vector3(x - 0.7, y + 1.15, 0), 1.2, 38.0); await espera(1.0)
	e.estado = "espera"; e.maos.L = Vector3.INF; e.maos.R = Vector3.INF; e.baixo = 1.0; await espera(1.0); e.quieto = true; _rosto(e); var tw := e.create_tween(); tw.tween_property(e, "_sem_capuz", 1.0, 1.4).set_trans(Tween.TRANS_SINE); Sound.toca("papel", -2.0, 0.7); await espera(1.5); await falas(p.get("veu", [])); hud.cala(); await _pinta_rosto(e, p.get("rosto", []))
	var f := MaskFace.new(true); Game.nivel.add_child(f); f.scale = Vector3.ONE * 0.46; var de := e.corpo + Vector3(-0.4, 1.3, 0.8); f.global_position = de; e.maos.R = Vector3(x - 1.5, y + 1.05, 0.7); Sound.toca("nota_alta", -8.0, 0.8); var t2 := f.create_tween(); t2.tween_property(f, "global_position", Vector3(x - 1.55, y + 1.42, 0.85), 1.0).set_trans(Tween.TRANS_SINE); await espera(1.1); fx.clarao(f.global_position, 1.6, 0.6, 0.6, 0.8); await falas(p.get("entrega", [])); hud.cala()
	var t3 := f.create_tween().set_parallel(); t3.tween_property(f, "global_position", j.corpo.livro.centro(), 0.6); t3.tween_property(f, "scale", Vector3.ONE * 0.05, 0.6); t3.chain().tween_callback(f.queue_free); Sound.toca("papel", -4.0, 1.2); e.maos.R = Vector3.INF; await espera(0.8)
	e.reverencia = 1.0; for k in 5: Sound.toca("tampa", -6.0, randf_range(1.1, 1.6)); await espera(0.12)
	await espera(0.9); await falas(p.get("fim", [])); hud.cala(); e.reverencia = 0.0; Sound.toca("fio", 0.0, 0.7); var t4 := e.create_tween(); t4.tween_method(func(v: float) -> void: e.rig.param("azul", v), 0.0, 1.0, 0.8); t4.tween_method(func(v: float) -> void: e.rig.param("derrete", v), 0.0, 1.0, 1.0); await espera(1.7); fx.respingo(e.corpo + Vector3(0, 1.0, 0), Vector3.UP, 4.0, 26, InkFx.AZUL, 0.12, 1.0); Game.combate.tira(e); e.queue_free(); await espera(0.3)

var _f: MaskFace
## A cara lisa que estava embaixo do pano, presa à cabeça dele.
func _rosto(e: StagehandEnemy) -> void:
	var b := BoneAttachment3D.new(); e.rig.skel.add_child(b); b.bone_name = "cabeca"; _f = MaskFace.new(); _f.riscos = [Footprints.liso([Vector2(-0.20, 0.11), Vector2(-0.12, 0.03), Vector2(-0.04, 0.11)]), Footprints.liso([Vector2(0.08, 0.11), Vector2(0.16, 0.03), Vector2(0.24, 0.11)]), Footprints.liso([Vector2(-0.08, -0.07), Vector2(-0.03, -0.13), Vector2(0.03, -0.15), Vector2(0.09, -0.13), Vector2(0.14, -0.07)])]; _f.tintas = ["1f3f9c", "1f3f9c", "2456c8"]
	b.add_child(_f); _f.scale = Vector3.ONE * 0.62; _f.position = Vector3(0, 0.22, 0.34)

func _pinta_rosto(e: StagehandEnemy, l: Array) -> void:
	var o := _f.global_position; cam.cena(o + Vector3(-0.45, 0.1, 2.5), o + Vector3(-0.22, -0.06, 0), 0.9, 34.0); await espera(0.5); var diz_ := func(i: int) -> void: if i < l.size() and l[i] != null: hud.voz.ja(l[i][0], l[i][1])
	m.rito.sozinho = Game.auto; m.rito.pincelada.connect(diz_); await m.rito.conduz("", _f, _f.riscos, _f.leva, 0.34); m.rito.pincelada.disconnect(diz_); m.rito.guarda(); _f.leva(1.0); Sound.toca("completo"); fx.clarao(_f.global_position + Vector3(0, 0, 0.3), 1.8, 0.5, 0.9, 1.2); j.corpo.base("loco", 0.3); await espera(0.9); hud.cala()
	e.quieto = false; cam.cena(Vector3(e.corpo.x - 0.9, chao(e.corpo.x) + 1.7, 7.2), Vector3(e.corpo.x - 0.7, chao(e.corpo.x) + 1.15, 0), 0.9, 38.0)
