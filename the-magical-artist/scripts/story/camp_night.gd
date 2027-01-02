extends StoryScene
## Arrumar o acampamento (jogada): uma volta pelas tendas, na ordem que ele quiser; a fogueira se acende com um traço.
## passo: {pontos: [{x, nome, que: "fogo" | "olha" | "jogo" (e em `jogo`, o passo da brincadeira), falas}]}
static var chama: NightFlame

static func acende(x: float, z: float) -> void:
	if is_instance_valid(chama): return
	chama = NightFlame.new(1.15, 0.9); Game.nivel.add_child(chama); chama.global_position = Vector3(x, Game.nivel.altura(x) + 0.75, z); chama.cor(Color("1c49c8"), Color("9fe0ff"), Color("3f8cff"))

func _cena(p: Dictionary) -> void:
	var l: Array = (p.pontos as Array).duplicate()
	while not l.is_empty():
		await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
		var x := j.global_position.x; l.sort_custom(func(a: Dictionary, b: Dictionary) -> bool: return absf(float(a.x) - x) < absf(float(b.x) - x)); var q: Dictionary = l[0]; m.alvo_x = q.x; var perto := absf(float(q.x) - x) < 1.1 and j.livre() and j.is_on_floor(); m.convite_extra = Cast.texto(q.nome) if perto else ""
		if not perto or not Input.is_action_just_pressed("usar"): continue
		m.convite_extra = ""; m.alvo_x = INF; hud.oferece(""); l.erase(q)
		if q.que == "jogo": await m.joga(q.jogo.nome, q.jogo); await m.sai_cena(0.5); continue
		m.entra_cena(); var o := Vector3(q.x, chao(q.x), -1.2)
		if q.que == "fogo": await _fogo(o)
		else: cam.cena(o + Vector3(0.8, 1.6, 6.2), o + Vector3(0.1, 1.0, 0), 0.8, 40.0); j.vira(o); await espera(0.6)
		await falas(q.falas); hud.cala(); await m.sai_cena(0.6)
	m.convite_extra = ""; m.alvo_x = INF

func _fogo(o: Vector3) -> void:
	cam.cena(o + Vector3(-0.8, 1.6, 5.0), o + Vector3(0, 0.6, 0), 0.8, 38.0); await j.vai_para(o + Vector3(-1.5, 0, 1.2), 2.6); j.vira(o); var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_position = o + Vector3(0, 0.75, 0.3)
	var l := PackedVector2Array(); for i in 33: var u := i / 32.0; l.append(Vector2(0.34 * sin(u * 7.5) * (1.0 - u * 0.8), lerpf(-0.35, 0.75, u)))
	acende(o.x, o.z - 0.5); chama.forca = 0.02; m.rito.sozinho = Game.auto; await m.rito.conduz("", plano, [l], func(u: float) -> void: chama.forca = u, 0.6); m.rito.guarda(); plano.queue_free(); chama.forca = 1.0; Sound.toca("lanterna"); fx.clarao(o + Vector3(0, 0.8, 0.3), 3.0, 0.6, 0.9, 1.1); j.corpo.base("loco", 0.3); await espera(0.4)
