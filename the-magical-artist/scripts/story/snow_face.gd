extends StoryScene
## O boneco de neve ganha um rosto, e quem apagou o outro vem ver (capítulo 22). passo: {x: do boneco, tinge: [até onde a cor volta, até onde ela recua], antes, depois, chega, olha, susto: falas}
func _cena(p: Dictionary) -> void:
	var b: MeshInstance3D = null; for q: MeshInstance3D in Game.nivel.pecas.pl_boneco_liso: if absf(q.position.x - float(p.x)) < 0.6: b = q
	var o := b.position; var cab := o + Vector3(0.0, 1.33, 0.0) * b.scale.x; var nz := b.global_basis.z.normalized(); await j.vai_para(Vector3(o.x - 1.5, 0, 0.3), 3.0); j.vira(o + Vector3(0, 0, 1.4)); cam.cena(cab + Vector3(-0.9, 0.45, 4.9), cab + Vector3(-0.85, -0.25, 0), 1.0, 36.0); await espera(0.7); await falas(p.antes); hud.cala()
	var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_transform = Transform3D(Basis.looking_at(-nz), cab + nz * 0.36); var l: Array = []
	for s: float in [-1.0, 1.0]:
		var a := PackedVector2Array(); for i in 17: var g := PI * (1.0 - i / 16.0); a.append(Vector2(s * 0.11 + 0.055 * cos(g), 0.05 + 0.06 * sin(g)))
		l.append(a)
	var r := PackedVector2Array(); for i in 25: var g := PI * (1.15 + 0.70 * i / 24.0); r.append(Vector2(0.16 * cos(g), 0.00 + 0.15 * sin(g)))
	l.append(r); m.rito.sozinho = Game.auto; await m.rito.conduz("", plano, l, func(_u: float) -> void: pass, 0.30); m.rito.guarda(); plano.queue_free()
	_troca(b, "tl_boneco"); Sound.toca("completo"); fx.clarao(cab + nz * 0.4, 1.8, 0.5, 1.0, 1.2); fx.respingo(cab, Vector3.UP, 3.0, 16, InkFx.AZUL, 0.07, 0.8); m.pinta_mundo(p.tinge[0], 2.2); await espera(0.4); await falas(p.depois); hud.cala(); Sound.musica("", 1.4)
	# sem barulho nenhum, ela já está ali
	var fx0 := o.x + 11.0; var e := BeastBoss.atriz(Game.nivel, Vector3(fx0, chao(fx0), -1.0), -1.0); e.toca("anda", 0.0, 0.8); e.vel = Vector3(-1.9, 0, 0); cam.cena(Vector3(o.x + 1.9, chao(o.x) + 2.0, 10.4), Vector3(o.x + 2.1, chao(o.x) + 1.15, -0.5), 1.6, 42.0)
	for k in 4: await espera(0.55); Sound.toca("passo_golem", -10.0, 1.3)
	e.vel = Vector3.ZERO; e.toca("parado", 0.5); await falas(p.chega); hud.cala(); e.vel = Vector3(-1.9, 0, 0); e.toca("anda", 0.3, 0.8)
	while e.global_position.x > o.x + 3.4: await m.get_tree().physics_frame
	e.vel = Vector3.ZERO; e.toca("hesita", 0.4); cam.cena(Vector3(o.x + 1.2, chao(o.x) + 1.9, 6.4), Vector3(o.x + 1.5, chao(o.x) + 1.35, -0.8), 1.1, 42.0); await espera(1.5)
	e.toca("patada", 0.3, 0.40); await espera(0.95); _troca(b, "pl_boneco_liso"); Sound.toca("papel", 1.0, 0.7); fx.respingo(cab, Vector3(-1, 0.4, 0.5), 3.4, 26, PaperFloor.PAPEIS, 0.12, 1.3, 0.6); m.pinta_mundo(p.tinge[1], 2.6); await espera(1.3); e.toca("parado", 0.5)
	var cf := e.osso("head"); var jo := j.global_position; cam.cena(jo + Vector3(-0.2, 1.7, 7.0), jo + Vector3(1.5, 1.05, -0.6), 1.5, 40.0); e.yaw = deg_to_rad(-50.0); e.toca("hesita", 0.6); j.vira(e.global_position); await falas(p.olha); hud.cala()
	for s: Array in p.susto.slice(0, 1): await diz(s[0], s[1])
	hud.cala(); e.toca("uiva", 0.25); Sound.toca("uivo", 2.0, 0.7); cam.treme(0.9); cam.cena(Vector3(o.x - 0.6, chao(o.x) + 1.3, 8.2), e.global_position + Vector3(-2.6, 1.5, 0), 0.5, 46.0); fx.onda(e.global_position + Vector3(0, 0.1, 0.3), 8.0, Color("b88cff"), 1.1, 0.2); await espera(1.9); await falas(p.susto.slice(1)); hud.cala(); await hud.pincel.cobre(0.4); e.queue_free()

func _troca(b: MeshInstance3D, nome: String) -> void: b.mesh = WorldKit.malha(nome); b.set_surface_override_material(0, WorldKit.nevado(nome))
