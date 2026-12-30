extends StoryScene
## A porta do castelo é uma máscara sem boca. Só abre quando alguém a faz sorrir: o jogador risca o sorriso. passo: {x, y, z, antes, risco: [quem, texto], depois}

func _cena(p: Dictionary) -> void:
	var o := Vector3(p.x, chao(p.x) + float(p.y), p.z); await j.vai_para(Vector3(p.x - 1.4, chao(p.x), -2.6), 3.0); j.vira(o)
	var f: MaskFace = Game.nivel.get_node_or_null("porta_mascara"); if f == null: f = pendura(p)
	cam.cena(o + Vector3(1.3, -0.35, 8.4), o + Vector3(0.1, -0.35, 0), 1.2, 36.0); await falas(p.get("antes", [])); hud.cala(); hud.acaba_pressa()
	var plano := Node3D.new(); f.add_child(plano); plano.position.z = 0.03; m.rito.sozinho = Game.auto; await m.rito.conduz("", plano, [f.riscos[2]], func(u: float) -> void: f.leva((2.0 + u) / 3.0), 1.0); m.rito.larga_pincel(); m.rito.guarda(); f.leva(1.0); plano.queue_free()
	Sound.toca("completo"); fx.clarao(o + Vector3(0, -0.4, 0.6), 4.2, 0.5, 1.0, 1.3); if p.has("risco"): hud.voz.ja(p.risco[0], p.risco[1])
	await espera(0.5); Sound.toca("riso", 1.0, 0.7); var tw := f.create_tween(); for k in 6: tw.tween_property(f, "rotation:z", 0.10 * (1 if k % 2 == 0 else -1), 0.09)
	tw.tween_property(f, "rotation:z", 0.0, 0.08); cam.treme(0.4); await espera(0.8); await falas(p.get("depois", [])); hud.cala()
	Sound.toca("porta", 1.0, 0.6); var t2 := f.create_tween().set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN); t2.tween_property(f, "position:y", f.position.y + 5.0, 0.8); await espera(0.5)

static func pendura(p: Dictionary) -> MaskFace:
	var f := MaskFace.new(); f.name = "porta_mascara"; f.riscos = [Footprints.liso([Vector2(-0.27, 0.06), Vector2(-0.18, 0.13), Vector2(-0.09, 0.06)]), Footprints.liso([Vector2(0.09, 0.06), Vector2(0.18, 0.13), Vector2(0.27, 0.06)]), Footprints.liso([Vector2(-0.23, -0.13), Vector2(-0.12, -0.25), Vector2(0.0, -0.28), Vector2(0.12, -0.25), Vector2(0.23, -0.13)])]; f.tintas = ["1a1636", "1a1636", "c2394a"]; Game.nivel.add_child(f); f.scale = Vector3.ONE * float(p.get("escala", 3.3)); f.global_position = Vector3(p.x, Game.nivel.altura(p.x) + float(p.y), p.z); f.leva(2.0 / 3.0); return f
