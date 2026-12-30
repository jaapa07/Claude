extends StoryScene
## O gancho do mundo 2: areia dourada escorre de uma página do livro e desenha um papiro fechado, com luz por trás. Ninguém o abre ainda. passo: {x, antes, areia, papiro, fim}

func _cena(p: Dictionary) -> void:
	var x: float = p.x; var y := chao(x); await j.vai_para(Vector3(x, y, 0.5), 2.6); j.vira(Vector3(x + 3.0, y, 0)); var ouro := [Color("b8791a"), Color("ffe08a")]; cam.cena(Vector3(x + 0.5, y + 1.5, 4.4), Vector3(x + 0.4, y + 1.05, 0), 1.1, 36.0); await falas(p.get("antes", [])); hud.cala(); var l := j.corpo.livro.centro()
	for k in 9: fx.respingo(l, Vector3(0.7, 0.2, 0.2), 1.6, 9, ouro, 0.045, 1.1); Sound.toca("folhas", -9.0, 1.6 + 0.05 * k); await espera(0.16)
	await falas(p.areia); hud.cala(); var s := PaintScroll.new(Vector2(2.3, 3.0), "gota"); Game.nivel.add_child(s); s.position = Vector3(x + 3.4, y + 3.7, -0.9); s.rotation.y = -0.35; s._y = y + 3.7; s._abre(0.02); s.esboca(0.0); s.mat.set_shader_parameter("progresso", -0.1); var lz := OmniLight3D.new(); s.add_child(lz); lz.position = Vector3(0, -1.5, 0.9); lz.light_color = Color("ffc35a"); lz.omni_range = 5.5; lz.light_energy = 0.0; lz.create_tween().tween_property(lz, "light_energy", 2.2, 2.0); s.desenrola(1.8); fx.flui(l, func() -> Vector3: return s.global_position, 6, 1.0, "luz", 0.12, 1.4); cam.cena(Vector3(x + 1.5, y + 2.0, 9.0), Vector3(x + 1.7, y + 2.1, 0), 1.4, 42.0); await espera(1.0)
	Sound.toca("portal", -2.0, 0.8); Sound.toca("nota_alta", -4.0, 0.7); fx.clarao(s.global_position + Vector3(0, 0, 0.4), 4.0, 0.8, 0.9, 1.4); for k in 6: fx.respingo(s.global_position + Vector3(randf_range(-1.1, 1.1), -0.1, 0.2), Vector3.DOWN, 1.2, 8, ouro, 0.05, 1.3); await espera(0.18)
	await falas(p.papiro); hud.cala()
	# ele tenta: o traço azul corre pelo papiro e o dourado o devolve
	var pl := Node3D.new(); Game.nivel.add_child(pl); pl.global_position = Vector3(x + 2.3, y + 1.7, 0.2); var tr := PackedVector2Array(); for i in 33: var u := i / 32.0; tr.append(Vector2(lerpf(-0.9, 1.0, u), 0.55 * sin(u * PI)))
	m.rito.sozinho = Game.auto; await m.rito.conduz("", pl, [tr], func(_u: float) -> void: pass, 0.6); m.rito.guarda(); pl.queue_free(); j.corpo.base("loco", 0.3); Sound.toca("nega", -4.0, 0.7); Sound.toca("portal", -6.0, 1.3); fx.clarao(s.global_position + Vector3(0, -0.8, 0.5), 3.0, 0.6, 0.9, 1.3); for k in 4: fx.respingo(s.global_position + Vector3(0, -1.0, 0.3), Vector3(-0.6, 0.2, 0.3), 3.4, 12, ouro, 0.06, 0.8)
	if p.has("nega"): await falas(p.nega); hud.cala()
	Sound.toca("sombra", 0.0, 0.6); penumbra(0.55); await espera(0.6); await falas(p.fim); hud.cala(); anima(penumbra, 0.55, 0.0, 1.0); await espera(0.6)
