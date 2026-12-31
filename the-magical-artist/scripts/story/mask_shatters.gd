extends StoryScene
## O original: a máscara se parte, a caveira olha de volta e o Copiador se levanta de dentro do amigo. passo: {x, antes, caiu, depois}
func _cena(p: Dictionary) -> void:
	Game.invocacoes.limpa(); var e := m.chefe_e; if is_instance_valid(e): Game.combate.tira(e); e.queue_free()
	var x: float = p.x; var y := chao(x); var v: Villager = m.gente["kellan"]; v.segue(0.0); v.visible = true; v.poe(Vector3(x, y, -0.4), -1.0); for q in v.skel.get_children(): if q is BoneAttachment3D: q.queue_free()
	var no := BoneAttachment3D.new(); v.skel.add_child(no); no.bone_name = "head"; CopyBoss.veste(no, v.modelo, v.mats, true); v.gesto("triste", 90.0); await j.vai_para(Vector3(x - 2.8, y, 0.4), 3.0); j.vira(v.global_position); cam.cena(Vector3(x - 0.9, y + 1.6, 4.6), Vector3(x - 0.6, y + 1.25, -0.4), 1.0, 38.0); Sound.musica("", 1.2); await falas(p.antes); hud.cala()
	v._para(); v.toca("parado"); cam.cena(Vector3(x - 0.2, y + 1.66, 1.35), Vector3(x, y + 1.58, -0.4), 1.4, 36.0); v.create_tween().tween_property(v, "rotation:y", -0.15, 0.6); await espera(1.3); CopyBoss.veste(no, v.modelo, v.mats, true, "racha"); for k in 4: Sound.toca("racha_mascara", -4.0 + k * 1.6, 1.1 - 0.12 * k); cam.treme(0.15 + 0.12 * k); await espera(0.28)
	Game.congela(0.12); fx.clarao(v.global_position + Vector3(0, 1.6, 0.4), 2.6, 0.6, 1.2, 1.2); await espera(2.0); await falas(p.caiu); hud.cala()
	Sound.toca("sombra", 0.0, 0.7); cam.cena(Vector3(x - 1.6, y + 1.5, 9.0), Vector3(x - 0.6, y + 2.0, -0.6), 1.6, 42.0); Game.nivel.mar.agita = 1.5
	for k in 22:
		fx.respingo(Vector3(x + randf_range(-0.7, 0.7), y + 0.12 * k, 0.0), Vector3.UP, 4.0, 7, InkFx.SOMBRA, 0.2, 0.8); if k == 12: v.visible = false; fx.clarao(Vector3(x, y + 1.6, 0.4), 6.0, 0.7, 1.4, 1.6); Sound.toca("ruge", -2.0, 0.6); cam.treme(1.0); _surge(x, y)
		await espera(0.07)
	await espera(1.6); await falas(p.depois); hud.cala(); if is_instance_valid(_c): _c.queue_free()

var _c: Node3D
func _surge(x: float, y: float) -> void:
	_c = ator(Vector3(x, y, -0.6), "ergue"); _c.scale = Vector3.ONE * 0.3; _c.create_tween().tween_property(_c, "scale", Vector3.ONE * 1.05, 0.5).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
## Um Copiador de cena, que não luta.
static func ator(onde: Vector3, clip: String) -> Node3D:
	var b := CopyBoss.new(); b.tipo = "copiador"; b.hostil = false; b.segura = true; Game.combate.add_child(b); b.global_position = onde; b.set_physics_process(false); b.lado = -1.0; b.yaw = -0.8; b.rotation.y = -0.8; b.toca(clip, 0.0); return b
