extends StoryScene
## O convés: o amigo pede o livro só um instante. As páginas ficam roxas, o papel fecha o convés e a máscara trinca. passo: {x, antes, abre, amigos, revela, fim}
func _cena(p: Dictionary) -> void:
	var v: Villager = m.gente["kellan"]; var x: float = p.x; var y := chao(x); v.segue(0.0); v.poe(Vector3(x + 1.6, y, -0.3), -1.0); await j.vai_para(Vector3(x, y, 0.1), 2.6); j.vira(v.global_position); cam.cena(Vector3(x + 0.8, y + 1.6, 5.0), Vector3(x + 0.8, y + 1.15, -0.4), 1.2, 38.0); Sound.musica("triste", 1.5); await falas(p.antes); hud.cala()
	var c := j.corpo; c.alvo_livro = 1.0; Sound.toca("livro"); await espera(0.9); c.alvo_livro = 0.0; v.gesto("le", 90.0); fx.respingo(v.centro(), Vector3(0, 0.6, 0.6), 2.0, 12, [Color("4f9cff"), Color("bfe8ff")], 0.06, 0.6); await espera(0.7); Sound.musica("", 1.6); cam.cena(Vector3(x + 1.0, y + 1.6, 3.4), Vector3(x + 1.5, y + 1.35, -0.3), 1.6, 36.0); await falas(p.abre); hud.cala()
	for k in 24: fx.flui(v.centro() + Vector3(randf_range(-0.3, 0.3), 0.1, 0.4), func() -> Vector3: return v.centro() + Vector3(randf_range(-6, 6), randf_range(1, 6), randf_range(-3, 1)), 1, 0.9, "tinta", 0.14, 1.4); if k % 6 == 0: Sound.toca("vira", -4.0, 0.8 + 0.03 * k); await espera(0.05)
	Sound.toca("copia", 0.0, 0.6); cam.treme(0.8); _muro_de_papel(x - 5.4, y); _muro_de_papel(x + 18.0, y); for q: String in m.gente: if q != "kellan": (m.gente[q] as Villager).segue(0.0); (m.gente[q] as Villager).poe(Vector3(x - 9.0 - 1.1 * (m.gente.keys().find(q)), y, -1.2), 1.0)
	cam.cena(Vector3(x - 2.4, y + 2.2, 9.0), Vector3(x - 2.0, y + 1.5, -0.6), 0.9, 44.0); await espera(0.8); await falas(p.amigos); hud.cala(); j.vira(v.global_position); cam.cena(Vector3(x + 0.5, y + 1.7, 4.2), Vector3(x + 1.2, y + 1.35, -0.3), 1.2, 38.0); await falas(p.revela); hud.cala()
	v._para(); var no := BoneAttachment3D.new(); v.skel.add_child(no); no.bone_name = "head"; cam.cena(v.global_position + Vector3(-0.25, 1.66, 1.7), v.global_position + Vector3(0, 1.56, 0), 0.9, 36.0); v.rotation.y = -0.2; await espera(0.8); CopyBoss.veste(no, v.modelo, v.mats, false); Sound.toca("racha_mascara", 1.0, 0.8); Game.congela(0.08); cam.treme(0.5); await espera(0.9); await falas(p.fim); hud.cala(); v.visible = false

static func _muro_de_papel(x: float, y: float) -> void:
	for i in 7:
		var n := quadro(UiKit.tx("papel_nota.webp"), Vector2(1.5, 2.0), 0.9); n.add_to_group("muro_de_papel"); Game.nivel.add_child(n); (n.material_override as StandardMaterial3D).cull_mode = BaseMaterial3D.CULL_DISABLED; n.position = Vector3(x + randf_range(-0.25, 0.25), y - 2.2, 1.6 - i * 0.75); n.rotation = Vector3(0, 1.2 + randf_range(-0.2, 0.2), randf_range(-0.2, 0.2))
		n.create_tween().tween_property(n, "position:y", y + 1.0 + (i % 3) * 0.7, 0.5 + 0.06 * i).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
static func tira_muros() -> void:
	for n: Node3D in Game.nivel.get_tree().get_nodes_in_group("muro_de_papel"): var tw := n.create_tween(); tw.tween_property(n, "position", n.position + Vector3(randf_range(-6, 6), 6.0, -14.0), 1.8).set_trans(Tween.TRANS_SINE); tw.tween_callback(n.queue_free)
