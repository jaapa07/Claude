extends StoryScene
## A mão do mestre (capítulo 16): ela faz a curva com medo, e a mão dele, só a mão e a manga, vai junto na segunda vez.
## passo: {x, y, desenho (página), tracos, antes, meio, depois}
func _cena(p: Dictionary) -> void:
	var o := Vector3(p.x, chao(p.x) + float(p.get("y", 1.7)), -0.7); var folha := quadro(UiKit.tx("papel_nota.webp"), Vector2(1.7, 2.1)); Game.nivel.add_child(folha); folha.global_position = o; await j.vai_para(Vector3(p.x - 1.7, 0, 0.5), 2.6); j.vira(o); cam.cena(o + Vector3(-0.3, 0.05, 4.7), o + Vector3(-0.2, -0.1, 0), 1.0, 38.0); await falas(p.get("antes", [])); hud.cala()
	var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_position = o + Vector3(0, 0, 0.12); var l: Array = []
	for t: Array in p.tracos: l.append(LEARN._macio(PackedVector2Array(t.map(func(a: Array) -> Vector2: return Vector2(a[0], a[1])))))
	var medo: Array = [l[0].slice(0, int(l[0].size() * 0.55))]; m.rito.sozinho = Game.auto; await m.rito.conduz("", plano, medo, func(_u: float) -> void: pass, 0.7); Sound.toca("desfaz", -4.0, 0.8); await espera(0.3); m.rito.guarda(); await falas(p.get("meio", [])); hud.cala()
	var tm: Texture2D = load("res://assets/story/mestre_mao.webp"); var mao := quadro(tm, Vector2(2.6, 2.6 * tm.get_height() / tm.get_width())); Game.nivel.add_child(mao); mao.global_position = o + Vector3(3.4, 0.3, 0.45); visto(mao, 0.0); mao.sorting_offset = 4.0
	var tw := mao.create_tween().set_parallel(true); tw.tween_property(mao, "material_override:albedo_color:a", 1.0, 0.6); tw.tween_property(mao, "global_position", _junto(o, l, 0.0), 1.0).set_trans(Tween.TRANS_SINE); Sound.toca("vira", -6.0, 0.7); await espera(1.05)
	var alvo := {"p": _junto(o, l, 0.0)}; var segue := func() -> void: if is_instance_valid(mao): mao.global_position = mao.global_position.lerp(alvo.p, 0.16)
	m.get_tree().process_frame.connect(segue); await m.rito.conduz("", plano, l, func(u: float) -> void: alvo.p = _junto(o, l, u), 0.7); m.get_tree().process_frame.disconnect(segue)
	Sound.toca("completo"); fx.clarao(o + Vector3(0, 0, 0.3), 2.8, 0.5, 1.2, 1.2); m.rito.guarda(); plano.queue_free(); var tx: Texture2D = load("res://assets/parchment/%s.png" % p.desenho); var des := quadro(tx, Vector2(1.35, 1.35 * tx.get_height() / tx.get_width())); des.position.z = 0.02; folha.add_child(des); visto(des, 0.0); des.create_tween().tween_property(des, "material_override:albedo_color:a", 1.0, 0.9)
	var sai := mao.create_tween().set_parallel(true); sai.tween_property(mao, "global_position:x", o.x + 3.6, 1.2).set_trans(Tween.TRANS_SINE); sai.tween_property(mao, "material_override:albedo_color:a", 0.0, 1.1); await espera(1.0); await falas(p.get("depois", [])); mao.queue_free(); folha.queue_free(); j.corpo.base("loco", 0.3)

const LEARN := preload("res://scripts/story/learn_page.gd")
## Onde fica a mão quando o traço está em `u`: a ponta do pincel dela (canto de baixo, à esquerda) encosta no papel.
static func _junto(o: Vector3, l: Array, u: float) -> Vector3:
	var k := clampf(u, 0.0, 0.999) * l.size(); var t: PackedVector2Array = l[int(k)]; var q := t[int(fmod(k, 1.0) * (t.size() - 1))]; return o + Vector3(q.x + 1.23, q.y + 0.74, 0.45)
