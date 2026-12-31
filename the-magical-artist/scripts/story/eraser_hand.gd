extends HandGame
## Uma sombra comprida demais entra na duna e apaga, uma por uma, as pegadas que eles deixaram. Não ataca, não fala, não tem dono.
## No meio dela a vez é do jogador: o livro aceso chama a mão. Segurar o botão cobre a luz com a capa, e ela volta às pegadas; soltar, ela para e se vira para eles. Nada é perdido.
## Sem apertar, a Tinta pede; depois de seis segundos ele cobre sozinho.
## passo: {de, ate (pegadas), x (onde eles param), antes, ve, dica, pede: [quem, texto], cobre: [quem, texto], meio, vai, fim}

var _s: Node3D
var _dela: Node3D
var _e := {}                                   # onde a mão está: x, z, giro, dobra
func _deita() -> void: if is_instance_valid(_s): _s.deita(Vector2(_e.x, _e.z), _e.g, 11.5, 6.4, _e.d)

## Cobrir (1) ou descobrir (0) a luz do livro.
func _cobre(sim: bool) -> void:
	var c := j.corpo; c.base("ajoelhado" if sim else "loco", 0.25); c.livro.alvo_luz = 0.05 if sim else 1.5; c.sopra(Vector3(-j.lado * 1.5, 0.7, 0) if sim else Vector3.ZERO); Sound.toca("toldo" if sim else "livro", -8.0, 1.4 if sim else 1.2)

func _cena(p: Dictionary) -> void:
	var marca: GDScript = load("res://scripts/story/sand_marks.gd"); _s = marca.new(); _dela = marca.new(); var cor := Color("3f1c2c"); var l := []
	Game.nivel.add_child(_s); Game.nivel.add_child(_dela); for q: Array in [[_s, 0.85, 0.84, 0.98], [_dela, 1.75, 0.58, 0.74]]: var n: int = q[0].pegadas(p.de, p.ate, q[1], q[2], cor, q[3], 1.5); for i in n: q[0].mostra(i, 1.0); l.append([q[0], i])
	var x: float = p.x; m.entra_cena(); await j.vai_para(Vector3(x, chao(x), 0.4), 3.0); j.vira(Vector3(p.de, 0, 0)); var meio: float = lerpf(p.de, x, 0.52); var y := chao(meio)
	cam.cena(Vector3(meio + 1.6, y + 6.2, 9.4), Vector3(meio + 0.3, y + 0.5, 0.2), 1.5, 46.0); await falas(p.get("antes", [])); hud.cala()
	var mt: StandardMaterial3D = _s.folha(load("res://assets/environments/deserto/mao.webp"), Color(0.10, 0.03, 0.22, 0.0)); _e = {"x": float(p.ate) + 1.4, "z": -2.6, "g": 62.0, "d": 0.0}
	_deita(); Sound.musica("", 1.6); Sound.toca("sombra", -2.0, 0.55); _s.create_tween().tween_property(mt, "albedo_color:a", 0.86, 1.4); anima(penumbra, 0.0, 0.22, 1.4); anima(func(v: float) -> void: _e.z = v; _deita(), -2.6, 1.9, 2.0); await espera(1.9); await falas(p.get("ve", [])); hud.cala()
	j.corpo.alvo_livro = 1.0; j.corpo.livro.alvo_luz = 1.5; Sound.toca("livro", -5.0)
	m._em_cena = false; Game.cena = false; m.montado = true; await _aguenta(p, l); m.montado = false; m.pede_golpe = false; m.entra_cena(); Game.cena = true; _cobre(true)
	cam.cena(Vector3(x - 2.0, chao(x) + 3.2, 7.2), Vector3(x - 2.0, chao(x) + 0.45, 0), 1.3, 42.0); var de := _e.duplicate(); anima(func(u: float) -> void: _e.x = lerpf(de.x, x - 1.5, u); _e.z = lerpf(de.z, 1.0, u); _e.g = lerpf(de.g, 24.0, u); _e.d = lerpf(de.d, 0.0, u); _deita(), 0.0, 1.0, 1.8); await espera(2.0); await falas(p.get("vai", [])); hud.cala()
	anima(func(u: float) -> void: _e.z = lerpf(1.0, -7.0, u); _e.x = x - 1.5 - 3.0 * u; mt.albedo_color.a = 0.86 * (1.0 - u); _deita(), 0.0, 1.0, 1.8); Sound.toca("sombra", -8.0, 0.8); anima(penumbra, 0.22, 0.0, 1.8); await espera(1.9); _s.queue_free(); _dela.queue_free()
	_cobre(false); j.corpo.livro.alvo_luz = 0.0; j.corpo.alvo_livro = 0.0; await falas(p.get("fim", [])); hud.cala()

## Três passadas de mão, da ponta para a porta. Ela só anda com a luz coberta.
func _aguenta(p: Dictionary, l: Array) -> void:
	var pontos: Array = [float(p.ate) + 1.4]; for k in 3: pontos.append(lerpf(float(p.ate) + 1.0, float(p.de) - 0.6, (k + 1) / 3.0))
	var u := 0.0; var k := 0; var coberto := false; var solto := 0.0; var pediu := false; var disse := false; var olha := 0.0; var pulso := 0.0; var folga := 0.0; var resto := 0.0
	hud.dica("defender", p.dica); m.pede_golpe = true
	while k < 3:
		await passa(); var d := dt(); var ap := Input.is_action_pressed("defender") or Input.is_action_pressed("atacar") or Input.is_action_pressed("usar"); folga = 0.25 if ap else folga - d
		var sim := folga > 0.0 or solto > 6.0 or Game.auto; pulso -= d
		if sim != coberto:
			coberto = sim; _cobre(sim)
			if sim and not disse and p.has("cobre"): disse = true; hud.voz.ja(p.cobre[0], p.cobre[1])
		if pulso <= 0.0: pulso = 0.95 if coberto else 0.62; Sound.toca("coracao", -9.0 if coberto else -5.0, 0.8)
		olha = move_toward(olha, 0.0 if coberto else 1.0, d * 1.4)
		if not coberto:
			solto += d
			if solto > 2.6 and not pediu: pediu = true; hud.voz.ja(p.pede[0], p.pede[1])
		if resto > 0.0: resto -= d
		elif coberto:
			if u == 0.0: Sound.toca("raspa", 0.0, 0.95 + 0.05 * k)
			var antes := int(u * 3.0); u = minf(u + d / 1.5, 1.0)
			if int(u * 3.0) != antes: fx.respingo(Vector3(_e.x, chao(_e.x) + 0.05, 0.9), Vector3(-1, 0.5, 0.2), 2.4, 8, [Color("7a4a4a"), Color("d99a78")], 0.06, 0.8)
		var v := smoothstep(0.0, 1.0, u); var arco := sin(PI * v); _e.x = lerpf(pontos[k], pontos[k + 1], v) + 0.9 * olha; _e.z = 1.9 - 0.5 * arco - 0.2 * olha; _e.g = lerpf(62.0 + 16.0 * arco, 26.0, olha); _e.d = -0.7 * arco * (1.0 - olha); _deita()      # descoberta, ela larga o que faz e aponta para a luz
		if resto <= 0.0 and coberto: for q: Array in l: if q[0].forca(q[1]) > 0.95 and q[0].xs[q[1]] > _e.x - 0.4: var no: Node3D = q[0]; var i: int = q[1]; no.create_tween().tween_method(func(f: float) -> void: no.mostra(i, f), 0.94, 0.0, 0.55)
		if u >= 1.0:
			if k < (p.get("meio", []) as Array).size(): hud.voz.ja(p.meio[k][0], p.meio[k][1])
			k += 1; u = 0.0; solto = 0.0 if solto <= 6.0 else 4.5; pediu = false; resto = 1.5; if k == 3: break
	await espera(1.4)
