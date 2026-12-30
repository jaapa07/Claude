extends StoryScene
## Uma poça de tinta parada no escuro. O jogador desenha nela o contorno da lua: o reflexo acende e o Azul que estava dormindo sobe para o livro.
## passo: {x, z, falas}

const LARGO := 1.15

func _cena(p: Dictionary) -> void:
	var c := j.corpo; var x: float = p.x; var o := Vector3(x, chao(x) + 0.05, p.get("z", 0.5)); var s := -1.0 if j.global_position.x < x else 1.0; hud.cala()
	var no := Node3D.new(); m.mundo.add_child(no); no.global_position = o; no.rotation.x = -PI / 2
	var agua := quadro(UiKit.tx("respingo.png"), Vector2(3.6, 3.2)); no.add_child(agua); var ma: StandardMaterial3D = agua.material_override; ma.albedo_color = Color(0.05, 0.10, 0.36, 0.0); m.create_tween().tween_property(ma, "albedo_color:a", 0.92, 0.6)
	var lua := quadro(UiKit.tx("botao.png"), Vector2.ONE * LARGO * 1.8); no.add_child(lua); lua.position.z = 0.02; var ml: StandardMaterial3D = lua.material_override; ml.albedo_color = Color(0.90, 0.95, 1.0, 0.0)
	cam.cena(o + Vector3(s * 0.4, 4.0, 4.4), o + Vector3(s * 0.2, 0.1, -0.1), 0.9, 38.0); var lugar := Vector3(x + s * 2.0, 0, o.z - 0.1); lugar.y = chao(lugar.x); await j.vai_para(lugar, 4.4); j.vira(o)
	await falas(p.get("antes", [])); var plano := Node3D.new(); no.add_child(plano); plano.position.z = 0.06; var l := PackedVector2Array(); for i in 57: var a := PI * 0.5 - TAU * 1.05 * i / 56.0; l.append(Vector2(cos(a), sin(a)) * LARGO * 0.86)
	m.rito.sozinho = Game.auto; m.rito.cores = [Color(0.20, 0.45, 1.0), Color(0.90, 0.97, 1.0)]; await m.rito.conduz("", plano, [l], func(u: float) -> void: ml.albedo_color.a = 0.95 * u; NightLight.poe(no, o + Vector3(0, 0.6, 0), 3.4 * u), 0.72); m.rito.guarda(); m.rito.cores = []; plano.queue_free()
	c.alvo_livro = 1.0; c.livro.alvo_luz = 1.8; Sound.toca("molha"); Sound.toca("completo", -4.0); fx.onda(o, 2.6, Color("7fb4ff"), 0.9, 0.14); fx.clarao(o + Vector3(0, 0.3, 0.2), 3.4, 0.6, 1.0, 1.3); fx.respingo(o, Vector3.UP, 5.0, 26, InkFx.AZUL, 0.12, 0.9)
	fx.flui(o, func() -> Vector3: return c.livro.centro(), 9, 0.8, "tinta", 0.13, 0.7); m.create_tween().tween_property(ma, "albedo_color:a", 0.30, 1.2); await espera(1.0); fx.clarao(c.livro.centro(), 2.4, 0.4, 1.2, 1.3); j.tinta.soma(40.0); await falas(p.get("falas", []))
	c.alvo_livro = 0.0; c.livro.alvo_luz = 0.0; var tw := no.create_tween(); tw.tween_interval(6.0); tw.tween_callback(func() -> void: NightLight.tira(no); no.queue_free())
